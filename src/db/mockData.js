// Schema definitions and seed data for Gym SaaS platform

export const INITIAL_GYMS = [
  { id: 1, name: "Gold's Gym Premium", subscription_tier: "Premium", status_active: true, invite_code: "GOLDS-JOIN" },
  { id: 2, name: "Iron Temple Hardcore", subscription_tier: "Basic", status_active: true, invite_code: "IRON-JOIN" },
  { id: 3, name: "Viper Fitness (Suspended)", subscription_tier: "Standard", status_active: false, invite_code: "VIPER-JOIN" }
];

export const INITIAL_USERS = [
  { id: 1, email: "superadmin@saas.com", password_hash: "password", role: "super_admin", gym_id: null },
  { id: 2, email: "admin@golds.com", password_hash: "password", role: "gym_admin", gym_id: 1 },
  { id: 3, email: "coach@golds.com", password_hash: "password", role: "coach", gym_id: 1 },
  { id: 4, email: "member@golds.com", password_hash: "password", role: "user", gym_id: 1 },
  { id: 5, email: "admin@viper.com", password_hash: "password", role: "gym_admin", gym_id: 3 },
  { id: 6, email: "member@viper.com", password_hash: "password", role: "user", gym_id: 3 },
  { id: 7, email: "coach@iron.com", password_hash: "password", role: "coach", gym_id: 2 },
  { id: 8, email: "member@iron.com", password_hash: "password", role: "user", gym_id: 2 }
];

