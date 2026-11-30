"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCopilotPageContext = getCopilotPageContext;
const kitchen_utils_1 = require("./kitchen-utils");
const rescue_engine_1 = require("./rescue-engine");
function getCopilotPageContext(pathname, inventory, recipes, shoppingList, activeRescuePlan, kitchenMemory) {
    // 1. Overview Page
    if (pathname === "/") {
        const expiringCount = inventory.filter((i) => {
            const d = (0, kitchen_utils_1.daysUntilExpiry)(i.expiryDate);
            return d !== null && d <= 3;
        }).length;
        return {
            pageName: "Overview",
            badgeLabel: "Kitchen Dashboard",
            summary: `Tracking ${inventory.length} items. ${expiringCount} urgent items. Active plan: ${activeRescuePlan?.title ?? "None"} (${activeRescuePlan?.progress ?? 0}% done). ₹${kitchenMemory.monthlyEstimatedSavingsINR} saved this month.`,
            suggestedPrompts: [
                "What should I cook today?",
                "What expires soon?",
                "Kal ke liye plan banao",
                "What did I save this month?",
            ],
        };
    }
    // 2. Kitchen Page
    if (pathname.startsWith("/kitchen")) {
        const fridgeCount = inventory.filter((i) => i.storage === "Refrigerator").length;
        const pantryCount = inventory.filter((i) => i.storage === "Pantry").length;
        return {
            pageName: "My Kitchen",
            badgeLabel: "Pantry & Fridge Context",
            summary: `${inventory.length} items tracked (${fridgeCount} fridge, ${pantryCount} pantry).`,
            suggestedPrompts: [
                "What can I cook using this inventory?",
                "Which ingredients need attention?",
                "6 anday aur 1 packet bread add karo",
                "How much spinach do I have?",
            ],
        };
    }
    // 3. Expiring Page / Rescue Hub
    if (pathname.startsWith("/expiring")) {
        const urgentItems = inventory
            .map((i) => ({ item: i, prio: (0, rescue_engine_1.calculateRescuePriority)(i, activeRescuePlan) }))
            .filter((x) => x.prio.score >= 40);
        return {
            pageName: "Rescue Hub",
            badgeLabel: "Expiring Radar Context",
            summary: `${urgentItems.length} ingredients require attention. Active plan: ${activeRescuePlan ? `${activeRescuePlan.title} (${activeRescuePlan.progress}%)` : "No active plan"}.`,
            suggestedPrompts: [
                "Help me rescue these ingredients",
                "Plan my next three meals",
                "Palak kab expire hogi?",
                "Why is paneer high priority?",
            ],
        };
    }
    // 4. Recipes Page
    if (pathname.startsWith("/recipes")) {
        return {
            pageName: "Recipes",
            badgeLabel: "Recipe Discovery Context",
            summary: `${recipes.length} available recipes. Prioritizing dishes that rescue expiring items.`,
            suggestedPrompts: [
                "What can I substitute for milk?",
                "Which recipe uses expiring items?",
                "Quick meals under 15 minutes",
                "How to adapt paneer curry?",
            ],
        };
    }
    // 5. Shopping Page
    if (pathname.startsWith("/shopping")) {
        const pending = shoppingList.filter((s) => !s.purchased);
        return {
            pageName: "Shopping List",
            badgeLabel: "Restock Context",
            summary: `${pending.length} pending items to restock.`,
            suggestedPrompts: [
                "What do I actually need to buy?",
                "Check this list against my inventory",
                "Doodh shopping list me daal do",
                "Remove items I already have",
            ],
        };
    }
    // 6. Cooking Mode Page
    if (pathname.startsWith("/cook")) {
        return {
            pageName: "Cooking Mode",
            badgeLabel: "In-Kitchen Cook Mode",
            summary: "Guiding step-by-step cooking. Timers & ingredient substitutions available.",
            suggestedPrompts: [
                "What can I substitute for cream?",
                "How do I fix overly salty sauce?",
                "What is the next step?",
                "Can I turn off the heat now?",
            ],
        };
    }
    // Fallback
    return {
        pageName: "FreshTrack",
        badgeLabel: "Kitchen Companion",
        summary: `${inventory.length} items in inventory.`,
        suggestedPrompts: [
            "What should I cook today?",
            "What is expiring soon?",
            "Kal ke liye plan banao",
            "I used 2 eggs",
        ],
    };
}
