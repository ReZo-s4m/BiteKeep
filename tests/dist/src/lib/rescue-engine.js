"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.estimateItemValueINR = estimateItemValueINR;
exports.calculateRescuePriority = calculateRescuePriority;
exports.scoreInventory = scoreInventory;
exports.identifyUrgentItems = identifyUrgentItems;
exports.calculateWasteRiskScenarios = calculateWasteRiskScenarios;
exports.generateMultiDayRescuePlan = generateMultiDayRescuePlan;
exports.aggregateKitchenMemory = aggregateKitchenMemory;
const kitchen_utils_1 = require("./kitchen-utils");
/**
 * Transparent Heuristic Price Estimator (₹ INR)
 * Heuristic estimations based on average Indian grocery retail prices.
 */
function estimateItemValueINR(item) {
    const name = item.name.toLowerCase();
    const q = item.quantity;
    // Specific item heuristics
    if (name.includes("paneer"))
        return Math.round((q / 200) * 90);
    if (name.includes("milk"))
        return Math.round(q * 33);
    if (name.includes("egg"))
        return Math.round(q * 7.5);
    if (name.includes("spinach") || name.includes("palak"))
        return Math.round(q * 30);
    if (name.includes("banana"))
        return Math.round(q * 8);
    if (name.includes("tomato"))
        return Math.round(q * 8);
    if (name.includes("onion"))
        return Math.round(q * 7);
    if (name.includes("rice"))
        return Math.round(q * 60);
    // Category fallbacks
    switch (item.category) {
        case "Dairy":
            return Math.round(Math.max(40, q * 35));
        case "Meat":
            return Math.round(Math.max(120, q * 180));
        case "Vegetables":
            return Math.round(Math.max(25, q * 15));
        case "Fruits":
            return Math.round(Math.max(30, q * 20));
        case "Cooked Leftovers":
            return Math.round(Math.max(50, q * 40));
        case "Grains":
            return Math.round(Math.max(30, q * 25));
        default:
            return Math.round(Math.max(20, q * 15));
    }
}
/**
 * Calculates deterministic planning priority for an inventory item.
 * NOTE: This represents meal planning urgency, NOT biological spoilage claims.
 */
