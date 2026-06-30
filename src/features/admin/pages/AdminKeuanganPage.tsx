import {
  Sparkles,
  DollarSign,
  Wallet,
  TrendingUp,
  Users,
  FileText,
} from "lucide-react";
import { Badge, Btn } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";

export function AdminKeuanganPage(props: any) {
  const {
    SELLER_ORDERS,
    BOOKKEEPING,
    WITHDRAWAL_REQUESTS,
    PLATFORM_SETTINGS,
    ledgerFilter,
    setLedgerFilter,
    catFilter,
    setCatFilter,
    dateFilter,
    setDateFilter,
    showPDFExport,
    setShowPDFExport,
  } = props;

  const CATS = ["all", "Komisi", "Withdrawal", "Operasional"];
  const filteredLedger = BOOKKEEPING.filter(
    (b: any) => ledgerFilter === "all" || b.type === ledgerFilter,
  )
    .filter((b: any) => catFilter === "all" || b.cat === catFilter)
    .filter((b: any) => !dateFilter || b.date.includes(dateFilter));

  const totalIncome = BOOKKEEPING.filter(
    (b: any) => b.type === "income",
  ).reduce((s: any, b: any) => s + b.amount, 0);
  const totalExpense = BOOKKEEPING.filter(
    (b: any) => b.type === "expense",
  ).reduce((s: any, b: any) => s + Math.abs(b.amount), 0);
  const netCashFlow = totalIncome - totalExpense;

  // Dynamic KPIs from real data
  const commissionRate = Number(PLATFORM_SETTINGS?.commission_rate || 10);
  const completedOrders = SELLER_ORDERS.filter(
    (o: any) => o.status === "completed",
  );
  const totalGMV = completedOrders.reduce(
    (s: number, o: any) => s + (o.gross || 0),
    0,
  );
  const totalComm = completedOrders.reduce(
    (s: number, o: any) => s + (o.commission || o.gross - o.net || 0),
    0,
  );
  const totalPayout = totalGMV - totalComm;
  const totalWithdrawn = WITHDRAWAL_REQUESTS.filter(
    (w: any) => w.status === "approved",
  ).reduce((s: number, w: any) => s + (w.amount || 0), 0);
  const platformBalance = totalComm - totalWithdrawn;

  // Current period label
  const currentPeriod = new Date().toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      {/* ── Page header + Export PDF ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
            Keuangan Platform
          </h1>
          <p className="text-sm text-[#9B7B88] mt-0.5">
            Ringkasan, arus kas, dan buku besar terintegrasi
          </p>
        </div>
        <Btn onClick={() => setShowPDFExport(true)} className="print:hidden">
          <FileText size={14} /> Ekspor PDF
        </Btn>
      </div>

      {/* PDF Export Modal */}
      {showPDFExport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="px-8 pt-8 pb-4 border-b-2 border-[#E8829A]">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-[#E8829A] rounded-lg flex items-center justify-center">
                      <Sparkles size={14} className="text-white" />
                    </div>
                    <span className="font-['Playfair_Display',serif] text-lg font-bold">
                      BeautyLink Admin
                    </span>
                  </div>
                  <p className="text-xs text-[#9B7B88]">
                    Laporan Keuangan Platform
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wide">
                    LAPORAN KEUANGAN
                  </p>
                  <p className="text-xs text-[#9B7B88] mt-1">
                    Periode: {currentPeriod}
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
            <div className="p-6 space-y-5">
              {/* Summary — dynamic */}
              <div>
                <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-3">
                  Ringkasan Keuangan
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Total GMV", fmt(totalGMV)],
                    [`Komisi Platform (${commissionRate}%)`, fmt(totalComm)],
                    ["Total Payout Seller", fmt(totalPayout)],
                    ["Saldo Bersih Platform", fmt(platformBalance)],
                  ].map(([l, v]) => (
                    <div
                      key={l}
                      className="p-3 bg-[#FFF8FC] rounded-xl border border-[rgba(232,130,154,0.1)]"
                    >
                      <p className="text-xs text-[#9B7B88]">{l}</p>
                      <p className="font-bold text-[#1A1A1A] mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* Cash flow — dynamic */}
              <div>
                <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-3">
                  Arus Kas ({currentPeriod})
                </p>
                <div className="space-y-2 text-sm">
                  {[
                    ["Arus Masuk – Komisi", fmt(totalIncome), "text-green-600"],
                    [
                      " Arus Keluar – Payout Seller",
                      `-${fmt(totalExpense)}`,
                      "text-red-500",
                    ],
                    [
                      "Net Cash Flow",
                      `${netCashFlow >= 0 ? "+" : ""}${fmt(netCashFlow)}`,
                      `${netCashFlow >= 0 ? "text-[#E8829A]" : "text-red-500"} font-bold`,
                    ],
                  ].map(([l, v, c]) => (
                    <div key={l} className="flex justify-between">
                      <span className="text-[#9B7B88]">{l}</span>
                      <span className={c as string}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              {/* Ledger */}
              <div>
                <p className="text-xs font-bold text-[#9B7B88] uppercase tracking-widest mb-3">
                  Buku Besar ({filteredLedger.length} transaksi
                  {catFilter !== "all" ? ` · ${catFilter}` : ""})
                </p>
                <table className="w-full text-xs border border-[rgba(232,130,154,0.15)] rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-[#1A1A1A] text-white">
                      {[
                        "Tgl",
                        "Keterangan",
                        "Kat.",
                        "Debit",
                        "Kredit",
                        "Saldo",
                      ].map((h: any) => (
                        <th
                          key={h}
                          className="px-3 py-2 text-left font-semibold"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLedger.map((b: any, i: any) => (
                      <tr
                        key={i}
                        className={`border-b border-[rgba(232,130,154,0.08)] ${i % 2 === 1 ? "bg-[#FFF8FC]" : ""}`}
                      >
                        <td className="px-3 py-1.5 text-[#9B7B88]">{b.date}</td>
                        <td className="px-3 py-1.5 max-w-[160px] truncate">
                          {b.desc}
                        </td>
                        <td className="px-3 py-1.5">{b.cat}</td>
                        <td className="px-3 py-1.5 font-semibold text-green-600">
                          {b.type === "income" ? fmt(b.amount) : "—"}
                        </td>
                        <td className="px-3 py-1.5 font-semibold text-red-500">
                          {b.type === "expense" ? fmt(Math.abs(b.amount)) : "—"}
                        </td>
                        <td className="px-3 py-1.5 font-bold">{fmt(b.bal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end gap-3 pt-2 print:hidden">
                <Btn
                  variant="secondary"
                  onClick={() => setShowPDFExport(false)}
                >
                  Tutup
                </Btn>
                <Btn onClick={() => window.print()}>
                  <FileText size={14} /> Cetak / Simpan PDF
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 1. RINGKASAN KEUANGAN — dynamic ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            l: "Total GMV",
            v: fmt(totalGMV),
            sub: "Kumulatif",
            icon: <TrendingUp size={18} />,
            c: "bg-purple-50 text-purple-600",
          },
          {
            l: `Komisi Platform (${commissionRate}%)`,
            v: fmt(totalComm),
            sub: "Pendapatan BeautyLink",
            icon: <DollarSign size={18} />,
            c: "bg-green-50 text-green-600",
          },
          {
            l: "Total Payout Seller",
            v: fmt(totalPayout),
            sub: `${100 - commissionRate}% dari GMV`,
            icon: <Users size={18} />,
            c: "bg-blue-50 text-blue-600",
          },
          {
            l: "Saldo Bersih Platform",
            v: fmt(platformBalance),
            sub: "Net Balance",
            icon: <Wallet size={18} />,
            c: "bg-[#FFF0F5] text-[#E8829A]",
          },
        ].map(({ l, v, sub, icon, c }) => (
          <div
            key={l}
            className="bg-white rounded-2xl p-4 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${c}`}
            >
              {icon}
            </div>
            <p className="font-bold text-[#1A1A1A] text-xl leading-tight">
              {v}
            </p>
            <p className="text-xs text-[#9B7B88] mt-0.5">{l}</p>
            <p className="text-xs text-[#E8829A] font-medium mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* ── 2. RINGKASAN ARUS KAS — dynamic ── */}
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] overflow-hidden mb-6">
        <div className="px-5 py-3.5 border-b border-[rgba(232,130,154,0.08)] flex items-center justify-between">
          <div>
            <p className="font-semibold text-[#1A1A1A]">Ringkasan Arus Kas</p>
            <p className="text-xs text-[#9B7B88] mt-0.5">{currentPeriod}</p>
          </div>
          <Badge
            className={`${netCashFlow >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"} px-3 py-1.5 font-bold`}
          >
            Net {netCashFlow >= 0 ? "+" : ""}
            {fmt(netCashFlow)}
          </Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-[rgba(232,130,154,0.08)]">
          {[
            {
              label: "Arus Masuk",
              sub: "Komisi platform",
              val: fmt(totalIncome),
              sign: "+",
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "Arus Keluar",
              sub: "Penarikan & Ops",
              val: fmt(totalExpense),
              sign: "−",
              color: "text-red-500",
              bg: "bg-red-50",
            },
            {
              label: "Net Cash Flow",
              sub: "Sisa periode ini",
              val: fmt(Math.abs(netCashFlow)),
              sign: netCashFlow >= 0 ? "+" : "−",
              color: "text-[#E8829A]",
              bg: "bg-[#FFF0F5]",
            },
          ].map(({ label, sub, val, sign, color, bg }) => (
            <div key={label} className={`p-4 ${bg}/30`}>
              <p className="text-xs text-[#9B7B88] mb-1">{label}</p>
              <p className={`font-bold text-lg ${color}`}>
                {sign}
                {val}
              </p>
              <p className="text-xs text-[#9B7B88] mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3. BUKU BESAR / RIWAYAT TRANSAKSI ── */}
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] overflow-hidden">
        {/* Table header + filters */}
        <div className="px-5 py-3.5 border-b border-[rgba(232,130,154,0.08)] bg-[#FFF8FC]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold text-[#1A1A1A]">
                Buku Besar (General Ledger)
              </p>
              <p className="text-xs text-[#9B7B88] mt-0.5">
                {filteredLedger.length} transaksi ditampilkan
              </p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              {/* Date filter */}
              <input
                type="text"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                placeholder="Filter tanggal (cth: Jul)"
                className="bg-white border border-[rgba(232,130,154,0.2)] rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#E8829A] w-36"
              />
              {/* Category filter */}
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="bg-white border border-[rgba(232,130,154,0.2)] rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] focus:outline-none"
              >
                {CATS.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "Semua Kategori" : c}
                  </option>
                ))}
              </select>
              {/* Type filter */}
              <div className="flex rounded-lg overflow-hidden border border-[rgba(232,130,154,0.2)]">
                {(
                  [
                    ["all", "Semua"],
                    ["income", "Masuk"],
                    ["expense", "Keluar"],
                  ] as const
                ).map(([v, l]) => (
                  <button
                    key={v}
                    onClick={() => setLedgerFilter(v)}
                    className={`px-3 py-1.5 text-xs font-medium transition-all ${ledgerFilter === v ? "bg-[#E8829A] text-white" : "bg-white text-[#9B7B88] hover:bg-[#FFF0F5]"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {(ledgerFilter !== "all" ||
                catFilter !== "all" ||
                dateFilter) && (
                <button
                  onClick={() => {
                    setLedgerFilter("all");
                    setCatFilter("all");
                    setDateFilter("");
                  }}
                  className="text-xs text-[#E8829A] font-medium hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Ledger table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(232,130,154,0.08)]">
                {[
                  "Tanggal",
                  "Keterangan",
                  "Kategori",
                  "Debit (Masuk)",
                  "Kredit (Keluar)",
                  "Saldo",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-bold text-[#9B7B88] uppercase tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredLedger.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-[#9B7B88]"
                  >
                    Tidak ada transaksi yang cocok dengan filter
                  </td>
                </tr>
              ) : (
                filteredLedger.map((b: any, i: any) => (
                  <tr
                    key={i}
                    className={`border-b border-[rgba(232,130,154,0.05)] hover:bg-[#FFF8FC] transition-colors ${i % 2 === 1 ? "bg-[#FFFBFC]" : ""}`}
                  >
                    <td className="px-4 py-3 text-xs text-[#9B7B88] whitespace-nowrap font-medium">
                      {b.date}
                    </td>
                    <td className="px-4 py-3 text-sm text-[#1A1A1A] max-w-xs">
                      <p className="truncate">{b.desc}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          b.cat === "Komisi"
                            ? "bg-[#FFF0F5] text-[#E8829A]"
                            : b.cat === "Withdrawal"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                        }
                      >
                        {b.cat}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {b.type === "income" ? (
                        <span className="text-sm font-semibold text-green-600">
                          +{fmt(b.amount)}
                        </span>
                      ) : (
                        <span className="text-sm text-[#9B7B88]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {b.type === "expense" ? (
                        <span className="text-sm font-semibold text-red-500">
                          -{fmt(Math.abs(b.amount))}
                        </span>
                      ) : (
                        <span className="text-sm text-[#9B7B88]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-[#1A1A1A]">
                      {fmt(b.bal)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredLedger.length > 0 && (
              <tfoot>
                <tr className="bg-white">
                  <td
                    colSpan={3}
                    className="px-4 py-3 text-xs font-bold text-[#9B7B88] uppercase tracking-wide"
                  >
                    Subtotal ({filteredLedger.length} entri)
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-green-600">
                    +
                    {fmt(
                      filteredLedger
                        .filter((b: any) => b.type === "income")
                        .reduce((s: any, b: any) => s + b.amount, 0),
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-red-500">
                    -
                    {fmt(
                      filteredLedger
                        .filter((b: any) => b.type === "expense")
                        .reduce((s: any, b: any) => s + Math.abs(b.amount), 0),
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-[#E8829A]">
                    {fmt(filteredLedger[filteredLedger.length - 1]?.bal ?? 0)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
