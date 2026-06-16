import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { ShieldAlert, LogOut, RefreshCw } from "lucide-react";

export default function Paywall() {
  const { currentGym, logout, resetAllData } = useContext(AppContext);

  return (
    <div className="min-height-100vh flex items-center justify-center p-6 bg-slate-950 flex-col" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at center, #ef4444 0%, transparent 70%)" }} />
      
      <div className="glass-panel max-w-md w-full p-8 text-center relative z-10 animate-fade-in border-red-500/30">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-6 text-red-400">
          <ShieldAlert size={36} />
        </div>
        
        <h1 className="text-3xl font-extrabold mb-2 tracking-tight text-white">Access Suspended</h1>
        <p className="text-red-400 font-semibold mb-4 text-sm uppercase tracking-wider">Gym Tenant Locked</p>
        
        <div className="bg-slate-900/60 rounded-xl p-4 mb-6 border border-white/5 text-left">
          <p className="text-gray-300 text-sm leading-relaxed">
            The subscription for <strong className="text-white">{currentGym?.name || "your gym tenant"}</strong> is currently inactive or suspended due to outstanding billing issues.
          </p>
          <p className="text-gray-400 text-xs mt-3 leading-relaxed">
            Please contact your gym administrator or tenant owner to resolve this issue. All member workout logs and routines are safely preserved.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button 
            onClick={logout}
            className="w-full btn btn-danger hover:scale-[1.02] active:scale-[0.98]"
          >
            <LogOut size={16} className="mr-2" />
            Switch Account
          </button>
          
          <button 
            onClick={resetAllData}
            className="w-full btn btn-secondary text-xs"
          >
            <RefreshCw size={12} className="mr-1" /> Reset DB State
          </button>
        </div>
      </div>
    </div>
  );
}
