import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, mkdtemp, rm, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import credits from '../src/data/credits.json' with { type: 'json' }
import records from '../src/data/photo-imports.json' with { type: 'json' }
import { renderPhoto } from '../scripts/photos.mjs'
import { readCatalog, installSnapshot } from '../scripts/sync.mjs'
import { loadPoster } from '../scripts/posters.mjs'

const first = 'abcdefghijk'
const second = 'lmnopqrstuv'
const makeCatalog = (ids) => ({
  destinations: [{ name: 'Italija', playlist: 'list', films: ids }],
  films: Object.fromEntries(
    ids.map((id) => [id, { thumbnail: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' }]),
  ),
})
test('refresh overwrites unchanged thumbnail URLs and drops unavailable videos', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'gh-video-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const folder = join(root, 'public/posters')
  const data = join(root, 'src/data/catalog.json')
  await installSnapshot(makeCatalog([first, second]), root, async () => 'previous')
  const before = await readFile(data, 'utf8')
  await assert.rejects(
    installSnapshot(makeCatalog([first, second]), root, async (id) => {
      if (id === first) throw Error('offline')
      return 'partial'
    }),
    /offline/,
  )
  assert.equal(await readFile(data, 'utf8'), before)
  assert.equal(await readFile(join(folder, second + '.webp'), 'utf8'), 'previous')
  await assert.rejects(installSnapshot(makeCatalog([]), root), /Empty/)
  await installSnapshot(makeCatalog([first]), root, async () => 'new poster')
  assert.deepEqual(await readdir(folder), [first + '.webp'])
  assert.equal(await readFile(join(folder, first + '.webp'), 'utf8'), 'new poster')
  const catalog = JSON.parse(await readFile(data, 'utf8'))
  assert.deepEqual(Object.keys(catalog.films), [first])
  assert(Number.isFinite(Date.parse(catalog.refreshedAt)))
})
test('private and missing films leave the published catalog', async () => {
  const catalog = await readCatalog(
    async (endpoint) =>
      ({
        playlists: [{ id: 'list', snippet: { title: 'Italija' } }],
        playlistItems: [first, second, first, 'XXXXXXXXXXX'].map((videoId) => ({
          contentDetails: { videoId },
        })),
        videos: [
          {
            id: first,
            snippet: {
              title: 'Test',
              description: '',
              publishedAt: '2020-01-01',
              thumbnails: { high: { url: 'cover.jpg' } },
            },
            contentDetails: { duration: 'PT5M' },
            status: { privacyStatus: 'public', embeddable: true },
          },
          { id: second, status: { privacyStatus: 'private' } },
        ],
      })[endpoint],
  )
  assert.deepEqual(catalog.destinations[0].films, [first])
  assert.deepEqual(Object.keys(catalog.films), [first])
  await assert.rejects(
    loadPoster(first, 'https://example.com/vi/' + first + '/poster.jpg'),
    /Unexpected/,
  )
})

test('verified photo imports match their credited source and both local image files', async () => {
  for (const [slug, record] of Object.entries(records)) {
    assert.equal(record.source, credits[slug].url)
    assert.match(record.originalSha256, /^[a-f0-9]{64}$/)
    assert(Number.isFinite(Date.parse(record.importedAt)))
    for (const [suffix, expected] of [
      ['', record.cardSha256],
      ['-wide', record.bannerSha256],
    ]) {
      const file = await readFile('public/places/' + slug + suffix + '.webp')
      assert.equal(createHash('sha256').update(file).digest('hex'), expected, slug)
    }
  }
})

test('local photo imports preserve card and banner crops and reject mismatches', async () => {
  const sample = (background) =>
    sharp({ create: { width: 2400, height: 1600, channels: 3, background } })
      .jpeg()
      .toBuffer()
  const original = await sample('teal')
  const before = await sharp(original).resize(840, 720, { fit: 'inside' }).webp().toBuffer()
  const size = async (bytes) => {
    const { width, height } = await sharp(bytes).metadata()
    return [width, height]
  }
  const place = await renderPhoto(original, before, false)
  assert.deepEqual(await size(place.card), [840, 560])
  assert.deepEqual(await size(place.banner), [1660, 820])
  const hero = await renderPhoto(original, before, true)
  assert.deepEqual(await size(hero.banner), [2160, 1440])
  await assert.rejects(renderPhoto(await sample('yellow'), before, false), /does not match/)
})
