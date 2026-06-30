import { useState } from "react";
import { Routes, Route, Navigate, useParams, useNavigate } from "react-router-dom";
import { CustomerLayout } from '../components/layout/index';
import { CustomerDataProvider, useCustomerData } from '../contexts/CustomerDataContext';
import { MUAListPage } from '../features/customer/pages/MUAListPage';
import { MUAProfilePage } from '../features/customer/components/MUAProfilePage';
import { RiwayatPage } from '../features/customer/pages/RiwayatPage';
import { PaymentPage } from '../features/customer/pages/PaymentPage';
import { ChatPage } from '../features/customer/pages/ChatPage';
import { NotifikasiPage } from '../features/customer/pages/NotifikasiPage';
import { ProfilPage } from '../features/customer/pages/ProfilPage';
import { PengaturanPage } from '../features/customer/pages/PengaturanPage';
import { BookingItem, CartItem } from '../types/index';

function CustomerAppInner({ user, onLogout }: { user:any; onLogout:()=>void }) {
  const { muas: MUAS, orders: ORDERS } = useCustomerData();
  const { section = "dashboard" } = useParams();
  const navigate = useNavigate();
  const setSection = (s: string) => navigate(`/customer/${s}`);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([])
  const [userPin, setUserPin] = useState<string|null>(null)

  // MUA profile navigation
  const [profileMUA, setProfileMUA] = useState<typeof MUAS[0]|null>(null)
  const [profileFrom, setProfileFrom] = useState<string>("dashboard")

  // Booking item from MUA service selection
  const [activeBooking, setActiveBooking] = useState<BookingItem|null>(null)

  const openMUAProfile = (mua: typeof MUAS[0], from: string) => {
    setProfileMUA(mua)
    setProfileFrom(from)
  }

  const handleBook = (item: BookingItem) => {
    setActiveBooking(item)
    setProfileMUA(null)
    setSection("payment")
  }

  const handlePaySuccess = (items: CartItem[]) => {
    setCheckoutItems(items)
    setActiveBooking(null)
    setSection("riwayat")
  }

  const handleSectionChange = (s: string) => {
    setProfileMUA(null)
    setSection(s)
  }

  // MUA profile overlay (over dashboard or belanja)
  if (profileMUA && (section==="dashboard"||section==="belanja")) {
    return (
      <CustomerLayout user={user} section={section} setSection={handleSectionChange}>
        <MUAProfilePage
          mua={profileMUA}
          onBack={()=>setProfileMUA(null)}
          onBook={handleBook}
        />
      </CustomerLayout>
    )
  }

  return (
    <CustomerLayout user={user} section={section} setSection={handleSectionChange}>
      {section==="dashboard" && (
        <MUAListPage user={user} setSection={handleSectionChange} onViewMUA={m=>openMUAProfile(m,"dashboard")}
          title="Make Up Artist Unggulan" subtitle="MUA profesional terverifikasi, klik profil untuk lihat layanan" showWelcome/>
      )}
      {section==="belanja" && (
        <MUAListPage setSection={handleSectionChange} onViewMUA={m=>openMUAProfile(m,"belanja")}
          title="Temukan MUA" subtitle="Pilih MUA, lihat portofolio, dan pesan layanan yang Anda inginkan"/>
      )}
      {section==="riwayat" && <RiwayatPage setSection={handleSectionChange}/>}
      {section==="payment" && (
        <PaymentPage items={checkoutItems} onBack={()=>{setActiveBooking(null);setSection(profileFrom)}} onSuccess={handlePaySuccess} bookingItem={activeBooking}/>
      )}
      {section==="chat" && <ChatPage/>}
      {section==="notifikasi" && <NotifikasiPage setSection={handleSectionChange}/>}
      {section==="profil" && <ProfilPage checkoutItems={checkoutItems} orders={ORDERS}/>}
      {section==="pengaturan" && <PengaturanPage onLogout={onLogout} userPin={userPin} setUserPin={setUserPin}/>}
    </CustomerLayout>
  )
}

export function CustomerApp(props: { user:any; onLogout:()=>void }) {
  return (
    <CustomerDataProvider>
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path=":section" element={<CustomerAppInner {...props} />} />
      </Routes>
    </CustomerDataProvider>
  )
}