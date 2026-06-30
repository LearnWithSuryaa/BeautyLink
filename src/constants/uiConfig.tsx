import {
  ShoppingBag,
  Search,
  ReceiptText,
  MessageSquare,
  Bell,
  User,
  Settings,
  BarChart2,
  Wallet,
  Package,
  Store,
  Calendar,
  Image,
} from "lucide-react";

export const CUST_MENUS = [
  {
    id: "dashboard",
    label: "Beranda",
    icon: <ShoppingBag size={18} />,
    badge: 0,
  },
  { id: "belanja", label: "Temukan MUA", icon: <Search size={18} />, badge: 0 },
  {
    id: "riwayat",
    label: "Riwayat Pesanan",
    icon: <ReceiptText size={18} />,
    badge: 0,
  },
  { id: "chat", label: "Chat", icon: <MessageSquare size={18} />, badge: 0 },
  { id: "notifikasi", label: "Notifikasi", icon: <Bell size={18} />, badge: 0 },
  { id: "profil", label: "Profil", icon: <User size={18} />, badge: 0 },
  {
    id: "pengaturan",
    label: "Pengaturan",
    icon: <Settings size={18} />,
    badge: 0,
  },
];

export const SELLER_MENUS_LIST = [
  {
    id: "dashboard",
    label: "Ringkasan",
    icon: <BarChart2 size={18} />,
    badge: 0,
  },
  {
    id: "pesanan",
    label: "Pesanan",
    icon: <ShoppingBag size={18} />,
    badge: 0,
  },
  { id: "jadwal", label: "Jadwal", icon: <Calendar size={18} />, badge: 0 },
  {
    id: "kelola",
    label: "Kelola Layanan",
    icon: <Package size={18} />,
    badge: 0,
  },
  {
    id: "portofolio",
    label: "Portofolio",
    icon: <Image size={18} />,
    badge: 0,
  },
  {
    id: "pendapatan",
    label: "Pendapatan",
    icon: <Wallet size={18} />,
    badge: 0,
  },
  {
    id: "ulasan",
    label: "Ulasan",
    icon: <MessageSquare size={18} />,
    badge: 0,
  },
  { id: "chat", label: "Pesan", icon: <MessageSquare size={18} />, badge: 0 },
  { id: "notifikasi", label: "Notifikasi", icon: <Bell size={18} />, badge: 0 },
  {
    id: "laporan",
    label: "Laporan Bisnis",
    icon: <Store size={18} />,
    badge: 0,
  },
  {
    id: "pengaturan",
    label: "Pengaturan Toko",
    icon: <Settings size={18} />,
    badge: 0,
  },
];

export const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export const STATUS_LBL: Record<string, string> = {
  pending: "Menunggu",
  confirmed: "Dikonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  approved: "Disetujui",
  rejected: "Ditolak",
};

export const TESTIMONIALS = [
  {
    name: "Amanda Sari",
    role: "Customer",
    img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    text: '"Booking MUA untuk wisuda jadi gampang banget. Hasilnya memuaskan!"',
  },
  {
    name: "Diana Nail Studio",
    role: "Beauty Seller",
    img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    text: '"Omset naik 40% sejak gabung BeautyLink. Fitur kelola jadwalnya sangat membantu."',
  },
  {
    name: "Rina Wijaya",
    role: "Customer",
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
    text: '"Pelayanan ramah, tepat waktu, dan pilihan MUA-nya banyak yang profesional."',
  },
];

export const CUST_PAYMENTS = [
  {
    id: 1,
    type: "card",
    brand: "mastercard",
    last4: "4242",
    expiry: "12/25",
    primary: true,
  },
  {
    id: 2,
    type: "gopay",
    brand: "gopay",
    phone: "0812***8901",
    primary: false,
  },
];

export const MUAS: any[] = [];
export const NOTIFS_DATA: any[] = [];
export const PRODUCTS: any[] = [];
export const CATEGORIES: any[] = [];
export const SELLER_ORDERS: any[] = [];
export const ADMIN_DATA: any[] = [];
export const BOOKKEEPING: any[] = [];
export const DAILY_STATS: any[] = [];
export const REVENUE_BY_CAT: any[] = [];
export const WITHDRAWAL_REQUESTS: any[] = [];
export const ACTIVITY_LOG: any[] = [];
export const PROMOS: any[] = [];
