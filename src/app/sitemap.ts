import type { MetadataRoute } from 'next'
import { site, filmIds, places } from '@/lib/catalog'
export const dynamic = 'force-static'
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    '/gallery/',
    '/about/',
    '/legal/',
    ...places.map((p) => '/drzava/' + p.slug + '/'),
    ...filmIds.map((id) => '/video/' + id + '/'),
  ].map((path) => ({ url: site + path }))
}
