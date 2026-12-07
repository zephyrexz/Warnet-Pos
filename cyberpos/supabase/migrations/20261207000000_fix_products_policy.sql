-- Fix products policy: public access untuk active products tanpa auth check
-- Staff tetap bisa view all via separate policy

DROP POLICY IF EXISTS "Public can view active products" ON products;
DROP POLICY IF EXISTS "Staff can view all products" ON products;

-- Public (unauthenticated & authenticated) bisa view active products
CREATE POLICY "Anyone can view active products" ON products 
  FOR SELECT USING (is_active = true);

-- Staff bisa view semua products (including inactive)
CREATE POLICY "Staff can view all products" ON products 
  FOR SELECT USING (
    is_active = false AND 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'CASHIER')
    )
  );
