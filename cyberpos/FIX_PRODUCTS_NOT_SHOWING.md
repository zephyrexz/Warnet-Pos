# Fix: Products Tidak Muncul di POS

## Masalah
Items (PC, makanan, dll) tidak muncul di halaman POS.

## Penyebab
RLS Policy untuk `products` table terlalu strict. Policy "Staff can view all products" membutuhkan auth check yang conflict dengan "Public can view active products".

## Solusi 1: Jalankan SQL di Supabase Dashboard (RECOMMENDED)

1. Buka https://supabase.com/dashboard
2. Pilih project Anda
3. Buka **SQL Editor** → New Query
4. Copy dan jalankan SQL ini:

```sql
-- Fix products policy
DROP POLICY IF EXISTS "Public can view active products" ON products;
DROP POLICY IF EXISTS "Staff can view all products" ON products;

CREATE POLICY "Anyone can view active products" ON products 
  FOR SELECT USING (is_active = true);

CREATE POLICY "Staff can view inactive products" ON products 
  FOR SELECT USING (
    is_active = false AND 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'CASHIER')
    )
  );

-- Fix product_categories policy
DROP POLICY IF EXISTS "Public can view active categories" ON product_categories;
DROP POLICY IF EXISTS "Staff can view all categories" ON product_categories;

CREATE POLICY "Anyone can view active categories" ON product_categories 
  FOR SELECT USING (is_active = true);

CREATE POLICY "Staff can view inactive categories" ON product_categories 
  FOR SELECT USING (
    is_active = false AND 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'CASHIER')
    )
  );
```

5. Klik **Run** atau tekan Ctrl+Enter
6. Refresh halaman POS

## Solusi 2: Cek Apakah Ada Data Products

Jika setelah fix policy masih tidak muncul, cek apakah database ada data:

```sql
-- Cek jumlah products
SELECT COUNT(*) FROM products WHERE is_active = true AND stock > 0;

-- Lihat semua products
SELECT id, name, sku, sell_price, stock, is_active 
FROM products 
ORDER BY name;
```

Jika hasil = 0, artinya belum ada data. Tambah sample data:

```sql
-- Insert sample category
INSERT INTO product_categories (name, is_active) 
VALUES ('Makanan', true)
ON CONFLICT DO NOTHING
RETURNING id;

-- Insert sample products (ganti <category_id> dengan ID dari query atas)
INSERT INTO products (name, sku, category_id, sell_price, buy_price, stock, unit, is_active)
VALUES 
  ('Mie Instan', 'F001', '<category_id>', 5000, 3500, 100, 'pcs', true),
  ('Air Mineral', 'F002', '<category_id>', 3000, 2000, 50, 'botol', true),
  ('Snack', 'F003', '<category_id>', 7000, 5000, 75, 'pcs', true);
```

## Solusi 3: Temporary Disable RLS (TESTING ONLY)

Jika urgent untuk testing saja:

```sql
-- WARNING: Ini membuka akses public ke semua data!
-- Jangan pakai di production!
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories DISABLE ROW LEVEL SECURITY;
```

Jangan lupa enable kembali setelah testing:

```sql
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
```

## Verifikasi

Setelah fix, buka halaman POS (`/cashier/pos`) dan:
- Products harus muncul di grid
- Filter category harus berfungsi
- Search harus berfungsi
- Klik product harus masuk ke cart

## Technical Detail

**Root cause:** Policy lama menggunakan OR condition yang membuat Postgres RLS evaluator bingung:
- Policy "Public can view active products" → memerlukan `is_active = true`
- Policy "Staff can view all products" → memerlukan auth check via `auth.uid()`

Ketika kedua policy aktif bersamaan dengan OR semantics, auth check kadang fail di server component context.

**Fix:** Split jadi 2 policy terpisah dengan condition yang mutually exclusive:
- Active products → siapa saja bisa lihat (no auth check)
- Inactive products → hanya staff yang authenticated

Ini memastikan query di `app/cashier/pos/page.tsx` yang sudah filter `is_active = true` akan match policy pertama tanpa auth check.
