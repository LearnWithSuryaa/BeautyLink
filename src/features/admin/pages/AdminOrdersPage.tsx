import { Badge } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";

export function AdminOrdersPage(props: any) {
  const { SELLER_ORDERS, STATUS_STYLE, STATUS_LBL } = props;

  return (
    <>
      <div>
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-5">
          Pemantauan Pesanan
        </h1>
        <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#FFF8FC] border-b border-[rgba(232,130,154,0.1)]">
                  {[
                    "ID",
                    "Customer",
                    "Seller",
                    "Layanan",
                    "Harga",
                    "Komisi 10%",
                    "Payout 90%",
                    "Status",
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
                {SELLER_ORDERS.map((o: any, i: number) => (
                  <tr
                    key={i}
                    className="border-b border-[rgba(232,130,154,0.06)] hover:bg-[#FFF8FC]"
                  >
                    <td className="px-4 py-3 text-xs font-mono text-[#9B7B88]">
                      {o.id}
                    </td>
                    <td className="px-4 py-3 text-sm">{o.customer}</td>
                    <td className="px-4 py-3 text-sm">{o.seller}</td>
                    <td className="px-4 py-3 text-sm text-[#9B7B88]">
                      {o.svc}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      {fmt(o.gross)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-[#E8829A]">
                      {fmt(o.gross - o.net)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-600">
                      {fmt(o.net)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={STATUS_STYLE[o.status]}>
                        {STATUS_LBL[o.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
