import { writeFile, mkdir } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'

const key = process.env.YOUTUBE_API_KEY
if (!key) throw Error('Set YOUTUBE_API_KEY before synchronizing.')
const channelId = 'UCaNAZAJLNhPypJIhgCHByiQ'

async function request(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url)
      if (response.ok) return response
      if (response.status < 500 || attempt >= 3) throw Error('HTTP ' + response.status)
    } catch (e) {
      if (attempt >= 3) throw e
    }
    await delay(500 * 2 ** attempt)
  }
}

async function list(endpoint, filters) {
  const params = new URLSearchParams({ key, maxResults: '50', ...filters })
  const results = []
  while (true) {
    const response = await request(
      'https://www.googleapis.com/youtube/v3/' + endpoint + '?' + params,
    )
    const page = await response.json()
    results.push(...page.items)
    if (!page.nextPageToken) return results
    params.set('pageToken', page.nextPageToken)
  }
}

const destinations = []
const ids = new Set()
for (const { id, snippet } of await list('playlists', { channelId, part: 'snippet' })) {
  const items = await list('playlistItems', { playlistId: id, part: 'contentDetails' })
  const films = [...new Set(items.map((item) => item.contentDetails.videoId))]
  films.forEach((id) => ids.add(id))
  destinations.push({ name: snippet.title.trim(), playlist: id, films })
}
const films = {}
const queue = [...ids]
while (queue.length) {
  const items = await list('videos', {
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
if (!destinations.length || destinations.some((place) => !place.films.length))
  throw Error('Empty catalog or playlist. Check YouTube before updating.')
await mkdir('src/data', { recursive: true })
await writeFile('src/data/catalog.json', JSON.stringify({ destinations, films }, null, 2) + '\n')
console.log(destinations.length, 'destinations,', Object.keys(films).length, 'films')
