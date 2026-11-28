import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { getPublicSiteUrl } from '@/lib/public-site-url'

// Build-time execution must not query the configured deployment database.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getPublicSiteUrl()
  if (!siteUrl) return []

  const tournaments = await prisma.tournament.findMany({
    where: { deletedAt: null, isPublished: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  })

  return [
    { url: siteUrl.href, changeFrequency: 'weekly', priority: 1 },
    { url: new URL('/turnamen', siteUrl).href, changeFrequency: 'daily', priority: .9 },
    ...tournaments.map(tournament => ({
      url: new URL('/turnamen/' + encodeURIComponent(tournament.slug), siteUrl).href,
      lastModified: tournament.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: .8,
    })),
  ]
}
