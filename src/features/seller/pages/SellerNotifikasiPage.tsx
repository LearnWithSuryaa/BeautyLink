import { useState, useEffect } from "react";
import { Badge, Btn } from "../../../components/ui/custom";
import { fmt } from "../../../utils/formatters";
import { useAuth } from "../../../contexts/AuthContext";
import { supabase } from "../../../lib/supabase";
import { Package, DollarSign, Calendar, AlertCircle } from "lucide-react";

export function SellerNotifikasiPage({ setSection }: { setSection: (s: string) => void }) {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);
  const unread = notifs.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (data) setNotifs(data);
    };
    fetchNotifs();
  }, [user]);

  const handleClick = async (n: any) => {
    if (!n.is_read) {
      setNotifs((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)),
      );
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", n.id);
    }
    if (n.type === "booking") setSection("pesanan");
    if (n.type === "payment" || n.type === "withdrawal") setSection("pendapatan");
  };

  const markAllRead = async () => {
    if (!user) return;
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A]">
            Notifikasi
          </h1>
          <p className="text-sm text-[#9B7B88] mt-0.5">{unread} belum dibaca</p>
        </div>
        {unread > 0 && (
          <button
            onClick={markAllRead}
            className="text-xs text-[#E8829A] font-semibold hover:underline"
          >
            Tandai semua dibaca
          </button>
        )}
      </div>
      <div className="space-y-3">
        {notifs.map((n: any) => (
          <button
            key={n.id}
            onClick={() => handleClick(n)}
            className={`w-full text-left bg-white rounded-2xl p-4 border shadow-sm flex gap-4 transition-all hover:shadow-md ${!n.is_read ? "border-[#E8829A]/30 border-l-4 border-l-[#E8829A] bg-[#FFFBFD]" : "border-[rgba(232,130,154,0.08)]"}`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${n.type === "payment" ? "bg-green-50 text-green-500" : n.type === "booking" ? "bg-blue-50 text-blue-500" : "bg-[#FFF0F5] text-[#E8829A]"}`}
            >
              {n.type === "payment" ? <DollarSign size={20}/> : n.type === "booking" ? <Calendar size={20}/> : <AlertCircle size={20}/>}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm leading-tight ${!n.is_read ? "font-bold text-[#1A1A1A]" : "font-semibold text-[#1A1A1A]"}`}>
                  {n.title}
                </p>
                {!n.is_read && (
                  <div className="w-2 h-2 bg-[#E8829A] rounded-full shrink-0 mt-1" />
                )}
              </div>
              <p className={`text-xs mt-0.5 ${!n.is_read ? "text-[#2C2C2C]" : "text-[#9B7B88]"}`}>
                {n.content}
              </p>
              <p className="text-[10px] text-[#9B7B88] mt-1.5 font-medium">
                {new Date(n.created_at).toLocaleString('id-ID', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
              </p>
            </div>
          </button>
        ))}
        {notifs.length === 0 && (
          <div className="text-center py-12 text-[#9B7B88] bg-white rounded-3xl border border-[rgba(232,130,154,0.08)]">
            <p>Belum ada notifikasi.</p>
          </div>
        )}
      </div>
    </div>
  );
}
