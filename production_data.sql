-- ==============================================================================
-- OCI - PRODUCTION DATASET (MASTER DATA)
-- Script ini berisi data fundamental (Master Data) yang wajib ada agar sistem
-- berjalan normal di lingkungan Production. Ini BUKAN dummy data.
-- Eksekusi file ini di menu "SQL Editor" Supabase Anda.
-- ==============================================================================

-- Bersihkan data master lama (opsional, hapus jika tidak ingin me-reset)
DELETE FROM sub_categories;
DELETE FROM categories;

-- 1. INSERT CATEGORIES
-- Menggunakan UUID statis agar relasi ke sub_categories lebih mudah dikelola
INSERT INTO categories (id, name, slug, icon_name, color_theme, bg_color, image_url) VALUES
('c0a80121-0000-4000-a000-000000000001', 'Makeup', 'makeup', 'Star', '#E8829A', '#FFF0F5', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop'),
('c0a80121-0000-4000-a000-000000000002', 'Hair & Styling', 'hair-styling', 'Scissors', '#E8829A', '#FFF0F5', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=400&fit=crop'),
('c0a80121-0000-4000-a000-000000000003', 'Nails', 'nails', 'Check', '#E8829A', '#FFF0F5', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop'),
('c0a80121-0000-4000-a000-000000000004', 'Spa & Massage', 'spa-massage', 'Heart', '#E8829A', '#FFF0F5', 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=400&fit=crop'),
('c0a80121-0000-4000-a000-000000000005', 'Fotografi', 'fotografi', 'Camera', '#E8829A', '#FFF0F5', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=400&fit=crop'),
('c0a80121-0000-4000-a000-000000000006', 'Sewa Busana', 'sewa-busana', 'ShoppingBag', '#E8829A', '#FFF0F5', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop');

-- 2. INSERT SUB-CATEGORIES
-- Mengaitkan sub-kategori ke UUID kategori di atas

-- Makeup Subs
INSERT INTO sub_categories (category_id, name) VALUES
('c0a80121-0000-4000-a000-000000000001', 'Bridal & Wedding'),
('c0a80121-0000-4000-a000-000000000001', 'Graduation / Wisuda'),
('c0a80121-0000-4000-a000-000000000001', 'Party / Event'),
('c0a80121-0000-4000-a000-000000000001', 'Photoshoot Makeup'),
('c0a80121-0000-4000-a000-000000000001', 'Engagement / Lamaran'),
('c0a80121-0000-4000-a000-000000000001', 'Bridesmaid & Family'),
('c0a80121-0000-4000-a000-000000000001', 'Additional Services');

-- Hair Subs
INSERT INTO sub_categories (category_id, name) VALUES
('c0a80121-0000-4000-a000-000000000002', 'Hair Styling & Sanggul'),
('c0a80121-0000-4000-a000-000000000002', 'Haircut (Potong Rambut)'),
('c0a80121-0000-4000-a000-000000000002', 'Coloring (Cat Rambut)'),
('c0a80121-0000-4000-a000-000000000002', 'Hair Treatment');

-- Nails Subs
INSERT INTO sub_categories (category_id, name) VALUES
('c0a80121-0000-4000-a000-000000000003', 'Gel Polish'),
('c0a80121-0000-4000-a000-000000000003', 'Nail Art / 3D Design'),
('c0a80121-0000-4000-a000-000000000003', 'Manicure & Pedicure'),
('c0a80121-0000-4000-a000-000000000003', 'Nail Extension');

-- Spa Subs
INSERT INTO sub_categories (category_id, name) VALUES
('c0a80121-0000-4000-a000-000000000004', 'Full Body Massage'),
('c0a80121-0000-4000-a000-000000000004', 'Face Massage & Facial'),
('c0a80121-0000-4000-a000-000000000004', 'Reflexology'),
('c0a80121-0000-4000-a000-000000000004', 'Body Scrub & Lulur');

-- Fotografi Subs
INSERT INTO sub_categories (category_id, name) VALUES
('c0a80121-0000-4000-a000-000000000005', 'Pre-Wedding & Engagement'),
('c0a80121-0000-4000-a000-000000000005', 'Wedding Day Coverage'),
('c0a80121-0000-4000-a000-000000000005', 'Studio Portrait'),
('c0a80121-0000-4000-a000-000000000005', 'Event & Party');

-- Sewa Busana Subs
INSERT INTO sub_categories (category_id, name) VALUES
('c0a80121-0000-4000-a000-000000000006', 'Gaun Pengantin (Bridal)'),
('c0a80121-0000-4000-a000-000000000006', 'Kebaya Modern & Tradisional'),
('c0a80121-0000-4000-a000-000000000006', 'Jas & Tuxedo Pria'),
('c0a80121-0000-4000-a000-000000000006', 'Pakaian Adat');

-- NOTE: 
-- Berbeda dengan "dummy_data.sql", file ini TIDAK menyuntikkan user palsu,
-- pesanan palsu, maupun profil fiktif. Seluruh User, Profil, dan Transaksi
-- nantinya akan terbentuk secara alami organik saat ada pengguna yang mendaftar 
-- dan bertransaksi di aplikasi OCI Anda yang sudah live.
