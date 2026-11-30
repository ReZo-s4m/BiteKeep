import fs from "fs";

let content = fs.readFileSync("src/app/recipes/page.tsx", "utf-8");

// 1. Add translation imports
content = content.replace(
  `import { scoreRecipesByInventory, daysUntilExpiry } from "@/lib/kitchen-utils";`,
  `import { scoreRecipesByInventory, daysUntilExpiry } from "@/lib/kitchen-utils";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateUnit,
  translateRecipeTitle,
  translateRecipeDesc,
} from "@/lib/i18n";`
);

// 2. Pass lang to RecipeCard
content = content.replace(
  `function RecipeCard({\n  recipe,\n  availableIngredients,\n  missingIngredients,\n  onSelect,\n}: {`,
  `function RecipeCard({\n  recipe,\n  availableIngredients,\n  missingIngredients,\n  onSelect,\n  lang,\n}: {\n  lang?: string;`
);

// 3. Translate title and description in RecipeCard
content = content.replace(
  `<h3 className="text-lg font-bold text-[#1B1B1B] mt-1.5 group-hover:text-[#E41D2D] transition-colors">\n            {recipe.title}\n          </h3>\n          <p className="text-xs text-[#777777] line-clamp-2 mt-1">{recipe.description}</p>`,
  `<h3 className="text-lg font-bold text-[#1B1B1B] mt-1.5 group-hover:text-[#E41D2D] transition-colors">\n            {translateRecipeTitle(recipe.title, lang)}\n          </h3>\n          <p className="text-xs text-[#777777] line-clamp-2 mt-1">{translateRecipeDesc(recipe.title, recipe.description, lang)}</p>`
);

// 4. Pass lang to ExpandedRecipePanel
content = content.replace(
  `interface ExpandedRecipePanelProps {\n  recipe: Recipe;\n  inventory: InventoryItem[];\n  onClose: () => void;\n  onStartCooking: (recipeId: string) => void;\n  onAddMissingToShoppingList: (missing: RecipeIngredient[]) => void;\n}`,
  `interface ExpandedRecipePanelProps {\n  recipe: Recipe;\n  inventory: InventoryItem[];\n  onClose: () => void;\n  onStartCooking: (recipeId: string) => void;\n  onAddMissingToShoppingList: (missing: RecipeIngredient[]) => void;\n  lang?: string;\n}`
);

content = content.replace(
  `                {recipe.title}\n              </h2>\n              <p className="text-sm text-[#777777] mt-1 max-w-prose">{recipe.description}</p>`,
  `                {translateRecipeTitle(recipe.title, lang)}\n              </h2>\n              <p className="text-sm text-[#777777] mt-1 max-w-prose">{translateRecipeDesc(recipe.title, recipe.description, lang)}</p>`
);

content = content.replace(
  `                          {ing.name}\n                          <span className="ml-1 text-xs text-[#777777]">\n                            ({ing.quantity} {ing.unit})\n                          </span>`,
  `                          {translateItemName(ing.name, lang)}\n                          <span className="ml-1 text-xs text-[#777777]">\n                            ({ing.quantity} {translateUnit(ing.unit, lang)})\n                          </span>`
);

// 5. In RecipesPage, pass lang={settings.language}
content = content.replace(
  `<RecipeCard\n                key={recipe.id}\n                recipe={recipe}\n                availableIngredients={availableIngredients}\n                missingIngredients={missingIngredients}\n                onSelect={() => setSelectedRecipe(recipe)}\n              />`,
  `<RecipeCard\n                key={recipe.id}\n                recipe={recipe}\n                availableIngredients={availableIngredients}\n                missingIngredients={missingIngredients}\n                onSelect={() => setSelectedRecipe(recipe)}\n                lang={settings.language}\n              />`
);

content = content.replace(
  `<ExpandedRecipePanel\n            recipe={selectedRecipe}\n            inventory={inventory}\n            onClose={() => setSelectedRecipe(null)}\n            onStartCooking={(id) => {\n              setSelectedRecipe(null);\n              router.push(\`/cook/\${id}\`);\n            }}\n            onAddMissingToShoppingList={handleAddMissingToShoppingList}\n          />`,
  `<ExpandedRecipePanel\n            recipe={selectedRecipe}\n            inventory={inventory}\n            onClose={() => setSelectedRecipe(null)}\n            onStartCooking={(id) => {\n              setSelectedRecipe(null);\n              router.push(\`/cook/\${id}\`);\n            }}\n            onAddMissingToShoppingList={handleAddMissingToShoppingList}\n            lang={settings.language}\n          />`
);

fs.writeFileSync("src/app/recipes/page.tsx", content, "utf-8");
console.log("Translated src/app/recipes/page.tsx successfully");
