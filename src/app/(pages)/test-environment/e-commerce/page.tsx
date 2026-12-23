import type {Metadata} from 'next'

import EcommerceForm from './ecommerce-form'

export const metadata: Metadata = {
  title: 'County Data Store | Test Environment',
  description: 'Test checkout for county data packages.',
}

export default function EcommercePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 space-y-2">
        <p className="text-muted-foreground text-sm font-medium tracking-widest uppercase">
          Test environment
        </p>
        <h1 className="text-3xl font-bold tracking-tight">County data store</h1>
        <p className="text-muted-foreground">
          Pick county and package. Submitting creates closed-won HubSpot deal.
        </p>
      </div>
      <EcommerceForm />
    </main>
  )
}
