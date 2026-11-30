"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractGroceriesFallback = extractGroceriesFallback;
exports.runAssistantFallback = runAssistantFallback;
const sample_data_1 = require("./sample-data");
const kitchen_utils_1 = require("./kitchen-utils");
const NUMBER_WORDS = {
    a: 1,
    an: 1,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    twelve: 12,
    dozen: 12,
    half: 0.5,
    ek: 1,
    do: 2,
    teen: 3,
    char: 4,
    chaar: 4,
    paanch: 5,
    panch: 5,
    che: 6,
    chhe: 6,
    saat: 7,
    aath: 8,
    nau: 9,
    das: 10,
};
const GROCERY_CATALOG = {
    milk: { category: "Dairy", storage: "Refrigerator", defaultUnit: "litre", estimatedDays: 5 },
    paneer: { category: "Dairy", storage: "Refrigerator", defaultUnit: "packets", estimatedDays: 4 },
    cheese: { category: "Dairy", storage: "Refrigerator", defaultUnit: "grams", estimatedDays: 14 },
    yogurt: { category: "Dairy", storage: "Refrigerator", defaultUnit: "cup", estimatedDays: 7 },
    butter: { category: "Dairy", storage: "Refrigerator", defaultUnit: "grams", estimatedDays: 30 },
    eggs: { category: "Dairy", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 10 },
    egg: { category: "Dairy", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 10 },
    tomatoes: { category: "Vegetables", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 4 },
    tomato: { category: "Vegetables", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 4 },
    spinach: { category: "Vegetables", storage: "Refrigerator", defaultUnit: "bunch", estimatedDays: 3 },
    onions: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    onion: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    potatoes: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    potato: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    carrots: { category: "Vegetables", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 10 },
    bananas: { category: "Fruits", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 3 },
    banana: { category: "Fruits", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 3 },
    apples: { category: "Fruits", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 14 },
    apple: { category: "Fruits", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 14 },
    chicken: { category: "Meat", storage: "Refrigerator", defaultUnit: "grams", estimatedDays: 2 },
    rice: { category: "Grains", storage: "Pantry", defaultUnit: "kg", estimatedDays: 90 },
    bread: { category: "Grains", storage: "Pantry", defaultUnit: "loaf", estimatedDays: 5 },
    pasta: { category: "Grains", storage: "Pantry", defaultUnit: "grams", estimatedDays: 180 },
    oil: { category: "Pantry", storage: "Pantry", defaultUnit: "bottle", estimatedDays: 180 },
    anda: { category: "Dairy", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 10 },
    anday: { category: "Dairy", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 10 },
    ande: { category: "Dairy", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 10 },
    doodh: { category: "Dairy", storage: "Refrigerator", defaultUnit: "litre", estimatedDays: 5 },
    palak: { category: "Vegetables", storage: "Refrigerator", defaultUnit: "bunch", estimatedDays: 3 },
    tamatar: { category: "Vegetables", storage: "Refrigerator", defaultUnit: "pcs", estimatedDays: 4 },
    chawal: { category: "Grains", storage: "Pantry", defaultUnit: "kg", estimatedDays: 90 },
    pyaz: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    pyaaz: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    aloo: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    alu: { category: "Vegetables", storage: "Pantry", defaultUnit: "pcs", estimatedDays: 21 },
    dahi: { category: "Dairy", storage: "Refrigerator", defaultUnit: "cup", estimatedDays: 7 },
    makkhan: { category: "Dairy", storage: "Refrigerator", defaultUnit: "grams", estimatedDays: 30 },
    makhan: { category: "Dairy", storage: "Refrigerator", defaultUnit: "grams", estimatedDays: 30 },
    tel: { category: "Pantry", storage: "Pantry", defaultUnit: "bottle", estimatedDays: 180 },
};
const KNOWN_UNITS = [
    "litres",
    "litre",
    "liter",
    "liters",
    "l",
    "kilograms",
    "kilogram",
    "kg",
    "grams",
    "gram",
    "g",
    "packets",
    "packet",
    "pack",
    "packs",
    "bunches",
    "bunch",
    "bottles",
    "bottle",
    "loaves",
    "loaf",
    "cups",
    "cup",
    "pcs",
    "pieces",
    "piece",
    "dozen",
];
function normalizeUnit(raw) {
    const u = raw.toLowerCase();
    if (u === "l" || u === "liter" || u === "liters" || u === "litres")
        return "litre";
    if (u === "kilogram" || u === "kilograms")
        return "kg";
    if (u === "gram" || u === "g")
        return "grams";
    if (u === "packet" || u === "pack" || u === "packs")
        return "packets";
    if (u === "bunches")
        return "bunch";
    if (u === "bottles")
        return "bottle";
    if (u === "loaves")
        return "loaf";
    if (u === "pieces" || u === "piece")
        return "pcs";
    return u;
}
function capitalizeWords(text) {
    return text
        .trim()
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
}
function parseSingleClause(clause) {
    const cleaned = clause
        .replace(/^(i\s+bought|bought|add|we\s+got|got|picked\s+up|purchased|please\s+add)\s+/i, "")
        .replace(/\b(to\s+my\s+kitchen|to\s+inventory|to\s+the\s+fridge)\b/gi, "")
        .trim();
    if (!cleaned)
        return null;
    const tokens = cleaned.split(/\s+/);
    let idx = 0;
    let quantity = 1;
    // Check leading number or number word
    const firstLower = tokens[0]?.toLowerCase() ?? "";
    if (/^\d+(\.\d+)?$/.test(firstLower)) {
        quantity = parseFloat(firstLower);
        idx = 1;
    }
    else if (NUMBER_WORDS[firstLower] !== undefined) {
        quantity = NUMBER_WORDS[firstLower];
        idx = 1;
    }
    let unit = null;
    if (idx < tokens.length) {
        const maybeUnit = tokens[idx].toLowerCase();
        if (KNOWN_UNITS.includes(maybeUnit)) {
            unit = normalizeUnit(maybeUnit);
            idx += 1;
            if (tokens[idx]?.toLowerCase() === "of") {
                idx += 1;
            }
        }
    }
    const nameTokens = tokens.slice(idx).filter((t) => t.toLowerCase() !== "of");
    if (nameTokens.length === 0)
        return null;
    const rawName = nameTokens.join(" ").replace(/[.,!?]+$/, "");
    const lowerName = rawName.toLowerCase();
    const meta = GROCERY_CATALOG[lowerName];
    const finalUnit = unit ?? meta?.defaultUnit ?? "pcs";
    const category = meta?.category ?? "Other";
    const storage = meta?.storage ?? "Refrigerator";
    const estimatedDays = meta?.estimatedDays ?? null;
    return {
        id: `ext-${Math.random().toString(36).slice(2, 9)}`,
        name: capitalizeWords(rawName),
        quantity: quantity > 0 ? quantity : 1,
        unit: finalUnit,
        category,
        storage,
        expiryDate: estimatedDays !== null ? (0, sample_data_1.isoDateOffset)(estimatedDays) : null,
        isEstimatedExpiry: estimatedDays !== null,
        expiryNote: estimatedDays !== null
            ? `AI-estimated (~${estimatedDays} days for ${category.toLowerCase()})`
            : "Expiry unspecified — please set if known",
    };
}
function extractGroceriesFallback(transcript) {
    const normalized = transcript
        .replace(/\band\b/gi, ",")
        .replace(/;/g, ",");
    const clauses = normalized
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
    const items = [];
    for (const clause of clauses) {
        const parsed = parseSingleClause(clause);
        if (parsed)
            items.push(parsed);
    }
    return items;
}
function runAssistantFallback(message, inventory, recipes, shoppingList, language) {
    const lower = message.toLowerCase().trim();
    // Telugu language and conversational checks
    if (lower.includes("telugu") ||
        lower.includes("తెలుగు") ||
        lower.includes("namaskaram") ||
        lower.includes("ela unnav") ||
        lower.includes("vacha") ||
        lower.includes("telusa") ||
        language?.toLowerCase() === "telugu") {
        if (lower.includes("know") ||
            lower.includes("speak") ||
            lower.includes("matlad") ||
            lower.includes("vacha") ||
            lower.includes("telusa") ||
            lower.includes("hi") ||
            lower.includes("hello") ||
            lower.includes("namaskaram") ||
            lower === "telugu" ||
            lower === "తెలుగు") {
            return {
                reply: "నమస్కారం! అవును, నాకు తెలుగు వచ్చు. మీ వంటింట్లోని వస్తువులను ట్రాక్ చేయడానికి, ఆహార వృథాను ఆపడానికి మరియు రుచికరమైన వంటకాలను సూచించడానికి నేను సిద్ధంగా ఉన్నాను. ఈరోజు మీకు ఎలా సహాయపడగలను?",
                action: "GENERAL_ANSWER",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
    }
    // Greetings & Friendly Check-in (English, Hinglish)
    if (lower === "hi" ||
        lower === "hello" ||
        lower === "hey" ||
        lower === "yo" ||
        lower.startsWith("hi ") ||
        lower.startsWith("hello ") ||
        lower.startsWith("hey ") ||
        lower.includes("good morning") ||
        lower.includes("good evening") ||
        lower.includes("good afternoon") ||
        lower.includes("namaste") ||
        lower.includes("kaise ho") ||
        lower.includes("kya haal")) {
        const isHinglish = language === "Hinglish" ||
            lower.includes("kaise") ||
            lower.includes("kya haal") ||
            lower.includes("namaste");
        return {
            reply: isHinglish
                ? "Namaste! Main Byte AI hoon, aapka kitchen copilot. Main aapki shopping track karne, expiry bachane aur recipe plan karne me madad kar sakta hoon. Aaj kya banayein?"
                : "Hello! I'm Byte AI, your BiteKeep kitchen copilot. I can log what you bought, warn you before food expires, suggest recipes from what you already have, and help you save money. What can I do for you today?",
            action: "GENERAL_ANSWER",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // Model inquiry
    if (lower.includes("which model") ||
        lower.includes("what model") ||
        lower.includes("which gemini") ||
        lower.includes("what ai")) {
        return {
            reply: "I am Byte AI, powered by Google Gemini (Gemini 3.1 Flash-Lite) optimized for ultra-fast kitchen voice commands and zero-waste planning!",
            action: "GENERAL_ANSWER",
            requiresConfirmation: false,
            source: "demo-fallback",
            modelUsed: "gemini-3.1-flash-lite",
        };
    }
    // 0. Rescue Plan Intent (English & Hindi/Hinglish)
    if (lower.includes("plan banao") ||
        lower.includes("plan bana") ||
        lower.includes("rescue plan") ||
        lower.includes("kal ke liye plan") ||
        lower.includes("plan my meals") ||
        lower.includes("plan next three meals") ||
        lower.includes("plan breakfast")) {
        return {
            reply: "Maine aapke kitchen ke expiring ingredients (jaise Bananas, Paneer aur Spinach) ko rescue karne ke liye ek 3-day meal plan taiyyar kiya hai! Check the rescue plan below to activate it.",
            action: "GENERATE_RESCUE_PLAN",
            requiresConfirmation: true,
            source: "demo-fallback",
            recommendedRecipeIds: recipes.slice(0, 3).map((r) => r.id),
        };
    }
    // 0.1 Substitution Intent
    if (lower.includes("substitut") ||
        lower.includes("replace") ||
        lower.includes("ki jagah") ||
        lower.includes("badle me")) {
        if (lower.includes("milk") || lower.includes("doodh")) {
            return {
                reply: "For Milk, you can substitute with Greek yogurt thinned with water, oat milk, or cashew cream in curries and pancakes.",
                action: "SUGGEST_SUBSTITUTION",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
        if (lower.includes("egg") || lower.includes("anday")) {
            return {
                reply: "For Eggs in baking or pancakes, use 1/4 cup mashed bananas or 1 tbsp flaxseed meal mixed with 3 tbsp water.",
                action: "SUGGEST_SUBSTITUTION",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
        if (lower.includes("paneer")) {
            return {
                reply: "For Paneer, firm pressed tofu or rich boiled potatoes absorb identical curry spices seamlessly.",
                action: "SUGGEST_SUBSTITUTION",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
        return {
            reply: "Common kitchen pantry substitutions: Butter can be substituted with olive oil or ghee; cream with cashew paste; eggs with ripe mashed bananas.",
            action: "SUGGEST_SUBSTITUTION",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // 1. Shopping list intent
    if (lower.includes("shopping list") || lower.includes("need to buy")) {
        if (lower.startsWith("what")) {
            const pending = shoppingList.filter((i) => !i.purchased);
            if (pending.length === 0) {
                return {
                    reply: "Your shopping list is currently clear. Everything you need is stocked!",
                    action: "GENERAL_ANSWER",
                    requiresConfirmation: false,
                    source: "demo-fallback",
                };
            }
            return {
                reply: `You have ${pending.length} item${pending.length > 1 ? "s" : ""} on your shopping list: ${pending
                    .map((i) => `${i.quantity} ${i.unit} ${i.name}`)
                    .join(", ")}.`,
                action: "GENERAL_ANSWER",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
        const stripped = lower
            .replace(/add|put|to my shopping list|on my shopping list|please/gi, "")
            .trim();
        const extracted = extractGroceriesFallback(stripped);
        if (extracted.length > 0) {
            return {
                reply: `I'll add ${extracted.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(" and ")} to your shopping list. Please confirm below.`,
                action: "ADD_TO_SHOPPING_LIST",
                requiresConfirmation: true,
                source: "demo-fallback",
                shoppingItems: extracted.map((e) => ({
                    name: e.name,
                    quantity: e.quantity,
                    unit: e.unit,
                    category: e.category,
                })),
            };
        }
    }
    // 2. Expiring soon query
    if (lower.includes("expir") ||
        lower.includes("go bad") ||
        lower.includes("use first") ||
        lower.includes("kab expire") ||
        lower.includes("kya expire")) {
        const soon = inventory
            .map((item) => ({ item, days: (0, kitchen_utils_1.daysUntilExpiry)(item.expiryDate) }))
            .filter((x) => x.days !== null && x.days <= 5)
            .sort((a, b) => (a.days ?? 99) - (b.days ?? 99));
        if (soon.length === 0) {
            return {
                reply: "Great news — nothing in your kitchen is expiring within the next 5 days.",
                action: "QUERY_EXPIRY",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
        const summary = soon
            .map(({ item, days }) => `${item.name} (${item.quantity} ${item.unit}, ${days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`})`)
            .join(", ");
        return {
            reply: `You have ${soon.length} ingredients to prioritize soon: ${summary}.`,
            action: "QUERY_EXPIRY",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // 3. Recipe / cooking query
    if (lower.includes("cook") ||
        lower.includes("dinner") ||
        lower.includes("lunch") ||
        lower.includes("breakfast") ||
        lower.includes("recipe") ||
        lower.includes("make tonight")) {
        const scored = (0, kitchen_utils_1.scoreRecipesByInventory)(recipes, inventory);
        const top = scored.slice(0, 2);
        if (top.length > 0) {
            const best = top[0];
            const expNote = best.expiringIngredientsUsed.length > 0
                ? ` It uses ${best.expiringIngredientsUsed
                    .map((i) => i.name)
                    .join(" and ")}, which should be used soon.`
                : "";
            return {
                reply: `I recommend **${best.recipe.title}** (${best.recipe.cookingTimeMinutes} mins, ${best.matchPercentage}% ingredients ready).${expNote}`,
                action: "GENERATE_RECIPE",
                requiresConfirmation: false,
                source: "demo-fallback",
                recommendedRecipeIds: top.map((t) => t.recipe.id),
            };
        }
    }
    // 4. Consume / used intent ("I used three eggs")
    if (lower.includes("used") || lower.includes("finished") || lower.includes("ate")) {
        const cleaned = lower.replace(/i\s+used|used|i\s+ate|ate|finished/gi, "").trim();
        const parsed = parseSingleClause(cleaned);
        if (parsed) {
            return {
                reply: `Confirm deducting ${parsed.quantity} ${parsed.unit} of ${parsed.name} from your kitchen inventory?`,
                action: "CONSUME_ITEM",
                requiresConfirmation: true,
                source: "demo-fallback",
                targetItemName: parsed.name,
                quantityDelta: parsed.quantity,
                unit: parsed.unit,
            };
        }
    }
    // 5. Remove intent ("Remove the bananas")
    if (lower.startsWith("remove") || lower.startsWith("delete")) {
        const target = lower
            .replace(/^(remove|delete)\s+(the\s+)?/i, "")
            .replace(/[.,!?]+$/, "")
            .trim();
        if (target) {
            return {
                reply: `Would you like me to remove ${capitalizeWords(target)} from your kitchen inventory?`,
                action: "REMOVE_ITEM",
                requiresConfirmation: true,
                source: "demo-fallback",
                targetItemName: capitalizeWords(target),
            };
        }
    }
    // 6. Add / bought intent
    if (lower.includes("bought") ||
        lower.startsWith("add ") ||
        lower.includes("purchased") ||
        lower.includes("add karo") ||
        lower.includes("daal do") ||
        lower.includes("dalo")) {
        const extracted = extractGroceriesFallback(message);
        if (extracted.length > 0) {
            return {
                reply: `I extracted ${extracted.length} grocery item${extracted.length > 1 ? "s" : ""}. Review and confirm to add to your kitchen.`,
                action: "ADD_ITEM",
                requiresConfirmation: true,
                source: "demo-fallback",
                extractedItems: extracted,
            };
        }
    }
    // 7. Specific inventory query ("How much spinach do I have?")
    if (lower.includes("how much") || lower.includes("do i have") || lower.includes("in my kitchen")) {
        const matched = inventory.find((item) => lower.includes(item.name.toLowerCase().replace(/s$/, "")));
        if (matched) {
            return {
                reply: `You currently have **${matched.quantity} ${matched.unit} of ${matched.name}** in your ${matched.storage}.`,
                action: "QUERY_INVENTORY",
                requiresConfirmation: false,
                source: "demo-fallback",
            };
        }
        return {
            reply: `You currently have ${inventory.length} items tracked in your kitchen across Refrigerator, Freezer, and Pantry.`,
            action: "QUERY_INVENTORY",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // 8. Telugu conversational queries
    if (lower.includes("telugu") ||
        lower.includes("telusa") ||
        lower.includes("matladu") ||
        lower.includes("vacha")) {
        return {
            reply: "నమస్తే! అవును, నాకు తెలుగు వచ్చు. (Namaste! Yes, I know Telugu!) మీ వంటింట్లోని వస్తువులను ట్రాక్ చేయడానికి, ఆహార వృధా అరికట్టడానికి మరియు రుచికరమైన వంటకాలను సూచించడానికి నేను సిద్ధంగా ఉన్నాను. ఈరోజు నేను మీకు ఎలా సహాయపడగలను?",
            action: "GENERAL_ANSWER",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // 9. Hindi & Hinglish conversational queries
    if (lower.includes("hindi") ||
        lower.includes("kaise ho") ||
        lower.includes("kya haal") ||
        lower.includes("namaste")) {
        return {
            reply: "नमस्ते! हाँ, मैं हिंदी और Hinglish समझता हूँ। आपके किचन में सामान जोड़ने, एक्सपायरी ट्रैक करने और आज के लिए रेसिपी चुनने में मैं आपकी पूरी मदद कर सकता हूँ।",
            action: "GENERAL_ANSWER",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // 10. Greetings & Friendly Check-in
    if (lower === "hi" ||
        lower === "hello" ||
        lower === "hey" ||
        lower.startsWith("hi ") ||
        lower.startsWith("hello ") ||
        lower.startsWith("hey ") ||
        lower.includes("good morning") ||
        lower.includes("good evening")) {
        return {
            reply: "Hello! I'm Byte AI, your kitchen copilot. I can log what you bought, warn you before food expires, suggest recipes from what you already have, and help you save money. What can I do for you today?",
            action: "GENERAL_ANSWER",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    // 11. Assistant Identity / Capability queries
    if (lower.includes("who are you") ||
        lower.includes("what can you do") ||
        lower.includes("help me")) {
        return {
            reply: "I'm Byte AI! I keep track of your kitchen inventory across the fridge, freezer, and pantry. Tell me what you bought, ask what's expiring, or ask for meal ideas to rescue ingredients before they go to waste.",
            action: "GENERAL_ANSWER",
            requiresConfirmation: false,
            source: "demo-fallback",
        };
    }
    return {
        reply: "I'm ready to help! Try saying \"I bought one litre milk and four tomatoes\", \"What is expiring soon?\", or \"What can I cook today?\"",
        action: "GENERAL_ANSWER",
        requiresConfirmation: false,
        source: "demo-fallback",
    };
}
