import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import { SELLER_MENUS_LIST, STATUS_STYLE, STATUS_LBL } from '../../../constants/uiConfig';

interface SellerDataContextType {
  products: any[];
  orders: any[];
  revenue: any[];
  withdrawals: any[];
  activityLog: any[];
  bankAccounts: any[];
  menus: any[];
  categories: any[];
  statusStyle: any;
  statusLbl: any;
  loading: boolean;
  refreshOrders: () => void;
}

const SellerDataContext = createContext<SellerDataContextType | null>(null);

export const useSellerData = () => {
  const context = useContext(SellerDataContext);
  if (!context) throw new Error("useSellerData must be used within SellerDataProvider");
  return context;
};

export const SellerDataProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, profile } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState<any[]>([]);


  const fetchData = async () => {
    if (!user || !profile) return;

    // Fetch Orders for this seller
    const { data: ordersData } = await supabase.from('orders').select('*, customer:profiles!orders_customer_id_fkey(*), service:services(*)').eq('seller_id', user.id);

    // Fetch Reviews for this seller to calculate rating
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select(`
        rating,
        order:orders!inner(service_id, seller_id)
      `)
      .eq('order.seller_id', user.id);
    
    // Fetch Services for this seller — use real DB fields
    const { data: services } = await supabase.from('services').select('*, category:categories(*)').eq('seller_id', user.id);
    const mappedProducts = (services || []).map((s: any) => {
      // Calculate sold count from completed orders
      const serviceOrders = (ordersData || []).filter((o: any) => o.service_id === s.id && o.status === 'completed');
      const soldCount = serviceOrders.length;
      
      // Calculate average rating from reviews
      const serviceReviews = (reviewsData || []).filter((r: any) => r.order?.service_id === s.id);
      const reviewsCount = serviceReviews.length;
      const averageRating = reviewsCount > 0 
        ? serviceReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviewsCount 
        : 0;

      return {
        id: s.id,
        name: s.name,
        seller: profile.full_name,
        cat: s.category_id || '',
        sub: s.sub_category_id || '',
        cat_slug: s.category?.slug || 'makeup',
        cat_name: s.category?.name || 'Makeup',
        price: Number(s.price),
        orig: s.original_price ? Number(s.original_price) : Number(s.price),
        img: s.image_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop',
        loc: profile.location || 'Jakarta',
        sold: soldCount,
        rating: Number(averageRating.toFixed(1)),
        reviews: reviewsCount,
        flash: s.is_flash_sale || false,
        duration: s.duration || '',
        description: s.description || '',
      };
    });
    setProducts(mappedProducts);

    const mappedOrders = (ordersData || []).map((o: any) => ({
      id: o.id,
      shortId: o.id.split('-')[0],
      customer: o.customer?.full_name || 'Customer',
      svc: o.service?.name || 'Service',
      date: o.booking_date,
      time: o.booking_time,
      status: o.status,
      gross: Number(o.gross_amount),
      net: Number(o.net_amount),
      commission: Number(o.commission_amount),
      created_at: o.created_at
    }));
    setOrders(mappedOrders);

    // Fetch Withdrawals
    const { data: wdData } = await supabase.from('withdrawals').select('*').eq('seller_id', user.id);
    const mappedWd = (wdData || []).map((w: any) => ({
      id: w.id,
      shortId: w.id.split('-')[0],
      amount: Number(w.amount),
      bank: w.bank_name,
      acct: w.account_number,
      name: w.account_name,
      status: w.status,
      date: w.created_at,
    }));
    setWithdrawals(mappedWd);

    
    const { data: catsData } = await supabase.from('categories').select('*, sub_categories(*)');
    const mappedCats = (catsData || []).map((c: any) => ({
      id: c.id,
      slug: c.slug,
      title: c.name,
      subs: (c.sub_categories || []).map((sc: any) => ({ id: sc.id, name: sc.name }))
    }));
    setCategories(mappedCats);

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Revenue trend — computed from completed orders
  const revenue = useMemo(() => {
    const months = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"];
    const currentMonth = new Date().getMonth();
    
    const revs: { m: string, gross: number, net: number, comm: number, _mIdx: number }[] = [];
    for(let i=5; i>=0; i--) {
      let mIdx = currentMonth - i;
      if (mIdx < 0) mIdx += 12;
      revs.push({ m: months[mIdx], gross: 0, net: 0, comm: 0, _mIdx: mIdx });
    }

    orders.filter(o => o.status === 'completed').forEach(o => {
      if (!o.date) return;
      const d = new Date(o.date);
      const mIdx = d.getMonth();
      const r = revs.find(x => x._mIdx === mIdx);
      if (r) {
        r.gross += o.gross || 0;
        r.net += o.net || 0;
        r.comm += o.commission || (o.gross - o.net) || 0;
      }
    });
    
    return revs.map(({m, gross, net, comm}) => ({m, gross, net, comm}));
  }, [orders]);

  const bankAccounts = useMemo(() => {
    if (profile?.bank_name) {
      return [{ id: 1, bank: profile.bank_name, acct: profile.bank_account, name: profile.bank_owner, label: profile.bank_name, primary: true }];
    }
    return [];
  }, [profile]);

  // Activity log — sort by ISO date for proper ordering
  const activityLog = useMemo(() => {
    const logs: any[] = [];
    withdrawals.forEach(w => logs.push({
      id: `w-${w.id}`,
      type: "withdrawal",
      title: "Penarikan Dana",
      desc: `Ke ${w.bank} ${w.acct}`,
      date: new Date(w.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      amount: -w.amount,
      status: w.status,
      _sortDate: new Date(w.date).getTime()
    }));
    orders.filter(o => o.status === "completed").forEach(o => logs.push({
      id: `o-${o.id}`,
      type: "payment",
      title: "Pembayaran Diterima",
      desc: `Dari ${o.customer}`,
      date: o.date ? new Date(o.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : '-',
      amount: o.net,
      status: "completed",
      _sortDate: o.date ? new Date(o.date).getTime() : 0
    }));
    return logs.sort((a, b) => b._sortDate - a._sortDate).slice(0, 10);
  }, [orders, withdrawals]);

  const value = {
    products,
    orders,
    revenue,
    withdrawals,
    activityLog,
    bankAccounts,
    menus: SELLER_MENUS_LIST,
    categories,
    statusStyle: STATUS_STYLE,
    statusLbl: STATUS_LBL,
    loading,
    refreshOrders: fetchData
  };

  return <SellerDataContext.Provider value={value}>{children}</SellerDataContext.Provider>;
};
