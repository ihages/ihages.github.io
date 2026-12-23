'use client'

import {useEffect, useState} from 'react'
import Link from 'next/link'
import {z} from 'zod'

import type {CmsPageRoute} from '@/schemas/hubspot-pages'
import {CmsPageRoutesResponseSchema} from '@/schemas/hubspot-pages'

type CmsPageListProps = {
  initialPages: CmsPageRoute[]
}

const CMS_PAGES_CACHE_KEY = 'cms-pages-cache-v1'

const CachedCmsPagesSchema = CmsPageRoutesResponseSchema.extend({
  etag: z.string(),
})

function getCachedCmsPages() {
  const value = localStorage.getItem(CMS_PAGES_CACHE_KEY)
  if (!value) return null

  try {
    const result = CachedCmsPagesSchema.safeParse(JSON.parse(value))
    return result.success ? result.data : null
  } catch {
    return null
  }
}

let pendingPagesRefresh: Promise<CmsPageRoute[]> | null = null

async function fetchCmsPages() {
  const cached = getCachedCmsPages()
  const response = await fetch('/api/cms/pages', {
    cache: 'no-store',
    headers: cached ? {'If-None-Match': cached.etag} : undefined,
  })

  if (response.status === 304 && cached) return cached.pages

  if (!response.ok) {
    throw new Error(`CMS page request failed: ${response.status}`)
  }

  const payload = CmsPageRoutesResponseSchema.parse(await response.json())
  const etag = response.headers.get('etag')
  if (etag) {
    localStorage.setItem(
      CMS_PAGES_CACHE_KEY,
      JSON.stringify({...payload, etag})
    )
  }

  return payload.pages
}

function refreshCmsPages() {
  if (!pendingPagesRefresh) {
    pendingPagesRefresh = fetchCmsPages().finally(() => {
      pendingPagesRefresh = null
    })
  }

  return pendingPagesRefresh
}

export function CmsPageList({initialPages}: CmsPageListProps) {
  const [pages, setPages] = useState(initialPages)
  const [refreshError, setRefreshError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function refreshPages() {
      try {
        const refreshedPages = await refreshCmsPages()

        if (active) {
          setPages(refreshedPages)
          setRefreshError(null)
        }
      } catch (error) {
        if (active) {
          setRefreshError(
            error instanceof Error ? error.message : 'Unknown request error'
          )
        }
      }
    }

    void refreshPages()
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      {refreshError && (
        <p role="alert">
          Could not refresh CMS pages: {refreshError}. Showing the last loaded
          list.
        </p>
      )}
      <ul>
        {pages.map((page) => (
          <li key={page.id}>
            <Link href={`/blog/${page.slug}`}>{page.title}</Link>
          </li>
        ))}
      </ul>
    </>
  )
}
