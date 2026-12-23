import {CmsPageList} from '@/components/cms-page-list'
import {getCmsPageRoutes} from '@/lib/hubspot-cms'

export default async function BlogHome() {
  const cmsPages = await getCmsPageRoutes()

  return (
    <div>
      <h1>CMS Pages</h1>
      <CmsPageList initialPages={cmsPages} />
    </div>
  )
}
