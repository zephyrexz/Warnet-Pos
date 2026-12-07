-- Fix product_categories policy: same pattern as products

DROP POLICY IF EXISTS "Public can view active categories" ON product_categories;
DROP POLICY IF EXISTS "Staff can view all categories" ON product_categories;

CREATE POLICY "Anyone can view active categories" ON product_categories 
  FOR SELECT USING (is_active = true);

CREATE POLICY "Staff can view all categories" ON product_categories 
  FOR SELECT USING (
    is_active = false AND 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'CASHIER')
    )
  );
