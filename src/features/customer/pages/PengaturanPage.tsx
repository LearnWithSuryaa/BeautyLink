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

import { useCustomerData } from '../../../contexts/CustomerDataContext';
import { fmt, pct } from '../../../utils/formatters';
import { Badge, Btn, Inp, Stars, PaymentIcon } from '../../../components/ui/custom';
import { BookingItem, CartItem } from '../../../types/index';
import { MUACard } from '../../../components/custom/index';

import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { useEffect } from 'react';

export function PengaturanPage({onLogout, userPin, setUserPin }: { onLogout:()=>void; userPin:string|null; setUserPin?:(p:string|null)=>void }) {
  const { products: PRODUCTS, categories: CATEGORIES, promos: PROMOS, chatContacts: CHAT_CONTACTS, orders: ORDERS, statusStyle: STATUS_STYLE, statusLbl: STATUS_LBL, custPayments: CUST_PAYMENTS, muas: MUAS, notifsData: NOTIFS_DATA } = useCustomerData();
  const { user } = useAuth();

  const [tab, setTab] = useState<"akun"|"pin"|"pembayaran"|"notif">("akun")
  const [payments, setPayments] = useState<any[]>([])
  const [loadingPayments, setLoadingPayments] = useState(false)
  const [showAddCard, setShowAddCard] = useState(false)
  const [newCard, setNewCard] = useState({brand:"Visa",number:"",expiry:"",cvv:"",name:""})
  const [addingCard, setAddingCard] = useState(false)

  // Fetch payment methods when tab changes to pembayaran
  useEffect(() => {
    if (tab === "pembayaran" && user) {
      setLoadingPayments(true);
      supabase.from('payment_methods').select('*').eq('customer_id', user.id)
        .then(({ data, error }) => {
          if (!error && data) {
            setPayments(data);
          }
          setLoadingPayments(false);
        });
    }
  }, [tab, user]);

  // Akun functional states
  const [showChangePw, setShowChangePw] = useState(false)
  const [oldPw, setOldPw] = useState(""); const [newPw, setNewPw] = useState(""); const [pwDone, setPwDone] = useState(false)
  const [twoFA, setTwoFA] = useState(false)
  const [showSessions, setShowSessions] = useState(false)
  const [profileVisibility, setProfileVisibility] = useState<"public"|"private">("public")
  const [dataPersonal, setDataPersonal] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Notif states
  const [notifSettings, setNotifSettings] = useState({ email:true, push:true, sms:false, order:true, flash:true, voucher:true })
  const toggleNotif = (k: keyof typeof notifSettings) => setNotifSettings(p=>({...p,[k]:!p[k]}))

  // PIN management states
  const [pinStep, setPinStep] = useState<"view"|"create"|"confirm"|"done"|"forgot"|"forgotVerify"|"forgotNew"|"forgotDone">("view")
  const [newPinA, setNewPinA] = useState(["","","","","",""])
  const [newPinB, setNewPinB] = useState(["","","","","",""])
  const [forgotEmail, setPinForgotEmail] = useState("")
  const [forgotCode, setForgotCode] = useState("")
  const [resetPin, setResetPin] = useState(["","","","","",""])
  const [isSubmittingPin, setIsSubmittingPin] = useState(false)

  const handlePinDigit = (arr: string[], setArr: (a:string[])=>void, val:string, idx:number, prefix:string) => {
    if (!/^\d*$/.test(val)) return
    const next = [...arr]; next[idx] = val.slice(-1); setArr(next)
    if (val && idx < 5) (document.getElementById(`${prefix}_${idx+1}`) as HTMLInputElement)?.focus()
  }
  const handlePinBack = (arr: string[], setArr:(a:string[])=>void, val:string, idx:number, prefix:string) => {
    if (!val && idx > 0) { (document.getElementById(`${prefix}_${idx-1}`) as HTMLInputElement)?.focus() }
  }
  const submitNewPin = async () => {
    const a = newPinA.join(""); const b = newPinB.join("")
    if (a.length<6) return
    if (a!==b) { alert("PIN tidak cocok, coba lagi"); setNewPinB(["","","","","",""]); (document.getElementById("pinB_0") as HTMLInputElement)?.focus(); return }
    setIsSubmittingPin(true)
    const { error } = await supabase.rpc('set_payment_pin', { new_pin: a });
    setIsSubmittingPin(false)
    if (error) {
      alert("Gagal menyimpan PIN: " + error.message)
      return
    }
    setUserPin?.(a); setPinStep("done")
  }
  const submitResetPin = async () => {
    const p = resetPin.join("")
    if (p.length<6) return
    setIsSubmittingPin(true)
    const { error } = await supabase.rpc('set_payment_pin', { new_pin: p });
    setIsSubmittingPin(false)
    if (error) {
      alert("Gagal menyimpan PIN baru: " + error.message)
      return
    }
    setUserPin?.(p); setPinStep("forgotDone")
  }

  const addCard = async () => {
    if (!newCard.number||!newCard.expiry||!newCard.name) return
    setAddingCard(true);
    const { data, error } = await supabase.from('payment_methods').insert({
      customer_id: user?.id,
      type: 'card',
      brand: newCard.brand,
      last4: newCard.number.slice(-4),
      expiry: newCard.expiry,
      holder_name: newCard.name
    }).select().single();
    
    if (!error && data) {
      setPayments(prev=>[...prev, data]);
      setNewCard({brand:"Visa",number:"",expiry:"",cvv:"",name:""}); 
      setShowAddCard(false);
    } else {
      alert("Gagal menambahkan kartu: " + error?.message);
    }
    setAddingCard(false);
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">Pengaturan</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-[rgba(232,130,154,0.1)] mb-5 flex-wrap shadow-sm">
        {([["akun","Akun"],["pin","PIN Bayar"],["pembayaran","Pembayaran"],["notif","Notifikasi"]] as const).map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${tab===id?"bg-[#E8829A] text-white shadow-sm":"text-[#9B7B88] hover:text-[#1A1A1A]"}`}>{label}</button>
        ))}
      </div>

      {/* Akun */}
      {tab==="akun" && (
        <div className="space-y-4">
          {/* Akun & Keamanan */}
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-[rgba(232,130,154,0.1)] bg-[#FFF8FC]"><p className="font-semibold text-[#1A1A1A] text-sm">Akun & Keamanan</p></div>
            {/* Ubah Kata Sandi */}
            <div className="border-b border-[rgba(232,130,154,0.06)]">
              <button className="w-full flex items-center justify-between px-5 py-3.5 text-sm text-[#1A1A1A] hover:bg-[#FFF8FC] transition-colors" onClick={()=>setShowChangePw(!showChangePw)}>
                Ubah Kata Sandi <ChevronRight size={15} className={`text-[#9B7B88] transition-transform ${showChangePw?"rotate-90":""}`}/>
              </button>
              {showChangePw && (
                <div className="px-5 pb-4 space-y-3">
                  {pwDone ? (
                    <div className="p-3 bg-green-50 rounded-xl flex items-center gap-2 text-sm text-green-700"><CheckCircle size={14}/> Kata sandi berhasil diubah!</div>
                  ) : (
                    <>
                      <Inp label="Kata Sandi Lama" type="password" placeholder="••••••" value={oldPw} onChange={setOldPw}/>
                      <Inp label="Kata Sandi Baru" type="password" placeholder="Min. 6 karakter" value={newPw} onChange={setNewPw}/>
                      <Btn size="sm" onClick={()=>{ if(oldPw&&newPw.length>=6){ setPwDone(true); setTimeout(()=>{ setPwDone(false); setShowChangePw(false); setOldPw(""); setNewPw("") }, 2000) } }}>Simpan Perubahan</Btn>
                    </>
                  )}
                </div>
              )}
            </div>
            {/* 2FA */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(232,130,154,0.06)]">
              <div><p className="text-sm text-[#1A1A1A]">Verifikasi 2 Langkah (2FA)</p><p className="text-xs text-[#9B7B88] mt-0.5">{twoFA?"Aktif – OTP ke nomor HP":"Nonaktif"}</p></div>
              <button onClick={()=>setTwoFA(!twoFA)} className={`w-12 h-6 rounded-full relative transition-all ${twoFA?"bg-[#E8829A]":"bg-gray-200"}`}>
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${twoFA?"right-0.5":"left-0.5"}`}/>
              </button>
            </div>
            {/* Sesi aktif */}
            <div>
              <button className="w-full flex items-center justify-between px-5 py-3.5 text-sm text-[#1A1A1A] hover:bg-[#FFF8FC] transition-colors" onClick={()=>setShowSessions(!showSessions)}>
                Kelola Sesi Aktif <ChevronRight size={15} className={`text-[#9B7B88] transition-transform ${showSessions?"rotate-90":""}`}/>
              </button>
              {showSessions && (
                <div className="px-5 pb-4 space-y-2">
                  {[{device:"iPhone 14 (Saat ini)",loc:"Jakarta, Indonesia",time:"Aktif sekarang",current:true},{device:"Chrome / Windows",loc:"Jakarta, Indonesia",time:"2 hari lalu",current:false}].map(s=>(
                    <div key={s.device} className={`flex items-center justify-between p-3 rounded-xl border ${s.current?"border-[#E8829A] bg-[#FFF0F5]":"border-[rgba(232,130,154,0.15)]"}`}>
                      <div><p className="text-xs font-semibold text-[#1A1A1A]">{s.device}</p><p className="text-xs text-[#9B7B88]">{s.loc} · {s.time}</p></div>
                      {!s.current && <button className="text-xs text-red-500 font-medium hover:underline">Keluarkan</button>}
                      {s.current && <Badge className="bg-[#E8829A] text-white text-xs">Ini Kamu</Badge>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Privasi */}
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-[rgba(232,130,154,0.1)] bg-[#FFF8FC]"><p className="font-semibold text-[#1A1A1A] text-sm">Privasi</p></div>
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(232,130,154,0.06)]">
              <div><p className="text-sm text-[#1A1A1A]">Visibilitas Profil</p><p className="text-xs text-[#9B7B88]">{profileVisibility==="public"?"Profil terlihat publik":"Profil hanya kamu yang lihat"}</p></div>
              <button onClick={()=>setProfileVisibility(v=>v==="public"?"private":"public")} className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${profileVisibility==="public"?"border-[#E8829A] text-[#E8829A] bg-[#FFF0F5]":"border-gray-300 text-gray-500"}`}>
                {profileVisibility==="public"?"Publik":"Privat"}
              </button>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(232,130,154,0.06)]">
              <div><p className="text-sm text-[#1A1A1A]">Data & Personalisasi</p><p className="text-xs text-[#9B7B88]">Gunakan data untuk rekomendasi personal</p></div>
              <button onClick={()=>setDataPersonal(!dataPersonal)} className={`w-12 h-6 rounded-full relative transition-all ${dataPersonal?"bg-[#E8829A]":"bg-gray-200"}`}>
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${dataPersonal?"right-0.5":"left-0.5"}`}/>
              </button>
            </div>
            <div>
              <button className="w-full flex items-center justify-between px-5 py-3.5 text-sm text-red-500 hover:bg-red-50 transition-colors" onClick={()=>setShowDeleteConfirm(!showDeleteConfirm)}>
                Hapus Akun <ChevronRight size={15}/>
              </button>
              {showDeleteConfirm && (
                <div className="px-5 pb-4">
                  <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                    <p className="text-sm font-semibold text-red-700 mb-1">Hapus Akun Permanent?</p>
                    <p className="text-xs text-red-500 mb-3">Semua data pesanan, riwayat, dan profil akan dihapus permanen dan tidak dapat dipulihkan.</p>
                    <div className="flex gap-2"><Btn variant="danger" size="sm">Ya, Hapus Akun</Btn><Btn variant="ghost" size="sm" onClick={()=>setShowDeleteConfirm(false)}>Batal</Btn></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
            <p className="font-semibold text-red-700 mb-1">Keluar dari Akun</p>
            <p className="text-sm text-red-500 mb-4">Anda akan keluar dari sesi aktif BeautyLink.</p>
            <Btn variant="danger" onClick={onLogout}><LogOut size={15}/> Keluar</Btn>
          </div>
        </div>
      )}

      {/* PIN Pembayaran */}
      {tab==="pin" && (
        <div className="max-w-sm mx-auto">
          {/* View: no PIN set */}
          {pinStep==="view" && !userPin && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6 text-center">
              <div className="w-16 h-16 bg-[#FFF0F5] rounded-2xl flex items-center justify-center mx-auto mb-4"><Lock size={28} className="text-[#E8829A]"/></div>
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-2">Belum Ada PIN Pembayaran</h3>
              <p className="text-sm text-[#9B7B88] mb-5">Buat PIN 6 digit untuk mengamankan setiap transaksi pembayaran Anda.</p>
              <Btn className="w-full justify-center" onClick={()=>{ setNewPinA(["","","","","",""]); setNewPinB(["","","","","",""]); setPinStep("create") }}>
                <Lock size={14}/> Buat PIN Sekarang
              </Btn>
            </div>
          )}
          {/* View: PIN already set */}
          {pinStep==="view" && userPin && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6 text-center">
              <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><CheckCircle size={28} className="text-green-500"/></div>
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-2">PIN Aktif</h3>
              <p className="text-sm text-[#9B7B88] mb-2">PIN Anda sudah aktif dan akan diminta setiap pembayaran.</p>
              <div className="flex justify-center gap-2 mb-5">{[1,2,3,4,5,6].map(i=><div key={i} className="w-3 h-3 bg-[#E8829A] rounded-full"/>)}</div>
              <div className="flex gap-3">
                <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>{ setNewPinA(["","","","","",""]); setNewPinB(["","","","","",""]); setPinStep("create") }}>Ubah PIN</Btn>
                <Btn variant="outline" className="flex-1 justify-center" onClick={()=>setPinStep("forgot")}>Lupa PIN</Btn>
              </div>
            </div>
          )}
          {/* Create PIN - Step 1 */}
          {pinStep==="create" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6">
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-1 text-center">Buat PIN Baru</h3>
              <p className="text-sm text-[#9B7B88] mb-5 text-center">Masukkan 6 digit PIN yang ingin Anda gunakan</p>
              <div className="flex justify-center gap-3 mb-6">
                {newPinA.map((d,i)=>(
                  <input key={i} id={`pinA_${i}`} type="password" inputMode="numeric" maxLength={1} value={d}
                    onChange={e=>handlePinDigit(newPinA,setNewPinA,e.target.value,i,"pinA")}
                    onKeyDown={e=>e.key==="Backspace"&&handlePinBack(newPinA,setNewPinA,d,i,"pinA")}
                    className={`w-11 h-11 rounded-xl border-2 text-center text-lg font-bold text-[#1A1A1A] focus:outline-none transition-all ${d?"border-[#E8829A] bg-[#FFF0F5]":"border-gray-200 bg-[#FFF5F8]"}`}/>
                ))}
              </div>
              <div className="flex gap-3">
                <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setPinStep("view")}>Batal</Btn>
                <Btn className="flex-1 justify-center" disabled={newPinA.join("").length<6} onClick={()=>{ setNewPinB(["","","","","",""]); setPinStep("confirm") }}>Lanjut</Btn>
              </div>
            </div>
          )}
          {/* Create PIN - Step 2 (confirm) */}
          {pinStep==="confirm" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6">
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-1 text-center">Konfirmasi PIN</h3>
              <p className="text-sm text-[#9B7B88] mb-5 text-center">Masukkan ulang PIN yang sama untuk konfirmasi</p>
              <div className="flex justify-center gap-3 mb-6">
                {newPinB.map((d,i)=>(
                  <input key={i} id={`pinB_${i}`} type="password" inputMode="numeric" maxLength={1} value={d}
                    onChange={e=>handlePinDigit(newPinB,setNewPinB,e.target.value,i,"pinB")}
                    onKeyDown={e=>e.key==="Backspace"&&handlePinBack(newPinB,setNewPinB,d,i,"pinB")}
                    className={`w-11 h-11 rounded-xl border-2 text-center text-lg font-bold text-[#1A1A1A] focus:outline-none transition-all ${d?"border-[#E8829A] bg-[#FFF0F5]":"border-gray-200 bg-[#FFF5F8]"}`}/>
                ))}
              </div>
              <div className="flex gap-3">
                <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setPinStep("create")}>Kembali</Btn>
                <Btn className="flex-1 justify-center" disabled={newPinB.join("").length<6 || isSubmittingPin} onClick={submitNewPin}>
                  <CheckCircle size={14}/> {isSubmittingPin ? "Menyimpan..." : "Simpan PIN"}
                </Btn>
              </div>
            </div>
          )}
          {/* Success */}
          {pinStep==="done" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6 text-center">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-500"/></div>
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-2">PIN Berhasil Dibuat!</h3>
              <p className="text-sm text-[#9B7B88] mb-5">PIN Anda akan digunakan untuk verifikasi setiap pembayaran.</p>
              <Btn className="w-full justify-center" onClick={()=>setPinStep("view")}>Selesai</Btn>
            </div>
          )}
          {/* Forgot PIN */}
          {pinStep==="forgot" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6">
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-1 text-center">Lupa PIN?</h3>
              <p className="text-sm text-[#9B7B88] mb-5 text-center">Masukkan email terdaftar. Kode verifikasi akan dikirim.</p>
              <Inp label="Email Terdaftar" type="email" placeholder="email@contoh.com" value={forgotEmail} onChange={setPinForgotEmail} icon={<Mail size={14}/>}/>
              <div className="flex gap-3 mt-4">
                <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setPinStep("view")}>Batal</Btn>
                <Btn className="flex-1 justify-center" disabled={!forgotEmail.trim()} onClick={()=>{ setForgotCode(""); setPinStep("forgotVerify") }}>
                  <Send size={13}/> Kirim Kode
                </Btn>
              </div>
            </div>
          )}
          {/* Forgot PIN - verify OTP */}
          {pinStep==="forgotVerify" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6">
              <div className="p-3 bg-green-50 rounded-xl border border-green-200 mb-4 text-sm text-green-700 flex items-center gap-2">
                <CheckCircle size={14}/> Kode OTP dikirim ke <strong>{forgotEmail}</strong>
              </div>
              <h3 className="font-bold text-[#1A1A1A] mb-3 text-center">Masukkan Kode OTP</h3>
              <Inp label="Kode Verifikasi (6 digit)" placeholder="123456" value={forgotCode} onChange={setForgotCode} icon={<Lock size={14}/>}/>
              <p className="text-xs text-[#9B7B88] mt-2 text-center">Demo: gunakan kode <strong>888888</strong></p>
              <div className="flex gap-3 mt-4">
                <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setPinStep("forgot")}>Kembali</Btn>
                <Btn className="flex-1 justify-center" disabled={forgotCode.length<6}
                  onClick={()=>{ if(forgotCode==="888888"){ setResetPin(["","","","","",""]); setPinStep("forgotNew") } else alert("Kode salah") }}>
                  Verifikasi
                </Btn>
              </div>
            </div>
          )}
          {/* Forgot PIN - set new PIN */}
          {pinStep==="forgotNew" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6">
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A] mb-1 text-center">Buat PIN Baru</h3>
              <p className="text-sm text-[#9B7B88] mb-5 text-center">Masukkan PIN baru Anda</p>
              <div className="flex justify-center gap-3 mb-6">
                {resetPin.map((d,i)=>(
                  <input key={i} id={`pinR_${i}`} type="password" inputMode="numeric" maxLength={1} value={d}
                    onChange={e=>handlePinDigit(resetPin,setResetPin,e.target.value,i,"pinR")}
                    onKeyDown={e=>e.key==="Backspace"&&handlePinBack(resetPin,setResetPin,d,i,"pinR")}
                    className={`w-11 h-11 rounded-xl border-2 text-center text-lg font-bold text-[#1A1A1A] focus:outline-none transition-all ${d?"border-[#E8829A] bg-[#FFF0F5]":"border-gray-200 bg-[#FFF5F8]"}`}/>
                ))}
              </div>
              <Btn className="w-full justify-center" disabled={resetPin.join("").length<6 || isSubmittingPin} onClick={submitResetPin}>
                <CheckCircle size={14}/> {isSubmittingPin ? "Menyimpan..." : "Simpan PIN Baru"}
              </Btn>
            </div>
          )}
          {pinStep==="forgotDone" && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-6 text-center">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-500"/></div>
              <h3 className="font-['Playfair_Display',serif] text-lg font-bold mb-2">PIN Berhasil Direset!</h3>
              <p className="text-sm text-[#9B7B88] mb-4">PIN baru Anda sudah aktif.</p>
              <Btn className="w-full justify-center" onClick={()=>setPinStep("view")}>Selesai</Btn>
            </div>
          )}
        </div>
      )}

      {/* Pembayaran */}
      {tab==="pembayaran" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[rgba(232,130,154,0.1)] bg-[#FFF8FC] flex items-center justify-between">
              <p className="font-semibold text-[#1A1A1A]">Metode Pembayaran Tersimpan</p>
              <Badge className="bg-[#FFF0F5] text-[#E8829A]">{payments.length} tersimpan</Badge>
            </div>
            <div className="divide-y divide-[rgba(232,130,154,0.06)]">
              {payments.map(p=>(
                <div key={p.id} className="flex items-center gap-4 px-5 py-4">
                  <div className={`w-12 h-8 rounded-lg flex items-center justify-center text-base ${p.type==="card"?"bg-gradient-to-r from-[#E8829A] to-[#c45a78]":"bg-[#FFF0F5]"}`}>
                    {p.type==="card"?"💳":p.brand==="GoPay"?"💚":"💜"}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-[#1A1A1A] text-sm">{p.type==="card"?`${p.brand} ••••${p.last4}`:p.brand}</p>
                    <p className="text-xs text-[#9B7B88]">{p.type==="card"?`Berlaku ${p.expiry} · ${p.name}`:(p as any).phone||""}</p>
                  </div>
                  {p.primary && <Badge className="bg-[#E8829A] text-white shrink-0">Utama</Badge>}
                  {!p.primary && <button className="text-xs text-[#9B7B88] hover:text-[#E8829A] shrink-0">Jadikan Utama</button>}
                  <button className="text-[#9B7B88] hover:text-red-500 transition-colors shrink-0 ml-1" onClick={()=>setPayments(prev=>prev.filter(x=>x.id!==p.id))}><X size={14}/></button>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-[rgba(232,130,154,0.08)]">
              <button onClick={()=>setShowAddCard(!showAddCard)} className="flex items-center gap-2 text-sm text-[#E8829A] font-semibold hover:underline">
                <Plus size={15}/> Tambah Kartu / Dompet Digital
              </button>
            </div>
          </div>

          {/* Add card form */}
          {showAddCard && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-5">
              <p className="font-semibold text-[#1A1A1A] mb-4">Tambah Metode Pembayaran Baru</p>
              {/* Card type */}
              <div className="flex gap-2 mb-4">
                {["Visa","Mastercard","GoPay","OVO","DANA"].map(b=>(
                  <button key={b} onClick={()=>setNewCard(n=>({...n,brand:b}))} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${newCard.brand===b?"border-[#E8829A] bg-[#FFF0F5] text-[#E8829A]":"border-[rgba(232,130,154,0.2)] text-[#9B7B88]"}`}>{b}</button>
                ))}
              </div>
              {["Visa","Mastercard"].includes(newCard.brand) ? (
                <div className="space-y-3">
                  <Inp label="Nomor Kartu" placeholder="1234 5678 9012 3456" value={newCard.number} onChange={v=>setNewCard(n=>({...n,number:v}))} icon={<CreditCard size={14}/>}/>
                  <div className="grid grid-cols-2 gap-3">
                    <Inp label="Tanggal Kedaluwarsa" placeholder="MM/YY" value={newCard.expiry} onChange={v=>setNewCard(n=>({...n,expiry:v}))}/>
                    <Inp label="CVV" placeholder="123" value={newCard.cvv} onChange={v=>setNewCard(n=>({...n,cvv:v}))} type="password"/>
                  </div>
                  <Inp label="Nama Pemilik Kartu" placeholder="Sesuai di kartu" value={newCard.name} onChange={v=>setNewCard(n=>({...n,name:v}))}/>
                </div>
              ) : (
                <Inp label="Nomor HP Terdaftar" placeholder="+62 812 xxxx xxxx" value={newCard.number} onChange={v=>setNewCard(n=>({...n,number:v}))} icon={<Phone size={14}/>}/>
              )}
              <div className="mt-4 p-3 bg-[#FFF0F5] rounded-xl text-xs text-[#9B7B88] flex items-start gap-2">
                <Shield size={11} className="text-[#E8829A] shrink-0 mt-0.5"/>
                Data kartu dienkripsi dengan standar PCI-DSS dan tidak disimpan di server kami.
              </div>
              <div className="flex gap-3 mt-4">
                <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setShowAddCard(false)}>Batal</Btn>
                <Btn className="w-full justify-center" disabled={addingCard} onClick={addCard}>{addingCard ? "Menyimpan..." : "Simpan Kartu"}</Btn>
              </div>
            </div>
          )}

          {/* Komisi platform info */}
          <div className="bg-[#1A1A1A] rounded-2xl p-5 text-white">
            <p className="font-semibold mb-3 flex items-center gap-2"><DollarSign size={15} className="text-[#F4ABBE]"/> Perhitungan Komisi Platform</p>
            <div className="space-y-2 text-sm">
              {[
                ["Harga Layanan Seller", "100%"],
                ["Komisi Platform", "10% dipotong otomatis"],
                ["Payout ke Seller", "90% dari harga layanan"],
                ["Yang Dibayar Customer", "Harga + 10% biaya platform"],
              ].map(([k,v])=>(
                <div key={k} className="flex justify-between">
                  <span className="text-white/70">{k}</span>
                  <span className="font-semibold text-[#F4ABBE]">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 text-xs text-white/50">
              Contoh: Layanan Rp 1.000.000 → Customer bayar Rp 1.100.000 → Seller terima Rp 900.000 → Platform Rp 100.000 (10%)
            </div>
          </div>
        </div>
      )}

      {/* Notifikasi */}
      {tab==="notif" && (
        <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-[rgba(232,130,154,0.1)] bg-[#FFF8FC]"><p className="font-semibold text-[#1A1A1A] text-sm">Preferensi Notifikasi</p></div>
          {([
            ["email","Email Promosi","Terima email promo dan penawaran"],
            ["push","Push Notifikasi","Notifikasi langsung di perangkat"],
            ["sms","SMS Notifikasi","Kirim OTP dan update via SMS"],
            ["order","Update Pesanan","Status konfirmasi & penyelesaian"],
            ["flash","Promo Flash Sale","Alert saat flash sale dimulai"],
            ["voucher","Voucher Baru","Info voucher eksklusif untukmu"],
          ] as [keyof typeof notifSettings, string, string][]).map(([key,label,desc])=>(
            <div key={key} className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(232,130,154,0.06)] last:border-0">
              <div><p className="text-sm text-[#1A1A1A]">{label}</p><p className="text-xs text-[#9B7B88] mt-0.5">{desc}</p></div>
              <button onClick={()=>toggleNotif(key)} className={`w-12 h-6 rounded-full relative transition-all ${notifSettings[key]?"bg-[#E8829A]":"bg-gray-200"}`}>
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-all ${notifSettings[key]?"right-0.5":"left-0.5"}`}/>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
