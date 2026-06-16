import React, { createContext, useState, useEffect } from "react";
import { initLocalStorageDB, INITIAL_USERS, INITIAL_GYMS } from "../db/mockData";
import { generateRoutine } from "../utils/aiEngine";

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [gyms, setGyms] = useState([]);
  const [users, setUsers] = useState([]);
  const [exerciseLibrary, setExerciseLibrary] = useState([]);
  const [gymEquipment, setGymEquipment] = useState([]);
  const [memberProfiles, setMemberProfiles] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const [currentUser, setCurrentUser] = useState(null);
  const [currentGym, setCurrentGym] = useState(null);
  const [isGymSuspended, setIsGymSuspended] = useState(false);

  // Load all DB states from LocalStorage on mount
  useEffect(() => {
    initLocalStorageDB();
    reloadDBState();
  }, []);

  const reloadDBState = () => {
    const loadedGyms = JSON.parse(localStorage.getItem("gyms")) || [];
    const loadedUsers = JSON.parse(localStorage.getItem("users")) || [];
    const loadedLibrary = JSON.parse(localStorage.getItem("exercise_library")) || [];
    const loadedEquipment = JSON.parse(localStorage.getItem("gym_equipment")) || [];
    const loadedProfiles = JSON.parse(localStorage.getItem("member_profiles")) || [];
    const loadedRoutines = JSON.parse(localStorage.getItem("routines")) || [];
    const loadedLogs = JSON.parse(localStorage.getItem("activity_logs")) || [];
    const loadedAlerts = JSON.parse(localStorage.getItem("alerts")) || [];

    setGyms(loadedGyms);
    setUsers(loadedUsers);
    setExerciseLibrary(loadedLibrary);
    setGymEquipment(loadedEquipment);
    setMemberProfiles(loadedProfiles);
    setRoutines(loadedRoutines);
    setActivityLogs(loadedLogs);
    setAlerts(loadedAlerts);

    // Sync current session state if already logged in
    const cachedUser = JSON.parse(sessionStorage.getItem("current_user"));
    if (cachedUser) {
      const liveUser = loadedUsers.find(u => u.id === cachedUser.id);
      if (liveUser) {
        setCurrentUser(liveUser);
        if (liveUser.gym_id) {
          const gym = loadedGyms.find(g => g.id === liveUser.gym_id);
          setCurrentGym(gym);
          setIsGymSuspended(gym ? !gym.status_active : false);
        } else {
          setCurrentGym(null);
          setIsGymSuspended(false);
        }
      }
    }
  };

  // Login handler
  const login = (email, password) => {
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password_hash === password);
    if (!foundUser) return { success: false, error: "Invalid email or password" };

    setCurrentUser(foundUser);
    sessionStorage.setItem("current_user", JSON.stringify(foundUser));

    if (foundUser.gym_id) {
      const gym = gyms.find(g => g.id === foundUser.gym_id);
      setCurrentGym(gym);
      setIsGymSuspended(gym ? !gym.status_active : false);
    } else {
      setCurrentGym(null);
      setIsGymSuspended(false);
    }

    return { success: true };
  };

  // Register member with invite code
  const registerMember = (email, password, inviteCode) => {
    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: "Email is already registered" };
    }

    // Match invite code
    const matchingGym = gyms.find(g => g.invite_code.toUpperCase() === inviteCode.trim().toUpperCase());
    if (!matchingGym) {
      return { success: false, error: "Invalid Invite Code. Please contact your gym administrator." };
    }

    // Create new User record
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      email: email.trim(),
      password_hash: password,
      role: "user",
      gym_id: matchingGym.id
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setUsers(updatedUsers);

    // Create empty member profile
    const updatedProfiles = [...memberProfiles, {
      user_id: newId,
      has_completed_onboarding: false,
      injuries: []
    }];
    localStorage.setItem("member_profiles", JSON.stringify(updatedProfiles));
    setMemberProfiles(updatedProfiles);

    // Login user immediately
    setCurrentUser(newUser);
    setCurrentGym(matchingGym);
    setIsGymSuspended(!matchingGym.status_active);
    sessionStorage.setItem("current_user", JSON.stringify(newUser));

    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentGym(null);
    setIsGymSuspended(false);
    sessionStorage.removeItem("current_user");
  };

  // Role switching utility
  const switchUserRole = (userId) => {
    const foundUser = users.find(u => u.id === Number(userId));
    if (foundUser) {
      setCurrentUser(foundUser);
      sessionStorage.setItem("current_user", JSON.stringify(foundUser));
      if (foundUser.gym_id) {
        const gym = gyms.find(g => g.id === foundUser.gym_id);
        setCurrentGym(gym);
        setIsGymSuspended(gym ? !gym.status_active : false);
      } else {
        setCurrentGym(null);
        setIsGymSuspended(false);
      }
    }
  };

  // SUPER ADMIN ACTIONS

  const suspendGym = (gymId, isSuspended) => {
    const updatedGyms = gyms.map(g => g.id === gymId ? { ...g, status_active: !isSuspended } : g);
    localStorage.setItem("gyms", JSON.stringify(updatedGyms));
    setGyms(updatedGyms);

    // Update active context if currently logged in user belongs to it
    if (currentGym && currentGym.id === gymId) {
      setIsGymSuspended(isSuspended);
      setCurrentGym(prev => ({ ...prev, status_active: !isSuspended }));
    }
  };

  const addGym = (name, subscriptionTier, adminEmail) => {
    const newGymId = gyms.length > 0 ? Math.max(...gyms.map(g => g.id)) + 1 : 1;
    const inviteCode = `${name.replace(/\s+/g, "").substring(0, 5).toUpperCase()}-JOIN`;
    const newGym = {
      id: newGymId,
      name,
      subscription_tier: subscriptionTier,
      status_active: true,
      invite_code: inviteCode
    };

    // Create Admin User
    const newUserId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newAdmin = {
      id: newUserId,
      email: adminEmail,
      password_hash: "password",
      role: "gym_admin",
      gym_id: newGymId
    };

    const updatedGyms = [...gyms, newGym];
    const updatedUsers = [...users, newAdmin];

    localStorage.setItem("gyms", JSON.stringify(updatedGyms));
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setGyms(updatedGyms);
    setUsers(updatedUsers);
  };

  const addExerciseToGlobal = (ex) => {
    const newId = `e${exerciseLibrary.length + 1}`;
    const newEx = { id: newId, ...ex };
    const updated = [...exerciseLibrary, newEx];
    localStorage.setItem("exercise_library", JSON.stringify(updated));
    setExerciseLibrary(updated);
  };

  const updateExerciseInGlobal = (ex) => {
    const updated = exerciseLibrary.map(e => e.id === ex.id ? ex : e);
    localStorage.setItem("exercise_library", JSON.stringify(updated));
    setExerciseLibrary(updated);
  };

  const deleteExerciseFromGlobal = (id) => {
    const updated = exerciseLibrary.filter(e => e.id !== id);
    localStorage.setItem("exercise_library", JSON.stringify(updated));
    setExerciseLibrary(updated);
  };

  // GYM ADMIN ACTIONS

  const addEquipment = (eq) => {
    const newId = gymEquipment.length > 0 ? Math.max(...gymEquipment.map(e => e.id)) + 1 : 1;
    const newEq = { id: newId, gym_id: currentGym.id, ...eq };
    const updated = [...gymEquipment, newEq];
    localStorage.setItem("gym_equipment", JSON.stringify(updated));
    setGymEquipment(updated);
  };

  const removeEquipment = (eqId) => {
    const updated = gymEquipment.filter(e => e.id !== eqId);
    localStorage.setItem("gym_equipment", JSON.stringify(updated));
    setGymEquipment(updated);
  };

  const addCoach = (email) => {
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newCoach = {
      id: newId,
      email,
      password_hash: "password",
      role: "coach",
      gym_id: currentGym.id
    };
    const updated = [...users, newCoach];
    localStorage.setItem("users", JSON.stringify(updated));
    setUsers(updated);
  };

  // USER & ONBOARDING ACTIONS

  const saveOnboarding = (profileData) => {
    const existingIndex = memberProfiles.findIndex(p => p.user_id === currentUser.id);
    let updatedProfiles = [...memberProfiles];

    const currentProfile = {
      user_id: currentUser.id,
      ...profileData,
      has_completed_onboarding: true
    };

    // Rule 1 & Rule 2: Trigger AI Engine to auto-generate the first routine
    const fullDbState = {
      exercise_library: exerciseLibrary,
      gym_equipment: gymEquipment
    };
    const generatedRoutine = generateRoutine(currentProfile, currentUser.gym_id, fullDbState);

    // Save profile
    if (existingIndex !== -1) {
      // Check if injury profile changed to raise Alert
      const oldProfile = memberProfiles[existingIndex];
      const addedInjuries = profileData.injuries.filter(inj => !oldProfile.injuries.includes(inj));
      if (addedInjuries.length > 0) {
        // Raise Injury alert
        raiseAlert(currentUser.id, currentUser.email, "Injury Update", `Member profile injury update: added ${addedInjuries.join(", ")}`);
      }
      updatedProfiles[existingIndex] = currentProfile;
    } else {
      updatedProfiles.push(currentProfile);
      if (profileData.injuries.length > 0) {
        raiseAlert(currentUser.id, currentUser.email, "Injury Update", `Member completed onboarding with injuries: ${profileData.injuries.join(", ")}`);
      }
    }

    // Save routine
    const filteredRoutines = routines.filter(r => r.user_id !== currentUser.id);
    const updatedRoutines = [...filteredRoutines, generatedRoutine];

    localStorage.setItem("member_profiles", JSON.stringify(updatedProfiles));
    localStorage.setItem("routines", JSON.stringify(updatedRoutines));

    setMemberProfiles(updatedProfiles);
    setRoutines(updatedRoutines);
  };

  const logWorkoutSet = (exerciseId, primaryName, date, setIndex, reps, weight, rpe) => {
    const newId = `log_${Date.now()}_${setIndex}`;
    const newLog = {
      id: newId,
      user_id: currentUser.id,
      exercise_id: exerciseId,
      date,
      set_index: setIndex,
      reps_completed: Number(reps),
      actual_weight_kg: Number(weight),
      RPE_score: Number(rpe)
    };

    const updatedLogs = [...activityLogs, newLog];
    localStorage.setItem("activity_logs", JSON.stringify(updatedLogs));
    setActivityLogs(updatedLogs);

    // Check for Plateau Alerts (3 weeks of identical volume & intensity on compound movements)
    checkPlateauAlert(currentUser.id, exerciseId, primaryName, updatedLogs);
  };

  const triggerMockChurnAlert = (userId, email) => {
    raiseAlert(userId, email, "Churn Risk", "Member missed 3 consecutive scheduled workouts.");
  };

  const checkPlateauAlert = (userId, exerciseId, exerciseName, allLogs) => {
    // We group logs by date for this exercise
    const userExerciseLogs = allLogs.filter(l => l.user_id === userId && l.exercise_id === exerciseId);
    
    // Group sets by date
    const dateGroups = {};
    userExerciseLogs.forEach(log => {
      if (!dateGroups[log.date]) dateGroups[log.date] = [];
      dateGroups[log.date].push(log);
    });

    // Sort dates descending
    const sortedDates = Object.keys(dateGroups).sort((a, b) => new Date(b) - new Date(a));
    if (sortedDates.length < 3) return; // Need at least 3 workouts to evaluate

    // Get sets of the last 3 workouts
    const workout1 = dateGroups[sortedDates[0]].sort((a,b) => a.set_index - b.set_index);
    const workout2 = dateGroups[sortedDates[1]].sort((a,b) => a.set_index - b.set_index);
    const workout3 = dateGroups[sortedDates[2]].sort((a,b) => a.set_index - b.set_index);

    // Compare set structures (must match in length, weight, reps, RPE)
    const isIdentical = (wA, wB) => {
      if (wA.length !== wB.length) return false;
      for (let i = 0; i < wA.length; i++) {
        if (wA[i].reps_completed !== wB[i].reps_completed ||
            wA[i].actual_weight_kg !== wB[i].actual_weight_kg ||
            wA[i].RPE_score !== wB[i].RPE_score) {
          return false;
        }
      }
      return true;
    };

    if (isIdentical(workout1, workout2) && isIdentical(workout2, workout3)) {
      // Raise alert
      const email = users.find(u => u.id === userId)?.email || "Member";
      const weightLogged = workout1[0]?.actual_weight_kg || 0;
      const repsLogged = workout1[0]?.reps_completed || 0;
      const rpeLogged = workout1[0]?.RPE_score || 0;
      const msg = `Member has logged identical sets (${weightLogged}kg x ${repsLogged} reps @ RPE ${rpeLogged}) for 3 consecutive weeks on ${exerciseName}.`;
      
      raiseAlert(userId, email, "Plateau", msg);
    }
  };

  const raiseAlert = (userId, email, type, message) => {
    // Avoid creating duplicate alert if already active
    const activeAlerts = JSON.parse(localStorage.getItem("alerts")) || [];
    const isDuplicate = activeAlerts.some(a => a.user_id === userId && a.type === type && a.active);
    if (isDuplicate) return;

    const newAlert = {
      id: `alert_${Date.now()}`,
      gym_id: currentUser ? currentUser.gym_id : 1,
      user_id: userId,
      user_email: email,
      type,
      message,
      date: new Date().toISOString().split("T")[0],
      active: true
    };

    const updatedAlerts = [...activeAlerts, newAlert];
    localStorage.setItem("alerts", JSON.stringify(updatedAlerts));
    setAlerts(updatedAlerts);
  };

  // COACH ACTIONS

  const resolveAlert = (alertId) => {
    const updatedAlerts = alerts.map(a => a.id === alertId ? { ...a, active: false } : a);
    localStorage.setItem("alerts", JSON.stringify(updatedAlerts));
    setAlerts(updatedAlerts);
  };

  const overrideUserRoutine = (userId, newRoutine) => {
    const updated = routines.map(r => r.user_id === userId ? newRoutine : r);
    localStorage.setItem("routines", JSON.stringify(updated));
    setRoutines(updated);
  };

  const resetAllData = () => {
    localStorage.removeItem("gyms");
    localStorage.removeItem("users");
    localStorage.removeItem("exercise_library");
    localStorage.removeItem("gym_equipment");
    localStorage.removeItem("member_profiles");
    localStorage.removeItem("routines");
    localStorage.removeItem("activity_logs");
    localStorage.removeItem("alerts");
    sessionStorage.removeItem("current_user");

    initLocalStorageDB();
    reloadDBState();
    setCurrentUser(null);
    setCurrentGym(null);
    setIsGymSuspended(false);
  };

  return (
    <AppContext.Provider
      value={{
        gyms,
        users,
        exerciseLibrary,
        gymEquipment,
        memberProfiles,
        routines,
        activityLogs,
        alerts,
        currentUser,
        currentGym,
        isGymSuspended,
        login,
        registerMember,
        logout,
        switchUserRole,
        suspendGym,
        addGym,
        addExerciseToGlobal,
        updateExerciseInGlobal,
        deleteExerciseFromGlobal,
        addEquipment,
        removeEquipment,
        addCoach,
        saveOnboarding,
        logWorkoutSet,
        triggerMockChurnAlert,
        resolveAlert,
        overrideUserRoutine,
        resetAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
