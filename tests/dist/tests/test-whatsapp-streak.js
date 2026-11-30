"use strict";
/**
 * Automated Verification Suite for FreshTrack:
 * 1-Click WhatsApp Kirana Restock + Zero-Waste Streak Engine
 */
Object.defineProperty(exports, "__esModule", { value: true });
const whatsapp_1 = require("../src/lib/whatsapp");
const rescue_engine_1 = require("../src/lib/rescue-engine");
function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
    console.log(`  ✓ ${message}`);
}
console.log("\n=======================================================");
console.log("TEST SUITE: 1-Click WhatsApp Kirana Restock & Zero-Waste Streak");
console.log("=======================================================\n");
// 1. Phone Sanitization
console.log("--- 1. Testing Phone Sanitization ---");
const p1 = (0, whatsapp_1.sanitizeWhatsAppNumber)("+91 98765-43210");
assert(p1 === "919876543210", `Cleaned formatted string to digits: ${p1}`);
const p2 = (0, whatsapp_1.sanitizeWhatsAppNumber)("9876543210");
assert(p2 === "919876543210", `Prepended 91 to 10-digit Indian number: ${p2}`);
const p3 = (0, whatsapp_1.sanitizeWhatsAppNumber)("09876543210");
assert(p3 === "919876543210", `Normalized leading 0 to 91: ${p3}`);
const p4 = (0, whatsapp_1.sanitizeWhatsAppNumber)("");
assert(p4 === "", "Blank phone returns empty string");
// 2. WhatsApp URL Protocol
console.log("\n--- 2. Testing WhatsApp wa.me Link Generation ---");
const urlWithPhone = (0, whatsapp_1.generateWhatsAppUrl)("919876543210", "Order 1L Milk");
assert(urlWithPhone.startsWith("https://wa.me/919876543210?text="), `Generated targeted wa.me URL: ${urlWithPhone}`);
assert(urlWithPhone.includes("Order%201L%20Milk"), "Message is properly URI encoded");
const urlBlankPhone = (0, whatsapp_1.generateWhatsAppUrl)("", "Restock items");
assert(urlBlankPhone.startsWith("https://wa.me/?text="), `Generated contact picker URL when phone is blank: ${urlBlankPhone}`);
// 3. "You already have this!" Pre-Send Safeguard
console.log("\n--- 3. Testing 'You already have this!' Safeguard ---");
const mockInventory = [
    {
        id: "inv-paneer",
        name: "Paneer",
        quantity: 200,
        unit: "grams",
        category: "Dairy",
        storage: "Refrigerator",
        expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString().slice(0, 10), // 3 days
        purchaseDate: new Date().toISOString().slice(0, 10),
        isEstimatedExpiry: false,
        isSample: true,
        updatedAt: new Date().toISOString(),
    },
    {
        id: "inv-curd",
        name: "Dahi / Curd",
        quantity: 1,
        unit: "packet",
        category: "Dairy",
        storage: "Refrigerator",
        expiryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString().slice(0, 10), // expired 2 days ago
        purchaseDate: new Date().toISOString().slice(0, 10),
        isEstimatedExpiry: false,
        isSample: true,
        updatedAt: new Date().toISOString(),
    },
];
const mockShoppingList = [
    {
        id: "shop-1",
        name: "Paneer",
        quantity: 500,
        unit: "grams",
        category: "Dairy",
        purchased: false,
        isSample: false,
    },
    {
        id: "shop-2",
        name: "Eggs",
        quantity: 6,
        unit: "pcs",
        category: "Dairy",
        purchased: false,
        isSample: false,
    },
    {
        id: "shop-3",
        name: "Dahi / Curd",
        quantity: 1,
        unit: "packet",
        category: "Dairy",
        purchased: false,
        isSample: false,
    },
];
const warnings = (0, whatsapp_1.checkDuplicatePantryItems)(mockShoppingList, mockInventory);
assert(warnings.length === 1, `Found exactly 1 duplicate unexpired warning (found ${warnings.length})`);
assert(warnings[0].shoppingItem.name === "Paneer", `Correctly flagged Paneer already in fridge with remaining days: ${warnings[0].daysRemaining}`);
assert(warnings[0].message.includes("Paneer is already in your refrigerator"), `Warning text is clear and actionable: ${warnings[0].message}`);
// 4. Message Tone Formats (Kirana Hinglish, Store English, Family Hinglish)
console.log("\n--- 4. Testing Message Tone Formats ---");
const hinglishOrder = (0, whatsapp_1.generateWhatsAppOrderMessage)(mockShoppingList, "store_hinglish", "Flat 402, Green Valley");
assert(hinglishOrder.includes("Namaste Bhaiya!"), "Hinglish message starts with respectful Indian greeting");
assert(hinglishOrder.includes("Paneer — 500g"), "Formats 500 grams into 500g");
assert(hinglishOrder.includes("Anday (Eggs) — half dozen (6 pcs)"), "Formats 6 eggs into half dozen (6 pcs) with Hinglish name");
assert(hinglishOrder.includes("Flat 402, Green Valley"), "Includes delivery address");
const familyOrder = (0, whatsapp_1.generateWhatsAppOrderMessage)(mockShoppingList, "family_hinglish");
assert(familyOrder.includes("Ghar aate waqt yeh saman"), "Family message uses natural household tone");
const englishOrder = (0, whatsapp_1.generateWhatsAppOrderMessage)(mockShoppingList, "store_english");
assert(englishOrder.includes("Please deliver the following grocery items"), "English message uses standard grocery restock format");
// 5. Zero-Waste Streak Share Message
console.log("\n--- 5. Testing Zero-Waste Streak Share Message ---");
const shareText = (0, whatsapp_1.generateStreakShareMessage)(6, 1450, false);
assert(shareText.includes("6 Days Zero-Waste Streak"), "Celebrates exact streak days");
assert(shareText.includes("₹1,450 saved on groceries"), "Shows exact verified INR calculation");
assert(!shareText.includes("80%") && !shareText.includes("Top 10%"), "No unsubstantiated external claims or fake leaderboards present");
assert(shareText.includes("FreshTrack stops you from running out, and stops you from buying what you already have"), "Includes the core pitch tagline");
// 6. Streak & Duolingo Streak Freeze Logic
console.log("\n--- 6. Testing Streak Freeze Protection & Expiry Reset ---");
const initialMemory = {
    frequentlyUsed: {},
    mostWastedItems: [],
    averageCookTimeMinutes: 20,
    totalCookedMealsCount: 10,
    monthlyEstimatedSavingsINR: 1450,
    zeroWasteStreakDays: 5,
    streakFreezesAvailable: 1,
    lastWasteDate: null,
    lastFreezeUsedDate: null,
    isDemoStreak: true,
};
// Event 1: Wasted item with 1 freeze available -> streak preserved, freeze consumed
const wasteEvent = {
    id: "beh-waste-1",
    timestamp: new Date().toISOString(),
    type: "wasted",
    itemName: "Spinach",
    quantity: 1,
    unit: "bunch",
};
const memoryAfterFreeze = (0, rescue_engine_1.aggregateKitchenMemory)([wasteEvent], initialMemory);
assert(memoryAfterFreeze.zeroWasteStreakDays === 5, `Streak preserved at 5 days by shield: ${memoryAfterFreeze.zeroWasteStreakDays}`);
assert(memoryAfterFreeze.streakFreezesAvailable === 0, `Streak freeze was consumed: ${memoryAfterFreeze.streakFreezesAvailable}`);
assert(memoryAfterFreeze.lastFreezeUsedDate !== null, "lastFreezeUsedDate was set");
// Event 2: Another wasted item when 0 freezes remain -> streak resets
const wasteEvent2 = {
    id: "beh-waste-2",
    timestamp: new Date().toISOString(),
    type: "wasted",
    itemName: "Bread",
    quantity: 1,
    unit: "loaf",
};
const memoryAfterReset = (0, rescue_engine_1.aggregateKitchenMemory)([wasteEvent2], memoryAfterFreeze);
assert(memoryAfterReset.zeroWasteStreakDays === 0, `Streak reset to 0 days when shields are exhausted: ${memoryAfterReset.zeroWasteStreakDays}`);
// 7. Automated WhatsApp Expiry Alert to Owner / Family ("Harshat feature")
console.log("\n--- 7. Testing Automated WhatsApp Expiry Alert Feature ---");
const alertMsg = (0, whatsapp_1.generateWhatsAppExpiryAlertMessage)([mockInventory[0]], // Paneer, 3 days
"Home Kitchen", "Palak Paneer");
assert(alertMsg.includes("⚠️ FreshTrack Expiry Alert: Home Kitchen"), "Includes bold urgency header for the household");
assert(alertMsg.includes("Paneer (200 grams)"), "Lists the expiring item name & quantity");
assert(alertMsg.includes("Palak Paneer"), "Includes suggested recipe rescue tip");
console.log("\n=======================================================");
console.log("ALL TESTS PASSED SUCCESSFULLY! (100% Verified)");
console.log("=======================================================\n");
