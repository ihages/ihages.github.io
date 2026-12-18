import {getCmsPageRouteBySlug, getRenderedCmsPage} from '@/lib/hubspot-cms'

type RenderedCmsPageContext = {
  params: Promise<{pageId: string}>
}

function escapeHtmlAttribute(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export async function GET(_request: Request, {params}: RenderedCmsPageContext) {
  const {pageId: slug} = await params
  const page = await getCmsPageRouteBySlug(slug)

  if (!page) {
    return new Response('CMS page not found', {status: 404})
  }

  const {html, url} = await getRenderedCmsPage(page.id)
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

  return new Response(localHtml, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
