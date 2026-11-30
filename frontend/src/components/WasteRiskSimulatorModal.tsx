"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  X,
  Sparkles,
  ArrowRight,
  Clock,
  ChefHat,
  Snowflake,
  Flame,
  CheckCircle2,
  Info,
} from "lucide-react";
import type { InventoryItem, Recipe, WasteRiskScenario } from "@/lib/schemas";
import {
  calculateRescuePriority,
  calculateWasteRiskScenarios,
} from "@/lib/rescue-engine";
import { useKitchen } from "@/context/KitchenContext";

interface WasteRiskSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItemId?: string | null;
}

export function WasteRiskSimulatorModal({
  isOpen,
  onClose,
  selectedItemId,
}: WasteRiskSimulatorModalProps) {
  const { inventory, recipes, activeRescuePlan } = useKitchen();
  const [activeItemOverrideId, setActiveItemOverrideId] = useState<string | null>(null);
  const [hypotheticalAction, setHypotheticalAction] = useState<
    "none" | "use_today" | "plan_tomorrow" | "freeze"
  >("none");

  const scenarios = calculateWasteRiskScenarios(inventory, activeRescuePlan, recipes);

  const currentItemId = activeItemOverrideId || selectedItemId || scenarios[0]?.itemId;
  const currentScenario = scenarios.find((s) => s.itemId === currentItemId) || scenarios[0];
  const currentItem = inventory.find((i) => i.id === currentScenario?.itemId);

  if (!isOpen || !currentScenario || !currentItem) return null;

  // Calculate hypothetical priority change based on simulation
  const basePriority = calculateRescuePriority(currentItem, activeRescuePlan);

  const simulatedScore = (() => {
    switch (hypotheticalAction) {
      case "use_today":
        return 0; // consumed
      case "plan_tomorrow":
        return Math.max(10, basePriority.score - 25); // planned mitigation
      case "freeze":
        return Math.max(15, Math.round(basePriority.score * 0.35)); // storage shelf stability
      default:
        return basePriority.score;
    }
  })();

  const simulatedStatus = (() => {
    switch (hypotheticalAction) {
      case "use_today":
        return "100% Value Rescued (Consumed Today)";
      case "plan_tomorrow":
        return "Scheduled in Tomorrow's Plan (Urgency Mitigated)";
      case "freeze":
        return "Shelf-Life Extended by 30+ Days in Freezer";
      default:
        return "Unchanged — Remains on current countdown";
    }
  })();

  const matchingRecipe = recipes.find(
    (r) => r.id === currentScenario.suggestedRecipeId
  ) || recipes[0];

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1B1B1B]/40 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/80 bg-gradient-to-b from-[#FAF6F0]/95 via-[#F4EEE6]/95 to-[#EDE6DC]/95 backdrop-blur-2xl p-6 shadow-2xl z-10"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/60">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E41D2D]/10 text-[#E41D2D] border border-[#E41D2D]/20">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1B1B1B]">
                  Waste Risk Simulator
                </h3>
                <p className="text-xs text-[#777777]">
                  Transparent planning heuristics · Test hypothetical actions
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[#777777] hover:bg-white/70 hover:text-[#1B1B1B] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Item Selector Pills if multiple urgent items exist */}
          {scenarios.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-none">
              <span className="text-[11px] font-bold text-[#777777] uppercase tracking-wider shrink-0">
                Select Item:
              </span>
              {scenarios.map((sc) => {
                const isSelected = sc.itemId === currentScenario.itemId;
                return (
                  <button
                    key={sc.itemId}
                    type="button"
                    onClick={() => {
                      setActiveItemOverrideId(sc.itemId);
                      setHypotheticalAction("none");
                    }}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#1B1B1B] text-white shadow-sm"
                        : "bg-white/70 text-[#1B1B1B] hover:bg-white border border-white/80"
                    }`}
                  >
                    {sc.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary "If You Wait" Panel */}
          <div className="my-4 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#1B1B1B]">
                  {currentItem.name}
                </span>
                <span className="text-xs text-[#777777]">
                  ({currentItem.quantity} {currentItem.unit} · {currentItem.storage})
                </span>
              </div>
              <span className="rounded-full bg-[#E41D2D]/10 px-2.5 py-0.5 text-xs font-bold text-[#C81929]">
                Est. value ₹{currentScenario.estimatedValueINR} (Rs. {currentScenario.estimatedValueINR})
              </span>
            </div>

            {/* Single Explanatory "If you wait" line as specified in scope */}
            <div className="flex items-start gap-2.5 rounded-xl bg-[#FAF6F0] border border-[#ECEAE7] p-3 text-xs text-[#1B1B1B] leading-relaxed">
              <Info className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1B1B1B]">If you wait:</p>
                <p className="text-[#1B1B1B]/80 mt-0.5">
                  {currentScenario.heuristicNote}
                </p>
              </div>
            </div>
          </div>

          {/* Hypothetical Action Buttons */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#777777] uppercase tracking-wider">
              Explore Hypothetical Action:
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setHypotheticalAction("use_today")}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl p-3 text-center border transition-all cursor-pointer ${
                  hypotheticalAction === "use_today"
                    ? "bg-[#397A52] text-white border-[#397A52] shadow-sm"
                    : "bg-white/70 text-[#1B1B1B] border-white/80 hover:bg-white"
                }`}
              >
                <Flame className="h-4 w-4" />
                <span className="text-xs font-bold">Use Today</span>
              </button>

              <button
                type="button"
                onClick={() => setHypotheticalAction("plan_tomorrow")}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl p-3 text-center border transition-all cursor-pointer ${
                  hypotheticalAction === "plan_tomorrow"
                    ? "bg-[#D97706] text-white border-[#D97706] shadow-sm"
                    : "bg-white/70 text-[#1B1B1B] border-white/80 hover:bg-white"
                }`}
              >
                <Clock className="h-4 w-4" />
                <span className="text-xs font-bold">Plan Tomorrow</span>
              </button>

              <button
                type="button"
                onClick={() => setHypotheticalAction("freeze")}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl p-3 text-center border transition-all cursor-pointer ${
                  hypotheticalAction === "freeze"
                    ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                    : "bg-white/70 text-[#1B1B1B] border-white/80 hover:bg-white"
                }`}
              >
                <Snowflake className="h-4 w-4" />
                <span className="text-xs font-bold">Freeze / Chill</span>
              </button>
            </div>
          </div>

          {/* Simulation Outcome Card */}
          <div className="mt-4 rounded-2xl border border-white/80 bg-white/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#777777] uppercase tracking-wider">
                Simulated Urgency Score:
              </span>
              <span className="text-[#1B1B1B]">
                {basePriority.score} →{" "}
                <strong
                  className={
                    simulatedScore < basePriority.score
                      ? "text-[#397A52] font-black"
                      : "text-[#1B1B1B]"
                  }
                >
                  {simulatedScore} pts
                </strong>
              </span>
            </div>

            <p className="text-xs text-[#1B1B1B]/80 font-medium">
              Outcome: <strong className="text-[#1B1B1B]">{simulatedStatus}</strong>
            </p>

            {matchingRecipe && (
              <div className="pt-2 border-t border-[#ECEAE7] flex items-center justify-between">
                <span className="text-[11px] text-[#777777]">
                  Suggested recipe: <strong>{matchingRecipe.title}</strong>
                </span>
                <span className="text-[11px] font-bold text-[#E41D2D] flex items-center gap-1">
                  <ChefHat className="h-3 w-3" />
                  {matchingRecipe.cookingTimeMinutes}m prep
                </span>
              </div>
            )}
          </div>

          {/* Footer note: explicitly stating simulation does not alter real data */}
          <div className="mt-4 flex items-center justify-between text-[11px] text-[#777777] pt-2">
            <span>* Hypothetical simulation — does not alter actual inventory.</span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-white hover:bg-[#333333] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}
