/**
 * FreshTrack WhatsApp Kirana Restock & Zero-Waste Streak Engine
 * 
 * Pitch: "FreshTrack stops you from running out, and stops you from buying what you already have."
 * 
 * Universal link protocol:
 * https://wa.me/<number>?text=<encoded_text>
 * 
 * Rules:
 * 1. wa.me needs digits only with country code (e.g. 919876543210), no +, spaces, dashes, or parentheses.
 * 2. If phone number is empty, wa.me/?text=... lets the user pick any WhatsApp contact or group directly.
 * 3. Never invent unverified external percentages or fake household rankings.
 * 4. "You already have this" safeguard cross-checks the order against active pantry/fridge stock.
 */

import type { InventoryItem, ShoppingItem, RescuePlan } from "./schemas";
import { daysUntilExpiry } from "./kitchen-utils";
import { translateItemName, translateUnit } from "./i18n";

export type MessageFormatType = "store_hinglish" | "store_english" | "family_hinglish" | "store_telugu";

/**
 * Sanitizes phone numbers for WhatsApp wa.me links.
 * Strips all non-digit characters. Handles Indian 10-digit numbers by prepending 91.
 */
export function sanitizeWhatsAppNumber(phone: string): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";

  // If 10 digits (standard Indian mobile without country code), prepend 91
  if (digits.length === 10) {
    return `91${digits}`;
  }
  // If 11 digits starting with 0, replace leading 0 with 91
  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }

  return digits;
}

/**
 * Generates an open wa.me URL for WhatsApp Desktop or Mobile.
 */
export function generateWhatsAppUrl(phone: string, message: string): string {
  const sanitized = sanitizeWhatsAppNumber(phone);
  const encodedText = encodeURIComponent(message.trim());
  if (!sanitized) {
    return `https://wa.me/?text=${encodedText}`;
  }
  return `https://wa.me/${sanitized}?text=${encodedText}`;
}

export interface DuplicatePantryWarning {
  shoppingItem: ShoppingItem;
  inventoryItem: InventoryItem;
  daysRemaining: number | null;
  message: string;
}

/**
 * Cross-checks shopping list items against items already in the kitchen.
 * If the user has Paneer in the fridge expiring in 3 days, alerts them before placing the order!
 */
export function checkDuplicatePantryItems(
  shoppingItems: ShoppingItem[],
  inventory: InventoryItem[],
  activeRescuePlan?: RescuePlan | null
): DuplicatePantryWarning[] {
  const warnings: DuplicatePantryWarning[] = [];

  for (const shopItem of shoppingItems) {
    if (shopItem.purchased) continue;
    const cleanShopName = shopItem.name.trim().toLowerCase();

    // Find best match in kitchen inventory
    const match = inventory.find((inv) => {
      const cleanInvName = inv.name.trim().toLowerCase();
      return (
        cleanInvName === cleanShopName ||
        cleanInvName.includes(cleanShopName) ||
        cleanShopName.includes(cleanInvName)
      );
    });

    if (match) {
      const remaining = daysUntilExpiry(match.expiryDate);
      // If the item exists and is NOT already expired (remaining >= 0 or null), warn user
      if (remaining === null || remaining >= 0) {
        let durationText = "unspecified shelf life";
        if (remaining === 0) durationText = "expires today";
        else if (remaining === 1) durationText = "expires tomorrow";
        else if (remaining !== null) durationText = `expires in ${remaining} days`;

        // Check if covered by active rescue plan
        const coveredInPlan = activeRescuePlan?.meals.some((m) =>
          m.rescuedIngredients.some((ing) => ing.inventoryItemId === match.id)
        );

        const planNote = coveredInPlan ? " (already scheduled in Rescue Plan)" : "";

        warnings.push({
          shoppingItem: shopItem,
          inventoryItem: match,
          daysRemaining: remaining,
          message: `${match.name} is already in your ${match.storage.toLowerCase()} (${match.quantity} ${match.unit}, ${durationText})${planNote}.`,
        });
      }
    }
  }

  return warnings;
}

