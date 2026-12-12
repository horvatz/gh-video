import type { Metadata } from 'next'
import { site } from './catalog'
export const brand = 'Geza Horvat Video'
export function meta(
  path: string,
  title: string,
  description: string,
  image = '/places/slovenija-wide.webp',
): Metadata {
  const summary = description.replace(/\s+/g, ' ').trim()
  const desc = summary.length > 158 ? summary.slice(0, 155).replace(/\s+\S*$/, '') + '…' : summary
  return {
    title: path === '/' ? title + ' | ' + brand : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      siteName: brand,
      title: title + ' | ' + brand,
      description: desc,
      url: path,
      locale: 'sl_SI',
      type: 'website',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description: desc, images: [image] },
  }
}
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(
          /</g,
          '\\u003c',
        ),
      }}
    />
  )
}
export function Breadcrumbs({ items }: { items: [string, string][] }) {
  return (
    <JsonLd
      data={{
        '@type': 'BreadcrumbList',
        itemListElement: [['Domov', '/'], ...items].map(([name, url], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: site + url,
        })),
      }}
    />
  )
}
