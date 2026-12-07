# Test Instructions - Setelah Fix RLS

## Status Database
✅ RLS policies sudah diperbaiki dan applied ke production  
✅ Computers: Ada 2 data (PC-01, tes)  
⚠️ Products: **KOSONG** - belum ada data

## Test 1: Computers (ada data)

1. **Hard refresh browser:**
   - Chrome/Edge: `Ctrl + Shift + R` atau `Ctrl + F5`
   - Firefox: `Ctrl + Shift + R`
   - Atau buka Incognito/Private window

2. Login sebagai CASHIER

3. Buka `/cashier/computers`

4. **Expected result:** Muncul 2 komputer:
   - Komputer 1 (PC-01) - AVAILABLE - Rp 8.000/jam
   - tes (tes) - AVAILABLE - Rp 8.000/jam

5. **Jika masih kosong:** Buka browser DevTools (F12) → Console tab → Screenshot error yang muncul

## Test 2: Products (belum ada data)

1. Buka `/cashier/pos`

2. **Expected result:** Halaman kosong dengan pesan "Tidak ada produk"

3. **Untuk test dengan data sample, jalankan SQL ini di Supabase Dashboard:**

```sql
-- Insert sample category
INSERT INTO product_categories (id, name, is_active) 
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'Makanan & Minuman', true)
ON CONFLICT (id) DO NOTHING;

-- Insert sample products
INSERT INTO products (name, sku, category_id, sell_price, buy_price, stock, unit, is_active)
VALUES 
  ('Mie Instan', 'F001', '550e8400-e29b-41d4-a716-446655440000', 5000, 3500, 100, 'pcs', true),
  ('Air Mineral 600ml', 'F002', '550e8400-e29b-41d4-a716-446655440000', 3000, 2000, 50, 'botol', true),
  ('Snack Ringan', 'F003', '550e8400-e29b-41d4-a716-446655440000', 7000, 5000, 75, 'pcs', true),
  ('Kopi Sachet', 'F004', '550e8400-e29b-41d4-a716-446655440000', 2000, 1500, 200, 'sachet', true),
  ('Teh Botol', 'F005', '550e8400-e29b-41d4-a716-446655440000', 4000, 2800, 60, 'botol', true)
ON CONFLICT (sku) DO NOTHING;
```

4. Refresh `/cashier/pos` → seharusnya muncul 5 products

## Test 3: Verifikasi Policy Working

Jika computers/products sudah muncul setelah hard refresh, berarti RLS policy fix berhasil.

**Technical verification:**
```sql
-- Test policy langsung
SELECT id, name, code FROM computers WHERE is_active = true;
SELECT id, name, sku, stock FROM products WHERE is_active = true AND stock > 0;
```

## Troubleshooting

### Computers masih tidak muncul setelah hard refresh
1. Cek console error di browser DevTools (F12)
2. Kemungkinan issue: Join ke `computer_sessions` atau `profiles`
3. Screenshot error dan report

### Products masih tidak muncul setelah insert sample data
1. Verify data inserted: `SELECT COUNT(*) FROM products WHERE is_active = true`
2. Hard refresh browser
3. Check console error

### "Profil tidak ditemukan" atau redirect ke login
1. Issue: User session tidak valid atau profile missing
2. Logout dan login ulang
3. Jika masih error, jalankan: `SELECT * FROM profiles WHERE email = 'your-email@example.com'`

## Next Steps

Setelah test berhasil:
1. ✅ Computers working → Done
2. ✅ Products working dengan sample data → Tambah products real via Admin panel
3. ⚠️ Jika masih ada table lain yang kosong (reservations, billing, dll) → Report untuk fix policy yang sama

## Questions?

Report hasil test dengan format:
- ✅ Computers: [berhasil/gagal] - [screenshot jika gagal]
- ✅ Products: [berhasil/gagal] - [screenshot jika gagal]
- Console errors: [paste error messages]
