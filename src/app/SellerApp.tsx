import { SellerDashboardPage } from "../features/seller/pages/SellerDashboardPage";
import { SellerKelolaPage } from "../features/seller/pages/SellerKelolaPage";
import { SellerPesananPage } from "../features/seller/pages/SellerPesananPage";
import { SellerJadwalPage } from "../features/seller/pages/SellerJadwalPage";
import { SellerLaporanPage } from "../features/seller/pages/SellerLaporanPage";
import { SellerNotifikasiPage } from "../features/seller/pages/SellerNotifikasiPage";
import { SellerPengaturanPage } from "../features/seller/pages/SellerPengaturanPage";
import { SellerChatPage } from "../features/seller/pages/SellerChatPage";
import { SellerVerifikasiPage } from "../features/seller/pages/SellerVerifikasiPage";
import { SellerPortofolioPage } from "../features/seller/pages/SellerPortofolioPage";
import { SellerUlasanPage } from "../features/seller/pages/SellerUlasanPage";
import { Bell, Menu, MessageSquare } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useParams,
  useNavigate,
} from "react-router-dom";
import { SellerSidebar } from "../features/seller/components/SellerSidebar";
import { PendapatanPage } from "../pages/seller/index";

import {
  SellerDataProvider,
  useSellerData,
} from "../features/seller/contexts/SellerDataContext";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";

