import React, { useContext, useState } from "react";
import { AppContext } from "./context/AppContext";
import Navbar from "./components/Navbar";
import Paywall from "./components/Paywall";
import SuperAdmin from "./dashboards/SuperAdmin";
import GymAdmin from "./dashboards/GymAdmin";
import CoachDashboard from "./dashboards/CoachDashboard";
import UserDashboard from "./dashboards/UserDashboard";
import { Dumbbell, Shield, Compass, KeyRound, Mail, Sparkles, RefreshCw } from "lucide-react";

export default function App() {
  const { 
    currentUser, 
    isGymSuspended, 
    login, 
    registerMember, 
    resetAllData,
    users 
  } = useContext(AppContext);

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password");
  const [loginError, setLoginError] = useState("");

  // Register fields
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("password");
  const [regInvite, setRegInvite] = useState("");
  const [regError, setRegError] = useState("");

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    const res = login(email, password);
    if (!res.success) {
      setLoginError(res.error);
    } else {
      setLoginError("");
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!regEmail || !regPassword || !regInvite) {
      setRegError("All fields are required.");
      return;
    }
    const res = registerMember(regEmail, regPassword, regInvite);
    if (!res.success) {
      setRegError(res.error);
    } else {
      setRegError("");
      setIsRegisterMode(false);
    }
  };

  // Quick preset click handler for tester ease
  const handleQuickLogin = (presetEmail) => {
    setEmail(presetEmail);
    setPassword("password");
    login(presetEmail, "password");
  };

  // 1. Unauthenticated State
  if (!currentUser) {
    return (
      <div className="min-height-100vh flex items-center justify-center p-6 flex-col" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at center, #22d3ee 0%, transparent 60%)" }} />
        
        {/* Brand header */}
        <div className="text-center mb-8 relative z-10 animate-fade-in">
          <div className="w-14 h-14 bg-gradient-to-tr from-cyan-500 to-indigo-500 rounded-2xl flex items-center justify-center text-white mx-auto shadow-xl shadow-cyan-500/20 mb-3">
            <Dumbbell size={30} />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">FlexiSaaS Gym platform</h1>
          <p className="text-gray-400 text-sm mt-1.5">AI Workout Routines & Multi-Tenant Management Hub</p>
        </div>

        {/* Authentication Card */}
        <div className="glass-panel max-w-md w-full p-8 relative z-10 animate-fade-in">
          
          {/* Tab selector */}
          <div className="flex bg-slate-900/60 p-1 rounded-lg border border-white/5 mb-6 text-center text-xs">
            <button
              onClick={() => setIsRegisterMode(false)}
              className={`flex-1 py-2 font-bold rounded-md transition-all ${
                !isRegisterMode ? "bg-cyan-500 text-slate-950 shadow-md" : "text-gray-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsRegisterMode(true)}
              className={`flex-1 py-2 font-bold rounded-md transition-all ${
                isRegisterMode ? "bg-cyan-500 text-slate-950 shadow-md" : "text-gray-400 hover:text-white"
              }`}
            >
              Register (Member Code)
            </button>
          </div>

          {!isRegisterMode ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {loginError && <p className="text-xs text-red-400 font-semibold">{loginError}</p>}
              
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 text-gray-500" size={15} />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. member@golds.com" 
                    className="input-field pl-10 text-xs py-3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3.5 text-gray-500" size={15} />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="input-field pl-10 text-xs py-3"
                  />
                </div>
              </div>

              <button type="submit" className="w-full btn btn-primary-user font-bold">
                Log In
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {regError && <p className="text-xs text-red-400 font-semibold">{regError}</p>}
              
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 text-gray-500" size={15} />
                  <input 
                    type="email" 
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="member@email.com" 
                    className="input-field pl-10 text-xs py-3"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3.5 text-gray-500" size={15} />
                  <input 
                    type="password" 
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="input-field pl-10 text-xs py-3"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-gray-400">Invite Code</label>
                  <span className="text-[9px] text-cyan-400 font-bold bg-cyan-950 px-1.5 py-0.5 rounded">Required</span>
                </div>
                <input 
                  type="text" 
                  value={regInvite}
                  onChange={(e) => setRegInvite(e.target.value)}
                  placeholder="e.g. GOLDS-JOIN" 
                  className="input-field text-xs py-3"
                />
              </div>

              <button type="submit" className="w-full btn btn-primary-user font-bold">
                Create Account & Join Gym
              </button>
            </form>
          )}

          {/* Quick Preset Accounts selector for tester review convenience */}
          <div className="border-t border-white/5 pt-6 mt-6">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1">
              <Sparkles size={12} className="text-cyan-400" />
              Developer Test Credentials
            </h4>
            
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <button 
                onClick={() => handleQuickLogin("superadmin@saas.com")}
                className="bg-slate-900 border border-white/5 hover:border-amber-400/20 text-gray-300 p-2 rounded text-left transition-all hover:bg-slate-850"
              >
                Super Admin <span className="text-amber-400 block font-bold mt-0.5">superadmin@saas.com</span>
              </button>
              <button 
                onClick={() => handleQuickLogin("admin@golds.com")}
                className="bg-slate-900 border border-white/5 hover:border-emerald-400/20 text-gray-300 p-2 rounded text-left transition-all hover:bg-slate-850"
              >
                Gym Admin (Gold's) <span className="text-emerald-400 block font-bold mt-0.5">admin@golds.com</span>
              </button>
              <button 
                onClick={() => handleQuickLogin("coach@golds.com")}
                className="bg-slate-900 border border-white/5 hover:border-purple-400/20 text-gray-300 p-2 rounded text-left transition-all hover:bg-slate-850"
              >
                Coach (Gold's) <span className="text-purple-400 block font-bold mt-0.5">coach@golds.com</span>
              </button>
              <button 
                onClick={() => handleQuickLogin("member@golds.com")}
                className="bg-slate-900 border border-white/5 hover:border-cyan-400/20 text-gray-300 p-2 rounded text-left transition-all hover:bg-slate-850"
              >
                Member (Gold's) <span className="text-cyan-400 block font-bold mt-0.5">member@golds.com</span>
              </button>
            </div>
            
            <div className="mt-3 flex justify-between items-center text-[10px] text-gray-500 bg-slate-950 p-2.5 rounded-lg border border-white/5">
              <span>Password for all: <strong className="text-white">password</strong></span>
              <button onClick={resetAllData} className="flex items-center gap-1 hover:text-white">
                <RefreshCw size={10} /> Reset DB
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // 2. Suspended tenant Paywall lock screen
  if (isGymSuspended && currentUser.role !== "super_admin") {
    return <Paywall />;
  }

  // 3. Authenticated State: Router View based on Roles
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 pb-16">
        {currentUser.role === "super_admin" && <SuperAdmin />}
        {currentUser.role === "gym_admin" && <GymAdmin />}
        {currentUser.role === "coach" && <CoachDashboard />}
        {currentUser.role === "user" && <UserDashboard />}
      </main>
    </div>
  );
}
