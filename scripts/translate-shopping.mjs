import fs from "fs";

let content = fs.readFileSync("src/app/shopping/page.tsx", "utf-8");

// 1. Add translation imports
content = content.replace(
  `import { ZeroWasteStreakCard } from "@/components/ZeroWasteStreakCard";`,
  `import { ZeroWasteStreakCard } from "@/components/ZeroWasteStreakCard";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateUnit,
} from "@/lib/i18n";`
);

// 2. Access settings from useKitchen
content = content.replace(
  `    showToast,\n  } = useKitchen();`,
  `    showToast,\n    settings,\n  } = useKitchen();\n  const ui = useMemo(() => getUiTranslations(settings.language), [settings.language]);`
);

// 3. Translate item name in shopping list
content = content.replace(
  `                  <p\n                    className={\`text-sm font-semibold truncate \${\n                      item.purchased\n                        ? "line-through text-[#777777]"\n                        : "text-[#1B1B1B]"\n                    }\`}\n                  >\n                    {item.name}\n                  </p>`,
  `                  <p\n                    className={\`text-sm font-semibold truncate \${\n                      item.purchased\n                        ? "line-through text-[#777777]"\n                        : "text-[#1B1B1B]"\n                    }\`}\n                  >\n                    {translateItemName(item.name, settings.language)}\n                  </p>`
);

// 4. Translate item category in shopping list
content = content.replace(
  `                  <p className="text-xs text-[#777777]">\n                    {item.category}`,
  `                  <p className="text-xs text-[#777777]">\n                    {translateCategory(item.category, settings.language)}`
);

// 5. Translate quantity and unit
content = content.replace(
  `                <span className="font-mono text-xs font-semibold text-[#777777]">\n                  {item.quantity} {item.unit}\n                </span>`,
  `                <span className="font-mono text-xs font-semibold text-[#777777]">\n                  {item.quantity} {translateUnit(item.unit, settings.language)}\n                </span>`
);

// 6. Translate page title, subtitle and restock shortcut
content = content.replace(
  `<h1 className="text-3xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">\n            Shopping List\n          </h1>\n          <p className="text-sm text-[#777777] mt-0.5">\n            Auto-format grocery restocks for WhatsApp Kirana ordering with &ldquo;You already have this&rdquo; safeguards.\n          </p>`,
  `<h1 className="text-3xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">\n            {ui.shopping.title}\n          </h1>\n          <p className="text-sm text-[#777777] mt-0.5">\n            {ui.shopping.subtitle}\n          </p>`
);

content = content.replace(
  `<span>Restock via Kirana</span>`,
  `<span>{ui.shopping.restockShortcut}</span>`
);

// 7. Translate duplicate alerts banner
content = content.replace(
  `                {duplicateAlerts.length} item{duplicateAlerts.length > 1 ? "s" : ""} on your list already in kitchen pantry`,
  `                {ui.shopping.duplicateAlertTitle(duplicateAlerts.length)}`
);

content = content.replace(
  `FreshTrack checked: e.g. {duplicateAlerts.map((i) => i.name).join(", ")}. Review before ordering to save money.`,
  `{ui.shopping.duplicateAlertDesc} ({duplicateAlerts.map((i) => translateItemName(i.name, settings.language)).join(", ")})`
);

content = content.replace(
  `Review Restock`,
  `{ui.shopping.reviewRestock}`
);

fs.writeFileSync("src/app/shopping/page.tsx", content, "utf-8");
console.log("Translated src/app/shopping/page.tsx successfully");
