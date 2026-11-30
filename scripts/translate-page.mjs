import fs from "fs";

let content = fs.readFileSync("src/app/page.tsx", "utf-8");

// 1. Pass lang to RecipeCardMotion definition
content = content.replace(
  `function RecipeCardMotion({\n  recipe,\n  availableIngredients,\n  missingIngredients,\n  expiringIngredientsUsed,\n  idx,\n}: {`,
  `function RecipeCardMotion({\n  recipe,\n  availableIngredients,\n  missingIngredients,\n  expiringIngredientsUsed,\n  idx,\n  lang,\n}: {\n  lang?: string;`
);

// 2. Translate title & desc in RecipeCardMotion
content = content.replace(
  `            <h3 className="text-lg font-bold text-[#1B1B1B] mt-1 group-hover:text-[#E41D2D] transition-colors">\n              {recipe.title}\n            </h3>\n            <p className="text-xs text-[#777777] line-clamp-2 mt-1">\n              {recipe.description}\n            </p>`,
  `            <h3 className="text-lg font-bold text-[#1B1B1B] mt-1 group-hover:text-[#E41D2D] transition-colors">\n              {translateRecipeTitle(recipe.title, lang)}\n            </h3>\n            <p className="text-xs text-[#777777] line-clamp-2 mt-1">\n              {translateRecipeDesc(recipe.title, recipe.description, lang)}\n            </p>`
);

// 3. Pass lang={settings.language} to RecipeCardMotion call
content = content.replace(
  `<RecipeCardMotion\n                    key={recipe.id}\n                    recipe={recipe}\n                    availableIngredients={availableIngredients}\n                    missingIngredients={missingIngredients}\n                    expiringIngredientsUsed={expiringIngredientsUsed}\n                    idx={idx}\n                  />`,
  `<RecipeCardMotion\n                    key={recipe.id}\n                    recipe={recipe}\n                    availableIngredients={availableIngredients}\n                    missingIngredients={missingIngredients}\n                    expiringIngredientsUsed={expiringIngredientsUsed}\n                    idx={idx}\n                    lang={settings.language}\n                  />`
);

// 4. Translate nextRescueMeal
content = content.replace(
  `                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">\n                        Next Up · {nextRescueMeal.mealSlot}\n                      </p>\n                      <p className="text-xs font-bold text-[#1B1B1B] truncate max-w-[140px]">\n                        {nextRescueMeal.recipeTitle}\n                      </p>`,
  `                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">\n                        Next Up · {translateMealSlot(nextRescueMeal.mealSlot, settings.language)}\n                      </p>\n                      <p className="text-xs font-bold text-[#1B1B1B] truncate max-w-[140px]">\n                        {translateRecipeTitle(nextRescueMeal.recipeTitle, settings.language)}\n                      </p>`
);

// 5. Translate expiring items on dashboard
content = content.replace(
  `                        <h3 className="font-bold text-base text-[#1B1B1B]">\n                          {item.name}\n                        </h3>\n                        <span className="font-mono text-xs font-semibold text-[#777777]">\n                          {item.quantity} {item.unit}\n                        </span>\n                      </div>\n                      <p className="text-xs text-[#777777] mt-0.5">\n                        {item.storage} · {item.category}\n                      </p>`,
  `                        <h3 className="font-bold text-base text-[#1B1B1B]">\n                          {translateItemName(item.name, settings.language)}\n                        </h3>\n                        <span className="font-mono text-xs font-semibold text-[#777777]">\n                          {item.quantity} {translateUnit(item.unit, settings.language)}\n                        </span>\n                      </div>\n                      <p className="text-xs text-[#777777] mt-0.5">\n                        {translateStorage(item.storage, settings.language)} · {translateCategory(item.category, settings.language)}\n                      </p>`
);

fs.writeFileSync("src/app/page.tsx", content, "utf-8");
console.log("Translated src/app/page.tsx successfully");
