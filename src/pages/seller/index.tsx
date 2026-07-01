import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { X, Check, Wallet, Plus, CheckCircle, AlertCircle } from "lucide-react";

import { fmt } from "../../utils/formatters";
import { Btn, Badge, Inp } from "../../components/ui/custom";
import { useSellerData } from "../../features/seller/contexts/SellerDataContext";

export function PendapatanPage(props: any) {
  const {
    completedOrders = [],
    totalGross = 0,
    totalNet = 0,
    totalComm = 0,
  } = props;
  const { withdrawals, bankAccounts } = useSellerData();
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState("");
  const [selAcct, setSelAcct] = useState<number>(1);
  const [withdrawDone, setWithdrawDone] = useState(false);
  const [showAddBank, setShowAddBank] = useState(false);
  const [bankAccts, setBankAccts] = useState(bankAccounts || []);
  const [newBank, setNewBank] = useState({ bank: "", acct: "", name: "" });
  const [withdrawHistory, setWithdrawHistory] = useState<any[]>([]);
  useEffect(() => {
    setWithdrawHistory(withdrawals || []);
  }, [withdrawals]);

  // Calculate dynamic monthly revenue data for chart
  const monthlyRevenue = completedOrders.reduce((acc: any, o: any) => {
    const d = new Date(o.date || o.created_at);
    if (!isNaN(d.getTime())) {
      const month = d.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
      if (!acc[month]) acc[month] = { m: month, gross: 0, net: 0, comm: 0 };
      acc[month].gross += o.gross;
      acc[month].net += o.net;
      acc[month].comm += o.gross - o.net;
    }
    return acc;
  }, {});

  const chartData = Object.values(monthlyRevenue).reverse(); // Reverse if orders are sorted descending

  const withdrawn = withdrawHistory.reduce((s, w) => s + w.amount, 0);
  const balance = totalNet - withdrawn; // actual withdrawable balance

  const handleWithdraw = () => {
    const amt = parseInt(amount);
    if (!amount || amt < 100000 || amt > balance) return;
    const acct = bankAccts.find((a) => a.id === selAcct);
    setWithdrawHistory((prev) => [
      {
        id: `WD-${String(Date.now()).slice(-4)}`,
        date: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        amount: amt,
        bank: acct?.bank || "",
        acct: acct?.acct || "",
        status: "pending",
      },
      ...prev,
    ]);
    setWithdrawDone(true);
  };
  const resetWithdraw = () => {
    setShowWithdraw(false);
    setWithdrawDone(false);
    setAmount("");
  };
  const addBank = () => {
    if (!newBank.bank || !newBank.acct || !newBank.name) return;
    setBankAccts((prev) => [
      ...prev,
      { id: prev.length + 1, ...newBank, label: newBank.bank, primary: false },
    ]);
    setNewBank({ bank: "", acct: "", name: "" });
    setShowAddBank(false);
  };

  const banks = [
    { id: "bca", label: "BCA", icon: "🏦" },
    { id: "mandiri", label: "Mandiri", icon: "🏦" },
    { id: "bni", label: "BNI", icon: "🏦" },
    { id: "bri", label: "BRI", icon: "🏦" },
    { id: "gopay", label: "GoPay", icon: "💚" },
    { id: "ovo", label: "OVO", icon: "💜" },
  ];

  return (
    <div className="max-w-3xl">
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">
        Pendapatan
      </h1>

      {/* Financial summary — 4 key figures */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          {
            label: "Total Pendapatan",
            val: fmt(totalGross),
            icon: "📊",
            note: "Gross (sebelum komisi)",
            color: "text-[#1A1A1A]",
          },
          {
            label: "Saldo Tersedia",
            val: fmt(Math.max(0, balance)),
            icon: "✅",
            note: "Dapat ditarik sekarang",
            color: "text-green-600",
          },
          {
            label: "Sudah Ditarik",
            val: fmt(withdrawn),
            icon: "🏦",
            note: "Total pernah ditarik",
            color: "text-blue-600",
          },
          {
            label: "Sisa Saldo Bersih",
            val: fmt(Math.max(0, totalNet - withdrawn)),
            icon: "💰",
            note: "Bersih setelah komisi 10%",
            color: "text-[#E8829A]",
          },
        ].map(({ label, val, icon, note, color }) => (
          <div
            key={label}
            className="bg-white rounded-2xl p-4 border border-[rgba(232,130,154,0.08)] shadow-sm"
          >
            <p className="text-xl mb-1">{icon}</p>
            <p className={`font-bold text-xl ${color}`}>{val}</p>
            <p className="text-xs font-semibold text-[#1A1A1A] mt-0.5">
              {label}
            </p>
            <p className="text-xs text-[#9B7B88] mt-0.5">{note}</p>
          </div>
        ))}
      </div>

      {/* Tarik Dana button */}
      <div className="bg-gradient-to-r from-[#E8829A] to-[#c45a78] rounded-2xl p-5 flex items-center justify-between mb-5">
        <div>
          <p className="text-white font-bold text-lg">Tarik Pendapatan</p>
          <p className="text-white/70 text-sm mt-0.5">
            Saldo tersedia:{" "}
            <span className="font-bold text-white">
              {fmt(Math.max(0, balance))}
            </span>
          </p>
          <p className="text-white/60 text-xs mt-0.5">
            Min. Rp 100.000 · Proses 1–3 hari kerja
          </p>
        </div>
        <Btn
          className="!bg-white !text-[#E8829A] hover:!bg-white/90 shrink-0"
          size="md"
          onClick={() => {
            if (bankAccts.length === 0) {
              setShowAddBank(true);
            } else {
              setShowWithdraw(true);
            }
          }}
        >
          <Wallet size={16} /> Tarik Dana
        </Btn>
      </div>
      {bankAccts.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-start gap-3">
          <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-700">
            Tambahkan rekening bank terlebih dahulu sebelum melakukan penarikan
            dana.
          </p>
        </div>
      )}

      {/* Withdraw modal */}
      {showWithdraw && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(232,130,154,0.1)]">
              <p className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A]">
                Tarik Pendapatan
              </p>
              <button
                onClick={resetWithdraw}
                className="text-[#9B7B88] hover:text-[#E8829A]"
              >
                <X size={18} />
              </button>
            </div>
            {!withdrawDone ? (
              <div className="p-6 space-y-5">
                {/* Step indicator */}
                <div className="flex items-center gap-2 text-xs text-[#9B7B88] bg-[#FFF8FC] rounded-xl px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${selAcct ? "bg-[#E8829A] text-white" : "bg-[#FFF0F5] text-[#E8829A] border border-[#E8829A]"}`}
                    >
                      {selAcct ? <Check size={11} /> : "1"}
                    </span>
                    <span>Pilih Rekening</span>
                  </div>
                  <div className="flex-1 h-px bg-[rgba(232,130,154,0.2)]" />
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${selAcct && amount ? "bg-[#E8829A] text-white" : "bg-[#FFF0F5] text-[#9B7B88] border border-gray-200"}`}
                    >
                      2
                    </span>
                    <span>Isi Nominal</span>
                  </div>
                  <div className="flex-1 h-px bg-[rgba(232,130,154,0.2)]" />
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold bg-[#FFF0F5] text-[#9B7B88] border border-gray-200">
                      3
                    </span>
                    <span>Konfirmasi</span>
                  </div>
                </div>

                {/* Step 1: Select bank account */}
                <div>
                  <p className="text-sm font-semibold text-[#1A1A1A] mb-2">
                    ① Pilih Rekening Tujuan
                  </p>
                  <div className="space-y-2">
                    {bankAccts.map((a) => (
                      <label
                        key={a.id}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${selAcct === a.id ? "border-[#E8829A] bg-[#FFF0F5]" : "border-[rgba(232,130,154,0.15)] hover:border-[#E8829A]"}`}
                      >
                        <input
                          type="radio"
                          name="acct"
                          checked={selAcct === a.id}
                          onChange={() => setSelAcct(a.id)}
                          className="accent-[#E8829A]"
                        />
                        <div className="w-8 h-8 bg-[#E8829A] rounded-lg flex items-center justify-center text-white text-xs font-bold">
                          {a.bank[0]}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-[#1A1A1A]">
                            {a.bank} · {a.acct}
                          </p>
                          <p className="text-xs text-[#9B7B88]">
                            a.n. {a.name}
                          </p>
                        </div>
                        {a.primary && (
                          <Badge className="bg-[#E8829A] text-white text-xs">
                            Utama
                          </Badge>
                        )}
                      </label>
                    ))}
                    <button
                      onClick={() => setShowAddBank(!showAddBank)}
                      className="w-full flex items-center gap-2 p-3 rounded-xl border border-dashed border-[rgba(232,130,154,0.3)] text-sm text-[#E8829A] hover:bg-[#FFF0F5] transition-colors"
                    >
                      <Plus size={14} /> Tambah Rekening Baru
                    </button>
                  </div>
                  {showAddBank && (
                    <div className="mt-3 p-4 bg-[#FFF8FC] rounded-xl border border-[rgba(232,130,154,0.15)] space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        {banks.map((b) => (
                          <button
                            key={b.id}
                            onClick={() =>
                              setNewBank((n) => ({ ...n, bank: b.label }))
                            }
                            className={`flex items-center gap-1.5 p-2.5 rounded-xl border text-xs font-medium transition-all ${newBank.bank === b.label ? "border-[#E8829A] bg-[#FFF0F5] text-[#E8829A]" : "border-[rgba(232,130,154,0.2)] text-[#9B7B88]"}`}
                          >
                            <span>{b.icon}</span>
                            {b.label}
                          </button>
                        ))}
                      </div>
                      <Inp
                        placeholder="Nomor rekening / nomor HP"
                        value={newBank.acct}
                        onChange={(v) => setNewBank((n) => ({ ...n, acct: v }))}
                      />
                      <Inp
                        placeholder="Nama pemilik rekening"
                        value={newBank.name}
                        onChange={(v) => setNewBank((n) => ({ ...n, name: v }))}
                      />
                      <Btn
                        size="sm"
                        className="w-full justify-center"
                        onClick={addBank}
                      >
                        Simpan Rekening
                      </Btn>
                    </div>
                  )}
                </div>
                {/* Step 2: Enter amount — only enabled after bank selected */}
                <div
                  className={`${!selAcct ? "opacity-50 pointer-events-none" : ""}`}
                >
                  <p className="text-sm font-semibold text-[#1A1A1A] mb-2">
                    ② Masukkan Nominal Penarikan
                  </p>
                  {!selAcct && (
                    <p className="text-xs text-amber-600 mb-2">
                      ← Pilih rekening dulu di atas
                    </p>
                  )}
                  <div className="p-3 bg-[#FFF0F5] rounded-xl flex items-center justify-between mb-3">
                    <span className="text-sm text-[#9B7B88]">
                      Saldo tersedia
                    </span>
                    <span className="font-bold text-[#E8829A]">
                      {fmt(Math.max(0, balance))}
                    </span>
                  </div>
                  <div className="relative mb-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9B7B88] text-sm font-medium">
                      Rp
                    </span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Min. Rp 100.000"
                      min={100000}
                      max={Math.max(0, balance)}
                      className="w-full bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E8829A]"
                    />
                  </div>
                  <div className="flex gap-2 mb-3">
                    {[500000, 1000000, 3000000, Math.max(0, balance)].map(
                      (v, i) => (
                        <button
                          key={i}
                          onClick={() => setAmount(String(v))}
                          className="flex-1 text-xs py-1.5 rounded-lg bg-[#FFF0F5] text-[#E8829A] hover:bg-[#E8829A] hover:text-white transition-all font-medium"
                        >
                          {v === Math.max(0, balance)
                            ? "Semua"
                            : `${(v / 1000000).toFixed(v < 1000000 ? 1 : 0)}Jt`}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {/* Step 3: Summary + Confirm */}
                {selAcct && amount && parseInt(amount) >= 100000 && (
                  <div>
                    <p className="text-sm font-semibold text-[#1A1A1A] mb-2">
                      ③ Konfirmasi Penarikan
                    </p>
                    <div className="bg-[#FFF0F5] rounded-xl p-4 space-y-2 text-sm mb-3">
                      <div className="flex justify-between text-[#9B7B88]">
                        <span>Rekening tujuan</span>
                        <span className="text-[#1A1A1A] font-medium">
                          {bankAccts.find((a) => a.id === selAcct)?.bank} ·{" "}
                          {bankAccts.find((a) => a.id === selAcct)?.acct}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#9B7B88]">
                        <span>Atas nama</span>
                        <span className="text-[#1A1A1A]">
                          {bankAccts.find((a) => a.id === selAcct)?.name}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#9B7B88]">
                        <span>Jumlah ditarik</span>
                        <span className="text-[#1A1A1A] font-semibold">
                          {fmt(parseInt(amount))}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#9B7B88]">
                        <span>Biaya admin</span>
                        <span className="text-green-600 font-medium">
                          Gratis
                        </span>
                      </div>
                      <div className="flex justify-between font-bold border-t border-[rgba(232,130,154,0.15)] pt-2 mt-2">
                        <span className="text-[#1A1A1A]">
                          Diterima di rekening
                        </span>
                        <span className="text-[#E8829A] text-base">
                          {fmt(parseInt(amount))}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-[#9B7B88] bg-[#FFF8FC] rounded-xl p-3 flex items-start gap-2 mb-3">
                      <AlertCircle
                        size={12}
                        className="text-[#E8829A] shrink-0 mt-0.5"
                      />
                      Proses 1–3 hari kerja setelah disetujui admin. Dana
                      langsung masuk ke rekening yang dipilih.
                    </div>
                    <Btn
                      className="w-full justify-center"
                      size="lg"
                      disabled={
                        !amount ||
                        parseInt(amount) < 100000 ||
                        parseInt(amount) > Math.max(0, balance)
                      }
                      onClick={handleWithdraw}
                    >
                      <Wallet size={16} /> Ajukan Penarikan{" "}
                      {fmt(parseInt(amount) || 0)}
                    </Btn>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-500" />
                </div>
                <p className="font-['Playfair_Display',serif] text-xl font-bold text-[#1A1A1A] mb-2">
                  Permintaan Terkirim!
                </p>
                <p className="text-sm text-[#9B7B88] mb-1">
                  Penarikan{" "}
                  <span className="font-bold text-[#E8829A]">
                    {fmt(parseInt(amount))}
                  </span>{" "}
                  sedang diproses admin.
                </p>
                <p className="text-xs text-[#9B7B88] mb-1">
                  Tujuan:{" "}
                  <strong>
                    {bankAccts.find((a) => a.id === selAcct)?.bank}
                  </strong>{" "}
                  · {bankAccts.find((a) => a.id === selAcct)?.acct}
                </p>
                <p className="text-xs text-[#9B7B88] mb-6">
                  Estimasi masuk: 1–3 hari kerja.
                </p>
                <Btn
                  variant="secondary"
                  className="w-full justify-center"
                  onClick={resetWithdraw}
                >
                  Tutup
                </Btn>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        {[
          { l: "Total Pendapatan Kotor", v: fmt(totalGross), icon: "📈" },
          { l: "Biaya Platform (10%)", v: fmt(totalComm), icon: "🏷️" },
          { l: "Pendapatan Bersih", v: fmt(totalNet), icon: "💰" },
          { l: "Sudah Ditarik", v: fmt(withdrawn), icon: "🏦" },
          { l: "Saldo Tersedia", v: fmt(Math.max(0, balance)), icon: "✅" },
          {
            l: "Sedang Diproses",
            v: fmt(
              withdrawHistory
                .filter((w) => w.status === "pending")
                .reduce((s, w) => s + w.amount, 0),
            ),
            icon: "⏳",
          },
        ].map(({ l, v, icon }) => (
          <div
            key={l}
            className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]"
          >
            <p className="text-xl mb-1">{icon}</p>
            <p className="text-xs text-[#9B7B88] mb-1">{l}</p>
            <p className="font-bold text-[#1A1A1A] text-xl">{v}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] mb-5">
        <h3 className="font-semibold text-[#1A1A1A] mb-4">
          Rincian Pendapatan Bulanan
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, bottom: 5, left: 0 }}
          >
            <defs>
              <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E8829A" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#E8829A" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorComm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f4acbc" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#f4acbc" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="rgba(232,130,154,0.1)"
              vertical={false}
            />
            <XAxis
              dataKey="m"
              tick={{ fontSize: 12, fill: "#9B7B88", fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              tickMargin={12}
            />
            <YAxis
              tickFormatter={(v) => `Rp${(v / 1000000).toFixed(v < 1000000 ? 1 : 0)}Jt`}
              tick={{ fontSize: 11, fill: "#9B7B88", fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              tickMargin={12}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-4 rounded-2xl border border-[rgba(232,130,154,0.15)] shadow-lg">
                      <p className="font-bold text-[#1A1A1A] mb-3">{label}</p>
                      <div className="space-y-2">
                        {payload.map((entry, index) => (
                          <div key={index} className="flex items-center justify-between gap-6 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="text-[#9B7B88] font-medium">{entry.name}</span>
                            </div>
                            <span className="font-bold text-[#1A1A1A]">{fmt(entry.value as number)}</span>
                          </div>
                        ))}
                        <div className="pt-2 mt-2 border-t border-[rgba(232,130,154,0.1)] flex items-center justify-between gap-6 text-sm">
                          <span className="text-[#1A1A1A] font-semibold">Total Kotor</span>
                          <span className="font-bold text-[#E8829A]">{fmt((payload[0].payload.gross) as number)}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="net"
              name="Pendapatan Bersih (90%)"
              stroke="#E8829A"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorNet)"
              activeDot={{ r: 6, fill: "#E8829A", stroke: "#FFF", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="comm"
              name="Potongan Komisi (10%)"
              stroke="#f4acbc"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorComm)"
              strokeDasharray="4 4"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Transaction history */}
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] overflow-hidden">
        <div className="px-5 py-3.5 bg-[#FFF8FC] border-b border-[rgba(232,130,154,0.08)] flex items-center justify-between">
          <p className="font-semibold text-[#1A1A1A] text-sm">
            Riwayat Transaksi
          </p>
          <Btn variant="ghost" size="sm">
            Ekspor CSV
          </Btn>
        </div>
        {completedOrders.length === 0 && (
          <div className="text-center text-[#9B7B88] text-sm py-6">
            Belum ada transaksi.
          </div>
        )}
        {completedOrders.map((o: any) => (
          <div
            key={o.id}
            className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(232,130,154,0.06)] last:border-0 hover:bg-[#FFF8FC] transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-[#1A1A1A]">{o.svc}</p>
              <p className="text-xs text-[#9B7B88]">
                {o.customer} · {o.date}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-green-600 text-sm">+{fmt(o.net)}</p>
              <p className="text-xs text-[#9B7B88]">
                komisi -{fmt(o.gross - o.net)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Withdrawal History */}
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] overflow-hidden">
        <div className="px-5 py-3.5 bg-[#FFF8FC] border-b border-[rgba(232,130,154,0.08)]">
          <p className="font-semibold text-[#1A1A1A] text-sm">
            Riwayat Penarikan
          </p>
        </div>
        {withdrawHistory.length === 0 && (
          <p className="text-center text-sm text-[#9B7B88] py-6">
            Belum ada riwayat penarikan
          </p>
        )}
        {withdrawHistory.map((w) => (
          <div
            key={w.id}
            className="flex items-center justify-between px-5 py-3.5 border-b border-[rgba(232,130,154,0.06)] last:border-0 hover:bg-[#FFF8FC]"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-[#1A1A1A]">
                  Tarik Dana → {w.bank}
                </p>
                <Badge
                  className={
                    w.status === "completed"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }
                >
                  {w.status === "completed" ? "Selesai" : "Diproses"}
                </Badge>
              </div>
              <p className="text-xs text-[#9B7B88]">
                {w.acct} · {w.date} · Ref: {w.id}
              </p>
            </div>
            <p className="font-bold text-[#E8829A] text-sm">-{fmt(w.amount)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
