import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import { STATUS_STYLE, STATUS_LBL } from '../../../constants/uiConfig';

interface AdminDataContextType {
  products: any[];
  orders: any[];
  adminData: any[];
  bookkeeping: any[];
  dailyStats: any[];
  revenueByCat: any[];
  withdrawals: any[];
  activityLog: any[];
  platformSettings: Record<string, string>;
  statusStyle: any;
  statusLbl: any;
  loading: boolean;
  refreshData: () => void;
}

const AdminDataContext = createContext<AdminDataContextType | null>(null);

export const useAdminData = () => {
  const context = useContext(AdminDataContext);
  if (!context) throw new Error("useAdminData must be used within AdminDataProvider");
  return context;
};

export const AdminDataProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [bookkeeping, setBookkeeping] = useState<any[]>([]);
  const [platformSettings, setPlatformSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  
  const fetchData = async () => {
    if (!user) return;
    
    // Fetch all orders with related data
    const { data: ordersData } = await supabase.from('orders').select('*, customer:profiles!orders_customer_id_fkey(*), seller:profiles!orders_seller_id_fkey(*), service:services(*, category:categories(*))');
    const mappedOrders = (ordersData || []).map((o: any) => ({
      id: o.id,
      shortId: o.id.split('-')[0],
      customer: o.customer?.full_name || 'Customer',
      seller: o.seller?.full_name || 'Seller',
      svc: o.service?.name || 'Service',
      category: o.service?.category?.name || 'Uncategorized',
      date: o.booking_date,
      time: o.booking_time,
      status: o.status,
      gross: Number(o.gross_amount),
      net: Number(o.net_amount),
      commission: Number(o.commission_amount),
      created_at: o.created_at
    }));
    setOrders(mappedOrders);

    // Fetch all withdrawals
    const { data: wdData } = await supabase.from('withdrawals').select('*, seller:profiles(*)');
    const mappedWd = (wdData || []).map((w: any) => ({
      id: w.id,
      shortId: w.id.split('-')[0],
      seller: w.seller?.full_name || 'Seller',
      amount: Number(w.amount),
      bank: w.bank_name,
      acct: w.account_number,
      name: w.account_name,
      status: w.status,
      date: w.created_at,
      avatar: w.seller?.avatar_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=60&h=60&fit=crop'
    }));
    setWithdrawals(mappedWd);

    // Fetch Ledger
    const { data: ledgerData } = await supabase.from('ledger').select('*').order('created_at', { ascending: false });
    const mappedLedger = (ledgerData || []).map((l: any) => ({
      date: new Date(l.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      desc: l.description,
      type: l.type,
      amount: Number(l.amount),
      bal: Number(l.balance),
      cat: l.category
    }));
    setBookkeeping(mappedLedger);

    // Fetch platform settings
    const { data: settingsData } = await supabase.from('platform_settings').select('*');
    const settingsMap: Record<string, string> = {};
    (settingsData || []).forEach((s: any) => {
      settingsMap[s.key] = s.value;
    });
    setPlatformSettings(settingsMap);

    setLoading(false);
  };

  // Revenue trend (6 months) — computed from orders
  const adminData = useMemo(() => {
    const months = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"];
    const currentMonth = new Date().getMonth();
    
    const revs: { m: string, rev: number, comm: number, _mIdx: number }[] = [];
    for(let i=5; i>=0; i--) {
      let mIdx = currentMonth - i;
      if (mIdx < 0) mIdx += 12;
      revs.push({ m: months[mIdx], rev: 0, comm: 0, _mIdx: mIdx });
    }

    orders.filter(o => o.status === 'completed').forEach(o => {
      if (!o.date) return;
      const d = new Date(o.date);
      const mIdx = d.getMonth();
      const r = revs.find(x => x._mIdx === mIdx);
      if (r) {
        r.rev += o.gross || 0;
        r.comm += o.commission || (o.gross - o.net) || 0;
      }
    });
    
    return revs.map(({m, rev, comm}) => ({m, rev, comm}));
  }, [orders]);

  // Daily stats for last 7 days — keys match chart: gmv, comm, orders
  const dailyStats = useMemo(() => {
    const stats = [];
    const today = new Date();
    for(let i=6; i>=0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const dayOrders = orders.filter(o => o.date === ds);
      const trx = dayOrders.length;
      const gmv = dayOrders.reduce((sum, o) => sum + (o.gross || 0), 0);
      const commissionRate = Number(platformSettings.commission_rate || 10) / 100;
      const comm = dayOrders.filter(o => o.status === 'completed').reduce((sum, o) => sum + (o.commission || o.gross * commissionRate || 0), 0);
      stats.push({ day: d.toLocaleDateString("id-ID", {weekday:'short'}), gmv, comm, orders: trx });
    }
    return stats;
  }, [orders, platformSettings]);

  // Revenue by category — computed from completed orders
  const revenueByCat = useMemo(() => {
    const catMap: Record<string, { gmv: number; comm: number; orders: number }> = {};
    
    orders.filter(o => o.status === 'completed').forEach(o => {
      const cat = o.category || 'Lainnya';
      if (!catMap[cat]) catMap[cat] = { gmv: 0, comm: 0, orders: 0 };
      catMap[cat].gmv += o.gross || 0;
      catMap[cat].comm += o.commission || (o.gross - o.net) || 0;
      catMap[cat].orders += 1;
    });

    const entries = Object.entries(catMap).map(([name, data]) => ({
      cat: name,
      gmv: data.gmv,
      comm: data.comm,
      orders: data.orders,
      pct: 0
    }));

    const totalGmv = entries.reduce((s, e) => s + e.gmv, 0);
    entries.forEach(e => {
      e.pct = totalGmv > 0 ? Math.round((e.gmv / totalGmv) * 100) : 0;
    });

    return entries.sort((a, b) => b.gmv - a.gmv);
  }, [orders]);

  // Activity log — shape: { id, flow, icon, title, desc, date, time, ref, amount }
  const activityLog = useMemo(() => {
    const logs: any[] = [];
    
    withdrawals.forEach(w => logs.push({
      id: `w-${w.id}`,
      flow: "out",
      icon: "🏦",
      title: w.status === 'approved' ? "Penarikan Disetujui" : w.status === 'rejected' ? "Penarikan Ditolak" : "Permintaan Penarikan",
      desc: `${w.seller} → ${w.bank} ${w.acct}`,
      date: new Date(w.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      time: new Date(w.date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      ref: w.shortId,
      amount: -w.amount,
      _sortDate: new Date(w.date).getTime()
    }));

    orders.filter(o => o.status === "completed").forEach(o => logs.push({
      id: `o-${o.id}`,
      flow: "in",
      icon: "💰",
      title: "Pembayaran Diterima",
      desc: `${o.svc} – ${o.customer}`,
      date: o.created_at ? new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : '-',
      time: o.created_at ? new Date(o.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : '-',
      ref: o.shortId,
      amount: o.gross,
      _sortDate: o.created_at ? new Date(o.created_at).getTime() : 0
    }));

    orders.filter(o => o.status === "completed").forEach(o => logs.push({
      id: `c-${o.id}`,
      flow: "in",
      icon: "🏷️",
      title: "Komisi Platform",
      desc: `${Number(platformSettings.commission_rate || 10)}% dari ${o.shortId}`,
      date: o.created_at ? new Date(o.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : '-',
      time: o.created_at ? new Date(o.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : '-',
      ref: o.shortId,
      amount: o.commission || (o.gross - o.net),
      _sortDate: o.created_at ? new Date(o.created_at).getTime() : 0
    }));

    return logs.sort((a, b) => b._sortDate - a._sortDate).slice(0, 20);
  }, [orders, withdrawals, platformSettings]);


  useEffect(() => {
    fetchData();
  }, [user]);

  const value = {
    products,
    orders,
    adminData,
    bookkeeping,
    dailyStats,
    revenueByCat,
    withdrawals,
    activityLog,
    platformSettings,
    statusStyle: STATUS_STYLE,
    statusLbl: STATUS_LBL,
    loading,
    refreshData: fetchData
  };

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
};
