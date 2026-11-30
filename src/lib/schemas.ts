import { z } from "zod";

export const CategoryEnum = z.enum([
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat",
  "Grains",
  "Pantry",
  "Cooked Leftovers",
  "Other",
]);

export const StorageEnum = z.enum(["Refrigerator", "Freezer", "Pantry"]);

export const DifficultyEnum = z.enum(["Easy", "Medium", "Hard"]);

export const MealCategoryEnum = z.enum([
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snack",
]);

export const InventoryItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Item name is required"),
  quantity: z.number().positive("Quantity must be greater than 0"),
  unit: z.string().min(1, "Unit is required"),
  category: CategoryEnum,
  storage: StorageEnum,
  purchaseDate: z.string(), // ISO YYYY-MM-DD
  expiryDate: z.string().nullable(), // ISO YYYY-MM-DD or null if unspecified
  isEstimatedExpiry: z.boolean().default(false),
  isLeftover: z.boolean().optional(),
  image: z.string().optional(),
  isSample: z.boolean().default(false),
  updatedAt: z.string(),
});

export type InventoryItem = z.infer<typeof InventoryItemSchema>;
export type Category = z.infer<typeof CategoryEnum>;
export type StorageLocation = z.infer<typeof StorageEnum>;

export const ExtractedGroceryItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  category: CategoryEnum,
  storage: StorageEnum,
  expiryDate: z.string().nullable(),
  isEstimatedExpiry: z.boolean(),
  expiryNote: z.string().optional(),
});

export type ExtractedGroceryItem = z.infer<typeof ExtractedGroceryItemSchema>;

export const ExtractGroceriesRequestSchema = z.object({
  transcript: z.string().optional(),
  images: z.array(z.string()).optional(),
  mode: z
    .enum(["voice", "camera", "video", "gallery", "receipt", "manual"])
    .default("voice"),
});

export const ExtractGroceriesResponseSchema = z.object({
  items: z.array(ExtractedGroceryItemSchema),
  source: z.enum(["gemini-ai", "demo-fallback"]),
  note: z.string().optional(),
});

export const RecipeIngredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  optional: z.boolean().optional(),
});

export const RecipeStepSchema = z.object({
  stepNumber: z.number().int().positive(),
  instruction: z.string().min(1),
  durationMinutes: z.number().nonnegative().optional(),
});

export const RecipeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  image: z.string().min(1),
  cookingTimeMinutes: z.number().int().positive(),
  difficulty: DifficultyEnum,
  servings: z.number().int().positive(),
  mealCategory: MealCategoryEnum,
  isVegetarian: z.boolean(),
  ingredients: z.array(RecipeIngredientSchema),
  steps: z.array(RecipeStepSchema),
  tags: z.array(z.string()).default([]),
});

export type Recipe = z.infer<typeof RecipeSchema>;
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;

export const ShoppingItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().positive(),
  unit: z.string().min(1),
  category: CategoryEnum,
  purchased: z.boolean().default(false),
  isSample: z.boolean().default(false),
  addedFromRecipe: z.string().optional(),
});

export type ShoppingItem = z.infer<typeof ShoppingItemSchema>;

export const ActivityEventSchema = z.object({
  id: z.string(),
  type: z.enum(["added", "used", "removed", "cooked", "shopping"]),
  message: z.string(),
  timestamp: z.string(),
  isSample: z.boolean().default(false),
});

export type ActivityEvent = z.infer<typeof ActivityEventSchema>;

export const AssistantActionTypeEnum = z.enum([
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

export const AssistantResponseSchema = z.object({
  reply: z.string(),
  action: AssistantActionTypeEnum,
  requiresConfirmation: z.boolean(),
  source: z.enum(["gemini-ai", "demo-fallback"]),
  modelUsed: z.string().optional(),
  extractedItems: z.array(ExtractedGroceryItemSchema).optional(),
  targetItemName: z.string().optional(),
  quantityDelta: z.number().optional(),
  unit: z.string().optional(),
  shoppingItems: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.number().positive().default(1),
        unit: z.string().default("pcs"),
        category: CategoryEnum.default("Pantry"),
      })
    )
    .optional(),
  recommendedRecipeIds: z.array(z.string()).optional(),
});

export type AssistantResponse = z.infer<typeof AssistantResponseSchema>;

export const UserSettingsSchema = z.object({
  userName: z.string().default("Aarav"),
  householdName: z.string().default("Home Kitchen"),
  householdSize: z.number().int().positive().default(2),
  dietaryPreference: z.enum(["Any", "Vegetarian", "Vegan", "High-Protein"]).default("Any"),
  defaultStorage: StorageEnum.default("Refrigerator"),
  expiryReminderDays: z.number().int().min(1).max(7).default(3),
  voiceAutoListen: z.boolean().default(false),
  ttsEnabled: z.boolean().default(true),
  preferredUnits: z.enum(["Metric", "Imperial"]).default("Metric"),
  language: z.enum(["English", "Hindi", "Hinglish", "Telugu"]).default("English"),
  kiranaPhoneNumber: z.string().default("919876543210"),
  defaultMessageFormat: z
    .enum(["store_hinglish", "store_english", "family_hinglish", "store_telugu"])
    .default("store_hinglish"),
  notifications: z.object({
    expiryReminders: z.boolean().default(true),
    inventoryUpdates: z.boolean().default(true),
    recipeSuggestions: z.boolean().default(true),
    shoppingReminders: z.boolean().default(true),
  }),
});

