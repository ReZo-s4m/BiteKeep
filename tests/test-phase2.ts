import {
  calculateRescuePriority,
  scoreInventory,
  identifyUrgentItems,
  generateMultiDayRescuePlan,
  calculateWasteRiskScenarios,
  aggregateKitchenMemory,
  estimateItemValueINR,
} from "../src/lib/rescue-engine";
import {
  RescuePlanSchema,
  KitchenBehaviorEventSchema,
  KitchenMemorySchema,
  WasteRiskScenarioSchema,
  type InventoryItem,
  type KitchenBehaviorEvent,
  type KitchenMemory,
} from "../src/lib/schemas";
import {
  getInitialInventory,
  getInitialKitchenMemory,
  getInitialBehaviorEvents,
  getInitialRescuePlan,
  SAMPLE_RECIPES,
  isoDateOffset,
} from "../src/lib/sample-data";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${msg}`);
}

console.log("\n==============================================");
console.log("FRESH TRACK PHASE 2: CORE ENGINE TEST SUITE");
console.log("==============================================");

console.log("\n--- TEST 1: Schema Validation ---");
const samplePlan = getInitialRescuePlan();
const parsedPlan = RescuePlanSchema.safeParse(samplePlan);
assert(parsedPlan.success, "RescuePlanSchema validates sample plan successfully");

const sampleMemory = getInitialKitchenMemory();
const parsedMemory = KitchenMemorySchema.safeParse(sampleMemory);
assert(parsedMemory.success, "KitchenMemorySchema validates initial memory");

const sampleEvents = getInitialBehaviorEvents();
for (const ev of sampleEvents) {
  const p = KitchenBehaviorEventSchema.safeParse(ev);
  assert(p.success, `KitchenBehaviorEventSchema validates ${ev.type} event (${ev.id})`);
}

console.log("\n--- TEST 2: Deterministic Rescue Priority Scoring ---");
const testItemToday: InventoryItem = {
  id: "test-today",
  name: "Fresh Milk",
  quantity: 1,
  unit: "litre",
  category: "Dairy",
  storage: "Refrigerator",
  purchaseDate: isoDateOffset(-3),
  expiryDate: isoDateOffset(0), // Today
  isEstimatedExpiry: false,
  isSample: false,
  updatedAt: new Date().toISOString(),
};

const scoredToday = calculateRescuePriority(testItemToday);
assert(scoredToday.score >= 60, `Milk expiring today gets high urgency score (${scoredToday.score})`);
assert(scoredToday.explanation.urgencyLevel === "CRITICAL" || scoredToday.explanation.urgencyLevel === "HIGH", "Milk urgency level is CRITICAL/HIGH");

const testLeftover: InventoryItem = {
  id: "test-leftover",
  name: "Leftover Curry",
  quantity: 1,
  unit: "bowl",
  category: "Cooked Leftovers",
  storage: "Refrigerator",
  purchaseDate: isoDateOffset(-1),
  expiryDate: isoDateOffset(1),
  isEstimatedExpiry: true,
  isLeftover: true,
  isSample: false,
  updatedAt: new Date().toISOString(),
};

const scoredLeftover = calculateRescuePriority(testLeftover);
assert(
  scoredLeftover.score >= 70,
  `Cooked leftover receives leftover urgency boost (${scoredLeftover.score})`
);
assert(
  scoredLeftover.explanation.contributingFactors.some((f) => f.includes("leftover")),
  "Explanation contains leftover rationale"
);

console.log("\n--- TEST 3: Planned Usage Mitigation ---");
const scoredWithPlan = calculateRescuePriority(
  {
    ...testItemToday,
    name: "Spinach", // matches scheduled meal 1 in initial plan
  },
  samplePlan
);
const scoredWithoutPlan = calculateRescuePriority(
  {
    ...testItemToday,
    name: "Spinach",
  },
  null
);

assert(
  scoredWithPlan.score <= scoredWithoutPlan.score,
  `Planned item priority (${scoredWithPlan.score}) is mitigated compared to unplanned (${scoredWithoutPlan.score})`
);
assert(
  scoredWithPlan.explanation.isScheduledInPlan === true,
  "Explanation accurately flags isScheduledInPlan = true"
);

console.log("\n--- TEST 4: Waste Risk Simulator (Deterministic Heuristics) ---");
const inventory = getInitialInventory();
const scenarios = calculateWasteRiskScenarios(inventory, samplePlan, SAMPLE_RECIPES);
assert(scenarios.length > 0, `Waste risk scenarios generated (${scenarios.length} items flagged)`);
for (const sc of scenarios) {
  const p = WasteRiskScenarioSchema.safeParse(sc);
  assert(p.success, `WasteRiskScenarioSchema validates scenario for ${sc.name}`);
  assert(sc.estimatedValueINR > 0, `Scenario for ${sc.name} has estimated ₹ value (₹${sc.estimatedValueINR})`);
  assert(sc.heuristicNote.length > 10, `Scenario for ${sc.name} has descriptive heuristic note`);
}

console.log("\n--- TEST 5: Multi-Day Rescue Plan Generator ---");
const generatedPlan = generateMultiDayRescuePlan(inventory, SAMPLE_RECIPES, 3);
assert(generatedPlan.meals.length === 3, "Generated plan contains 3 scheduled meals");
assert(generatedPlan.targetDurationDays === 3, "Plan duration is 3 days");
assert(generatedPlan.estimatedSavingsINR >= 150, `Plan estimates realistic ₹ savings (₹${generatedPlan.estimatedSavingsINR})`);
assert(generatedPlan.meals[0].rescuedIngredients.length > 0, "Meals have rescued ingredient targets mapped");

console.log("\n--- TEST 6: Kitchen Memory Aggregation ---");
const testBehaviorEvents: KitchenBehaviorEvent[] = [
  {
    id: "test-beh-1",
    timestamp: new Date().toISOString(),
    type: "cooked",
    itemName: "Paneer Bhurji",
    quantity: 1,
    unit: "meal",
    recipeId: "quick-paneer",
  },
  {
    id: "test-beh-2",
    timestamp: new Date().toISOString(),
    type: "consumed",
    itemName: "Paneer",
    quantity: 200,
    unit: "grams",
  },
  {
    id: "test-beh-3",
    timestamp: new Date().toISOString(),
    type: "wasted",
    itemName: "Mint Leaves",
    quantity: 1,
    unit: "bunch",
    notes: "Spoiled",
  },
];

const aggregatedMem = aggregateKitchenMemory(testBehaviorEvents, sampleMemory);
assert(
  aggregatedMem.totalCookedMealsCount === sampleMemory.totalCookedMealsCount + 1,
  "Total cooked meals count incremented accurately"
);
assert(
  aggregatedMem.mostWastedItems.some((w) => w.name.toLowerCase().includes("mint")),
  "Most wasted items includes newly recorded wasted Mint Leaves"
);
assert(
  aggregatedMem.frequentlyUsed["Paneer"] > 0,
  "Frequently used includes Paneer"
);

console.log("\n--- TEST 7: Inventory Consumption & Duplicate Completion Safeguard ---");
let mockInventory: InventoryItem[] = [
  {
    id: "inv-paneer",
    name: "Paneer",
    quantity: 200,
    unit: "grams",
    category: "Dairy",
    storage: "Refrigerator",
    purchaseDate: isoDateOffset(-1),
    expiryDate: isoDateOffset(2),
    isEstimatedExpiry: false,
    isSample: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "inv-spinach",
    name: "Spinach",
    quantity: 2,
    unit: "bunch",
    category: "Vegetables",
    storage: "Refrigerator",
    purchaseDate: isoDateOffset(-1),
    expiryDate: isoDateOffset(2),
    isEstimatedExpiry: true,
    isSample: false,
    updatedAt: new Date().toISOString(),
  },
];

const mockMeal: {
  status: "scheduled" | "completed" | "skipped";
  recipeTitle: string;
} = {
  ...samplePlan.meals[1],
  status: "scheduled",
};

// Simulation of safe meal completion with partial quantity (used 1 bunch spinach instead of 2, 200g paneer)
const deductions = [
  { inventoryItemId: "inv-spinach", quantityDeducted: 1 },
  { inventoryItemId: "inv-paneer", quantityDeducted: 200 },
];

// 1. First execution
let mealCompleted = false;
let doubleCompletionBlocked = false;

function executeMealCompletion(meal: typeof mockMeal, inventoryList: InventoryItem[]) {
  if (meal.status === "completed") {
    return { success: false, reason: "Already completed" };
  }
  const nextInv = inventoryList
    .map((item) => {
      const d = deductions.find((dec) => dec.inventoryItemId === item.id);
      if (!d) return item;
      const rem = item.quantity - d.quantityDeducted;
      return rem > 0 ? { ...item, quantity: rem } : null;
    })
    .filter((i): i is InventoryItem => i !== null);

  meal.status = "completed";
  return { success: true, nextInv };
}

const run1 = executeMealCompletion(mockMeal, mockInventory);
assert(run1.success === true, "First meal completion succeeded");
assert(run1.nextInv?.length === 1, "Full deduction removed 200g paneer, partial left 1 bunch spinach");
assert(run1.nextInv?.[0].quantity === 1, "Remaining spinach quantity is exactly 1 bunch (partial consumption)");

// 2. Second execution attempt on the same completed meal (Duplicate Protection)
const run2 = executeMealCompletion(mockMeal, run1.nextInv!);
assert(run2.success === false, "Duplicate completion attempt was safely blocked");
assert(run2.reason === "Already completed", "Duplicate protection returned clear prevention reason");

console.log("\n==============================================");
console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! (7/7)");
console.log("==============================================\n");
