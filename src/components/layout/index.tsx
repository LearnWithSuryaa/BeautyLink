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
import { NOTIFS_DATA, CUST_MENUS, SELLER_MENUS_LIST } from '../../constants/uiConfig';
import { Badge } from '../ui/custom';


import { useEffect } from "react"
import { supabase } from '../../lib/supabase';

export function CustomerLayout({ user, section, setSection, children }: {
  user:any; section:string; setSection:(s:string)=>void; children:React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const [unreadChats, setUnreadChats] = useState(0)

  useEffect(() => {
    if (!user) return;
    const fetchBadges = async () => {
      const [{ count: notifs }, { count: chats }] = await Promise.all([
        supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_read', false),
        supabase.from('messages').select('*', { count: 'exact', head: true }).eq('receiver_id', user.id).eq('is_read', false)
      ]);
      setUnreadNotifs(notifs || 0);
      setUnreadChats(chats || 0);
    };
    fetchBadges();

    const channel = supabase.channel('customer_badge_updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` }, () => { fetchBadges(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => { fetchBadges(); })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const SidebarContent = ({ mobile=false }) => (
    <div className="flex flex-col h-full">
      {/* Logo area */}
      <div className={`flex items-center border-b border-[rgba(232,130,154,0.08)] ${collapsed&&!mobile?"justify-center py-4 px-2":"justify-between px-5 py-4"}`}>
        {(!collapsed||mobile) && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-[#E8829A] to-[#c45a78] rounded-xl flex items-center justify-center shadow-sm">
              <Sparkles size={15} className="text-white"/>
            </div>
            <div>
              <p className="font-['Playfair_Display',serif] text-[17px] font-bold text-[#1A1A1A] leading-none">BeautyLink</p>
              <p className="text-[10px] text-[#E8829A] font-semibold tracking-wide mt-0.5 uppercase">Customer</p>
            </div>
          </div>
        )}
        {collapsed&&!mobile && (
          <div className="w-8 h-8 bg-gradient-to-br from-[#E8829A] to-[#c45a78] rounded-xl flex items-center justify-center shadow-sm">
            <Sparkles size={15} className="text-white"/>
          </div>
        )}
        <div className="flex items-center">
          {!mobile && (
            <button onClick={()=>setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-[#FFF0F5] text-[#9B7B88] transition-colors ml-1" title={collapsed?"Perluas Sidebar":"Perkecil Sidebar"}>
              {collapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}
            </button>
          )}
          {mobile && <button onClick={()=>setMobileOpen(false)} className="text-[#9B7B88] p-1"><X size={18}/></button>}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
        {(!collapsed||mobile) && <p className="text-[10px] font-bold text-[#9B7B88] uppercase tracking-widest px-2 pb-1.5 pt-1">Menu Utama</p>}
        {CUST_MENUS.map(m=>{
          let badge = m.badge;
          if (m.id === "notifikasi") badge = unreadNotifs;
          if (m.id === "chat") badge = unreadChats;
          return (
          <button key={m.id} onClick={()=>{setSection(m.id);setMobileOpen(false)}} title={collapsed&&!mobile?m.label:undefined}
            className={`w-full flex items-center rounded-xl text-sm font-medium transition-all duration-150 relative group ${collapsed&&!mobile?"justify-center p-3":"gap-3 px-3 py-2.5"} ${section===m.id?"bg-gradient-to-r from-[#E8829A] to-[#d06882] text-white shadow-[0_2px_8px_rgba(232,130,154,0.35)]":"text-[#6B5460] hover:bg-[#FFF0F5] hover:text-[#1A1A1A]"}`}>
            <span className="shrink-0 opacity-90">{m.icon}</span>
            {(!collapsed||mobile) && <span className="flex-1 text-left">{m.label}</span>}
            {(!collapsed||mobile) && badge>0 && (
              <span className={`h-5 min-w-5 px-1 rounded-full text-xs flex items-center justify-center font-bold shrink-0 ${section===m.id?"bg-white/20 text-white":"bg-[#E8829A] text-white"}`}>{badge}</span>
            )}
            {collapsed&&!mobile && (
              <div className="absolute left-full ml-2.5 px-2.5 py-1.5 bg-[#1A1A1A] text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl">{m.label}</div>
            )}
          </button>
        )})}
      </nav>

      {/* User profile at bottom */}
      {(!collapsed||mobile) ? (
        <div className="p-3 border-t border-[rgba(232,130,154,0.08)]">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-[#FFF0F5] to-[#FFF8FC] border border-[rgba(232,130,154,0.1)]">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E8829A] to-[#c45a78] flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm">{user?.name?.[0]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#1A1A1A] truncate">{user?.name}</p>
              <p className="text-xs text-[#9B7B88]">Customer · BeautyLink</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-[rgba(232,130,154,0.08)] flex justify-center">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#E8829A] to-[#c45a78] flex items-center justify-center text-white text-sm font-bold shadow-sm">{user?.name?.[0]}</div>
        </div>
      )}
    </div>
  )

  return (
    <div className="flex h-screen bg-[#FFF8FC] overflow-hidden font-['DM_Sans',sans-serif]">
      {mobileOpen && <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={()=>setMobileOpen(false)}/>}
      <aside className={`fixed top-0 left-0 h-full w-60 bg-white z-50 transform transition-transform duration-300 lg:hidden border-r border-[rgba(232,130,154,0.08)] shadow-xl ${mobileOpen?"translate-x-0":"-translate-x-full"}`}><SidebarContent mobile/></aside>
      <aside className={`hidden lg:flex flex-col bg-white border-r border-[rgba(232,130,154,0.08)] shrink-0 transition-all duration-300 overflow-hidden shadow-[1px_0_0_rgba(232,130,154,0.08)] ${collapsed?"w-16":"w-60"}`}><SidebarContent/></aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white/95 backdrop-blur-sm border-b border-[rgba(232,130,154,0.08)] px-5 py-3 flex items-center gap-3 shrink-0 shadow-[0_1px_0_rgba(232,130,154,0.08)]">
          <button className="lg:hidden p-1.5 text-[#9B7B88] hover:bg-[#FFF0F5] rounded-lg transition-colors" onClick={()=>setMobileOpen(true)}><Menu size={20}/></button>
          <div className="flex-1 relative hidden sm:block max-w-md">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9B7B88]"/>
            <input placeholder="Cari layanan kecantikan..." className="w-full pl-10 pr-4 py-2 bg-[#FFF5F8] border border-[rgba(232,130,154,0.15)] rounded-xl text-sm text-[#1A1A1A] placeholder-[#b8a0a8] focus:outline-none focus:ring-2 focus:ring-[#E8829A] focus:bg-white transition-all"/>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <button onClick={()=>setSection("chat")} className="relative p-2 text-[#9B7B88] hover:bg-[#FFF0F5] rounded-xl transition-colors">
              <MessageSquare size={18}/>{unreadChats>0 && <span className="absolute top-1 right-1 w-2 h-2 bg-[#E8829A] rounded-full"/>}
            </button>
            {/* Bell → navigates to Notifikasi page (no dropdown to avoid z-index conflict) */}
            <button onClick={()=>setSection("notifikasi")} className={`relative p-2 rounded-xl transition-colors ${section==="notifikasi"?"bg-[#FFF0F5] text-[#E8829A]":"text-[#9B7B88] hover:bg-[#FFF0F5]"}`}>
              <Bell size={18}/>
              {unreadNotifs>0 && <span className="absolute top-1 right-1 w-4 h-4 bg-[#E8829A] rounded-full text-white text-xs flex items-center justify-center font-bold">{unreadNotifs}</span>}
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-5">{children}</main>
      </div>
    </div>
  )
}
