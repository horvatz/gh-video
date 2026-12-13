import { readFileSync, existsSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import catalog from '../src/data/catalog.json' with { type: 'json' }
import { slugify } from '../src/lib/text.ts'

const read = (path) => readFileSync('out/' + path, 'utf8')
const age = Date.now() - Date.parse(catalog.refreshedAt)
if (!Number.isFinite(age) || age < 0 || age >= 30 * 86400000) {
  const message = 'YouTube snapshot missing, expired or invalid. Run npm run sync and rebuild.'
  if (process.env.REQUIRE_FRESH_YOUTUBE === 'true') throw Error(message)
  console.warn(message)
}
const posters = Object.keys(catalog.films)
  .map((id) => id + '.webp')
  .sort()
assert.deepEqual(readdirSync('out/posters').sort(), posters, 'Check for stale or missing posters')
for (const poster of posters) {
  assert(
    readFileSync('out/posters/' + poster).equals(readFileSync('public/posters/' + poster)),
    poster,
  )
}
const base = 'https://' + read('CNAME').trim()
const paths = [
  '/',
  '/gallery/',
  '/about/',
  '/legal/',
  ...catalog.destinations.map((d) => '/drzava/' + slugify(d.name) + '/'),
  ...Object.keys(catalog.films).map((id) => '/video/' + id + '/'),
]
const urls = Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
assert.deepEqual(new Set(urls), new Set(paths.map((p) => base + p)))
assert(read('robots.txt').includes('Sitemap: ' + base + '/sitemap.xml'))
assert(read('404.html').includes('noindex'))
assert(existsSync('out/.nojekyll'))
function verifyConsent(html, path) {
  assert.match(html, /<footer>.*class="consent-settings"/s, path)
  assert(!html.includes('<iframe'), path)
  for (const [tag] of html.matchAll(/<(?:link|script|img|source|video|audio)\b[^>]*>/gi)) {
    if (/^<link rel="(?:author|canonical)"/.test(tag)) continue
    assert.doesNotMatch(
      tag,
      /\s(?:href|src|srcset|imagesrcset|poster)="[^"]*(?:https?:)?\/\//i,
      path + ' loads an external resource',
    )
  }
}
verifyConsent(read('404.html'), '/404.html')
const titles = new Set()
for (const path of paths) {
  const html = read(path.slice(1) + 'index.html')
  assert(html.includes('<html lang="sl"'), path)
  assert.equal(html.match(/<h1\b/g)?.length, 1, path)
  const title = html.match(/<title>(.+?)<\/title>/)?.[1]
  assert(title && !titles.has(title), path)
  titles.add(title)
  assert(html.includes('<link rel="canonical" href="' + base + path + '"'), path)
  assert(html.includes('<meta property="og:url" content="' + base + path + '"'), path)
  assert.match(html, /<meta name="description" content="[^"]+"/)
  verifyConsent(html, path)
  assert(!html.includes('AIza'), path)
  if (path.startsWith('/video/')) {
    const data = Array.from(
      html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g),
      (m) => JSON.parse(m[1]),
    )
    const film = data.find((o) => o['@type'] === 'VideoObject')
    assert(
      film?.name && film.description && film.thumbnailUrl && film.uploadDate && film.duration,
      path,
    )
  }
  for (const [, link] of html.matchAll(/ (?:href|src)="(\/[^"]*)"/g)) {
    const file = link.split(/[?#]/)[0]
    assert(
      existsSync('out' + file + (file.endsWith('/') ? 'index.html' : '')),
      path + ' links to missing ' + link,
    )
  }
}
const search = JSON.parse(read('search.json'))
for (const item of search)
  assert(paths.includes(item.href) && existsSync('out' + item.image), item.href)
console.log(
  'Verified ' +
    paths.length +
    ' static pages, sitemap, metadata, assets, search and internal links.',
)
