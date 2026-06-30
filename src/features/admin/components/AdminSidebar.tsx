import React from 'react';
import { Shield, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Badge } from '../../../components/ui/custom';

export function AdminSidebar({ collapsed, setCollapsed, section, setSection, user, mobile, mobileOpen, setMobileOpen, menus }: any) {
  return (
    <div className="flex flex-col h-full">
      <div className={`flex items-center border-b border-white/10 ${collapsed&&!mobile?"justify-center py-4 px-2":"justify-between p-5"}`}>
        {(!collapsed||mobile)&&<div><div className="flex items-center gap-2"><div className="w-7 h-7 bg-[#E8829A] rounded-lg flex items-center justify-center"><Shield size={13} className="text-white"/></div><span className="font-['Playfair_Display',serif] text-lg font-bold text-white">BeautyLink</span></div><Badge className="bg-[#E8829A]/20 text-[#F4ABBE] text-xs mt-0.5">Super Admin</Badge></div>}
        {!mobile?<button onClick={()=>setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400">{collapsed?<ChevronRight size={18}/>:<ChevronLeft size={18}/>}</button>:<button onClick={()=>setMobileOpen(false)} className="text-gray-400"><X size={20}/></button>}
      </div>
      <nav className="flex-1 px-2 py-4 space-y-0.5">
        {menus.map((m: any)=>(
          <button key={m.id} onClick={()=>{setSection(m.id);setMobileOpen(false)}} title={collapsed&&!mobile?m.label:undefined}
            className={`w-full flex items-center rounded-xl text-sm font-medium transition-all relative group ${collapsed&&!mobile?"justify-center p-3":"gap-3 px-3 py-2.5"} ${section===m.id?"bg-[#E8829A] text-white":"text-gray-400 hover:bg-white/10 hover:text-white"}`}>
            {m.icon} {(!collapsed||mobile)&&m.label}
            {collapsed&&!mobile&&<div className="absolute left-full ml-2 px-2 py-1 bg-white text-[#1A1A1A] text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-lg">{m.label}</div>}
          </button>
        ))}
      </nav>
      {(!collapsed||mobile)?<div className="p-4 border-t border-white/10"><div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/10"><div className="w-8 h-8 rounded-full bg-[#E8829A] flex items-center justify-center text-white text-sm font-bold">{user?.name?.[0]}</div><div className="flex-1 min-w-0"><p className="text-sm font-semibold text-white truncate">{user?.name}</p><p className="text-xs text-gray-400">Administrator</p></div></div></div>
        :<div className="p-2 border-t border-white/10 flex justify-center"><div className="w-9 h-9 rounded-full bg-[#E8829A] flex items-center justify-center text-white text-sm font-bold">{user?.name?.[0]}</div></div>}
    </div>
  )
}
