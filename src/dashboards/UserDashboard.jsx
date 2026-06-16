import React, { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import OnboardingWizard from "../components/OnboardingWizard";
import CustomSvgChart from "../components/CustomSvgChart";
import { Dumbbell, Calendar, BarChart3, CheckCircle, Flame, MapPin, ArrowRightLeft, Check, Circle, Edit2, Play, Save, ChevronLeft, ChevronRight, X } from "lucide-react";

export default function UserDashboard() {
  const { 
    currentUser, 
    memberProfiles, 
    routines, 
    activityLogs, 
    logWorkoutSet, 
    saveOnboarding 
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState("routine");
  const [activeDayIdx, setActiveDayIdx] = useState(0);

  // Workout logging active session state
  const [activeWorkoutDay, setActiveWorkoutDay] = useState(null);
  const [workoutLogInputs, setWorkoutLogInputs] = useState({}); // { 'exerciseId_setIndex': { weight: 0, reps: 0, rpe: 8 } }
  const [completedSets, setCompletedSets] = useState({}); // { 'exerciseId_setIndex': true }
  const [isSwappedToFallback, setIsSwappedToFallback] = useState({}); // { 'exerciseId': boolean }

  // Bodyweight logger state
  const [bodyweightLog, setBodyweightLog] = useState("");

  const profile = memberProfiles.find(p => p.user_id === currentUser.id);

  // 1. If onboarding is not completed, enforce Onboarding Wizard
  if (!profile || !profile.has_completed_onboarding) {
    return (
      <div className="max-w-md mx-auto my-12 glass-panel p-6 border-cyan-500/20">
        <OnboardingWizard />
      </div>
    );
  }

  const routine = routines.find(r => r.user_id === currentUser.id);

  // Get filtered activity logs for weight progress charts
  const userLogs = activityLogs.filter(l => l.user_id === currentUser.id);

  // Group bodyweight records
  const bodyweightData = userLogs
    .filter(l => l.exercise_id === "bodyweight")
    .map(l => ({ label: l.date, value: l.actual_weight_kg }))
    .sort((a,b) => new Date(a.label) - new Date(b.label));

  // Compute 1RM progress for strength charts
  // Epley 1RM Formula: Weight * (1 + Reps / 30)
  const strengthLifts = userLogs.filter(l => l.exercise_id !== "bodyweight");
  
  // Group by date, get max 1RM per date
  const strengthDataByDate = {};
  strengthLifts.forEach(log => {
    const oneRm = log.actual_weight_kg * (1 + log.reps_completed / 30);
    if (!strengthDataByDate[log.date] || oneRm > strengthDataByDate[log.date]) {
      strengthDataByDate[log.date] = oneRm;
    }
  });

  const strengthChartData = Object.keys(strengthDataByDate)
    .map(date => ({ label: date, value: strengthDataByDate[date] }))
    .sort((a,b) => new Date(a.label) - new Date(b.label));

  // Toggle fallback setting
  const toggleFallback = (exId) => {
    setIsSwappedToFallback(prev => ({
      ...prev,
      [exId]: !prev[exId]
    }));
  };

  // Launch workout mode
  const startWorkoutMode = (day) => {
    setActiveWorkoutDay(day);
    setIsSwappedToFallback({});
    
    // Seed default input values from initial recommendations
    const initialInputs = {};
    const initialCompleted = {};
    day.exercises.forEach(ex => {
      for (let s = 1; s <= ex.sets; s++) {
        const key = `${ex.exercise_id}_${s}`;
        initialInputs[key] = {
          weight: 20, // baseline placeholder
          reps: ex.reps.includes("-") ? Number(ex.reps.split("-")[0]) : 8,
          rpe: 8
        };
        initialCompleted[key] = false;
      }
    });
    setWorkoutLogInputs(initialInputs);
    setCompletedSets(initialCompleted);
  };

  const handleInputChange = (exId, setIdx, field, val) => {
    const key = `${exId}_${setIdx}`;
    setWorkoutLogInputs(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: val
      }
    }));
  };

  const toggleSetComplete = (exId, setIdx) => {
    const key = `${exId}_${setIdx}`;
    setCompletedSets(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSaveWorkout = () => {
    if (!activeWorkoutDay) return;

    // Save completed sets to context/database
    const dateStr = new Date().toISOString().split("T")[0];
    activeWorkoutDay.exercises.forEach(ex => {
      const isSwapped = isSwappedToFallback[ex.exercise_id];
      const displayName = isSwapped ? ex.fallback_name : ex.primary_name;
      
      for (let s = 1; s <= ex.sets; s++) {
        const key = `${ex.exercise_id}_${s}`;
        if (completedSets[key]) {
          const input = workoutLogInputs[key];
          logWorkoutSet(
            ex.exercise_id, 
            displayName, 
            dateStr, 
            s, 
            input.reps, 
            input.weight, 
            input.rpe
          );
        }
      }
    });

    setActiveWorkoutDay(null);
    setActiveTab("progress");
  };

  const handleLogBodyweightSubmit = (e) => {
    e.preventDefault();
    if (!bodyweightLog) return;
    const dateStr = new Date().toISOString().split("T")[0];
    
    // Log bodyweight as special exercise log
    logWorkoutSet("bodyweight", "Body Weight", dateStr, 1, 1, bodyweightLog, 0);
    setBodyweightLog("");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8 animate-fade-in">
      
      {/* Mobile Frame Container */}
      <div className="glass-panel rounded-3xl overflow-hidden border-cyan-500/10 shadow-cyan-500/5 shadow-2xl relative flex flex-col" style={{ minHeight: "650px" }}>
        
        {/* Profile Card Header */}
        <div className="bg-slate-900/80 p-5 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-extrabold">
              {currentUser.email.substring(0,2).toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{currentUser.email.split("@")[0]}</h3>
              <p className="text-[10px] text-gray-400">Goal: <span className="text-cyan-400 font-semibold">{profile.goal}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-full border border-white/5">
            <Flame size={12} className="text-orange-400 animate-pulse" />
            <span className="text-[10px] text-white font-bold">3 Day Streak</span>
          </div>
        </div>

        {/* Tab Selector Row */}
        <div className="grid grid-cols-3 bg-slate-900/30 border-b border-white/5 text-center">
          <button
            onClick={() => setActiveTab("routine")}
            className={`py-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "routine" ? "text-cyan-400 bg-slate-900/60 font-bold border-b border-cyan-500" : "text-gray-400 hover:text-white"
            }`}
          >
            <Calendar size={14} /> Split View
          </button>
          <button
            onClick={() => setActiveTab("progress")}
            className={`py-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "progress" ? "text-cyan-400 bg-slate-900/60 font-bold border-b border-cyan-500" : "text-gray-400 hover:text-white"
            }`}
          >
            <BarChart3 size={14} /> Progress
          </button>
          <button
            onClick={() => {
              // Trigger wizard override
              saveOnboarding({
                ...profile,
                has_completed_onboarding: false
              });
            }}
            className="py-3 text-xs font-semibold flex items-center justify-center gap-1.5 text-gray-500 hover:text-gray-300 transition-all border-l border-white/5"
          >
            <Edit2 size={12} /> Reset Profile
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 p-5 overflow-y-auto" style={{ maxHeight: "450px" }}>
          
          {/* Tab 1: Routine Day Split View */}
          {activeTab === "routine" && (
            <div className="space-y-6">
              {routine && routine.days.length > 0 ? (
                <div>
                  {/* Days split pill buttons */}
                  <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                    {routine.days.map((day, idx) => (
                      <button
                        key={day.day_index}
                        onClick={() => setActiveDayIdx(idx)}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all shrink-0 ${
                          activeDayIdx === idx 
                            ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20" 
                            : "bg-slate-900 border border-white/5 text-gray-400 hover:text-white"
                        }`}
                      >
                        {day.name}
                      </button>
                    ))}
                  </div>

                  {/* Highlight Day details */}
                  <div className="bg-slate-900/40 rounded-2xl border border-white/5 p-4 mb-4">
                    <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">{routine.days[activeDayIdx].name}</h4>
                        <p className="text-[9px] text-gray-400 uppercase mt-0.5">{routine.days[activeDayIdx].exercises.length} Movements Scheduled</p>
                      </div>
                      <button
                        onClick={() => startWorkoutMode(routine.days[activeDayIdx])}
                        className="btn btn-primary-user text-[11px] py-1.5 px-3 flex items-center gap-1 font-bold shrink-0"
                      >
                        <Play size={10} fill="currentColor" /> Start Workout
                      </button>
                    </div>

                    {/* Exercise List */}
                    <div className="space-y-3">
                      {routine.days[activeDayIdx].exercises.map((ex, idx) => (
                        <div key={idx} className="bg-slate-950/40 rounded-xl p-3 border border-white/5 hover:border-white/10 transition-all">
                          <div className="flex justify-between items-start gap-3">
                            <div>
                              <h5 className="text-xs font-bold text-white leading-tight">{ex.primary_name}</h5>
                              <p className="text-[10px] text-gray-400 mt-1 uppercase flex items-center gap-1">
                                <MapPin size={10} className="text-cyan-400" />
                                {ex.location_tag}
                              </p>
                            </div>
                            <span className="text-[9px] badge badge-tier-basic px-2 font-bold shrink-0 uppercase">
                              {ex.equipment_category}
                            </span>
                          </div>
                          
                          <div className="mt-3 bg-slate-900/80 rounded-lg p-2.5 text-[10px] text-gray-300 border border-white/5">
                            Sets: <strong className="text-white">{ex.sets}</strong> | Reps: <strong className="text-white">{ex.reps}</strong>
                            <p className="text-gray-400 text-[9px] mt-1 leading-normal italic">{ex.intensity}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Dumbbell size={32} className="mx-auto mb-2 opacity-30 text-cyan-400" />
                  <p className="text-xs font-bold text-white">Generating routine...</p>
                  <p className="text-[10px] text-gray-500 mt-1">AI Routine calculation initialized.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Progress charts */}
          {activeTab === "progress" && (
            <div className="space-y-6">
              {/* Bodyweight Tracker input */}
              <div className="glass-card">
                <h4 className="text-xs font-bold text-white mb-2 uppercase tracking-wide">Log Daily Weight</h4>
                <form onSubmit={handleLogBodyweightSubmit} className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={bodyweightLog}
                    onChange={(e) => setBodyweightLog(e.target.value)}
                    placeholder="Today's weight (kg)..."
                    className="input-field text-xs py-1.5 flex-1"
                  />
                  <button type="submit" className="btn btn-primary-user text-xs py-1 px-3">
                    Log
                  </button>
                </form>
              </div>

              {/* Weight chart */}
              <div>
                <CustomSvgChart 
                  data={bodyweightData} 
                  title="Bodyweight progression" 
                  unit="kg" 
                  lineColor="#22d3ee" 
                />
              </div>

              {/* Strength chart */}
              <div>
                <CustomSvgChart 
                  data={strengthChartData} 
                  title="Estimated 1RM (Peak Lift Strength)" 
                  unit="kg" 
                  lineColor="#a78bfa" 
                />
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Workout mode active Full Overlay (Modal-like) */}
      {activeWorkoutDay && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 max-h-[90vh] overflow-y-auto border-cyan-500/20 relative">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-4">
              <div>
                <span className="text-[9px] bg-cyan-950 border border-cyan-800 text-cyan-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                  Workout Mode
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{activeWorkoutDay.name}</h3>
              </div>
              
              <button 
                onClick={() => setActiveWorkoutDay(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg bg-slate-900 border border-white/5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* List of workout exercises */}
            <div className="space-y-6 mb-6">
              {activeWorkoutDay.exercises.map((ex, exIdx) => {
                const isSwapped = isSwappedToFallback[ex.exercise_id];
                const activeName = isSwapped ? ex.fallback_name : ex.primary_name;
                
                return (
                  <div key={exIdx} className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
                    
                    {/* Exercise title & swap alternative controller */}
                    <div className="flex justify-between items-start gap-4 mb-3 pb-2 border-b border-white/5">
                      <div>
                        <h4 className="text-xs font-bold text-white leading-tight flex items-center gap-1.5">
                          {activeName}
                          {isSwapped && (
                            <span className="text-[8px] bg-purple-950 border border-purple-800 text-purple-300 py-0.5 px-1 rounded font-bold">
                              ALTERNATIVE
                            </span>
                          )}
                        </h4>
                        <p className="text-[9px] text-gray-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                          <MapPin size={10} className="text-cyan-400" />
                          {ex.location_tag}
                        </p>
                      </div>

                      <button
                        onClick={() => toggleFallback(ex.exercise_id)}
                        className="btn btn-secondary text-[8px] py-1 px-2 flex items-center gap-1 font-bold"
                        title="Swap to Alternative exercise option"
                      >
                        <ArrowRightLeft size={10} /> Alternate
                      </button>
                    </div>

                    {/* Prescriptions */}
                    <p className="text-[9px] italic text-gray-400 mb-4">{ex.intensity}</p>

                    {/* Sets Logger fields */}
                    <div className="space-y-3">
                      {Array.from({ length: ex.sets }).map((_, sIdx) => {
                        const setNum = sIdx + 1;
                        const key = `${ex.exercise_id}_${setNum}`;
                        const isSetComplete = completedSets[key];
                        const input = workoutLogInputs[key] || { weight: 20, reps: 8, rpe: 8 };

                        return (
                          <div 
                            key={setNum} 
                            className={`grid grid-cols-4 gap-2 items-center p-2 rounded-lg transition-all ${
                              isSetComplete ? "bg-cyan-950/10 border border-cyan-500/20" : "bg-slate-950/40 border border-transparent"
                            }`}
                          >
                            <span className="text-xs font-bold text-gray-400 text-center">Set {setNum}</span>
                            
                            {/* Weight input */}
                            <div>
                              <input
                                type="number"
                                value={input.weight}
                                onChange={(e) => handleInputChange(ex.exercise_id, setNum, "weight", e.target.value)}
                                className="w-full text-center bg-slate-900 border border-white/5 rounded py-1 text-xs text-white"
                                placeholder="kg"
                              />
                            </div>

                            {/* Reps input */}
                            <div>
                              <input
                                type="number"
                                value={input.reps}
                                onChange={(e) => handleInputChange(ex.exercise_id, setNum, "reps", e.target.value)}
                                className="w-full text-center bg-slate-900 border border-white/5 rounded py-1 text-xs text-white"
                                placeholder="reps"
                              />
                            </div>

                            {/* RPE input */}
                            <div className="flex gap-2 items-center">
                              <select
                                value={input.rpe}
                                onChange={(e) => handleInputChange(ex.exercise_id, setNum, "rpe", e.target.value)}
                                className="w-full text-center bg-slate-900 border border-white/5 rounded py-1 text-xs text-white"
                              >
                                {Array.from({ length: 10 }).map((_, i) => (
                                  <option key={i+1} value={i+1}>@{i+1}</option>
                                ))}
                              </select>

                              {/* Complete set checkbox */}
                              <button
                                onClick={() => toggleSetComplete(ex.exercise_id, setNum)}
                                className="p-1 rounded hover:bg-white/5 transition-all text-cyan-400 shrink-0"
                              >
                                {isSetComplete ? <CheckCircle size={16} fill="currentColor" className="text-cyan-500" /> : <Circle size={16} className="text-gray-600" />}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Bottom Actions */}
            <div className="flex gap-3 pt-4 border-t border-white/5">
              <button
                onClick={handleSaveWorkout}
                className="flex-1 btn btn-primary-user font-bold"
              >
                <Save size={16} className="mr-1" /> Log & Finish Workout
              </button>
              <button
                onClick={() => setActiveWorkoutDay(null)}
                className="btn btn-secondary text-xs"
              >
                Discard
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
