import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import credits from '../src/data/credits.json' with { type: 'json' }
import { slugify } from '../src/lib/text.ts'

// Work exclusively with local files. The person choosing each image opens Unsplash in their browser.
const places = 'public/places'
const receipts = 'src/data/photo-imports.json'
const hash = (data) => createHash('sha256').update(data).digest('hex')
const photoId = (slug) => credits[slug].url.slice(-11)
const readReceipts = async () => JSON.parse(await readFile(receipts, 'utf8'))
const heroPhotos = new Set(['slovenija', 'italija', 'egipt', 'hrvaska', 'norveska'])

export async function renderPhoto(original, card, hero) {
  const image = sharp(original).autoOrient()
  const { format } = await image.metadata()
  if (format !== 'jpeg') throw Error('Expected the original JPEG from Unsplash')
  const next = await image
    .clone()
    .resize(840, 720, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer()
  // Compare small RGB previews so JPEG compression and resizing do not affect identity checks.
  const pixels = (bytes) =>
    sharp(bytes)
      .resize(40, 40, { fit: 'fill' })
      .removeAlpha()
      .toColourspace('srgb')
      .raw()
      .toBuffer()
  const [before, after] = await Promise.all([pixels(card), pixels(next)])
  const difference =
    before.reduce((total, x, i) => total + Math.abs(x - after[i]), 0) / before.length
  if (difference > 9)
    throw Error('Photo does not match the existing destination. Check the original.')
  const banner = hero
    ? image.resize(2400, 1440, { fit: 'inside', withoutEnlargement: true })
    : image.resize(1660, 820, { fit: 'cover', withoutEnlargement: true })
  const { data, info } = await banner
    .webp({ quality: hero ? 87 : 82 })
    .toBuffer({ resolveWithObject: true })
  if (info.width < 1660 || info.height < 820)
    throw Error('Download the original size for the banner')
  return { card: next, banner: data }
}

async function importPhotos(folder) {
  const records = await readReceipts()
  const files = await readdir(folder)
  let changed = 0
  for (const [slug, credit] of Object.entries(credits)) {
    const id = photoId(slug)
    const file = files.find((name) => name.includes(id) && /\.jpe?g$/i.test(name))
    if (!file) continue
    const original = await readFile(join(folder, file))
    const originalSha256 = hash(original)
    if (records[slug]?.originalSha256 === originalSha256) continue
    const path = join(places, slug)
    let photo
    try {
      photo = await renderPhoto(original, await readFile(path + '.webp'), heroPhotos.has(slug))
    } catch (error) {
      console.error(slug, error.message)
      process.exitCode = 1
      continue
    }
    const { card, banner } = photo
    const record = {
      source: credit.url,
      importedAt: new Date().toISOString(),
      originalSha256,
      cardSha256: hash(card),
      bannerSha256: hash(banner),
    }
    await writeFile(path + '.webp', card)
    await writeFile(path + '-wide.webp', banner)
    records[slug] = record
    await writeFile(receipts + '.tmp', JSON.stringify(records, null, 2) + '\n')
    await rename(receipts + '.tmp', receipts)
    changed++
  }
  console.log(changed, 'new local originals imported.')
}

async function checklist() {
  const { destinations } = JSON.parse(await readFile('src/data/catalog.json', 'utf8'))
  const recorded = await readReceipts()
  const rows = []
  for (const name of destinations.map((d) => d.name).sort((a, b) => a.localeCompare(b, 'sl'))) {
    const slug = slugify(name)
    if (recorded[slug]) continue
    const { name: author, url } = credits[slug]
    const preview = await readFile(join(places, slug + '.webp'), 'base64')
    rows.push(
      `<article><img src="data:image/webp;base64,${preview}" alt=""><div><strong>${escapeHtml(name)}</strong><br><a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(author)} ↗</a></div><a class="get" rel="noreferrer" href="https://unsplash.com/photos/${photoId(slug)}/download?force=true">Prenesi ↓</a></article>`,
    )
  }
  const folder = join(tmpdir(), 'gh-video-photos')
  await mkdir(folder, { recursive: true })
  const filename = join(folder, 'originals.html')
  await writeFile(
    filename,
    `<!doctype html><html lang="sl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fotografije destinacij · Geza Horvat</title>
<style>body{background:#fbfaf6;color:#172424;margin:36px auto;padding:0 20px;max-width:1100px;font:16px/1.5 system-ui}h1{font:42px Georgia;margin-bottom:8px}p{max-width:700px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));column-gap:30px}article{display:flex;align-items:center;gap:14px;padding:12px 0;border-top:1px solid #dcdad4}img{width:78px;height:68px;object-fit:cover;border-radius:8px}a{font-size:14px;color:#24524a}.get{margin-left:auto;background:#172424;color:white;padding:10px 16px;text-decoration:none;white-space:nowrap;border-radius:36px}.get:visited{background:#6b827e}.get:hover{background:#16584c}</style>
<h1>Fotografije destinacij (${rows.length})</h1>
<p>Za vsako fotografijo izberite »Prenesi«. Izvirne datoteke shranite v mapo Prenosi (Downloads) brez preimenovanja. Če prenos ne deluje, kliknite ime fotografa in na strani Unsplash izberite »Download free«.</p>
<main>${rows.join('\n')}</main></html>`,
  )
  console.log(filename)
}

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, folder = join(homedir(), 'Downloads')] = process.argv.slice(2)
  if (command === 'list') await checklist()
  else if (command === 'import') await importPhotos(folder)
  else if (command !== 'check') throw Error('Use npm run photos -- list, import [folder] or check')
  const records = await readReceipts()
  const remaining = Object.keys(credits).filter((slug) => !records[slug])
  console.log(remaining.length, 'of', Object.keys(credits).length, 'local originals still needed.')
  if (command === 'check' && remaining.length) process.exitCode = 1
}
