-- SUPABASE SCHEMA FOR BEAUTYLINK
-- Versi lengkap — selaras dengan seluruh logika UI

-- 1. Profiles Table (Extending Auth Users)
CREATE TABLE profiles (
    id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('customer', 'seller', 'admin')),
    full_name TEXT,
    email TEXT,
    avatar_url TEXT,
    cover_url TEXT,
    phone TEXT,
    location TEXT,
    bio TEXT,
    -- Seller / MUA specific fields
    specialty TEXT,
    experience TEXT,
    badge TEXT,
    verified BOOLEAN DEFAULT false,
    starting_price NUMERIC,
    bank_name TEXT,
    bank_account TEXT,
    bank_owner TEXT,
    npwp TEXT,
    nib TEXT,
    business_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone."
ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile."
ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile."
ON profiles FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  requested_role TEXT;
  final_role TEXT;
BEGIN
  -- Ambil role dari metadata, default 'customer'
  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'customer');
  
  -- KEAMANAN: Jangan biarkan client-side membuat akun admin!
  -- Jika ada yang mencoba bypass via API, paksa jadikan customer.
  IF requested_role = 'admin' THEN
    final_role := 'customer';
  ELSE
    final_role := requested_role;
  END IF;

  INSERT INTO public.profiles (id, role, full_name, email, phone, specialty, experience)
  VALUES (
    NEW.id,
    final_role,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    NEW.raw_user_meta_data->>'specialty',
    NEW.raw_user_meta_data->>'experience'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Categories Table
CREATE TABLE categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    icon_name TEXT,
    color_theme TEXT,
    bg_color TEXT,
    image_url TEXT
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are viewable by everyone." ON categories FOR SELECT USING (true);

-- 3. Sub-categories Table
CREATE TABLE sub_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    category_id UUID REFERENCES categories(id) NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE sub_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sub categories viewable by everyone." ON sub_categories FOR SELECT USING (true);

-- 4. Services Table
CREATE TABLE services (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    seller_id UUID REFERENCES profiles(id) NOT NULL,
    category_id UUID REFERENCES categories(id) NOT NULL,
    sub_category_id UUID REFERENCES sub_categories(id),
    name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    original_price NUMERIC,
    image_url TEXT,
    duration TEXT,
    description TEXT,
    is_flash_sale BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    rating NUMERIC DEFAULT 0,
    reviews_count INTEGER DEFAULT 0,
    sold_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Services are viewable by everyone." ON services FOR SELECT USING (true);
CREATE POLICY "Sellers can manage their own services." ON services FOR ALL USING (auth.uid() = seller_id);

-- 5. Portfolio Images Table
CREATE TABLE portfolio_images (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    seller_id UUID REFERENCES profiles(id) NOT NULL,
    service_id UUID REFERENCES services(id),
    image_url TEXT NOT NULL,
    caption TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE portfolio_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Portfolios are viewable by everyone." ON portfolio_images FOR SELECT USING (true);
CREATE POLICY "Sellers can manage their own portfolios." ON portfolio_images FOR ALL USING (auth.uid() = seller_id);

-- 6. Orders Table
CREATE TABLE orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_id UUID REFERENCES profiles(id) NOT NULL,
    seller_id UUID REFERENCES profiles(id) NOT NULL,
    service_id UUID REFERENCES services(id) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    gross_amount NUMERIC NOT NULL,
    net_amount NUMERIC NOT NULL,
    commission_amount NUMERIC NOT NULL,
    notes TEXT,
    payment_method TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view own orders." ON orders FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Sellers can view their orders." ON orders FOR SELECT USING (auth.uid() = seller_id);
CREATE POLICY "Admins can view all orders." ON orders FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Customers can create orders." ON orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Sellers can update order status." ON orders FOR UPDATE USING (auth.uid() = seller_id);

-- 7. Withdrawals Table
CREATE TABLE withdrawals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    seller_id UUID REFERENCES profiles(id) NOT NULL,
    amount NUMERIC NOT NULL,
    bank_name TEXT NOT NULL,
    account_number TEXT NOT NULL,
    account_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sellers can view own withdrawals." ON withdrawals FOR SELECT USING (auth.uid() = seller_id);
CREATE POLICY "Sellers can insert withdrawals." ON withdrawals FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Admins can view all withdrawals." ON withdrawals FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Admins can update withdrawals." ON withdrawals FOR UPDATE USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- 8. Ledger (Buku Besar) Table
CREATE TABLE ledger (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    category TEXT NOT NULL CHECK (category IN ('Komisi', 'Withdrawal', 'Operasional')),
    amount NUMERIC NOT NULL,
    balance NUMERIC DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view ledger." ON ledger FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- 9. Messages (Chat) Table
CREATE TABLE messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id UUID REFERENCES orders(id),
    sender_id UUID REFERENCES profiles(id) NOT NULL,
    receiver_id UUID REFERENCES profiles(id) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their messages." ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages." ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update their received messages." ON messages FOR UPDATE USING (auth.uid() = receiver_id);

-- 10. Reviews Table
CREATE TABLE reviews (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id UUID REFERENCES orders(id) NOT NULL UNIQUE,
    customer_id UUID REFERENCES profiles(id) NOT NULL,
    service_id UUID REFERENCES services(id) NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    media_urls TEXT[] DEFAULT '{}',
    seller_reply TEXT,
    replied_at TIMESTAMPTZ,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews are viewable by everyone." ON reviews FOR SELECT USING (true);
CREATE POLICY "Customers can insert reviews." ON reviews FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Sellers can update review replies." ON reviews FOR UPDATE USING (
    EXISTS (
        SELECT 1 FROM services
        WHERE services.id = reviews.service_id
        AND services.seller_id = auth.uid()
    )
);

-- 11. Promos Table
CREATE TABLE promos (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    discount_code TEXT,
    discount_pct TEXT,
    valid_until TEXT,
    gradient TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE promos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Promos are viewable by everyone." ON promos FOR SELECT USING (true);
CREATE POLICY "Admins can manage promos." ON promos FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- 12. Notifications Table
CREATE TABLE notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications." ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications." ON notifications FOR UPDATE USING (auth.uid() = user_id);

-- 13. Payment Methods (Customer) Table
CREATE TABLE payment_methods (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    customer_id UUID REFERENCES profiles(id) NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('card', 'gopay', 'ovo', 'dana')),
    brand TEXT,
    last4 TEXT,
    expiry TEXT,
    phone TEXT,
    holder_name TEXT,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view own payment methods." ON payment_methods FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Customers can manage own payment methods." ON payment_methods FOR ALL USING (auth.uid() = customer_id);

-- 14. Platform Settings Table
CREATE TABLE platform_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Platform settings are viewable by everyone." ON platform_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage platform settings." ON platform_settings FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Seed default platform settings
INSERT INTO platform_settings (key, value, description) VALUES
  ('commission_rate', '10', 'Persentase komisi platform per transaksi (%)'),
  ('min_withdrawal', '100000', 'Minimum penarikan seller (Rp)'),
  ('max_daily_transaction_customer', '50000000', 'Batas transaksi harian per customer (Rp)'),
  ('max_daily_withdrawal_seller', '25000000', 'Batas penarikan harian per seller (Rp)'),
  ('withdrawal_processing_days', '1-3', 'Waktu proses penarikan (hari kerja)');
