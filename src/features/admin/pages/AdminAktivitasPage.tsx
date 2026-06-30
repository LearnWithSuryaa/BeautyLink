import {
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Badge } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";

export function AdminAktivitasPage(props: any) {
  const { DAILY_STATS, ACTIVITY_LOG } = props;

  return (
    <>
      <div>
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-2">
          Log Aktivitas
        </h1>
        <p className="text-sm text-[#9B7B88] mb-5">
          Semua transaksi, penarikan, dan aktivitas keuangan platform
        </p>

        {/* Daily chart — fixed dataKeys: orders, gmv */}
        <div className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] mb-5">
          <p className="font-semibold text-[#1A1A1A] mb-4">
            Aktivitas Harian (7 Hari Terakhir)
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

        {/* Activity feed — uses correct field names from context: flow, icon, title, desc, date, time, ref, amount */}
        <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[rgba(232,130,154,0.08)]">
            <p className="font-semibold text-[#1A1A1A]">Riwayat Aktivitas</p>
          </div>
          <div className="divide-y divide-[rgba(232,130,154,0.06)]">
            {ACTIVITY_LOG.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#9B7B88]">
                Belum ada aktivitas
              </div>
            ) : (
              ACTIVITY_LOG.map((a: any) => (
                <div
                  key={a.id}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-[#FFF8FC] transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${a.flow === "in" ? "bg-green-50" : "bg-red-50"}`}
                  >
                    {a.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A1A]">
                      {a.title}
                    </p>
                    <p className="text-xs text-[#9B7B88]">{a.desc}</p>
                    <p className="text-xs text-[#9B7B88] mt-0.5">
                      {a.date} · {a.time} ·{" "}
                      <span className="font-mono">{a.ref}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-bold text-sm ${a.flow === "in" ? "text-green-600" : "text-red-500"}`}
                    >
                      {a.flow === "in" ? "+" : ""}
                      {fmt(Math.abs(a.amount))}
                    </p>
                    <Badge
                      className={
                        a.flow === "in"
                          ? "bg-green-100 text-green-700 text-xs"
                          : "bg-red-100 text-red-600 text-xs"
                      }
                    >
                      {a.flow === "in" ? "Masuk" : "Keluar"}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
