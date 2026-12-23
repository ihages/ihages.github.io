'use client'

import {FormEvent, useState} from 'react'

import {Button} from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {Input} from '@/components/ui/input'
import {Label} from '@/components/ui/label'
import {RadioGroup, RadioGroupItem} from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const counties = [
  {county: 'Alachua', state: 'FL'},
  {county: 'Brevard', state: 'FL'},
  {county: 'Miami-Dade', state: 'FL'},
  {county: 'Orange', state: 'FL'},
  {county: 'Palm Beach', state: 'FL'},
]
const tiers = [
  {value: '1', name: 'Tier 1', price: '$75', detail: 'Core county dataset'},
  {
    value: '2',
    name: 'Tier 2',
    price: '$125',
    detail: 'Core plus demographic data',
  },
  {
    value: '3',
    name: 'Tier 3',
    price: '$200',
    detail: 'Complete county dataset',
  },
]

export default function EcommerceForm() {
  const [county, setCounty] = useState('')
  const [tier, setTier] = useState('3')
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setStatus('submitting')
    setMessage('')
    const form = new FormData(formElement)
    const selectedCounty = counties.find((item) => item.county === county)

    try {
      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          firstName: form.get('firstName'),
          lastName: form.get('lastName'),
          email: form.get('email'),
          company: form.get('company'),
          county,
          state: selectedCounty?.state,
          tier,
        }),
      })
      const body = (await response.json()) as {id?: string; error?: string}
      if (!response.ok) throw new Error(body.error ?? 'Purchase failed.')
      setStatus('success')
      setMessage(`Purchase complete. HubSpot deal ${body.id} created.`)
      formElement.reset()
      setCounty('')
      setTier('3')
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Purchase failed.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Client details</CardTitle>
        <CardDescription>Fields marked with * are required.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-7" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="First name *"
              name="firstName"
              autoComplete="given-name"
              required
            />
            <Field
              label="Last name *"
              name="lastName"
              autoComplete="family-name"
              required
            />
            <Field
              label="Email *"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            <Field
              label="Company *"
              name="company"
              autoComplete="organization"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="county">County *</Label>
            <Select value={county} onValueChange={setCounty} required>
              <SelectTrigger id="county" className="w-full">
                <SelectValue placeholder="Select county" />
              </SelectTrigger>
              <SelectContent>
                {counties.map((item) => (
                  <SelectItem key={item.county} value={item.county}>
                    {item.county} County, {item.state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">Data tier *</legend>
            <RadioGroup
              value={tier}
              onValueChange={setTier}
              className="grid sm:grid-cols-3"
            >
              {tiers.map((item) => (
                <Label
                  key={item.value}
                  htmlFor={`tier-${item.value}`}
                  className="has-[[data-state=checked]]:border-primary flex cursor-pointer gap-3 rounded-lg border p-4"
                >
                  <RadioGroupItem
                    id={`tier-${item.value}`}
                    value={item.value}
                  />
                  <span className="space-y-1">
                    <span className="flex justify-between gap-3 font-semibold">
                      {item.name} <span>{item.price}</span>
                    </span>
                    <span className="text-muted-foreground block text-xs font-normal">
                      {item.detail}
                    </span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </fieldset>
          <Button
            type="submit"
            className="w-full"
            disabled={status === 'submitting'}
          >
            {status === 'submitting' ? 'Creating deal…' : 'Buy county data'}
          </Button>
          {message && (
            <p
              role="status"
              className={
                status === 'error'
                  ? 'text-destructive text-sm'
                  : 'text-sm text-green-700 dark:text-green-400'
              }
            >
              {message}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}

function Field({
  label,
  name,
  ...props
}: {label: string; name: string} & React.ComponentProps<'input'>) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...props} />
    </div>
  )
}
