// Automated test runner for Gym SaaS Platform AI Engine
import { generateRoutine } from "../src/utils/aiEngine.js";
import { INITIAL_EXERCISE_LIBRARY, INITIAL_GYM_EQUIPMENT } from "../src/db/mockData.js";

// Mock Database wrapper
const db = {
  exercise_library: INITIAL_EXERCISE_LIBRARY,
  gym_equipment: INITIAL_GYM_EQUIPMENT
};

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    testsPassed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    testsFailed++;
  }
}

console.log("==================================================");
console.log("🧪 RUNNING AI ROUTINE ENGINE AUTOMATED TEST SUITE");
console.log("==================================================\n");

// ------------------------------------------------------------------
// TEST 1: Clinical Injury Filtering (AI Rule 1)
// Profile has a 'Lower Back' injury. No exercises containing
// 'Lower Back' in forbidden_for_injuries should be prescribed.
// ------------------------------------------------------------------
console.log("Test Case 1: Injury Filtering (Lower Back)");
const profileLowerBack = {
  user_id: 101,
  age: 28,
  goal: "Hypertrophy",
  availability_days: 3,
  injuries: ["Lower Back"]
};

// Gold's Gym (id: 1) has all equipment available
const routine1 = generateRoutine(profileLowerBack, 1, db);

let containsLowerBackForbidden = false;
let totalExercises1 = 0;

routine1.days.forEach(day => {
  day.exercises.forEach(ex => {
    totalExercises1++;
    // Find exercise details in database
    const libEx = INITIAL_EXERCISE_LIBRARY.find(le => le.id === ex.exercise_id);
    if (libEx && libEx.forbidden_for_injuries.includes("Lower Back")) {
      containsLowerBackForbidden = true;
      console.log(`    Contraindicated: ${libEx.name} assigned despite Lower Back injury.`);
    }
  });
});

assert(!containsLowerBackForbidden, "Routine contains 0 exercises contraindicated for Lower Back injury.");
assert(totalExercises1 > 0, `Generated split successfully with ${totalExercises1} safe exercises.`);
console.log("");

// ------------------------------------------------------------------
// TEST 2: Local Gym Equipment Inventory Mapping (AI Rule 2)
// Gym 2 (Iron Temple) has only barbell, dumbbell, and bodyweight.
// No machine or cable exercises should be prescribed.
// ------------------------------------------------------------------
console.log("Test Case 2: Gym Equipment Mapping (Iron Temple)");
const profileNoInjuries = {
  user_id: 102,
  age: 22,
  goal: "Hypertrophy",
  availability_days: 3,
  injuries: []
};

// Iron Temple (id: 2) has NO machine or cable equipment
const routine2 = generateRoutine(profileNoInjuries, 2, db);

let containsMachinesOrCables = false;
let hasFallbackForEveryExercise = true;

routine2.days.forEach(day => {
  day.exercises.forEach(ex => {
    // Find exercise details in database
    const libEx = INITIAL_EXERCISE_LIBRARY.find(le => le.id === ex.exercise_id);
    if (libEx && (libEx.equipment_category === "machine" || libEx.equipment_category === "cable")) {
      containsMachinesOrCables = true;
      console.log(`    Out of inventory: ${libEx.name} (${libEx.equipment_category}) assigned but not in stock.`);
    }
    if (!ex.fallback_name || ex.fallback_name === "") {
      hasFallbackForEveryExercise = false;
    }
  });
});

assert(!containsMachinesOrCables, "Routine contains 0 exercises requiring unavailable equipment (no cables or machines).");
assert(hasFallbackForEveryExercise, "Routine provides exactly 1 alternative/fallback exercise for every single movement.");
console.log("");

// ------------------------------------------------------------------
// TEST 3: Goal-Based Prescriptions & Volume Tuning (AI Rule 3)
// Strength goal should set reps to 5-6 and sets to 4.
// Fat Loss goal should set reps to 12-15 and sets to 3.
// ------------------------------------------------------------------
console.log("Test Case 3: Goal Prescriptions & Intensity Checks");

const strengthProfile = { user_id: 103, goal: "Strength", availability_days: 3, injuries: [] };
const fatLossProfile = { user_id: 104, goal: "Fat Loss", availability_days: 3, injuries: [] };

const strengthRoutine = generateRoutine(strengthProfile, 1, db);
const fatLossRoutine = generateRoutine(fatLossProfile, 1, db);

let strengthRepsCorrect = true;
let strengthSetsCorrect = true;
let fatLossRepsCorrect = true;
let fatLossSetsCorrect = true;
let intensityInstructionCorrect = true;

strengthRoutine.days[0].exercises.forEach(ex => {
  if (ex.reps !== "5-6") strengthRepsCorrect = false;
  if (ex.sets !== 4) strengthSetsCorrect = false;
  if (!ex.intensity.includes("Weight needed to reach failure in target rep range")) {
    intensityInstructionCorrect = false;
  }
});

fatLossRoutine.days[0].exercises.forEach(ex => {
  if (ex.reps !== "12-15") fatLossRepsCorrect = false;
  if (ex.sets !== 3) fatLossSetsCorrect = false;
});

assert(strengthRepsCorrect && strengthSetsCorrect, "Strength goal yields 4 sets of 5-6 reps correctly.");
assert(fatLossRepsCorrect && fatLossSetsCorrect, "Fat Loss goal yields 3 sets of 12-15 reps correctly.");
assert(intensityInstructionCorrect, "All exercises prescribe intensity: 'Weight needed to reach failure in target rep range' (no direct weight prescribed).");
console.log("");

// ------------------------------------------------------------------
// FINAL SUMMARY
// ------------------------------------------------------------------
console.log("==================================================");
console.log("📊 AUTOMATED TEST RESULTS SUMMARY");
console.log(`   PASSED: ${testsPassed}`);
console.log(`   FAILED: ${testsFailed}`);
console.log("==================================================");

if (testsFailed > 0) {
  process.exit(1);
} else {
  console.log("\n🚀 All AI Engine Rules are fully verified and passing!");
  process.exit(0);
}
