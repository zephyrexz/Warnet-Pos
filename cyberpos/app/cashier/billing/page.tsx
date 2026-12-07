import { requireRole } from "@/lib/auth-helpers"
import { createClient } from "@/lib/supabase/server"
import BillingPageWrapper from "@/components/cashier/billing-wrapper"

export default async function BillingPage() {
  await requireRole(['CASHIER', 'OWNER', 'ADMIN'])
  const supabase = await createClient()

  // Fetch computers with their active sessions
  const [computersResult, plansResult, sessionsResult] = await Promise.all([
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
      .order('price', { ascending: true }),
    supabase
      .from('computer_sessions')
      .select('id, computer_id, started_at, hourly_rate, planned_end_at')
      .is('ended_at', null)
  ])

  // Map sessions to computers
  const computers = computersResult.data?.map(comp => ({
    ...comp,
    activeSession: sessionsResult.data?.find(s => s.computer_id === comp.id)
  })) || []

  return (
    <BillingPageWrapper 
      computers={computers} 
      plans={plansResult.data || []}
    />
  )
}
