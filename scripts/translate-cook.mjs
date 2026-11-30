import fs from "fs";

let content = fs.readFileSync("src/app/cook/[id]/page.tsx", "utf-8");

// 1. Add translation imports
content = content.replace(
  `import { getCookModeStrings, getSpeechLocale, translateCookingStep } from "@/lib/i18n";`,
  `import {
  getCookModeStrings,
  getSpeechLocale,
  translateCookingStep,
  translateItemName,
  translateRecipeTitle,
  translateUnit,
} from "@/lib/i18n";`
);

// 2. Translate recipe title in progress header
content = content.replace(
  `<span className="text-[#1B1B1B] font-bold">{recipe.title}</span>`,
  `<span className="text-[#1B1B1B] font-bold">{translateRecipeTitle(recipe.title, settings.language)}</span>`
);

// 3. Translate ingredients in matchingRescueMeal banner
content = content.replace(
  `{matchingRescueMeal.rescuedIngredients\n                .map((i) => i.name)\n                .join(", ")}`,
  `{matchingRescueMeal.rescuedIngredients\n                .map((i) => translateItemName(i.name, settings.language))\n                .join(", ")}`
);

// 4. Translate post-cooking actual ingredient deduction list
content = content.replace(
  `<span className="font-bold text-sm text-[#1B1B1B] block">\n                        {ing.name}\n                      </span>`,
  `<span className="font-bold text-sm text-[#1B1B1B] block">\n                        {translateItemName(ing.name, settings.language)}\n                      </span>`
);

content = content.replace(
  `Recipe calls for: {ing.quantity} {ing.unit}`,
  `Recipe calls for: {ing.quantity} {translateUnit(ing.unit, settings.language)}`
);

fs.writeFileSync("src/app/cook/[id]/page.tsx", content, "utf-8");
console.log("Translated src/app/cook/[id]/page.tsx successfully");
