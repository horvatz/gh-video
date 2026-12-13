import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { downloadPosters, loadPoster, retry } from './posters.mjs'
import { slugify } from '../src/lib/text.ts'
import credits from '../src/data/credits.json' with { type: 'json' }
import previous from '../src/data/catalog.json' with { type: 'json' }

const channelId = 'UCaNAZAJLNhPypJIhgCHByiQ'

async function list(endpoint, filters) {
  const params = new URLSearchParams({ maxResults: '50', ...filters })
  const results = []
  while (true) {
    const page = await retry(async () => {
      const response = await fetch(
        'https://www.googleapis.com/youtube/v3/' + endpoint + '?' + params,
        {
          headers: { 'X-Goog-Api-Key': process.env.YOUTUBE_API_KEY },
          redirect: 'error',
          signal: AbortSignal.timeout(20000),
        },
      )
      if (!response.ok) throw Error(endpoint + ' HTTP ' + response.status)
      return response.json()
    })
    results.push(...page.items)
    if (!page.nextPageToken) return results
    params.set('pageToken', page.nextPageToken)
  }
}

export async function readCatalog(get = list) {
  const destinations = []
  const ids = new Set()
  for (const { id, snippet } of await get('playlists', { channelId, part: 'snippet' })) {
    // The local destination name also determines its public URL and image filenames.
    const name = previous.destinations.find((d) => d.playlist === id)?.name ?? snippet.title.trim()
    // New playlists need an editorially selected, credited cover before publication.
    if (!credits[slugify(name)]) {
      console.warn('Skipping playlist without a destination photo:', id)
      continue
    }
    const items = await get('playlistItems', { playlistId: id, part: 'contentDetails' })
    const films = [...new Set(items.map((item) => item.contentDetails.videoId))]
    films.forEach((id) => ids.add(id))
    destinations.push({ name, playlist: id, films })
  }
  const films = {}
  const queue = [...ids]
  while (queue.length) {
    const items = await get('videos', {
      part: 'snippet,contentDetails,status',
      id: queue.splice(0, 50).join(','),
    })
    for (const { id, snippet, contentDetails, status } of items) {
      if (status.privacyStatus !== 'public') continue
      const { title, description, publishedAt, thumbnails } = snippet
      films[id] = {
        title: title.trim(),
        description: description.trim(),
        publishedAt,
        duration: contentDetails.duration,
        embeddable: status.embeddable,
        thumbnail: (thumbnails.maxres ?? thumbnails.standard ?? thumbnails.high).url,
      }
    }
  }
  for (const place of destinations) place.films = place.films.filter((id) => films[id])
  return { destinations: destinations.filter((place) => place.films.length), films }
}

// Build an entire replacement snapshot. YouTube can change an image at the same URL.
export async function installSnapshot(
  { destinations, films },
  root = process.cwd(),
  load = loadPoster,
) {
  if (!destinations.length || !Object.keys(films).length) throw Error('Empty YouTube catalog')
  const staging = await mkdtemp(join(root, '.youtube-'))
  const posters = join(root, 'public/posters')
  const old = join(staging, 'previous')
  const fresh = join(staging, 'posters')
  const data = join(staging, 'catalog.json')
  try {
    await mkdir(fresh)
    await downloadPosters(films, fresh, load)
    const refreshedAt = new Date().toISOString()
    await writeFile(data, JSON.stringify({ refreshedAt, destinations, films }, null, 2) + '\n')
    await mkdir(posters, { recursive: true })
    await mkdir(join(root, 'src/data'), { recursive: true })
    await rename(posters, old)
    try {
      await rename(fresh, posters)
      await rename(data, join(root, 'src/data/catalog.json'))
    } catch (error) {
      await rm(posters, { recursive: true, force: true })
      await rename(old, posters)
      throw error
    }
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.YOUTUBE_API_KEY) throw Error('Set YOUTUBE_API_KEY before synchronizing.')
  const catalog = await readCatalog()
  await installSnapshot(catalog)
  console.log(
    catalog.destinations.length,
    'destinations and',
    Object.keys(catalog.films).length,
    'films and posters refreshed',
  )
}
