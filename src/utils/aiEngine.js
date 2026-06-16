// AI Routine Generator Engine for Gym SaaS Platform

export function generateRoutine(profile, gymId, db) {
  const { injuries = [], goal = "Hypertrophy", availability_days = 3, experience = "1-3 years" } = profile;
  
  // 1. Get Gym Equipment Categories
  const gymEquip = db.gym_equipment || [];
  const localEquipment = gymEquip.filter(eq => eq.gym_id === Number(gymId));
  const availableCategories = new Set(localEquipment.map(eq => eq.equipment_category));
  availableCategories.add("bodyweight"); // Bodyweight is always available

  // 2. Filter Exercise Library (Rule 1 & Rule 2)
  const globalLibrary = db.exercise_library || [];
  const allowedExercises = globalLibrary.filter(ex => {
    // Rule 1: Exclude contraindicated exercises based on injuries
    const isContraindicated = ex.forbidden_for_injuries.some(injury => injuries.includes(injury));
    if (isContraindicated) return false;

    // Rule 2: Exclude if equipment is not in gym inventory
    return availableCategories.has(ex.equipment_category);
  });

  // 3. Define target volumes/reps based on goals (Rule 3)
  let sets = 4;
  let reps = "8-10";
  if (goal === "Strength") {
    sets = 4;
    reps = "5-6";
  } else if (goal === "Fat Loss") {
    sets = 3;
    reps = "12-15";
  } else if (goal === "Recomposition") {
    sets = 3;
    reps = "10-12";
  }

  const intensityText = "Weight needed to reach failure in target rep range";

  // Helper to pick exercise and fallback
  const selectExerciseAndFallback = (muscleGroups, excludeIds = []) => {
    // Filter by target muscle
    const candidates = allowedExercises.filter(ex => 
      muscleGroups.some(g => ex.target_muscle.toLowerCase().includes(g.toLowerCase())) &&
      !excludeIds.includes(ex.id)
    );

    if (candidates.length === 0) {
      // Fallback to absolute bodyweight basics if nothing fits
      const bodyweightBasics = allowedExercises.filter(ex => ex.equipment_category === "bodyweight");
      if (bodyweightBasics.length > 0) {
        return {
          primary: bodyweightBasics[0],
          fallback: bodyweightBasics[1] || bodyweightBasics[0]
        };
      }
      // If even bodyweight is restricted, return dummy safe card
      return {
        primary: { id: "safe-stretch", name: "Light Active Stretch", target_muscle: "Full Body", equipment_category: "bodyweight", forbidden_for_injuries: [] },
        fallback: { id: "safe-mobility", name: "General Joint Mobility", target_muscle: "Full Body", equipment_category: "bodyweight", forbidden_for_injuries: [] }
      };
    }

    const primary = candidates[0];
    // Find alternative in the same pool (different id)
    let fallback = candidates.find(ex => ex.id !== primary.id);
    if (!fallback) {
      // Look in any bodyweight or dumbbell movement targeting same muscle as backup
      fallback = allowedExercises.find(ex => 
        ex.id !== primary.id && 
        muscleGroups.some(g => ex.target_muscle.toLowerCase().includes(g.toLowerCase()))
      );
    }
    // Final absolute backup
    if (!fallback) {
      fallback = primary;
    }

    return { primary, fallback };
  };

  // 4. Create routine split structure
  const days = [];
  const totalDays = Math.min(Math.max(Number(availability_days), 1), 7);

  // Generate split configurations
  if (totalDays === 1) {
    // Full Body
    const chest = selectExerciseAndFallback(["Chest"]);
    const back = selectExerciseAndFallback(["Back", "Lats"]);
    const quads = selectExerciseAndFallback(["Quads"]);
    const hamstrings = selectExerciseAndFallback(["Hamstrings"]);
    const core = selectExerciseAndFallback(["Core"]);

    days.push({
      day_index: 1,
      name: "Full Body Routine",
      exercises: createWorkoutList([chest, back, quads, hamstrings, core], sets, reps, intensityText, localEquipment)
    });
  } else if (totalDays === 2) {
    // Full Body A & B
    const chestA = selectExerciseAndFallback(["Chest"]);
    const backA = selectExerciseAndFallback(["Back", "Lats"]);
    const quadsA = selectExerciseAndFallback(["Quads"]);
    const shouldersA = selectExerciseAndFallback(["Shoulders"]);

    const chestB = selectExerciseAndFallback(["Chest"], [chestA.primary.id]);
    const backB = selectExerciseAndFallback(["Back", "Lats"], [backA.primary.id]);
    const hamsB = selectExerciseAndFallback(["Hamstrings"]);
    const coreB = selectExerciseAndFallback(["Core"]);

    days.push({
      day_index: 1,
      name: "Full Body - Day A",
      exercises: createWorkoutList([chestA, backA, quadsA, shouldersA], sets, reps, intensityText, localEquipment)
    });
    days.push({
      day_index: 2,
      name: "Full Body - Day B",
      exercises: createWorkoutList([chestB, backB, hamsB, coreB], sets, reps, intensityText, localEquipment)
    });
  } else if (totalDays === 3) {
    // Push, Pull, Legs
    const chestPush = selectExerciseAndFallback(["Chest"]);
    const shoulderPush = selectExerciseAndFallback(["Shoulders"]);
    const tricepsPush = selectExerciseAndFallback(["Triceps", "Arm"]);

    const backPull = selectExerciseAndFallback(["Back", "Lats"]);
    const bicepsPull = selectExerciseAndFallback(["Biceps", "Arm"]);

    const legsQuad = selectExerciseAndFallback(["Quads"]);
    const legsHam = selectExerciseAndFallback(["Hamstrings"]);
    const legsCore = selectExerciseAndFallback(["Core"]);

    days.push({
      day_index: 1,
      name: "Push Day",
      exercises: createWorkoutList([chestPush, shoulderPush, tricepsPush], sets, reps, intensityText, localEquipment)
    });
    days.push({
      day_index: 2,
      name: "Pull Day",
      exercises: createWorkoutList([backPull, bicepsPull], sets, reps, intensityText, localEquipment)
    });
    days.push({
      day_index: 3,
      name: "Legs & Core Day",
      exercises: createWorkoutList([legsQuad, legsHam, legsCore], sets, reps, intensityText, localEquipment)
    });
  } else {
    // 4+ days: Upper / Lower splits rotated
    const chestUpA = selectExerciseAndFallback(["Chest"]);
    const backUpA = selectExerciseAndFallback(["Back", "Lats"]);
    const shouldersUpA = selectExerciseAndFallback(["Shoulders"]);
    const armUpA = selectExerciseAndFallback(["Biceps", "Triceps"]);

    const quadLowA = selectExerciseAndFallback(["Quads"]);
    const hamLowA = selectExerciseAndFallback(["Hamstrings"]);
    const coreLowA = selectExerciseAndFallback(["Core"]);

    const chestUpB = selectExerciseAndFallback(["Chest"], [chestUpA.primary.id]);
    const backUpB = selectExerciseAndFallback(["Back", "Lats"], [backUpA.primary.id]);
    const shoulderUpB = selectExerciseAndFallback(["Shoulders"], [shouldersUpA.primary.id]);

    const quadLowB = selectExerciseAndFallback(["Quads"], [quadLowA.primary.id]);
    const hamLowB = selectExerciseAndFallback(["Hamstrings"], [hamLowA.primary.id]);

    days.push({
      day_index: 1,
      name: "Upper Body Focus A",
      exercises: createWorkoutList([chestUpA, backUpA, shouldersUpA, armUpA], sets, reps, intensityText, localEquipment)
    });
    days.push({
      day_index: 2,
      name: "Lower Body Focus A",
      exercises: createWorkoutList([quadLowA, hamLowA, coreLowA], sets, reps, intensityText, localEquipment)
    });
    days.push({
      day_index: 3,
      name: "Upper Body Focus B",
      exercises: createWorkoutList([chestUpB, backUpB, shoulderUpB], sets, reps, intensityText, localEquipment)
    });
    days.push({
      day_index: 4,
      name: "Lower Body Focus B",
      exercises: createWorkoutList([quadLowB, hamLowB], sets, reps, intensityText, localEquipment)
    });

    // Handle extra days up to 7 by repeating or adding core/cardio days
    for (let i = 5; i <= totalDays; i++) {
      days.push({
        day_index: i,
        name: `Active Recovery & Core Day ${i - 4}`,
        exercises: createWorkoutList([
          selectExerciseAndFallback(["Core"]),
          selectExerciseAndFallback(["Core", "Back"])
        ], 3, "12-15", intensityText, localEquipment)
      });
    }
  }

  return {
    id: `routine_${Date.now()}`,
    user_id: profile.user_id,
    active_status: true,
    days
  };
}

// Utility to assemble exercises with formatting and location tags
function createWorkoutList(pairs, sets, reps, intensityText, localEquipment) {
  return pairs.map(pair => {
    const primary = pair.primary;
    const fallback = pair.fallback;

    // Find location tag from gym equipment inventory for this category
    const equipMatch = localEquipment.find(eq => eq.equipment_category === primary.equipment_category);
    const location_tag = equipMatch ? equipMatch.location_tag : "General Fitness Area";

    return {
      exercise_id: primary.id,
      primary_name: primary.name,
      fallback_name: fallback.name,
      sets: sets,
      reps: reps,
      intensity: intensityText,
      equipment_category: primary.equipment_category,
      location_tag: location_tag
    };
  });
}
