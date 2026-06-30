import {
  Package,
  Wallet,
  Star,
  Calendar,
  AlertCircle,
  Bell,
} from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Badge, Btn, Inp } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";

export function SellerDashboardPage(props: any) {
  const {
    orders = [],
    services = [],
    unreadNotifs = 0,
    totalNet = 0,
    SELLER_REV = [],
    STATUS_STYLE = {},
    STATUS_LBL = {},
    setSection,
  } = props;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
          Dashboard Seller
        </h1>
        {unreadNotifs > 0 && (
          <button
            onClick={() => setSection("notifikasi")}
            className="flex items-center gap-2 bg-[#FFF0F5] text-[#E8829A] text-xs font-semibold px-3 py-1.5 rounded-full border border-[rgba(232,130,154,0.2)]"
          >
            <Bell size={12} />
            {unreadNotifs} notifikasi baru
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[
          {
            l: "Total Pesanan",
            v: String(orders.length),
            icon: <Package size={18} />,
            c: "bg-blue-50 text-blue-600",
          },
          {
            l: "Pendapatan Bersih",
            v: fmt(totalNet),
            icon: <Wallet size={18} />,
            c: "bg-green-50 text-green-600",
          },
          {
            l: "Rating Toko",
            v: `${
              services.filter((s: any) => s.rating > 0).length > 0
                ? (
                    services
                      .filter((s: any) => s.rating > 0)
                      .reduce((sum: number, s: any) => sum + s.rating, 0) /
                    services.filter((s: any) => s.rating > 0).length
                  ).toFixed(1)
                : "0.0"
            } ⭐`,
            icon: <Star size={18} />,
            c: "bg-amber-50 text-amber-600",
          },
          {
            l: "Booking Aktif",
            v: String(
              orders.filter(
                (o: any) => o.status === "confirmed" || o.status === "pending",
              ).length,
            ),
            icon: <Calendar size={18} />,
            c: "bg-[#FFF0F5] text-[#E8829A]",
          },
        ].map(({ l, v, icon, c }) => (
          <div
            key={l}
            className="bg-white rounded-2xl p-4 border border-[rgba(232,130,154,0.08)] shadow-sm"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c}`}
            >
              {icon}
            </div>
            <p className="font-bold text-[#1A1A1A] text-xl">{v}</p>
            <p className="text-xs text-[#9B7B88] mt-0.5">{l}</p>
          </div>
        ))}
      </div>
      <div className="bg-[#FFF0F5] border border-[rgba(232,130,154,0.2)] rounded-xl p-4 mb-5 flex items-start gap-3">
        <AlertCircle size={15} className="text-[#E8829A] shrink-0 mt-0.5" />
        <p className="text-sm text-[#9B7B88]">
          Biaya platform <span className="font-bold text-[#E8829A]">10%</span>{" "}
          dipotong otomatis. Pendapatan bersih = Harga × 90%.
        </p>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-sm mb-5">
        <h3 className="font-semibold text-[#1A1A1A] mb-4">
          Analisis Pendapatan (6 Bulan)
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart
            data={SELLER_REV}
            margin={{ top: 10, right: 5, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="sellerDashPink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E8829A" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#E8829A" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="sellerDashGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(232,130,154,0.08)"
            />
            <XAxis
              dataKey="m"
              tick={{ fontSize: 12, fill: "#9B7B88" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => `${(v / 1000000).toFixed(1)}Jt`}
              tick={{ fontSize: 11, fill: "#9B7B88" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(v: any) => fmt(v)}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgba(232,130,154,0.15)",
              }}
            />
            <Area
              type="monotone"
              dataKey="gross"
              stroke="#E8829A"
              strokeWidth={2}
              fill="url(#sellerDashPink)"
              name="Kotor"
            />
            <Area
              type="monotone"
              dataKey="net"
              stroke="#22c55e"
              strokeWidth={2}
              fill="url(#sellerDashGreen)"
              name="Bersih (90%)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-sm">
        <h3 className="font-semibold text-[#1A1A1A] mb-4">Booking Mendatang</h3>
        {orders
          .filter(
            (o: any) => o.status === "confirmed" || o.status === "pending",
          )
          .map((o: any) => (
            <div
              key={o.id}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF8FC] mb-2 border border-[rgba(232,130,154,0.06)]"
            >
              <div className="w-10 h-10 bg-[#E8829A] rounded-xl flex items-center justify-center text-white font-bold text-sm">
                {o.customer[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#1A1A1A]">
                  {o.customer}
                </p>
                <p className="text-xs text-[#9B7B88]">
                  {o.svc} · {o.date} · {o.time}
                </p>
              </div>
              <p className="font-bold text-[#E8829A] text-sm">{fmt(o.net)}</p>
              <Badge className={STATUS_STYLE[o.status]}>
                {STATUS_LBL[o.status]}
              </Badge>
            </div>
          ))}
      </div>
    </div>
  );
}
