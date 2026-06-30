import React, { useState, useEffect } from 'react';
import { Check, XCircle, CheckCircle } from 'lucide-react';
import { Badge, Btn } from '../../../components/ui/custom';
import { supabase } from '../../../lib/supabase';

export function AdminSellersPage(props: any) {
  const [sellers, setSellers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSellers = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'seller')
      .order('created_at', { ascending: false });
    
    if (data) {
      setSellers(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSellers();
  }, []);

  const [actionModal, setActionModal] = useState<{type: 'verify' | 'reject' | 'success' | null, sellerId: string | null, message: string}>({ type: null, sellerId: null, message: "" });
  const [rejectNotes, setRejectNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const confirmAction = async () => {
    if (!actionModal.sellerId) return;
    setActionLoading(true);

    if (actionModal.type === 'verify') {
      const { error } = await supabase.rpc('admin_verify_seller', { p_seller_id: actionModal.sellerId });
      if (error) {
        alert("Gagal verifikasi: " + error.message);
      } else {
        setActionModal({ type: 'success', sellerId: null, message: "Seller berhasil diverifikasi!" });
        fetchSellers();
      }
    } else if (actionModal.type === 'reject') {
      const { error } = await supabase.rpc('admin_reject_seller', { p_seller_id: actionModal.sellerId, p_notes: rejectNotes });
      if (error) {
        alert("Gagal menolak: " + error.message);
      } else {
        setActionModal({ type: 'success', sellerId: null, message: "Pengajuan seller telah ditolak." });
        fetchSellers();
      }
    }
    
    setActionLoading(false);
    setRejectNotes("");
  };

  return (
    <div>
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">Manajemen & Verifikasi Seller</h1>
      
      {loading ? (
        <div className="text-center py-10 text-[#9B7B88]">Memuat data seller...</div>
      ) : sellers.length === 0 ? (
        <div className="text-center py-10 text-[#9B7B88]">Belum ada seller yang mendaftar.</div>
      ) : (
        sellers.map((p: any) => (
          <div key={p.id} className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.1)] shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-3">
            <img 
              src={p.avatar_url || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=100&h=100&fit=crop'} 
              alt={p.full_name} 
              className="w-16 h-16 rounded-xl object-cover bg-[#FFF0F5] shrink-0"
            />
            <div className="flex-1">
              <p className="font-semibold text-[#1A1A1A] text-lg">{p.full_name}</p>
              <p className="text-sm text-[#9B7B88] mb-2">{p.email} · {p.phone || 'No phone'} · {p.location || 'No location'}</p>
              
              {/* Dokumen KYC (Mock) */}
              {(p.verification_status === 'pending' || p.verification_status === 'verified') && (
                <div className="flex gap-3 text-xs mt-1">
                  {p.id_card_url && <a href={p.id_card_url} target="_blank" rel="noreferrer" className="text-[#E8829A] hover:underline">Lihat KTP</a>}
                  {p.selfie_url && <a href={p.selfie_url} target="_blank" rel="noreferrer" className="text-[#E8829A] hover:underline">Lihat Selfie</a>}
                  {p.nib && <a href={p.nib} target="_blank" rel="noreferrer" className="text-[#E8829A] hover:underline">Lihat NIB</a>}
                </div>
              )}
            </div>
            
            <div className="shrink-0 mt-3 sm:mt-0">
              {p.verification_status === 'pending' && (
                <div className="flex gap-2">
                  <Btn size="sm" onClick={() => setActionModal({ type: 'verify', sellerId: p.id, message: "" })}>
                    <Check size={12} /> Verifikasi
                  </Btn>
                  <Btn variant="danger" size="sm" onClick={() => setActionModal({ type: 'reject', sellerId: p.id, message: "" })}>
                    <XCircle size={12} /> Tolak
                  </Btn>
                </div>
              )}
              {p.verification_status === 'verified' && (
                <Badge className="bg-green-100 text-green-700 px-3 py-1.5 text-sm">
                  <CheckCircle size={14} className="mr-1" /> Aktif / Terverifikasi
                </Badge>
              )}
              {p.verification_status === 'rejected' && (
                <Badge className="bg-red-100 text-red-700 px-3 py-1.5 text-sm">
                  <XCircle size={14} className="mr-1" /> Ditolak
                </Badge>
              )}
              {(!p.verification_status || p.verification_status === 'unverified') && (
                <Badge className="bg-gray-100 text-gray-700 px-3 py-1.5 text-sm">
                  Belum Mengajukan KYC
                </Badge>
              )}
            </div>
          </div>
        ))
      )}

      {/* Custom Modals for Action & Success */}
      {actionModal.type && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
            {actionModal.type === 'success' ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A] mb-2">
                  Berhasil!
                </h3>
                <p className="text-[#9B7B88] text-sm mb-6">{actionModal.message}</p>
                <Btn className="w-full justify-center" onClick={() => setActionModal({ type: null, sellerId: null, message: "" })}>Tutup</Btn>
              </div>
            ) : (
              <div>
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A] mb-2">
                  {actionModal.type === 'verify' ? "Verifikasi Seller?" : "Tolak Pengajuan?"}
                </h3>
                <p className="text-[#9B7B88] text-sm mb-4">
                  {actionModal.type === 'verify' 
                    ? "Tindakan ini akan mengaktifkan akun seller dan memberi mereka akses penuh ke dasbor." 
                    : "Akun seller tidak akan diaktifkan. Anda harus memberikan alasan penolakan."}
                </p>
                
                {actionModal.type === 'reject' && (
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">Alasan Penolakan</label>
                    <textarea 
                      className="w-full bg-[#FFF8FC] border border-[rgba(232,130,154,0.2)] rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A] resize-none"
                      rows={3}
                      placeholder="Contoh: Dokumen KTP buram, tidak dapat dibaca."
                      value={rejectNotes}
                      onChange={(e) => setRejectNotes(e.target.value)}
                    ></textarea>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Btn variant="secondary" className="flex-1 justify-center" onClick={() => {setActionModal({ type: null, sellerId: null, message: "" }); setRejectNotes("");}}>Batal</Btn>
                  <Btn 
                    variant={actionModal.type === 'reject' ? "danger" : "primary"} 
                    className="flex-1 justify-center" 
                    onClick={confirmAction}
                    disabled={actionLoading || (actionModal.type === 'reject' && !rejectNotes.trim())}
                  >
                    {actionLoading ? "Memproses..." : "Konfirmasi"}
                  </Btn>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
