"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  ChefHat,
  Clock,
  ArrowRight,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Check,
  AlertTriangle,
  Flame,
} from "lucide-react";
import type { Recipe, RescuePlan, RescuePlanMeal } from "@/lib/schemas";
import { generateMultiDayRescuePlan } from "@/lib/rescue-engine";
import { useKitchen } from "@/context/KitchenContext";

interface RescuePlanReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetDays?: number;
}

export function RescuePlanReviewModal({
  isOpen,
  onClose,
  targetDays = 3,
}: RescuePlanReviewModalProps) {
  const { inventory, recipes, rescuePlans, activateRescuePlan, showToast } = useKitchen();
  const [draftPlan, setDraftPlan] = useState<RescuePlan | null>(null);
  const [swappingMealId, setSwappingMealId] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);

  // Initialize draft plan on modal open
  useEffect(() => {
    if (isOpen) {
      const generated = generateMultiDayRescuePlan(
        inventory,
        recipes,
        targetDays,
        `${targetDays}-Day Food-Waste Rescue Plan`
      );
      setDraftPlan(generated);
      setSwappingMealId(null);
      setIsActivating(false);
    }
  }, [isOpen, inventory, recipes, targetDays]);

  if (!isOpen || !draftPlan) return null;

  const handleSwapRecipe = (mealId: string, newRecipe: Recipe) => {
    setDraftPlan((prev) => {
      if (!prev) return prev;
      const updatedMeals = prev.meals.map((meal) => {
        if (meal.id !== mealId) return meal;

        // Map rescued ingredients from inventory matching new recipe
        const newRescued = newRecipe.ingredients
          .map((recIng) => {
            const match = inventory.find((inv) =>
              inv.name.toLowerCase().includes(recIng.name.toLowerCase()) ||
              recIng.name.toLowerCase().includes(inv.name.toLowerCase())
            );
            if (!match) return null;
            return {
              inventoryItemId: match.id,
              name: match.name,
              plannedQuantity: Math.min(match.quantity, recIng.quantity),
              unit: recIng.unit,
              priorityScore: 70,
              consumptionStatus: "pending" as const,
            };
          })
          .filter((t): t is NonNullable<typeof t> => t !== null);

        return {
          ...meal,
          recipeId: newRecipe.id,
          recipeTitle: newRecipe.title,
          cookingTimeMinutes: newRecipe.cookingTimeMinutes,
          rescuedIngredients: newRescued,
        };
      });

      return {
        ...prev,
        meals: updatedMeals,
      };
    });
    setSwappingMealId(null);
  };

  const handleRemoveMeal = (mealId: string) => {
    setDraftPlan((prev) => {
      if (!prev) return prev;
      const updatedMeals = prev.meals.filter((m) => m.id !== mealId);
      return {
        ...prev,
        meals: updatedMeals,
      };
    });
  };

  const handleConfirmActivation = () => {
    if (!draftPlan || isActivating) return;
    setIsActivating(true);

    // Prevent duplicate activation: check if already exists in rescuePlans
    const alreadyExists = rescuePlans.some((p) => p.id === draftPlan.id);
    if (!alreadyExists) {
      activateRescuePlan(draftPlan.id);
    }

    showToast({
      title: "Rescue Plan Activated!",
      description: `Committed ${draftPlan.meals.length} meals to household schedule`,
      variant: "success",
    });

    onClose();
  };

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1B1B1B]/45 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-white/80 bg-gradient-to-b from-[#FAF6F0]/95 via-[#F4EEE6]/95 to-[#EDE6DC]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl z-10 space-y-6"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/60">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E41D2D]/10 px-3 py-1 text-xs font-bold text-[#E41D2D]">
                <Sparkles className="h-3.5 w-3.5" />
                Review Before Activating
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B1B1B]">
                {draftPlan.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#777777]">
                Review scheduled meals, customize recipes, and verify ingredients rescued.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[#777777] hover:bg-white/70 hover:text-[#1B1B1B] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Meals Timeline List */}
          <div className="space-y-4">
            {draftPlan.meals.map((meal, idx) => {
              const matchedRecipe = recipes.find((r) => r.id === meal.recipeId);
              const isSwapping = swappingMealId === meal.id;

              return (
                <div
                  key={meal.id}
                  className="rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B1B1B] text-white text-xs font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                        Day {meal.dayIndex + 1} · {meal.mealSlot}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSwappingMealId(isSwapping ? null : meal.id)
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#777777] hover:text-[#1B1B1B] bg-white/60 hover:bg-white px-2.5 py-1 rounded-lg border border-white/80 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Replace
                      </button>
                      {draftPlan.meals.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMeal(meal.id)}
                          className="p-1 rounded-lg text-[#777777] hover:text-[#D66B5D] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Meal Recipe Banner */}
                  <div className="flex items-center gap-3.5">
                    {matchedRecipe?.image && (
                      <div className="h-16 w-16 rounded-xl overflow-hidden bg-[#ECEAE7] shrink-0">
                        <img
                          src={matchedRecipe.image}
                          alt={meal.recipeTitle}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-[#1B1B1B] truncate">
                        {meal.recipeTitle}
                      </h4>
                      <p className="text-xs text-[#777777] flex items-center gap-1.5 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {meal.cookingTimeMinutes} mins · {matchedRecipe?.difficulty ?? "Easy"}
                      </p>
                    </div>
                  </div>

                  {/* Recipe Replacement Drawer */}
                  {isSwapping && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pt-3 border-t border-[#ECEAE7] space-y-2"
                    >
                      <p className="text-xs font-bold text-[#777777] uppercase tracking-wider">
                        Choose Alternative Recipe:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                        {recipes.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleSwapRecipe(meal.id, r)}
                            className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                              r.id === meal.recipeId
                                ? "bg-[#397A52]/10 border-[#397A52] text-[#397A52]"
                                : "bg-white/70 hover:bg-white border-white/80 text-[#1B1B1B]"
                            }`}
                          >
                            <img
                              src={r.image}
                              alt={r.title}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold truncate">
                                {r.title}
                              </p>
                              <p className="text-[10px] text-[#777777]">
                                {r.cookingTimeMinutes}m · {r.mealCategory}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Rescued Ingredients Chips */}
                  <div className="pt-2 border-t border-[#ECEAE7] flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#397A52] flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Rescues:
                    </span>
                    {meal.rescuedIngredients.length > 0 ? (
                      meal.rescuedIngredients.map((target) => (
                        <span
                          key={target.inventoryItemId}
                          className="rounded-full bg-[#397A52]/10 px-2 py-0.5 text-[11px] font-semibold text-[#397A52]"
                        >
                          {target.plannedQuantity} {target.unit} {target.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-[#777777]">
                        Uses staple pantry ingredients
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Confirmation Bar */}
          <div className="pt-4 border-t border-white/60 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-[#777777]">
              <span>Estimated financial savings: </span>
              <strong className="text-[#397A52] font-black text-sm">
                ₹{draftPlan.estimatedSavingsINR} (Rs. {draftPlan.estimatedSavingsINR})
              </strong>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-xs font-bold text-[#1B1B1B] hover:bg-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmActivation}
                disabled={isActivating || draftPlan.meals.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] hover:bg-[#C81929] px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                Activate Rescue Plan
              </button>
            </div>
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
