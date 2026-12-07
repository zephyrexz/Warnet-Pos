import { requireRole } from "@/lib/auth-helpers"
import { createClient } from "@/lib/supabase/server"
import dynamic from 'next/dynamic'

const BillingClient = dynamic(() => import("@/components/cashier/billing-client"), {
  ssr: false,
  loading: () => <div className="p-6 text-center">Loading...</div>
})

export default async function BillingPage() {
  await requireRole(['CASHIER', 'OWNER', 'ADMIN'])
  const supabase = await createClient()

  // Simple query tanpa join - sessions dihandle di client via API
  const [computersResult, plansResult] = await Promise.all([
    supabase
      .from('computers')
      .select('id, code, name, status, hourly_rate')
      .eq('is_active', true)
      .in('status', ['AVAILABLE', 'IN_USE'])
      .order('code', { ascending: true }),
    supabase
      .from('billing_plans')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true })
  ])

  return (
    <BillingClient 
      computers={computersResult.data || []} 
      plans={plansResult.data || []}
    />
  )
}
