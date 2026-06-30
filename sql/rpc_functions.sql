-- ==============================================================================
-- OCI / BeautyLink — RPC FUNCTIONS & AUTOMATION TRIGGERS
-- Jalankan script ini di Supabase SQL Editor SETELAH rls_hardening.sql
-- ==============================================================================

-- ─────────────────────────────────────────────
-- 1. RPC: Set Payment PIN (hash sebelum simpan)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_payment_pin(new_pin TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  IF LENGTH(new_pin) != 6 THEN
    RAISE EXCEPTION 'PIN harus 6 digit';
  END IF;

  UPDATE profiles 
  SET payment_pin = crypt(new_pin, gen_salt('bf'))
  WHERE id = auth.uid();

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 2. RPC: Verify Payment PIN (server-side comparison)
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION verify_payment_pin(pin_input TEXT)
RETURNS BOOLEAN AS $$
DECLARE 
  stored_pin TEXT;
BEGIN
  SELECT payment_pin INTO stored_pin 
  FROM profiles 
  WHERE id = auth.uid();

  IF stored_pin IS NULL THEN
    RETURN false;
  END IF;

  RETURN stored_pin = crypt(pin_input, stored_pin);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 3. RPC: Check if PIN exists
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION has_payment_pin()
RETURNS BOOLEAN AS $$
DECLARE 
  stored_pin TEXT;
BEGIN
  SELECT payment_pin INTO stored_pin 
  FROM profiles 
  WHERE id = auth.uid();

  RETURN stored_pin IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 4. RPC: Validate Voucher Code
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION validate_voucher(code TEXT)
RETURNS JSON AS $$
DECLARE 
  promo RECORD;
BEGIN
  SELECT * INTO promo 
  FROM promos 
  WHERE discount_code = code 
    AND is_active = true
    AND (valid_until IS NULL OR valid_until::date >= CURRENT_DATE);

  IF NOT FOUND THEN
    RETURN json_build_object('valid', false, 'error', 'Voucher tidak ditemukan atau sudah kedaluwarsa');
  END IF;

  RETURN json_build_object(
    'valid', true,
    'discount_pct', promo.discount_pct,
    'title', promo.title,
    'id', promo.id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────
-- 5. TRIGGER: Auto-create ledger entry when order completed
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_order_completed()
RETURNS TRIGGER AS $$
DECLARE
  last_balance NUMERIC;
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    -- Get latest balance
    SELECT COALESCE(balance, 0) INTO last_balance
    FROM ledger ORDER BY created_at DESC LIMIT 1;

    IF last_balance IS NULL THEN
      last_balance := 0;
    END IF;

    -- Insert commission income entry
    INSERT INTO ledger (type, category, amount, balance, description)
    VALUES (
      'income',
      'Komisi',
      NEW.commission_amount,
      last_balance + NEW.commission_amount,
      'Komisi order #' || LEFT(NEW.id::text, 8) || ' — ' || 
        COALESCE((SELECT name FROM services WHERE id = NEW.service_id), 'Layanan')
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_order_completed ON orders;
CREATE TRIGGER on_order_completed
  AFTER UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION handle_order_completed();

-- ─────────────────────────────────────────────
-- 6. TRIGGER: Auto-create ledger entry when withdrawal approved
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_withdrawal_approved()
RETURNS TRIGGER AS $$
DECLARE
  last_balance NUMERIC;
  seller_name TEXT;
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    -- Get latest balance
    SELECT COALESCE(balance, 0) INTO last_balance
    FROM ledger ORDER BY created_at DESC LIMIT 1;

    IF last_balance IS NULL THEN
      last_balance := 0;
    END IF;

    -- Get seller name
    SELECT full_name INTO seller_name
    FROM profiles WHERE id = NEW.seller_id;

    -- Insert withdrawal expense entry
    INSERT INTO ledger (type, category, amount, balance, description)
    VALUES (
      'expense',
      'Withdrawal',
      NEW.amount,
      last_balance - NEW.amount,
      'Penarikan #' || LEFT(NEW.id::text, 8) || ' — ' || COALESCE(seller_name, 'Seller') ||
        ' ke ' || NEW.bank_name || ' ' || NEW.account_number
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_withdrawal_approved ON withdrawals;
CREATE TRIGGER on_withdrawal_approved
  AFTER UPDATE ON withdrawals
  FOR EACH ROW EXECUTE FUNCTION handle_withdrawal_approved();

-- ─────────────────────────────────────────────
-- 7. TRIGGER: Review aggregation → update service rating
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_service_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE services SET
    rating = (SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE service_id = NEW.service_id),
    reviews_count = (SELECT COUNT(*) FROM reviews WHERE service_id = NEW.service_id)
  WHERE id = NEW.service_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_review_inserted ON reviews;
CREATE TRIGGER on_review_inserted
  AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_service_rating();

-- ─────────────────────────────────────────────
-- 8. TRIGGER: Notify seller on new order
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION notify_new_order()
RETURNS TRIGGER AS $$
DECLARE
  svc_name TEXT;
  cust_name TEXT;
BEGIN
  SELECT name INTO svc_name FROM services WHERE id = NEW.service_id;
  SELECT full_name INTO cust_name FROM profiles WHERE id = NEW.customer_id;

  INSERT INTO notifications (user_id, type, title, content)
  VALUES (
    NEW.seller_id,
    'booking',
    'Pesanan Baru! 🎉',
    'Pesanan ' || COALESCE(svc_name, 'layanan') || ' dari ' || COALESCE(cust_name, 'customer') ||
      ' pada ' || NEW.booking_date::text || ' pukul ' || NEW.booking_time::text
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_new_order ON orders;
CREATE TRIGGER on_new_order
  AFTER INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION notify_new_order();

-- ─────────────────────────────────────────────
-- 9. TRIGGER: Notify customer on order status change
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION notify_order_status_change()
RETURNS TRIGGER AS $$
DECLARE
  svc_name TEXT;
  notif_title TEXT;
  notif_content TEXT;
BEGIN
  IF NEW.status != OLD.status THEN
    SELECT name INTO svc_name FROM services WHERE id = NEW.service_id;

    CASE NEW.status
      WHEN 'confirmed' THEN
        notif_title := 'Pesanan Dikonfirmasi ✅';
        notif_content := 'Pesananmu untuk ' || COALESCE(svc_name, 'layanan') || ' telah dikonfirmasi oleh seller.';
      WHEN 'completed' THEN
        notif_title := 'Pesanan Selesai 🎉';
        notif_content := 'Pesananmu untuk ' || COALESCE(svc_name, 'layanan') || ' telah selesai. Jangan lupa beri review!';
      WHEN 'cancelled' THEN
        notif_title := 'Pesanan Dibatalkan ❌';
        notif_content := 'Pesananmu untuk ' || COALESCE(svc_name, 'layanan') || ' telah dibatalkan.';
      ELSE
        RETURN NEW;
    END CASE;

    INSERT INTO notifications (user_id, type, title, content)
    VALUES (NEW.customer_id, 'booking', notif_title, notif_content);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_order_status_change ON orders;
CREATE TRIGGER on_order_status_change
  AFTER UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION notify_order_status_change();

-- ✅ Script selesai — semua triggers dan RPC functions terpasang
