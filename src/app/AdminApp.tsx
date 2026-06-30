import { AdminSidebar } from '../features/admin/components/AdminSidebar';

import { AdminDashboardPage } from '../features/admin/pages/AdminDashboardPage';
import { AdminKeuanganPage } from '../features/admin/pages/AdminKeuanganPage';
import { AdminPenarikanPage } from '../features/admin/pages/AdminPenarikanPage';
import { AdminAktivitasPage } from '../features/admin/pages/AdminAktivitasPage';
import { AdminSellersPage } from '../features/admin/pages/AdminSellersPage';
import { AdminOrdersPage } from '../features/admin/pages/AdminOrdersPage';
import { AdminPengaturanPage } from '../features/admin/pages/AdminPengaturanPage';
import {
    BarChart2,
    Check,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    FileText,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Plus,
    Settings,
    Shield,
    Sparkles,
    TrendingUp, Users,
    Wallet,
    X,
    XCircle
} from "lucide-react";
import { useState } from "react";
import { Routes, Route, Navigate, useParams, useNavigate } from "react-router-dom";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis, YAxis,
} from "recharts";
import { Badge, Btn } from '../components/ui/custom';

import { AdminDataProvider, useAdminData } from '../features/admin/contexts/AdminDataContext';
import { fmt } from '../utils/formatters';

function AdminAppInner({ user, onLogout }: { user:any; onLogout:()=>void }) {
  const { products: PRODUCTS, orders: SELLER_ORDERS, adminData: ADMIN_DATA, bookkeeping: BOOKKEEPING, dailyStats: DAILY_STATS, revenueByCat: REVENUE_BY_CAT, withdrawals: WITHDRAWAL_REQUESTS, activityLog: ACTIVITY_LOG, platformSettings: PLATFORM_SETTINGS, statusStyle: STATUS_STYLE, statusLbl: STATUS_LBL, refreshData } = useAdminData();
  const { section = "dashboard" } = useParams();
  const navigate = useNavigate();
  const setSection = (s: string) => navigate(`/admin/${s}`);
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [wdStatus, setWdStatus] = useState<Record<string,string>>({})
  const [ledgerFilter, setLedgerFilter] = useState<"all"|"income"|"expense">("all")
  const [catFilter, setCatFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("")
  const [showPDFExport, setShowPDFExport] = useState(false)

  const menus = [
    {id:"dashboard",  label:"Dashboard",          icon:<LayoutDashboard size={17}/>},
    {id:"keuangan",   label:"Keuangan Platform",  icon:<DollarSign size={17}/>},
    {id:"penarikan",  label:"Kelola Penarikan",   icon:<Wallet size={17}/>},
    {id:"aktivitas",  label:"Log Aktivitas",      icon:<BarChart2 size={17}/>},
    {id:"sellers",    label:"Verifikasi Seller",  icon:<Shield size={17}/>},
    {id:"orders",     label:"Pemantauan Pesanan", icon:<Package size={17}/>},
    {id:"pengaturan", label:"Pengaturan Sistem",  icon:<Settings size={17}/>},
  ]

  return (
    <div className="flex h-screen bg-[#FFF8FC] overflow-hidden font-['DM_Sans',sans-serif]">
      {mobileOpen&&<div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={()=>setMobileOpen(false)}/>}
      <aside className={`fixed top-0 left-0 h-full w-60 bg-[#1A1A1A] z-50 flex flex-col transform transition-transform duration-300 lg:hidden ${mobileOpen?"translate-x-0":"-translate-x-full"}`}><AdminSidebar menus={menus} collapsed={collapsed} setCollapsed={setCollapsed} section={section} setSection={setSection} user={user} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} mobile/></aside>
      <aside className={`hidden lg:flex flex-col bg-[#1A1A1A] shrink-0 transition-all duration-300 overflow-hidden ${collapsed?"w-16":"w-60"}`}><AdminSidebar menus={menus} collapsed={collapsed} setCollapsed={setCollapsed} section={section} setSection={setSection} user={user} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/></aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-[rgba(232,130,154,0.1)] px-5 py-3.5 flex items-center justify-between shrink-0">
          <button className="lg:hidden text-[#9B7B88]" onClick={()=>setMobileOpen(true)}><Menu size={20}/></button>
          <p className="font-semibold text-[#1A1A1A] hidden sm:block">{menus.find(m=>m.id===section)?.label}</p>
        </header>
        <main className="flex-1 overflow-y-auto p-5">

          {(() => {
            const props = { 
    PRODUCTS, SELLER_ORDERS, ADMIN_DATA, BOOKKEEPING, DAILY_STATS, REVENUE_BY_CAT, WITHDRAWAL_REQUESTS, ACTIVITY_LOG, PLATFORM_SETTINGS, STATUS_STYLE, STATUS_LBL,
    section, setSection, collapsed, setCollapsed, mobileOpen, setMobileOpen, wdStatus, setWdStatus,
    ledgerFilter, setLedgerFilter, catFilter, setCatFilter, dateFilter, setDateFilter, showPDFExport, setShowPDFExport, onLogout, refreshData
 };
            if (section === "dashboard") return <AdminDashboardPage {...props} />
            if (section === "keuangan") return <AdminKeuanganPage {...props} />
            if (section === "penarikan") return <AdminPenarikanPage {...props} />
            if (section === "aktivitas") return <AdminAktivitasPage {...props} />
            if (section === "sellers") return <AdminSellersPage {...props} />
            if (section === "orders") return <AdminOrdersPage {...props} />
            if (section === "pengaturan") return <AdminPengaturanPage {...props} />
            return null;
          })()}
        </main>
      </div>
    </div>
  )
}

export function AdminApp(props: { user:any; onLogout:()=>void }) {
  return (
    <AdminDataProvider>
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path=":section" element={<AdminAppInner {...props} />} />
      </Routes>
    </AdminDataProvider>
  )
}