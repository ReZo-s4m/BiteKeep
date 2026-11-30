import fs from "fs";

let content = fs.readFileSync("src/app/page.tsx", "utf-8");

content = content.replace(/const TICKER_ITEMS = \[[\s\S]*?\];/, `const TICKER_ITEMS = [
  "🍓 Berry / Rose Gelato & Fresh Berries",
  "🥑 Pistachio / Cream & Farm Crisp Greens",
  "🥭 Mango / Passion & Ripe Fruit Radar",
  "🍫 Dark Choc / Hazelnut & Pantry Essentials",
  "🫐 Blueberry / Lavender & Zero Waste Cooking",
  "🎙️ Voice Entry: 'I bought 1L milk, 4 tomatoes, 6 eggs'",
  "✨ AI Kitchen Pairing Active",
];`);

// Clean all mojibake comment dividers
content = content.replace(/â[^\n]+/g, "");

fs.writeFileSync("src/app/page.tsx", content, "utf-8");
console.log("Cleaned mojibake in src/app/page.tsx successfully");
