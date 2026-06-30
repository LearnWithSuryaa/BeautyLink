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

export function NotifikasiPage({setSection }: { setSection:(s:string)=>void }) {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([])
  const unread = notifs.filter(n=>!n.is_read).length

  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      const { data } = await supabase.from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (data) setNotifs(data);
    };
    fetchNotifs();
  }, [user]);

  const handleClick = async (n: any) => {
    if (!n.is_read) {
      setNotifs(prev=>prev.map(x=>x.id===n.id?{...x,is_read:true}:x))
      await supabase.from('notifications').update({ is_read: true }).eq('id', n.id);
    }
    // Simple routing based on type
    if (n.type === 'order') setSection('riwayat');
  }

  const markAllRead = async () => {
    if (!user) return;
    setNotifs(prev=>prev.map(n=>({...n,is_read:true})));
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">Notifikasi</h1>
          <p className="text-sm text-[#9B7B88] mt-0.5">{unread} belum dibaca</p>
        </div>
        {unread>0 && (
          <button onClick={markAllRead} className="text-xs text-[#E8829A] font-semibold hover:underline">
            Tandai semua dibaca
          </button>
        )}
      </div>
      <div className="space-y-3">
        {notifs.map(n=>{
          const icon = n.type === "promo" ? "🏷️" : n.type === "order" ? "📦" : "💡";
          const color = n.type === "promo" ? "bg-amber-100 text-amber-600" : n.type === "order" ? "bg-blue-100 text-blue-600" : "bg-purple-100 text-purple-600";
          return (
          <button key={n.id} onClick={()=>handleClick(n)}
            className={`w-full flex items-start gap-4 p-4 rounded-2xl border text-left transition-all hover:shadow-md ${!n.is_read?"border-[#E8829A]/30 bg-[#FFFBFD] border-l-4 border-l-[#E8829A]":"border-[rgba(232,130,154,0.1)] bg-white"}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${color}`}>{icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-[#1A1A1A] text-sm">{n.title}</p>
                {!n.is_read && <div className="w-2 h-2 bg-[#E8829A] rounded-full shrink-0 mt-1"/>}
              </div>
              <p className="text-xs text-[#9B7B88] mt-0.5 leading-relaxed">{n.content}</p>
              <div className="flex items-center justify-between mt-1.5">
                <p className="text-xs text-[#9B7B88]">{new Date(n.created_at).toLocaleDateString()}</p>
                {n.type === 'order' && <span className="text-xs text-[#E8829A] font-medium flex items-center gap-0.5">Lihat pesanan <ChevronRight size={11}/></span>}
              </div>
            </div>
          </button>
        )})}
      </div>
    </div>
  )
}
