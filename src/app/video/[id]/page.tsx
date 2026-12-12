import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Clock3, CalendarDays } from 'lucide-react'
import { filmIds, films, title, destinations, site, channel, highlights } from '@/lib/catalog'
import { duration, embed } from '@/lib/text'
import { meta, JsonLd, Breadcrumbs } from '@/lib/seo'
import { Player } from '@/components/player'
import { FilmCard } from '@/components/film'

export function generateStaticParams() {
  return filmIds.map((id) => ({ id }))
}
type Props = { params: Promise<{ id: string }> }
function details(id: string) {
  const destination = destinations.find((d) => d.films.includes(id)) ?? notFound()
  const name = title(id)
  return {
    destination,
    name,
    film: films[id],
    description: name + '. ' + (films[id].description || 'Popotniški film Geze Horvata.'),
  }
}
export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const { name, description } = details(id)
  return meta('/video/' + id + '/', name, description, '/posters/' + id + '.webp')
}
export default async function Video({ params }: Props) {
  const { id } = await params
  const { destination: d, name, film, description } = details(id)
  const url = '/drzava/' + d.slug + '/'
  const i = d.films.indexOf(id)
  const more =
    d.films.length > 1
      ? [...d.films.slice(i + 1), ...d.films.slice(0, i)]
      : highlights.map((h) => h.id)
  return (
    <div className="wrap inner">
      <Breadcrumbs
        items={[
          [d.name, url],
          [name, '/video/' + id + '/'],
        ]}
      />
      <JsonLd
        data={{
          '@type': 'VideoObject',
          name,
          description,
          thumbnailUrl: site + '/posters/' + id + '.webp',
          uploadDate: film.publishedAt,
          duration: film.duration,
          embedUrl: film.embeddable ? embed(id) : undefined,
          url: site + '/video/' + id + '/',
          author: { '@type': 'Person', name: 'Geza Horvat', url: channel },
        }}
      />
      <div className="crumb">
        <Link href={url}>
          <ArrowLeft size={17} />
          {d.name}
        </Link>
        <a href={'https://youtu.be/' + id}>
          Odpri na YouTubu
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="watch">
        <article>
          <Player key={id} id={id} title={name} embeddable={film.embeddable} />
          <div className="facts">
            <Link href={url}>{d.name}</Link>
            <time dateTime={film.duration}>
              <Clock3 size={16} />
              {duration(film.duration)}
            </time>
            <time dateTime={film.publishedAt}>
              <CalendarDays size={16} />
              {new Date(film.publishedAt).toLocaleDateString('sl-SI', { timeZone: 'UTC' })}
            </time>
          </div>
          <h1>{name}</h1>
          <p>{film.description}</p>
          <small>
            Predvajanje omogoča YouTube. <Link href="/legal/">Zasebnost in piškotki</Link>
          </small>
        </article>
        <aside>
          <h2>{d.films.length > 1 ? 'Naslednji filmi' : 'Izbrani filmi'}</h2>
          {more.slice(0, 5).map((f) => (
            <FilmCard key={f} id={f} />
          ))}
          <Link className="inline" href={d.films.length > 1 ? url : '/#destinacije'}>
            {d.films.length > 1 ? 'Vsi filmi · ' + d.name : 'Vse destinacije'}
            <ArrowUpRight size={17} />
          </Link>
        </aside>
      </div>
    </div>
  )
}
