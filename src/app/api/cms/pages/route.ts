import {createHash} from 'node:crypto'

import {getCmsPageRoutes} from '@/lib/hubspot-cms'
import {CmsPageRoutesResponseSchema} from '@/schemas/hubspot-pages'

export const dynamic = 'force-dynamic'

function matchesEtag(ifNoneMatch: string | null, etag: string) {
  if (!ifNoneMatch) return false
  if (ifNoneMatch.trim() === '*') return true

  return [...ifNoneMatch.matchAll(/(?:W\/)?"[^"]*"/g)].some(
    ([candidate]) => candidate.replace(/^W\//, '') === etag
  )
}

export async function GET(request: Request) {
  const payload = CmsPageRoutesResponseSchema.parse({
    pages: await getCmsPageRoutes(),
  })
  const body = JSON.stringify(payload)
  const etag = `"${createHash('sha256').update(body).digest('base64url')}"`
  const headers = new Headers({
    ETag: etag,
    'Cache-Control': 'private, no-cache, must-revalidate',
    'Content-Type': 'application/json; charset=utf-8',
    Vary: 'If-None-Match',
  })

  if (matchesEtag(request.headers.get('if-none-match'), etag)) {
    return new Response(null, {status: 304, headers})
  }

  return new Response(body, {headers})
}
