-- ==============================================================================
-- OCI / BeautyLink - Seller Verification (KYC) Schema Updates (FIXED)
-- ==============================================================================

-- 1. Tambahkan kolom-kolom baru untuk Verifikasi
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS id_card_url TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS selfie_url TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verification_notes TEXT;

-- 2. Amankan kolom sensitif dari modifikasi oleh Seller (Auto-Verify Exploit)
CREATE OR REPLACE FUNCTION public.prevent_auto_verify()
RETURNS TRIGGER AS $$
BEGIN
  -- Cek jika query dijalankan oleh user biasa (bukan service_role)
  IF current_setting('request.jwt.claims', true)::jsonb->>'role' = 'authenticated' THEN
      
      -- Jika query dijalankan via RPC admin, izinkan (bypass)
      IF current_setting('app.is_admin_rpc', true) = 'true' THEN
          RETURN NEW;
      END IF;

      -- Seller boleh mengajukan (mengubah status ke pending) tapi tidak boleh mengesahkan
      IF NEW.verification_status = 'verified' AND OLD.verification_status != 'verified' THEN
          RAISE EXCEPTION 'Unauthorized: Only admins can set verification_status to verified';
      END IF;
      
      -- Seller sama sekali tidak boleh menyentuh kolom "verified" boolean asli
      IF NEW.verified IS DISTINCT FROM OLD.verified THEN
          RAISE EXCEPTION 'Unauthorized: Only admins can toggle the verified boolean flag';
      END IF;
      
      -- Seller tidak boleh mengubah catatan penolakan dari admin
      IF NEW.verification_notes IS DISTINCT FROM OLD.verification_notes THEN
          NEW.verification_notes := OLD.verification_notes;
      END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_prevent_auto_verify ON profiles;
CREATE TRIGGER tr_prevent_auto_verify
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_auto_verify();

-- 3. RPC Function untuk Admin Memverifikasi Seller
CREATE OR REPLACE FUNCTION public.admin_verify_seller(p_seller_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Set flag sementara untuk bypass trigger keamanan di transaksi ini
  PERFORM set_config('app.is_admin_rpc', 'true', true);

  UPDATE public.profiles
  SET 
    verification_status = 'verified',
    verified = true,
    verification_notes = NULL
  WHERE id = p_seller_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. RPC Function untuk Admin Menolak Seller
CREATE OR REPLACE FUNCTION public.admin_reject_seller(p_seller_id UUID, p_notes TEXT)
RETURNS VOID AS $$
BEGIN
  -- Set flag sementara untuk bypass trigger keamanan di transaksi ini
  PERFORM set_config('app.is_admin_rpc', 'true', true);

  UPDATE public.profiles
  SET 
    verification_status = 'rejected',
    verified = false,
    verification_notes = p_notes
  WHERE id = p_seller_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
