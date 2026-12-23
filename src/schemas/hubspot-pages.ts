import {z} from 'zod'

const DynamicObjectSchema = z.record(z.string(), z.unknown())

export const HubSpotPageTranslationSchema = z
  .object({
    archivedInDashboard: z.boolean().optional(),
    authorName: z.string().optional(),
    campaign: z.string().optional(),
    created: z.string().datetime({offset: true}).optional(),
    id: z.union([z.string(), z.number()]),
    name: z.string().optional(),
    password: z.string().optional(),
    publicAccessRules: z.array(z.unknown()).optional(),
    publicAccessRulesEnabled: z.boolean().optional(),
    publishDate: z.string().datetime({offset: true}).optional(),
    slug: z.string().optional(),
    state: z.string().optional(),
    updated: z.string().datetime({offset: true}).optional(),
    tagIds: z.array(z.union([z.string(), z.number()])).optional(),
  })
  .passthrough()

export const HubSpotPageSchema = z
  .object({
    abStatus: z.string().optional(),
    abTestId: z.string().optional(),
    archivedAt: z.string().datetime({offset: true}).optional(),
    archivedInDashboard: z.boolean().optional(),
    attachedStylesheets: z.array(DynamicObjectSchema).optional(),
    authorName: z.string().optional(),
    campaign: z.string().optional(),
    categoryId: z.number().int().optional(),
    contentGroupId: z.string().optional(),
    contentTypeCategory: z.union([z.string(), z.number()]).optional(),
    created: z.string().datetime({offset: true}).optional(),
    createdById: z.string().optional(),
    currentState: z.string().optional(),
    currentlyPublished: z.boolean().optional(),
    domain: z.string().optional(),
    dynamicPageDataSourceId: z.string().optional(),
    dynamicPageDataSourceType: z.number().int().optional(),
    dynamicPageHubDbTableId: z.string().optional(),
    enableDomainStylesheets: z.boolean().optional(),
    enableLayoutStylesheets: z.boolean().optional(),
    featuredImage: z.string().optional(),
    featuredImageAltText: z.string().optional(),
    folderId: z.string().optional(),
    footerHtml: z.string().optional(),
    headHtml: z.string().optional(),
    htmlTitle: z.string().optional(),
    id: z.string(),
    includeDefaultCustomCss: z.boolean().optional(),
    language: z.string().optional(),
    layoutSections: DynamicObjectSchema.optional(),
    linkRelCanonicalUrl: z.string().optional(),
    mabExperimentId: z.string().optional(),
    metaDescription: z.string().optional(),
    name: z.string(),
    pageExpiryDate: z.number().optional(),
    pageExpiryEnabled: z.boolean().optional(),
    pageExpiryRedirectId: z.number().optional(),
    pageExpiryRedirectUrl: z.string().optional(),
    pageRedirected: z.boolean().optional(),
    password: z.string().optional(),
    publicAccessRulesEnabled: z.boolean().optional(),
    publishDate: z.string().datetime({offset: true}).optional(),
    publishImmediately: z.boolean().optional(),
    slug: z.string().optional(),
    state: z.string().optional(),
    subcategory: z.string().optional(),
    templatePath: z.string().optional(),
    themeSettingsValues: DynamicObjectSchema.optional(),
    translatedFromId: z.string().optional(),
    translations: z.record(z.string(), HubSpotPageTranslationSchema).optional(),
    updated: z.string().datetime({offset: true}).optional(),
    updatedById: z.string().optional(),
    url: z.string(),
    useFeaturedImage: z.boolean().optional(),
    widgetContainers: DynamicObjectSchema.optional(),
    widgets: DynamicObjectSchema.optional(),
  })
  .passthrough()

export const HubSpotPagesResponseSchema = z.object({
  results: z.array(HubSpotPageSchema),
  total: z.number().int().nonnegative(),
  paging: z
    .object({
      next: z.object({
        after: z.string(),
        link: z.string(),
      }),
    })
    .optional(),
})

export const CmsPageRouteSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
})

export const CmsPageRoutesResponseSchema = z.object({
  pages: z.array(CmsPageRouteSchema),
})

export type HubSpotPage = z.infer<typeof HubSpotPageSchema>
export type HubSpotPagesResponse = z.infer<typeof HubSpotPagesResponseSchema>
export type CmsPageRoute = z.infer<typeof CmsPageRouteSchema>
