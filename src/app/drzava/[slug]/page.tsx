import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { destinations, places, site, title } from '@/lib/catalog'
import { countLabel } from '@/lib/text'
import { Breadcrumbs, JsonLd, meta } from '@/lib/seo'
import { FilmCard } from '@/components/film'

export function generateStaticParams() {
  return places.map(({ slug }) => ({ slug }))
}
type Props = { params: Promise<{ slug: string }> }
function destination(slug: string) {
  return destinations.find((d) => d.slug === slug) ?? notFound()
}
export async function generateMetadata({ params }: Props) {
  const { slug, name, films } = destination((await params).slug)
  return meta(
    '/drzava/' + slug + '/',
    name + ' – popotniški filmi',
    name + ' skozi objektiv Geze Horvata. ' + films.slice(0, 4).map(title).join(' · '),
    '/places/' + slug + '.webp',
  )
}
export default async function Country({ params }: Props) {
  const { slug, name, films, playlist } = destination((await params).slug)
  const next = places[(places.findIndex((d) => d.slug === slug) + 1) % places.length]
  return (
    <div className="wrap inner">
      <Breadcrumbs items={[[name, '/drzava/' + slug + '/']]} />
      <JsonLd
        data={{
          '@type': 'ItemList',
          name,
          itemListElement: films.map((id, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: site + '/video/' + id + '/',
            name: title(id),
          })),
        }}
      />
      <div className="crumb">
        <Link href="/#destinacije">
          <ArrowLeft size={17} /> Vse destinacije
        </Link>
        <Link href={'/drzava/' + next.slug + '/'}>
          {next.name}
          <ArrowRight size={17} />
        </Link>
      </div>
      <div className="banner">
        <Image
          src={'/places/' + slug + '-wide.webp'}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
        />
        <p className="tag">Popotniški filmi</p>
        <h1>{name}</h1>
      </div>
      <div className="section-head">
        <h2>{countLabel(films.length)}</h2>
        <a className="inline" href={'https://www.youtube.com/playlist?list=' + playlist}>
          Seznam na YouTubu <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="films">
        {films.map((id) => (
          <FilmCard key={id} id={id} />
        ))}
      </div>
    </div>
  )
}
