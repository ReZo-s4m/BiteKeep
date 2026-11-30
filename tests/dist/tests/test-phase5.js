"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const schemas_1 = require("../src/lib/schemas");
const ai_fallback_1 = require("../src/lib/ai-fallback");
async function runTests() {
    console.log("--- Starting Phase 5: Smart Kitchen Input Tests ---");
    // Test 1: Verify ExtractGroceriesRequestSchema supports images array, receipt mode, and voice transcript
    console.log("\n1. Testing ExtractGroceriesRequestSchema multimodal validation...");
    const validRequest = {
        transcript: "Bought 1kg tomatoes, 2L milk and paneer",
        images: ["data:image/jpeg;base64,/9j/4AAQSkZJRg==", "data:image/jpeg;base64,/9j/4AAQSkZJRg=="],
        mode: "receipt",
    };
    const parsedRequest = schemas_1.ExtractGroceriesRequestSchema.safeParse(validRequest);
    if (!parsedRequest.success) {
        throw new Error(`Schema validation failed: ${JSON.stringify(parsedRequest.error.issues)}`);
    }
    console.log("✓ ExtractGroceriesRequestSchema validates multimodal payload correctly");
    // Test 2: Verify offline/demo fallback handles voice input with Hinglish & numbers
    console.log("\n2. Testing extractGroceriesFallback with Hinglish & numbers...");
    const hinglishInput = "6 anday aur 1 packet bread add karo";
    const extracted = (0, ai_fallback_1.extractGroceriesFallback)(hinglishInput);
    if (!extracted || extracted.length === 0) {
        throw new Error(`Failed to extract items from Hinglish input: ${hinglishInput}`);
    }
    const eggItem = extracted.find((i) => i.name.toLowerCase().includes("egg") || i.name.toLowerCase().includes("anday"));
    if (!eggItem || eggItem.quantity !== 6) {
        throw new Error(`Expected 6 eggs, got: ${JSON.stringify(eggItem)}`);
    }
    console.log(`✓ Successfully extracted Hinglish item: ${eggItem.name} (${eggItem.quantity} ${eggItem.unit})`);
    // Test 3: Verify fallback handles receipt-like text strings
    console.log("\n3. Testing receipt text extraction fallback...");
    const receiptText = "1 Amul Butter 500g, 2 Fresh Milk 1L, 4 Bananas";
    const receiptItems = (0, ai_fallback_1.extractGroceriesFallback)(receiptText);
    if (!receiptItems || receiptItems.length < 2) {
        throw new Error(`Expected at least 2 receipt items, got ${receiptItems?.length}`);
    }
    console.log(`✓ Successfully extracted ${receiptItems.length} items from receipt text`);
    // Test 4: ExtractedGroceryItem schema validation with Cooked Leftovers
    console.log("\n4. Testing ExtractedGroceryItemSchema with Cooked Leftovers category...");
    const leftoverItem = {
        name: "Dal Makhani Leftover",
        quantity: 1,
        unit: "bowl",
        category: "Cooked Leftovers",
        storage: "Refrigerator",
        expiryDate: "2026-11-30",
        isEstimatedExpiry: true,
        expiryNote: "Cooked leftover: best consumed within 24-48 hours",
    };
    const parsedLeftover = schemas_1.ExtractedGroceryItemSchema.safeParse(leftoverItem);
    if (!parsedLeftover.success) {
        throw new Error(`Leftover validation failed: ${JSON.stringify(parsedLeftover.error.issues)}`);
    }
    console.log("✓ Cooked Leftovers successfully parsed and validated");
    console.log("\n All Phase 5 Smart Kitchen Input tests passed successfully!");
}
runTests().catch((err) => {
    console.error("Test failed:", err);
    process.exit(1);
});
