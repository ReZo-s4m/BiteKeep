import fs from "fs";

let content = fs.readFileSync("src/app/expiring/page.tsx", "utf-8");

// 1. Add translation imports
content = content.replace(
  `import { RescuePlanReviewModal } from "@/components/RescuePlanReviewModal";`,
  `import { RescuePlanReviewModal } from "@/components/RescuePlanReviewModal";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateRecipeTitle,
  translateMealSlot,
  translateExpiryStatus,
  translateUnit,
} from "@/lib/i18n";`
);

// 2. Add ui translation
content = content.replace(
  `  const {
    inventory,
    recipes,
    activeRescuePlan,
    kitchenMemory,
    completeRescueMeal,
    consumeInventoryItem,
    removeInventoryItem,
    settings,
    showToast,
  } = useKitchen();`,
  `  const {
    inventory,
    recipes,
    activeRescuePlan,
    kitchenMemory,
    completeRescueMeal,
    consumeInventoryItem,
    removeInventoryItem,
    settings,
    showToast,
  } = useKitchen();
  const ui = useMemo(() => getUiTranslations(settings.language), [settings.language]);`
);

// 3. Translate meal slot & recipe title in rescue plan section
content = content.replace(
  `Day {meal.dayIndex + 1} · {meal.mealSlot}`,
  `Day {meal.dayIndex + 1} · {translateMealSlot(meal.mealSlot, settings.language)}`
);

content = content.replace(
  `<h4 className="font-bold text-sm text-[#1B1B1B] truncate">\n                          {meal.recipeTitle}\n                        </h4>`,
  `<h4 className="font-bold text-sm text-[#1B1B1B] truncate">\n                          {translateRecipeTitle(meal.recipeTitle, settings.language)}\n                        </h4>`
);

// 4. Translate item name in scored items list
content = content.replace(
  `<h3 className="font-bold text-base text-[#1B1B1B] truncate group-hover:text-[#E41D2D] transition-colors">\n                              {item.name}\n                            </h3>`,
  `<h3 className="font-bold text-base text-[#1B1B1B] truncate group-hover:text-[#E41D2D] transition-colors">\n                              {translateItemName(item.name, settings.language)}\n                            </h3>`
);

content = content.replace(
  `<span className="font-mono text-xs font-semibold text-[#777777] shrink-0">\n                              {item.quantity} {item.unit}\n                            </span>`,
  `<span className="font-mono text-xs font-semibold text-[#777777] shrink-0">\n                              {item.quantity} {translateUnit(item.unit, settings.language)}\n                            </span>`
);

content = content.replace(
  `<p className="text-xs text-[#777777] mt-0.5">\n                              {item.category}`,
  `<p className="text-xs text-[#777777] mt-0.5">\n                              {translateCategory(item.category, settings.language)}`
);

// 5. In Timeline View, translate item name
content = content.replace(
  `<p className="text-sm font-bold text-[#1B1B1B]">{item.name}</p>`,
  `<p className="text-sm font-bold text-[#1B1B1B]">{translateItemName(item.name, settings.language)}</p>`
);

fs.writeFileSync("src/app/expiring/page.tsx", content, "utf-8");
console.log("Translated src/app/expiring/page.tsx successfully");
