import sharp from 'sharp'
import { mkdir, stat } from 'node:fs/promises'
import { paintings } from '../src/data/paintings.ts'

const dir = 'public/art'
await mkdir(dir, { recursive: true })
async function resize(source, file, size, quality) {
  const target = dir + '/' + file + '.webp'
  const existing = await stat(target).catch(() => null)
  if (
    existing &&
    existing.mtimeMs > (await stat(source)).mtimeMs &&
    existing.mtimeMs > (await stat(import.meta.filename)).mtimeMs
  )
    return
  await sharp(source)
    .autoOrient()
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality })
    .toFile(target)
}
for (const { id } of paintings) {
  const source = 'src/assets/umetniske/slika' + id + '.jpg'
  await Promise.all([resize(source, id + '-small', 600, 82), resize(source, id, 1920, 88)])
}
await resize('src/assets/avtor.jpg', 'avtor', 1150, 86)
