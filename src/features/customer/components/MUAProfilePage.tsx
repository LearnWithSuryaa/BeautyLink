import { useState, useEffect } from "react"
import { supabase } from '../../../lib/supabase'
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



export function MUAProfilePage({mua, onBack, onBook }: { mua: any; onBack:()=>void; onBook:(item:BookingItem)=>void }) {
  const { products: PRODUCTS, categories: CATEGORIES, promos: PROMOS, chatContacts: CHAT_CONTACTS, orders: ORDERS, statusStyle: STATUS_STYLE, statusLbl: STATUS_LBL, custPayments: CUST_PAYMENTS, muas: MUAS, notifsData: NOTIFS_DATA } = useCustomerData();

  const [tab, setTab] = useState<"layanan"|"portfolio"|"ulasan">("layanan")
  const [reviews, setReviews] = useState<any[]>([])
  const [isLoadingReviews, setIsLoadingReviews] = useState(false)

  useEffect(() => {
    if (tab === "ulasan" && mua?.id) {
      const fetchReviews = async () => {
        setIsLoadingReviews(true);
        const { data: services } = await supabase.from('services').select('id').eq('seller_id', mua.id);
        if (services && services.length > 0) {
          const serviceIds = services.map(s => s.id);
          const { data } = await supabase
            .from('reviews')
            .select(`
              id, rating, comment, media_urls, created_at, seller_reply, replied_at,
              customer:profiles!reviews_customer_id_fkey(full_name, avatar_url)
            `)
            .in('service_id', serviceIds)
            .order('created_at', { ascending: false });
          if (data) setReviews(data);
        }
        setIsLoadingReviews(false);
      }
      fetchReviews();
    }
  }, [tab, mua?.id]);

  const handleBook = (svc: typeof mua.services[0]) => {
    onBook({ svcId:svc.id, svcName:svc.name, price:svc.price, duration:svc.duration, desc:svc.desc, muaId:mua.id, muaName:mua.name, muaAvatar:mua.avatar, muaLoc:mua.loc })
  }

  return (
    <div className="max-w-2xl">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#9B7B88] hover:text-[#E8829A] font-medium mb-4 transition-colors">
        <ArrowLeft size={15}/> Kembali
      </button>

      {/* Cover hero */}
      <div className="relative h-52 rounded-2xl overflow-hidden bg-[#FFF0F5] mb-0">
        <img src={mua.cover} alt={mua.name} className="w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"/>
        {mua.verified && <Badge className="absolute top-3 right-3 bg-white/90 text-green-700 text-xs"><CheckCircle size={9}/> Verified</Badge>}
        <Badge className="absolute top-3 left-3 bg-[#E8829A] text-white text-xs font-semibold">{mua.badge}</Badge>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-5 mb-5 -mt-6 relative z-10 mx-2">
        <div className="flex items-start gap-4">
          <img src={mua.avatar} alt={mua.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md shrink-0 -mt-10 relative z-10"/>
          <div className="flex-1 min-w-0">
            <h1 className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A]">{mua.name}</h1>
            <p className="text-sm text-[#E8829A] font-medium mt-0.5">{mua.specialty}</p>
            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#9B7B88]">
              <span className="flex items-center gap-1"><Star size={11} className="fill-amber-400 text-amber-400"/> {mua.rating} ({mua.reviews})</span>
              <span className="flex items-center gap-1"><MapPin size={10}/> {mua.loc}</span>
              <span>{mua.exp}</span>
            </div>
          </div>
          <div className="text-right shrink-0 mt-0">
            <p className="text-xs text-[#9B7B88]">Mulai dari</p>
            <p className="font-bold text-[#E8829A] text-lg">{fmt(mua.price)}</p>
          </div>
        </div>
        {mua.bio && <p className="text-sm text-[#9B7B88] leading-relaxed border-t border-[rgba(232,130,154,0.08)] pt-3 mt-4">{mua.bio}</p>}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5 w-fit">
        {(["layanan","portfolio","ulasan"] as const).map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab===t?"bg-[#E8829A] text-white shadow-sm":"text-[#9B7B88] hover:text-[#1A1A1A]"}`}>
            {t==="layanan"?"Layanan & Harga":t==="portfolio"?"Portofolio":"Ulasan"}
          </button>
        ))}
      </div>

      {/* Tab: Layanan — MUA-specific services */}
      {tab==="layanan" && (
        <div className="space-y-3">
          <p className="text-xs text-[#9B7B88] bg-[#FFF0F5] rounded-xl px-4 py-2.5 flex items-center gap-2">
            <Sparkles size={11} className="text-[#E8829A] shrink-0"/> Pilih layanan di bawah, lalu lanjutkan ke pemesanan & pembayaran
          </p>
          {mua.services.map((svc: any)=>(
            <div key={svc.id} className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="font-semibold text-[#1A1A1A]">{svc.name}</p>
                  {svc.desc && <p className="text-xs text-[#9B7B88] mt-0.5 leading-relaxed">{svc.desc}</p>}
                  <p className="text-xs text-[#9B7B88] mt-1 flex items-center gap-1"><Clock3 size={10}/> {svc.duration}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-[#E8829A] text-lg">{fmt(svc.price)}</p>
                  <button onClick={()=>handleBook(svc)}
                    className="mt-2 px-4 py-1.5 bg-[#E8829A] text-white text-xs font-semibold rounded-xl hover:bg-[#d06882] transition-colors whitespace-nowrap">
                    Pesan Sekarang
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Portfolio — category-specific */}
      {tab==="portfolio" && (
        <div>
          <p className="text-xs text-[#9B7B88] mb-3">Karya portofolio {mua.name} · {mua.specialty}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {mua.portfolio.map((item: any, i: number)=>(
              <div key={i} className="group relative aspect-square rounded-xl overflow-hidden bg-[#FFF0F5] cursor-pointer">
                <img src={item.img} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                  <p className="text-white text-xs font-medium leading-tight">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Ulasan */}
      {tab==="ulasan" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-5 flex items-center gap-6">
            <div className="text-center">
              <p className="font-['Playfair_Display',serif] text-4xl font-bold text-[#1A1A1A]">{mua.rating}</p>
              <Stars rating={mua.rating} size={14}/>
              <p className="text-xs text-[#9B7B88] mt-1">{mua.reviews} ulasan</p>
            </div>
            <div className="flex-1 space-y-1.5">
              {[5,4,3,2,1].map(n=>(
                <div key={n} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-[#9B7B88]">{n}</span>
                  <Star size={10} className="fill-amber-400 text-amber-400 shrink-0"/>
                  <div className="flex-1 h-1.5 bg-[#FFF0F5] rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{width:n===5?"78%":n===4?"14%":n===3?"5%":"2%"}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {isLoadingReviews ? (
            <p className="text-center text-sm text-[#9B7B88] py-8">Memuat ulasan...</p>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm">
              <MessageSquare size={36} className="mx-auto mb-3 text-[#9B7B88] opacity-30" />
              <p className="font-medium text-[#9B7B88] mb-1">Belum ada ulasan</p>
              <p className="text-xs text-[#9B7B88]">Anda dapat memberikan ulasan melalui menu <br/><span className="font-semibold">Riwayat Pesanan</span> setelah pesanan selesai.</p>
            </div>
          ) : (
            reviews.map((r,i)=>(
              <div key={i} className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-[#FFF0F5] overflow-hidden">
                    {r.customer?.avatar_url ? (
                      <img src={r.customer.avatar_url} alt="" className="w-full h-full object-cover"/>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#E8829A] font-bold text-sm">
                        {r.customer?.full_name?.charAt(0) || '?'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-[#1A1A1A] text-sm">{r.customer?.full_name}</p>
                    <p className="text-xs text-[#9B7B88]">{new Date(r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} size={12} className={idx < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"} />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="text-sm text-[#1A1A1A] leading-relaxed mb-3">{r.comment}</p>}
                
                {r.media_urls && r.media_urls.length > 0 && (
                  <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
                    {r.media_urls.map((url: string, idx: number) => (
                      <div key={idx} className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-gray-50">
                        {url.endsWith('.mp4') ? (
                          <video src={url} className="w-full h-full object-cover" />
                        ) : (
                          <img src={url} alt={`Review ${idx}`} className="w-full h-full object-cover" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
                
                {r.seller_reply && (
                  <div className="mt-2 bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl p-3">
                    <p className="text-xs font-bold text-[#E8829A] mb-1">Balasan dari {mua.name}</p>
                    <p className="text-xs text-[#1A1A1A]">{r.seller_reply}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
