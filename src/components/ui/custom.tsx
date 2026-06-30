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


export function Btn({ children, onClick, variant="primary", size="md", className="", disabled=false, type="button" }: {
  children: React.ReactNode; onClick?: ()=>void
  variant?: "primary"|"secondary"|"outline"|"ghost"|"danger"; size?: "sm"|"md"|"lg"
  className?: string; disabled?: boolean; type?: "button"|"submit"|"reset"
}) {
  const base = "inline-flex items-center gap-2 font-medium rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
  const sz = { sm:"px-3 py-1.5 text-xs", md:"px-5 py-2.5 text-sm", lg:"px-7 py-3.5 text-base" }
  const vs = {
    primary:"bg-[#E8829A] text-white hover:bg-[#d06882] shadow-sm hover:shadow-md",
    secondary:"bg-[#FFF0F5] text-[#E8829A] hover:bg-[#FFE0EC]",
    outline:"border border-[#E8829A] text-[#E8829A] hover:bg-[#FFF0F5]",
    ghost:"text-[#9B7B88] hover:bg-[#FFF0F5]",
    danger:"bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
  }
  return <button type={type} className={`${base} ${sz[size]} ${vs[variant]} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>
}

export function Badge({ children, className="" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>{children}</span>
}

export function Stars({ rating, size=13 }: { rating:number; size?:number }) {
  return <span className="flex items-center gap-0.5">{[1,2,3,4,5].map(i=><Star key={i} size={size} className={i<=Math.round(rating)?"fill-amber-400 text-amber-400":"fill-gray-200 text-gray-200"}/>)}</span>
}

export function Inp({ label, type="text", placeholder, value, onChange, icon, err="", disabled=false }: {
  label?: string; type?: string; placeholder?: string; value?: string
  onChange?: (v:string)=>void; icon?: React.ReactNode; err?: string; disabled?: boolean
}) {
  return (
    <div>
      {label && <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B7B88]">{icon}</span>}
        <input type={type} placeholder={placeholder} value={value} onChange={e=>onChange?.(e.target.value)} disabled={disabled}
          className={`w-full bg-[#FFF5F8] border rounded-xl text-sm text-[#1A1A1A] placeholder-[#c9a8b2] focus:outline-none focus:ring-2 focus:ring-[#E8829A] focus:border-transparent transition-all disabled:opacity-60 disabled:cursor-not-allowed ${icon?"pl-10 pr-4 py-3":"px-4 py-3"} ${err?"border-red-400":"border-[rgba(232,130,154,0.2)]"}`}/>
      </div>
      {err && <p className="text-xs text-red-500 mt-1">{err}</p>}
    </div>
  )
}

export function PaymentIcon({ method, className="" }: { method: string; className?: string }) {
  const m = method.toLowerCase()
  if (m.includes("visa")) return (
    <svg width="48" height="28" viewBox="0 0 48 28" className={className}>
      <rect width="48" height="28" rx="4" fill="#1A1F71"/>
      <text x="24" y="20" textAnchor="middle" fill="white" fontSize="14" fontStyle="italic" fontWeight="bold" fontFamily="serif">VISA</text>
    </svg>
  )
  if (m.includes("master")) return (
    <svg width="40" height="28" viewBox="0 0 40 28" className={className}>
      <circle cx="14" cy="14" r="12" fill="#EB001B"/>
      <circle cx="26" cy="14" r="12" fill="#F79E1B"/>
      <ellipse cx="20" cy="14" rx="5" ry="12" fill="#FF5F00" opacity="0.85"/>
    </svg>
  )
  if (m.includes("gopay")) return (
    <svg width="56" height="28" viewBox="0 0 56 28" className={className}>
      <rect width="56" height="28" rx="4" fill="#00AED6"/>
      <text x="28" y="19" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">GoPay</text>
    </svg>
  )
  if (m.includes("ovo")) return (
    <svg width="56" height="28" viewBox="0 0 56 28" className={className}>
      <rect width="56" height="28" rx="4" fill="#4C3494"/>
      <text x="28" y="19" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold" fontFamily="sans-serif">OVO</text>
    </svg>
  )
  if (m.includes("dana")) return (
    <svg width="56" height="28" viewBox="0 0 56 28" className={className}>
      <rect width="56" height="28" rx="4" fill="#118EEA"/>
      <text x="28" y="19" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">dana</text>
    </svg>
  )
  if (m.includes("bca")) return (
    <svg width="56" height="28" viewBox="0 0 56 28" className={className}>
      <rect width="56" height="28" rx="4" fill="#003E72"/>
      <text x="28" y="19" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">BCA</text>
    </svg>
  )
  if (m.includes("mandiri")) return (
    <svg width="64" height="28" viewBox="0 0 64 28" className={className}>
      <rect width="64" height="28" rx="4" fill="#003F8A"/>
      <text x="32" y="19" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="sans-serif">MANDIRI</text>
    </svg>
  )
  if (m.includes("bni")) return (
    <svg width="56" height="28" viewBox="0 0 56 28" className={className}>
      <rect width="56" height="28" rx="4" fill="#F05A28"/>
      <text x="28" y="19" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">BNI</text>
    </svg>
  )
  if (m.includes("bri")) return (
    <svg width="56" height="28" viewBox="0 0 56 28" className={className}>
      <rect width="56" height="28" rx="4" fill="#003A70"/>
      <text x="28" y="19" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="sans-serif">BRI</text>
    </svg>
  )
  if (m.includes("qris")) return (
    <svg width="40" height="28" viewBox="0 0 40 28" className={className}>
      <rect width="40" height="28" rx="4" fill="white" stroke="#E8829A" strokeWidth="1.5"/>
      <text x="20" y="17" textAnchor="middle" fill="#E8829A" fontSize="8" fontWeight="bold">QRIS</text>
    </svg>
  )
  return <div className="w-10 h-6 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-400">?</div>
}