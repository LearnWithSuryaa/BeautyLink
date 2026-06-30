import { useState, useEffect } from "react";
import {
  Star,
  Menu,
  X,
  Send,
  Shield,
  ArrowLeft,
  User,
  CheckCircle,
  Lock,
  Mail,
  ChevronRight,
  Sparkles,
  Phone,
  Eye,
  EyeOff,
  Store,
} from "lucide-react";
import { Btn, Badge, Stars, Inp } from "../../components/ui/custom";
import { TESTIMONIALS as MOCK_TESTIMONIALS } from "../../constants/uiConfig";
import { fmt } from "../../utils/formatters";
import { supabase } from "../../lib/supabase";

import { useNavigate, useLocation } from "react-router-dom";

export function LandingPage() {
  const navigate = useNavigate();
  const [mo, setMo] = useState(false);
  const [muas, setMuas] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>(MOCK_TESTIMONIALS);

  useEffect(() => {
    // Fetch featured MUAs (sellers) from Supabase
    supabase
      .from("profiles")
      .select("*")
      .eq("role", "seller")
      .limit(6)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped = data.map((s: any, i: number) => ({
            id: i + 1,
            name: s.full_name || "MUA",
            specialty: s.specialty || "Makeup Artist",
            exp: s.experience || "1 Tahun",
            rating: 4.9,
            reviews: 0,
            loc: s.location || "Indonesia",
            badge: s.badge || "Beauty Seller",
            verified: s.verified || false,
            price: s.starting_price || 300000,
            avatar:
              s.avatar_url ||
              "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop",
            cover:
              s.cover_url ||
              "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&h=400&fit=crop",
            bio: s.bio || "",
            services: [],
            portfolio: [],
          }));
          setMuas(mapped);
        }
      });

    // Fetch promos from Supabase
    supabase
      .from("promos")
      .select("*")
      .eq("is_active", true)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped = data.map((p: any) => ({
            code: p.discount_code || "PROMO",
            disc: p.discount_pct || "10%",
            title: p.title,
            desc: p.description || "",
            until: p.valid_until || "",
            img: p.image_url || "photo-1522337360788-8b13dee7a37e",
            grad: p.gradient || "from-[#E8829A] to-[#c45a78]",
          }));
          setPromos(mapped);
        }
      });

    // Fetch latest reviews for testimonials
    supabase
      .from("reviews")
      .select(
        "*, customer:profiles!customer_id(full_name, avatar_url), service:services!service_id(name)",
      )
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped = data.map((r: any) => ({
            name: r.customer?.full_name || "Pelanggan",
            text: r.comment || "Pelayanan sangat memuaskan!",
            rating: r.rating,
            svc: r.service?.name || "Layanan",
            avatar:
              r.customer?.avatar_url ||
              "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop",
          }));
          setTestimonials(mapped);
        }
      });
  }, []);

  return (
    <div className="min-h-screen bg-white font-['DM_Sans',sans-serif]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[rgba(232,130,154,0.12)] shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-[#E8829A] rounded-xl flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A]">
              BeautyLink
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2 ml-auto">
            <Btn
              variant="ghost"
              size="sm"
              onClick={() =>
                navigate("/account-type", { state: { mode: "login" } })
              }
            >
              Masuk
            </Btn>
            <Btn
              size="sm"
              onClick={() =>
                navigate("/account-type", { state: { mode: "register" } })
              }
            >
              Daftar
            </Btn>
          </div>
          <button
            className="md:hidden ml-auto text-[#9B7B88]"
            onClick={() => setMo(!mo)}
          >
            {mo ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mo && (
          <div className="md:hidden bg-white border-t border-[rgba(232,130,154,0.1)] px-6 py-4 space-y-2">
            <Btn
              variant="outline"
              className="w-full justify-center"
              onClick={() =>
                navigate("/account-type", { state: { mode: "login" } })
              }
            >
              Masuk
            </Btn>
            <Btn
              className="w-full justify-center"
              onClick={() =>
                navigate("/account-type", { state: { mode: "register" } })
              }
            >
              Daftar
            </Btn>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FFF0F5] via-white to-[#FFF8FC]" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-[#F4ABBE]/20 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <Badge className="bg-[#FFF0F5] text-[#E8829A] mb-6 px-4 py-1.5 text-sm">
              <Sparkles size={12} /> Platform MUA Profesional #1
            </Badge>
            <h1 className="font-['Playfair_Display',serif] text-5xl lg:text-6xl font-bold text-[#1A1A1A] leading-tight mb-5">
              Tampil <span className="text-[#E8829A] italic">Memukau</span>
              <br />
              di Setiap Momen
            </h1>
            <p className="text-[#9B7B88] text-lg leading-relaxed mb-8 max-w-lg">
              Temukan Make Up Artist profesional terbaik untuk hari pernikahan,
              wisuda, engagement, photoshoot, dan momen spesialmu.
            </p>
            <div className="flex flex-wrap gap-2 mb-8">
              {[
                "Rias Pengantin",
                "Makeup Wisuda",
                "Engagement Look",
                "Party Glam",
                "Photoshoot Editorial",
              ].map((t) => (
                <button
                  key={t}
                  onClick={() =>
                    navigate("/account-type", { state: { mode: "register" } })
                  }
                  className="px-3 py-1.5 bg-white border border-[rgba(232,130,154,0.2)] rounded-full text-xs text-[#9B7B88] hover:border-[#E8829A] hover:text-[#E8829A] hover:bg-[#FFF0F5] transition-all"
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-3 mb-10">
              <Btn
                size="lg"
                onClick={() =>
                  navigate("/account-type", { state: { mode: "register" } })
                }
              >
                <User size={16} /> Temukan MUA Sekarang
              </Btn>
              <Btn
                variant="outline"
                size="lg"
                onClick={() =>
                  navigate("/account-type", { state: { mode: "register" } })
                }
              >
                Jadi Beauty Seller
              </Btn>
            </div>
            <div className="flex items-center gap-8 pt-6 border-t border-[rgba(232,130,154,0.15)]">
              {[
                ["500+", "MUA Terverifikasi"],
                ["12K+", "Pelanggan Puas"],
                ["4.9", "Rating Rata-rata"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
                    {n}
                  </p>
                  <p className="text-sm text-[#9B7B88]">{l}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Hero MUA portfolio grid */}
          <div className="hidden lg:grid grid-cols-2 gap-3">
            {[
              {
                img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=500&fit=crop&auto=format",
                label: "Rias Pengantin",
                h: "h-64",
                mt: "",
              },
              {
                img: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=400&h=400&fit=crop&auto=format",
                label: "Makeup Wisuda",
                h: "h-48",
                mt: "mt-8",
              },
              {
                img: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=400&h=400&fit=crop&auto=format",
                label: "Party Glam",
                h: "h-48",
                mt: "",
              },
              {
                img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=500&fit=crop&auto=format",
                label: "Engagement Look",
                h: "h-64",
                mt: "-mt-8",
              },
            ].map(({ img, label, h, mt }) => (
              <div
                key={img}
                className={`${h} ${mt} rounded-2xl overflow-hidden bg-[#FFF0F5] shadow-md relative group cursor-pointer`}
                onClick={() =>
                  navigate("/account-type", { state: { mode: "register" } })
                }
              >
                <img
                  src={img}
                  alt={label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <p className="text-white text-sm font-semibold">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Keahlian MUA */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-['Playfair_Display',serif] text-4xl font-bold text-[#1A1A1A] mb-3">
              Keahlian Make Up Artist Kami
            </h2>
            <p className="text-[#9B7B88] text-lg">
              Setiap MUA memiliki keahlian khusus untuk momen berbeda
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              {
                label: "Rias Pengantin Adat",
                img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=300&fit=crop&auto=format",
                desc: "Pengantin adat Jawa, Sunda, Bali, Minang",
              },
              {
                label: "Makeup Wisuda",
                img: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=400&h=300&fit=crop&auto=format",
                desc: "Natural look tahan lama untuk prosesi wisuda",
              },
              {
                label: "Engagement Look",
                img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=300&fit=crop&auto=format",
                desc: "Riasan cantik untuk momen lamaran spesial",
              },
              {
                label: "Party & Gala Glam",
                img: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=400&h=300&fit=crop&auto=format",
                desc: "Tampilan glamour untuk pesta malam",
              },
              {
                label: "Photoshoot Editorial",
                img: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=300&fit=crop&auto=format",
                desc: "Makeup artistik untuk sesi foto profesional",
              },
              {
                label: "Natural Everyday",
                img: "https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=400&h=300&fit=crop&auto=format",
                desc: "Tampilan segar natural untuk keseharian",
              },
            ].map(({ label, img, desc }) => (
              <div
                key={label}
                onClick={() =>
                  navigate("/account-type", { state: { mode: "register" } })
                }
                className="group relative rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={img}
                    alt={label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="font-['Playfair_Display',serif] font-bold text-white text-lg leading-tight">
                    {label}
                  </p>
                  <p className="text-white/70 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured MUA */}
      <section className="py-16 bg-[#FFF8FC]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-['Playfair_Display',serif] text-3xl font-bold text-[#1A1A1A] mb-1">
                MUA Unggulan
              </h2>
              <p className="text-[#9B7B88]">
                Dipilih berdasarkan rating & pengalaman terbaik
              </p>
            </div>
            <Btn
              variant="outline"
              onClick={() =>
                navigate("/account-type", { state: { mode: "register" } })
              }
            >
              Lihat Semua MUA <ChevronRight size={14} />
            </Btn>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {muas.slice(0, 3).map((m: any) => (
              <div
                key={m.id}
                onClick={() =>
                  navigate("/account-type", { state: { mode: "register" } })
                }
                className="bg-white rounded-2xl overflow-hidden border border-[rgba(232,130,154,0.1)] shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={m.cover}
                    alt={m.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <Badge className="absolute top-3 left-3 bg-[#E8829A] text-white text-xs">
                    {m.badge}
                  </Badge>
                  {m.verified && (
                    <Badge className="absolute top-3 right-3 bg-white/90 text-green-700 text-xs">
                      <CheckCircle size={9} /> Verified
                    </Badge>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <img
                      src={m.avatar}
                      alt={m.name}
                      className="w-11 h-11 rounded-xl object-cover border-2 border-white shadow-sm shrink-0 -mt-7 relative z-10"
                    />
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="font-bold text-[#1A1A1A]">{m.name}</p>
                      <p className="text-xs text-[#E8829A] font-medium">
                        {m.specialty}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#9B7B88]">
                      <Star
                        size={11}
                        className="fill-amber-400 text-amber-400"
                      />{" "}
                      {m.rating} ({m.reviews}) · {m.loc}
                    </div>
                    <p className="font-bold text-[#E8829A] text-sm">
                      {fmt(m.price)}+
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promos */}
      <section className="py-16 bg-[#FFF8FC]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="font-['Playfair_Display',serif] text-3xl font-bold text-[#1A1A1A] mb-2">
              Promo Spesial
            </h2>
            <p className="text-[#9B7B88]">
              Hemat lebih banyak dengan promo eksklusif
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {promos.map((pr: any) => (
              <div
                key={pr.code}
                onClick={() =>
                  navigate("/account-type", { state: { mode: "register" } })
                }
                className="relative rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-lg transition-all"
              >
                <img
                  src={`https://images.unsplash.com/${pr.img}?w=600&h=300&fit=crop&auto=format`}
                  alt=""
                  className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${pr.grad} opacity-85`}
                />
                <div className="absolute inset-0 p-5 flex flex-col justify-between">
                  <div>
                    <Badge className="bg-white/20 text-white backdrop-blur-sm mb-2">
                      Diskon {pr.disc}
                    </Badge>
                    <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-white">
                      {pr.title}
                    </h3>
                    <p className="text-white/80 text-sm">{pr.desc}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <code className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-sm font-bold tracking-wide">
                      {pr.code}
                    </code>
                    <span className="text-white/70 text-xs">
                      Hingga {pr.until}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-[#FFF0F5]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-['Playfair_Display',serif] text-3xl font-bold text-[#1A1A1A] mb-2">
              Kata Mereka
            </h2>
            <p className="text-[#9B7B88]">
              Ribuan pelanggan puas bersama BeautyLink
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t: any, i: number) => (
              <div
                key={i}
                className="bg-white p-7 rounded-2xl shadow-sm border border-[rgba(232,130,154,0.1)]"
              >
                <Stars rating={t.rating} />
                <p className="text-[#1A1A1A] mt-4 mb-5 leading-relaxed italic text-sm">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-[rgba(232,130,154,0.1)]">
                  <img
                    src={t.avatar}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-[#1A1A1A] text-sm">
                      {t.name}
                    </p>
                    <p className="text-xs text-[#9B7B88]">{t.svc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Seller */}
      <section className="py-20 bg-gradient-to-br from-[#E8829A] to-[#c45a78]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-['Playfair_Display',serif] text-4xl font-bold text-white mb-4">
            Jadilah Beauty Seller Kami
          </h2>
          <p className="text-white/80 text-lg mb-8">
            Jangkau ribuan pelanggan dan kembangkan bisnis kecantikanmu.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Btn
              size="lg"
              className="!bg-white !text-[#E8829A] hover:!bg-white/90"
              onClick={() =>
                navigate("/account-type", { state: { mode: "register" } })
              }
            >
              <Store size={18} /> Daftar sebagai Seller
            </Btn>
            <Btn
              size="lg"
              variant="outline"
              className="!border-white !text-white hover:!bg-white/10"
              onClick={() =>
                navigate("/account-type", { state: { mode: "register" } })
              }
            >
              Pelajari Lebih Lanjut
            </Btn>
          </div>
        </div>
      </section>

      <footer className="bg-[#1A1A1A] text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-[#E8829A] rounded-xl flex items-center justify-center">
                  <Sparkles size={16} className="text-white" />
                </div>
                <span className="font-['Playfair_Display',serif] text-xl font-bold">
                  BeautyLink
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-3">
                Marketplace kecantikan premium — Makeup, Nail Art, Hair Style
                dari seller terpercaya.
              </p>
              <Badge className="bg-[#E8829A]/20 text-[#F4ABBE]">
                Komisi Platform 10%
              </Badge>
            </div>
            {[
              {
                title: "Layanan",
                links: ["Makeup", "Nail Art", "Hair Style", "Flash Sale"],
              },
              {
                title: "Perusahaan",
                links: ["Tentang Kami", "Karir", "Blog", "Hubungi Kami"],
              },
            ].map(({ title, links }) => (
              <div key={title}>
                <h4 className="font-semibold mb-4">{title}</h4>
                <ul className="space-y-2">
                  {links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-gray-400 hover:text-[#F4ABBE] text-sm transition-colors"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-gray-500 text-sm">
              © 2024 BeautyLink. Hak Cipta Dilindungi.
            </p>
            <div className="flex gap-4 text-sm text-gray-500">
              <a href="#" className="hover:text-[#F4ABBE]">
                Privasi
              </a>
              <a href="#" className="hover:text-[#F4ABBE]">
                Syarat & Ketentuan
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AccountTypePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialMode = location.state?.mode;

  const types = [
    {
      id: "customer",
      label: "Customer",
      icon: <User size={26} />,
      desc: "Temukan dan pesan layanan kecantikan terbaik",
      color: "#E8829A",
      bg: "#FFF0F5",
    },
    {
      id: "seller",
      label: "Beauty Seller",
      icon: <Store size={26} />,
      desc: "Kelola layanan, terima pesanan, tingkatkan bisnis",
      color: "#c45a78",
      bg: "#FFF5F8",
    },
    {
      id: "admin",
      label: "Admin",
      icon: <Shield size={26} />,
      desc: "Kelola platform dan pantau seluruh transaksi",
      color: "#1A1A1A",
      bg: "#F5F5F5",
    },
  ];
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF0F5] to-white flex items-center justify-center p-6 font-['DM_Sans',sans-serif]">
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-[#9B7B88] hover:text-[#E8829A] mb-8 font-medium transition-colors"
        >
          <ArrowLeft size={15} /> Kembali ke Beranda
        </button>
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-[#E8829A] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sparkles size={24} className="text-white" />
          </div>
          <h1 className="font-['Playfair_Display',serif] text-3xl font-bold text-[#1A1A1A] mb-2">
            Pilih Tipe Akun
          </h1>
          <p className="text-[#9B7B88]">Masuk atau daftar sesuai peranmu</p>
        </div>
        <div className="space-y-3">
          {types.map((t) => (
            <button
              key={t.id}
              onClick={() =>
                navigate("/auth", { state: { role: t.id, mode: initialMode } })
              }
              className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-[rgba(232,130,154,0.15)] hover:border-[#E8829A] hover:shadow-md transition-all group text-left"
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform"
                style={{ background: t.bg, color: t.color }}
              >
                {t.icon}
              </div>
              <div className="flex-1">
                <p className="font-bold text-[#1A1A1A]">{t.label}</p>
                <p className="text-sm text-[#9B7B88] mt-0.5">{t.desc}</p>
              </div>
              <ChevronRight
                size={18}
                className="text-[#9B7B88] group-hover:text-[#E8829A] transition-colors shrink-0"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const role =
    (location.state?.role as "customer" | "seller" | "admin") || "customer";
  const initialMode = location.state?.mode;

  const [loadingAuth, setLoadingAuth] = useState(false);
  const [mode, setMode] = useState<"login" | "register">(
    role === "admin"
      ? "login"
      : initialMode === "register"
        ? "register"
        : "login",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [experience, setExperience] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [forgot, setForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const [registered, setRegistered] = useState(false);

  const RMETA = {
    customer: { label: "Customer", img: "photo-1487412912498-0447578fcca8" },
    seller: { label: "Beauty Seller", img: "photo-1522337360788-8b13dee7a37e" },
    admin: { label: "Admin", img: "photo-1560066984-138dadb4c035" },
  };
  const meta = RMETA[role];

  const validate = () => {
    const e: Record<string, string> = {};
    if (mode === "register" && !name.trim())
      e.name = "Nama lengkap wajib diisi";
    if (!email.trim()) e.email = "Email wajib diisi";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Format email tidak valid";
    if (mode === "register" && !phone.trim())
      e.phone = "Nomor telepon wajib diisi";
    if (mode === "register" && role === "seller") {
      if (!specialty.trim()) e.specialty = "Spesialisasi wajib diisi";
      if (!experience.trim()) e.experience = "Pengalaman wajib diisi";
    }
    if (!pw.trim()) e.pw = "Kata sandi wajib diisi";
    else if (pw.length < 6) e.pw = "Kata sandi minimal 6 karakter";
    if (mode === "register" && pw !== confirmPw)
      e.confirmPw = "Kata sandi tidak cocok";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handle = async () => {
    if (!validate()) return;
    setLoadingAuth(true);
    setErrors({});

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: pw,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password: pw,
          options: {
            data: {
              full_name: name,
              role: role,
              phone: phone,
              specialty: role === "seller" ? specialty : undefined,
              experience: role === "seller" ? experience : undefined,
            },
          },
        });
        if (error) throw error;
        setRegistered(true);
      }
    } catch (err: any) {
      setErrors({ pw: err.message || "Gagal melakukan autentikasi" });
    } finally {
      setLoadingAuth(false);
    }
  };

  return (
    <div className="min-h-screen flex font-['DM_Sans',sans-serif]">
      <div className="hidden lg:flex lg:w-5/12 relative flex-col justify-between p-12">
        <img
          src={`https://images.unsplash.com/${meta.img}?w=800&h=1200&fit=crop&auto=format`}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#E8829A]/80 to-[#c45a78]/70" />
        <div className="relative z-10 flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="font-['Playfair_Display',serif] text-xl font-bold text-white">
            BeautyLink
          </span>
        </div>
        <div className="relative z-10">
          <Badge className="bg-white/20 text-white backdrop-blur-sm mb-4 px-3 py-1.5">
            {meta.label}
          </Badge>
          <p className="font-['Playfair_Display',serif] text-3xl font-bold text-white leading-tight mb-6">
            Selamat datang di BeautyLink — marketplace kecantikan terpercaya.
          </p>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20">
            <Stars rating={5} size={14} />
            <p className="text-white text-sm italic mt-3">
              "BeautyLink adalah platform terbaik untuk layanan kecantikan
              profesional!"
            </p>
            <div className="flex items-center gap-3 mt-4">
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop"
                alt=""
                className="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <p className="text-white text-sm font-semibold">
                  Indah Permata
                </p>
                <p className="text-white/70 text-xs">Pelanggan BeautyLink</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-8 md:px-14 py-10 bg-white overflow-y-auto">
        <div className="max-w-md w-full mx-auto">
          <button
            onClick={() => navigate("/account-type", { state: { mode } })}
            className="flex items-center gap-2 text-sm text-[#9B7B88] hover:text-[#E8829A] mb-8 font-medium transition-colors"
          >
            <ArrowLeft size={15} /> Kembali Pilih Tipe Akun
          </button>
          <div className="mb-7">
            <Badge className="bg-[#FFF0F5] text-[#E8829A] mb-4 px-3 py-1.5">
              {meta.label}
            </Badge>
            <h1 className="font-['Playfair_Display',serif] text-3xl font-bold text-[#1A1A1A] mb-2">
              {mode === "login" ? "Selamat Datang!" : "Buat Akun Baru"}
            </h1>
            <p className="text-[#9B7B88]">
              {mode === "login"
                ? "Masuk ke akun BeautyLink-mu"
                : role === "admin"
                  ? "Akses khusus pengelola platform"
                  : `Daftar sebagai ${meta.label}`}
            </p>
          </div>

          {registered ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-500" />
              </div>
              <h2 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-2">
                Cek Email Anda!
              </h2>
              <p className="text-[#9B7B88] mb-6">
                Kami telah mengirimkan link konfirmasi ke <br />
                <span className="font-semibold text-[#1A1A1A]">{email}</span>
                <br />
                Silakan klik link tersebut untuk mengaktifkan akun Anda.
              </p>
              <Btn
                className="w-full justify-center"
                size="lg"
                onClick={() => {
                  setRegistered(false);
                  setMode("login");
                }}
              >
                Kembali ke Halaman Login
              </Btn>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {mode === "register" && (
                  <Inp
                    label="Nama Lengkap"
                    placeholder="Masukkan nama lengkap"
                    value={name}
                    onChange={setName}
                    icon={<User size={15} />}
                    err={errors.name}
                  />
                )}
                <Inp
                  label="Email"
                  type="email"
                  placeholder="email@contoh.com"
                  value={email}
                  onChange={setEmail}
                  icon={<Mail size={15} />}
                  err={errors.email}
                />
                {mode === "register" && (
                  <Inp
                    label="Nomor Telepon"
                    placeholder="+62 812 xxxx xxxx"
                    value={phone}
                    onChange={setPhone}
                    icon={<Phone size={15} />}
                    err={errors.phone}
                  />
                )}
                {mode === "register" && role === "seller" && (
                  <>
                    <Inp
                      label="Spesialisasi"
                      placeholder="Misal: Makeup Pengantin, Hair Styling"
                      value={specialty}
                      onChange={setSpecialty}
                      icon={<Star size={15} />}
                      err={errors.specialty}
                    />
                    <Inp
                      label="Pengalaman"
                      placeholder="Misal: 5 Tahun"
                      value={experience}
                      onChange={setExperience}
                      icon={<Sparkles size={15} />}
                      err={errors.experience}
                    />
                  </>
                )}
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B7B88]"
                    />
                    <input
                      type={showPw ? "text" : "password"}
                      placeholder="Min. 6 karakter"
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                      className={`w-full bg-[#FFF5F8] border rounded-xl text-sm text-[#1A1A1A] placeholder-[#c9a8b2] focus:outline-none focus:ring-2 focus:ring-[#E8829A] pl-10 pr-10 py-3 ${errors.pw ? "border-red-400" : "border-[rgba(232,130,154,0.2)]"}`}
                    />
                    <button
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B7B88]"
                      onClick={() => setShowPw(!showPw)}
                    >
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.pw && (
                    <p className="text-xs text-red-500 mt-1">{errors.pw}</p>
                  )}
                </div>
                {mode === "register" && (
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                      Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B7B88]"
                      />
                      <input
                        type={showConfirmPw ? "text" : "password"}
                        placeholder="Ulangi kata sandi"
                        value={confirmPw}
                        onChange={(e) => setConfirmPw(e.target.value)}
                        className={`w-full bg-[#FFF5F8] border rounded-xl text-sm text-[#1A1A1A] placeholder-[#c9a8b2] focus:outline-none focus:ring-2 focus:ring-[#E8829A] pl-10 pr-10 py-3 ${errors.confirmPw ? "border-red-400" : "border-[rgba(232,130,154,0.2)]"}`}
                      />
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B7B88]"
                        onClick={() => setShowConfirmPw(!showConfirmPw)}
                      >
                        {showConfirmPw ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}
                      </button>
                    </div>
                    {errors.confirmPw && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.confirmPw}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {mode === "login" && (
                <div className="flex items-center justify-between mt-4">
                  <label className="flex items-center gap-2 text-sm text-[#9B7B88] cursor-pointer">
                    <input type="checkbox" className="accent-[#E8829A]" /> Ingat
                    Saya
                  </label>
                  <button
                    className="text-sm text-[#E8829A] hover:underline font-medium"
                    onClick={() => setForgot(true)}
                  >
                    Lupa Sandi?
                  </button>
                </div>
              )}

              {/* Forgot password inline */}
              {forgot && (
                <div className="mt-4 p-4 bg-[#FFF5F8] rounded-xl border border-[rgba(232,130,154,0.2)]">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-semibold text-[#1A1A1A] text-sm">
                      Reset Kata Sandi
                    </p>
                    <button
                      onClick={() => {
                        setForgot(false);
                        setForgotSent(false);
                      }}
                      className="text-[#9B7B88] hover:text-[#E8829A]"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  {!forgotSent ? (
                    <>
                      <p className="text-xs text-[#9B7B88] mb-3">
                        Masukkan email terdaftar. Link reset akan dikirim ke
                        email Anda.
                      </p>
                      <Inp
                        type="email"
                        placeholder="email@contoh.com"
                        value={forgotEmail}
                        onChange={setForgotEmail}
                        icon={<Mail size={14} />}
                      />
                      <Btn
                        className="w-full justify-center mt-3"
                        size="sm"
                        onClick={() => {
                          if (forgotEmail.trim()) setForgotSent(true);
                        }}
                        disabled={!forgotEmail.trim()}
                      >
                        <Send size={13} /> Kirim Link Reset
                      </Btn>
                    </>
                  ) : (
                    <div className="text-center py-2">
                      <CheckCircle
                        size={28}
                        className="text-green-500 mx-auto mb-2"
                      />
                      <p className="text-sm font-semibold text-[#1A1A1A]">
                        Email terkirim!
                      </p>
                      <p className="text-xs text-[#9B7B88] mt-1">
                        Cek inbox{" "}
                        <span className="font-medium">{forgotEmail}</span> untuk
                        link reset sandi.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <Btn
                className="w-full justify-center mt-5"
                size="lg"
                onClick={handle}
                disabled={loadingAuth}
              >
                {loadingAuth
                  ? "Memproses..."
                  : mode === "login"
                    ? "Masuk"
                    : "Daftar Sekarang"}
              </Btn>
              {role !== "admin" && (
                <p className="text-center text-sm text-[#9B7B88] mt-5">
                  {mode === "login"
                    ? "Belum punya akun? "
                    : "Sudah punya akun? "}
                  <button
                    className="text-[#E8829A] font-semibold hover:underline"
                    onClick={() => {
                      setErrors({});
                      setMode((m) => (m === "login" ? "register" : "login"));
                    }}
                  >
                    {mode === "login" ? "Daftar" : "Masuk"}
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
