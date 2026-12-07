import { getAuthProfile } from "@/lib/auth-helpers"
import { createClient } from "@/lib/supabase/server"
import ProductsClient from "@/components/admin/products-client"

export default async function ProductsPage() {
  const supabase = await createClient()

  const [profile, productsResult, categoriesResult] = await Promise.all([
    getAuthProfile(),
    supabase
      .from('products')
      .select('*, product_categories (id, name)')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    supabase
      .from('product_categories')
      .select('id, name')
      .eq('is_active', true)
      .order('name', { ascending: true })
  ])

  return (
    <ProductsClient 
      initialProducts={productsResult.data || []} 
      categories={categoriesResult.data || []}
      userRole={profile.role}
    />
  )
}
