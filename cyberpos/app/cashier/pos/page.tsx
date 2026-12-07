import { requireRole } from "@/lib/auth-helpers"
import { createClient } from "@/lib/supabase/server"
import POSClient from "@/components/cashier/pos-client"

export default async function POSPage() {
  await requireRole(['CASHIER', 'OWNER', 'ADMIN'])
  const supabase = await createClient()

  const [productsResult, categoriesResult] = await Promise.all([
    supabase
      .from('products')
      .select('*, product_categories (id, name)')
      .eq('is_active', true)
      .gt('stock', 0)
      .order('name', { ascending: true }),
    supabase
      .from('product_categories')
      .select('id, name')
      .eq('is_active', true)
      .order('name', { ascending: true })
  ])

  return <POSClient products={productsResult.data || []} categories={categoriesResult.data || []} />
}
