import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { Hammer, Users, Trash2, Plus, QrCode, TrendingUp, HelpCircle, Mail } from "lucide-react";

export default function GymAdmin() {
  const { 
    currentGym, 
    gymEquipment, 
    users, 
    addEquipment, 
    removeEquipment, 
    addCoach 
  } = useContext(AppContext);

  // Equipment Form state
  const [eqCategory, setEqCategory] = useState("barbell");
  const [eqName, setEqName] = useState("");
  const [eqQty, setEqQty] = useState(1);
  const [eqLocation, setEqLocation] = useState("");

  // Coach Form state
  const [coachEmail, setCoachEmail] = useState("");
  const [coachSuccess, setCoachSuccess] = useState("");
  const [coachError, setCoachError] = useState("");

  if (!currentGym) return null;

  // Filter gym specific data
  const localEquipment = gymEquipment.filter(eq => eq.gym_id === currentGym.id);
  const localCoaches = users.filter(u => u.gym_id === currentGym.id && u.role === "coach");
  const localMembers = users.filter(u => u.gym_id === currentGym.id && u.role === "user");

  // Determine user subscription capacity limits
  const getCapacityLimit = (tier) => {
    switch (tier) {
      case "Basic": return 10;
      case "Standard": return 50;
      case "Premium": return Infinity;
      default: return 10;
    }
  };

  const limit = getCapacityLimit(currentGym.subscription_tier);
  const capacityPercent = limit === Infinity ? 0 : (localMembers.length / limit) * 100;

  // Handle Equipment Add
  const handleAddEquipment = (e) => {
    e.preventDefault();
    if (!eqName || !eqLocation) return;
    
    addEquipment({
      equipment_category: eqCategory,
      name: eqName,
      quantity: Number(eqQty),
      location_tag: eqLocation
    });

    setEqName("");
    setEqQty(1);
    setEqLocation("");
  };

  // Handle Coach Invite
  const handleAddCoach = (e) => {
    e.preventDefault();
    if (!coachEmail) return;

    // Check if email already in database
    const emailExists = users.some(u => u.email.toLowerCase() === coachEmail.toLowerCase());
    if (emailExists) {
      setCoachError("This email is already registered on the platform.");
      return;
    }

    addCoach(coachEmail);
    setCoachSuccess(`Coach "${coachEmail}" added successfully! Temporary password set to: password`);
    setCoachEmail("");
    setCoachError("");
    setTimeout(() => setCoachSuccess(""), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-white">{currentGym.name} Admin Portal</h2>
        <p className="text-gray-400 text-sm">Manage inventory, coaches, and invite members to generate workouts.</p>
      </div>

      {/* Analytics & Invites Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        
        {/* Analytics Card (5 columns) */}
        <div className="lg:col-span-5 glass-panel p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-400" />
              Member Capacity Analytics
            </h3>
            
            <div className="bg-slate-900/40 border border-white/5 rounded-xl p-4 mb-4">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-xs text-gray-400 uppercase font-bold">Subscription Limit</p>
                  <p className="text-xl font-bold text-white mt-1">
                    {currentGym.subscription_tier} Tier
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-white">{localMembers.length}</span>
                  <span className="text-gray-500 text-sm"> / {limit === Infinity ? "∞" : limit} Members</span>
                </div>
              </div>

              {limit !== Infinity && (
                <div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        capacityPercent > 90 ? "bg-red-500" :
                        capacityPercent > 70 ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                      style={{ width: `${Math.min(capacityPercent, 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2 text-right">
                    {capacityPercent.toFixed(0)}% Capacity Used
                  </p>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-white/5">
            💡 AI routine calculations use this inventory to assign exercises. Adding or removing equipment automatically updates workout generator results for all members.
          </p>
        </div>

        {/* Member Access Distribution Code (7 columns) */}
        <div className="lg:col-span-7 glass-panel p-6">
          <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
            <QrCode size={20} className="text-emerald-400" />
            Distribute Access & Onboarding Codes
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <p className="text-xs text-gray-300 leading-relaxed">
                Provide this invite code to new members. When registering, entering this code registers them directly into this gym facility and launches the onboarding workflow.
              </p>
              
              <div className="p-3 bg-slate-900 border border-white/10 rounded-xl text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Invite Code</p>
                <code className="text-2xl font-extrabold text-emerald-400 block tracking-widest uppercase">
                  {currentGym.invite_code}
                </code>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl flex flex-col items-center justify-center border border-white/10 shadow-lg mx-auto w-40 h-40">
              {/* Dynamic Mock QR Code */}
              <div className="w-32 h-32 bg-slate-950 rounded flex flex-col items-center justify-center relative overflow-hidden">
                <span className="text-[9px] text-white/50 absolute top-2 font-bold">SCAN TO JOIN</span>
                <Dumbbell size={36} className="text-emerald-400 absolute animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-bold absolute bottom-2 tracking-widest">{currentGym.invite_code.split("-")[0]}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Inventory Management (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 border-emerald-500/10">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Hammer size={20} className="text-emerald-400" />
              Facility Equipment Inventory
            </h3>

            {/* Inventory Adder */}
            <form onSubmit={handleAddEquipment} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6 items-end">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Category</label>
                <select
                  value={eqCategory}
                  onChange={(e) => setEqCategory(e.target.value)}
                  className="input-field text-xs py-2.5"
                  style={{ background: "#0f172a" }}
                >
                  <option value="barbell">Barbell</option>
                  <option value="dumbbell">Dumbbell</option>
                  <option value="machine">Machine</option>
                  <option value="cable">Cable</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Equipment Name</label>
                <input
                  type="text"
                  value={eqName}
                  onChange={(e) => setEqName(e.target.value)}
                  placeholder="e.g. Hammer Strength Incline Press"
                  className="input-field text-xs py-2"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Location / Tag</label>
                <input
                  type="text"
                  value={eqLocation}
                  onChange={(e) => setEqLocation(e.target.value)}
                  placeholder="e.g. Zone A"
                  className="input-field text-xs py-2"
                />
              </div>

              <div className="md:col-span-4 flex justify-end">
                <button type="submit" className="btn btn-primary-admin py-2 px-6 text-xs">
                  <Plus size={14} className="mr-1" /> Add Equipment
                </button>
              </div>
            </form>

            {/* Inventory List */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {localEquipment.map(eq => (
                <div key={eq.id} className="bg-slate-900/50 border border-white/5 rounded-xl p-3.5 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span className="badge badge-tier-basic text-[9px] py-0.5 px-1.5">{eq.equipment_category}</span>
                      {eq.name}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase">
                      Location: <strong className="text-gray-300">{eq.location_tag}</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => removeEquipment(eq.id)}
                    className="p-2 rounded bg-white/5 border border-white/5 hover:border-red-500/25 hover:bg-red-950/20 text-red-400 transition-all cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              {localEquipment.length === 0 && (
                <p className="text-center text-xs text-gray-500 py-6">No equipment registered. AI Routine Engine will default strictly to bodyweight exercises.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Coach Management (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 border-emerald-500/10">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Users size={20} className="text-emerald-400" />
              Invite & Manage Coaches
            </h3>

            {/* Coach Adder Form */}
            <form onSubmit={handleAddCoach} className="space-y-4 mb-6">
              {coachError && <p className="text-xs text-red-400 font-semibold">{coachError}</p>}
              {coachSuccess && <p className="text-xs text-emerald-400 font-semibold">{coachSuccess}</p>}
              
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Coach Email Address</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={coachEmail}
                    onChange={(e) => setCoachEmail(e.target.value)}
                    placeholder="coach@gymname.com"
                    className="input-field text-xs py-2"
                  />
                  <button type="submit" className="btn btn-primary-admin py-2 text-xs">
                    Invite
                  </button>
                </div>
              </div>
            </form>

            {/* Coach List */}
            <div className="space-y-3">
              {localCoaches.map(coach => (
                <div key={coach.id} className="bg-slate-900/50 border border-white/5 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
                    C
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{coach.email}</h4>
                    <p className="text-[9px] text-emerald-400 mt-0.5 uppercase tracking-wider font-semibold">Active Staff</p>
                  </div>
                </div>
              ))}
              {localCoaches.length === 0 && (
                <p className="text-center text-xs text-gray-500 py-6">No coaches assigned to this facility yet.</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
