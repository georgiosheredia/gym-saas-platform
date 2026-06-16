import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { Bell, Search, Edit, Eye, UserCheck, AlertOctagon, Heart, RefreshCw, Plus, Trash, ArrowLeftRight } from "lucide-react";
import { generateRoutine } from "../utils/aiEngine";

export default function CoachDashboard() {
  const { 
    currentGym, 
    users, 
    memberProfiles, 
    routines, 
    alerts, 
    exerciseLibrary, 
    gymEquipment, 
    resolveAlert, 
    overrideUserRoutine 
  } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
  
  // Custom manual edit state for selected user
  const [editingDayIndex, setEditingDayIndex] = useState(0);

  if (!currentGym) return null;

  // Filter gym specific data
  const localMembers = users.filter(u => u.gym_id === currentGym.id && u.role === "user");
  const localAlerts = alerts.filter(a => a.gym_id === currentGym.id && a.active);

  // Filter members by search query
  const filteredMembers = localMembers.filter(m => 
    m.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedMember = users.find(u => u.id === selectedUserId);
  const selectedProfile = memberProfiles.find(p => p.user_id === selectedUserId);
  const selectedRoutine = routines.find(r => r.user_id === selectedUserId);

  // Quick alert visual styles
  const getAlertStyle = (type) => {
    switch (type) {
      case "Plateau":
        return { border: "border-cyan-500/20", bg: "bg-cyan-950/20", text: "text-cyan-400" };
      case "Injury Update":
        return { border: "border-amber-500/20", bg: "bg-amber-950/20", text: "text-amber-400" };
      case "Churn Risk":
        return { border: "border-red-500/20", bg: "bg-red-950/20", text: "text-red-400" };
      default:
        return { border: "border-white/5", bg: "bg-slate-900/50", text: "text-white" };
    }
  };

  // Resolve Alert Action
  const handleResolveAlert = (alertId, e) => {
    e.stopPropagation();
    resolveAlert(alertId);
  };

  // Quick jump from alert to member
  const handleAlertClick = (userId) => {
    setSelectedUserId(userId);
    setEditingDayIndex(0);
  };

  // OVERRIDE: Update target sets or reps
  const handleUpdateExerciseValue = (dayIdx, exIdx, field, val) => {
    if (!selectedRoutine) return;
    
    const updatedDays = selectedRoutine.days.map((day, dIdx) => {
      if (dIdx !== dayIdx) return day;
      const updatedExercises = day.exercises.map((ex, eIdx) => {
        if (eIdx !== exIdx) return ex;
        return { ...ex, [field]: val };
      });
      return { ...day, exercises: updatedExercises };
    });

    overrideUserRoutine(selectedUserId, { ...selectedRoutine, days: updatedDays });
  };

  // OVERRIDE: Swap primary exercise with fallback
  const handleSwapPrimaryFallback = (dayIdx, exIdx) => {
    if (!selectedRoutine) return;

    const updatedDays = selectedRoutine.days.map((day, dIdx) => {
      if (dIdx !== dayIdx) return day;
      const updatedExercises = day.exercises.map((ex, eIdx) => {
        if (eIdx !== exIdx) return ex;
        return {
          ...ex,
          primary_name: ex.fallback_name,
          fallback_name: ex.primary_name
        };
      });
      return { ...day, exercises: updatedExercises };
    });

    overrideUserRoutine(selectedUserId, { ...selectedRoutine, days: updatedDays });
  };

  // OVERRIDE: Delete exercise from routine
  const handleDeleteExercise = (dayIdx, exIdx) => {
    if (!selectedRoutine) return;

    const updatedDays = selectedRoutine.days.map((day, dIdx) => {
      if (dIdx !== dayIdx) return day;
      const updatedExercises = day.exercises.filter((_, eIdx) => eIdx !== exIdx);
      return { ...day, exercises: updatedExercises };
    });

    overrideUserRoutine(selectedUserId, { ...selectedRoutine, days: updatedDays });
  };

  // OVERRIDE: Re-generate completely using current AI rules
  const handleReTriggerAiEngine = () => {
    if (!selectedProfile) return;
    
    const fullDbState = {
      exercise_library: exerciseLibrary,
      gym_equipment: gymEquipment
    };
    const newRoutine = generateRoutine(selectedProfile, currentGym.id, fullDbState);
    overrideUserRoutine(selectedUserId, newRoutine);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-white">Coach Inbox & Directory</h2>
        <p className="text-gray-400 text-sm">Exception-based member management. Respond to plateaus, injuries, or churn risks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Exception Alert Feed (5 Columns) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 border-violet-500/10">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Bell size={20} className="text-violet-400" />
              Alert Feed (Action Required)
              {localAlerts.length > 0 && (
                <span className="ml-1 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold animate-bounce">
                  {localAlerts.length}
                </span>
              )}
            </h3>

            <div className="space-y-4">
              {localAlerts.map(alert => {
                const style = getAlertStyle(alert.type);
                return (
                  <div
                    key={alert.id}
                    onClick={() => handleAlertClick(alert.user_id)}
                    className={`border ${style.border} ${style.bg} rounded-xl p-4 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all relative group`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${style.text}`}>
                          {alert.type} Alert
                        </span>
                        <h4 className="text-xs font-bold text-white mt-1">{alert.user_email}</h4>
                        <p className="text-xs text-gray-300 mt-2 leading-relaxed">{alert.message}</p>
                      </div>

                      <button
                        onClick={(e) => handleResolveAlert(alert.id, e)}
                        className="text-[10px] bg-slate-900 border border-white/5 text-gray-400 hover:text-white px-2 py-1 rounded transition-all shrink-0 hover:bg-slate-850"
                      >
                        Resolve
                      </button>
                    </div>
                    <div className="text-[9px] text-gray-500 mt-3 text-right">
                      Logged on: {alert.date}
                    </div>
                  </div>
                );
              })}

              {localAlerts.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <UserCheck size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-semibold">Inbox Cleared</p>
                  <p className="text-xs text-gray-600 mt-1">No active plates, injury updates, or churn warnings.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Member Directory & Override (7 Columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Member Search */}
          <div className="glass-panel p-6">
            <h3 className="text-lg font-bold mb-4 text-white flex items-center gap-2">
              <Search size={20} className="text-violet-400" />
              Member Directory
            </h3>

            <div className="relative mb-6">
              <Search className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search member email address..."
                className="input-field pl-10 text-xs py-3"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
              {filteredMembers.map(m => {
                const profile = memberProfiles.find(p => p.user_id === m.id);
                const isSelected = selectedUserId === m.id;
                
                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedUserId(m.id);
                      setEditingDayIndex(0);
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex justify-between items-center ${
                      isSelected 
                        ? "border-violet-500 bg-violet-950/20" 
                        : "border-white/5 bg-slate-900/60 hover:bg-slate-900"
                    }`}
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white">{m.email}</h4>
                      <p className="text-[10px] text-gray-400 mt-1 uppercase">
                        Goal: {profile?.goal || "None"} • {profile?.experience || "Beginner"}
                      </p>
                    </div>
                    
                    <button className="text-xs p-1.5 rounded hover:bg-white/5 text-violet-400">
                      <Edit size={12} />
                    </button>
                  </div>
                );
              })}
              {filteredMembers.length === 0 && (
                <p className="text-center text-xs text-gray-500 py-6 col-span-2">No matching members found.</p>
              )}
            </div>
          </div>

          {/* Routine Manual Override Panel */}
          {selectedUserId && selectedProfile && (
            <div className="glass-panel p-6 border-violet-500/20 animate-fade-in">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Edit size={20} className="text-violet-400" />
                    Routine Override: {selectedMember?.email}
                  </h3>
                  
                  {/* Limitations badges */}
                  <div className="mt-1 flex gap-1.5 flex-wrap">
                    {selectedProfile.injuries.map(inj => (
                      <span key={inj} className="badge badge-suspended text-[9px] py-0.5 px-2">
                        Injury: {inj}
                      </span>
                    ))}
                    {selectedProfile.injuries.length === 0 && (
                      <span className="badge badge-active text-[9px] py-0.5 px-2">
                        No active injuries
                      </span>
                    )}
                  </div>
                </div>

                <button 
                  onClick={handleReTriggerAiEngine}
                  className="btn btn-secondary text-[10px] py-1 px-3 flex items-center gap-1.5 hover:border-violet-400/30"
                  title="Re-run AI workout calculation using current profile restrictions and gym inventory."
                >
                  <RefreshCw size={12} /> Re-Generate AI
                </button>
              </div>

              {/* Active Routine Day Tabs */}
              {selectedRoutine && selectedRoutine.days.length > 0 ? (
                <div>
                  <div className="flex gap-2 mb-4 overflow-x-auto pb-1 border-b border-white/5">
                    {selectedRoutine.days.map((day, idx) => (
                      <button
                        key={day.day_index}
                        onClick={() => setEditingDayIndex(idx)}
                        className={`pb-2 px-3 text-xs font-semibold border-b-2 transition-all shrink-0 ${
                          editingDayIndex === idx
                            ? "border-violet-500 text-violet-400 font-bold"
                            : "border-transparent text-gray-400 hover:text-white"
                        }`}
                      >
                        {day.name || `Day ${day.day_index}`}
                      </button>
                    ))}
                  </div>

                  {/* Day Exercise List */}
                  <div className="space-y-4">
                    {selectedRoutine.days[editingDayIndex]?.exercises.map((ex, exIdx) => (
                      <div key={exIdx} className="bg-slate-900/50 border border-white/5 rounded-xl p-4 relative group">
                        
                        {/* Upper row: Name & swapping details */}
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <div>
                            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                              {ex.primary_name}
                              <span className="text-[10px] text-gray-500 font-medium">({ex.equipment_category})</span>
                            </h4>
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              Fallback: <span className="text-gray-300 font-semibold">{ex.fallback_name}</span>
                            </p>
                          </div>

                          <div className="flex gap-1">
                            <button
                              onClick={() => handleSwapPrimaryFallback(editingDayIndex, exIdx)}
                              className="p-1.5 rounded bg-white/5 border border-white/5 hover:border-violet-500/20 text-violet-400 hover:bg-violet-950/20 transition-all cursor-pointer"
                              title="Swap primary and fallback exercises"
                            >
                              <ArrowLeftRight size={11} />
                            </button>
                            <button
                              onClick={() => handleDeleteExercise(editingDayIndex, exIdx)}
                              className="p-1.5 rounded bg-white/5 border border-white/5 hover:border-red-500/20 text-red-400 hover:bg-red-950/20 transition-all cursor-pointer"
                              title="Delete exercise"
                            >
                              <Trash size={11} />
                            </button>
                          </div>
                        </div>

                        {/* Prescriptions input override (Sets & Reps) */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-0.5">Target Sets</label>
                            <input
                              type="number"
                              value={ex.sets}
                              onChange={(e) => handleUpdateExerciseValue(editingDayIndex, exIdx, "sets", Number(e.target.value))}
                              className="input-field text-xs py-1.5 px-2.5"
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-0.5">Target Reps</label>
                            <input
                              type="text"
                              value={ex.reps}
                              onChange={(e) => handleUpdateExerciseValue(editingDayIndex, exIdx, "reps", e.target.value)}
                              className="input-field text-xs py-1.5 px-2.5"
                            />
                          </div>

                          <div className="col-span-2">
                            <label className="block text-[9px] font-bold text-gray-400 uppercase mb-0.5">Intensity Prescription</label>
                            <input
                              type="text"
                              value={ex.intensity}
                              onChange={(e) => handleUpdateExerciseValue(editingDayIndex, exIdx, "intensity", e.target.value)}
                              className="input-field text-xs py-1.5 px-2.5"
                            />
                          </div>
                        </div>

                      </div>
                    ))}

                    {selectedRoutine.days[editingDayIndex]?.exercises.length === 0 && (
                      <p className="text-center text-xs text-gray-500 py-6">All exercises cleared from this training split day.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 bg-slate-900/40 rounded-xl border border-white/5">
                  <p className="text-xs font-semibold text-white">No active workout routine initialized.</p>
                  <p className="text-[10px] text-gray-400 mt-1">This user needs to complete the onboarding wizard first.</p>
                </div>
              )}
            </div>
          )}

          {(!selectedUserId || !selectedProfile) && (
            <div className="glass-panel p-12 text-center text-gray-500 border-dashed border-white/5">
              <Edit size={40} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm font-semibold">No Member Selected</p>
              <p className="text-xs text-gray-600 mt-1">Click a member from the directory or feed to customize routines manually.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
