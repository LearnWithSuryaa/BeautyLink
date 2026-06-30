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



import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { useEffect } from 'react';

export function RiwayatPage({setSection }: { setSection:(s:string)=>void }) {
  const { products: PRODUCTS, categories: CATEGORIES, promos: PROMOS, chatContacts: CHAT_CONTACTS, orders: ORDERS, statusStyle: STATUS_STYLE, statusLbl: STATUS_LBL, custPayments: CUST_PAYMENTS, muas: MUAS, notifsData: NOTIFS_DATA } = useCustomerData();
  const { user } = useAuth();

  const [tab, setTab] = useState<"diproses"|"selesai"|"dibatalkan">("diproses")
  const [reviewTarget, setReviewTarget] = useState<any|null>(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState("")
  const [reviewPhoto, setReviewPhoto] = useState<File|null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [reviewed, setReviewed] = useState<string[]>([])

  const [fetchedOrders, setFetchedOrders] = useState<any[]>([])

  useEffect(() => {
    if (!user) return;
    const fetchOrders = async () => {
      const { data } = await supabase
        .from('orders')
        .select(`
          id, status, booking_date, booking_time, gross_amount,
          service:services(id, name, image_url),
          seller:profiles!orders_seller_id_fkey(id, full_name),
          reviews(id)
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setFetchedOrders(data.map((o: any) => ({
          id: o.id.split('-')[0].toUpperCase(),
          rawId: o.id,
          status: o.status,
          img: o.service?.image_url || "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=500&h=500&fit=crop",
          svc: o.service?.name || "Layanan MUA",
          service_id: o.service?.id,
          seller: o.seller?.full_name || "MUA Seller",
          date: o.booking_date,
          time: o.booking_time,
          amount: Number(o.gross_amount),
          has_review: o.reviews && o.reviews.length > 0
        })));
      }
    };
    fetchOrders();
  }, [user]);

  const lists: Record<string, any[]> = {
    diproses: fetchedOrders.filter(o=>o.status==="confirmed" || o.status==="pending"),
    selesai:  fetchedOrders.filter(o=>o.status==="completed"),
    dibatalkan: fetchedOrders.filter(o=>o.status==="cancelled"),
  }
  const current = lists[tab]

  const submitReview = async () => {
    if (reviewTarget && user) {
      setIsUploading(true);
      // Find the real ID
      const realId = fetchedOrders.find(o => o.id === reviewTarget.id)?.rawId;
      if (realId) {
        let uploadedUrl = null;
        if (reviewPhoto) {
          const fileExt = reviewPhoto.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${user.id}/${fileName}`;
          const { error: uploadError } = await supabase.storage
            .from('review_media')
            .upload(filePath, reviewPhoto);
          if (!uploadError) {
            const { data } = supabase.storage.from('review_media').getPublicUrl(filePath);
            uploadedUrl = data.publicUrl;
          }
        }
        
        await supabase.from('reviews').insert({
          order_id: realId,
          customer_id: user.id,
          service_id: reviewTarget.service_id,
          rating: reviewRating,
          comment: reviewText,
          media_urls: uploadedUrl ? [uploadedUrl] : []
        });
      }
      setReviewed(r=>[...r, reviewTarget.id]); 
      setReviewTarget(null); setReviewRating(0); setReviewText(""); setReviewPhoto(null);
      setIsUploading(false);
    }
  }

  return (
    <div>
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">Riwayat Pemesanan</h1>

      {/* Review modal */}
      {reviewTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-['Playfair_Display',serif] font-bold text-[#1A1A1A]">Beri Ulasan & Rating</p>
              <button onClick={()=>setReviewTarget(null)} className="text-[#9B7B88]"><X size={18}/></button>
            </div>
            <div className="flex items-center gap-3 p-3 bg-[#FFF8FC] rounded-xl mb-4">
              <img src={reviewTarget.img} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0"/>
              <div><p className="font-semibold text-[#1A1A1A] text-sm">{reviewTarget.svc}</p><p className="text-xs text-[#9B7B88]">{reviewTarget.seller}</p></div>
            </div>
            <p className="text-sm font-medium text-[#1A1A1A] mb-2 text-center">Seberapa puas Anda dengan layanan ini?</p>
            <div className="flex gap-1 mb-4 justify-center">
              {[1,2,3,4,5].map(i=>(
                <button key={i} onClick={()=>setReviewRating(i)}>
                  <Star size={32} className={i<=reviewRating?"fill-amber-400 text-amber-400":"text-gray-200 fill-gray-200"}/>
                </button>
              ))}
            </div>
            {reviewRating>0 && (
              <p className="text-center text-sm font-semibold text-[#E8829A] mb-3">{["","Sangat Buruk","Buruk","Cukup","Bagus","Luar Biasa!"][reviewRating]}</p>
            )}
            <textarea value={reviewText} onChange={e=>setReviewText(e.target.value)} rows={3} placeholder="Ceritakan pengalaman Anda dengan MUA ini..." className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#E8829A] mb-4"/>
            <div className="mb-4">
              <label className="flex items-center gap-2 text-sm font-medium text-[#9B7B88] mb-2 cursor-pointer w-max">
                <Camera size={16} /> Tambahkan Foto (Opsional)
                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setReviewPhoto(e.target.files[0]);
                  }
                }} />
              </label>
              {reviewPhoto && <p className="text-xs text-green-600 truncate">{reviewPhoto.name}</p>}
            </div>
            <div className="flex gap-3">
              <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>{setReviewTarget(null); setReviewPhoto(null);}}>Batal</Btn>
              <Btn className="flex-1 justify-center" disabled={reviewRating===0 || isUploading} onClick={submitReview}>
                {isUploading ? "Mengirim..." : <><Star size={13}/> Kirim Ulasan</>}
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5">
        {(["diproses","selesai","dibatalkan"] as const).map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${tab===t?"bg-[#E8829A] text-white shadow-sm":"text-[#9B7B88] hover:text-[#1A1A1A]"}`}>
            {t==="diproses"?<><Package size={13}/>Diproses ({lists.diproses.length})</>:t==="selesai"?<><CheckCircle size={13}/>Selesai ({lists.selesai.length})</>:<><XCircle size={13}/>Dibatalkan ({lists.dibatalkan.length})</>}
          </button>
        ))}
      </div>

      {/* List */}
      {current.length===0 ? (
        <div className="text-center py-16 text-[#9B7B88]">
          <Package size={36} className="mx-auto mb-3 opacity-30"/>
          <p className="font-medium">Belum ada pesanan {tab==="diproses"?"yang sedang diproses":tab==="selesai"?"yang selesai":"yang dibatalkan"}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {current.map(o=>(
            <div key={o.id} className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm overflow-hidden">
              <div className="flex items-start gap-4 p-4">
                <img src={o.img} alt="" className="w-16 h-16 rounded-xl object-cover bg-[#FFF0F5] shrink-0"/>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-[#1A1A1A]">{o.svc}</p>
                    <Badge className={`shrink-0 ${STATUS_STYLE[o.status]}`}>{STATUS_LBL[o.status]}</Badge>
                  </div>
                  <p className="text-sm text-[#9B7B88] mt-0.5">{o.seller}</p>
                  <p className="text-xs text-[#9B7B88] flex items-center gap-1 mt-1"><Calendar size={10}/> {o.date} · {o.time}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <p className="font-bold text-[#E8829A]">{fmt(o.amount)}</p>
                      <p className="text-xs text-[#9B7B88]">+ biaya platform {fmt(Math.round(o.amount*0.1))} = {fmt(o.amount+Math.round(o.amount*0.1))}</p>
                    </div>
                    <p className="text-xs font-mono text-[#9B7B88]">{o.id}</p>
                  </div>
                </div>
              </div>
              {/* Actions */}
              {o.status==="completed" && (
                <div className="border-t border-[rgba(232,130,154,0.08)] px-4 py-3 bg-[#FFF8FC] flex items-center justify-between">
                  {(reviewed.includes(o.id) || o.has_review)
                    ? <Badge className="bg-green-100 text-green-700"><CheckCircle size={10}/> Ulasan terkirim — terima kasih!</Badge>
                    : <Btn size="sm" variant="outline" onClick={()=>setReviewTarget(o)}><Star size={12}/> Beri Rating & Ulasan</Btn>
                  }
                  <Btn size="sm" variant="secondary" onClick={()=>setSection("belanja")}>Pesan Lagi</Btn>
                </div>
              )}
              {o.status==="confirmed" && (
                <div className="border-t border-[rgba(232,130,154,0.08)] px-4 py-3 bg-blue-50 flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"/>
                  <p className="text-xs text-blue-700 font-medium">Pesanan dikonfirmasi seller · Menunggu jadwal layanan</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
