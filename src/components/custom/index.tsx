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
import { MUAS } from '../../constants/uiConfig';
import { Badge } from '../ui/custom';
import { fmt } from '../../utils/formatters';


export function MUACard({ mua, onView }: { mua: typeof MUAS[0]; onView: ()=>void }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[rgba(232,130,154,0.1)] shadow-[0_2px_12px_rgba(232,130,154,0.08)] group">
      <div className="relative h-40 overflow-hidden">
        <img src={mua.cover} alt={mua.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent"/>
        <Badge className="absolute top-3 left-3 bg-[#E8829A] text-white text-xs font-semibold">{mua.badge}</Badge>
        {mua.verified && <Badge className="absolute top-3 right-3 bg-white/90 text-green-700 text-xs"><CheckCircle size={9}/> Verified</Badge>}
        {/* Mini portfolio preview */}
        <div className="absolute bottom-3 right-3 flex gap-1">
          {mua.portfolio.slice(0,3).map((item: any, i: number)=>(
            <div key={i} className="w-8 h-8 rounded-lg overflow-hidden border-2 border-white/80 shadow-sm">
              <img src={item.img} alt="" className="w-full h-full object-cover"/>
            </div>
          ))}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <img src={mua.avatar} alt={mua.name} className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-md shrink-0 -mt-8 relative z-10"/>
          <div className="flex-1 min-w-0 pt-1">
            <p className="font-bold text-[#1A1A1A] text-base">{mua.name}</p>
            <p className="text-xs text-[#E8829A] font-medium">{mua.specialty}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#9B7B88] mb-3">
          <span className="flex items-center gap-1"><Star size={11} className="fill-amber-400 text-amber-400"/> {mua.rating} ({mua.reviews})</span>
          <span className="flex items-center gap-1"><MapPin size={10}/> {mua.loc}</span>
          <span>{mua.exp} Pengalaman</span>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-[rgba(232,130,154,0.08)]">
          <div>
            <p className="text-xs text-[#9B7B88]">Mulai dari</p>
            <p className="font-bold text-[#E8829A] text-base">{fmt(mua.price)}</p>
          </div>
          <button onClick={onView} className="flex items-center gap-1.5 px-4 py-2 bg-[#E8829A] text-white text-sm font-semibold rounded-xl hover:bg-[#d06882] transition-colors">
            <User size={13}/> Lihat Profil
          </button>
        </div>
      </div>
    </div>
  )
}