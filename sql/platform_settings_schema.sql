-- ==============================================================================
-- OCI / BeautyLink - Platform Settings Schema
-- ==============================================================================

-- 1. Create table
CREATE TABLE IF NOT EXISTS public.platform_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Insert default values
INSERT INTO public.platform_settings (key, value, description)
VALUES 
    ('commission_rate', '10', 'Persentase komisi platform (contoh: 10 untuk 10%)'),
    ('min_withdrawal', '100000', 'Batas minimal penarikan dana oleh seller'),
    ('max_daily_transaction_customer', '50000000', 'Batas maksimal transaksi harian untuk customer'),
    ('max_daily_withdrawal_seller', '25000000', 'Batas maksimal penarikan harian untuk seller'),
    ('withdrawal_processing_days', '1-3', 'Estimasi hari proses penarikan dana')
ON CONFLICT (key) DO NOTHING;

-- 3. RLS Policies
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access (so customers and sellers can read settings like commission rate)
CREATE POLICY "Allow public read access on platform_settings"
    ON public.platform_settings
    FOR SELECT
    USING (true);

-- Allow only admins to update
CREATE POLICY "Allow admin update access on platform_settings"
    ON public.platform_settings
    FOR UPDATE
    USING (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
    );

-- Allow only admins to insert (optional, usually keys are static)
CREATE POLICY "Allow admin insert access on platform_settings"
    ON public.platform_settings
    FOR INSERT
    WITH CHECK (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
    );
