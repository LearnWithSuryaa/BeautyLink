-- ==============================================================================
-- OCI - STORAGE SCHEMA (Storage Bucket)
-- Script ini untuk membuat bucket penyimpanan gambar dan mengatur RLS (Security)
-- Eksekusi file ini di menu "SQL Editor" Supabase Anda.
-- ==============================================================================

-- 1. Buat bucket baru bernama 'service_images'
--    Pastikan public=true agar gambar bisa diakses tanpa otentikasi.
INSERT INTO storage.buckets (id, name, public) 
VALUES ('service_images', 'service_images', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Hapus policy lama (jika ada) untuk menghindari error duplicate
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;

-- 3. Policy: Semua orang (public) bisa melihat/membaca gambar (SELECT)
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'service_images' );

-- 4. Policy: Hanya user yang login yang bisa mengunggah gambar baru (INSERT)
CREATE POLICY "Authenticated users can upload images" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK ( bucket_id = 'service_images' );

-- 5. Policy: User hanya bisa menghapus dan mengubah gambar milik mereka sendiri (UPDATE/DELETE)
CREATE POLICY "Users can update their own images" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING ( bucket_id = 'service_images' AND owner = auth.uid() );

CREATE POLICY "Users can delete their own images" 
ON storage.objects FOR DELETE 
TO authenticated 
USING ( bucket_id = 'service_images' AND owner = auth.uid() );

-- ==============================================================================
-- AVATARS BUCKET (Profile Pictures)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Avatar Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'avatars' );

CREATE POLICY "Authenticated users can upload avatars" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK ( bucket_id = 'avatars' );

CREATE POLICY "Users can update their own avatars" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING ( bucket_id = 'avatars' AND owner = auth.uid() );

CREATE POLICY "Users can delete their own avatars" 
ON storage.objects FOR DELETE 
TO authenticated 
USING ( bucket_id = 'avatars' AND owner = auth.uid() );

-- ==============================================================================
-- REVIEW MEDIA BUCKET (Photos/Videos from reviews)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('review_media', 'review_media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Review Media Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'review_media' );

CREATE POLICY "Authenticated users can upload review media" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK ( bucket_id = 'review_media' );

CREATE POLICY "Users can update their own review media" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING ( bucket_id = 'review_media' AND owner = auth.uid() );

CREATE POLICY "Users can delete their own review media" 
ON storage.objects FOR DELETE 
TO authenticated 
USING ( bucket_id = 'review_media' AND owner = auth.uid() );