function calculateRescuePriority(item, activePlan, memory) {
    const days = (0, kitchen_utils_1.daysUntilExpiry)(item.expiryDate);
    const contributingFactors = [];
    let score = 0;
    // Check if item is already scheduled in an active meal
    let isScheduledInPlan = false;
    let scheduledMealTitle = null;
    if (activePlan && activePlan.status === "active") {
        for (const meal of activePlan.meals) {
            if (meal.status === "scheduled") {
                const found = meal.rescuedIngredients.find((t) => t.inventoryItemId === item.id || t.name.toLowerCase() === item.name.toLowerCase());
                if (found) {
                    isScheduledInPlan = true;
                    scheduledMealTitle = meal.recipeTitle;
                    break;
                }
            }
        }
    }
    // 1. Expiry Proximity Factor (up to 55 pts)
    if (days !== null) {
        if (days <= 0) {
            score += 55;
            contributingFactors.push("Best-by date is today or passed");
        }
        else if (days === 1) {
            score += 48;
            contributingFactors.push("Estimated 1 day remaining");
        }
        else if (days === 2) {
            score += 38;
            contributingFactors.push("Estimated 2 days remaining");
        }
        else if (days === 3) {
            score += 28;
            contributingFactors.push("Estimated 3 days remaining");
        }
        else if (days <= 5) {
            score += 15;
            contributingFactors.push("Approaching expiry window (4-5 days)");
        }
        else if (days <= 7) {
            score += 8;
            contributingFactors.push("Within weekly meal planning horizon");
        }
    }
    else {
        // Unspecified expiry: check purchase date
        contributingFactors.push("Unspecified expiry date");
        score += 5;
    }
    // 2. Cooked Leftovers Special Urgency (+22 pts)
    if (item.category === "Cooked Leftovers" || item.isLeftover) {
        score += 22;
        contributingFactors.push("Cooked leftovers have an immediate 24-48h consumption window");
    }
    // 3. Category Perishability Factor (up to 15 pts)
    if (item.category === "Dairy") {
        score += 12;
        contributingFactors.push("Dairy item with high temperature sensitivity");
    }
    else if (item.category === "Vegetables" || item.category === "Fruits") {
        score += 10;
        contributingFactors.push("Fresh produce prone to moisture loss");
    }
    else if (item.category === "Meat") {
        score += 15;
        contributingFactors.push("Perishable protein needing prompt handling");
    }
    // 4. Quantity Volume Factor (up to 10 pts)
    if (item.quantity > 3 && (item.category === "Vegetables" || item.category === "Fruits")) {
        score += 8;
        contributingFactors.push(`Larger quantity (${item.quantity} ${item.unit}) to consume before date`);
    }
    // 5. Kitchen Memory History Factor (up to 10 pts)
    if (memory?.mostWastedItems) {
        const wasWasted = memory.mostWastedItems.find((w) => w.name.toLowerCase() === item.name.toLowerCase());
        if (wasWasted) {
            score += 8;
            contributingFactors.push(`Previously recorded as waste (${wasWasted.name})`);
        }
    }
    // 6. Planned Usage Mitigation (-25 pts)
    if (isScheduledInPlan && scheduledMealTitle) {
        score = Math.max(5, score - 25);
        contributingFactors.push(`Already reserved in upcoming "${scheduledMealTitle}"`);
    }
    // Clamp score between 0 and 100
    const finalScore = Math.min(100, Math.max(0, Math.round(score)));
    let urgencyLevel = "NORMAL";
    let primaryReason = "Stable storage";
    if (finalScore >= 75) {
        urgencyLevel = "CRITICAL";
        primaryReason = isScheduledInPlan
            ? "Expiring very soon (Scheduled in plan)"
            : "Immediate rescue recommended today";
    }
    else if (finalScore >= 50) {
        urgencyLevel = "HIGH";
        primaryReason = "Prioritize for next 1–2 days";
    }
    else if (finalScore >= 30) {
        urgencyLevel = "ATTENTION";
        primaryReason = "Review for upcoming meal plan";
    }
    else {
        urgencyLevel = "NORMAL";
        primaryReason = "Good shelf stability";
    }
    return {
        item,
        score: finalScore,
        explanation: {
            score: finalScore,
            urgencyLevel,
            primaryReason,
            contributingFactors,
            isScheduledInPlan,
        },
    };
}
/**
 * Scores and sorts entire inventory by rescue priority descending.
 */
function scoreInventory(inventory, activePlan, memory) {
    return inventory
        .map((item) => calculateRescuePriority(item, activePlan, memory))
        .sort((a, b) => b.score - a.score);
}
/**
 * Filters items that genuinely need attention for rescue planning (score >= threshold).
 */
function identifyUrgentItems(inventory, activePlan, memory, threshold = 35) {
    return scoreInventory(inventory, activePlan, memory).filter((scored) => scored.score >= threshold);
}
/**
 * Waste Risk Simulator (Deterministic Heuristic):
 * Provides transparent "if you wait" assessment per item with zero false science.
 */
