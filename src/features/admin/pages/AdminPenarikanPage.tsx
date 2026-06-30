import { CheckCircle, XCircle } from "lucide-react";
import { Badge, Btn } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";
import { supabase } from "../../../lib/supabase";

export function AdminPenarikanPage(props: any) {
  const { WITHDRAWAL_REQUESTS, wdStatus, setWdStatus } = props;

  // Dynamic summary from real data
  const pendingWds = WITHDRAWAL_REQUESTS.filter(
    (w: any) => (wdStatus[w.id] || w.status) === "pending",
  );
  const approvedWds = WITHDRAWAL_REQUESTS.filter(
    (w: any) => (wdStatus[w.id] || w.status) === "approved",
  );
  const rejectedWds = WITHDRAWAL_REQUESTS.filter(
    (w: any) => (wdStatus[w.id] || w.status) === "rejected",
  );
  const pendingTotal = pendingWds.reduce(
    (s: number, w: any) => s + (w.amount || 0),
    0,
  );
  const approvedTotal = approvedWds.reduce(
    (s: number, w: any) => s + (w.amount || 0),
    0,
  );
  const rejectedTotal = rejectedWds.reduce(
    (s: number, w: any) => s + (w.amount || 0),
    0,
  );

  // DB write for approve/reject
  const handleUpdateStatus = async (wId: string, newStatus: string) => {
    setWdStatus((s: any) => ({ ...s, [wId]: newStatus }));
    try {
      await supabase
        .from("withdrawals")
        .update({ status: newStatus })
        .eq("id", wId);
    } catch (err) {
      console.error("Failed to update withdrawal status:", err);
    }
  };

  return (
    <>
      <div>
        <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-2">
          Kelola Penarikan Seller
        </h1>
        <p className="text-sm text-[#9B7B88] mb-5">
          Tinjau dan proses permintaan penarikan dana dari beauty seller
        </p>

        {/* Summary — dynamic amounts */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            {
              l: "Pending",
              v: String(pendingWds.length),
              amount: fmt(pendingTotal),
              c: "bg-amber-50 text-amber-700",
            },
            {
              l: "Disetujui",
              v: String(approvedWds.length),
              amount: fmt(approvedTotal),
              c: "bg-green-50 text-green-700",
            },
            {
              l: "Ditolak",
              v: String(rejectedWds.length),
              amount: fmt(rejectedTotal),
              c: "bg-red-50 text-red-600",
            },
          ].map(({ l, v, amount, c }) => (
            <div
              key={l}
              className="bg-white rounded-2xl p-4 border border-[rgba(232,130,154,0.08)] shadow-sm text-center"
            >
              <Badge className={`${c} mb-2`}>{l}</Badge>
              <p className="font-bold text-[#1A1A1A] text-2xl">{v}</p>
              <p className="text-xs text-[#9B7B88] mt-1">Total: {amount}</p>
            </div>
          ))}
        </div>

        {/* Requests */}
        <div className="space-y-4">
          {WITHDRAWAL_REQUESTS.map((w: any) => {
            const st = wdStatus[w.id] || w.status;
            return (
              <div
                key={w.id}
                className="bg-white rounded-2xl p-5 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_8px_rgba(232,130,154,0.07)]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Seller info */}
                  <div className="flex items-center gap-3 flex-1">
                    <img
                      src={w.avatar}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-[#1A1A1A]">
                          {w.seller}
                        </p>
                        <Badge
                          className={
                            st === "pending"
                              ? "bg-amber-100 text-amber-700"
                              : st === "approved"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-600"
                          }
                        >
                          {st === "pending"
                            ? "Menunggu"
                            : st === "approved"
                              ? "Disetujui"
                              : "Ditolak"}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#9B7B88] mt-0.5">
                        {new Date(w.date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · Ref: {w.shortId || w.id}
                      </p>
                    </div>
                  </div>
                  {/* Bank info */}
                  <div className="bg-[#FFF8FC] rounded-xl p-3 text-sm min-w-[200px]">
                    <p className="text-xs text-[#9B7B88] mb-0.5">
                      Rekening Tujuan
                    </p>
                    <p className="font-bold text-[#1A1A1A]">
                      {w.bank} · {w.acct}
                    </p>
                    <p className="text-xs text-[#9B7B88]">a.n. {w.name}</p>
                  </div>
                  {/* Amount */}
                  <div className="text-right shrink-0">
                    <p className="font-['Playfair_Display',serif] text-2xl font-bold text-[#E8829A]">
                      {fmt(w.amount)}
                    </p>
                    <p className="text-xs text-[#9B7B88]">Jumlah penarikan</p>
                  </div>
                  {/* Actions — now writes to DB */}
                  {st === "pending" ? (
                    <div className="flex gap-2 shrink-0">
                      <Btn
                        size="sm"
                        onClick={() => handleUpdateStatus(w.id, "approved")}
                      >
                        <CheckCircle size={13} /> Setujui
                      </Btn>
                      <Btn
                        variant="danger"
                        size="sm"
                        onClick={() => handleUpdateStatus(w.id, "rejected")}
                      >
                        <XCircle size={13} /> Tolak
                      </Btn>
                    </div>
                  ) : (
                    <div className="text-right shrink-0 text-xs text-[#9B7B88]">
                      {st === "approved" ? "✓ Dana dikirim" : "✗ Ditolak"}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
