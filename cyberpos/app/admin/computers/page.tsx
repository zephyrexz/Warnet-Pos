import { getAuthProfile } from "@/lib/auth-helpers"
import { createClient } from "@/lib/supabase/server"
import ComputersClient from "@/components/admin/computers-client"

export default async function ComputersPage() {
  const supabase = await createClient()

  const [profile, computersResult] = await Promise.all([
    getAuthProfile(),
    supabase
      .from('computers')
      .select(`
        *,
        computer_sessions!computer_sessions_computer_id_fkey (
          id,
          started_at,
          ended_at,
          customer_id,
          profiles!computer_sessions_customer_id_fkey (full_name)
        )
      `)
      .eq('is_active', true)
      .order('code', { ascending: true })
  ])

  return <ComputersClient initialComputers={computersResult.data || []} userRole={profile.role} />
}
