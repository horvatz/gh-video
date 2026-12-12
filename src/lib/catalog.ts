import editedTitles from '@/data/titles.json'
import catalog from '@/data/catalog.json'
import { slugify } from './text'

export const site = 'https://gezahorvatvideo.si'
export const channel = 'https://www.youtube.com/channel/UCaNAZAJLNhPypJIhgCHByiQ'
export const email = 'geza_horvat@t-2.net'
export const destinations = catalog.destinations.map((d) => ({ ...d, slug: slugify(d.name) }))
export type Destination = (typeof destinations)[number]
export const films: Record<string, (typeof catalog.films)[keyof typeof catalog.films]> =
  catalog.films
export const filmIds = Object.keys(films)

export const highlights = [
  { slug: 'slovenija', location: 'Blejsko jezero', id: 'hwInrwIY8gU' },
  { slug: 'italija', location: 'Benetke', id: '97uHLFv_D7g' },
  { slug: 'norveska', location: 'Lofotski otoki', id: 'SH0jq43mUNM' },
  { slug: 'egipt', location: 'Giza', id: 'Ym_Chfx34ts' },
  { slug: 'hrvaska', location: 'Dubrovnik', id: 'Rv6MOe_NWIY' },
]
  .filter((h) => films[h.id]?.embeddable)
  .map((h) => ({
    ...h,
    country: destinations.find((d) => d.slug === h.slug)!.name,
    duration: films[h.id].duration,
  }))

const featured = [
  'italija',
  'norveska',
  'egipt',
  'hrvaska',
  'slovenija',
  'maroko',
  'madeira',
  'spanija',
]
function rank(slug: string) {
  const index = featured.indexOf(slug)
  return index < 0 ? featured.length : index
}
export const places = destinations
  .map(({ slug, name, films: ids }) => ({
    slug,
    name,
    count: ids.length,
    cover: '/places/' + slug + '.webp',
  }))
  .sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name, 'sl'))
export type Place = (typeof places)[number]
const titles: Record<string, string> = editedTitles
export const searchItems = [...destinations]
  .sort((a, b) => a.name.localeCompare(b.name, 'sl'))
  .flatMap((d) => [
    {
      label: d.name,
      href: '/drzava/' + d.slug + '/',
      detail: 'Destinacija',
      image: '/places/' + d.slug + '.webp',
    },
    ...d.films.map((id) => ({
      label: title(id),
      keywords: [films[id].title, highlights.find((h) => h.id === id)?.location].join(' '),
      href: '/video/' + id + '/',
      detail: d.name,
      image: '/posters/' + id + '.webp',
    })),
  ])
export function title(id: string) {
  return (
    titles[id] ??
    films[id].title
      .replace(/\s+/g, ' ')
      .replace(/\s+,/g, ',')
      .replace(/,([^ ])/g, ', $1')
      .replace(/(\d)\.? ?del\b/g, '$1. del')
      .replace(/\bmovie$/i, '')
      .replace(/\( /g, '(')
      .replace(/ - /g, ' – ')
      .replace(/\p{Lu}{3,}/gu, (word) =>
        word === 'ZDA' ? word : word[0] + word.slice(1).toLowerCase(),
      )
      .trim()
  )
}
