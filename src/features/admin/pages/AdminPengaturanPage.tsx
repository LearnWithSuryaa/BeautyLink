import React, { useState } from "react";
import { Plus, LogOut } from "lucide-react";
import { Badge, Btn, Inp } from "../../../components/ui/custom";
import { supabase } from "../../../lib/supabase";

export function AdminPengaturanPage(props: any) {
  const { PLATFORM_SETTINGS, onLogout, refreshData } = props;

  // Dynamic settings from DB
  const commissionRate = PLATFORM_SETTINGS?.commission_rate || "10";
  const minWithdrawal = PLATFORM_SETTINGS?.min_withdrawal || "100000";
  const maxDailyTxn =
    PLATFORM_SETTINGS?.max_daily_transaction_customer || "50000000";
  const maxDailyWd =
    PLATFORM_SETTINGS?.max_daily_withdrawal_seller || "25000000";
  const wdProcessDays = PLATFORM_SETTINGS?.withdrawal_processing_days || "1-3";

  const [saving, setSaving] = useState(false);

  const handleUpdateSetting = async (key: string, value: string) => {
    setSaving(true);
    try {
      await supabase
        .from("platform_settings")
        .update({ value, updated_at: new Date().toISOString() })
        .eq("key", key);
      if (refreshData) refreshData();
    } catch (err) {
      console.error("Failed to update setting:", err);
    } finally {
      setSaving(false);
    }
  };

  const settingsList = [
    {
      l: "Komisi Platform per Transaksi",
      v: `${commissionRate}%`,
      note: "Dipotong otomatis dari setiap transaksi selesai",
      key: "commission_rate",
    },
    {
      l: "Minimum Penarikan Seller",
      v: `Rp ${Number(minWithdrawal).toLocaleString("id-ID")}`,
      note: "Saldo minimum untuk melakukan withdrawal",
      key: "min_withdrawal",
    },
    {
      l: "Batas Transaksi Harian Customer",
      v: `Rp ${Number(maxDailyTxn).toLocaleString("id-ID")}`,
      note: "Per akun customer",
      key: "max_daily_transaction_customer",
    },
    {
      l: "Batas Penarikan Harian Seller",
      v: `Rp ${Number(maxDailyWd).toLocaleString("id-ID")}`,
      note: "Per akun beauty seller",
      key: "max_daily_withdrawal_seller",
    },
    {
      l: "Waktu Proses Penarikan",
      v: `${wdProcessDays} Hari Kerja`,
      note: "Setelah disetujui admin",
      key: "withdrawal_processing_days",
    },
  ];

  return (
    <>
      <div className="max-w-xl">
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">
          Pengaturan Sistem
        </h1>
        <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5">
          <h3 className="font-semibold text-[#1A1A1A] mb-4">
            Konfigurasi Keuangan Platform
          </h3>
          {settingsList.map(({ l, v, note, key }) => (
            <div
              key={l}
              className="p-4 rounded-xl border border-[rgba(232,130,154,0.12)] mb-3"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-[#1A1A1A] text-sm">{l}</p>
                <span className="font-bold text-[#E8829A]">{v}</span>
              </div>
              <p className="text-xs text-[#9B7B88] mt-1">{note}</p>
            </div>
          ))}
        </div>
        {/* Admin bank account */}
        <div className="bg-white rounded-2xl p-6 border border-[rgba(232,130,154,0.1)] shadow-sm mb-5">
          <h3 className="font-semibold text-[#1A1A1A] mb-4">
            Rekening Kas Platform
          </h3>
          {[
            {
              bank: "BCA",
              acct: "8888 7777 6666",
              name: "PT BeautyLink Indonesia",
              primary: true,
            },
            {
              bank: "Mandiri",
              acct: "9999 0000 1111",
              name: "PT BeautyLink Indonesia",
              primary: false,
            },
          ].map((a, i) => (
            <div
              key={i}
              className={`flex items-center gap-4 p-4 rounded-xl border mb-3 ${a.primary ? "border-[#E8829A] bg-[#FFF0F5]" : "border-[rgba(232,130,154,0.15)]"}`}
            >
              <div className="w-10 h-10 bg-[#E8829A] rounded-xl flex items-center justify-center text-white font-bold text-sm">
                {a.bank[0]}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-[#1A1A1A] text-sm">
                  {a.bank} · {a.acct}
                </p>
                <p className="text-xs text-[#9B7B88]">a.n. {a.name}</p>
              </div>
              {a.primary && (
                <Badge className="bg-[#E8829A] text-white">Utama</Badge>
              )}
            </div>
          ))}
          <Btn variant="outline" size="sm">
            <Plus size={13} /> Tambah Rekening
          </Btn>
        </div>
        <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
          <p className="font-semibold text-red-700 mb-1">
            Keluar dari Admin Panel
          </p>
          <p className="text-sm text-red-500 mb-4">
            Anda akan keluar dari sesi admin BeautyLink.
          </p>
          <Btn variant="danger" onClick={onLogout}>
            <LogOut size={15} /> Keluar
          </Btn>
        </div>
      </div>
    </>
  );
}
