import sharp from 'sharp'
import { Gallery } from '@/components/gallery'
import { paintings } from '@/data/paintings'
import { meta, JsonLd } from '@/lib/seo'
import { site } from '@/lib/catalog'
export const metadata = meta(
  '/gallery/',
  'Umetniške slike',
  'Oglejte si zbirko oljnih slik Geze Horvata. Med motivi so pokrajine, cvetje, tihožitja, mesta in vasi.',
  '/art/26.webp',
)
export default async function Art() {
  const sizes = await Promise.all(
    paintings.map(async ({ id }) => {
      const { width, height } = await sharp('public/art/' + id + '-small.webp').metadata()
      return [id, { width, height }] as const
    }),
  )
  return (
    <div className="wrap inner">
      <JsonLd
        data={{
          '@type': 'ImageGallery',
          name: 'Umetniške slike Geze Horvata',
          url: site + '/gallery/',
          image: paintings.map((p) => site + '/art/' + p.id + '.webp'),
        }}
      />
      <div className="gallery-head">
        <p className="tag">Geza Horvat</p>
        <h1>
          Umetniške <em>slike</em>
        </h1>
        <p>Moja zbirka {paintings.length} slik v oljni tehniki.</p>
      </div>
      <Gallery sizes={Object.fromEntries(sizes)} />
    </div>
  )
}
