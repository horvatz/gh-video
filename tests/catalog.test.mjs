import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { duration, countLabel, slugify } from '../src/lib/text.ts'
import catalog from '../src/data/catalog.json' with { type: 'json' }
import credits from '../src/data/credits.json' with { type: 'json' }
import { paintings } from '../src/data/paintings.ts'

test('Slovenian names, counts and YouTube durations', () => {
  assert.equal(slugify(' Češka '), 'ceska')
  assert.equal(slugify('Bosna in Hercegovina'), 'bosna-in-hercegovina')
  assert.deepEqual([1, 2, 3, 4, 5, 11, 101].map(countLabel), [
    '1 film',
    '2 filma',
    '3 filmi',
    '4 filmi',
    '5 filmov',
    '11 filmov',
    '101 film',
  ])
  assert.equal(duration('PT1H5S'), '1:00:05')
  assert.equal(duration('PT38M'), '38:00')
})
test('Each destination has a separate route, credited cover and public films', () => {
  const slugs = new Set(),
    ids = new Set()
  for (const d of catalog.destinations) {
    const slug = slugify(d.name)
    assert(!slugs.has(slug), slug)
    slugs.add(slug)
    assert(credits[slug]?.url, slug)
    for (const suffix of ['', '-wide'])
      assert(existsSync('public/places/' + slug + suffix + '.webp'), slug)
    assert(d.films.length, d.name)
    for (const id of d.films) {
      ids.add(id)
      assert(catalog.films[id]?.title, id)
      assert.match(id, /^[\w-]{11}$/)
      assert(existsSync('public/posters/' + id + '.webp'), id)
    }
  }
  assert.deepEqual(ids, new Set(Object.keys(catalog.films)))
})
test('Every gallery entry has a unique ID, description and source image', () => {
  assert.equal(new Set(paintings.map((p) => p.id)).size, 69)
  for (const p of paintings) {
    assert(p.alt && p.group)
    assert(existsSync('src/assets/umetniske/slika' + p.id + '.jpg'))
  }
})
