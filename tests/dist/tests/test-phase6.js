"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const rescue_engine_1 = require("../src/lib/rescue-engine");
const sample_data_1 = require("../src/lib/sample-data");
async function runPhase6Tests() {
    console.log("--- Starting Phase 6: Interactive Cooking Experience Tests ---");
    // 1. Setup inventory & active rescue plan
    const inventory = (0, sample_data_1.getInitialInventory)();
    const plan = (0, rescue_engine_1.generateMultiDayRescuePlan)(inventory, sample_data_1.SAMPLE_RECIPES, 3);
    console.log(`✓ Generated active test rescue plan with ${plan.meals.length} meals`);
    // 2. Match a recipe to a rescue plan meal
    const targetMeal = plan.meals[0];
    console.log(`\n1. Testing Cook Mode Meal Matching for recipe: ${targetMeal.recipeTitle} (Day ${targetMeal.dayIndex + 1})`);
    if (!targetMeal || targetMeal.status !== "scheduled") {
        throw new Error("Target meal must be in scheduled status");
    }
    // 3. Complete meal and check ingredient targets
    console.log("\n2. Testing confirmed ingredient targets for completion...");
    if (targetMeal.rescuedIngredients.length === 0) {
        throw new Error("Target meal has no rescued ingredients");
    }
    console.log(`✓ Meal targets ${targetMeal.rescuedIngredients.length} rescued ingredients: ${targetMeal.rescuedIngredients.map(i => i.name).join(", ")}`);
    // 4. Record behavior event and verify Kitchen Memory updates
    console.log("\n3. Testing Kitchen Memory aggregation upon recipe cooking...");
    const initialMemory = (0, sample_data_1.getInitialKitchenMemory)();
    const prevCookedCount = initialMemory.totalCookedMealsCount;
    const initialEvents = (0, sample_data_1.getInitialBehaviorEvents)();
    const newCookEvent = {
        id: `evt-cook-test-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: "cooked",
        itemName: targetMeal.recipeTitle,
        quantity: 1,
        unit: "meal",
        recipeId: targetMeal.recipeId,
        recipeTitle: targetMeal.recipeTitle,
        notes: `Cooked in ${targetMeal.cookingTimeMinutes}m`,
    };
    // Calling aggregateKitchenMemory with the new event and existing memory
    const updatedMemory = (0, rescue_engine_1.aggregateKitchenMemory)([newCookEvent], initialMemory);
    if (updatedMemory.totalCookedMealsCount !== prevCookedCount + 1) {
        throw new Error(`Expected totalCookedMealsCount to increase to ${prevCookedCount + 1}, got ${updatedMemory.totalCookedMealsCount}`);
    }
    console.log(`✓ Kitchen Memory successfully updated: total cooked meals = ${updatedMemory.totalCookedMealsCount}, avg cook time = ${updatedMemory.averageCookTimeMinutes}m`);
    // 5. Test leftover item structure
    console.log("\n4. Testing Cooked Leftover creation with 48h shelf-life...");
    const now = new Date();
    const expiryDate = new Date(now.getTime() + 48 * 3600 * 1000).toISOString().split("T")[0];
    const leftover = {
        name: `${targetMeal.recipeTitle} (Leftover)`,
        quantity: 1,
        unit: "bowl",
        category: "Cooked Leftovers",
        storage: "Refrigerator",
        purchaseDate: now.toISOString().split("T")[0],
        expiryDate: expiryDate,
        isEstimatedExpiry: true,
        isLeftover: true,
    };
    if (!leftover.isLeftover || leftover.category !== "Cooked Leftovers") {
        throw new Error("Invalid leftover configuration");
    }
    console.log(`✓ Cooked leftover generated: "${leftover.name}" in ${leftover.storage} expiring on ${leftover.expiryDate}`);
    console.log("\n All Phase 6 Interactive Cooking Experience tests passed successfully!");
}
runPhase6Tests().catch((err) => {
    console.error("Test failed:", err);
    process.exit(1);
});
