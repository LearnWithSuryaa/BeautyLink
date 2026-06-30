import React, { useState, useEffect } from "react"
import { Search, ChevronRight, CheckCircle, ArrowLeft, Package, Send, Check, CheckCheck } from "lucide-react"

import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { Badge, Btn } from '../../../components/ui/custom';

export function SellerChatPage() {
  const { user, onlineUsers } = useAuth();
  
  const [contacts, setContacts] = useState<any[]>([])
  const [openId, setOpenId] = useState<string|null>(null)
  const openIdRef = React.useRef(openId);
  React.useEffect(() => { openIdRef.current = openId; }, [openId]);
  
  const [input, setInput] = useState("")
  
  const [messages, setMessages] = useState<any[]>([])

  useEffect(() => {
    if (!user) return;
    
    const loadChats = async () => {
      // Get all unique orders for this seller to form "contacts"
      const { data: ordersData } = await supabase
        .from('orders')
        .select(`
          id, status, created_at,
          service:services(id, name),
          customer:profiles!orders_customer_id_fkey(id, full_name, avatar_url)
        `)
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });
        
      const { data: unreadData } = await supabase
        .from('messages')
        .select('order_id')
        .eq('receiver_id', user.id)
        .eq('is_read', false);
        
      const unreadCounts = unreadData?.reduce((acc: any, msg: any) => {
        acc[msg.order_id] = (acc[msg.order_id] || 0) + 1;
        return acc;
      }, {}) || {};
        
      if (ordersData) {
        // Group by customer/order for chat threads
        const threads = ordersData.map((o: any) => ({
          id: o.id,
          orderId: o.id.split('-')[0].toUpperCase(),
          customerId: o.customer.id,
          name: o.customer.full_name,
          avatar: o.customer.avatar_url || `https://ui-avatars.com/api/?name=${o.customer.full_name}`,
          orderStatus: o.status,
          serviceName: o.service?.name || "Layanan MUA",
          unread: unreadCounts[o.id] || 0,
          last: "Mulai percakapan...",
          time: new Date(o.created_at).toLocaleDateString()
        }));
        
        setContacts(threads);
      }
    };
    
    loadChats();
    
    // Subscribe to new messages
    const channel = supabase.channel('messages_changes_seller')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` }, payload => {
        const newMsg = payload.new;
        if (openIdRef.current === newMsg.order_id) {
          setMessages(prev => [...prev, newMsg]);
          // Immediately mark as read
          supabase.from('messages').update({ is_read: true }).eq('id', newMsg.id).then();
        } else {
          // Increment badge for that contact
          setContacts(prev => prev.map(c => c.id === newMsg.order_id ? { ...c, unread: c.unread + 1 } : c));
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `sender_id=eq.${user.id}` }, payload => {
        setMessages(prev => prev.map(m => m.id === payload.new.id ? payload.new : m));
      })
      .subscribe();
      
    return () => { supabase.removeChannel(channel) };
  }, [user]);
  
  useEffect(() => {
    if (!openId) return;
    const loadMessages = async () => {
      const { data } = await supabase.from('messages')
        .select('*')
        .eq('order_id', openId)
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
      
      // Mark as read
      await supabase.from('messages')
        .update({ is_read: true })
        .eq('order_id', openId)
        .eq('receiver_id', user?.id)
        .eq('is_read', false);
        
      // Update local contacts state to clear the unread badge
      setContacts(prev => prev.map(c => 
        c.id === openId ? { ...c, unread: 0 } : c
      ));
    };
    loadMessages();
  }, [openId, user]);

  const sel = contacts.find(c=>c.id===openId)
  const totalUnread = contacts.reduce((s,c)=>s+c.unread,0)

  const sendMsg = async () => {
    if (!input.trim() || !sel || !user) return
    
    const newMsg = {
      order_id: sel.id,
      sender_id: user.id,
      receiver_id: sel.customerId,
      content: input
    };
    
    // Optimistic UI
    setMessages([...messages, { ...newMsg, created_at: new Date().toISOString(), is_read: false }]);
    setInput("");
    
    await supabase.from('messages').insert(newMsg);
  }

  // ── Contacts List ──
  if (!openId) return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Pesan Masuk</h1>
          <p className="text-sm text-[#9B7B88] mt-1">Berkomunikasi dengan pelanggan Anda.</p>
        </div>
        {totalUnread > 0 && <Badge className="bg-[#E8829A] text-white py-1.5 px-3 shadow-md">{totalUnread} Pesan Baru</Badge>}
      </div>

      <div className="bg-white rounded-3xl p-2 border border-[rgba(232,130,154,0.08)] shadow-[0_1px_12px_rgba(232,130,154,0.1)] flex flex-col min-h-[500px]">
        {contacts.map((c, idx) => (
          <button key={c.id} onClick={()=>setOpenId(c.id)} 
            className={`w-full flex items-center gap-4 px-5 py-4 text-left transition-all hover:bg-[#FFF8FC] active:bg-[#FFF0F5] group ${idx<contacts.length-1?"border-b border-[rgba(232,130,154,0.07)]":""} ${c.unread>0?"bg-[#FFFBFD]":""}`}>
            <div className="relative shrink-0">
              <img src={c.avatar} alt={c.name} className="w-[52px] h-[52px] rounded-2xl object-cover"/>
              <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${c.orderStatus==="confirmed"?"bg-green-400":"bg-gray-300"}`}/>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <p className={`text-sm truncate leading-tight ${c.unread>0?"font-bold text-[#1A1A1A]":"font-semibold text-[#1A1A1A]"}`}>{c.name}</p>
                <span className={`text-xs shrink-0 ${c.unread>0?"font-semibold text-[#E8829A]":"text-[#9B7B88]"}`}>{c.time}</span>
              </div>
              <p className={`text-xs truncate leading-relaxed ${c.unread>0?"text-[#2C2C2C]":"text-[#9B7B88]"}`}>{c.serviceName}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${c.orderStatus==="completed"?"bg-green-100 text-green-700":"bg-blue-100 text-blue-700"}`}>
                  {c.orderStatus==="completed"?"✓ Selesai":"● Aktif"}
                </span>
                <span className="text-[10px] text-[#9B7B88] font-mono bg-[#F5F5F5] px-1.5 py-0.5 rounded">{c.orderId}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              {c.unread>0
                ? <span className="w-5 h-5 bg-[#E8829A] rounded-full text-white text-xs flex items-center justify-center font-bold shadow-sm">{c.unread}</span>
                : <CheckCircle size={14} className="text-[#E8829A] opacity-50"/>
              }
              <ChevronRight size={14} className="text-[#CCACB8] group-hover:text-[#E8829A] transition-colors"/>
            </div>
          </button>
        ))}
        {contacts.length === 0 && (
          <div className="text-center py-10 text-[#9B7B88]">
            <p>Belum ada percakapan. Pelanggan akan muncul di sini setelah membuat pesanan.</p>
          </div>
        )}
      </div>
    </div>
  )

  // ── Chat Conversation ──
  return (
    <div>
      <button onClick={()=>{setOpenId(null);}} className="flex items-center gap-2 text-sm text-[#9B7B88] hover:text-[#E8829A] font-medium mb-4 transition-colors">
        <ArrowLeft size={15}/> Kembali ke Daftar Pesan
      </button>
      <div className="bg-white rounded-2xl border border-[rgba(232,130,154,0.08)] shadow-[0_1px_12px_rgba(232,130,154,0.1)] flex flex-col overflow-hidden" style={{height:"calc(100vh - 230px)",minHeight:"480px"}}>
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[rgba(232,130,154,0.08)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img src={sel?.avatar} alt="" className="w-10 h-10 rounded-full object-cover"/>
              <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${onlineUsers.includes(sel?.customerId) ? "bg-green-400" : "bg-gray-300"}`}/>
            </div>
            <div>
              <p className="font-semibold text-[#1A1A1A] text-sm">{sel?.name}</p>
              <p className={`text-xs font-medium ${onlineUsers.includes(sel?.customerId) ? "text-green-500" : "text-gray-400"}`}>
                {onlineUsers.includes(sel?.customerId) ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        </div>

        {/* Order reference chip */}
        <div className="px-4 pt-3 shrink-0">
          <div className="p-2.5 bg-[#FFF5F8] rounded-xl border border-[rgba(232,130,154,0.12)] flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#E8829A] rounded-lg flex items-center justify-center shrink-0"><Package size={12} className="text-white"/></div>
            <div className="flex-1"><p className="text-xs font-semibold text-[#1A1A1A]">Ref Pesanan: {sel?.orderId}</p></div>
            <Badge className={`text-xs shrink-0 ${sel?.orderStatus==="completed"?"bg-green-100 text-green-700":"bg-blue-100 text-blue-700"}`}>{sel?.orderStatus==="completed"?"Selesai":"Aktif"}</Badge>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m,i)=>(
            <div key={i} className={`flex flex-col max-w-[80%] ${m.sender_id===user?.id?"ml-auto items-end":"mr-auto items-start"}`}>
              <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${m.sender_id===user?.id?"bg-[#E8829A] text-white rounded-br-sm shadow-sm":"bg-[#F8F9FA] text-[#1A1A1A] border border-[rgba(0,0,0,0.05)] rounded-bl-sm"}`}>
                {m.content}
              </div>
              <div className="flex items-center gap-1.5 mt-1.5 px-1">
                <span className="text-[10px] font-medium text-[#9B7B88]">{new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                {m.sender_id===user?.id && (
                  m.is_read ? <CheckCheck size={14} className="text-[#E8829A]" /> : <Check size={14} className="text-[#CCACB8]" />
                )}
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="text-center text-[#9B7B88] text-sm h-full flex items-center justify-center">
              Mulai percakapan dengan pelanggan
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-[rgba(232,130,154,0.08)] shrink-0">
          <div className="flex items-end gap-2 bg-[#F8F9FA] border border-[rgba(0,0,0,0.05)] rounded-2xl p-1.5 pr-2 focus-within:ring-2 focus-within:ring-[#E8829A] focus-within:border-transparent transition-all">
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMsg()}}} placeholder="Ketik pesan balasan..." className="flex-1 bg-transparent border-none text-sm px-3 py-2.5 resize-none max-h-32 min-h-[44px] focus:outline-none focus:ring-0 text-[#1A1A1A]"/>
            <button onClick={sendMsg} disabled={!input.trim()} className="w-9 h-9 shrink-0 bg-[#E8829A] text-white rounded-xl flex items-center justify-center shadow-sm disabled:opacity-50 transition-colors mb-0.5">
              <Send size={15} className="ml-0.5"/>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
