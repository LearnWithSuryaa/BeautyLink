// UI-specific mapped types used across context providers and components

import type { OrderStatus, WithdrawalStatus } from './database';

/** Mapped product/service for display */
export interface MappedProduct {
  id: string;
  name: string;
  seller: string;
  sa?: string;
  cat: string;
  sub: string;
  cat_slug?: string;
  cat_name?: string;
  price: number;
  orig: number;
  rating: number;
  reviews: number;
  img: string;
  loc: string;
  sold: number;
  flash: boolean;
  duration?: string;
  description?: string;
}

/** Mapped order for display */
export interface MappedOrder {
  id: string;
  shortId: string;
  customer: string;
  seller?: string;
  svc: string;
  category?: string;
  date: string;
  time: string;
  status: OrderStatus;
  gross: number;
  net: number;
  commission: number;
  created_at: string;
  img?: string;
  amount?: number;
}

/** Mapped MUA (seller) for customer-facing display */
export interface MappedMUA {
  id: string;
  name: string;
  specialty: string;
  exp: string;
  rating: number;
  reviews: number;
  loc: string;
  badge: string;
  verified: boolean;
  price: number;
  avatar: string;
  cover: string;
  bio: string;
  services: MappedMUAService[];
  portfolio: { img: string; caption: string }[];
}

export interface MappedMUAService {
  id: string;
  name: string;
  price: number;
  duration: string;
  desc: string;
}

/** Mapped withdrawal for display */
export interface MappedWithdrawal {
  id: string;
  shortId: string;
  seller?: string;
  amount: number;
  bank: string;
  acct: string;
  name: string;
  status: WithdrawalStatus;
  date: string;
  avatar?: string;
}

/** Mapped category for display */
export interface MappedCategory {
  id: string;
  slug: string;
  title: string;
  icon?: string;
  subs: { id: string; name: string }[] | string[];
}

/** Mapped promo for display */
export interface MappedPromo {
  id: string;
  code: string;
  disc: string;
  title: string;
  desc: string;
  exp: string;
  img: string;
  gradient?: string;
}

/** Mapped notification for display */
export interface MappedNotification {
  id: string;
  type: string;
  title: string;
  desc: string;
  msg: string;
  icon: string;
  color: string;
  time: string;
  read: boolean;
  target: string | null;
}

/** Revenue chart data point */
export interface RevenueDataPoint {
  m: string;
  gross: number;
  net: number;
  comm: number;
}

/** Admin revenue chart data point */
export interface AdminRevenueDataPoint {
  m: string;
  rev: number;
  comm: number;
}

/** Daily stats for admin dashboard */
export interface DailyStatDataPoint {
  day: string;
  gmv: number;
  comm: number;
  orders: number;
}

/** Revenue by category for admin */
export interface RevenueByCat {
  cat: string;
  gmv: number;
  comm: number;
  orders: number;
  pct: number;
}

/** Activity log entry */
export interface ActivityLogEntry {
  id: string;
  type?: string;
  flow?: string;
  icon?: string;
  title: string;
  desc: string;
  date: string;
  time?: string;
  ref?: string;
  amount: number;
  status?: string;
}

/** Ledger entry for display */
export interface MappedLedgerEntry {
  date: string;
  desc: string;
  type: string;
  amount: number;
  bal: number;
  cat: string;
}

/** Status style mapping */
export interface StatusStyleMap {
  [key: string]: string;
}

/** Customer payment method for display */
export interface CustPaymentMethod {
  id: number;
  type: string;
  brand: string;
  last4?: string;
  expiry?: string;
  phone?: string;
  primary: boolean;
}
