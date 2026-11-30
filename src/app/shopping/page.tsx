"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  Check,
  Send,
  Store,
  ShieldCheck,
  AlertTriangle,
  Mic,
  MicOff,
} from "lucide-react";
import { motion } from "framer-motion";
import { useKitchen } from "@/context/KitchenContext";
import type { Category, ExtractedGroceryItem } from "@/lib/schemas";
import { daysUntilExpiry } from "@/lib/kitchen-utils";
import { extractGroceriesFallback } from "@/lib/ai-fallback";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import StylishSelect, { type SelectOption } from "@/components/StylishSelect";
import { WhatsAppRestockModal } from "@/components/WhatsAppRestockModal";
import { SmartKitchenInputModal } from "@/components/SmartKitchenInputModal";
import { ZeroWasteStreakCard } from "@/components/ZeroWasteStreakCard";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateUnit,
} from "@/lib/i18n";
import { checkDuplicatePantryItems } from "@/lib/whatsapp";

const CATEGORIES: Category[] = [
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat",
  "Grains",
  "Pantry",
  "Other",
];

const CATEGORY_OPTIONS: SelectOption[] = CATEGORIES.map((c) => ({
  value: c,
  label: c,
}));

export default function ShoppingListPage() {
  const {
    hydrated,
    shoppingList,
    inventory,
    activeRescuePlan,
    addShoppingItem,
    toggleShoppingPurchased,
    removeShoppingItem,
    convertPurchasedToInventory,
    showToast,
    settings,
  } = useKitchen();
  const ui = useMemo(() => getUiTranslations(settings.language), [settings.language]);

  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [unit, setUnit] = useState("pcs");
  const [category, setCategory] = useState<Category>("Pantry");

  // WhatsApp Restock Modal & Intake Review states
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [isSmartInputModalOpen, setIsSmartInputModalOpen] = useState(false);
  const [intakePrefillItems, setIntakePrefillItems] = useState<
    Array<ExtractedGroceryItem & { sourceMode?: string }>
  >([]);

  const {
    status: voiceStatus,
    transcript: voiceTranscript,
    startListening,
    stopListening,
    resetVoice,
  } = useVoiceRecognition();

  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const lastProcessedTranscriptRef = React.useRef<string>("");

  useEffect(() => {
    const rawText = voiceTranscript.trim();
    if (
      voiceStatus === "idle" &&
      rawText &&
      !isProcessingVoice &&
      lastProcessedTranscriptRef.current !== rawText
    ) {
      lastProcessedTranscriptRef.current = rawText;
      resetVoice();
      setIsProcessingVoice(true);

      (async () => {
        try {
          const res = await fetch("/api/ai/extract", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ transcript: rawText }),
          });
          const data = await res.json();
          const extracted: ExtractedGroceryItem[] =
            Array.isArray(data?.items) && data.items.length > 0
              ? data.items
              : extractGroceriesFallback(rawText);

          if (extracted.length > 0) {
            // Add all extracted items directly to list and clear form to avoid duplicate clicks
            extracted.forEach((p) => {
              addShoppingItem({
                name: p.name.trim(),
                quantity: p.quantity,
                unit: p.unit,
                category: p.category,
              });
            });

            setName("");
            setQty("1");
            setUnit("pcs");
            setCategory("Pantry");

            showToast({
              title: `Added ${extracted.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(", ")} to shopping list`,
              variant: "success",
            });
          } else {
            // No structured items parsed, prefill name for user to review and add
            setName(rawText);
          }
        } catch {
          const fallback = extractGroceriesFallback(rawText);
          if (fallback.length > 0) {
            fallback.forEach((p) =>
              addShoppingItem({
                name: p.name.trim(),
                quantity: p.quantity,
                unit: p.unit,
                category: p.category,
              })
            );
            setName("");
            setQty("1");
            setUnit("pcs");
            setCategory("Pantry");
            showToast({
              title: `Added ${fallback.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(", ")} to shopping list`,
              variant: "success",
            });
          } else {
            setName(rawText);
          }
        } finally {
          setIsProcessingVoice(false);
          setTimeout(() => {
            lastProcessedTranscriptRef.current = "";
          }, 1500);
        }
      })();
    }
  }, [voiceStatus, voiceTranscript, addShoppingItem, showToast, resetVoice]);

  const purchasedCount = shoppingList.filter((s) => s.purchased).length;
  const activeShoppingItems = useMemo(
    () => shoppingList.filter((s) => !s.purchased),
    [shoppingList]
  );

  // Check how many items on the shopping list already exist in the kitchen
  const duplicateAlerts = useMemo(() => {
    return checkDuplicatePantryItems(activeShoppingItems, inventory, activeRescuePlan);
  }, [activeShoppingItems, inventory, activeRescuePlan]);

  // Suggested restocking based on expiring/low items not already on shopping list
  const suggestedRestocks = useMemo(() => {
    return inventory
      .filter((item) => {
        const d = daysUntilExpiry(item.expiryDate);
        const alreadyListed = shoppingList.some(
          (s) => s.name.toLowerCase() === item.name.toLowerCase() && !s.purchased
        );
        return !alreadyListed && ((d !== null && d <= 2) || item.quantity <= 1);
      })
      .slice(0, 4);
  }, [inventory, shoppingList]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addShoppingItem({
      name: name.trim(),
      quantity: Math.max(0.5, parseFloat(qty) || 1),
      unit: unit.trim() || "pcs",
      category,
    });
    setName("");
    setQty("1");
    showToast({ title: `Added ${name.trim()} to shopping list`, variant: "success" });
  };

  const handleDeliveryReceived = (items: ExtractedGroceryItem[]) => {
    setIntakePrefillItems(
      items.map((i) => ({ ...i, sourceMode: "WhatsApp Restock" }))
    );
    setIsSmartInputModalOpen(true);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header & Main Restock Triggers */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
            Restock &amp; Prevent Waste
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
            {ui.shopping.title}
          </h1>
          <p className="text-sm text-[#777777] mt-0.5">
            {ui.shopping.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Voice Add to Shopping List */}
          <button
            type="button"
            onClick={() => {
              if (voiceStatus === "listening") {
                stopListening();
              } else {
                startListening();
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-xs transition-all cursor-pointer ${
              voiceStatus === "listening"
                ? "bg-[#E41D2D] text-white animate-pulse"
                : "border border-[#E41D2D]/30 bg-white/90 text-[#E41D2D] hover:bg-[#E41D2D] hover:text-white"
            }`}
          >
            {voiceStatus === "listening" ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                <span>Stop Listening</span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" />
                <span>Voice Add</span>
              </>
            )}
          </button>

          {/* Sleek Restock Shortcut Pill */}
          <button
            type="button"
            onClick={() => setIsWhatsAppModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/80 hover:bg-white px-3.5 py-1.5 text-xs font-bold text-[#1B1B1B] shadow-xs hover:border-[#1B1B1B]/25 transition-all cursor-pointer"
          >
            <Store className="h-3.5 w-3.5 text-[#397A52]" />
            <span>{ui.shopping.restockShortcut}</span>
            {hydrated && duplicateAlerts.length > 0 && (
              <span
                suppressHydrationWarning
                title={`${duplicateAlerts.length} items already in kitchen`}
                className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E7A33E] text-[10px] font-extrabold text-white"
              >
                {duplicateAlerts.length}
              </span>
            )}
          </button>

          {purchasedCount > 0 && (
            <button
              type="button"
              onClick={convertPurchasedToInventory}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#397A52] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#2E6443] shadow-xs transition-colors cursor-pointer"
            >
              Move {purchasedCount} to Kitchen
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* "You already have this" Pre-Send Banner Warning */}
      {hydrated && duplicateAlerts.length > 0 && (
        <div className="rounded-2xl border border-[#E7A33E]/40 bg-[#FFFDF7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E7A33E]/15 text-[#B87015]">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#1B1B1B]">
                {ui.shopping.duplicateAlertTitle(duplicateAlerts.length)}
              </p>
              <p className="text-[11px] text-[#777777]">
                FreshTrack checked: e.g. {duplicateAlerts.map((d) => d.shoppingItem.name).join(", ")}. Review before ordering to save money.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsWhatsAppModalOpen(true)}
            className="self-end sm:self-auto rounded-xl bg-[#E7A33E]/15 border border-[#E7A33E]/30 px-3 py-1.5 text-xs font-bold text-[#94520B] hover:bg-[#E7A33E]/25 transition-colors"
          >
            {ui.shopping.reviewRestock}
          </button>
        </div>
      )}

      {/* Add Form — Subtle Shady Translucent */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-[#1B1B1B]/[0.04] border border-black/8 p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add item (e.g. Milk, Paneer, Eggs)..."
          className="sm:col-span-4 rounded-xl border border-white/80 bg-white/70 backdrop-blur-md px-3.5 py-2 text-sm focus:border-[#E41D2D] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E41D2D]/30 shadow-xs transition-all"
        />
        <input
          type="number"
          min={0.5}
          step={0.5}
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="sm:col-span-2 rounded-xl border border-white/80 bg-white/70 backdrop-blur-md px-3 py-2 text-sm font-mono focus:border-[#E41D2D] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E41D2D]/30 shadow-xs transition-all"
        />
        <input
          type="text"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          placeholder="unit"
          className="sm:col-span-2 rounded-xl border border-white/80 bg-white/70 backdrop-blur-md px-3 py-2 text-sm focus:border-[#E41D2D] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E41D2D]/30 shadow-xs transition-all"
        />
        <div className="sm:col-span-3">
          <StylishSelect
            value={category}
            onChange={(val) => setCategory(val as Category)}
            options={CATEGORY_OPTIONS}
            ariaLabel="Category selection"
            className="w-full"
          />
        </div>
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="sm:col-span-1 flex items-center justify-center rounded-xl bg-[#E41D2D] py-2 text-white hover:bg-[#C81929] shadow-sm active:scale-[0.98] transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none"
          aria-label="Add to shopping list"
        >
          <Plus className="h-5 w-5" />
        </motion.button>
      </form>

      {/* Shopping Items */}
      <div className="rounded-2xl ft-glass-card divide-y divide-[#ECEAE7] overflow-hidden">
        {shoppingList.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="font-bold text-[#1B1B1B]">Your shopping list is empty</p>
            <p className="text-sm text-[#777777]">
              Add items above or from any recipe&apos;s missing ingredients.
            </p>
          </div>
        ) : (
          shoppingList.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F7F5F2]/50 transition-colors"
            >
              <label className="flex items-center gap-3.5 cursor-pointer flex-1 min-w-0">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.purchased}
                  onClick={() => toggleShoppingPurchased(item.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    item.purchased
                      ? "bg-[#397A52] border-[#397A52] text-white"
                      : "border-[#D5D2CD] bg-white"
                  }`}
                >
                  {item.purchased && <Check className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-semibold truncate ${
                      item.purchased
                        ? "line-through text-[#777777]"
                        : "text-[#1B1B1B]"
                    }`}
                  >
                    {translateItemName(item.name, settings.language)}
                  </p>
                  <p className="text-xs text-[#777777]">
                    {translateCategory(item.category, settings.language)}
                    {item.addedFromRecipe
                      ? ` · From ${item.addedFromRecipe}`
                      : item.isSample
                      ? " · Sample item"
                      : ""}
                  </p>
                </div>
              </label>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-xs font-semibold text-[#777777]">
                  {item.quantity} {translateUnit(item.unit, settings.language)}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeShoppingItem(item.id)}
                  className="p-1.5 rounded-lg text-[#777777] hover:text-[#D66B5D] hover:bg-[#F7F5F2]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Suggested Restocking */}
      {suggestedRestocks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E41D2D]" />
            <h2 className="text-base font-bold text-[#1B1B1B]">
              Suggested Restocking
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suggestedRestocks.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl ft-glass-card px-4 py-3 hover:border-[#E41D2D]/30 transition-all shadow-xs"
              >
                <div>
                  <p className="text-sm font-semibold text-[#1B1B1B]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#777777]">
                    Low or expiring soon ({item.quantity} {item.unit} left)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addShoppingItem({
                      name: item.name,
                      quantity: 1,
                      unit: item.unit,
                      category: item.category,
                    });
                    showToast({
                      title: `Added ${item.name} to shopping list`,
                      variant: "success",
                    });
                  }}
                  className="rounded-lg border border-[#ECEAE7] px-3 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:border-[#E41D2D] hover:text-[#E41D2D]"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Zero-Waste Streak Spotlight */}
      <ZeroWasteStreakCard />

      {/* 1-Click WhatsApp Restock Modal */}
      <WhatsAppRestockModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        onDeliveryReceived={handleDeliveryReceived}
      />

      {/* Intake Review Modal for Arrived Delivery */}
      <SmartKitchenInputModal
        isOpen={isSmartInputModalOpen}
        onClose={() => setIsSmartInputModalOpen(false)}
        defaultMode="manual"
        initialItems={intakePrefillItems}
      />
    </div>
  );
}
