import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Mail } from 'lucide-react'
import { site, filmIds, channel, places, email } from '@/lib/catalog'
import { meta, JsonLd } from '@/lib/seo'
import credits from '@/data/credits.json'
export const metadata = meta(
  '/about/',
  'O avtorju',
  'Geza Horvat je avtor popotniških filmov in oljnih slik. Oglejte si njegove zbirke, obiščite kanal na YouTubu ali mu pišite.',
  '/art/avtor.webp',
)
export default function About() {
  return (
    <div className="wrap inner">
      <JsonLd
        data={{
          '@type': 'Person',
          name: 'Geza Horvat',
          url: site + '/about/',
          image: site + '/art/avtor.webp',
          sameAs: [channel],
        }}
      />
      <div className="about">
        <Image
          width={510}
          height={704}
          src="/art/avtor.webp"
          alt="Portret Geze Horvata"
          loading="eager"
        />
        <div>
          <p className="tag">O avtorju</p>
          <h1>
            Geza <em>Horvat</em>
          </h1>
          <p>
            Na potovanjih s kamero beležim mesta, pokrajine in utrinke iz življenja ljudi. Na tej
            strani sem zbral <Link href="/#destinacije">{filmIds.length} popotniških filmov</Link> s{' '}
            {places.length} destinacij.
          </p>
          <p>
            Nekateri motivi najdejo pot tudi na platno. V{' '}
            <Link href="/gallery/">galeriji oljnih slik</Link> so ob pogledih na morje in gore še
            cvetje, tihožitja in prizori iz domačih krajev.
          </p>
          <div className="actions">
            <a href={'mailto:' + email} className="button dark">
              <Mail size={18} />
              {email}
            </a>
            <a href={channel}>
              YouTube <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </div>
      <details className="credits">
        <summary>Fotografije destinacij</summary>
        <p>
          Naslovne fotografije destinacij so s spletišča Unsplash. Filmi in slike v galeriji so dela
          Geze Horvata.
        </p>
        <div>
          {places.map(({ slug, name }) => {
            const credit = credits[slug as keyof typeof credits]
            return (
              <a key={slug} href={credit.url}>
                {name} · {credit.name} ↗
              </a>
            )
          })}
        </div>
      </details>
    </div>
  )
}
