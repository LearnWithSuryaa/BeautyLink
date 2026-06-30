import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { STATUS_STYLE, STATUS_LBL, CUST_PAYMENTS } from '../constants/uiConfig';

interface CustomerDataContextType {
  muas: any[];
  products: any[];
  orders: any[];
  categories: any[];
  promos: any[];
  chatContacts: any[];
  notifsData: any[];
  custPayments: any[];
  statusStyle: any;
  statusLbl: any;
  loading: boolean;
  refreshOrders: () => void;
}

const CustomerDataContext = createContext<CustomerDataContextType | null>(null);

export const useCustomerData = () => {
  const context = useContext(CustomerDataContext);
  if (!context) throw new Error("useCustomerData must be used within CustomerDataProvider");
  return context;
};

export const CustomerDataProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [muas, setMuas] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [chatContacts, setChatContacts] = useState<any[]>([]);
  const [notifsData, setNotifsData] = useState<any[]>([]);


  const fetchOrders = async () => {
    if (!user) return;
    const { data: ordersData } = await supabase.from('orders').select(`
      *,
      seller:profiles!orders_seller_id_fkey(*),
      service:services(*)
    `).eq('customer_id', user.id);

    const mappedOrders = (ordersData || []).map((o: any) => ({
      id: o.id.split('-')[0],
      svc: o.service?.name || 'Service',
      seller: o.seller?.full_name || 'Seller',
      date: o.booking_date,
      time: o.booking_time,
      status: o.status,
      amount: Number(o.gross_amount),
      img: o.service?.image_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=80&h=80&fit=crop'
    }));
    
    setOrders(mappedOrders);
  };

  useEffect(() => {
    if (!user) return;
    async function fetchData() {
      if (!user) return;
      // Categories
      const { data: catsData } = await supabase.from('categories').select('*, sub_categories(*)');
      const mappedCats = (catsData || []).map((c: any) => ({
        id: c.id,
        slug: c.slug,
        title: c.name,
        icon: 'Sparkles', // fallback
        subs: (c.sub_categories || []).map((sc: any) => sc.name)
      }));
      setCategories(mappedCats);

      // Promos — fixed: use is_active (not active), correct field mapping
      const { data: promosData } = await supabase.from('promos').select('*').eq('is_active', true);
      const mappedPromos = (promosData || []).map((p: any) => ({
        id: p.id,
        code: p.discount_code || '',
        disc: p.discount_pct || '10%',
        title: p.title,
        desc: p.description,
        exp: p.valid_until,
        img: p.image_url,
        gradient: p.gradient,
      }));
      setPromos(mappedPromos);

      // Notifications — fixed: use content (not message), add icon/color/target mapping
      const { data: notifsRaw } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      const notifIconMap: Record<string, { icon: string; color: string }> = {
        'booking': { icon: '📅', color: 'bg-blue-50' },
        'payment': { icon: '💰', color: 'bg-green-50' },
        'promo': { icon: '🎁', color: 'bg-[#FFF0F5]' },
        'info': { icon: 'ℹ️', color: 'bg-gray-50' },
        'cancel': { icon: '❌', color: 'bg-red-50' },
        'review': { icon: '⭐', color: 'bg-amber-50' },
      };
      const mappedNotifs = (notifsRaw || []).map((n: any) => {
        const iconInfo = notifIconMap[n.type] || notifIconMap['info'];
        return {
          id: n.id,
          type: n.type,
          title: n.title,
          desc: n.content || '',
          msg: n.content || '',
          icon: iconInfo.icon,
          color: iconInfo.color,
          time: new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          read: n.is_read,
          target: n.type === 'booking' ? 'riwayat' : n.type === 'payment' ? 'riwayat' : n.type === 'promo' ? 'belanja' : null,
        };
      });
      setNotifsData(mappedNotifs);
      
      // Chats (empty for now)
      setChatContacts([]);

      const { data: sellers } = await supabase.from('profiles').select('*').eq('role', 'seller');
      // Services
      const { data: services } = await supabase.from('services').select(`
        *,
        seller:profiles(*),
        category:categories(*)
      `);
      // Portfolios
      const { data: portfolios } = await supabase.from('portfolios').select('*');

      const mappedProducts = (services || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        seller: s.seller?.full_name || 'Unknown Seller',
        sa: s.seller?.avatar_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=60&h=60&fit=crop',
        cat: s.category?.slug || 'makeup',
        sub: s.category?.name || 'Makeup',
        price: Number(s.price),
        orig: s.original_price ? Number(s.original_price) : Number(s.price),
        rating: Number(s.rating) || 0,
        reviews: s.reviews_count || 0,
        img: s.image_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop',
        loc: s.seller?.location || 'Jakarta',
        sold: s.sold_count || 0,
        flash: s.is_flash_sale || false,
      }));

      const mappedMuas = (sellers || []).map((s: any) => ({
        id: s.id,
        name: s.full_name,
        specialty: s.specialty || 'Makeup Professional',
        exp: s.experience || '-',
        rating: Number(s.starting_price) > 0 ? 4.9 : 0, // Fallback until reviews aggregation
        reviews: 0,
        loc: s.location || 'Jakarta',
        badge: s.badge || '',
        verified: s.verified || false,
        price: Number(s.starting_price) || 0,
        avatar: s.avatar_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop',
        cover: s.cover_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&h=400&fit=crop',
        bio: s.bio || 'MUA Profesional',
        services: (services || []).filter((srv:any)=>srv.seller_id === s.id).map((srv:any) => ({
          id: srv.id,
          name: srv.name,
          price: Number(srv.price),
          duration: srv.duration || '2 Jam',
          desc: srv.description || ''
        })),
        portfolio: (portfolios || []).filter((p:any) => p.seller_id === s.id).map((p:any) => ({
          img: p.image_url,
          caption: p.caption || "Karya Portofolio"
        }))
      }));

      setProducts(mappedProducts);
      setMuas(mappedMuas);

      await fetchOrders();
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const value = {
    muas,
    products,
    orders,
    categories,
    promos,
    chatContacts,
    notifsData,
    custPayments: CUST_PAYMENTS, // Payment configuration
    statusStyle: STATUS_STYLE,
    statusLbl: STATUS_LBL,
    loading,
    refreshOrders: fetchOrders
  };

  return (
    <CustomerDataContext.Provider value={value}>
      {children}
    </CustomerDataContext.Provider>
  );
};
