-- ==============================================================================
-- OCI / BeautyLink — RLS HARDENING + SCHEMA IMPROVEMENTS
-- Jalankan script ini di Supabase SQL Editor
-- ==============================================================================

-- ─────────────────────────────────────────────
-- 1. FIX: services — Pisahkan FOR ALL menjadi per-operation policies
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "Sellers can manage their own services." ON services;

CREATE POLICY "Sellers can insert own services" ON services
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own services" ON services
  FOR UPDATE USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete own services" ON services
  FOR DELETE USING (auth.uid() = seller_id);

-- ─────────────────────────────────────────────
-- 2. FIX: portfolio_images — Pisahkan FOR ALL
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "Sellers can manage their own portfolios." ON portfolio_images;

CREATE POLICY "Sellers can insert own portfolios" ON portfolio_images
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own portfolios" ON portfolio_images
  FOR UPDATE USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete own portfolios" ON portfolio_images
  FOR DELETE USING (auth.uid() = seller_id);

-- ─────────────────────────────────────────────
-- 3. FIX: orders — Admin bisa update order
-- ─────────────────────────────────────────────
CREATE POLICY "Admins can update orders" ON orders
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- ─────────────────────────────────────────────
-- 4. FIX: notifications — Allow insert (for triggers via SECURITY DEFINER)
-- ─────────────────────────────────────────────
CREATE POLICY "System can insert notifications" ON notifications
  FOR INSERT WITH CHECK (true);

-- ─────────────────────────────────────────────
-- 5. FIX: payment_methods — Pisahkan FOR ALL
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "Customers can manage own payment methods." ON payment_methods;

CREATE POLICY "Customers can insert own payment methods" ON payment_methods
  FOR INSERT WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Customers can update own payment methods" ON payment_methods
  FOR UPDATE USING (auth.uid() = customer_id)
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Customers can delete own payment methods" ON payment_methods
  FOR DELETE USING (auth.uid() = customer_id);

-- ─────────────────────────────────────────────
-- 6. FIX: ledger — Allow insert for SECURITY DEFINER triggers
-- ─────────────────────────────────────────────
CREATE POLICY "System can insert ledger entries" ON ledger
  FOR INSERT WITH CHECK (true);

-- ─────────────────────────────────────────────
-- 7. FIX: promos — Pisahkan admin FOR ALL
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can manage promos." ON promos;

CREATE POLICY "Admins can insert promos" ON promos
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "Admins can update promos" ON promos
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "Admins can delete promos" ON promos
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- ─────────────────────────────────────────────
-- 8. SCHEMA: Tambah updated_at ke semua tabel utama
-- ─────────────────────────────────────────────

-- Enable moddatetime extension (untuk auto-update updated_at)
CREATE EXTENSION IF NOT EXISTS moddatetime;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE services ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE withdrawals ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Auto-update triggers for updated_at
CREATE OR REPLACE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION moddatetime(updated_at);

CREATE OR REPLACE TRIGGER set_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION moddatetime(updated_at);

CREATE OR REPLACE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION moddatetime(updated_at);

CREATE OR REPLACE TRIGGER set_withdrawals_updated_at
  BEFORE UPDATE ON withdrawals
  FOR EACH ROW EXECUTE FUNCTION moddatetime(updated_at);

-- ─────────────────────────────────────────────
-- 9. SCHEMA: Tambah payment_pin ke profiles (hashed)
-- ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS payment_pin TEXT;

-- ✅ Script selesai
-- Jalankan di Supabase SQL Editor → "Run"
