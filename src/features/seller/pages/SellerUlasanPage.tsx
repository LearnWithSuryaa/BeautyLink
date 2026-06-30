import { useState, useEffect } from "react"
import { Star, MessageSquare, Reply, Image as ImageIcon } from "lucide-react"
import { useAuth } from '../../../contexts/AuthContext'
import { supabase } from '../../../lib/supabase'
import { Btn } from '../../../components/ui/custom'
import { fmt } from '../../../utils/formatters'

export function SellerUlasanPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [replyTarget, setReplyTarget] = useState<string|null>(null);
  const [replyText, setReplyText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchReviews = async () => {
      // First find all service IDs owned by this seller
      const { data: services } = await supabase.from('services').select('id').eq('seller_id', user.id);
      if (services && services.length > 0) {
        const serviceIds = services.map(s => s.id);
        const { data: sellerReviews } = await supabase
          .from('reviews')
          .select(`
            id, rating, comment, media_urls, created_at, seller_reply, replied_at,
            customer:profiles!reviews_customer_id_fkey(full_name, avatar_url),
            service:services(name)
          `)
          .in('service_id', serviceIds)
          .order('created_at', { ascending: false });
        
        if (sellerReviews) setReviews(sellerReviews);
      }
    };
    fetchReviews();
  }, [user]);

  const submitReply = async (id: string) => {
    setIsSubmitting(true);
    const { error } = await supabase
      .from('reviews')
      .update({ 
        seller_reply: replyText, 
        replied_at: new Date().toISOString() 
      })
      .eq('id', id);

    if (!error) {
      setReviews(reviews.map(r => r.id === id ? { ...r, seller_reply: replyText, replied_at: new Date().toISOString() } : r));
      setReplyTarget(null);
      setReplyText("");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <h1 className="font-['Playfair_Display',serif] text-2xl font-bold text-[#1A1A1A] mb-2">Ulasan Pelanggan</h1>
      <p className="text-[#9B7B88] mb-6">Pantau dan balas ulasan dari pelanggan layanan Anda.</p>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm">
            <MessageSquare size={36} className="mx-auto mb-3 text-[#9B7B88] opacity-30" />
            <p className="font-medium text-[#9B7B88]">Belum ada ulasan yang masuk.</p>
          </div>
        ) : (
          reviews.map(r => (
            <div key={r.id} className="bg-white rounded-2xl border border-[rgba(232,130,154,0.1)] shadow-sm p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#FFF0F5] overflow-hidden shrink-0">
                    {r.customer?.avatar_url ? (
                      <img src={r.customer.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#E8829A] font-bold">
                        {r.customer?.full_name?.charAt(0) || '?'}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-[#1A1A1A]">{r.customer?.full_name}</p>
                    <p className="text-xs text-[#9B7B88]">{new Date(r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} · {r.service?.name}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"} />
                  ))}
                </div>
              </div>
              
              {r.comment && <p className="text-sm text-[#1A1A1A] mb-3 whitespace-pre-wrap">{r.comment}</p>}
              
              {r.media_urls && r.media_urls.length > 0 && (
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                  {r.media_urls.map((url: string, i: number) => (
                    <div key={i} className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 flex items-center justify-center">
                      {url.endsWith('.mp4') ? (
                        <video src={url} className="w-full h-full object-cover" />
                      ) : (
                        <img src={url} alt={`Review media ${i}`} className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {r.seller_reply ? (
                <div className="mt-3 bg-[#FFF5F8] border border-[rgba(232,130,154,0.2)] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Reply size={14} className="text-[#E8829A]" />
                    <p className="text-xs font-bold text-[#E8829A]">Balasan Anda</p>
                    <p className="text-xs text-[#9B7B88] ml-auto">{new Date(r.replied_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <p className="text-sm text-[#1A1A1A] whitespace-pre-wrap">{r.seller_reply}</p>
                </div>
              ) : (
                <div className="mt-3 border-t border-gray-100 pt-3">
                  {replyTarget === r.id ? (
                    <div className="space-y-3">
                      <textarea 
                        value={replyText} 
                        onChange={e => setReplyText(e.target.value)} 
                        rows={3} 
                        placeholder="Tulis balasan Anda untuk pelanggan ini..." 
                        className="w-full bg-[#F9FAFB] border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#E8829A]" 
                        autoFocus
                      />
                      <div className="flex gap-2 justify-end">
                        <Btn variant="secondary" size="sm" onClick={() => { setReplyTarget(null); setReplyText(""); }}>Batal</Btn>
                        <Btn size="sm" onClick={() => submitReply(r.id)} disabled={!replyText.trim() || isSubmitting}>Kirim Balasan</Btn>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => { setReplyTarget(r.id); setReplyText(""); }} className="text-sm font-medium text-[#E8829A] flex items-center gap-1 hover:underline">
                      <Reply size={14} /> Balas Ulasan
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
