import { useState, useEffect } from "react"
import {
  Check, ArrowLeft, MapPin,
  User, CheckCircle, Lock,
  ChevronRight, Phone,
  Clock3,
} from "lucide-react"

import { useCustomerData } from '../../../contexts/CustomerDataContext';
import { fmt } from '../../../utils/formatters';
import { Btn, Inp, PaymentIcon } from '../../../components/ui/custom';
import { BookingItem, CartItem } from '../../../types/index';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';

export function PaymentPage({items, onBack, onSuccess, bookingItem }: { items: CartItem[]; onBack: ()=>void; onSuccess: (items: CartItem[])=>void; bookingItem?: BookingItem|null }) {
  const { custPayments: CUST_PAYMENTS } = useCustomerData();
  const { user, profile } = useAuth();
  
  // 4 steps: 1=Info Pembelian  2=Ringkasan+Metode  3=PIN  4=Sukses
  const [step, setStep] = useState<1|2|3|4>(1)

  // Step 1 state
  const [buyerName, setBuyerName] = useState(profile?.full_name || user?.email?.split('@')[0] || "Customer")
  const [buyerPhone, setBuyerPhone] = useState(profile?.phone || "+62")
  const [buyerAddr, setBuyerAddr] = useState(profile?.location || "")
  const [svcDate, setSvcDate] = useState("")
  const [svcTime, setSvcTime] = useState("")
  const [notes, setNotes] = useState("")
  const [infoErrors, setInfoErrors] = useState<Record<string,string>>({})

  // Step 2 state
  const [method, setMethod] = useState("saved_1")
  const [voucher, setVoucher] = useState("")
  const [voucherApplied, setVoucherApplied] = useState(false)
  const [voucherDiscPct, setVoucherDiscPct] = useState(0)
  const [voucherError, setVoucherError] = useState("")
  const [voucherLoading, setVoucherLoading] = useState(false)
  const [savedPayments] = useState(CUST_PAYMENTS)

  // Step 3 PIN state
  const [pin, setPin] = useState(["","","","","",""])
  const [pinError, setPinError] = useState("")
  const [pinVerifying, setPinVerifying] = useState(false)
  const [hasPin, setHasPin] = useState<boolean | null>(null)

  // Dynamic commission rate from platform_settings
  const [commissionRate, setCommissionRate] = useState(10)

  // Real order ID from DB after successful insert
  const [realOrderId, setRealOrderId] = useState("")

  // Fetch commission rate & check PIN on mount
  useEffect(() => {
    const init = async () => {
      // Fetch commission rate
      const { data: settings } = await supabase
        .from('platform_settings')
        .select('value')
        .eq('key', 'commission_rate')
        .single();
      if (settings?.value) setCommissionRate(Number(settings.value));

      // Check if user has PIN set
      const { data: pinCheck } = await supabase.rpc('has_payment_pin');
      setHasPin(pinCheck === true);
    };
    init();
  }, []);

  // If booking from MUA service, use that; otherwise fall back to items
  const subtotal = bookingItem ? bookingItem.price : items.reduce((s,p)=>s+p.price, 0)
  const platformFee = Math.round(subtotal * (commissionRate / 100))
  const voucherDisc = voucherApplied ? Math.round(subtotal * (voucherDiscPct / 100)) : 0
  const total = subtotal + platformFee - voucherDisc

  const METHODS = [
    ...savedPayments.map(p=>({ id:`saved_${p.id}`, label:p.type==="card"?`${p.brand} ••••${p.last4}`:p.brand, icon:p.type==="card"?"💳":p.brand==="GoPay"?"💚":"💜", detail:p.type==="card"?`Kartu ${p.brand} · Berlaku ${p.expiry}`:(p as any).phone||"", saved:true })),
    { id:"bca_va", label:"Virtual Account BCA", icon:"🏦", detail:"BCA Virtual Account", saved:false },
    { id:"qris", label:"QRIS", icon:"📱", detail:"Scan QR dari aplikasi manapun", saved:false },
  ]
  const selMethod = METHODS.find(m=>m.id===method)

  const STEPS = ["Info Pembelian","Metode Bayar","Verifikasi PIN","Selesai"]

  const StepBar = () => (
    <div className="flex items-center mb-6">
      {STEPS.map((s,i)=>(
        <div key={s} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${step>i+1?"bg-[#E8829A] border-[#E8829A] text-white":step===i+1?"border-[#E8829A] text-[#E8829A] bg-white":"border-gray-200 text-gray-400 bg-white"}`}>
              {step>i+1?<Check size={13}/>:i+1}
            </div>
            <span className={`text-[10px] font-medium mt-1 hidden sm:block text-center leading-tight ${step===i+1?"text-[#E8829A]":step>i+1?"text-[#1A1A1A]":"text-gray-400"}`}>{s}</span>
          </div>
          {i<STEPS.length-1 && <div className={`flex-1 h-0.5 mx-1.5 mb-4 transition-all ${step>i+1?"bg-[#E8829A]":"bg-gray-200"}`}/>}
        </div>
      ))}
    </div>
  )

  const validateInfo = () => {
    const e: Record<string,string> = {}
    if (!buyerName.trim()) e.name = "Nama wajib diisi"
    if (!buyerPhone.trim()) e.phone = "Nomor HP wajib diisi"
    if (!svcDate) e.date = "Tanggal layanan wajib dipilih"
    if (!svcTime) e.time = "Waktu layanan wajib dipilih"
    setInfoErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePinInput = (val: string, idx: number) => {
    if (!/^\d*$/.test(val)) return
    const next = [...pin]; next[idx] = val.slice(-1); setPin(next)
    if (val && idx < 5) (document.getElementById(`pin_${idx+1}`) as HTMLInputElement)?.focus()
  }

  // Validate voucher via server-side RPC
  const validateVoucher = async () => {
    if (!voucher.trim()) return;
    setVoucherLoading(true);
    setVoucherError("");
    try {
      const { data, error } = await supabase.rpc('validate_voucher', { code: voucher.trim() });
      if (error) { setVoucherError("Gagal memvalidasi voucher"); return; }
      if (data?.valid) {
        setVoucherApplied(true);
        setVoucherDiscPct(parseInt(data.discount_pct) || 15);
      } else {
        setVoucherError(data?.error || "Voucher tidak valid");
      }
    } catch {
      setVoucherError("Gagal memvalidasi voucher");
    } finally {
      setVoucherLoading(false);
    }
  };

  const verifyPin = async () => {
    const entered = pin.join("")
    if (entered.length < 6) { setPinError("Masukkan 6 digit PIN"); return }
    setPinVerifying(true)
    setPinError("")

    // Server-side PIN verification
    try {
      const { data: pinValid, error: pinErr } = await supabase.rpc('verify_payment_pin', { pin_input: entered });

      if (pinErr || !pinValid) {
        setPinError(pinErr ? "Gagal verifikasi PIN" : "PIN salah. Coba lagi.");
        setPin(["","","","","",""]);
        (document.getElementById("pin_0") as HTMLInputElement)?.focus();
        setPinVerifying(false);
        return;
      }

      // PIN verified — create order
      if (bookingItem) {
        const { data: orderData, error } = await supabase.from('orders').insert({
          customer_id: user!.id,
          seller_id: bookingItem.muaId,
          service_id: bookingItem.svcId,
          booking_date: svcDate,
          booking_time: svcTime,
          gross_amount: subtotal + platformFee,
          net_amount: subtotal,
          commission_amount: platformFee,
          status: 'pending',
          payment_method: method,
          notes: notes || null
        }).select('id').single();

        if (error) {
          setPinError("Gagal memproses pesanan: " + error.message)
          setPinVerifying(false)
          return
        }

        // Store real order ID
        if (orderData) {
          setRealOrderId(orderData.id.split('-')[0].toUpperCase());
        }
      }
      setStep(4)
    } catch {
      setPinError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setPinVerifying(false);
    }
  }

  // Step 4 – Success
  if (step===4) {
    const orderId = realOrderId ? `BL-${realOrderId}` : 'BL-NEW'
    return (
      <div className="max-w-md mx-auto text-center py-8">
        <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg shadow-green-200">
          <CheckCircle size={36} className="text-white"/>
        </div>
        <h2 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-2">Pembayaran Berhasil!</h2>
        <p className="text-[#9B7B88] mb-1 text-sm">Pesananmu sudah dikonfirmasi.</p>
        <p className="text-xs text-[#9B7B88] mb-5">ID Pesanan: <span className="font-bold text-[#1A1A1A]">{orderId}</span></p>
        <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5 text-left space-y-2.5 text-sm">
          <p className="font-semibold text-[#1A1A1A] mb-2">Ringkasan Pesanan</p>
          {[["Layanan",items.map(i=>i.name).join(", ")],["Pemesan",buyerName],["HP",buyerPhone],["Tanggal",`${svcDate} · ${svcTime}`],["Metode",selMethod?.label||""],["Subtotal",fmt(subtotal)],[`Biaya Platform (${commissionRate}%)`,fmt(platformFee)],voucherApplied?["Diskon Voucher",`-${fmt(voucherDisc)}`]:null,["Total Dibayar",fmt(total)]].filter(Boolean).map(([k,v]:any,i,a)=>(
            <div key={k} className={`flex justify-between ${i===a.length-1?"font-bold text-[#E8829A] border-t border-[rgba(232,130,154,0.15)] pt-2 mt-1":"text-[#9B7B88]"}`}>
              <span className={i===a.length-1?"text-[#1A1A1A] font-bold":""}>{k}</span><span className="text-right max-w-[55%] truncate">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <Btn variant="secondary" className="flex-1 justify-center" onClick={onBack}>Kembali Beranda</Btn>
          <Btn className="flex-1 justify-center" onClick={()=>onSuccess(items)}>Lihat Pesanan</Btn>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-[#9B7B88] hover:text-[#E8829A] font-medium mb-5 transition-colors">
        <ArrowLeft size={15}/> Kembali
      </button>
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">Pesan Sekarang</h1>
      <StepBar/>

      {/* Layanan yang dipilih */}
      {items.map(p=>(
        <div key={p.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-[rgba(232,130,154,0.1)] mb-4 shadow-sm">
          <img src={p.img} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0"/>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[#1A1A1A] text-sm truncate">{p.name}</p>
            <p className="text-xs text-[#9B7B88]">{p.seller}</p>
          </div>
          <p className="font-bold text-[#E8829A] shrink-0">{fmt(p.price)}</p>
        </div>
      ))}

      {/* ── Step 1: Info Pembelian ── */}
      {step===1 && (
        <div className="space-y-4">
          {/* Booking summary card */}
          {bookingItem && (
            <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.15)] shadow-sm p-4">
              <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-wide mb-3">Layanan yang Dipesan</p>
              <div className="flex items-center gap-3">
                <img src={bookingItem.muaAvatar} alt={bookingItem.muaName} className="w-12 h-12 rounded-xl object-cover shrink-0"/>
                <div className="flex-1">
                  <p className="font-bold text-[#1A1A1A]">{bookingItem.svcName}</p>
                  <p className="text-sm text-[#9B7B88]">{bookingItem.muaName} · {bookingItem.muaLoc}</p>
                  {bookingItem.desc && <p className="text-xs text-[#9B7B88] mt-0.5">{bookingItem.desc}</p>}
                  <p className="text-xs text-[#9B7B88] flex items-center gap-1 mt-0.5"><Clock3 size={10}/> {bookingItem.duration}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-[#E8829A] text-lg">{fmt(bookingItem.price)}</p>
                </div>
              </div>
            </div>
          )}
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] p-5">
            <p className="font-semibold text-[#1A1A1A] mb-1">Informasi Pembelian</p>
            <p className="text-xs text-[#9B7B88] mb-4">Wajib diisi sebelum melanjutkan ke pembayaran</p>
            <div className="space-y-3">
              <Inp label="Nama Lengkap Pemesan *" placeholder="Nama lengkap" value={buyerName} onChange={setBuyerName} icon={<User size={14}/>} err={infoErrors.name}/>
              <Inp label="Nomor WhatsApp / HP *" placeholder="+62 812 xxxx xxxx" value={buyerPhone} onChange={setBuyerPhone} icon={<Phone size={14}/>} err={infoErrors.phone}/>
              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">Tanggal Layanan *</label>
                <input type="date" value={svcDate} onChange={e=>setSvcDate(e.target.value)} className={`w-full bg-[#FFF5F8] border rounded-xl px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#E8829A] ${infoErrors.date?"border-red-400":"border-[rgba(232,130,154,0.2)]"}`}/>
                {infoErrors.date && <p className="text-xs text-red-500 mt-1">{infoErrors.date}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">Waktu Layanan *</label>
                <div className="grid grid-cols-4 gap-2">
                  {["08:00","10:00","13:00","15:00","17:00","18:00","19:00","20:00"].map(t=>(
                    <button key={t} onClick={()=>setSvcTime(t)} className={`py-2 rounded-xl border text-sm font-medium transition-all ${svcTime===t?"border-[#E8829A] bg-[#E8829A] text-white":"border-[rgba(232,130,154,0.2)] text-[#9B7B88] hover:border-[#E8829A]"}`}>{t}</button>
                  ))}
                </div>
                {infoErrors.time && <p className="text-xs text-red-500 mt-1">{infoErrors.time}</p>}
              </div>
              <Inp label="Lokasi / Alamat Layanan (Opsional)" placeholder="Alamat lengkap jika layanan di tempat Anda" value={buyerAddr} onChange={setBuyerAddr} icon={<MapPin size={14}/>}/>
              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">Catatan Khusus (Opsional)</label>
                <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} placeholder="Contoh: tema makeup natural, alergi kosmetik tertentu, dll." className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] resize-none focus:outline-none focus:ring-2 focus:ring-[#E8829A]"/>
              </div>
            </div>
          </div>
          <Btn className="w-full justify-center" size="lg" onClick={()=>{ if(validateInfo()) setStep(2) }}>
            Lanjut ke Metode Bayar <ChevronRight size={16}/>
          </Btn>
        </div>
      )}

      {/* ── Step 2: Metode Pembayaran ── */}
      {step===2 && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] p-5">
            <p className="font-semibold text-[#1A1A1A] mb-1">Pilih Metode Pembayaran</p>
            <p className="text-xs text-[#9B7B88] mb-4">Tersimpan dari Pengaturan → Pembayaran</p>
            {METHODS.filter(m=>(m as any).saved).length>0 && (
              <>
                <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-2">Tersimpan</p>
                <div className="space-y-2 mb-3">
                  {METHODS.filter(m=>(m as any).saved).map(m=>(
                    <label key={m.id} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${method===m.id?"border-[#E8829A] bg-[#FFF0F5]":"border-[rgba(232,130,154,0.15)] hover:border-[#E8829A]"}`}>
                      <input type="radio" name="method" checked={method===m.id} onChange={()=>setMethod(m.id)} className="accent-[#E8829A]"/>
                      <PaymentIcon method={m.label}/>
                      <div className="flex-1"><p className="text-sm font-semibold text-[#1A1A1A]">{m.label}</p><p className="text-xs text-[#9B7B88]">{m.detail}</p></div>
                      {method===m.id && <CheckCircle size={15} className="text-[#E8829A] shrink-0"/>}
                    </label>
                  ))}
                </div>
              </>
            )}
            <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-2">Transfer & Lainnya</p>
            <div className="space-y-2">
              {METHODS.filter(m=>!(m as any).saved).map(m=>(
                <label key={m.id} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${method===m.id?"border-[#E8829A] bg-[#FFF0F5]":"border-[rgba(232,130,154,0.15)] hover:border-[#E8829A]"}`}>
                  <input type="radio" name="method" checked={method===m.id} onChange={()=>setMethod(m.id)} className="accent-[#E8829A]"/>
                  <PaymentIcon method={m.label}/>
                  <div className="flex-1"><p className="text-sm font-semibold text-[#1A1A1A]">{m.label}</p><p className="text-xs text-[#9B7B88]">{m.detail}</p></div>
                  {method===m.id && <CheckCircle size={15} className="text-[#E8829A] shrink-0"/>}
                </label>
              ))}
            </div>
          </div>

          {/* Voucher */}
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-4">
            <p className="font-semibold text-[#1A1A1A] text-sm mb-3">Kode Voucher</p>
            {voucherApplied ? (
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-200">
                <CheckCircle size={14} className="text-green-500 shrink-0"/><p className="text-sm text-green-700 flex-1">Voucher <strong>{voucher}</strong> — Hemat {fmt(voucherDisc)}</p>
                <button onClick={()=>{setVoucherApplied(false);setVoucher("");setVoucherDiscPct(0)}} className="text-xs text-red-500 shrink-0">Hapus</button>
              </div>
            ) : (
              <div className="space-y-2">
              <div className="flex gap-2">
                <input value={voucher} onChange={e=>setVoucher(e.target.value.toUpperCase())} placeholder="Masukkan kode voucher" className="flex-1 bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]"/>
                <Btn size="sm" variant="outline" onClick={validateVoucher} disabled={voucherLoading}>{voucherLoading ? '...' : 'Pakai'}</Btn>
              </div>
              {voucherError && <p className="text-xs text-red-500">{voucherError}</p>}
              </div>
            )}
          </div>

          {/* Price breakdown */}
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#9B7B88]"><span>Subtotal</span><span className="text-[#1A1A1A] font-medium">{fmt(subtotal)}</span></div>
            <div className="flex justify-between text-[#9B7B88]"><span>Biaya Platform ({commissionRate}%)</span><span className="text-[#1A1A1A] font-medium">{fmt(platformFee)}</span></div>
            {voucherApplied && <div className="flex justify-between text-green-600"><span>Diskon Voucher</span><span>-{fmt(voucherDisc)}</span></div>}
            <div className="flex justify-between font-bold text-base border-t border-[rgba(232,130,154,0.15)] pt-2 mt-1"><span className="text-[#1A1A1A]">Total Bayar</span><span className="text-[#E8829A] text-lg">{fmt(total)}</span></div>
          </div>

          <div className="flex gap-3">
            <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setStep(1)}>Kembali</Btn>
            <Btn className="flex-1 justify-center" size="lg" onClick={()=>setStep(3)}><Lock size={15}/> Lanjut & Masukkan PIN</Btn>
          </div>
        </div>
      )}

      {/* ── Step 3: Verifikasi PIN ── */}
      {step===3 && (
        <div className="max-w-sm mx-auto text-center">
          <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] p-7">
            <div className="w-14 h-14 bg-gradient-to-br from-[#E8829A] to-[#c45a78] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock size={24} className="text-white"/>
            </div>
            <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A] mb-1">Verifikasi PIN</h3>
            <p className="text-sm text-[#9B7B88] mb-2">Masukkan 6 digit PIN BeautyLinkmu</p>
            <p className="text-xs text-[#9B7B88] mb-5 p-2 bg-[#FFF0F5] rounded-lg">Total pembayaran: <span className="font-bold text-[#E8829A]">{fmt(total)}</span></p>
            {/* PIN input */}
            <div className="flex justify-center gap-3 mb-4">
              {pin.map((d,i)=>(
                <input key={i} id={`pin_${i}`} type="password" inputMode="numeric" maxLength={1} value={d} onChange={e=>handlePinInput(e.target.value,i)}
                  onKeyDown={e=>{ if(e.key==="Backspace"&&!d&&i>0) (document.getElementById(`pin_${i-1}`) as HTMLInputElement)?.focus() }}
                  className={`w-11 h-11 rounded-xl border-2 text-center text-lg font-bold text-[#1A1A1A] focus:outline-none transition-all ${d?"border-[#E8829A] bg-[#FFF0F5]":"border-gray-200 bg-[#FFF5F8]"} ${pinError?"border-red-400":""}`}/>
              ))}
            </div>
            {pinError && <p className="text-xs text-red-500 mb-3">{pinError}</p>}
            {hasPin === false && <p className="text-xs text-red-500 mb-3 p-2 bg-red-50 rounded-lg">⚠️ PIN belum dibuat. Silakan buat PIN di Pengaturan → PIN Bayar.</p>}
            {hasPin === true && <p className="text-xs text-[#9B7B88] mb-5">Gunakan PIN yang telah Anda buat di Pengaturan.</p>}
            {hasPin === null && <p className="text-xs text-[#9B7B88] mb-5">Memeriksa status PIN...</p>}
            <Btn className="w-full justify-center" size="lg" onClick={verifyPin} disabled={pinVerifying||pin.join("").length<6||hasPin===false}>
              {pinVerifying?"Memverifikasi...":<><CheckCircle size={15}/> Konfirmasi Pembayaran</>}
            </Btn>
            <button onClick={()=>setStep(2)} className="mt-3 text-xs text-[#9B7B88] hover:text-[#E8829A] w-full">← Kembali</button>
          </div>
        </div>
      )}
    </div>
  )
}