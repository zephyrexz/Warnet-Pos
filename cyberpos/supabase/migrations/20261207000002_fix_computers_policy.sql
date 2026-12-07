-- Fix computers policy: same pattern as products

DROP POLICY IF EXISTS "Public can view active computers" ON computers;
DROP POLICY IF EXISTS "Staff can view all computers" ON computers;

CREATE POLICY "Anyone can view active computers" ON computers 
  FOR SELECT USING (is_active = true);

CREATE POLICY "Staff can view inactive computers" ON computers 
  FOR SELECT USING (
    is_active = false AND 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'CASHIER', 'TECHNICIAN')
    )
  );
