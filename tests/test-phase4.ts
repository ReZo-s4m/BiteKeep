import { getCopilotPageContext } from "../src/lib/copilot-context";
import { runAssistantFallback } from "../src/lib/ai-fallback";
import {
  getInitialInventory,
  getInitialKitchenMemory,
  getInitialRescuePlan,
  getInitialShoppingList,
  SAMPLE_RECIPES,
} from "../src/lib/sample-data";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${msg}`);
}

console.log("\n==============================================");
console.log("FRESH TRACK PHASE 4: AI COPILOT TEST SUITE");
console.log("==============================================");

const inventory = getInitialInventory();
const recipes = SAMPLE_RECIPES;
const shoppingList = getInitialShoppingList();
const activePlan = getInitialRescuePlan();
const memory = getInitialKitchenMemory();

console.log("\n--- TEST 1: Context Retrieval by Route ---");
const overviewCtx = getCopilotPageContext("/", inventory, recipes, shoppingList, activePlan, memory);
assert(overviewCtx.pageName === "Overview", "Overview route accurately identified");
assert(overviewCtx.suggestedPrompts.length >= 3, "Overview context provides relevant suggested prompts");

const kitchenCtx = getCopilotPageContext("/kitchen", inventory, recipes, shoppingList, activePlan, memory);
assert(kitchenCtx.pageName === "My Kitchen", "Kitchen route accurately identified");
assert(kitchenCtx.summary.includes("tracked"), "Kitchen context summarizes item counts");

const expiringCtx = getCopilotPageContext("/expiring", inventory, recipes, shoppingList, activePlan, memory);
assert(expiringCtx.pageName === "Rescue Hub", "Expiring route accurately mapped to Rescue Hub");
assert(expiringCtx.suggestedPrompts.some((p) => p.includes("rescue")), "Rescue Hub prompts include rescue actions");

const recipesCtx = getCopilotPageContext("/recipes", inventory, recipes, shoppingList, activePlan, memory);
assert(recipesCtx.pageName === "Recipes", "Recipes route accurately identified");

const shoppingCtx = getCopilotPageContext("/shopping", inventory, recipes, shoppingList, activePlan, memory);
assert(shoppingCtx.pageName === "Shopping List", "Shopping route accurately identified");

const cookCtx = getCopilotPageContext("/cook/spinach-paneer-curry", inventory, recipes, shoppingList, activePlan, memory);
assert(cookCtx.pageName === "Cooking Mode", "Cook mode route accurately identified");
assert(cookCtx.suggestedPrompts.some((p) => p.includes("substitute")), "Cook mode provides substitution prompts");

console.log("\n--- TEST 2: Multilingual Hindi/Hinglish Intent Extraction ---");

// Test 2.1: "kal ke liye plan banao"
const planRes = runAssistantFallback("kal ke liye plan banao", inventory, recipes, shoppingList);
assert(planRes.action === "GENERATE_RESCUE_PLAN", "Hinglish 'kal ke liye plan banao' extracted as GENERATE_RESCUE_PLAN");
assert(planRes.requiresConfirmation === true, "Plan generation requires user confirmation");

// Test 2.2: "6 anday add karo"
const addEggsRes = runAssistantFallback("6 anday add karo", inventory, recipes, shoppingList);
assert(addEggsRes.action === "ADD_ITEM", "Hinglish '6 anday add karo' extracted as ADD_ITEM");
assert(addEggsRes.extractedItems?.[0]?.quantity === 6, "Quantity 6 extracted correctly");
assert(
  Boolean(
    addEggsRes.extractedItems?.[0]?.name.toLowerCase().includes("egg") ||
    addEggsRes.extractedItems?.[0]?.name.toLowerCase().includes("anda")
  ),
  "Item name identified as eggs/anday"
);

// Test 2.3: "palak kab expire hogi"
const expiryRes = runAssistantFallback("palak kab expire hogi", inventory, recipes, shoppingList);
assert(expiryRes.action === "QUERY_EXPIRY", "Hinglish 'palak kab expire hogi' extracted as QUERY_EXPIRY");

// Test 2.4: Substitution intent "What can I substitute for milk?"
const subRes = runAssistantFallback("What can I substitute for milk?", inventory, recipes, shoppingList);
assert(subRes.action === "SUGGEST_SUBSTITUTION", "Substitution query extracted as SUGGEST_SUBSTITUTION");
assert(subRes.reply.toLowerCase().includes("yogurt") || subRes.reply.toLowerCase().includes("milk"), "Substitution provides valid pantry alternatives");

// Test 2.5: Shopping list intent "Add milk to my shopping list"
const shopRes = runAssistantFallback("Add milk to my shopping list", inventory, recipes, shoppingList);
assert(shopRes.action === "ADD_TO_SHOPPING_LIST", "Shopping list addition extracted as ADD_TO_SHOPPING_LIST");
assert(shopRes.requiresConfirmation === true, "Shopping list addition requires confirmation");

console.log("\n==============================================");
console.log("🎉 ALL PHASE 4 COPILOT TESTS PASSED! (2/2)");
console.log("==============================================\n");
