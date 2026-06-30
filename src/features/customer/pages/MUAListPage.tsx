import { useState } from "react"
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts"
import {
  Search, Star, ShoppingCart, Bell, Settings, Menu, X, Check,
  Scissors, Send, Shield, BarChart2, FileText, ArrowLeft, MapPin,
  User, Wallet, Package, TrendingUp, Users, DollarSign, Plus, Edit,
  CheckCircle, XCircle, Upload, Gem, Globe, Lock, Mail, Camera,
  ChevronRight, Sparkles, Phone, Image, LogOut, Eye, EyeOff,
  Tag, Percent, Gift, Zap, SlidersHorizontal,
  Ticket, Clock3, Calendar, ShoppingBag, AlertCircle,
  MessageSquare, ChevronLeft, CreditCard, ReceiptText,
  CheckSquare, Square, Store, Flame, Heart, LayoutDashboard,
} from "lucide-react"

import { useCustomerData } from '../../../contexts/CustomerDataContext';
import { fmt, pct } from '../../../utils/formatters';
import { Badge, Btn, Inp, Stars, PaymentIcon } from '../../../components/ui/custom';
import { BookingItem, CartItem } from '../../../types/index';
import { MUACard } from '../../../components/custom/index';



export function MUAListPage({user, setSection, onViewMUA, title, subtitle, showWelcome=false }: {
  user?:any; setSection:(s:string)=>void; onViewMUA:(m:any)=>void
  title: string; subtitle: string; showWelcome?: boolean
}) {
  const { products: PRODUCTS, categories: CATEGORIES, promos: PROMOS, chatContacts: CHAT_CONTACTS, orders: ORDERS, statusStyle: STATUS_STYLE, statusLbl: STATUS_LBL, custPayments: CUST_PAYMENTS, muas: MUAS, notifsData: NOTIFS_DATA } = useCustomerData();

  const [search, setSearch] = useState("")
  const [locFilter, setLocFilter] = useState("Semua")
  const [ratingFilter, setRatingFilter] = useState(0)
  const [sortBy, setSortBy] = useState("rating")
  const [showFilter, setShowFilter] = useState(false)
  const active = ORDERS.filter(o=>o.status==="confirmed")
  const locations = ["Semua", ...new Set(MUAS.map(m=>m.loc))]

  const filtered = MUAS
    .filter(m=>!search||m.name.toLowerCase().includes(search.toLowerCase())||m.specialty.toLowerCase().includes(search.toLowerCase()))
    .filter(m=>locFilter==="Semua"||m.loc===locFilter)
    .filter(m=>m.rating>=ratingFilter)
    .sort((a,b)=>sortBy==="rating"?b.rating-a.rating:sortBy==="price_low"?a.price-b.price:b.price-a.price)

  return (
    <div className="space-y-5">
      {/* Welcome strip (only on Beranda) */}
      {showWelcome && (
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#E8829A] to-[#c45a78] p-5">
          <img src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&h=200&fit=crop&auto=format" alt="" className="absolute inset-0 w-full h-full object-cover opacity-10"/>
          <div className="relative z-10">
            <p className="text-white/80 text-sm">Hei, {user?.name?.split(" ")[0]||"Beauty Lover"} 👋</p>
            <h2 className="font-['Playfair_Display',serif] text-xl font-bold text-white mt-0.5">Temukan MUA terbaik untukmu</h2>
          </div>
        </div>
      )}
      {/* Active order */}
      {showWelcome && active.length>0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shrink-0"/>
          <div className="flex-1"><p className="text-sm font-semibold text-blue-800">Pesanan Aktif: {active[0].svc}</p><p className="text-xs text-blue-600">{active[0].seller} · {active[0].date}</p></div>
          <button onClick={()=>setSection("riwayat")} className="text-xs text-blue-600 font-semibold hover:underline shrink-0">Lihat</button>
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A]">{title}</h2>
        <p className="text-xs text-[#9B7B88] mt-0.5">{subtitle}</p>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B7B88]"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama MUA atau keahlian..." className="w-full pl-9 pr-4 py-2.5 bg-white border border-[rgba(232,130,154,0.15)] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#E8829A] shadow-sm"/>
        </div>
        <button onClick={()=>setShowFilter(!showFilter)} className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all shrink-0 ${showFilter?"bg-[#E8829A] text-white border-[#E8829A]":"bg-white text-[#9B7B88] border-[rgba(232,130,154,0.2)] hover:border-[#E8829A]"}`}>
          <SlidersHorizontal size={14}/> Filter
        </button>
      </div>

      {/* Filter panel */}
      {showFilter && (
        <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-wide mb-2">Lokasi</p>
              <select value={locFilter} onChange={e=>setLocFilter(e.target.value)} className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]">
                {locations.map(l=><option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-wide mb-2">Rating Minimum</p>
              <select value={ratingFilter} onChange={e=>setRatingFilter(+e.target.value)} className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]">
                <option value={0}>Semua</option>
                <option value={4}>4.0+</option>
                <option value={4.5}>4.5+</option>
                <option value={4.8}>4.8+</option>
              </select>
            </div>
            <div>
              <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-wide mb-2">Urutkan</p>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value)} className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]">
                <option value="rating">Rating Tertinggi</option>
                <option value="price_low">Harga Terendah</option>
                <option value="price_high">Harga Tertinggi</option>
              </select>
            </div>
          </div>
          <button onClick={()=>{setLocFilter("Semua");setRatingFilter(0);setSortBy("rating")}} className="mt-3 text-xs text-[#E8829A] font-medium hover:underline">Reset Filter</button>
        </div>
      )}

      <p className="text-sm text-[#9B7B88]"><span className="font-semibold text-[#1A1A1A]">{filtered.length}</span> MUA ditemukan</p>

      {/* MUA Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {filtered.map(m=><MUACard key={m.id} mua={m} onView={()=>onViewMUA(m)}/>)}
        </div>
      ) : (
        <div className="text-center py-16 text-[#9B7B88]">
          <User size={36} className="mx-auto mb-3 opacity-30"/>
          <p className="font-medium">Tidak ada MUA ditemukan</p>
          <p className="text-sm mt-1">Coba ubah filter atau kata kunci pencarian</p>
        </div>
      )}
    </div>
  )
}
