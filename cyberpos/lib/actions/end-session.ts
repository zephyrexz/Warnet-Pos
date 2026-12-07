'use server'

import { createClient } from '@/lib/supabase/server'
import { requireRole } from '@/lib/auth-helpers'
import { revalidatePath } from 'next/cache'

export async function endComputerSession(computerId: string) {
  await requireRole(['OWNER', 'ADMIN', 'CASHIER'])
  const supabase = await createClient()

  try {
    // 1. Find active session for this computer
    const { data: session, error: sessionError } = await supabase
      .from('computer_sessions')
      .select('id, started_at, hourly_rate, discount_percent')
      .eq('computer_id', computerId)
      .is('ended_at', null)
      .single()

    if (sessionError || !session) {
      return { 
        success: false, 
        error: 'Tidak ada sesi aktif' 
      }
    }

    // 2. Calculate duration and cost
    const startTime = new Date(session.started_at).getTime()
    const endTime = Date.now()
    const durationMinutes = Math.ceil((endTime - startTime) / (1000 * 60))
    const durationHours = durationMinutes / 60
    
    const subtotal = durationHours * Number(session.hourly_rate)
    const discount = subtotal * (Number(session.discount_percent) / 100)
    const total = Math.ceil(subtotal - discount)

    // 3. End session
    const { error: updateError } = await supabase
      .from('computer_sessions')
      .update({ 
        ended_at: new Date(endTime).toISOString() 
      })
      .eq('id', session.id)

    if (updateError) {
      return { 
        success: false, 
        error: updateError.message 
      }
    }

    // 4. Update computer status
    await supabase
      .from('computers')
      .update({ status: 'AVAILABLE' })
      .eq('id', computerId)

    revalidatePath('/cashier/billing')
    revalidatePath('/cashier/computers')

    return {
      success: true,
      billing: {
        durationMinutes,
        hourlyRate: Number(session.hourly_rate),
        subtotal,
        discount,
        total
      }
    }
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || 'Terjadi kesalahan' 
    }
  }
}
