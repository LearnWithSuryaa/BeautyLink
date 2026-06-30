import { Calendar, Check, XCircle, CheckCheck } from "lucide-react";
import { Badge, Btn } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";
import { supabase } from "../../../lib/supabase";

export function SellerPesananPage(props: any) {
  const { orders = [], setOrders, STATUS_STYLE = {}, STATUS_LBL = {} } = props;

  // Update order status in both local state and DB
  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: string,
  ) => {
    setOrders((prev: any[]) =>
      prev.map((x) => (x.id === orderId ? { ...x, status: newStatus } : x)),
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
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">
        Kelola Pesanan
      </h1>
      <div className="space-y-3">
        {orders.map((o: any) => (
          <div
            key={o.id}
            className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 bg-[#E8829A] rounded-xl flex items-center justify-center text-white font-bold">
                  {o.customer[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-[#1A1A1A]">{o.customer}</p>
                    <Badge className={STATUS_STYLE[o.status]}>
                      {STATUS_LBL[o.status]}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#9B7B88]">{o.svc}</p>
                  <p className="text-xs text-[#9B7B88] flex items-center gap-1 mt-0.5">
                    <Calendar size={10} /> {o.date} · {o.time}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <p className="font-bold text-[#E8829A]">{fmt(o.net)}</p>
                <p className="text-xs text-[#9B7B88]">bersih (10% komisi)</p>
                {o.status === "pending" && (
                  <div className="flex gap-2 mt-1">
                    <Btn
                      size="sm"
                      onClick={() => handleUpdateOrderStatus(o.id, "confirmed")}
                    >
                      <Check size={12} /> Terima
                    </Btn>
                    <Btn
                      variant="danger"
                      size="sm"
                      onClick={() => handleUpdateOrderStatus(o.id, "cancelled")}
                    >
                      <XCircle size={12} /> Tolak
                    </Btn>
                  </div>
                )}
                {o.status === "confirmed" && (
                  <div className="flex gap-2 mt-1">
                    <Btn
                      size="sm"
                      onClick={() => handleUpdateOrderStatus(o.id, "completed")}
                    >
                      <CheckCheck size={12} /> Selesaikan Pesanan
                    </Btn>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