export type UserSettings = z.infer<typeof UserSettingsSchema>;

// ==========================================
// RESCUE ENGINE & KITCHEN MEMORY SCHEMAS
// ==========================================

export const RescueIngredientTargetSchema = z.object({
  inventoryItemId: z.string().min(1),
  name: z.string().min(1),
  plannedQuantity: z.number().positive(),
  unit: z.string().min(1),
  priorityScore: z.number().nonnegative(),
  actualConsumedQuantity: z.number().nonnegative().optional(),
  consumptionStatus: z
    .enum(["pending", "consumed", "partial", "skipped"])
    .default("pending"),
});

export type RescueIngredientTarget = z.infer<typeof RescueIngredientTargetSchema>;

export const MealConsumptionRecordSchema = z.object({
  inventoryItemId: z.string(),
  name: z.string(),
  quantityDeducted: z.number().positive(),
  unit: z.string(),
  timestamp: z.string(),
});

export type MealConsumptionRecord = z.infer<typeof MealConsumptionRecordSchema>;

export const RescuePlanMealSchema = z.object({
  id: z.string().min(1),
  dayIndex: z.number().int().nonnegative(),
  mealSlot: MealCategoryEnum,
  recipeId: z.string().optional(),
  recipeTitle: z.string().min(1),
  cookingTimeMinutes: z.number().int().nonnegative(),
  rescuedIngredients: z.array(RescueIngredientTargetSchema),
  status: z.enum(["scheduled", "completed", "skipped"]).default("scheduled"),
  completedAt: z.string().optional(),
  consumptionRecords: z.array(MealConsumptionRecordSchema).default([]),
});

export type RescuePlanMeal = z.infer<typeof RescuePlanMealSchema>;

export const RescuePlanSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string(),
  title: z.string().min(1),
  targetDurationDays: z.number().int().positive().default(3),
  status: z.enum(["active", "completed", "archived"]).default("active"),
  meals: z.array(RescuePlanMealSchema),
  progress: z.number().min(0).max(100).default(0),
  rescuedItemCount: z.number().int().nonnegative().default(0),
  estimatedSavingsINR: z.number().nonnegative().default(0),
});

export type RescuePlan = z.infer<typeof RescuePlanSchema>;

export const KitchenBehaviorEventTypeEnum = z.enum([
  "consumed",
  "cooked",
  "substituted",
  "skipped",
  "planned",
  "completed",
  "wasted",
]);

export type KitchenBehaviorEventType = z.infer<typeof KitchenBehaviorEventTypeEnum>;

export const KitchenBehaviorEventSchema = z.object({
  id: z.string().min(1),
  timestamp: z.string(),
  type: KitchenBehaviorEventTypeEnum,
  itemName: z.string().min(1),
  category: CategoryEnum.optional(),
  quantity: z.number().nonnegative(),
  unit: z.string().default("pcs"),
  recipeId: z.string().optional(),
  recipeTitle: z.string().optional(),
  notes: z.string().optional(),
});

export type KitchenBehaviorEvent = z.infer<typeof KitchenBehaviorEventSchema>;

export const WastedItemSummarySchema = z.object({
  name: z.string(),
  count: z.number().int().positive(),
  totalQuantity: z.number().positive(),
  unit: z.string(),
});

export type WastedItemSummary = z.infer<typeof WastedItemSummarySchema>;

export const KitchenMemorySchema = z.object({
  frequentlyUsed: z.record(z.string(), z.number()).default({}),
  mostWastedItems: z.array(WastedItemSummarySchema).default([]),
  averageCookTimeMinutes: z.number().nonnegative().default(20),
  totalCookedMealsCount: z.number().int().nonnegative().default(0),
  monthlyEstimatedSavingsINR: z.number().nonnegative().default(0),
  zeroWasteStreakDays: z.number().int().nonnegative().default(5),
  streakFreezesAvailable: z.number().int().nonnegative().default(1),
  lastWasteDate: z.string().nullable().default(null),
  lastFreezeUsedDate: z.string().nullable().default(null),
  isDemoStreak: z.boolean().default(true),
});

export type KitchenMemory = z.infer<typeof KitchenMemorySchema>;

export const WasteRiskScenarioSchema = z.object({
  itemId: z.string().min(1),
  name: z.string().min(1),
  daysRemaining: z.number().nullable(),
  urgencyLevel: z.enum(["CRITICAL", "HIGH", "ATTENTION", "NORMAL"]),
  heuristicNote: z.string(),
  estimatedValueINR: z.number().nonnegative().default(0),
  recommendedAction: z.enum([
    "USE_TODAY",
    "PLAN_TOMORROW",
    "FREEZE_OR_CHILL",
    "SUBSTITUTE",
  ]),
  suggestedRecipeId: z.string().optional(),
});

export type WasteRiskScenario = z.infer<typeof WasteRiskScenarioSchema>;
