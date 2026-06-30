import React, { useState } from "react";
import { Star, Plus, Edit, Check, X, Store, Upload } from "lucide-react";
import { Badge, Btn, Inp } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";
import { supabase } from "../../../lib/supabase";

export function SellerKelolaPage(props: any) {
  const CATEGORIES = props.categories || [];
  const {
    services = [],
    showAddSvc,
    setShowAddSvc,
    editSvc,
    svcForm,
    setSvcForm,
    saveSvc,
    openAdd,
    openEdit,
  } = props;

  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0) return;
      const file = e.target.files[0];
      setUploading(true);

      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("service_images")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("service_images")
        .getPublicUrl(fileName);

      setSvcForm((f: any) => ({ ...f, img: data.publicUrl }));
    } catch (error: any) {
      alert("Gagal mengunggah gambar: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
          Kelola Layanan
        </h1>
        <Btn onClick={openAdd}>
          <Plus size={14} /> Tambah Layanan
        </Btn>
      </div>

      {/* Add/Edit Modal */}
      {showAddSvc && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(232,130,154,0.1)]">
              <p className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A]">
                {editSvc ? "Edit Layanan" : "Tambah Layanan Baru"}
              </p>
              <button
                onClick={() => setShowAddSvc(false)}
                className="text-[#9B7B88] hover:text-[#E8829A]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <Inp
                label="Nama Layanan *"
                placeholder="cth: Makeup Wedding Premium"
                value={svcForm.name}
                onChange={(v) => setSvcForm((f: any) => ({ ...f, name: v }))}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Kategori *
                  </label>
                  <select
                    value={svcForm.cat}
                    onChange={(e) =>
                      setSvcForm((f: any) => ({ ...f, cat: e.target.value }))
                    }
                    className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]"
                  >
                    {CATEGORIES.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                    Sub-kategori
                  </label>
                  <select
                    value={svcForm.sub}
                    onChange={(e) =>
                      setSvcForm((f: any) => ({ ...f, sub: e.target.value }))
                    }
                    className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]"
                  >
                    <option value="">Pilih sub-kategori</option>
                    {CATEGORIES.find(
                      (c: any) => c.id === svcForm.cat,
                    )?.subs.map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Inp
                  label="Harga (Rp) *"
                  placeholder="350000"
                  value={svcForm.price}
                  onChange={(v) => setSvcForm((f: any) => ({ ...f, price: v }))}
                  type="number"
                />
                <Inp
                  label="Harga Asli (Rp)"
                  placeholder="500000"
                  value={svcForm.orig}
                  onChange={(v) => setSvcForm((f: any) => ({ ...f, orig: v }))}
                  type="number"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
                  Foto Layanan *
                </label>
                <div className="relative">
                  <Upload
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B7B88]"
                    size={18}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="w-full bg-[#FFF8FC] border border-[rgba(232,130,154,0.2)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A] transition-all file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#E8829A] file:text-white hover:file:bg-[#d06882]"
                  />
                </div>
                {uploading && (
                  <p className="text-xs text-[#E8829A] mt-2 animate-pulse">
                    Mengunggah gambar...
                  </p>
                )}
              </div>
              {svcForm.img && (
                <img
                  src={svcForm.img}
                  alt="preview"
                  className="w-full h-32 object-cover rounded-xl bg-[#FFF0F5]"
                />
              )}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={svcForm.flash}
                  onChange={(e) =>
                    setSvcForm((f: any) => ({ ...f, flash: e.target.checked }))
                  }
                  className="accent-[#E8829A]"
                />
                <span className="text-sm text-[#1A1A1A]">
                  Tampilkan di Flash Sale
                </span>
              </label>
              <div className="flex gap-3 pt-2">
                <Btn
                  variant="secondary"
                  className="flex-1 justify-center"
                  onClick={() => setShowAddSvc(false)}
                >
                  Batal
                </Btn>
                <Btn
                  className="flex-1 justify-center"
                  onClick={saveSvc}
                  disabled={!svcForm.name || !svcForm.price || uploading}
                >
                  <Check size={13} />{" "}
                  {editSvc ? "Simpan Perubahan" : "Tambah Layanan"}
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      {services.length === 0 && (
        <div className="text-center py-16 text-[#9B7B88]">
          <Store size={36} className="mx-auto mb-3 opacity-30" />
          <p>Belum ada layanan. Klik "Tambah Layanan" untuk mulai.</p>
        </div>
      )}
      <div className="space-y-3">
        {services.map((p: any) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl p-4 border border-[rgba(232,130,154,0.08)] shadow-sm flex items-start gap-4"
          >
            <img
              src={p.img}
              alt=""
              className="w-16 h-16 rounded-xl object-cover bg-[#FFF0F5] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#1A1A1A]">{p.name}</p>
              <p className="text-xs font-medium text-[#E8829A] bg-[#FFF0F5] px-2 py-0.5 rounded inline-block mb-1">
                {p.cat_name}
              </p>
              <p className="text-sm text-[#9B7B88]">{p.sub_name || p.sub}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-[#9B7B88]">
                <Star size={10} className="fill-amber-400 text-amber-400" />{" "}
                {p.rating} · {p.sold} terjual
                {p.flash && (
                  <Badge className="bg-[#E8829A] text-white">Flash Sale</Badge>
                )}
              </div>
              <p className="font-bold text-[#E8829A] mt-1">
                {fmt(p.price)}{" "}
                {p.orig > p.price && (
                  <span className="text-xs text-[#9B7B88] font-normal line-through">
                    {fmt(p.orig)}
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Btn variant="outline" size="sm" onClick={() => openEdit(p)}>
                <Edit size={12} /> Edit
              </Btn>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  if (props.deleteSvc) {
                    await props.deleteSvc(p.id);
                  }
                }}
                className="text-xs text-red-500 hover:underline text-center"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
