import sharp from 'sharp'
import { mkdir, access } from 'node:fs/promises'
import catalog from '../src/data/catalog.json' with { type: 'json' }

const folder = 'public/posters'
await mkdir(folder, { recursive: true })
const queue = Object.entries(catalog.films)
async function download() {
  while (queue.length) {
    const [id, film] = queue.pop()
    const file = folder + '/' + id + '.webp'
    if (
      await access(file).then(
        () => true,
        () => false,
      )
    )
      continue
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(film.thumbnail, { signal: AbortSignal.timeout(20000) })
        if (!response.ok) throw Error(id + ' ' + response.status)
        const picture = sharp(await response.arrayBuffer())
        const { width } = await picture.metadata()
        const size = Math.min(width, 1120)
        await picture
          .resize(size, Math.round((size * 9) / 16))
          .webp({ quality: 82 })
          .toFile(file)
        break
      } catch (error) {
        if (attempt === 3) throw error
      }
    }
  }
}
await Promise.all(Array.from({ length: 6 }, download))
