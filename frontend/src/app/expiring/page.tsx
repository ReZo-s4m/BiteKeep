"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChefHat,
  CheckCircle2,
  Trash2,
  Clock,
  Flame,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  Play,
  RotateCcw,
  Check,
  Calendar,
  AlertCircle,
  TrendingDown,
  Bell,
} from "lucide-react";
import { generateWhatsAppExpiryAlertMessage, generateWhatsAppUrl } from "@/lib/whatsapp";
import { useKitchen } from "@/context/KitchenContext";
import {
  daysUntilExpiry,
  getExpiryBucket,
  scoreRecipesByInventory,
  type ExpiryBucket,
} from "@/lib/kitchen-utils";
import {
  calculateRescuePriority,
  scoreInventory,
  estimateItemValueINR,
} from "@/lib/rescue-engine";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import JellyRadio from "@/components/JellyRadio";
import { WasteRiskSimulatorModal } from "@/components/WasteRiskSimulatorModal";
import { RescuePlanReviewModal } from "@/components/RescuePlanReviewModal";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateRecipeTitle,
  translateMealSlot,
  translateExpiryStatus,
  translateUnit,
} from "@/lib/i18n";

const BASE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ExpiringSoonPage() {
  const {
    inventory,
    recipes,
    activeRescuePlan,
    kitchenMemory,
    completeRescueMeal,
    consumeInventoryItem,
    removeInventoryItem,
    settings,
    showToast,
  } = useKitchen();
  const ui = useMemo(() => getUiTranslations(settings.language), [settings.language]);

  const [activeTab, setActiveTab] = useState<"rescue_hub" | "timeline">(
    "rescue_hub"
  );
  const [priorityFilter, setPriorityFilter] = useState<"all" | "urgent" | "planned">("all");
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simulatorItemId, setSimulatorItemId] = useState<string | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  // Scored inventory from deterministic priority engine
  const scoredItems = useMemo(
    () => scoreInventory(inventory, activeRescuePlan, kitchenMemory),
    [inventory, activeRescuePlan, kitchenMemory]
  );

  const filteredScored = useMemo(() => {
    if (priorityFilter === "urgent") {
      return scoredItems.filter((s) => s.score >= 40);
    }
    if (priorityFilter === "planned") {
      return scoredItems.filter((s) => s.explanation.isScheduledInPlan);
    }
    return scoredItems;
  }, [scoredItems, priorityFilter]);

  const urgentCount = scoredItems.filter((s) => s.score >= 50).length;

  const handleOpenSimulator = (itemId?: string) => {
    setSimulatorItemId(itemId || null);
    setSimulatorOpen(true);
  };

  const handleSendWhatsAppExpiryAlert = () => {
    const expiringItems = inventory.filter((i) => {
      const d = daysUntilExpiry(i.expiryDate);
      return d !== null && d <= 3;
    });

    if (expiringItems.length === 0) {
      showToast({
        title: "All Items are Fresh! 🌿",
        description: "No items expiring within the next 3 days.",
        variant: "info",
      });
      return;
    }

    const message = generateWhatsAppExpiryAlertMessage(
      expiringItems,
      settings.householdName,
      recipes[0]?.title
    );
    const url = generateWhatsAppUrl(settings.kiranaPhoneNumber || "", message);
    window.open(url, "_blank", "noopener,noreferrer");
    showToast({
      title: "Opening WhatsApp Alert 📲",
      description: `Sending alert for ${expiringItems.length} expiring items`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* ── Top Header & Hero Actions ────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: BASE_EASE }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E41D2D]">
            <span className="flex h-2 w-2 rounded-full bg-[#E41D2D] animate-ping" />
            <span>Kitchen Rescue Engine</span>
          </div>
          <h1 className="heading-4 sm:heading-3 text-[#1B1B1B]">
            Rescue Hub & Freshness Radar
          </h1>
          <p className="body-5 text-[#777777] max-w-xl">
            Deterministic prioritization and multi-day planning to eliminate food waste before it happens.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSendWhatsAppExpiryAlert}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 backdrop-blur-md px-3 py-2 text-xs font-bold text-[#1B1B1B] hover:bg-white shadow-xs transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
            title="Send WhatsApp Expiry Alert to household owner or family"
          >
            <Bell className="h-3.5 w-3.5 text-[#E41D2D]" />
            Alert Owner
          </button>
          <button
            type="button"
            onClick={() => handleOpenSimulator()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 backdrop-blur-md px-3 py-2 text-xs font-bold text-[#1B1B1B] hover:bg-white shadow-xs transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" />
            Risk Simulator
          </button>
          <button
            type="button"
            onClick={() => setReviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E41D2D] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C81929] shadow-sm transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" />
            3-Day Plan
          </button>
        </div>
      </motion.div>

      {/* ── Active Rescue Plan Hub Card ──────────────────────────────────── */}
      {activeRescuePlan && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: BASE_EASE }}
          className="rounded-3xl border border-white/90 bg-gradient-to-br from-white/95 via-[#FAF6F0]/90 to-[#F4EEE6]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_12px_40px_rgba(27,27,27,0.06)] space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#397A52]/10 px-3 py-1 text-xs font-bold text-[#397A52]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Active Multi-Day Rescue Plan
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B1B1B]">
                {activeRescuePlan.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#777777]">
                {activeRescuePlan.meals.length} scheduled meals saving an estimated{" "}
                <strong className="text-[#397A52] font-black">
                  ₹{activeRescuePlan.estimatedSavingsINR} (Rs. {activeRescuePlan.estimatedSavingsINR})
                </strong>{" "}
                in groceries.
              </p>
            </div>

            {/* Plan Progress Ring & Stats */}
            <div className="flex items-center gap-4 bg-white/70 border border-white/80 rounded-2xl px-4 py-2.5 shadow-xs">
              <div className="relative h-12 w-12 flex items-center justify-center">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#1B1B1B]/10"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#397A52]"
                    strokeDasharray={`${activeRescuePlan.progress}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-[11px] font-black text-[#1B1B1B]">
                  {activeRescuePlan.progress}%
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#777777] uppercase tracking-wider">
                  Rescue Status
                </p>
                <p className="text-xs font-extrabold text-[#1B1B1B]">
                  {activeRescuePlan.meals.filter((m) => m.status === "completed").length} of{" "}
                  {activeRescuePlan.meals.length} Meals Cooked
                </p>
              </div>
            </div>
          </div>

          {/* Meals Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeRescuePlan.meals.map((meal, idx) => {
              const matchedRecipe = recipes.find((r) => r.id === meal.recipeId);
              const isCompleted = meal.status === "completed";

              return (
                <div
                  key={meal.id}
                  className={`rounded-2xl border p-4.5 flex flex-col justify-between gap-4 transition-all ${
                    isCompleted
                      ? "bg-[#397A52]/5 border-[#397A52]/30"
                      : "bg-white/80 border-white/90 shadow-sm hover:shadow-md"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                        Day {meal.dayIndex + 1} · {translateMealSlot(meal.mealSlot, settings.language)}
                      </span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#397A52]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#397A52]">
                          <Check className="h-3 w-3" />
                          Cooked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#D97706]">
                          Scheduled
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {matchedRecipe?.image && (
                        <div className="h-14 w-14 rounded-xl overflow-hidden bg-[#ECEAE7] shrink-0">
                          <img
                            src={matchedRecipe.image}
                            alt={meal.recipeTitle}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-[#1B1B1B] truncate">
                          {meal.recipeTitle}
                        </h4>
                        <p className="text-[11px] text-[#777777] flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {meal.cookingTimeMinutes}m prep
                        </p>
                      </div>
                    </div>

                    {/* Rescued Targets */}
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                        Rescues:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {meal.rescuedIngredients.map((ing) => (
                          <span
                            key={ing.inventoryItemId}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isCompleted
                                ? "bg-[#397A52]/15 text-[#397A52]"
                                : "bg-white text-[#1B1B1B] border border-[#ECEAE7]"
                            }`}
                          >
                            {ing.plannedQuantity} {ing.unit} {ing.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="pt-2 border-t border-[#ECEAE7]/80">
                    {isCompleted ? (
                      <p className="text-[11px] text-[#397A52] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Ingredients deducted & rescued
                      </p>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/cook/${meal.recipeId || "caramelized-banana-pancakes"}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E41D2D] hover:bg-[#C81929] px-3 py-2 text-xs font-bold text-white shadow-xs transition-all active:scale-[0.98]"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Cook Mode
                        </Link>
                        <button
                          type="button"
                          onClick={() => completeRescueMeal(meal.id)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-white hover:bg-[#F4EEE6] border border-white/90 px-2.5 py-2 text-xs font-bold text-[#1B1B1B] transition-colors cursor-pointer"
                          title="Mark cooked and deduct ingredients with 10s undo"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Done
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* ── View Mode Switcher: Rescue Priority Hub vs Chronological Radar ─ */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/60">
        <div className="flex items-center gap-2 bg-white/70 border border-white/80 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab("rescue_hub")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "rescue_hub"
                ? "bg-[#1B1B1B] text-white shadow-sm"
                : "text-[#777777] hover:text-[#1B1B1B]"
            }`}
          >
            Priority Rescue Matrix ({scoredItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("timeline")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "timeline"
                ? "bg-[#1B1B1B] text-white shadow-sm"
                : "text-[#777777] hover:text-[#1B1B1B]"
            }`}
          >
            Chronological Timeline
          </button>
        </div>

        {activeTab === "rescue_hub" && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-[#777777] mr-1">Filter:</span>
            {(["all", "urgent", "planned"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setPriorityFilter(filter)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-all cursor-pointer ${
                  priorityFilter === filter
                    ? "bg-[#E41D2D] text-white shadow-xs"
                    : "bg-white/70 text-[#1B1B1B] hover:bg-white border border-white/80"
                }`}
              >
                {filter === "all" ? "All Items" : filter}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── TAB 1: Deterministic Priority Rescue Matrix ──────────────────── */}
      {activeTab === "rescue_hub" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredScored.map(({ item, score, explanation }) => {
              const days = daysUntilExpiry(item.expiryDate);
              const estValue = estimateItemValueINR(item);

              const urgencyTheme =
                explanation.urgencyLevel === "CRITICAL"
                  ? {
                      border: "border-l-4 border-l-[#E41D2D] hover:border-[#E41D2D]/40",
                      ringColor: "#E41D2D",
                      glow: "from-[#E41D2D]/12 via-transparent to-transparent",
                    }
                  : explanation.urgencyLevel === "HIGH"
                  ? {
                      border: "border-l-4 border-l-[#D97706] hover:border-[#D97706]/40",
                      ringColor: "#D97706",
                      glow: "from-[#D97706]/12 via-transparent to-transparent",
                    }
                  : explanation.urgencyLevel === "ATTENTION"
                  ? {
                      border: "border-l-4 border-l-[#E7A33E] hover:border-[#E7A33E]/40",
                      ringColor: "#E7A33E",
                      glow: "from-[#E7A33E]/10 via-transparent to-transparent",
                    }
                  : {
                      border: "border-l-4 border-l-[#397A52] hover:border-[#397A52]/40",
                      ringColor: "#397A52",
                      glow: "from-[#397A52]/10 via-transparent to-transparent",
                    };

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ y: -4, scale: 1.015 }}
                  transition={{ duration: 0.35, ease: BASE_EASE }}
                  className={`relative overflow-hidden rounded-3xl ft-glass-card p-5 flex flex-col justify-between gap-4 border border-white/90 shadow-sm transition-all ${urgencyTheme.border}`}
                >
                  {/* Subtle Urgency Aura */}
                  <div
                    className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${urgencyTheme.glow} rounded-full pointer-events-none -mr-8 -mt-8 blur-xl`}
                  />

                  <div className="space-y-3 relative z-10">
                    {/* Top Header: Image, Title & Circular Radar Meter */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image && (
                          <div className="relative h-13 w-13 rounded-2xl overflow-hidden bg-[#ECEAE7] shrink-0 border border-white/90 shadow-xs">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute top-1 left-1">
                              <span
                                className="flex h-2 w-2 rounded-full animate-pulse"
                                style={{ backgroundColor: urgencyTheme.ringColor }}
                              />
                            </div>
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-base font-extrabold text-[#1B1B1B] truncate">
                              {item.name}
                            </h3>
                            {explanation.isScheduledInPlan && (
                              <span className="rounded-full bg-[#397A52]/15 px-2 py-0.5 text-[10px] font-bold text-[#397A52] inline-flex items-center gap-0.5">
                                <CheckCircle2 className="h-2.5 w-2.5" />
                                In Plan
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#777777] font-medium mt-0.5">
                            {item.quantity} {item.unit} · {item.storage}
                          </p>
                        </div>
                      </div>

                      {/* Circular Radar Priority Meter */}
                      <div className="flex flex-col items-center shrink-0">
                        <div className="relative flex items-center justify-center w-11 h-11">
                          <svg className="w-11 h-11 transform -rotate-90">
                            <circle
                              cx="22"
                              cy="22"
                              r="18"
                              stroke="currentColor"
                              strokeWidth="3"
                              className="text-black/10"
                              fill="transparent"
                            />
                            <motion.circle
                              cx="22"
                              cy="22"
                              r="18"
                              stroke={urgencyTheme.ringColor}
                              strokeWidth="3.5"
                              strokeDasharray={113}
                              initial={{ strokeDashoffset: 113 }}
                              animate={{ strokeDashoffset: 113 - (113 * score) / 100 }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                              strokeLinecap="round"
                              fill="transparent"
                            />
                          </svg>
                          <span className="absolute text-[11px] font-black text-[#1B1B1B]">
                            {score}
                          </span>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#777777] mt-0.5">
                          Priority
                        </span>
                      </div>
                    </div>

                    {/* Freshness Badge & At-Risk INR Pill */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <FreshnessBadge
                        expiryDate={item.expiryDate}
                        isEstimated={item.isEstimatedExpiry}
                        compact
                      />
                      <span className="font-mono text-xs font-bold text-[#D97706] bg-[#FFF8EB] border border-[#FDE68A] px-2.5 py-0.5 rounded-full shadow-2xs">
                        ₹{estValue} at risk
                      </span>
                    </div>

                    {/* Transparent Heuristic Reason Box */}
                    <div className="rounded-2xl bg-white/70 backdrop-blur-sm p-3 border border-white/80 space-y-1 shadow-2xs">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B1B1B]">
                        <Flame className="w-3.5 h-3.5 text-[#E41D2D] shrink-0" />
                        <span className="truncate">{explanation.primaryReason}</span>
                      </div>
                      <p className="text-[11px] text-[#777777] leading-relaxed line-clamp-2">
                        {explanation.contributingFactors.slice(0, 2).join(" · ")}
                      </p>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-[#ECEAE7]/80 relative z-10">
                    <button
                      type="button"
                      onClick={() => handleOpenSimulator(item.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-white hover:bg-[#F4EEE6] border border-white/90 px-3 py-2 text-xs font-bold text-[#1B1B1B] transition-colors shadow-2xs cursor-pointer"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" />
                      Simulate Risk
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        consumeInventoryItem(item.id, item.quantity);
                        showToast({
                          title: `Marked ${item.name} as rescued`,
                          variant: "success",
                        });
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#397A52] hover:bg-[#2E6443] px-3.5 py-2 text-xs font-bold text-white transition-colors shadow-2xs cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Rescue
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 2: Chronological Timeline ────────────────────────────────── */}
      {activeTab === "timeline" && (
        <div className="space-y-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
            Chronological Freshness Radar (Next 7 Days)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {inventory.map((item) => {
              const days = daysUntilExpiry(item.expiryDate);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl ft-glass-card p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-11 w-11 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#1B1B1B]">{translateItemName(item.name, settings.language)}</p>
                      <p className="text-xs text-[#777777]">
                        {item.quantity} {item.unit} · {item.storage}
                      </p>
                    </div>
                  </div>
                  <FreshnessBadge
                    expiryDate={item.expiryDate}
                    isEstimated={item.isEstimatedExpiry}
                    compact
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Modals ──────────────────────────────────────────────────────── */}
      <WasteRiskSimulatorModal
        isOpen={simulatorOpen}
        onClose={() => setSimulatorOpen(false)}
        selectedItemId={simulatorItemId}
      />

      <RescuePlanReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        targetDays={3}
      />
    </div>
  );
}