function calculateWasteRiskScenarios(inventory, activePlan, recipes = []) {
    const scored = scoreInventory(inventory, activePlan);
    const scenarios = [];
    for (const { item, score, explanation } of scored) {
        if (score < 30)
            continue; // Only items with meaningful planning urgency
        const days = (0, kitchen_utils_1.daysUntilExpiry)(item.expiryDate);
        const value = estimateItemValueINR(item);
        let heuristicNote = "";
        let recommendedAction = "USE_TODAY";
        if (item.category === "Cooked Leftovers" || item.isLeftover) {
            heuristicNote = "Cooked leftovers lose freshness rapidly if kept past 48 hours.";
            recommendedAction = "USE_TODAY";
        }
        else if (days !== null && days <= 1) {
            heuristicNote = `Reaching estimated best-by date in ${days <= 0 ? "today" : "24 hours"}. Plan into today's meals.`;
            recommendedAction = "USE_TODAY";
        }
        else if (days !== null && days <= 3) {
            heuristicNote = `Approaching window in ${days} days. Freezing or planning for tomorrow preserves ₹${value} (Rs. ${value}) value.`;
            recommendedAction = item.storage === "Refrigerator" ? "FREEZE_OR_CHILL" : "PLAN_TOMORROW";
        }
        else {
            heuristicNote = `Monitor quantity (${item.quantity} ${item.unit}) to prevent slow perishability.`;
            recommendedAction = "PLAN_TOMORROW";
        }
        // Match potential recipe
        const matchingRecipe = recipes.find((r) => r.ingredients.some((ing) => ing.name.toLowerCase().includes(item.name.toLowerCase())));
        scenarios.push({
            itemId: item.id,
            name: item.name,
            daysRemaining: days,
            urgencyLevel: explanation.urgencyLevel,
            heuristicNote,
            estimatedValueINR: value,
            recommendedAction,
            suggestedRecipeId: matchingRecipe?.id,
        });
    }
    return scenarios;
}
/**
 * Multi-Day Rescue Plan Generator:
 * Deterministically constructs a 3-day meal plan prioritizing high-urgency items.
 */