function SellerAppInner({
  user,
  onLogout,
}: {
  user: any;
  onLogout: () => void;
}) {
  const {
    products: PRODUCTS,
    orders: SELLER_ORDERS,
    revenue: SELLER_REV,
    menus: SELLER_MENUS_LIST,
    statusLbl: STATUS_LBL,
    statusStyle: STATUS_STYLE,
    categories: CATEGORIES,
    refreshOrders,
  } = useSellerData();
  const { section = "dashboard" } = useParams();
  const navigate = useNavigate();
  const setSection = (s: string) => navigate(`/seller/${s}`);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [wdStatus, setWdStatus] = useState<Record<string, string>>({});
  const [showAddSvc, setShowAddSvc] = useState(false);
  const [editSvc, setEditSvc] = useState<(typeof PRODUCTS)[0] | null>(null);
  const [svcForm, setSvcForm] = useState({
    name: "",
    cat: "makeup",
    sub: "",
    price: "",
    orig: "",
    img: "",
    seller: "Sari Beauty Studio",
    loc: "Jakarta Selatan",
    sold: 0,
    rating: 4.8,
    reviews: 0,
    flash: false,
    qty: 1,
  });

  // Seller profile data
  const { profile } = useAuth();
  const [sellerProfile, setSellerProfile] = useState({
    name: profile?.full_name || "Nama Toko",
    ownerName: profile?.full_name || "Pemilik",
    email: user?.email || "",
    phone: profile?.phone || "",
    loc: profile?.location || "",
    bio: profile?.bio || "",
    npwp: profile?.npwp || "",
    nib: profile?.nib || "",
    businessType: "Perseorangan",
    bankName: profile?.bank_name || "BCA",
    bankAcct: profile?.bank_account || "",
    bankOwner: profile?.bank_owner || "",
  });
  useEffect(() => {
    if (profile) {
      setSellerProfile({
        name: profile.full_name || "Nama Toko",
        ownerName: profile.full_name || "Pemilik",
        email: user?.email || "",
        phone: profile.phone || "",
        loc: profile.location || "",
        bio: profile.bio || "",
        npwp: profile.npwp || "",
        nib: profile.nib || "",
        businessType: "Perseorangan",
        bankName: profile.bank_name || "BCA",
        bankAcct: profile.bank_account || "",
        bankOwner: profile.bank_owner || "",
      });
    }
  }, [profile, user]);



  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [unreadChats, setUnreadChats] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      const [{ count: notifs }, { count: chats }] = await Promise.all([
        supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false),
        supabase.from("messages").select("*", { count: "exact", head: true }).eq("receiver_id", user.id).eq("is_read", false)
      ]);
      setUnreadNotifs(notifs || 0);
      setUnreadChats(chats || 0);
    };
    fetchUnread();

    const channel = supabase.channel('seller_badge_updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` }, () => { fetchUnread(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => { fetchUnread(); })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  // ── Service form helpers ──
  const openAdd = () => {
    setSvcForm({
      name: "",
      cat: CATEGORIES[0]?.id || "",
      sub: "",
      price: "",
      orig: "",
      img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=400&fit=crop&auto=format",
      seller: "Sari Beauty Studio",
      loc: "Jakarta Selatan",
      sold: 0,
      rating: 4.8,
      reviews: 0,
      flash: false,
      qty: 1,
    });
    setEditSvc(null);
    setShowAddSvc(true);
  };
  const openEdit = (p: (typeof PRODUCTS)[0]) => {
    setSvcForm({
      name: p.name,
      cat: p.cat,
      sub: p.sub,
      price: String(p.price),
      orig: String(p.orig),
      img: p.img,
      seller: p.seller,
      loc: p.loc,
      sold: p.sold,
      rating: p.rating,
      reviews: p.reviews,
      flash: p.flash,
      qty: 1,
    });
    setEditSvc(p);
    setShowAddSvc(true);
  };
  const saveSvc = async () => {
    if (!svcForm.name || !svcForm.price) return;
    
    const record = {
      seller_id: user?.id,
      category_id: svcForm.cat, // Assumes frontend will now pass UUID
      sub_category_id: svcForm.sub || null, // Assumes frontend will now pass UUID or null
      name: svcForm.name,
      price: parseInt(svcForm.price) || 0,
      original_price: parseInt(svcForm.orig) || parseInt(svcForm.price) || 0,
      image_url: svcForm.img,
      description: "",
      is_active: true
    };
    
    if (editSvc) {
      await supabase.from('services').update(record).eq('id', editSvc.id);
    } else {
      await supabase.from('services').insert(record);
    }
    
    refreshOrders(); // Refreshes products/services from context
    setShowAddSvc(false);
  };
  
  const deleteSvc = async (id: string) => {
    await supabase.from('services').delete().eq('id', id);
    refreshOrders();
  };

  // ── PDF Report ──
  const [showPDF, setShowPDF] = useState(false);
  // ── Pengaturan tabs ──
  const [sTab, setSTab] = useState<
    "profil" | "usaha" | "rekening" | "keamanan"
  >("profil");
  const completedOrders = SELLER_ORDERS.filter((o: any) => o.status === "completed");
  const totalGross = completedOrders.reduce((s: number, o: any) => s + o.gross, 0);
  const totalNet = completedOrders.reduce((s: number, o: any) => s + o.net, 0);
  const totalComm = totalGross - totalNet;

  const content = () => {
    // @ts-ignore
    const verificationStatus = profile?.verification_status || "unverified";
    if (verificationStatus !== "verified") {
      return <SellerVerifikasiPage />;
    }

    const props = {
      orders: SELLER_ORDERS,
      setOrders: () => refreshOrders(),
      services: PRODUCTS,
      setServices: () => refreshOrders(),
      unreadNotifs,
      totalGross,
      totalNet,
      SELLER_REV,
      STATUS_STYLE,
      STATUS_LBL,
      showAddSvc,
      setShowAddSvc,
      editSvc,
      setEditSvc,
      svcForm,
      setSvcForm,
      saveSvc,
      deleteSvc,
      openAdd,
      openEdit,
      sellerProfile,
      setSellerProfile,
      sTab,
      setSTab,
      categories: CATEGORIES,
      completedOrders,
      totalComm,
      showPDF,
      setShowPDF,
      wdStatus,
      setWdStatus,
      setSection,
      onLogout,
    };
    if (section === "dashboard") return <SellerDashboardPage {...props} />;
    if (section === "kelola") return <SellerKelolaPage {...props} />;
    if (section === "portofolio") return <SellerPortofolioPage {...props} />;
    if (section === "pesanan") return <SellerPesananPage {...props} />;
    if (section === "jadwal") return <SellerJadwalPage {...props} />;
    if (section === "pendapatan") return <PendapatanPage {...props} />;
    if (section === "laporan") return <SellerLaporanPage {...props} />;
    if (section === "ulasan") return <SellerUlasanPage />;
    if (section === "chat") return <SellerChatPage />;
    if (section === "notifikasi") return <SellerNotifikasiPage {...props} />;
    if (section === "pengaturan") return <SellerPengaturanPage {...props} />;
    return null;
  };
  return (
    <div className="flex h-screen bg-[#FFF8FC] overflow-hidden font-['DM_Sans',sans-serif]">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-60 bg-white z-50 flex flex-col transform transition-transform duration-300 lg:hidden border-r border-[rgba(232,130,154,0.1)] ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <SellerSidebar
          collapsed={false}
          setCollapsed={() => {}}
          section={section}
          setSection={setSection}
          user={user}
          mobile
          onClose={() => setMobileOpen(false)}
          unreadChats={unreadChats}
          unreadNotifs={unreadNotifs}
        />
      </aside>
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[rgba(232,130,154,0.1)] shrink-0 transition-all duration-300 overflow-hidden ${collapsed ? "w-16" : "w-60"}`}
      >
        <SellerSidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          section={section}
          setSection={setSection}
          user={user}
          onClose={null}
          unreadChats={unreadChats}
          unreadNotifs={unreadNotifs}
        />
      </aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-[rgba(232,130,154,0.1)] px-5 py-3.5 flex items-center justify-between shrink-0">
          <button
            className="lg:hidden text-[#9B7B88]"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>
          <p className="font-semibold text-[#1A1A1A] hidden sm:block">
            {SELLER_MENUS_LIST.find((m) => m.id === section)?.label}
          </p>
          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={() => setSection("chat")}
              className="relative p-2 text-[#9B7B88] hover:bg-[#FFF0F5] rounded-xl transition-colors"
            >
              <MessageSquare size={18} />
              {unreadChats > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#E8829A] rounded-full" />
              )}
            </button>
            <button
              onClick={() => setSection("notifikasi")}
              className="relative p-2 text-[#9B7B88] hover:bg-[#FFF0F5] rounded-xl transition-colors"
            >
              <Bell size={18} />
              {unreadNotifs > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#E8829A] rounded-full text-white text-xs flex items-center justify-center font-bold">
                  {unreadNotifs}
                </span>
              )}
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-5">{content()}</main>
      </div>
    </div>
  );
}

export function SellerApp(props: { user: any; onLogout: () => void }) {
  return (
    <SellerDataProvider>
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path=":section" element={<SellerAppInner {...props} />} />
      </Routes>
    </SellerDataProvider>
  );
}
