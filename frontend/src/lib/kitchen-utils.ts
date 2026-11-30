import type {
  InventoryItem,
  Recipe,
  RecipeIngredient,
} from "./schemas";

export type ExpiryBucket =
  | "expired"
  | "today"
  | "tomorrow"
  | "within_3_days"
  | "within_7_days"
  | "fresh"
  | "unspecified";

export function daysUntilExpiry(expiryDate: string | null): number | null {
  if (!expiryDate) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const exp = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(exp.getTime())) return null;
  return Math.round((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getExpiryBucket(expiryDate: string | null): ExpiryBucket {
  const days = daysUntilExpiry(expiryDate);
  if (days === null) return "unspecified";
  if (days < 0) return "expired";
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days <= 3) return "within_3_days";
  if (days <= 7) return "within_7_days";
  return "fresh";
}

export function formatExpiryLabel(
  expiryDate: string | null,
  isEstimated?: boolean
): string {
  const days = daysUntilExpiry(expiryDate);
  if (days === null) return "No expiry set";
  const prefix = isEstimated ? "Est. " : "";
  if (days < 0) return `${prefix}Expired ${Math.abs(days)}d ago`;
  if (days === 0) return `${prefix}Expires today`;
  if (days === 1) return `${prefix}Expires tomorrow`;
  return `${prefix}Expires in ${days} days`;
}

export function normalizeIngredientName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/ies$/, "y")
    .replace(/es$/, "")
    .replace(/s$/, "");
}

export function findMatchingInventoryItem(
  inventory: InventoryItem[],
  ingredientName: string
): InventoryItem | undefined {
  const target = normalizeIngredientName(ingredientName);
  return inventory.find((item) => {
    const inv = normalizeIngredientName(item.name);
    return inv === target || inv.includes(target) || target.includes(inv);
  });
}

export interface ScoredRecipe {
  recipe: Recipe;
  availableIngredients: RecipeIngredient[];
  missingIngredients: RecipeIngredient[];
  expiringIngredientsUsed: InventoryItem[];
  matchPercentage: number;
  priorityScore: number;
}

export function scoreRecipesByInventory(
  recipes: Recipe[],
  inventory: InventoryItem[]
): ScoredRecipe[] {
  return recipes
    .map((recipe) => {
      const availableIngredients: RecipeIngredient[] = [];
      const missingIngredients: RecipeIngredient[] = [];
      const expiringIngredientsUsed: InventoryItem[] = [];

      for (const ing of recipe.ingredients) {
        const match = findMatchingInventoryItem(inventory, ing.name);
        if (match && match.quantity > 0) {
          availableIngredients.push(ing);
          const days = daysUntilExpiry(match.expiryDate);
          if (days !== null && days <= 4) {
            expiringIngredientsUsed.push(match);
          }
        } else if (!ing.optional) {
          missingIngredients.push(ing);
        }
      }

      const requiredCount = recipe.ingredients.filter((i) => !i.optional).length || 1;
      const matchPercentage = Math.round(
        (availableIngredients.length / requiredCount) * 100
      );

      // Prioritize recipes that use soon-to-expire items and have high ingredient match
      const priorityScore =
        expiringIngredientsUsed.length * 40 + matchPercentage;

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