function generateMultiDayRescuePlan(inventory, recipes, targetDays = 3, existingPlanTitle = "3-Day Food Rescue Plan") {
    const urgent = identifyUrgentItems(inventory, null, null, 25);
    const usedIngredientIds = new Set();
    const meals = [];
    let totalEstimatedSavingsINR = 0;
    const mealSlots = [
        "Breakfast",
        "Lunch",
        "Dinner",
    ];
    // Try to fill 1 meal per day for targetDays (up to 3 meals total)
    for (let day = 0; day < targetDays; day++) {
        const slot = mealSlots[day % mealSlots.length];
        // Find the highest-priority urgent item not yet assigned
        const candidateItem = urgent.find((u) => !usedIngredientIds.has(u.item.id))?.item;
        // Find best matching recipe from recipes library
        let matchedRecipe;
        if (candidateItem) {
            matchedRecipe = recipes.find((r) => r.ingredients.some((ing) => ing.name.toLowerCase().includes(candidateItem.name.toLowerCase())) && !meals.some((m) => m.recipeId === r.id));
        }
        // Fallback recipe if candidate didn't match
        if (!matchedRecipe) {
            matchedRecipe = recipes.find((r) => !meals.some((m) => m.recipeId === r.id)) ?? recipes[0];
        }
        if (!matchedRecipe)
            break;
        // Map ingredients from inventory that match this recipe
        const rescuedTargets = [];
        for (const recIng of matchedRecipe.ingredients) {
            const invMatch = inventory.find((inv) => inv.name.toLowerCase().includes(recIng.name.toLowerCase()) ||
                recIng.name.toLowerCase().includes(inv.name.toLowerCase()));
            if (invMatch) {
                usedIngredientIds.add(invMatch.id);
                const prio = calculateRescuePriority(invMatch).score;
                rescuedTargets.push({
                    inventoryItemId: invMatch.id,
                    name: invMatch.name,
                    plannedQuantity: Math.min(invMatch.quantity, recIng.quantity),
                    unit: recIng.unit,
                    priorityScore: prio,
                    consumptionStatus: "pending",
                });
                totalEstimatedSavingsINR += estimateItemValueINR(invMatch);
            }
        }
        // If no direct inventory match, add candidate item if exists
        if (rescuedTargets.length === 0 && candidateItem) {
            usedIngredientIds.add(candidateItem.id);
            rescuedTargets.push({
                inventoryItemId: candidateItem.id,
                name: candidateItem.name,
                plannedQuantity: candidateItem.quantity,
                unit: candidateItem.unit,
                priorityScore: calculateRescuePriority(candidateItem).score,
                consumptionStatus: "pending",
            });
            totalEstimatedSavingsINR += estimateItemValueINR(candidateItem);
        }
        meals.push({
            id: `plan-meal-d${day}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            dayIndex: day,
            mealSlot: slot,
            recipeId: matchedRecipe.id,
            recipeTitle: matchedRecipe.title,
            cookingTimeMinutes: matchedRecipe.cookingTimeMinutes,
            rescuedIngredients: rescuedTargets,
            status: "scheduled",
            consumptionRecords: [],
        });
    }
    return {
        id: `rescue-plan-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        title: existingPlanTitle,
        targetDurationDays: targetDays,
        status: "active",
        meals,
        progress: 0,
        rescuedItemCount: usedIngredientIds.size,
        estimatedSavingsINR: Math.max(150, totalEstimatedSavingsINR),
    };
}
/**
 * Aggregates Kitchen Memory from behavior events.
 * Rule-based, transparent aggregation — no false ML claims.
 */
function aggregateKitchenMemory(events, previousMemory) {
    const freqUsed = { ...previousMemory.frequentlyUsed };
    const wasteMap = new Map();
    // Initialize with previous memory wasted items
    for (const item of previousMemory.mostWastedItems) {
        wasteMap.set(item.name.toLowerCase(), {
            name: item.name,
            count: item.count,
            totalQuantity: item.totalQuantity,
            unit: item.unit,
        });
    }
    let totalCookMinutes = 0;
    let cookCount = 0;
    let totalCookedMeals = previousMemory.totalCookedMealsCount;
    for (const ev of events) {
        const lowerName = ev.itemName.trim();
        if (ev.type === "consumed" || ev.type === "cooked") {
            freqUsed[lowerName] = (freqUsed[lowerName] ?? 0) + 1;
        }
        if (ev.type === "cooked") {
            totalCookedMeals += 1;
            cookCount += 1;
            totalCookMinutes += 20; // baseline if unspecified
        }
        if (ev.type === "wasted") {
            const lower = lowerName.toLowerCase();
            const existing = wasteMap.get(lower) ?? {
                name: ev.itemName.trim(),
                count: 0,
                totalQuantity: 0,
                unit: ev.unit || "pcs",
            };
            wasteMap.set(lower, {
                name: existing.name,
                count: existing.count + 1,
                totalQuantity: existing.totalQuantity + ev.quantity,
                unit: ev.unit || existing.unit,
            });
        }
    }
    const mostWastedItems = Array.from(wasteMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
    const averageCookTimeMinutes = cookCount > 0
        ? Math.round(totalCookMinutes / cookCount)
        : previousMemory.averageCookTimeMinutes;
    let streakDays = previousMemory.zeroWasteStreakDays ?? 0;
    let streakFreezes = previousMemory.streakFreezesAvailable ?? 1;
    let lastWaste = previousMemory.lastWasteDate;
    let lastFreeze = previousMemory.lastFreezeUsedDate;
    let isDemo = previousMemory.isDemoStreak ?? false;
    const wasteEvents = events.filter((e) => e.type === "wasted");
    if (wasteEvents.length > 0) {
        const latestWaste = wasteEvents[wasteEvents.length - 1];
        lastWaste = latestWaste.timestamp;
        if (streakFreezes > 0) {
            // 1 weekly streak freeze shields the user's streak
            streakFreezes -= 1;
            lastFreeze = latestWaste.timestamp;
        }
        else {
            streakDays = 0;
            isDemo = false;
        }
    }
    return {
        frequentlyUsed: freqUsed,
        mostWastedItems,
        averageCookTimeMinutes,
        totalCookedMealsCount: totalCookedMeals,
        monthlyEstimatedSavingsINR: previousMemory.monthlyEstimatedSavingsINR,
        zeroWasteStreakDays: streakDays,
        streakFreezesAvailable: streakFreezes,
        lastWasteDate: lastWaste,
        lastFreezeUsedDate: lastFreeze,
        isDemoStreak: isDemo,
    };
}
