import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { ShieldCheck, Plus, Trash2, Edit3, Power, Dumbbell, ShieldAlert, Award, FileText, Check } from "lucide-react";

export default function SuperAdmin() {
  const { 
    gyms, 
    exerciseLibrary, 
    suspendGym, 
    addGym, 
    addExerciseToGlobal, 
    updateExerciseInGlobal, 
    deleteExerciseFromGlobal 
  } = useContext(AppContext);

  // Gym creation state
  const [gymName, setGymName] = useState("");
  const [gymTier, setGymTier] = useState("Standard");
  const [gymAdminEmail, setGymAdminEmail] = useState("");
  const [gymError, setGymError] = useState("");
  const [gymSuccess, setGymSuccess] = useState("");

  // Exercise CRUD state
  const [editingEx, setEditingEx] = useState(null);
  const [exName, setExName] = useState("");
  const [exMuscle, setExMuscle] = useState("");
  const [exMechanics, setExMechanics] = useState("compound");
  const [exEquipment, setExEquipment] = useState("barbell");
  const [exInjuries, setExInjuries] = useState([]);

  const injuryOptions = ["Lower Back", "Knee", "Shoulder", "Wrist", "Ankle", "Neck"];

  // Gym creation submit
  const handleCreateGym = (e) => {
    e.preventDefault();
    if (!gymName || !gymAdminEmail) {
      setGymError("All fields are required.");
      return;
    }
    addGym(gymName, gymTier, gymAdminEmail);
    setGymSuccess(`Gym "${gymName}" and Admin "${gymAdminEmail}" created successfully! Invite Code generated.`);
    setGymName("");
    setGymAdminEmail("");
    setGymError("");
    setTimeout(() => setGymSuccess(""), 4000);
  };

  // Exercise creation/update submit
  const handleSaveExercise = (e) => {
    e.preventDefault();
    if (!exName || !exMuscle) return;

    const payload = {
      name: exName,
      target_muscle: exMuscle,
      mechanics: exMechanics,
      equipment_category: exEquipment,
      forbidden_for_injuries: exInjuries,
      gif_url: ""
    };

    if (editingEx) {
      addExerciseToGlobal({ ...payload, id: editingEx.id }); // update handler uses add/overwrite
      updateExerciseInGlobal({ ...payload, id: editingEx.id });
      setEditingEx(null);
    } else {
      addExerciseToGlobal(payload);
    }

    // Reset inputs
    setExName("");
    setExMuscle("");
    setExMechanics("compound");
    setExEquipment("barbell");
    setExInjuries([]);
  };

  const startEditExercise = (ex) => {
    setEditingEx(ex);
    setExName(ex.name);
    setExMuscle(ex.target_muscle);
    setExMechanics(ex.mechanics);
    setExEquipment(ex.equipment_category);
    setExInjuries(ex.forbidden_for_injuries || []);
  };

  const toggleExInjury = (injury) => {
    setExInjuries(prev => 
      prev.includes(injury) ? prev.filter(i => i !== injury) : [...prev, injury]
    );
  };

  const activeGymsCount = gyms.filter(g => g.status_active).length;
  const suspendedGymsCount = gyms.filter(g => !g.status_active).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Overview Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-card flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Total Gym Tenants</p>
            <h3 className="text-3xl font-extrabold mt-1">{gyms.length}</h3>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
            <ShieldCheck size={28} />
          </div>
        </div>
        <div className="glass-card flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Active Billing</p>
            <h3 className="text-3xl font-extrabold mt-1 text-emerald-400">{activeGymsCount}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Power size={28} />
          </div>
        </div>
        <div className="glass-card flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Suspended Billing</p>
            <h3 className="text-3xl font-extrabold mt-1 text-red-400">{suspendedGymsCount}</h3>
          </div>
          <div className="p-3 bg-red-500/10 rounded-xl text-red-400">
            <ShieldAlert size={28} />
          </div>
        </div>
        <div className="glass-card flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase">Global Exercises</p>
            <h3 className="text-3xl font-extrabold mt-1 text-cyan-400">{exerciseLibrary.length}</h3>
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400">
            <Dumbbell size={28} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Gyms and Tenant Configuration (7 columns) */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Gym Creator Form */}
          <div className="glass-panel p-6 border-amber-500/10">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Plus size={20} className="text-amber-400" />
              Onboard New Gym Tenant
            </h3>
            
            <form onSubmit={handleCreateGym} className="space-y-4">
              {gymError && <p className="text-xs text-red-400 font-semibold">{gymError}</p>}
              {gymSuccess && <p className="text-xs text-emerald-400 font-semibold">{gymSuccess}</p>}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Gym / Tenant Name</label>
                  <input 
                    type="text" 
                    value={gymName}
                    onChange={(e) => setGymName(e.target.value)}
                    placeholder="e.g. Iron & Steel Gym"
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Gym Admin Email</label>
                  <input 
                    type="email" 
                    value={gymAdminEmail}
                    onChange={(e) => setGymAdminEmail(e.target.value)}
                    placeholder="admin@newgym.com"
                    className="input-field" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Subscription Tier</label>
                <div className="grid grid-cols-3 gap-2">
                  {["Basic", "Standard", "Premium"].map(tier => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setGymTier(tier)}
                      className={`py-2 rounded-lg border text-xs font-semibold transition-all ${
                        gymTier === tier
                          ? "border-amber-400 bg-amber-950/20 text-amber-300"
                          : "border-white/5 bg-slate-900/40 text-gray-400 hover:bg-slate-900"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full btn btn-primary-super">
                Onboard Tenant
              </button>
            </form>
          </div>

          {/* Tenants List */}
          <div className="glass-panel p-6">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Award size={20} className="text-amber-400" />
              Manage Gym Tenants
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-gray-400 font-semibold">
                    <th className="pb-3 text-xs uppercase">Gym Tenant</th>
                    <th className="pb-3 text-xs uppercase">Invite Code</th>
                    <th className="pb-3 text-xs uppercase">Subscription Tier</th>
                    <th className="pb-3 text-xs uppercase">Billing Status</th>
                    <th className="pb-3 text-xs uppercase text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {gyms.map(gym => (
                    <tr key={gym.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.01]">
                      <td className="py-4 font-bold text-white text-xs md:text-sm">{gym.name}</td>
                      <td className="py-4">
                        <code className="text-xs bg-slate-900 px-2 py-1 rounded border border-white/5 text-amber-300">
                          {gym.invite_code}
                        </code>
                      </td>
                      <td className="py-4">
                        <span className={`badge ${
                          gym.subscription_tier === "Premium" ? "badge-tier-premium" :
                          gym.subscription_tier === "Standard" ? "badge-tier-standard" : "badge-tier-basic"
                        }`}>
                          {gym.subscription_tier}
                        </span>
                      </td>
                      <td className="py-4">
                        {gym.status_active ? (
                          <span className="badge badge-active">Active</span>
                        ) : (
                          <span className="badge badge-suspended">Suspended</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => suspendGym(gym.id, gym.status_active)}
                          className={`btn text-xs py-1.5 px-3 ${
                            gym.status_active ? "btn-danger" : "btn-primary-admin"
                          }`}
                        >
                          {gym.status_active ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Side: CRUD Exercise Library (5 columns) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Exercise Creator Form */}
          <div className="glass-panel p-6 border-cyan-500/10">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Plus size={20} className="text-cyan-400" />
              {editingEx ? "Edit Global Exercise" : "Add Global Exercise"}
            </h3>

            <form onSubmit={handleSaveExercise} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Exercise Name</label>
                <input 
                  type="text" 
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                  placeholder="e.g. Barbell Squat"
                  className="input-field text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Target Muscle</label>
                  <input 
                    type="text" 
                    value={exMuscle}
                    onChange={(e) => setExMuscle(e.target.value)}
                    placeholder="e.g. Quads"
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Mechanics</label>
                  <select 
                    value={exMechanics}
                    onChange={(e) => setExMechanics(e.target.value)}
                    className="input-field text-xs"
                    style={{ background: "#0f172a" }}
                  >
                    <option value="compound">Compound</option>
                    <option value="isolation">Isolation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Equipment Category</label>
                <select 
                  value={exEquipment}
                  onChange={(e) => setExEquipment(e.target.value)}
                  className="input-field text-xs"
                  style={{ background: "#0f172a" }}
                >
                  <option value="barbell">Barbell</option>
                  <option value="dumbbell">Dumbbell</option>
                  <option value="machine">Machine</option>
                  <option value="cable">Cable</option>
                  <option value="bodyweight">Bodyweight</option>
                </select>
              </div>

              {/* Forbidden For Injuries Checkboxes */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-2">Forbidden for Injuries</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {injuryOptions.map(injury => {
                    const active = exInjuries.includes(injury);
                    return (
                      <button
                        key={injury}
                        type="button"
                        onClick={() => toggleExInjury(injury)}
                        className={`py-1.5 rounded text-[10px] font-semibold border transition-all ${
                          active
                            ? "border-red-500 bg-red-950/20 text-red-300"
                            : "border-white/5 bg-slate-900/40 text-gray-500"
                        }`}
                      >
                        {injury}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="flex-1 btn btn-primary-user text-xs">
                  {editingEx ? "Save Changes" : "Add to Library"}
                </button>
                {editingEx && (
                  <button 
                    type="button" 
                    onClick={() => {
                      setEditingEx(null);
                      setExName("");
                      setExMuscle("");
                      setExInjuries([]);
                    }} 
                    className="btn btn-secondary text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Exercise Library List */}
          <div className="glass-panel p-6 max-h-[500px] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <FileText size={20} className="text-cyan-400" />
              Global Exercise Library
            </h3>

            <div className="space-y-3">
              {exerciseLibrary.map(ex => (
                <div key={ex.id} className="bg-slate-900/50 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-white">{ex.name}</h4>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase">
                      {ex.target_muscle} • {ex.mechanics} • {ex.equipment_category}
                    </p>
                    {ex.forbidden_for_injuries && ex.forbidden_for_injuries.length > 0 && (
                      <p className="text-[9px] text-red-400/80 mt-1">
                        Contraindicated: {ex.forbidden_for_injuries.join(", ")}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => startEditExercise(ex)}
                      className="p-1.5 rounded bg-white/5 border border-white/5 hover:border-cyan-500/20 text-cyan-400 hover:bg-cyan-950/20 transition-all"
                      title="Edit"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      onClick={() => deleteExerciseFromGlobal(ex.id)}
                      className="p-1.5 rounded bg-white/5 border border-white/5 hover:border-red-500/20 text-red-400 hover:bg-red-950/20 transition-all"
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
