import { Check, XCircle } from "lucide-react";
import { Badge } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";
import { supabase } from "../../../lib/supabase";

export function SellerJadwalPage(props: any) {
  const { orders = [], setOrders, STATUS_STYLE = {}, STATUS_LBL = {} } = props;

  // Update order status in both local state and DB
  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: string,
  ) => {
    setOrders((prev: any) =>
      prev.map((x: any) =>
        x.id === orderId ? { ...x, status: newStatus } : x,
      ),
    );
    try {
      await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);
    } catch (err) {
      console.error("Failed to update order status:", err);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
          Jadwal Booking
        </h1>
        <Badge className="bg-[#FFF0F5] text-[#E8829A] px-3 py-1.5">
          {
            orders.filter(
              (o: any) => o.status === "confirmed" || o.status === "pending",
            ).length
          }{" "}
          aktif
        </Badge>
      </div>
      {/* Summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          ["Semua", orders.length, "bg-gray-50 text-gray-600"],
          [
            "Menunggu",
            orders.filter((o: any) => o.status === "pending").length,
            "bg-amber-50 text-amber-700",
          ],
          [
            "Dikonfirmasi",
            orders.filter((o: any) => o.status === "confirmed").length,
            "bg-blue-50 text-blue-700",
          ],
          [
            "Selesai",
            orders.filter((o: any) => o.status === "completed").length,
            "bg-green-50 text-green-700",
          ],
        ].map(([l, v, c]: any) => (
          <div
            key={l}
            className="bg-white rounded-xl p-3 border border-[rgba(232,130,154,0.08)] shadow-sm text-center"
          >
            <p className="font-bold text-[#1A1A1A] text-xl">{v}</p>
            <Badge className={`mt-1 ${c} text-xs`}>{l}</Badge>
          </div>
        ))}
      </div>
      {/* Table */}
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-[#FFF8FC] border-b border-[rgba(232,130,154,0.08)]">
          <p className="font-semibold text-[#1A1A1A] text-sm">Daftar Jadwal</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(232,130,154,0.08)]">
                {[
                  "Pelanggan",
                  "Layanan",
                  "Tanggal",
                  "Jam",
                  "Harga Bersih",
                  "Status",
                  "Aksi",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-[#9B7B88]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...orders]
                .sort((a: any, b: any) => a.date.localeCompare(b.date))
                .map((o: any) => (
                  <tr
                    key={o.id}
                    className="border-b border-[rgba(232,130,154,0.05)] hover:bg-[#FFF8FC] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[#E8829A] rounded-lg flex items-center justify-center text-white text-xs font-bold">
                          {o.customer[0]}
                        </div>
                        <span className="text-sm font-medium text-[#1A1A1A]">
                          {o.customer}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[#9B7B88] max-w-[150px] truncate">
                      {o.svc}
                    </td>
                    <td className="px-4 py-3 text-sm text-[#1A1A1A] whitespace-nowrap">
                      {o.date}
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-[#1A1A1A]">
                      {o.time}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-green-600">
                      {fmt(o.net)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={STATUS_STYLE[o.status]}>
                        {STATUS_LBL[o.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {o.status === "pending" && (
                        <div className="flex gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateOrderStatus(o.id, "completed");
                            }}
                            className="p-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                          >
                            <Check size={12} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpdateOrderStatus(o.id, "cancelled");
                            }}
                            className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                          >
                            <XCircle size={12} />
                          </button>
                        </div>
                      )}
                      {o.status !== "pending" && (
                        <span className="text-xs text-[#9B7B88]">–</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
