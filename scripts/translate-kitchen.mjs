import fs from "fs";

let content = fs.readFileSync("src/app/kitchen/page.tsx", "utf-8");

// 1. Add translation imports
content = content.replace(
  `import { getUiTranslations } from "@/lib/i18n";`,
  `import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateStorage,
  translateUnit,
  translateExpiryStatus,
} from "@/lib/i18n";`
);

// 2. Update FreshnessLifeGauge to accept lang
content = content.replace(
  `function FreshnessLifeGauge({ expiryDate }: { expiryDate: string | null }) {`,
  `function FreshnessLifeGauge({ expiryDate, lang }: { expiryDate: string | null; lang?: string }) {`
);

// 3. Update ItemCard props to accept lang
content = content.replace(
  `function ItemCard({\n  item,\n  onEdit,\n  onConsume,\n}: {\n  item: InventoryItem;\n  onEdit: () => void;\n  onConsume: () => void;\n}) {`,
  `function ItemCard({\n  item,\n  onEdit,\n  onConsume,\n  lang,\n}: {\n  item: InventoryItem;\n  onEdit: () => void;\n  onConsume: () => void;\n  lang?: string;\n}) {`
);

// 4. In ItemCard, pass lang to FreshnessLifeGauge
content = content.replace(
  `<FreshnessLifeGauge expiryDate={item.expiryDate} />`,
  `<FreshnessLifeGauge expiryDate={item.expiryDate} lang={lang} />`
);

// 5. In ItemCard, translate name, quantity, category and storage
content = content.replace(
  `<h3 className="text-base font-bold text-[#1B1B1B] group-hover:text-[#E41D2D] transition-colors truncate">\n                {item.name}\n              </h3>\n              <span className="font-mono text-xs font-bold text-[#1B1B1B] shrink-0 bg-[#1B1B1B]/[0.05] border border-[#E5E0D8] px-2 py-0.5 rounded-lg">\n                {item.quantity} {item.unit}\n              </span>\n            </div>\n            <p className="text-xs text-[#555555] font-medium mt-0.5">\n              {item.category} · {item.storage}\n            </p>`,
  `<h3 className="text-base font-bold text-[#1B1B1B] group-hover:text-[#E41D2D] transition-colors truncate">\n                {translateItemName(item.name, lang)}\n              </h3>\n              <span className="font-mono text-xs font-bold text-[#1B1B1B] shrink-0 bg-[#1B1B1B]/[0.05] border border-[#E5E0D8] px-2 py-0.5 rounded-lg">\n                {item.quantity} {translateUnit(item.unit, lang)}\n              </span>\n            </div>\n            <p className="text-xs text-[#555555] font-medium mt-0.5">\n              {translateCategory(item.category, lang)} · {translateStorage(item.storage, lang)}\n            </p>`
);

// 6. In ItemCard action buttons, translate "Mark as Used"
content = content.replace(
  `<CheckCircle2 className="w-4 h-4" />\n          Mark as Used`,
  `<CheckCircle2 className="w-4 h-4" />\n          {lang === "Telugu" ? "వాడినట్లు గుర్తించు" : lang === "Hinglish" ? "Use Ho Gaya" : "Mark as Used"}`
);

// 7. Pass lang={settings.language} when calling ItemCard
content = content.replace(
  `<ItemCard\n                  key={item.id}\n                  item={item}\n                  onEdit={() => setActiveSquareEditId(item.id)}\n                  onConsume={() => handleConsume(item)}\n                />`,
  `<ItemCard\n                  key={item.id}\n                  item={item}\n                  onEdit={() => setActiveSquareEditId(item.id)}\n                  onConsume={() => handleConsume(item)}\n                  lang={settings.language}\n                />`
);

// 8. In List View, translate item name, quantity, category, storage, expiry
content = content.replace(
  `<h3 className="font-bold text-sm text-[#1B1B1B] truncate">\n                      {item.name}\n                    </h3>`,
  `<h3 className="font-bold text-sm text-[#1B1B1B] truncate">\n                      {translateItemName(item.name, settings.language)}\n                    </h3>`
);

content = content.replace(
  `<span className="font-mono text-sm font-bold text-[#1B1B1B]">\n                  {item.quantity} {item.unit}\n                </span>`,
  `<span className="font-mono text-sm font-bold text-[#1B1B1B]">\n                  {item.quantity} {translateUnit(item.unit, settings.language)}\n                </span>`
);

content = content.replace(
  `<p className="text-xs text-[#777777] mt-0.5">\n                    {item.category} · {item.storage}\n                  </p>`,
  `<p className="text-xs text-[#777777] mt-0.5">\n                    {translateCategory(item.category, settings.language)} · {translateStorage(item.storage, settings.language)} · {translateExpiryStatus(daysUntilExpiry(item.expiryDate), settings.language)}\n                  </p>`
);

// 9. Update search placeholder & subtitle in Kitchen page
content = content.replace(
  `placeholder="Search by name, category, or storage..."`,
  `placeholder={ui.kitchen.searchPlaceholder}`
);

fs.writeFileSync("src/app/kitchen/page.tsx", content, "utf-8");
console.log("Translated src/app/kitchen/page.tsx successfully");
