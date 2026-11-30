"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.daysUntilExpiry = daysUntilExpiry;
exports.getExpiryBucket = getExpiryBucket;
exports.formatExpiryLabel = formatExpiryLabel;
exports.normalizeIngredientName = normalizeIngredientName;
exports.findMatchingInventoryItem = findMatchingInventoryItem;
exports.scoreRecipesByInventory = scoreRecipesByInventory;
function daysUntilExpiry(expiryDate) {
    if (!expiryDate)
        return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const exp = new Date(`${expiryDate}T00:00:00`);
    if (Number.isNaN(exp.getTime()))
        return null;
    return Math.round((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
function getExpiryBucket(expiryDate) {
    const days = daysUntilExpiry(expiryDate);
    if (days === null)
        return "unspecified";
    if (days < 0)
        return "expired";
    if (days === 0)
        return "today";
    if (days === 1)
        return "tomorrow";
    if (days <= 3)
        return "within_3_days";
    if (days <= 7)
        return "within_7_days";
    return "fresh";
}
function formatExpiryLabel(expiryDate, isEstimated) {
    const days = daysUntilExpiry(expiryDate);
    if (days === null)
        return "No expiry set";
    const prefix = isEstimated ? "Est. " : "";
    if (days < 0)
        return `${prefix}Expired ${Math.abs(days)}d ago`;
    if (days === 0)
        return `${prefix}Expires today`;
    if (days === 1)
        return `${prefix}Expires tomorrow`;
    return `${prefix}Expires in ${days} days`;
}
function normalizeIngredientName(name) {
    return name
        .trim()
        .toLowerCase()
        .replace(/ies$/, "y")
        .replace(/es$/, "")
        .replace(/s$/, "");
}
function findMatchingInventoryItem(inventory, ingredientName) {
    const target = normalizeIngredientName(ingredientName);
    return inventory.find((item) => {
        const inv = normalizeIngredientName(item.name);
        return inv === target || inv.includes(target) || target.includes(inv);
    });
}
function scoreRecipesByInventory(recipes, inventory) {
    return recipes
        .map((recipe) => {
        const availableIngredients = [];
        const missingIngredients = [];
        const expiringIngredientsUsed = [];
        for (const ing of recipe.ingredients) {
            const match = findMatchingInventoryItem(inventory, ing.name);
            if (match && match.quantity > 0) {
                availableIngredients.push(ing);
                const days = daysUntilExpiry(match.expiryDate);
                if (days !== null && days <= 4) {
                    expiringIngredientsUsed.push(match);
                }
            }
            else if (!ing.optional) {
                missingIngredients.push(ing);
            }
        }
        const requiredCount = recipe.ingredients.filter((i) => !i.optional).length || 1;
        const matchPercentage = Math.round((availableIngredients.length / requiredCount) * 100);
        // Prioritize recipes that use soon-to-expire items and have high ingredient match
        const priorityScore = expiringIngredientsUsed.length * 40 + matchPercentage;
        return {
            recipe,
            availableIngredients,
            missingIngredients,
            expiringIngredientsUsed,
            matchPercentage: Math.min(100, matchPercentage),
            priorityScore,
        };
    })
        .sort((a, b) => b.priorityScore - a.priorityScore);
}
