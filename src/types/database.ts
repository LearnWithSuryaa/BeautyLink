// Database types matching Supabase schema (supabase-schema.sql)

export type UserRole = 'customer' | 'seller' | 'admin';
export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type WithdrawalStatus = 'pending' | 'approved' | 'rejected';
export type LedgerType = 'income' | 'expense';
export type LedgerCategory = 'Komisi' | 'Withdrawal' | 'Operasional';
export type PaymentMethodType = 'card' | 'gopay' | 'ovo' | 'dana';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email?: string;
  avatar_url?: string;
  cover_url?: string;
  phone?: string;
  location?: string;
  bio?: string;
  specialty?: string;
  experience?: string;
  badge?: string;
  verified?: boolean;
  starting_price?: number;
  bank_name?: string;
  bank_account?: string;
  bank_owner?: string;
  npwp?: string;
  nib?: string;
  business_type?: string;
  payment_pin?: string;
  created_at: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon_name?: string;
  color_theme?: string;
  bg_color?: string;
  image_url?: string;
}

export interface SubCategory {
  id: string;
  category_id: string;
  name: string;
  created_at: string;
}

export interface Service {
  id: string;
  seller_id: string;
  category_id: string;
  sub_category_id?: string;
  name: string;
  price: number;
  original_price?: number;
  image_url?: string;
  duration?: string;
  description?: string;
  is_flash_sale: boolean;
  is_active: boolean;
  rating: number;
  reviews_count: number;
  sold_count: number;
  created_at: string;
  updated_at?: string;
}

export interface Order {
  id: string;
  customer_id: string;
  seller_id: string;
  service_id: string;
  status: OrderStatus;
  booking_date: string;
  booking_time: string;
  gross_amount: number;
  net_amount: number;
  commission_amount: number;
  notes?: string;
  payment_method?: string;
  created_at: string;
  updated_at?: string;
}

export interface Withdrawal {
  id: string;
  seller_id: string;
  amount: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  status: WithdrawalStatus;
  created_at: string;
  updated_at?: string;
}

export interface LedgerEntry {
  id: string;
  type: LedgerType;
  category: LedgerCategory;
  amount: number;
  balance: number;
  description?: string;
  created_at: string;
}

export interface Message {
  id: string;
  order_id?: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  order_id: string;
  customer_id: string;
  service_id: string;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface Promo {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  discount_code?: string;
  discount_pct?: string;
  valid_until?: string;
  gradient?: string;
  is_active: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  content?: string;
  is_read: boolean;
  created_at: string;
}

export interface PaymentMethod {
  id: string;
  customer_id: string;
  type: PaymentMethodType;
  brand?: string;
  last4?: string;
  expiry?: string;
  phone?: string;
  holder_name?: string;
  is_primary: boolean;
  created_at: string;
}

export interface PlatformSetting {
  id: string;
  key: string;
  value: string;
  description?: string;
  updated_at: string;
}

export interface PortfolioImage {
  id: string;
  seller_id: string;
  service_id?: string;
  image_url: string;
  caption?: string;
  created_at: string;
}
