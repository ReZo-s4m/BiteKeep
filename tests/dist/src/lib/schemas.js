"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WasteRiskScenarioSchema = exports.KitchenMemorySchema = exports.WastedItemSummarySchema = exports.KitchenBehaviorEventSchema = exports.KitchenBehaviorEventTypeEnum = exports.RescuePlanSchema = exports.RescuePlanMealSchema = exports.MealConsumptionRecordSchema = exports.RescueIngredientTargetSchema = exports.UserSettingsSchema = exports.AssistantResponseSchema = exports.AssistantActionTypeEnum = exports.ActivityEventSchema = exports.ShoppingItemSchema = exports.RecipeSchema = exports.RecipeStepSchema = exports.RecipeIngredientSchema = exports.ExtractGroceriesResponseSchema = exports.ExtractGroceriesRequestSchema = exports.ExtractedGroceryItemSchema = exports.InventoryItemSchema = exports.MealCategoryEnum = exports.DifficultyEnum = exports.StorageEnum = exports.CategoryEnum = void 0;
const zod_1 = require("zod");
exports.CategoryEnum = zod_1.z.enum([
    "Vegetables",
    "Fruits",
    "Dairy",
    "Meat",
    "Grains",
    "Pantry",
    "Cooked Leftovers",
    "Other",
]);
exports.StorageEnum = zod_1.z.enum(["Refrigerator", "Freezer", "Pantry"]);
exports.DifficultyEnum = zod_1.z.enum(["Easy", "Medium", "Hard"]);
exports.MealCategoryEnum = zod_1.z.enum([
    "Breakfast",
    "Lunch",
    "Dinner",
    "Snack",
]);
exports.InventoryItemSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1, "Item name is required"),
    quantity: zod_1.z.number().positive("Quantity must be greater than 0"),
    unit: zod_1.z.string().min(1, "Unit is required"),
    category: exports.CategoryEnum,
    storage: exports.StorageEnum,
    purchaseDate: zod_1.z.string(), // ISO YYYY-MM-DD
    expiryDate: zod_1.z.string().nullable(), // ISO YYYY-MM-DD or null if unspecified
    isEstimatedExpiry: zod_1.z.boolean().default(false),
    isLeftover: zod_1.z.boolean().optional(),
    image: zod_1.z.string().optional(),
    isSample: zod_1.z.boolean().default(false),
    updatedAt: zod_1.z.string(),
});
exports.ExtractedGroceryItemSchema = zod_1.z.object({
    id: zod_1.z.string().optional(),
    name: zod_1.z.string().min(1),
    quantity: zod_1.z.number().positive(),
    unit: zod_1.z.string().min(1),
    category: exports.CategoryEnum,
    storage: exports.StorageEnum,
    expiryDate: zod_1.z.string().nullable(),
    isEstimatedExpiry: zod_1.z.boolean(),
    expiryNote: zod_1.z.string().optional(),
});
exports.ExtractGroceriesRequestSchema = zod_1.z.object({
    transcript: zod_1.z.string().optional(),
    images: zod_1.z.array(zod_1.z.string()).optional(),
    mode: zod_1.z
        .enum(["voice", "camera", "video", "gallery", "receipt", "manual"])
        .default("voice"),
});
exports.ExtractGroceriesResponseSchema = zod_1.z.object({
    items: zod_1.z.array(exports.ExtractedGroceryItemSchema),
    source: zod_1.z.enum(["gemini-ai", "demo-fallback"]),
    note: zod_1.z.string().optional(),
});
exports.RecipeIngredientSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    quantity: zod_1.z.number().positive(),
    unit: zod_1.z.string().min(1),
    optional: zod_1.z.boolean().optional(),
});
exports.RecipeStepSchema = zod_1.z.object({
    stepNumber: zod_1.z.number().int().positive(),
    instruction: zod_1.z.string().min(1),
    durationMinutes: zod_1.z.number().nonnegative().optional(),
});
exports.RecipeSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    title: zod_1.z.string().min(1),
    description: zod_1.z.string().min(1),
    image: zod_1.z.string().min(1),
    cookingTimeMinutes: zod_1.z.number().int().positive(),
    difficulty: exports.DifficultyEnum,
    servings: zod_1.z.number().int().positive(),
    mealCategory: exports.MealCategoryEnum,
    isVegetarian: zod_1.z.boolean(),
    ingredients: zod_1.z.array(exports.RecipeIngredientSchema),
    steps: zod_1.z.array(exports.RecipeStepSchema),
    tags: zod_1.z.array(zod_1.z.string()).default([]),
});
exports.ShoppingItemSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1),
    quantity: zod_1.z.number().positive(),
    unit: zod_1.z.string().min(1),
    category: exports.CategoryEnum,
    purchased: zod_1.z.boolean().default(false),
    isSample: zod_1.z.boolean().default(false),
    addedFromRecipe: zod_1.z.string().optional(),
});
exports.ActivityEventSchema = zod_1.z.object({
    id: zod_1.z.string(),
    type: zod_1.z.enum(["added", "used", "removed", "cooked", "shopping"]),
    message: zod_1.z.string(),
    timestamp: zod_1.z.string(),
    isSample: zod_1.z.boolean().default(false),
});
exports.AssistantActionTypeEnum = zod_1.z.enum([
    "ADD_ITEM",
    "UPDATE_ITEM",
    "REMOVE_ITEM",
    "CONSUME_ITEM",
    "QUERY_INVENTORY",
    "QUERY_EXPIRY",
    "GENERATE_RECIPE",
    "ADD_TO_SHOPPING_LIST",
    "GENERATE_RESCUE_PLAN",
    "SUGGEST_SUBSTITUTION",
    "GENERAL_ANSWER",
]);
exports.AssistantResponseSchema = zod_1.z.object({
    reply: zod_1.z.string(),
    action: exports.AssistantActionTypeEnum,
    requiresConfirmation: zod_1.z.boolean(),
    source: zod_1.z.enum(["gemini-ai", "demo-fallback"]),
    modelUsed: zod_1.z.string().optional(),
    extractedItems: zod_1.z.array(exports.ExtractedGroceryItemSchema).optional(),
    targetItemName: zod_1.z.string().optional(),
    quantityDelta: zod_1.z.number().optional(),
    unit: zod_1.z.string().optional(),
    shoppingItems: zod_1.z
        .array(zod_1.z.object({
        name: zod_1.z.string(),
        quantity: zod_1.z.number().positive().default(1),
        unit: zod_1.z.string().default("pcs"),
        category: exports.CategoryEnum.default("Pantry"),
    }))
        .optional(),
    recommendedRecipeIds: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.UserSettingsSchema = zod_1.z.object({
    userName: zod_1.z.string().default("Aarav"),
    householdName: zod_1.z.string().default("Home Kitchen"),
    householdSize: zod_1.z.number().int().positive().default(2),
    dietaryPreference: zod_1.z.enum(["Any", "Vegetarian", "Vegan", "High-Protein"]).default("Any"),
    defaultStorage: exports.StorageEnum.default("Refrigerator"),
    expiryReminderDays: zod_1.z.number().int().min(1).max(7).default(3),
    voiceAutoListen: zod_1.z.boolean().default(false),
    ttsEnabled: zod_1.z.boolean().default(true),
    preferredUnits: zod_1.z.enum(["Metric", "Imperial"]).default("Metric"),
    language: zod_1.z.enum(["English", "Hindi", "Hinglish", "Telugu"]).default("English"),
    kiranaPhoneNumber: zod_1.z.string().default("919876543210"),
    defaultMessageFormat: zod_1.z
        .enum(["store_hinglish", "store_english", "family_hinglish", "store_telugu"])
        .default("store_hinglish"),
    notifications: zod_1.z.object({
        expiryReminders: zod_1.z.boolean().default(true),
        inventoryUpdates: zod_1.z.boolean().default(true),
        recipeSuggestions: zod_1.z.boolean().default(true),
        shoppingReminders: zod_1.z.boolean().default(true),
    }),
});
// ==========================================
// RESCUE ENGINE & KITCHEN MEMORY SCHEMAS
// ==========================================
exports.RescueIngredientTargetSchema = zod_1.z.object({
    inventoryItemId: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1),
    plannedQuantity: zod_1.z.number().positive(),
    unit: zod_1.z.string().min(1),
    priorityScore: zod_1.z.number().nonnegative(),
    actualConsumedQuantity: zod_1.z.number().nonnegative().optional(),
    consumptionStatus: zod_1.z
        .enum(["pending", "consumed", "partial", "skipped"])
        .default("pending"),
});
exports.MealConsumptionRecordSchema = zod_1.z.object({
    inventoryItemId: zod_1.z.string(),
    name: zod_1.z.string(),
    quantityDeducted: zod_1.z.number().positive(),
    unit: zod_1.z.string(),
    timestamp: zod_1.z.string(),
});
exports.RescuePlanMealSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    dayIndex: zod_1.z.number().int().nonnegative(),
    mealSlot: exports.MealCategoryEnum,
    recipeId: zod_1.z.string().optional(),
    recipeTitle: zod_1.z.string().min(1),
    cookingTimeMinutes: zod_1.z.number().int().nonnegative(),
    rescuedIngredients: zod_1.z.array(exports.RescueIngredientTargetSchema),
    status: zod_1.z.enum(["scheduled", "completed", "skipped"]).default("scheduled"),
    completedAt: zod_1.z.string().optional(),
    consumptionRecords: zod_1.z.array(exports.MealConsumptionRecordSchema).default([]),
});
exports.RescuePlanSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    createdAt: zod_1.z.string(),
    title: zod_1.z.string().min(1),
    targetDurationDays: zod_1.z.number().int().positive().default(3),
    status: zod_1.z.enum(["active", "completed", "archived"]).default("active"),
    meals: zod_1.z.array(exports.RescuePlanMealSchema),
    progress: zod_1.z.number().min(0).max(100).default(0),
    rescuedItemCount: zod_1.z.number().int().nonnegative().default(0),
    estimatedSavingsINR: zod_1.z.number().nonnegative().default(0),
});
exports.KitchenBehaviorEventTypeEnum = zod_1.z.enum([
    "consumed",
    "cooked",
    "substituted",
    "skipped",
    "planned",
    "completed",
    "wasted",
]);
exports.KitchenBehaviorEventSchema = zod_1.z.object({
    id: zod_1.z.string().min(1),
    timestamp: zod_1.z.string(),
    type: exports.KitchenBehaviorEventTypeEnum,
    itemName: zod_1.z.string().min(1),
    category: exports.CategoryEnum.optional(),
    quantity: zod_1.z.number().nonnegative(),
    unit: zod_1.z.string().default("pcs"),
    recipeId: zod_1.z.string().optional(),
    recipeTitle: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
exports.WastedItemSummarySchema = zod_1.z.object({
    name: zod_1.z.string(),
    count: zod_1.z.number().int().positive(),
    totalQuantity: zod_1.z.number().positive(),
    unit: zod_1.z.string(),
});
exports.KitchenMemorySchema = zod_1.z.object({
    frequentlyUsed: zod_1.z.record(zod_1.z.string(), zod_1.z.number()).default({}),
    mostWastedItems: zod_1.z.array(exports.WastedItemSummarySchema).default([]),
    averageCookTimeMinutes: zod_1.z.number().nonnegative().default(20),
    totalCookedMealsCount: zod_1.z.number().int().nonnegative().default(0),
    monthlyEstimatedSavingsINR: zod_1.z.number().nonnegative().default(0),
    zeroWasteStreakDays: zod_1.z.number().int().nonnegative().default(5),
    streakFreezesAvailable: zod_1.z.number().int().nonnegative().default(1),
    lastWasteDate: zod_1.z.string().nullable().default(null),
    lastFreezeUsedDate: zod_1.z.string().nullable().default(null),
    isDemoStreak: zod_1.z.boolean().default(true),
});
exports.WasteRiskScenarioSchema = zod_1.z.object({
    itemId: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1),
    daysRemaining: zod_1.z.number().nullable(),
    urgencyLevel: zod_1.z.enum(["CRITICAL", "HIGH", "ATTENTION", "NORMAL"]),
    heuristicNote: zod_1.z.string(),
    estimatedValueINR: zod_1.z.number().nonnegative().default(0),
    recommendedAction: zod_1.z.enum([
        "USE_TODAY",
        "PLAN_TOMORROW",
        "FREEZE_OR_CHILL",
        "SUBSTITUTE",
    ]),
    suggestedRecipeId: zod_1.z.string().optional(),
});
