import 'server-only'

import {
  CmsPageRouteSchema,
  HubSpotPageSchema,
  HubSpotPagesResponseSchema,
} from '@/schemas/hubspot-pages'
import type {HubSpotPage} from '@/schemas/hubspot-pages'

const HUBSPOT_API_URL = 'https://api.hubapi.com'

export type {CmsPageRoute} from '@/schemas/hubspot-pages'

function isArchivedCmsPage(
  page: Pick<HubSpotPage, 'archivedAt' | 'archivedInDashboard'>
) {
  const archivedAt = page.archivedAt ? Date.parse(page.archivedAt) : 0

  return page.archivedInDashboard === true || archivedAt > 0
}

function getAccessToken() {
  const accessToken = process.env.HUBSPOT_ACCESS_KEY

  if (!accessToken) {
    throw new Error('HUBSPOT_ACCESS_KEY is not configured')
  }

  return accessToken
}

async function hubSpotFetch(path: string, accept = 'application/json') {
  const response = await fetch(`${HUBSPOT_API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${getAccessToken()}`,
      Accept: accept,
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`HubSpot API request failed: ${response.status}`)
  }

  return response
}

export async function getCmsPages() {
  const response = await hubSpotFetch('/cms/v3/pages/site-pages?limit=100')
  return HubSpotPagesResponseSchema.parse(await response.json())
}

export async function getCmsPage(pageId: string) {
  const response = await hubSpotFetch(
    `/cms/v3/pages/site-pages/${encodeURIComponent(pageId)}`
  )

  return HubSpotPageSchema.parse(await response.json())
}

function slugifyPageTitle(title: string) {
  return title
    .normalize('NFKD')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
}

async function buildPageRoutes() {
  const {results} = await getCmsPages()
  const activePages = results.filter((page) => !isArchivedCmsPage(page))
  const baseSlugs = activePages.map(
    (page) => slugifyPageTitle(page.name) || `page-${page.id}`
  )
  const slugCounts = new Map<string, number>()

  baseSlugs.forEach((slug) => {
    slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1)
  })

  const routes = activePages.map((page, index) => {
    const baseSlug = baseSlugs[index]

    return CmsPageRouteSchema.parse({
      id: page.id,
      slug:
        slugCounts.get(baseSlug) === 1 ? baseSlug : `${baseSlug}-${page.id}`,
      title: page.name,
    })
  })

  return routes
}

export async function getCmsPageRoutes() {
  return buildPageRoutes()
}

export async function getCmsPageRouteBySlug(slug: string) {
  return (await buildPageRoutes()).find((route) => route.slug === slug)
}

export async function getPublishedTemplateSource(templatePath: string) {
  const encodedPath = templatePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')

  const response = await hubSpotFetch(
    `/cms/v3/source-code/published/content/${encodedPath}`,
    'application/octet-stream'
  )

  return response.text()
}

export async function getRenderedCmsPage(pageId: string) {
  const page = await getCmsPage(pageId)
  if (isArchivedCmsPage(page)) return null

  const pageUrl = new URL(page.url)

  if (pageUrl.protocol !== 'https:') {
    throw new Error(`HubSpot page ${pageId} does not have a secure URL`)
  }

  const response = await fetch(pageUrl, {
    headers: {Accept: 'text/html'},
    cache: 'no-store',
    redirect: 'follow',
  })

  if (!response.ok) {
    throw new Error(`HubSpot page request failed: ${response.status}`)
  }

  return {
    html: await response.text(),
    url: response.url || pageUrl.href,
  }
}
