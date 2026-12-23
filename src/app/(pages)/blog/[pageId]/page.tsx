import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

import {CmsFrame} from '@/components/cms-frame'
import {getCmsPageRouteBySlug} from '@/lib/hubspot-cms'

type CmsPageProps = {
  params: Promise<{pageId: string}>
}

async function getPageRoute(slug: string) {
  const route = await getCmsPageRouteBySlug(slug)
  if (!route) notFound()
  return route
}

export async function generateMetadata({
  params,
}: CmsPageProps): Promise<Metadata> {
  const {pageId: slug} = await params
  const page = await getPageRoute(slug)

  return {title: page.title}
}

export default async function CmsPage({params}: CmsPageProps) {
  const {pageId: slug} = await params
  const page = await getPageRoute(slug)

  return (
    <CmsFrame src={`/api/cms/pages/${page.slug}/source`} title={page.title} />
  )
}
