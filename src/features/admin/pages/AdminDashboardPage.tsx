import { DollarSign, Wallet, Shield, TrendingUp } from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { Badge } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";

export function AdminDashboardPage(props: any) {
  const {
    SELLER_ORDERS,
    ADMIN_DATA,
    DAILY_STATS,
    REVENUE_BY_CAT,
    WITHDRAWAL_REQUESTS,
    PLATFORM_SETTINGS
  } = props;

  // Dynamic KPIs from real data
  const commissionRate = Number(PLATFORM_SETTINGS?.commission_rate || 10);
  const completedOrders = SELLER_ORDERS.filter(
    (o: any) => o.status === "completed",
  );
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthOrders = completedOrders.filter((o: any) => {
    if (!o.date) return false;
    const d = new Date(o.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const gmvThisMonth = thisMonthOrders.reduce(
    (s: number, o: any) => s + (o.gross || 0),
    0,
  );
  const commThisMonth = thisMonthOrders.reduce(
    (s: number, o: any) => s + (o.commission || o.gross - o.net || 0),
    0,
  );
  const pendingWithdrawals = WITHDRAWAL_REQUESTS.filter(
    (w: any) => w.status === "pending",
  );
  const pendingWdTotal = pendingWithdrawals.reduce(
    (s: number, w: any) => s + (w.amount || 0),
    0,
  );
  const totalComm = completedOrders.reduce(
    (s: number, o: any) => s + (o.commission || o.gross - o.net || 0),
    0,
  );
  const totalWithdrawn = WITHDRAWAL_REQUESTS.filter(
    (w: any) => w.status === "approved",
  ).reduce((s: number, w: any) => s + (w.amount || 0), 0);
  const platformBalance = totalComm - totalWithdrawn;

  // Previous month for trend
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const prevMonthOrders = completedOrders.filter((o: any) => {
    if (!o.date) return false;
    const d = new Date(o.date);
    return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
  });
  const gmvPrevMonth = prevMonthOrders.reduce(
    (s: number, o: any) => s + (o.gross || 0),
    0,
  );
  const gmvTrend =
    gmvPrevMonth > 0
      ? Math.round(((gmvThisMonth - gmvPrevMonth) / gmvPrevMonth) * 100)
      : 0;

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-5">
          <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
            Dashboard Admin
          </h1>
          <Badge className="bg-[#FFF0F5] text-[#E8829A] px-3 py-1.5">
            Komisi Platform: {commissionRate}%
          </Badge>
        </div>
        {/* KPI cards — dynamic from real data */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {[
            {
              l: "GMV Bulan Ini",
              v: fmt(gmvThisMonth),
              c: "bg-[#FFF0F5] text-[#E8829A]",
              icon: <TrendingUp size={18} />,
              trend:
                gmvTrend >= 0
                  ? `+${gmvTrend}% vs bulan lalu`
                  : `${gmvTrend}% vs bulan lalu`,
            },
            {
              l: "Komisi Diterima",
              v: fmt(commThisMonth),
              c: "bg-green-50 text-green-600",
              icon: <DollarSign size={18} />,
              trend: `${commissionRate}% dari GMV`,
            },
            {
              l: "Penarikan Pending",
              v: fmt(pendingWdTotal),
              c: "bg-amber-50 text-amber-600",
              icon: <Wallet size={18} />,
              trend: `${pendingWithdrawals.length} permintaan`,
            },
            {
              l: "Saldo Platform",
              v: fmt(platformBalance),
              c: "bg-blue-50 text-blue-600",
              icon: <Shield size={18} />,
              trend: "Tersedia dicairkan",
            },
          ].map(({ l, v, c, icon, trend }) => (
            <div
              key={l}
              className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c}`}
              >
                {icon}
              </div>
              <p className="font-bold text-[#1A1A1A] text-xl">{v}</p>
              <p className="text-xs text-[#9B7B88] mt-0.5">{l}</p>
              <p className="text-xs text-green-600 mt-1 font-medium">{trend}</p>
            </div>
          ))}
        </div>
        {/* Revenue trend chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
          <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]">
            <div className="flex items-center justify-between mb-4">
              <p className="font-semibold text-[#1A1A1A]">
                Revenue & Komisi (6 Bulan)
              </p>
              <Badge className="bg-[#FFF0F5] text-[#E8829A] text-xs">
                GMV vs Komisi {commissionRate}%
              </Badge>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={ADMIN_DATA}
                margin={{ top: 5, right: 5, bottom: 5, left: 0 }}
              >
                <defs>
                  <linearGradient
                    id="adminDashPink"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#E8829A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#E8829A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="adminDashGreen"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(232,130,154,0.08)"
                />
                <XAxis
                  dataKey="m"
                  tick={{ fontSize: 11, fill: "#9B7B88" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 1000000).toFixed(0)}Jt`}
                  tick={{ fontSize: 10, fill: "#9B7B88" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: any) => fmt(v)}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid rgba(232,130,154,0.15)",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="rev"
                  stroke="#E8829A"
                  strokeWidth={2}
                  fill="url(#adminDashPink)"
                  name="GMV"
                />
                <Area
                  type="monotone"
                  dataKey="comm"
                  stroke="#22c55e"
                  strokeWidth={2}
                  fill="url(#adminDashGreen)"
                  name={`Komisi ${commissionRate}%`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Revenue by category — dynamic */}
          <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]">
            <p className="font-semibold text-[#1A1A1A] mb-4">
              Revenue per Kategori
            </p>
            <div className="space-y-4">
              {REVENUE_BY_CAT.length === 0 ? (
                <p className="text-sm text-[#9B7B88] text-center py-4">
                  Belum ada data
                </p>
              ) : (
                REVENUE_BY_CAT.map((c: any) => (
                  <div key={c.cat}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-[#1A1A1A]">
                        {c.cat}
                      </span>
                      <span className="text-[#E8829A] font-bold">
                        {fmt(c.comm)}
                      </span>
                    </div>
                    <div className="h-2 bg-[#FFF0F5] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#E8829A] rounded-full"
                        style={{ width: `${c.pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-[#9B7B88] mt-1">
                      <span>{c.orders} pesanan</span>
                      <span>{c.pct}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-[rgba(232,130,154,0.1)]">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-[#1A1A1A]">Total Komisi Bulan Ini</span>
                <span className="text-[#E8829A]">{fmt(commThisMonth)}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Daily activity — fixed dataKeys: gmv, comm */}
        <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]">
          <p className="font-semibold text-[#1A1A1A] mb-4">
            Aktivitas Harian (Minggu Ini)
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart
              data={DAILY_STATS}
              margin={{ top: 5, right: 5, bottom: 5, left: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(232,130,154,0.08)"
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "#9B7B88" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `${(v / 1000000).toFixed(0)}Jt`}
                tick={{ fontSize: 10, fill: "#9B7B88" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v: any) => fmt(v)}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid rgba(232,130,154,0.15)",
                  fontSize: 12,
                }}
              />
              <Bar
                dataKey="gmv"
                fill="#E8829A"
                radius={[4, 4, 0, 0]}
                name="GMV"
              />
              <Bar
                dataKey="comm"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
                name="Komisi"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
