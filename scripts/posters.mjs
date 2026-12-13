import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

export async function retry(task) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task()
    } catch (error) {
      if (attempt === 3) throw error
      await delay(500 * 2 ** attempt)
    }
  }
}

export async function loadPoster(id, url) {
  const source = new URL(url)
  if (source.origin !== 'https://i.ytimg.com' || !source.pathname.startsWith('/vi/' + id + '/'))
    throw Error('Unexpected YouTube thumbnail URL for ' + id)

  return retry(async () => {
    const response = await fetch(source, { signal: AbortSignal.timeout(20000), redirect: 'error' })
    if (!response.ok) throw Error(id + ' thumbnail HTTP ' + response.status)
    const picture = sharp(await response.arrayBuffer())
    const { width } = await picture.metadata()
    const size = Math.min(width, 1120)
    return picture
      .resize(size, Math.round((size * 9) / 16))
      .webp({ quality: 82 })
      .toBuffer()
  })
}

export async function downloadPosters(films, folder, load) {
  const queue = Object.entries(films)
  async function worker() {
    while (queue.length) {
      const [id, film] = queue.pop()
      if (!/^[\w-]{11}$/.test(id)) throw Error('Invalid video ID')
      const poster = await load(id, film.thumbnail)
      await writeFile(join(folder, id + '.webp'), poster)
    }
  }
  // Wait for in-flight writes before the staging directory can be removed.
  const results = await Promise.allSettled(Array.from({ length: 6 }, worker))
  const failure = results.find((result) => result.status === 'rejected')
  if (failure) throw failure.reason
}
