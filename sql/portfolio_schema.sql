-- ==============================================================================
-- OCI - SELLER PORTFOLIO SCHEMA
-- Script ini untuk membuat tabel portfolios dan bucket storage portfolios
-- Eksekusi file ini di menu "SQL Editor" Supabase Anda.
-- ==============================================================================

-- 1. Buat tabel portfolios
CREATE TABLE IF NOT EXISTS public.portfolios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Aktifkan RLS di tabel portfolios
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

-- 3. Policy Table: Semua orang bisa melihat (SELECT)
CREATE POLICY "Public profiles are viewable by everyone." 
ON public.portfolios FOR SELECT 
USING ( true );

-- 4. Policy Table: Hanya seller_id terkait yang bisa INSERT/UPDATE/DELETE
CREATE POLICY "Users can insert their own portfolio." 
ON public.portfolios FOR INSERT 
TO authenticated 
WITH CHECK ( auth.uid() = seller_id );

CREATE POLICY "Users can update their own portfolio." 
ON public.portfolios FOR UPDATE 
TO authenticated 
USING ( auth.uid() = seller_id );

CREATE POLICY "Users can delete their own portfolio." 
ON public.portfolios FOR DELETE 
TO authenticated 
USING ( auth.uid() = seller_id );

-- ==============================================================================
-- STORAGE BUCKET
-- ==============================================================================

-- 5. Buat bucket baru bernama 'portfolios'
INSERT INTO storage.buckets (id, name, public) 
VALUES ('portfolios', 'portfolios', true)
ON CONFLICT (id) DO NOTHING;

-- 6. Policy Storage
CREATE POLICY "Portfolio Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'portfolios' );

CREATE POLICY "Authenticated users can upload portfolios" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK ( bucket_id = 'portfolios' );

CREATE POLICY "Users can update their own portfolios" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING ( bucket_id = 'portfolios' AND owner = auth.uid() );

CREATE POLICY "Users can delete their own portfolios" 
ON storage.objects FOR DELETE 
TO authenticated 
USING ( bucket_id = 'portfolios' AND owner = auth.uid() );
