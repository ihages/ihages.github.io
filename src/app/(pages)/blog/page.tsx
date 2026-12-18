import Link from 'next/link'

import {getCmsPageRoutes} from '@/lib/hubspot-cms'

export default async function BlogHome() {
  const cmsPages = await getCmsPageRoutes()

  return (
    <div>
      <h1>CMS Pages</h1>
      <div>
        <ul>
          {cmsPages.map((page) => (
            <li key={page.id}>
              <Link href={`/blog/${page.slug}`}>{page.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
