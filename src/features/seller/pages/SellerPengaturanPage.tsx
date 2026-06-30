import React, { useState } from "react";
import { Check, Camera, Phone, MapPin, LogOut } from "lucide-react";
import { Badge, Btn, Inp } from "../../../components/ui/custom";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";

export function SellerPengaturanPage(props: any) {
  const { sellerProfile, setSellerProfile, sTab, setSTab, onLogout } = props;

  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const showSaveMessage = (msg: string) => {
    setSaveMsg(msg);
    setTimeout(() => setSaveMsg(""), 3000);
  };

  // Save profile to DB
  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await supabase
        .from("profiles")
        .update({
          full_name: sellerProfile.name,
          email: sellerProfile.email,
          phone: sellerProfile.phone,
          location: sellerProfile.loc,
          bio: sellerProfile.bio,
        })
        .eq("id", user.id);
      showSaveMessage("Profil berhasil disimpan!");
    } catch (err) {
      console.error("Failed to save profile:", err);
      showSaveMessage("Gagal menyimpan profil");
    } finally {
      setSaving(false);
    }
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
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
      
      // Update local state and DB
      setSellerProfile((p: any) => ({ ...p, avatarUrl: newUrl }));
      await supabase.from('profiles').update({ avatar_url: newUrl }).eq('id', user.id);
      
      showSaveMessage("Foto profil berhasil diperbarui!");
    } catch (err: any) {
      alert("Gagal mengunggah foto profil: " + err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Save business data to DB
  const handleSaveBusiness = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await supabase
        .from("profiles")
        .update({
          business_type: sellerProfile.businessType,
          npwp: sellerProfile.npwp,
          nib: sellerProfile.nib,
        })
        .eq("id", user.id);
      showSaveMessage("Data usaha berhasil disimpan!");
    } catch (err) {
      console.error("Failed to save business data:", err);
      showSaveMessage("Gagal menyimpan data usaha");
    } finally {
      setSaving(false);
    }
  };

  // Save bank account to DB
  const handleSaveBank = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await supabase
        .from("profiles")
        .update({
          bank_name: sellerProfile.bankName,
          bank_account: sellerProfile.bankAcct,
          bank_owner: sellerProfile.bankOwner,
        })
        .eq("id", user.id);
      showSaveMessage("Rekening berhasil disimpan!");
    } catch (err) {
      console.error("Failed to save bank:", err);
      showSaveMessage("Gagal menyimpan rekening");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">
        Pengaturan Toko
      </h1>

      {/* Save message toast */}
      {saveMsg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 font-medium">
          {saveMsg}
        </div>
      )}

      {/* Tabs */}
      {(() => {
        return (
          <div>
            <div className="flex gap-1 bg-white rounded-xl p-1 border border-[rgba(232,130,154,0.1)] mb-5 flex-wrap shadow-sm">
              {(["profil", "usaha", "rekening", "keamanan"] as const).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setSTab(t)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all ${sTab === t ? "bg-[#E8829A] text-white shadow-sm" : "text-[#9B7B88] hover:text-[#1A1A1A]"}`}
                  >
                    {t === "profil"
                      ? "Profil Toko"
                      : t === "usaha"
                        ? "Data Usaha"
                        : t === "rekening"
                          ? "Rekening"
                          : "Keamanan"}
                  </button>
                ),
              )}
            </div>

            {sTab === "profil" && (
              <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b border-[rgba(232,130,154,0.1)]">
                  <div className="relative">
                    <div className="w-16 h-16 bg-[#E8829A] rounded-2xl flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                      {uploadingAvatar ? (
                        <span className="text-xs font-normal animate-pulse">Wait...</span>
                      ) : sellerProfile.avatarUrl ? (
                        <img src={sellerProfile.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                      ) : (
                        sellerProfile.name[0]
                      )}
                    </div>
                    <label className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full border border-[rgba(232,130,154,0.2)] flex items-center justify-center cursor-pointer hover:bg-[#FFF0F5] transition-colors">
                      <Camera size={11} className="text-[#E8829A]" />
                      <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} disabled={uploadingAvatar} />
                    </label>
                  </div>
                  <div>
                    <p className="font-bold text-[#1A1A1A]">
                      {sellerProfile.name}
                    </p>
                    <p className="text-sm text-[#9B7B88]">
                      {sellerProfile.email}
                    </p>
                  </div>
                </div>
                <Inp
                  label="Nama Toko"
                  value={sellerProfile.name}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, name: v }))
                  }
                />
                <Inp
                  label="Nama Pemilik"
                  value={sellerProfile.ownerName}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, ownerName: v }))
                  }
                />
                <Inp
                  label="Email Bisnis"
                  type="email"
                  value={sellerProfile.email}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, email: v }))
                  }
                />
                <Inp
                  label="Nomor HP"
                  value={sellerProfile.phone}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, phone: v }))
                  }
                  icon={<Phone size={14} />}
                />
                <Inp
                  label="Lokasi Toko"
                  value={sellerProfile.loc}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, loc: v }))
                  }
                  icon={<MapPin size={14} />}
                />
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Bio / Deskripsi Toko
                  </label>
                  <textarea
                    value={sellerProfile.bio}
                    onChange={(e) =>
                      setSellerProfile((p: any) => ({
                        ...p,
                        bio: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] resize-none focus:outline-none focus:ring-2 focus:ring-[#E8829A]"
                  />
                </div>
                <Btn
                  className="w-full justify-center"
                  onClick={handleSaveProfile}
                  disabled={saving}
                >
                  <Check size={14} />{" "}
                  {saving ? "Menyimpan..." : "Simpan Perubahan Profil"}
                </Btn>
              </div>
            )}

            {sTab === "usaha" && (
              <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Jenis Usaha
                  </label>
                  <select
                    value={sellerProfile.businessType}
                    onChange={(e) =>
                      setSellerProfile((p: any) => ({
                        ...p,
                        businessType: e.target.value,
                      }))
                    }
                    className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]"
                  >
                    {["Perseorangan", "CV", "PT", "Salon/Studio"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <Inp
                  label="NPWP (Opsional)"
                  placeholder="12.345.678.9-012.000"
                  value={sellerProfile.npwp}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, npwp: v }))
                  }
                />
                <Inp
                  label="NIB (Nomor Induk Berusaha)"
                  placeholder="1234567890123"
                  value={sellerProfile.nib}
                  onChange={(v) =>
                    setSellerProfile((p: any) => ({ ...p, nib: v }))
                  }
                />
                <div className="p-4 bg-[#FFF0F5] rounded-xl border border-[rgba(232,130,154,0.15)]">
                  <p className="text-sm font-semibold text-[#1A1A1A] mb-1">
                    Komisi Platform
                  </p>
                  <p className="text-xs text-[#9B7B88]">
                    Setiap transaksi dikenakan biaya platform sebesar{" "}
                    <span className="font-bold text-[#E8829A]">10%</span>.
                    Pendapatan bersih Anda = 90% dari harga layanan.
                  </p>
                </div>
                <Btn
                  className="w-full justify-center"
                  onClick={handleSaveBusiness}
                  disabled={saving}
                >
                  <Check size={14} />{" "}
                  {saving ? "Menyimpan..." : "Simpan Data Usaha"}
                </Btn>
              </div>
            )}

            {sTab === "rekening" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm">
                  <p className="font-semibold text-[#1A1A1A] mb-4">
                    Rekening Utama (untuk Penarikan)
                  </p>
                  <div className="p-4 rounded-xl border-2 border-[#E8829A] bg-[#FFF0F5] mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-[#1A1A1A]">
                          {sellerProfile.bankName}
                        </p>
                        <p className="text-[#9B7B88] font-mono">
                          {sellerProfile.bankAcct}
                        </p>
                        <p className="text-xs text-[#9B7B88]">
                          a.n. {sellerProfile.bankOwner}
                        </p>
                      </div>
                      <Badge className="bg-[#E8829A] text-white">Utama</Badge>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                        Bank
                      </label>
                      <select
                        value={sellerProfile.bankName}
                        onChange={(e) =>
                          setSellerProfile((p: any) => ({
                            ...p,
                            bankName: e.target.value,
                          }))
                        }
                        className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]"
                      >
                        {["BCA", "Mandiri", "BNI", "BRI", "GoPay", "OVO"].map(
                          (b) => (
                            <option key={b}>{b}</option>
                          ),
                        )}
                      </select>
                    </div>
                    <Inp
                      label="Nomor Rekening"
                      value={sellerProfile.bankAcct}
                      onChange={(v) =>
                        setSellerProfile((p: any) => ({ ...p, bankAcct: v }))
                      }
                    />
                    <Inp
                      label="Nama Pemilik Rekening"
                      value={sellerProfile.bankOwner}
                      onChange={(v) =>
                        setSellerProfile((p: any) => ({ ...p, bankOwner: v }))
                      }
                    />
                  </div>
                  <Btn
                    className="mt-4 w-full justify-center"
                    onClick={handleSaveBank}
                    disabled={saving}
                  >
                    <Check size={14} />{" "}
                    {saving ? "Menyimpan..." : "Simpan Rekening"}
                  </Btn>
                </div>
              </div>
            )}

            {sTab === "keamanan" && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm space-y-4">
                  <p className="font-semibold text-[#1A1A1A]">
                    Ubah Kata Sandi
                  </p>
                  <Inp
                    label="Kata Sandi Lama"
                    type="password"
                    placeholder="••••••"
                    onChange={() => {}}
                  />
                  <Inp
                    label="Kata Sandi Baru"
                    type="password"
                    placeholder="Min. 6 karakter"
                    onChange={() => {}}
                  />
                  <Btn variant="secondary" className="w-full justify-center">
                    Ganti Kata Sandi
                  </Btn>
                </div>
                <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
                  <p className="font-semibold text-red-700 mb-1">
                    Keluar dari Akun Seller
                  </p>
                  <p className="text-sm text-red-500 mb-4">
                    Anda akan keluar dari dashboard Beauty Seller.
                  </p>
                  <Btn variant="danger" onClick={onLogout}>
                    <LogOut size={15} /> Keluar
                  </Btn>
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