/**
 * Formats Indian localized units (e.g. 1 packet, 1 dozen, 500g, 1L).
 */
function formatLocalUnit(quantity: number, unit: string): string {
  const u = unit.toLowerCase().trim();
  if (u === "pcs" || u === "piece" || u === "pieces") {
    if (quantity === 12) return "1 dozen";
    if (quantity === 6) return "half dozen (6 pcs)";
    return `${quantity} pcs`;
  }
  if (u === "litres" || u === "litre" || u === "l") {
    return `${quantity}L`;
  }
  if (u === "grams" || u === "g") {
    return `${quantity}g`;
  }
  if (u === "kg" || u === "kilograms" || u === "kilo") {
    return `${quantity} kg`;
  }
  return `${quantity} ${unit}`;
}

/**
 * Indian Kirana name mapping for common staples in Hinglish mode.
 */
const HINGLISH_NAME_MAP: Record<string, string> = {
  milk: "Doodh (Milk)",
  eggs: "Anday (Eggs)",
  egg: "Anday (Eggs)",
  paneer: "Paneer",
  tomato: "Tamatar (Tomatoes)",
  tomatoes: "Tamatar (Tomatoes)",
  potato: "Aaloo (Potatoes)",
  potatoes: "Aaloo (Potatoes)",
  onion: "Pyaaz (Onions)",
  onions: "Pyaaz (Onions)",
  spinach: "Palak (Spinach)",
  bread: "Bread",
  curd: "Dahi (Curd)",
  yogurt: "Dahi (Curd)",
  coriander: "Dhaniya (Coriander)",
  "green chillies": "Hari Mirch",
  rice: "Chawal (Rice)",
  flour: "Atta (Wheat Flour)",
  atta: "Atta",
  butter: "Makkhan (Butter)",
  ghee: "Desi Ghee",
  oil: "Cooking Oil",
  sugar: "Cheeni (Sugar)",
  salt: "Namak (Salt)",
  tea: "Chai Patti (Tea)",
};

function getHinglishItemName(rawName: string): string {
  const lower = rawName.trim().toLowerCase();
  return HINGLISH_NAME_MAP[lower] ?? rawName.trim();
}

/**
 * Generates formatted order text for WhatsApp based on selected tone.
 */
