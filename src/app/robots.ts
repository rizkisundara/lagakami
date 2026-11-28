import type { MetadataRoute } from 'next'
import { getPublicSiteUrl } from '@/lib/public-site-url'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getPublicSiteUrl()
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/login', '/register'] }],
    ...(siteUrl ? { sitemap: new URL('/sitemap.xml', siteUrl).href } : {}),
  }
}