export const INITIAL_EXERCISE_LIBRARY = [
  // Barbells
  { id: "e1", name: "Barbell Back Squat", target_muscle: "Quads", mechanics: "compound", equipment_category: "barbell", forbidden_for_injuries: ["Knee", "Lower Back"], gif_url: "" },
  { id: "e2", name: "Barbell Deadlift", target_muscle: "Hamstrings/Back", mechanics: "compound", equipment_category: "barbell", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  { id: "e3", name: "Barbell Bench Press", target_muscle: "Chest", mechanics: "compound", equipment_category: "barbell", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e4", name: "Barbell Overhead Press", target_muscle: "Shoulders", mechanics: "compound", equipment_category: "barbell", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e5", name: "Barbell Romanian Deadlift", target_muscle: "Hamstrings", mechanics: "compound", equipment_category: "barbell", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  { id: "e6", name: "Barbell Bent Over Row", target_muscle: "Back", mechanics: "compound", equipment_category: "barbell", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  
  // Dumbbells
  { id: "e7", name: "Dumbbell Goblet Squat", target_muscle: "Quads", mechanics: "compound", equipment_category: "dumbbell", forbidden_for_injuries: ["Knee"], gif_url: "" },
  { id: "e8", name: "Dumbbell Romanian Deadlift", target_muscle: "Hamstrings", mechanics: "compound", equipment_category: "dumbbell", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  { id: "e9", name: "Dumbbell Bench Press", target_muscle: "Chest", mechanics: "compound", equipment_category: "dumbbell", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e10", name: "Dumbbell Shoulder Press", target_muscle: "Shoulders", mechanics: "compound", equipment_category: "dumbbell", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e11", name: "Dumbbell Lateral Raise", target_muscle: "Shoulders", mechanics: "isolation", equipment_category: "dumbbell", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e12", name: "Dumbbell Bicep Curl", target_muscle: "Biceps", mechanics: "isolation", equipment_category: "dumbbell", forbidden_for_injuries: [], gif_url: "" },
  { id: "e13", name: "Dumbbell Incline Press", target_muscle: "Chest", mechanics: "compound", equipment_category: "dumbbell", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e14", name: "Dumbbell Lunge", target_muscle: "Quads", mechanics: "compound", equipment_category: "dumbbell", forbidden_for_injuries: ["Knee"], gif_url: "" },

  // Machines
  { id: "e15", name: "Leg Press Machine", target_muscle: "Quads", mechanics: "compound", equipment_category: "machine", forbidden_for_injuries: ["Knee", "Lower Back"], gif_url: "" },
  { id: "e16", name: "Leg Extension Machine", target_muscle: "Quads", mechanics: "isolation", equipment_category: "machine", forbidden_for_injuries: ["Knee"], gif_url: "" },
  { id: "e17", name: "Lying Leg Curl Machine", target_muscle: "Hamstrings", mechanics: "isolation", equipment_category: "machine", forbidden_for_injuries: ["Knee"], gif_url: "" },
  { id: "e18", name: "Machine Chest Press", target_muscle: "Chest", mechanics: "compound", equipment_category: "machine", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e19", name: "Machine Shoulder Press", target_muscle: "Shoulders", mechanics: "compound", equipment_category: "machine", forbidden_for_injuries: ["Shoulder"], gif_url: "" },

  // Cables
  { id: "e20", name: "Cable Seated Row", target_muscle: "Back", mechanics: "compound", equipment_category: "cable", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  { id: "e21", name: "Cable Lat Pulldown", target_muscle: "Back", mechanics: "compound", equipment_category: "cable", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e22", name: "Cable Tricep Pushdown", target_muscle: "Triceps", mechanics: "isolation", equipment_category: "cable", forbidden_for_injuries: [], gif_url: "" },
  { id: "e23", name: "Cable Bicep Curl", target_muscle: "Biceps", mechanics: "isolation", equipment_category: "cable", forbidden_for_injuries: [], gif_url: "" },
  { id: "e24", name: "Cable Face Pull", target_muscle: "Shoulders", mechanics: "isolation", equipment_category: "cable", forbidden_for_injuries: ["Shoulder"], gif_url: "" },

  // Bodyweight
  { id: "e25", name: "Bodyweight Pushup", target_muscle: "Chest", mechanics: "compound", equipment_category: "bodyweight", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e26", name: "Bodyweight Air Squat", target_muscle: "Quads", mechanics: "compound", equipment_category: "bodyweight", forbidden_for_injuries: ["Knee"], gif_url: "" },
  { id: "e27", name: "Bodyweight Plank", target_muscle: "Core", mechanics: "isometric", equipment_category: "bodyweight", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  { id: "e28", name: "Bodyweight Ab Crunch", target_muscle: "Core", mechanics: "isolation", equipment_category: "bodyweight", forbidden_for_injuries: ["Lower Back"], gif_url: "" },
  { id: "e29", name: "Pullup", target_muscle: "Back", mechanics: "compound", equipment_category: "bodyweight", forbidden_for_injuries: ["Shoulder"], gif_url: "" },
  { id: "e30", name: "Bodyweight Hanging Knee Raise", target_muscle: "Core", mechanics: "isolation", equipment_category: "bodyweight", forbidden_for_injuries: ["Lower Back"], gif_url: "" }
];

export const INITIAL_GYM_EQUIPMENT = [
  // Gold's Gym: Fully Equipped
  { id: 1, gym_id: 1, equipment_category: "barbell", name: "Olympic Barbell & Plates Set", quantity: 5, location_tag: "Zone A - Free Weights" },
  { id: 2, gym_id: 1, equipment_category: "dumbbell", name: "Dumbbell Rack (5-100 lbs)", quantity: 2, location_tag: "Zone A - Free Weights" },
  { id: 3, gym_id: 1, equipment_category: "machine", name: "Pin-Selected Machines Area", quantity: 8, location_tag: "Zone B - Machines" },
  { id: 4, gym_id: 1, equipment_category: "cable", name: "Cable Crossover & Pulley System", quantity: 2, location_tag: "Zone C - Cables" },
  { id: 5, gym_id: 1, equipment_category: "bodyweight", name: "Pullup Bars & Ab Area", quantity: 4, location_tag: "Zone D - Functional" },

  // Iron Temple: Old school, barbell/dumbbells/bodyweight ONLY
  { id: 6, gym_id: 2, equipment_category: "barbell", name: "Hardcore Steel Barbell Rigs", quantity: 8, location_tag: "Main Lifting Platform" },
  { id: 7, gym_id: 2, equipment_category: "dumbbell", name: "Heavy Dumbbells (up to 150 lbs)", quantity: 3, location_tag: "Dumbbell Row" },
  { id: 8, gym_id: 2, equipment_category: "bodyweight", name: "Iron Pullup Cages", quantity: 2, location_tag: "Chinning Area" },

  // Viper Fitness: Fully Equipped
  { id: 9, gym_id: 3, equipment_category: "barbell", name: "Standard Barbells & Plates", quantity: 3, location_tag: "Weight Room" },
  { id: 10, gym_id: 3, equipment_category: "dumbbell", name: "Rubber Coated Dumbbell Set", quantity: 1, location_tag: "Weight Room" },
  { id: 11, gym_id: 3, equipment_category: "machine", name: "Standard Exercise Machines", quantity: 6, location_tag: "Machine Row" },
  { id: 12, gym_id: 3, equipment_category: "cable", name: "Dual Cable Pulley Station", quantity: 1, location_tag: "Cables Section" },
  { id: 13, gym_id: 3, equipment_category: "bodyweight", name: "Stretch Mats & Core Area", quantity: 3, location_tag: "Core Corner" }
];

export const INITIAL_MEMBER_PROFILES = [
  {
    user_id: 4, // member@golds.com
    age: 28,
    gender: "Male",
    weight: 82.5,
    height: 180,
    experience: "1-3 years",
    availability_days: 4,
    availability_time: 60,
    goal: "Hypertrophy",
    injuries: ["Lower Back"], // Forbidden: e1, e2, e5, e6, e8, e15, e20, e27, e28, e30
    has_completed_onboarding: true
  },
  {
    user_id: 6, // member@viper.com
    age: 34,
    gender: "Female",
    weight: 65,
    height: 165,
    experience: "Under 1 year",
    availability_days: 3,
    availability_time: 45,
    goal: "Fat Loss",
    injuries: ["Knee"], // Forbidden: e1, e7, e14, e15, e16, e17, e26
    has_completed_onboarding: true
  },
  {
    user_id: 8, // member@iron.com
    age: 22,
    gender: "Male",
    weight: 78,
    height: 175,
    experience: "Never lifted",
    availability_days: 2,
    availability_time: 50,
    goal: "Strength",
    injuries: [],
    has_completed_onboarding: true
  }
];

// Seed routines (generated via AI Engine rules for the initial members)
export const INITIAL_ROUTINES = [
  {
    id: "r1",
    user_id: 4,
    active_status: true,
    days: [
      {
        day_index: 1,
        name: "Upper Body A",
        exercises: [
          {
            exercise_id: "e9", // DB Bench Press (Gold's has DB. Injury lower back: OK. Shoulder: OK)
            primary_name: "Dumbbell Bench Press",
            fallback_name: "Bodyweight Pushup",
            sets: 4,
            reps: "8-10",
            intensity: "Weight needed to reach failure in target rep range",
            equipment_category: "dumbbell",
            location_tag: "Zone A - Free Weights"
          },
          {
            exercise_id: "e21", // Cable Lat Pulldown
            primary_name: "Cable Lat Pulldown",
            fallback_name: "Pullup",
            sets: 4,
            reps: "8-10",
            intensity: "Weight needed to reach failure in target rep range",
            equipment_category: "cable",
            location_tag: "Zone C - Cables"
          },
          {
            exercise_id: "e10", // DB Shoulder Press
            primary_name: "Dumbbell Shoulder Press",
            fallback_name: "Bodyweight Pushup",
            sets: 4,
            reps: "8-10",
            intensity: "Weight needed to reach failure in target rep range",
            equipment_category: "dumbbell",
            location_tag: "Zone A - Free Weights"
          }
        ]
      },
      {
        day_index: 2,
        name: "Lower Body A",
        exercises: [
          {
            exercise_id: "e7", // Dumbbell Goblet Squat (Lower back injury restricts e1 Squat & e15 Leg Press)
            primary_name: "Dumbbell Goblet Squat",
            fallback_name: "Bodyweight Air Squat",
            sets: 4,
            reps: "8-10",
            intensity: "Weight needed to reach failure in target rep range",
            equipment_category: "dumbbell",
            location_tag: "Zone A - Free Weights"
          },
          {
            exercise_id: "e17", // Lying Leg Curl Machine (Lower back: OK)
            primary_name: "Lying Leg Curl Machine",
            fallback_name: "Dumbbell Lunge", // Fallback
            sets: 4,
            reps: "8-10",
            intensity: "Weight needed to reach failure in target rep range",
            equipment_category: "machine",
            location_tag: "Zone B - Machines"
          }
        ]
      }
    ]
  }
];

// Seeding 3 weeks of logs for member@golds.com (4) to trigger a plateau alert on Dumbbell Bench Press (e9)
// Date format: YYYY-MM-DD. Current simulated date: 2026-06-16.
// Week 1: 2026-05-26, Week 2: 2026-06-02, Week 3: 2026-06-09
export const INITIAL_ACTIVITY_LOGS = [
  // Week 1
  { id: "l1", user_id: 4, exercise_id: "e9", date: "2026-05-26", set_index: 1, reps_completed: 10, actual_weight_kg: 30, RPE_score: 9 },
  { id: "l2", user_id: 4, exercise_id: "e9", date: "2026-05-26", set_index: 2, reps_completed: 10, actual_weight_kg: 30, RPE_score: 9 },
  { id: "l3", user_id: 4, exercise_id: "e9", date: "2026-05-26", set_index: 3, reps_completed: 9, actual_weight_kg: 30, RPE_score: 10 },
  { id: "l4", user_id: 4, exercise_id: "e9", date: "2026-05-26", set_index: 4, reps_completed: 8, actual_weight_kg: 30, RPE_score: 10 },

  // Week 2: Identical weight & reps & RPE -> Plateau warning building up
  { id: "l5", user_id: 4, exercise_id: "e9", date: "2026-06-02", set_index: 1, reps_completed: 10, actual_weight_kg: 30, RPE_score: 9 },
  { id: "l6", user_id: 4, exercise_id: "e9", date: "2026-06-02", set_index: 2, reps_completed: 10, actual_weight_kg: 30, RPE_score: 9 },
  { id: "l7", user_id: 4, exercise_id: "e9", date: "2026-06-02", set_index: 3, reps_completed: 9, actual_weight_kg: 30, RPE_score: 10 },
  { id: "l8", user_id: 4, exercise_id: "e9", date: "2026-06-02", set_index: 4, reps_completed: 8, actual_weight_kg: 30, RPE_score: 10 },

  // Week 3: Identical weight & reps & RPE -> Plateau triggered!
  { id: "l9", user_id: 4, exercise_id: "e9", date: "2026-06-09", set_index: 1, reps_completed: 10, actual_weight_kg: 30, RPE_score: 9 },
  { id: "l10", user_id: 4, exercise_id: "e9", date: "2026-06-09", set_index: 2, reps_completed: 10, actual_weight_kg: 30, RPE_score: 9 },
  { id: "l11", user_id: 4, exercise_id: "e9", date: "2026-06-09", set_index: 3, reps_completed: 9, actual_weight_kg: 30, RPE_score: 10 },
  { id: "l12", user_id: 4, exercise_id: "e9", date: "2026-06-09", set_index: 4, reps_completed: 8, actual_weight_kg: 30, RPE_score: 10 },

  // Historical weights for progress charts
  { id: "l13", user_id: 4, exercise_id: "bodyweight", date: "2026-05-15", set_index: 1, reps_completed: 1, actual_weight_kg: 85, RPE_score: 0 },
  { id: "l14", user_id: 4, exercise_id: "bodyweight", date: "2026-05-26", set_index: 1, reps_completed: 1, actual_weight_kg: 84.2, RPE_score: 0 },
  { id: "l15", user_id: 4, exercise_id: "bodyweight", date: "2026-06-02", set_index: 1, reps_completed: 1, actual_weight_kg: 83.5, RPE_score: 0 },
  { id: "l16", user_id: 4, exercise_id: "bodyweight", date: "2026-06-09", set_index: 1, reps_completed: 1, actual_weight_kg: 82.5, RPE_score: 0 }
];

export const INITIAL_ALERTS = [
  {
    id: "a1",
    gym_id: 1,
    user_id: 4,
    user_email: "member@golds.com",
    type: "Plateau",
    message: "Member has logged identical sets (30kg x 10 reps @ RPE 9) for 3 consecutive weeks on Dumbbell Bench Press.",
    date: "2026-06-09",
    active: true
  },
  {
    id: "a2",
    gym_id: 1,
    user_id: 4,
    user_email: "member@golds.com",
    type: "Injury Update",
    message: "Member updated profile with Lower Back injury.",
    date: "2026-06-12",
    active: true
  },
  {
    id: "a3",
    gym_id: 1,
    user_id: 4,
    user_email: "member@golds.com",
    type: "Churn Risk",
    message: "Member missed 3 consecutive scheduled workouts.",
    date: "2026-06-15",
    active: true
  }
];

// Helper to initialize data in LocalStorage if not present
export function initLocalStorageDB() {
  if (!localStorage.getItem("gyms")) {
    localStorage.setItem("gyms", JSON.stringify(INITIAL_GYMS));
  }
  if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify(INITIAL_USERS));
  }
  if (!localStorage.getItem("exercise_library")) {
    localStorage.setItem("exercise_library", JSON.stringify(INITIAL_EXERCISE_LIBRARY));
  }
  if (!localStorage.getItem("gym_equipment")) {
    localStorage.setItem("gym_equipment", JSON.stringify(INITIAL_GYM_EQUIPMENT));
  }
  if (!localStorage.getItem("member_profiles")) {
    localStorage.setItem("member_profiles", JSON.stringify(INITIAL_MEMBER_PROFILES));
  }
  if (!localStorage.getItem("routines")) {
    localStorage.setItem("routines", JSON.stringify(INITIAL_ROUTINES));
  }
  if (!localStorage.getItem("activity_logs")) {
    localStorage.setItem("activity_logs", JSON.stringify(INITIAL_ACTIVITY_LOGS));
  }
  if (!localStorage.getItem("alerts")) {
    localStorage.setItem("alerts", JSON.stringify(INITIAL_ALERTS));
  }
}
