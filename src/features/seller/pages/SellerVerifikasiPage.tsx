import React, { useState, useEffect } from "react";
import { Shield, Upload, FileText, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { Btn, Inp, Badge } from "../../../components/ui/custom";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";

export function SellerVerifikasiPage() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>("unverified");
  const [notes, setNotes] = useState<string>("");
  
  const [form, setForm] = useState({
    ktp: "",
    selfie: "",
    nib: ""
  });

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (profile) {
      // @ts-ignore
      setStatus(profile.verification_status || "unverified");
      // @ts-ignore
      setNotes(profile.verification_notes || "");
    }
    
    // Explicitly fetch to ensure we have the latest status and notes, bypassing any context caching
    const fetchLatestStatus = async () => {
      if (!user) return;
      const { data } = await supabase.from('profiles').select('verification_status, verification_notes').eq('id', user.id).single();
      if (data) {
        setStatus(data.verification_status || "unverified");
        setNotes(data.verification_notes || "");
      }
    };
    fetchLatestStatus();
  }, [profile, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    // Mock upload by setting dummy URLs if user typed something or just setting default mock URLs
    const mockKtpUrl = form.ktp || "https://example.com/mock-ktp.jpg";
    const mockSelfieUrl = form.selfie || "https://example.com/mock-selfie.jpg";
    const mockNibUrl = form.nib || "https://example.com/mock-nib.pdf";

    const { error } = await supabase
      .from("profiles")
      .update({
        verification_status: "pending",
        id_card_url: mockKtpUrl,
        selfie_url: mockSelfieUrl,
        verification_notes: null // Reset notes on re-submission
      })
      .eq("id", user.id);

    setLoading(false);
    if (error) {
      alert("Gagal mengirim pengajuan verifikasi: " + error.message);
    } else {
      setShowSuccessModal(true);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    setStatus("pending");
  };

  if (status === "verified") {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center mt-20">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-4 font-['Playfair_Display',serif]">Akun Terverifikasi</h1>
        <p className="text-[#9B7B88] mb-8">
          Selamat! Akun seller Anda telah diverifikasi oleh tim BeautyLink. Anda sekarang dapat menikmati seluruh fitur platform kami.
        </p>
        <Btn onClick={() => window.location.href = "/seller/dashboard"} size="lg">Masuk ke Dasbor</Btn>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center mt-20">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock size={40} className="text-amber-600" />
        </div>
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-4 font-['Playfair_Display',serif]">Sedang Ditinjau</h1>
        <p className="text-[#9B7B88] mb-8">
          Terima kasih telah melengkapi data diri Anda. Tim kami sedang meninjau dokumen yang Anda unggah. 
          Proses ini biasanya memakan waktu 1-2 hari kerja.
        </p>
        <div className="p-4 bg-[#FFF8FC] rounded-xl border border-[rgba(232,130,154,0.2)] text-left flex items-start gap-3">
          <Shield size={20} className="text-[#E8829A] shrink-0 mt-0.5" />
          <p className="text-sm text-[#9B7B88]">
            Kami menjaga kerahasiaan data Anda dengan standar keamanan tinggi. Jika ada pertanyaan, hubungi tim *support* kami.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2 font-['Playfair_Display',serif]">Verifikasi Akun Seller</h1>
        <p className="text-[#9B7B88]">Lengkapi identitas bisnis Anda agar dapat mulai menerima pesanan di BeautyLink.</p>
      </div>

      {status === "rejected" && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-800 mb-1">Pengajuan Verifikasi Ditolak</h3>
            <p className="text-sm text-red-700">{notes || "Dokumen Anda tidak valid. Silakan unggah ulang dokumen yang benar."}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 lg:p-8 border border-[rgba(232,130,154,0.1)] shadow-sm">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              Kartu Tanda Penduduk (KTP) <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-[#9B7B88] mb-3">Unggah foto KTP yang jelas dan terbaca. Pastikan seluruh bagian KTP terlihat.</p>
            <div className="relative">
              <Upload size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B7B88]" />
              <input 
                type="text" 
                placeholder="Simulasi: Masukkan URL foto KTP (atau biarkan kosong)" 
                value={form.ktp}
                onChange={(e) => setForm({...form, ktp: e.target.value})}
                className="w-full bg-[#FFF8FC] border border-[rgba(232,130,154,0.2)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              Foto Selfie dengan KTP <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-[#9B7B88] mb-3">Wajah Anda dan informasi KTP harus terlihat jelas dalam satu *frame*.</p>
            <div className="relative">
              <Upload size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B7B88]" />
              <input 
                type="text" 
                placeholder="Simulasi: Masukkan URL foto Selfie (atau biarkan kosong)" 
                value={form.selfie}
                onChange={(e) => setForm({...form, selfie: e.target.value})}
                className="w-full bg-[#FFF8FC] border border-[rgba(232,130,154,0.2)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
              Nomor Induk Berusaha (NIB) <span className="text-[#9B7B88] font-normal">(Opsional)</span>
            </label>
            <p className="text-xs text-[#9B7B88] mb-3">Untuk badan usaha, lampirkan NIB Anda untuk verifikasi tambahan.</p>
            <div className="relative">
              <FileText size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B7B88]" />
              <input 
                type="text" 
                placeholder="Simulasi: Masukkan URL NIB (atau biarkan kosong)" 
                value={form.nib}
                onChange={(e) => setForm({...form, nib: e.target.value})}
                className="w-full bg-[#FFF8FC] border border-[rgba(232,130,154,0.2)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A] transition-all"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-[rgba(232,130,154,0.1)]">
            <Btn type="submit" size="lg" className="w-full justify-center" disabled={loading}>
              <Shield size={18} className="mr-2" />
              {loading ? "Mengirim..." : "Kirim Pengajuan Verifikasi"}
            </Btn>
          </div>
        </div>
      </form>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden text-center p-8 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A] mb-2">
              Berhasil Dikirim!
            </h3>
            <p className="text-[#9B7B88] text-sm mb-6">
              Pengajuan verifikasi Anda telah berhasil kami terima. Tim BeautyLink akan meninjaunya dalam 1-2 hari kerja.
            </p>
            <Btn className="w-full justify-center" size="lg" onClick={closeSuccessModal}>
              Tutup & Lihat Status
            </Btn>
          </div>
        </div>
      )}
    </div>
  );
}
