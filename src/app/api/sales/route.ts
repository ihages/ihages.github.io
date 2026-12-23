import {z} from 'zod'

export const dynamic = 'force-dynamic'

const HUBSPOT_API_URL = 'https://api.hubapi.com'
const PurchaseSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  company: z.string().trim().min(1).max(120),
  county: z.string().trim().min(1).max(100),
  state: z.string().trim().length(2),
  tier: z.enum(['1', '2', '3']),
})
const tierDetails = {
  '1': {amount: '75', label: 'Tier 1'},
  '2': {amount: '125', label: 'Tier 2'},
  '3': {amount: '200', label: 'Tier 3'},
} as const

function getAccessToken() {
  const accessToken = process.env.HUBSPOT_SALES_ACCESS_KEY
  if (!accessToken) {
    throw new Error('HUBSPOT_SALES_ACCESS_KEY is not configured')
  }
  return accessToken
}

async function hubSpotFetch(path: string, init?: RequestInit) {
  return fetch(`${HUBSPOT_API_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getAccessToken()}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    cache: 'no-store',
  })
}

async function getDealPropertyNames() {
  const response = await hubSpotFetch('/crm/v3/properties/deals')
  if (!response.ok) return new Map<string, string>()
  const body = (await response.json()) as {
    results?: {name: string; label: string}[]
  }
  return new Map(
    (body.results ?? []).map(({label, name}) => [label.toLowerCase(), name])
  )
}

async function getIsabelleOwnerId() {
  if (process.env.HUBSPOT_DEAL_OWNER_ID)
    return process.env.HUBSPOT_DEAL_OWNER_ID
  const response = await hubSpotFetch('/crm/v3/owners?limit=500')
  if (!response.ok) return undefined
  const body = (await response.json()) as {
    results?: {id: string; firstName?: string; lastName?: string}[]
  }
  return body.results?.find(
    ({firstName, lastName}) =>
      `${firstName ?? ''} ${lastName ?? ''}`.trim().toLowerCase() ===
      'isabelle hageman'
  )?.id
}

type CrmObjectType = 'contacts' | 'companies' | 'products'

async function findCrmRecord(
  objectType: CrmObjectType,
  propertyName: 'email' | 'name' | 'hs_sku',
  value: string
) {
  const response = await hubSpotFetch(`/crm/v3/objects/${objectType}/search`, {
    method: 'POST',
    body: JSON.stringify({
      filterGroups: [{filters: [{propertyName, operator: 'EQ', value}]}],
      limit: 1,
    }),
  })
  const body = (await response.json()) as {
    results?: {id: string}[]
    message?: string
  }
  if (!response.ok) {
    throw new Error(
      `HubSpot ${objectType} search failed: ${body.message ?? response.status}`
    )
  }
  return body.results?.[0]?.id
}

async function getOrCreateCrmRecord(
  objectType: CrmObjectType,
  uniqueProperty: 'email' | 'name' | 'hs_sku',
  uniqueValue: string,
  properties: Record<string, string>
) {
  const existingId = await findCrmRecord(
    objectType,
    uniqueProperty,
    uniqueValue
  )
  if (existingId) return existingId

  const response = await hubSpotFetch(`/crm/v3/objects/${objectType}`, {
    method: 'POST',
    body: JSON.stringify({properties}),
  })
  const body = (await response.json()) as {id?: string; message?: string}
  if (!response.ok || !body.id) {
    throw new Error(
      `HubSpot ${objectType} creation failed: ${body.message ?? response.status}`
    )
  }
  return body.id
}

async function createLineItem(
  productId: string,
  dealId: string,
  name: string,
  price: string
) {
  const response = await hubSpotFetch('/crm/v3/objects/line_items', {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        name,
        quantity: '1',
        price,
        hs_product_id: productId,
      },
      associations: [
        {
          to: {id: dealId},
          types: [
            {associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 20},
          ],
        },
      ],
    }),
  })
  const body = (await response.json()) as {id?: string; message?: string}
  if (!response.ok || !body.id) {
    throw new Error(
      `HubSpot line item creation failed: ${body.message ?? response.status}`
    )
  }
  return body.id
}

async function createOrder({
  name,
  contactId,
  companyId,
  dealId,
  lineItemId,
}: {
  name: string
  contactId: string
  companyId: string
  dealId: string
  lineItemId: string
}) {
  const pipelineResponse = await hubSpotFetch('/crm/pipelines/2026-09/order')
  const pipelineBody = (await pipelineResponse.json()) as {
    results?: {
      id: string
      displayOrder: number
      stages: {
        id: string
        displayOrder: number
        metadata?: {state?: string}
      }[]
    }[]
    message?: string
  }
  if (!pipelineResponse.ok) {
    throw new Error(
      `HubSpot order pipeline lookup failed: ${pipelineBody.message ?? pipelineResponse.status}`
    )
  }
  const pipeline = pipelineBody.results?.sort(
    (a, b) => a.displayOrder - b.displayOrder
  )[0]
  const stages = pipeline?.stages.sort(
    (a, b) => a.displayOrder - b.displayOrder
  )
  const stage = stages?.[0]
  if (!pipeline || !stage) {
    throw new Error('HubSpot needs an order pipeline with at least one stage')
  }

  const response = await hubSpotFetch('/crm/objects/2026-09/order', {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        hs_order_name: name,
        hs_currency_code: 'USD',
        hs_source_store: 'County Data Store',
        hs_pipeline: pipeline.id,
        hs_pipeline_stage: stage.id,
      },
      associations: [
        {
          to: {id: contactId},
          types: [
            {associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 507},
          ],
        },
        {
          to: {id: companyId},
          types: [
            {associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 509},
          ],
        },
        {
          to: {id: dealId},
          types: [
            {associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 512},
          ],
        },
        {
          to: {id: lineItemId},
          types: [
            {associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 513},
          ],
        },
      ],
    }),
  })
  const body = (await response.json()) as {id?: string; message?: string}
  if (!response.ok || !body.id) {
    throw new Error(
      `HubSpot order creation failed: ${body.message ?? response.status}`
    )
  }
  return body.id
}

export async function POST(request: Request) {
  let purchase: z.infer<typeof PurchaseSchema>
  try {
    purchase = PurchaseSchema.parse(await request.json())
  } catch {
    return Response.json({error: 'Invalid purchase details.'}, {status: 400})
  }

  try {
    const tier = tierDetails[purchase.tier]
    const productSku =
      `county-data-${purchase.state}-${purchase.county}-tier-${purchase.tier}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    const [propertyNames, ownerId, contactId, companyId, productId] =
      await Promise.all([
        getDealPropertyNames(),
        getIsabelleOwnerId(),
        getOrCreateCrmRecord('contacts', 'email', purchase.email, {
          email: purchase.email,
          firstname: purchase.firstName,
          lastname: purchase.lastName,
          company: purchase.company,
        }),
        getOrCreateCrmRecord('companies', 'name', purchase.company, {
          name: purchase.company,
        }),
        getOrCreateCrmRecord('products', 'hs_sku', productSku, {
          name: `${purchase.county} County Data - ${tier.label}`,
          hs_sku: productSku,
          price: tier.amount,
          description: `${purchase.county} County, ${purchase.state} data package, ${tier.label}`,
        }),
      ])
    const properties: Record<string, string> = {
      dealname: `ECommerce County Data ${tier.label}`,
      dealstage: 'closedwon',
      pipeline: 'default',
      amount: tier.amount,
      closedate: new Date().toISOString(),
      description: [
        `Client: ${purchase.firstName} ${purchase.lastName}`,
        `Email: ${purchase.email}`,
        `Company: ${purchase.company}`,
        `County: ${purchase.county}`,
        `State: ${purchase.state}`,
        `Suite Level: ${purchase.tier}`,
      ]
        .filter(Boolean)
        .join('\n'),
    }

    new Map([
      ['county', purchase.county],
      ['state', purchase.state],
      ['suite level', purchase.tier],
    ]).forEach((value, label) => {
      const internalName = propertyNames.get(label)
      if (internalName) properties[internalName] = value
    })
    if (ownerId) properties.hubspot_owner_id = ownerId

    const associations = [
      {
        to: {id: contactId},
        types: [{associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3}],
      },
      {
        to: {id: companyId},
        types: [{associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 5}],
      },
    ]
    const response = await hubSpotFetch('/crm/v3/objects/deals', {
      method: 'POST',
      body: JSON.stringify({properties, associations}),
    })
    const body = (await response.json()) as {
      id?: string
      message?: string
      category?: string
    }
    if (!response.ok) {
      console.error(
        'HubSpot deal creation failed',
        response.status,
        body.message
      )
      const error =
        response.status === 403 && body.category === 'MISSING_SCOPES'
          ? 'HubSpot app needs crm.objects.deals.write scope.'
          : 'HubSpot could not create deal.'
      return Response.json({error}, {status: 502})
    }
    if (!body.id) throw new Error('HubSpot deal creation returned no record ID')

    const productName = `${purchase.county} County Data - ${tier.label}`
    const lineItemId = await createLineItem(
      productId,
      body.id,
      productName,
      tier.amount
    )
    const orderId = await createOrder({
      name: `${productName} - ${purchase.firstName} ${purchase.lastName}`,
      contactId,
      companyId,
      dealId: body.id,
      lineItemId,
    })

    return Response.json(
      {id: body.id, contactId, companyId, productId, lineItemId, orderId},
      {status: 201}
    )
  } catch (error) {
    console.error('Sales API error', error)
    return Response.json({error: 'Sales service unavailable.'}, {status: 500})
  }
}
