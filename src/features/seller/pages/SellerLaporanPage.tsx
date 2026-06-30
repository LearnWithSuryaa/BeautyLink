import {
  Calendar,
  TrendingUp,
  FileText,
  Sparkles,
  DollarSign,
} from "lucide-react";
import { Btn } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";

export function SellerLaporanPage(props: any) {
  const {
    orders = [],
    services = [],
    totalGross = 0,
    totalNet = 0,
    sellerProfile,
    completedOrders,
    totalComm,
    showPDF,
    setShowPDF,
    setSection,
  } = props;

  return (
    <div>
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">
        Laporan Penjualan
      </h1>
      {/* PDF Modal */}
      {showPDF && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            {/* Report header */}
            <div className="px-8 pt-8 pb-4 border-b-2 border-[#E8829A]">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-[#E8829A] rounded-lg flex items-center justify-center">
                      <Sparkles size={14} className="text-white" />
                    </div>
                    <span className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A]">
                      BeautyLink
                    </span>
                  </div>
                  <p className="text-xs text-[#9B7B88]">
                    Jl. HR Rasuna Said, Jakarta Selatan · beautylink.id
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-[#1A1A1A] uppercase tracking-widest">
                    LAPORAN PENJUALAN
                  </p>
                  <p className="text-xs text-[#9B7B88] mt-1">
                    Periode: Juli 2024
                  </p>
                  <p className="text-xs text-[#9B7B88]">
                    Diterbitkan:{" "}
                    {new Date().toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
            {/* Seller info */}
            <div className="px-8 py-4 bg-[#FFF8FC] border-b border-[rgba(232,130,154,0.1)]">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#9B7B88] font-semibold uppercase tracking-wide mb-1">
                    Seller
                  </p>
                  <p className="font-bold text-[#1A1A1A]">
                    {sellerProfile.name}
                  </p>
                  <p className="text-[#9B7B88]">{sellerProfile.ownerName}</p>
                  <p className="text-[#9B7B88]">{sellerProfile.loc}</p>
                </div>
                <div>
                  <p className="text-xs text-[#9B7B88] font-semibold uppercase tracking-wide mb-1">
                    Info Rekening
                  </p>
                  <p className="text-[#1A1A1A]">{sellerProfile.bankName}</p>
                  <p className="text-[#9B7B88]">{sellerProfile.bankAcct}</p>
                  <p className="text-[#9B7B88]">
                    a.n. {sellerProfile.bankOwner}
                  </p>
                </div>
              </div>
            </div>
            {/* Summary */}
            <div className="px-8 py-4">
              <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-3">
                Ringkasan Keuangan
              </p>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  ["Total Pendapatan Kotor", fmt(totalGross), "text-[#1A1A1A]"],
                  ["Biaya Platform (10%)", fmt(totalComm), "text-[#E8829A]"],
                  ["Pendapatan Bersih (90%)", fmt(totalNet), "text-green-600"],
                ].map(([l, v, c]) => (
                  <div
                    key={l}
                    className="p-3 bg-[#FFF8FC] rounded-xl border border-[rgba(232,130,154,0.1)]"
                  >
                    <p className="text-xs text-[#9B7B88]">{l}</p>
                    <p className={`font-bold text-lg mt-1 ${c}`}>{v}</p>
                  </div>
                ))}
              </div>
              {/* Transactions table */}
              <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-2">
                Rincian Transaksi
              </p>
              <table className="w-full text-sm border border-[rgba(232,130,154,0.15)] rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-[#1A1A1A] text-white">
                    {[
                      "No",
                      "Tanggal",
                      "Pelanggan",
                      "Layanan",
                      "Bruto",
                      "Komisi 10%",
                      "Bersih",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-3 py-2 text-left text-xs font-semibold"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {completedOrders.map((o: any, i: number) => (
                    <tr
                      key={o.id}
                      className={`border-b border-[rgba(232,130,154,0.08)] ${i % 2 === 1 ? "bg-[#FFF8FC]" : ""}`}
                    >
                      <td className="px-3 py-2 text-xs text-[#9B7B88]">
                        {i + 1}
                      </td>
                      <td className="px-3 py-2 text-xs text-[#9B7B88]">
                        {o.date}
                      </td>
                      <td className="px-3 py-2 text-xs">{o.customer}</td>
                      <td className="px-3 py-2 text-xs text-[#9B7B88]">
                        {o.svc}
                      </td>
                      <td className="px-3 py-2 text-xs font-medium">
                        {fmt(o.gross)}
                      </td>
                      <td className="px-3 py-2 text-xs text-[#E8829A]">
                        {fmt(o.gross - o.net)}
                      </td>
                      <td className="px-3 py-2 text-xs font-bold text-green-600">
                        {fmt(o.net)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#1A1A1A] text-white font-bold">
                    <td colSpan={4} className="px-3 py-2 text-xs">
                      TOTAL
                    </td>
                    <td className="px-3 py-2 text-xs">{fmt(totalGross)}</td>
                    <td className="px-3 py-2 text-xs text-[#F4ABBE]">
                      {fmt(totalComm)}
                    </td>
                    <td className="px-3 py-2 text-xs text-green-400">
                      {fmt(totalNet)}
                    </td>
                  </tr>
                </tbody>
              </table>
              {/* Signature */}
              <div className="flex justify-between mt-8 pt-4 border-t border-[rgba(232,130,154,0.1)]">
                <div className="text-center">
                  <div className="w-32 border-b border-[#1A1A1A] mb-1" />
                  <p className="text-xs text-[#9B7B88]">BeautyLink Platform</p>
                </div>
                <div className="text-center">
                  <div className="w-32 border-b border-[#1A1A1A] mb-1" />
                  <p className="text-xs text-[#9B7B88]">
                    {sellerProfile.ownerName}
                  </p>
                  <p className="text-xs text-[#9B7B88]">{sellerProfile.name}</p>
                </div>
              </div>
            </div>
            <div className="px-8 pb-6 flex justify-end gap-3">
              <Btn variant="secondary" onClick={() => setShowPDF(false)}>
                Tutup
              </Btn>
              <Btn onClick={() => window.print()}>
                <FileText size={14} /> Cetak / Simpan PDF
              </Btn>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            t: "Laporan Penjualan Bulanan",
            d: `${completedOrders.length} transaksi selesai · Juli 2024`,
            icon: <FileText size={20} />,
            action: () => setShowPDF(true),
          },
          {
            t: "Laporan Komisi Platform",
            d: `Total komisi 10%: ${fmt(totalComm)}`,
            icon: <DollarSign size={20} />,
            action: () => setShowPDF(true),
          },
          {
            t: "Laporan Jadwal Booking",
            d: `${orders.length} total booking`,
            icon: <Calendar size={20} />,
            action: () => setSection("jadwal"),
          },
          {
            t: "Laporan Kinerja Layanan",
            d: `${services.length} layanan aktif · Rating avg ${(services.reduce((s: any, p: any) => s + p.rating, 0) / Math.max(1, services.length)).toFixed(1)}⭐`,
            icon: <TrendingUp size={20} />,
            action: () => setSection("kelola"),
          },
        ].map(({ t, d, icon, action }) => (
          <div
            key={t}
            className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-sm flex items-start gap-4"
          >
            <div className="w-12 h-12 bg-[#FFF0F5] rounded-xl flex items-center justify-center text-[#E8829A] shrink-0">
              {icon}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-[#1A1A1A] mb-1">{t}</p>
              <p className="text-sm text-[#9B7B88] mb-3">{d}</p>
              <Btn variant="outline" size="sm" onClick={action}>
                <FileText size={12} /> Export PDF
              </Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