export function generateWhatsAppOrderMessage(
  items: ShoppingItem[],
  format: MessageFormatType = "store_hinglish",
  address?: string,
  householdName: string = "Home"
): string {
  const activeItems = items.filter((i) => !i.purchased);
  if (activeItems.length === 0) {
    return "FreshTrack Shopping List is currently empty.";
  }

  const deliveryAddress = address?.trim() || `${householdName} Address`;

  if (format === "store_telugu") {
    const listLines = activeItems.map((item, idx) => {
      const itemName = translateItemName(item.name, "Telugu");
      const unitStr = `${item.quantity} ${translateUnit(item.unit, "Telugu")}`;
      return `${idx + 1}. ${itemName} — ${unitStr}`;
    });

    return [
      "నమస్కారం అండి! 🙏",
      "దయచేసి క్రింది సరుకులను మా చిరునామాకు డెలివరీ చేయండి:",
      "",
      ...listLines,
      "",
      `📍 డెలివరీ చిరునామా: ${deliveryAddress}`,
      "చెల్లింపు: UPI / క్యాష్ ఆన్ డెలివరీ",
      "",
      "— BiteKeep స్మార్ట్ కిచెన్ ద్వారా పంపబడింది 🌿",
    ].join("\n");
  }

  if (format === "store_hinglish") {
    const listLines = activeItems.map((item, idx) => {
      const itemName = getHinglishItemName(item.name);
      const unitStr = formatLocalUnit(item.quantity, item.unit);
      return `${idx + 1}. ${itemName} — ${unitStr}`;
    });

    return [
      "Namaste Bhaiya! 🙏",
      "Kripya niche diye gaye grocery items ghar par bhej dijiye:",
      "",
      ...listLines,
      "",
      `📍 Delivery Address: ${deliveryAddress}`,
      "Payment: UPI on delivery",
      "",
      "— Sent via FreshTrack Smart Kitchen 🌿",
    ].join("\n");
  }

  if (format === "family_hinglish") {
    const listLines = activeItems.map((item) => {
      const itemName = getHinglishItemName(item.name);
      const unitStr = formatLocalUnit(item.quantity, item.unit);
      return `• ${itemName} (${unitStr})`;
    });

    return [
      "Hi! Ghar aate waqt yeh saman lete aana please: 🛍️",
      "",
      ...listLines,
      "",
      "FreshTrack pantry check: yeh items kitchen me khatam ya low the.",
      "Thank you! ❤️",
    ].join("\n");
  }

  // format === "store_english"
  const listLines = activeItems.map((item, idx) => {
    const unitStr = formatLocalUnit(item.quantity, item.unit);
    return `${idx + 1}. ${item.name} (${unitStr})`;
  });

  return [
    "Hello! Please deliver the following grocery items to our address:",
    "",
    ...listLines,
    "",
    `📍 Address: ${deliveryAddress}`,
    "Payment Mode: UPI / Cash on Delivery",
    "",
    "Thank you!",
    "— FreshTrack Kitchen Restock",
  ].join("\n");
}

/**
 * Generates viral WhatsApp share text celebrating zero-waste streak and live INR saved.
 * Only states verified numbers from the app (never fake global percentiles).
 */
export function generateStreakShareMessage(
  streakDays: number,
  totalSavedINR: number,
  isDemo: boolean = false
): string {
  const formattedINR = totalSavedINR.toLocaleString("en-IN");
  const demoTag = isDemo ? " (Demo Kitchen Tracker)" : "";

  return [
    `🔥 ${streakDays} Days Zero-Waste Streak on FreshTrack!${demoTag}`,
    `💰 ₹${formattedINR} saved on groceries this month by tracking expiry & smart cooking rescue plans.`,
    "",
    "FreshTrack stops you from running out, and stops you from buying what you already have.",
    "🌿 Track your kitchen pantry at https://freshtrack.app",
  ].join("\n");
}

/**
 * Generates an automated WhatsApp Expiry Alert message to notify the kitchen owner or family
 * about items that need to be used immediately.
 */
export function generateWhatsAppExpiryAlertMessage(
  expiringItems: InventoryItem[],
  householdName: string = "Home Kitchen",
  suggestedRecipe?: string
): string {
  if (expiringItems.length === 0) {
    return `FreshTrack Kitchen Alert: All items in ${householdName} are fresh! No items expiring soon.`;
  }

  const lines = expiringItems.map((item, idx) => {
    const days = daysUntilExpiry(item.expiryDate);
    let duration = "expires soon";
    if (days !== null) {
      if (days < 0) duration = "already expired";
      else if (days === 0) duration = "expires TODAY";
      else if (days === 1) duration = "expires TOMORROW";
      else duration = `expires in ${days} days`;
    }
    return `${idx + 1}. ${item.name} (${item.quantity} ${item.unit}) — ⚠️ ${duration} [${item.storage}]`;
  });

  const recipeTip = suggestedRecipe
    ? `\n💡 Suggested Recipe to Rescue Them:\n🍳 ${suggestedRecipe}\n`
    : "";

  return [
    `⚠️ FreshTrack Expiry Alert: ${householdName}`,
    `Please make use of these ${expiringItems.length} item(s) as soon as possible:`,
    "",
    ...lines,
    recipeTip,
    "Track and cook with AI: https://freshtrack.app",
    "— FreshTrack Food Rescue Radar 🌿",
  ].join("\n");
}
