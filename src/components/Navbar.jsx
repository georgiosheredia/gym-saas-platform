import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { Users, Shield, Compass, Dumbbell, LogOut, ChevronDown, ChevronUp, RefreshCw, AlertTriangle, BarChart } from "lucide-react";

export default function Navbar() {
  const { 
    currentUser, 
    currentGym, 
    users, 
    logout, 
    switchUserRole, 
    resetAllData,
    triggerMockChurnAlert
  } = useContext(AppContext);

  const [devBarOpen, setDevBarOpen] = useState(true);

  if (!currentUser) return null;

  // Identify role styling
  const getRoleBadge = (role) => {
    switch (role) {
      case "super_admin":
        return <span className="badge badge-tier-premium">Super Admin</span>;
      case "gym_admin":
        return <span className="badge badge-active">Gym Admin</span>;
      case "coach":
        return <span className="badge badge-tier-basic">Coach</span>;
      case "user":
      default:
        return <span className="badge badge-tier-standard">Member</span>;
    }
  };

  const getRoleGlow = (role) => {
    switch (role) {
      case "super_admin": return "glow-text-super";
      case "gym_admin": return "glow-text-admin";
      case "coach": return "glow-text-coach";
      case "user": return "glow-text-user";
      default: return "";
    }
  };

  return (
    <header className="border-b border-white/5 relative z-50 bg-slate-950/80 backdrop-blur-md">
      {/* Dev Switcher Bar */}
      <div className="bg-slate-900 border-b border-white/5 text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 py-2 flex justify-between items-center">
          <button 
            onClick={() => setDevBarOpen(!devBarOpen)} 
            className="flex items-center gap-1 hover:text-white transition-all font-semibold"
          >
            {devBarOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            ⚡ DEVELOPER DEMO BAR (Reviewer Tools)
          </button>
          
          {devBarOpen && (
            <div className="flex gap-2 items-center text-[10px]">
              <span className="text-gray-500 font-bold uppercase">Quick Switch:</span>
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => switchUserRole(u.id)}
                  className={`px-2 py-0.5 rounded border font-medium transition-all ${
                    currentUser.id === u.id 
                      ? "border-cyan-500 bg-cyan-950/20 text-cyan-400" 
                      : "border-white/5 bg-slate-950 hover:border-white/20 text-gray-300"
                  }`}
                >
                  {u.email.split("@")[0]} ({u.role.replace("super_admin", "Super").replace("gym_admin", "Admin").replace("coach", "Coach").replace("user", "User")})
                </button>
              ))}
            </div>
          )}
        </div>

        {devBarOpen && (
          <div className="bg-slate-950/60 border-t border-white/5 py-2 px-4 text-[11px]">
            <div className="max-w-7xl mx-auto flex flex-wrap gap-4 items-center justify-between">
              <div className="flex gap-2 items-center">
                <span className="text-gray-500 font-bold uppercase">Simulate Triggers:</span>
                <button
                  onClick={() => triggerMockChurnAlert(4, "member@golds.com")}
                  className="bg-red-950/30 border border-red-500/30 text-red-300 px-2.5 py-1 rounded hover:bg-red-900/40 transition-all flex items-center gap-1"
                >
                  <AlertTriangle size={12} /> Raise Churn Risk Alert
                </button>
                <div className="text-gray-500 px-1">|</div>
                <div className="text-gray-400 text-xs">
                  👉 Log identical sets 3x on compound lifts to auto-trigger a <strong className="text-cyan-400">Plateau Alert</strong>.
                </div>
              </div>

              <button
                onClick={resetAllData}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-2.5 py-1 rounded transition-all flex items-center gap-1"
              >
                <RefreshCw size={12} /> Reset DB state
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
            <Dumbbell size={22} className="animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5">
              FlexiSaaS <span className="text-cyan-400 font-medium text-xs bg-cyan-950 border border-cyan-800 px-1.5 py-0.5 rounded-full">v2.0</span>
            </h1>
            <p className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase">
              {currentGym ? `${currentGym.name} • ${currentGym.subscription_tier} Tier` : "Super Admin Mode"}
            </p>
          </div>
        </div>

        {/* Member Account / Action info */}
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className={`text-sm font-semibold ${getRoleGlow(currentUser.role)}`}>
              {currentUser.email}
            </p>
            <div className="mt-1 flex items-center gap-2 justify-end">
              {getRoleBadge(currentUser.role)}
              {currentGym && !currentGym.status_active && (
                <span className="badge badge-suspended">Suspended</span>
              )}
            </div>
          </div>

          <button 
            onClick={logout}
            className="p-2.5 rounded-lg bg-slate-900 border border-white/5 hover:border-red-500/20 hover:text-red-400 text-gray-400 transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
