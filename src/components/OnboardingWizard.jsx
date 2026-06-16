import React, { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { ShieldAlert, ArrowRight, ArrowLeft, HeartPulse, User, Dumbbell, Calendar, Target, Activity } from "lucide-react";

export default function OnboardingWizard() {
  const { saveOnboarding } = useContext(AppContext);
  const [step, setStep] = useState(0);
  
  // State for onboarding form
  const [agreedDisclaimer, setAgreedDisclaimer] = useState(false);
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState("Male");
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);
  const [experience, setExperience] = useState("1-3 years");
  const [availabilityDays, setAvailabilityDays] = useState(3);
  const [availabilityTime, setAvailabilityTime] = useState(60);
  const [goal, setGoal] = useState("Hypertrophy");
  const [selectedInjuries, setSelectedInjuries] = useState([]);

  const injuryOptions = ["Lower Back", "Knee", "Shoulder", "Wrist", "Ankle", "Neck"];

  const toggleInjury = (injury) => {
    setSelectedInjuries(prev => 
      prev.includes(injury) ? prev.filter(i => i !== injury) : [...prev, injury]
    );
  };

  const handleNext = () => {
    if (step === 0 && !agreedDisclaimer) return;
    if (step < 5) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const profileData = {
      age: Number(age),
      gender,
      weight: Number(weight),
      height: Number(height),
      experience,
      availability_days: Number(availabilityDays),
      availability_time: Number(availabilityTime),
      goal,
      injuries: selectedInjuries
    };
    saveOnboarding(profileData);
  };

  // Step names
  const steps = [
    { title: "Legal Waiver", icon: HeartPulse },
    { title: "Basic Information", icon: User },
    { title: "Lifting Experience", icon: Dumbbell },
    { title: "Your Availability", icon: Calendar },
    { title: "Training Goal", icon: Target },
    { title: "Injuries & Limits", icon: Activity }
  ];

  const CurrentStepIcon = steps[step].icon;

  return (
    <div className="max-w-xl mx-auto p-4 w-full min-h-[500px] flex flex-col justify-between" style={{ minHeight: "550px" }}>
      {/* Header and Step Indicator */}
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white mb-2 flex items-center justify-center gap-2">
          <CurrentStepIcon size={24} className="text-cyan-400" />
          Onboarding: Step {step} of 5
        </h2>
        <p className="text-gray-400 text-xs uppercase tracking-wider">{steps[step].title}</p>
        
        {/* Progress bar */}
        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center py-4">
        {/* Step 0: Legal Disclaimer */}
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <div className="border border-red-500/20 bg-red-950/20 p-4 rounded-xl flex gap-3 text-red-200">
              <ShieldAlert size={28} className="shrink-0 text-red-400" />
              <div>
                <h3 className="font-bold text-sm text-red-400 mb-1">Medical Disclaimer & Liability Release</h3>
                <p className="text-xs leading-relaxed text-red-200">
                  By checking the agreement below, you acknowledge that you are participating in strenuous physical exercise at your own risk. The AI Workout Engine generates routines based on generalized algorithms and your submitted parameters.
                </p>
                <p className="text-xs leading-relaxed text-red-300 mt-2">
                  Always consult with a physician before starting any new exercise routine. You agree to hold the gym and SaaS platform harmless from any injuries or damages.
                </p>
              </div>
            </div>

            <label className="flex items-center gap-3 p-4 bg-slate-900/60 rounded-lg border border-white/5 cursor-pointer hover:bg-slate-900/90 transition-all">
              <input 
                type="checkbox"
                checked={agreedDisclaimer}
                onChange={(e) => setAgreedDisclaimer(e.target.checked)}
                className="w-5 h-5 accent-cyan-500 rounded"
              />
              <span className="text-sm text-gray-200 leading-tight">
                I read, understand, and agree to the Medical Disclaimer & Liability Waiver.
              </span>
            </label>
          </div>
        )}

        {/* Step 1: Basics */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Age (Years)</label>
              <input 
                type="number" 
                value={age} 
                onChange={(e) => setAge(e.target.value)} 
                className="input-field"
                min="14" max="100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Biological Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {["Male", "Female", "Other"].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`p-3 rounded-lg border text-sm font-semibold transition-all ${
                      gender === g 
                        ? "border-cyan-500 bg-cyan-950/20 text-cyan-400" 
                        : "border-white/5 bg-slate-900/60 text-gray-400 hover:bg-slate-900"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Weight (kg)</label>
                <input 
                  type="number" 
                  value={weight} 
                  onChange={(e) => setWeight(e.target.value)} 
                  className="input-field"
                  min="30" max="250"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Height (cm)</label>
                <input 
                  type="number" 
                  value={height} 
                  onChange={(e) => setHeight(e.target.value)} 
                  className="input-field"
                  min="100" max="250"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Experience */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <label className="block text-sm font-medium text-gray-300 mb-2">Weight Lifting Experience</label>
            <div className="space-y-2">
              {[
                { val: "Never lifted", desc: "Just starting out. Focus on bodyweight and lightweight basics." },
                { val: "Under 1 year", desc: "Familiar with lifts but still building base strength & form." },
                { val: "1-3 years", desc: "Consistent lifter looking for progressive muscle/strength gains." },
                { val: "Advanced", desc: "Experienced lifter tracking progressive overload meticulously." }
              ].map(opt => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setExperience(opt.val)}
                  className={`w-full p-4 rounded-xl text-left border transition-all ${
                    experience === opt.val
                      ? "border-cyan-500 bg-cyan-950/20"
                      : "border-white/5 bg-slate-900/60 hover:bg-slate-900"
                  }`}
                >
                  <p className={`font-bold text-sm ${experience === opt.val ? "text-cyan-400" : "text-white"}`}>{opt.val}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Availability */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Days Per Week</label>
                <span className="text-cyan-400 font-extrabold text-lg">{availabilityDays} Days</span>
              </div>
              <input 
                type="range"
                min="1" max="7"
                value={availabilityDays}
                onChange={(e) => setAvailabilityDays(e.target.value)}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <p className="text-xs text-gray-500 mt-2">
                AI splits routines into full-body (1-2 days), push/pull/legs (3 days), or upper/lower splits (4+ days).
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Time Per Session</label>
                <span className="text-cyan-400 font-extrabold text-lg">{availabilityTime} mins</span>
              </div>
              <input 
                type="range"
                min="30" max="120" step="5"
                value={availabilityTime}
                onChange={(e) => setAvailabilityTime(e.target.value)}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          </div>
        )}

        {/* Step 4: Goals */}
        {step === 4 && (
          <div className="space-y-3 animate-fade-in">
            <label className="block text-sm font-medium text-gray-300 mb-1">What is your primary goal?</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: "Hypertrophy", desc: "Build muscle mass & size", color: "from-cyan-400 to-teal-400" },
                { val: "Strength", desc: "Max power & lifting output", color: "from-amber-400 to-orange-400" },
                { val: "Fat Loss", desc: "Caloric deficit & lean tone", color: "from-emerald-400 to-green-400" },
                { val: "Recomposition", desc: "Simultaneous lose fat + build", color: "from-purple-400 to-pink-400" }
              ].map(g => (
                <button
                  key={g.val}
                  type="button"
                  onClick={() => setGoal(g.val)}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    goal === g.val
                      ? "border-cyan-500 bg-cyan-950/20 scale-[1.02]"
                      : "border-white/5 bg-slate-900/60 hover:bg-slate-900"
                  }`}
                >
                  <span className={`text-sm font-bold bg-gradient-to-r ${g.color} bg-clip-text text-transparent`}>
                    {g.val}
                  </span>
                  <span className="text-xs text-gray-400 mt-2">{g.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Clinical Injuries */}
        {step === 5 && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-slate-900/40 border border-white/5 p-3 rounded-lg text-xs text-gray-400">
              <span className="text-amber-400 font-bold block mb-1">🚨 AI Strict Contraindication Filter Active</span>
              Select any areas with injuries, strains, or chronic pain. The generator will exclude restricted exercises and recommend alternatives automatically.
            </div>

            <label className="block text-sm font-medium text-gray-300">Select Joint/Injury limitations:</label>
            <div className="grid grid-cols-3 gap-2">
              {injuryOptions.map(injury => {
                const isSelected = selectedInjuries.includes(injury);
                return (
                  <button
                    key={injury}
                    type="button"
                    onClick={() => toggleInjury(injury)}
                    className={`p-3 rounded-lg border text-xs font-semibold transition-all ${
                      isSelected 
                        ? "border-red-500 bg-red-950/20 text-red-400" 
                        : "border-white/5 bg-slate-900/60 text-gray-400 hover:bg-slate-900"
                    }`}
                  >
                    {injury}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex justify-between items-center border-t border-white/5 pt-4">
        {step > 0 ? (
          <button 
            onClick={handleBack}
            className="btn btn-secondary py-2.5"
          >
            <ArrowLeft size={16} className="mr-1" /> Back
          </button>
        ) : (
          <div /> // placeholder to align next button right
        )}

        {step < 5 ? (
          <button 
            onClick={handleNext}
            disabled={step === 0 && !agreedDisclaimer}
            className="btn btn-primary-user py-2.5 disabled:opacity-45 disabled:pointer-events-none"
          >
            Next <ArrowRight size={16} className="ml-1" />
          </button>
        ) : (
          <button 
            onClick={handleSubmit}
            className="btn btn-primary-user py-2.5 font-bold"
          >
            Generate Routine <ArrowRight size={16} className="ml-1" />
          </button>
        )}
      </div>
    </div>
  );
}
