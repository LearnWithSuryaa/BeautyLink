import { useState, useEffect } from "react"
import {
  Camera, CheckCircle, Edit, MapPin, Phone, ReceiptText, Star, X,
  CreditCard, AlertCircle, ChevronRight
} from "lucide-react"

import { useCustomerData } from '../../../contexts/CustomerDataContext';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { fmt } from '../../../utils/formatters';
import { Badge, Btn, Inp } from '../../../components/ui/custom';

export function ProfilPage({checkoutItems, orders }: {
  checkoutItems: Array<any & {qty:number}>
  orders: any[]
}) {
  const { user, profile: authProfile } = useAuth();
  const { statusStyle: STATUS_STYLE, statusLbl: STATUS_LBL } = useCustomerData();

  const [selOrder, setSelOrder] = useState<any|null>(null)
  const completed = orders.filter(o=>o.status==="completed")
  const totalSpent = completed.reduce((s,o)=>s+o.amount, 0)

  // Editable profile state
  const [profile, setProfile] = useState({ 
    name: authProfile?.full_name || user?.email?.split('@')[0] || "", 
    email: user?.email || "", 
    phone: authProfile?.phone || "", 
    city: authProfile?.location || "" 
  })
  
  useEffect(() => {
    if (authProfile) {
      setProfile({
        name: authProfile.full_name || user?.email?.split('@')[0] || "", 
        email: user?.email || "", 
        phone: authProfile.phone || "", 
        city: authProfile.location || "" 
      });
      setPhotoUrl(authProfile.avatar_url || null);
    }
  }, [authProfile, user])

  const [editMode, setEditMode] = useState(false)
  const [draft, setDraft] = useState(profile)
  const [photoUrl, setPhotoUrl] = useState<string|null>(authProfile?.avatar_url || null)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: draft.name,
      phone: draft.phone,
      location: draft.city,
    }).eq('id', user!.id);
    
    setSaving(false);
    if (!error) {
      setProfile(draft)
      setEditMode(false)
      setSaved(true)
      setTimeout(()=>setSaved(false), 2500)
    } else {
      alert("Gagal menyimpan profil: " + error.message)
    }
  }

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0]
      if (!file || !user) return;
      setUploadingAvatar(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const newUrl = data.publicUrl;
      setPhotoUrl(newUrl);

      await supabase.from('profiles').update({ avatar_url: newUrl }).eq('id', user.id);
    } catch (err: any) {
      alert("Gagal mengunggah foto profil: " + err.message);
    } finally {
      setUploadingAvatar(false);
    }
  }

  // Review modal
  const [reviewTarget, setReviewTarget] = useState<any|null>(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState("")
  const [reviewDone, setReviewDone] = useState<string[]>([])
  
  const submitReview = async () => {
    if (!reviewTarget || reviewRating === 0) return;
    const { error } = await supabase.from('reviews').insert({
      order_id: reviewTarget.id,
      customer_id: user!.id,
      service_id: reviewTarget.service_id, // Need to make sure service_id is in orders mapped
      rating: reviewRating,
      comment: reviewText
    });
    
    if (!error) {
      setReviewDone(d=>[...d,reviewTarget.id]); 
      setReviewTarget(null); 
      setReviewRating(0); 
      setReviewText("")
    }
  }

  return (
    <div className="max-w-2xl">
      {/* User card */}
      <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5">
        <div className="flex items-center gap-5 mb-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-[#E8829A] flex items-center justify-center text-white text-3xl font-bold">
              {uploadingAvatar ? (
                <span className="text-sm font-normal animate-pulse">Wait...</span>
              ) : photoUrl ? (
                <img src={photoUrl} alt="" className="w-full h-full object-cover"/>
              ) : (
                profile.name[0]
              )}
            </div>
            <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-white border-2 border-[#FFF0F5] rounded-full flex items-center justify-center shadow-sm cursor-pointer hover:bg-[#FFF0F5] transition-colors">
              <Camera size={12} className="text-[#E8829A]"/>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} disabled={uploadingAvatar}/>
            </label>
          </div>
          <div className="flex-1">
            <p className="font-bold text-[#1A1A1A] text-xl">{profile.name}</p>
            <p className="text-sm text-[#9B7B88]">{profile.email} {profile.city ? `· ${profile.city}` : ''}</p>
            <Badge className="bg-[#FFF0F5] text-[#E8829A] mt-1">Customer</Badge>
          </div>
          <Btn variant="outline" size="sm" onClick={()=>{ setDraft(profile); setEditMode(!editMode) }}>
            <Edit size={12}/> {editMode?"Batal":"Edit Profil"}
          </Btn>
        </div>

        {/* Edit form */}
        {editMode && (
          <div className="border-t border-[rgba(232,130,154,0.1)] pt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Inp label="Nama Lengkap" value={draft.name} onChange={v=>setDraft(d=>({...d,name:v}))}/>
              <Inp label="Email" type="email" value={draft.email} onChange={v=>setDraft(d=>({...d,email:v}))} disabled/>
              <Inp label="No. HP" value={draft.phone} onChange={v=>setDraft(d=>({...d,phone:v}))} icon={<Phone size={13}/>}/>
              <Inp label="Kota" value={draft.city} onChange={v=>setDraft(d=>({...d,city:v}))} icon={<MapPin size={13}/>}/>
            </div>
            <div className="flex gap-3 mt-3">
              <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setEditMode(false)}>Batal</Btn>
              <Btn className="flex-1 justify-center" disabled={saving} onClick={handleSave}>
                <CheckCircle size={13}/> {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </Btn>
            </div>
          </div>
        )}
        {saved && <div className="mt-3 p-3 bg-green-50 rounded-xl border border-green-200 text-sm text-green-700 flex items-center gap-2"><CheckCircle size={14}/> Profil berhasil disimpan!</div>}

        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-[rgba(232,130,154,0.08)]">
          {[["Total Pesanan",String(orders.length),"text-[#E8829A]","bg-[#FFF0F5]"],["Selesai",String(completed.length),"text-green-600","bg-green-50"],["Total Pengeluaran",fmt(totalSpent),"text-amber-700","bg-amber-50"]].map(([l,v,tc,bg])=>(
            <div key={l} className={`p-3 rounded-xl ${bg} text-center`}><p className={`font-bold text-base leading-tight ${tc}`}>{v}</p><p className="text-xs text-[#9B7B88] mt-0.5">{l}</p></div>
          ))}
        </div>
      </div>

      {/* Review modal */}
      {reviewTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="font-['Playfair_Display',serif] font-bold text-[#1A1A1A]">Beri Ulasan</p>
              <button onClick={()=>setReviewTarget(null)} className="text-[#9B7B88]"><X size={18}/></button>
            </div>
            <p className="text-sm text-[#9B7B88] mb-3">{reviewTarget.svc} · {reviewTarget.seller}</p>
            <div className="flex gap-1 mb-3 justify-center">
              {[1,2,3,4,5].map(i=>(
                <button key={i} onClick={()=>setReviewRating(i)}>
                  <Star size={28} className={i<=reviewRating?"fill-amber-400 text-amber-400":"text-gray-300 fill-gray-200"}/>
                </button>
              ))}
            </div>
            <textarea value={reviewText} onChange={e=>setReviewText(e.target.value)} rows={3} placeholder="Ceritakan pengalamanmu..." className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#E8829A] mb-4"/>
            <div className="flex gap-3">
              <Btn variant="secondary" className="flex-1 justify-center" onClick={()=>setReviewTarget(null)}>Batal</Btn>
              <Btn className="flex-1 justify-center" disabled={reviewRating===0} onClick={submitReview}>
                <Star size={13}/> Kirim Ulasan
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* Riwayat Pemesanan */}
      <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5">
        <h2 className="font-semibold text-[#1A1A1A] flex items-center gap-2 mb-4"><ReceiptText size={16} className="text-[#E8829A]"/> Riwayat Pemesanan</h2>
        <div className="space-y-2">
          {orders.map(o=>(
            <div key={o.id}>
              <button onClick={()=>setSelOrder(selOrder?.id===o.id?null:o)}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl hover:bg-[#FFF8FC] transition-colors text-left border border-[rgba(232,130,154,0.08)]">
                <img src={o.img} alt="" className="w-12 h-12 rounded-xl object-cover bg-[#FFF0F5] shrink-0"/>
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-[#1A1A1A] truncate">{o.svc}</p><p className="text-xs text-[#9B7B88]">{o.seller} · {o.date}</p></div>
                <div className="text-right shrink-0"><p className="font-bold text-[#E8829A] text-sm">{fmt(o.amount)}</p><Badge className={`mt-1 ${STATUS_STYLE[o.status]}`}>{STATUS_LBL[o.status]}</Badge></div>
                <ChevronRight size={14} className={`text-[#9B7B88] transition-transform shrink-0 ${selOrder?.id===o.id?"rotate-90":""}`}/>
              </button>
              {selOrder?.id===o.id && (
                <div className="mx-2 mb-2 p-4 bg-[#FFF8FC] rounded-xl border border-[rgba(232,130,154,0.12)]">
                  <div className="space-y-2 text-sm">
                    {[["ID Pesanan",o.id],["Tanggal & Waktu",`${o.date} · ${o.time}`],["Harga Layanan",fmt(o.amount)],["Biaya Platform (10%)",fmt(Math.round(o.amount*0.1))],["Total Pembayaran",fmt(o.amount+Math.round(o.amount*0.1))]].map(([k,v],i)=>(
                      <div key={k} className={`flex justify-between ${i>=3?"font-semibold":""} ${i===4?"text-[#E8829A] border-t border-[rgba(232,130,154,0.15)] pt-2":""}`}>
                        <span className="text-[#9B7B88]">{k}</span><span className="text-[#1A1A1A]">{v}</span>
                      </div>
                    ))}
                  </div>
                  {o.status==="completed" && (
                    <div className="flex gap-2 mt-3">
                      {reviewDone.includes(o.id)
                        ? <Badge className="bg-green-100 text-green-700"><Star size={10}/> Sudah Diulas</Badge>
                        : <Btn variant="outline" size="sm" onClick={()=>setReviewTarget(o)}><Star size={12}/> Beri Ulasan</Btn>
                      }
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-10 text-[#9B7B88]">
              <ReceiptText size={32} className="mx-auto mb-2 opacity-30"/>
              <p>Belum ada riwayat pesanan</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
