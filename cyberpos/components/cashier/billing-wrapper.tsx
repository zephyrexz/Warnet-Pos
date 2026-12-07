'use client'

import dynamic from 'next/dynamic'

const BillingClient = dynamic(() => import("@/components/cashier/billing-client"), {
  ssr: false,
  loading: () => <div className="p-6 text-center">Loading...</div>
})

type Computer = {
  id: string
  code: string
  name: string
  status: string
  hourly_rate: number
  activeSession?: {
    id: string
    started_at: string
    hourly_rate: number
    planned_end_at?: string
  }
}

type BillingPlan = {
  id: string
  name: string
  duration_minutes?: number
  price: number
  billing_type: string
}

export default function BillingPageWrapper({
  computers,
  plans,
}: {
  computers: Computer[]
  plans: BillingPlan[]
}) {
  return <BillingClient computers={computers} plans={plans} />
}
