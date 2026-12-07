'use server'

import { createClient } from '@/lib/supabase/server'
import { requireRole } from '@/lib/auth-helpers'

export async function getComputersData() {
  await requireRole(['CASHIER', 'OWNER', 'ADMIN'])
  const supabase = await createClient()

  const { data: computers, error } = await supabase
    .from('computers')
    .select('id, name, code, status, hourly_rate, is_active')
    .eq('is_active', true)
    .order('code', { ascending: true })

  if (error) {
    console.error('Computers query error:', error)
    return { computers: [], error: error.message }
  }

  return { computers: computers || [], error: null }
}
