import React from 'react';
import { Sparkles, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Badge } from '../../../components/ui/custom';
import { SELLER_MENUS_LIST } from '../../../constants/uiConfig';

export function SellerSidebar({ collapsed, setCollapsed, section, setSection, user, mobile, onClose, unreadChats = 0, unreadNotifs = 0 }: any) {
  return (
    <div className="flex flex-col h-full">
      <div className={`flex items-center border-b border-[rgba(232,130,154,0.1)] ${collapsed&&!mobile?"justify-center py-4 px-2":"justify-between p-5"}`}>
        {(!collapsed||mobile) && <div><div className="flex items-center gap-2"><div className="w-7 h-7 bg-[#E8829A] rounded-lg flex items-center justify-center"><Sparkles size={13} className="text-white"/></div><span className="font-['Playfair_Display',serif] text-lg font-bold text-[#1A1A1A]">BeautyLink</span></div><Badge className="bg-[#FFF0F5] text-[#E8829A] text-xs mt-0.5">Beauty Seller</Badge></div>}
        {!mobile ? <button onClick={()=>setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-[#FFF0F5] text-[#9B7B88]">{collapsed?<ChevronRight size={18}/>:<ChevronLeft size={18}/>}</button>
          : <button onClick={onClose} className="text-[#9B7B88]"><X size={20}/></button>}
      </div>
      <nav className="flex-1 px-2 py-4 space-y-0.5">
        {SELLER_MENUS_LIST.map(m=>(
          <button key={m.id} onClick={()=>{setSection(m.id);onClose&&onClose()}} title={collapsed&&!mobile?m.label:undefined}
            className={`w-full flex items-center justify-between rounded-xl text-sm font-medium transition-all relative group ${collapsed&&!mobile?"justify-center p-3":"px-3 py-2.5"} ${section===m.id?"bg-[#E8829A] text-white":"text-[#9B7B88] hover:bg-[#FFF0F5] hover:text-[#1A1A1A]"}`}>
            <div className="flex items-center gap-3">
              {m.icon} {(!collapsed||mobile)&&m.label}
            </div>
            {(!collapsed||mobile) && m.id === "chat" && unreadChats > 0 && <span className="w-5 h-5 bg-[#E8829A] text-white text-xs flex items-center justify-center font-bold rounded-full">{unreadChats}</span>}
            {(!collapsed||mobile) && m.id === "notifikasi" && unreadNotifs > 0 && <span className="w-5 h-5 bg-[#E8829A] text-white text-xs flex items-center justify-center font-bold rounded-full">{unreadNotifs}</span>}
            {collapsed&&!mobile&&<div className="absolute left-full ml-2 px-2 py-1 bg-[#1A1A1A] text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-lg">{m.label}</div>}
          </button>
        ))}
      </nav>
      {(!collapsed||mobile)?<div className="p-4 border-t border-[rgba(232,130,154,0.1)]"><div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FFF0F5]"><div className="w-8 h-8 rounded-full bg-[#E8829A] flex items-center justify-center text-white text-sm font-bold">{user?.name?.[0]}</div><div className="flex-1 min-w-0"><p className="text-sm font-semibold text-[#1A1A1A] truncate">{user?.name}</p><p className="text-xs text-[#9B7B88]">Seller</p></div></div></div>
        :<div className="p-2 border-t border-[rgba(232,130,154,0.1)] flex justify-center"><div className="w-9 h-9 rounded-full bg-[#E8829A] flex items-center justify-center text-white text-sm font-bold">{user?.name?.[0]}</div></div>}
    </div>
  )
}
