import {createHash} from 'node:crypto'

import {getCmsPageRouteBySlug, getRenderedCmsPage} from '@/lib/hubspot-cms'

export const dynamic = 'force-dynamic'

type CmsPageSourceContext = {
  params: Promise<{pageId: string}>
}

function escapeHtmlAttribute(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function matchesEtag(ifNoneMatch: string | null, etag: string) {
  if (!ifNoneMatch) return false
  if (ifNoneMatch.trim() === '*') return true

  return [...ifNoneMatch.matchAll(/(?:W\/)?"[^"]*"/g)].some(
    ([candidate]) => candidate.replace(/^W\//, '') === etag
  )
}

export async function GET(request: Request, {params}: CmsPageSourceContext) {
  const {pageId: slug} = await params
  const page = await getCmsPageRouteBySlug(slug)

  if (!page) {
    return new Response('CMS page not found', {status: 404})
  }

  const renderedPage = await getRenderedCmsPage(page.id)
  if (!renderedPage) {
    return new Response('CMS page not found', {status: 404})
  }

  const {html, url} = renderedPage
  // Keep relative assets and links in the fetched HTML pointed at HubSpot.
  const base = `<base href="${escapeHtmlAttribute(url)}">`
  // The parent Next.js layout already renders these site-shell elements.
  const contentOnlyHtml = html
    .replace(
      /<header\b[^>]*class=["'][^"']*\bsite-header\b[^"']*["'][^>]*>[\s\S]*?<\/header>/i,
      ''
    )
    .replace(
      /<nav\b[^>]*class=["'][^"']*\bsite-breadcrumbs\b[^"']*["'][^>]*>[\s\S]*?<\/nav>/i,
      ''
    )
  const localHtml = /<head(?:\s[^>]*)?>/i.test(contentOnlyHtml)
    ? contentOnlyHtml.replace(/<head(\s[^>]*)?>/i, (head) => `${head}${base}`)
    : `${base}${contentOnlyHtml}`

  const etag = `"${createHash('sha256').update(localHtml).digest('base64url')}"`
  const headers = new Headers({
    ETag: etag,
    'Cache-Control': 'private, no-cache, must-revalidate',
    'Content-Type': 'text/html; charset=utf-8',
    Vary: 'If-None-Match',
    'X-Content-Type-Options': 'nosniff',
  })

  if (matchesEtag(request.headers.get('if-none-match'), etag)) {
    return new Response(null, {status: 304, headers})
  }

  return new Response(localHtml, {
    headers,
  })
}
