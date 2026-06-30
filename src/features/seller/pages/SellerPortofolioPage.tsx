import React, { useState, useEffect } from "react";
import { Plus, X, Upload, Trash2, Image as ImageIcon } from "lucide-react";
import { Btn, Inp } from "../../../components/ui/custom";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../contexts/AuthContext";

export function SellerPortofolioPage(props: any) {
  const { user } = useAuth();
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [form, setForm] = useState({
    img: "",
    caption: ""
  });

  const fetchPortfolios = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('portfolios')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setPortfolios(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolios();
  }, [user]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0 || !user) return;
      const file = e.target.files[0];
      setUploading(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random().toString(36).substring(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('portfolios')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('portfolios')
        .getPublicUrl(fileName);

      setForm(f => ({ ...f, img: data.publicUrl }));
    } catch (error: any) {
      alert("Gagal mengunggah gambar: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.img || !user) return;
    try {
      const { error } = await supabase.from('portfolios').insert({
        seller_id: user.id,
        image_url: form.img,
        caption: form.caption
      });
      if (!error) {
        setShowAdd(false);
        setForm({ img: "", caption: "" });
        fetchPortfolios();
      } else {
        alert("Gagal menyimpan portofolio: " + error.message);
      }
    } catch (err: any) {
      alert("Terjadi kesalahan: " + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus portofolio ini?")) return;
    try {
      const { error } = await supabase.from('portfolios').delete().eq('id', id);
      if (!error) {
        fetchPortfolios();
      } else {
        alert("Gagal menghapus portofolio: " + error.message);
      }
    } catch (err: any) {
      alert("Terjadi kesalahan: " + err.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
          Galeri Portofolio
        </h1>
        <Btn onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Tambah Portofolio
        </Btn>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(232,130,154,0.1)]">
              <p className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A]">
                Tambah Karya Baru
              </p>
              <button
                onClick={() => setShowAdd(false)}
                className="text-[#9B7B88] hover:text-[#E8829A]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#1A1A1A] mb-2">
                  Foto Karya *
                </label>
                <div className="relative">
                  <Upload className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B7B88]" size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="w-full bg-[#FFF8FC] border border-[rgba(232,130,154,0.2)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A] transition-all file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#E8829A] file:text-white hover:file:bg-[#d06882]"
                  />
                </div>
                {uploading && <p className="text-xs text-[#E8829A] mt-2 animate-pulse">Mengunggah gambar...</p>}
              </div>

              {form.img && (
                <img
                  src={form.img}
                  alt="preview"
                  className="w-full h-40 object-cover rounded-xl bg-[#FFF0F5]"
                />
              )}

              <Inp
                label="Keterangan / Caption"
                placeholder="cth: Makeup Pengantin Adat Sunda"
                value={form.caption}
                onChange={(v) => setForm((f) => ({ ...f, caption: v }))}
              />

              <div className="flex gap-3 pt-2">
                <Btn
                  variant="secondary"
                  className="flex-1 justify-center"
                  onClick={() => setShowAdd(false)}
                >
                  Batal
                </Btn>
                <Btn
                  className="flex-1 justify-center"
                  onClick={handleSave}
                  disabled={!form.img || uploading}
                >
                  Simpan Karya
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-[#9B7B88]">Memuat galeri...</div>
      ) : portfolios.length === 0 ? (
        <div className="text-center py-16 text-[#9B7B88]">
          <ImageIcon size={36} className="mx-auto mb-3 opacity-30" />
          <p>Belum ada portofolio. Klik "Tambah Portofolio" untuk memamerkan karya Anda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {portfolios.map((item) => (
            <div key={item.id} className="group relative aspect-square rounded-xl overflow-hidden bg-[#FFF0F5]">
              <img src={item.image_url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <p className="text-white text-xs font-medium leading-tight mb-2">{item.caption}</p>
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="self-end bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
