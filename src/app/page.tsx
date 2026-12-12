import { Hero, Explorer } from '@/components/explorer'
import { filmIds, highlights, places, site, channel } from '@/lib/catalog'
import { meta, JsonLd, brand } from '@/lib/seo'
import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export const metadata = meta(
  '/',
  'Popotniški filmi in umetniške slike',
  `Odkrijte svet skozi objektiv Geze Horvata. Oglejte si ${filmIds.length} popotniških filmov s ${places.length} destinacij in galerijo oljnih slik.`,
)

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          '@type': 'WebSite',
          url: site,
          name: brand,
          inLanguage: 'sl',
          author: { '@type': 'Person', name: 'Geza Horvat', sameAs: [channel] },
        }}
      />
      <Hero slides={highlights} total={filmIds.length} count={places.length} />
      <Explorer places={places} />
      <section className="teaser">
        <div className="wrap">
          <div>
            <p className="tag">Galerija</p>
            <h2>
              Umetniške <em>slike</em>
            </h2>
            <p>
              Od obmorskih mest do cvetja na domači mizi. Oglejte si tudi zbirko mojih oljnih slik.
            </p>
            <Link href="/gallery/" className="button dark">
              V galerijo <ArrowUpRight size={18} />
            </Link>
          </div>
          <Image
            src="/art/26.webp"
            alt="Mesto ob morju na oljni sliki Geze Horvata"
            width={720}
            height={540}
          />
        </div>
      </section>
    </>
  )
}
