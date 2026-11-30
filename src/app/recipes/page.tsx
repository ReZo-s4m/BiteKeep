"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Heart,
  Leaf,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { scoreRecipesByInventory, type ScoredRecipe } from "@/lib/kitchen-utils";
import StylishSelect, { type SelectOption } from "@/components/StylishSelect";
import {
  getUiTranslations,
  translateRecipeTitle,
  translateRecipeDesc,
  translateItemName,
  translateUnit,
} from "@/lib/i18n";

const TIME_OPTIONS: SelectOption[] = [
  { value: "all", label: "Any Time", badge: "All" },
  { value: "15", label: "Quick (≤ 15 min)", badge: "15m" },
  { value: "30", label: "Under 30 min", badge: "30m" },
];

const MEAL_OPTIONS: SelectOption[] = [
  { value: "All", label: "All Meals" },
  { value: "Breakfast", label: "Breakfast" },
  { value: "Lunch", label: "Lunch" },
  { value: "Dinner", label: "Dinner" },
];

// ─── Animation Presets ────────────────────────────────────────────────────────
const SPRING_CARD: Transition = { type: "spring", stiffness: 400, damping: 30 };
const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

interface CardOrigin {
  x: number;
  y: number;
  width: number;
  height: number;
}

// ─── Recipe Card ─────────────────────────────────────────────────────────────
interface RecipeCardProps {
  scored: ScoredRecipe;
  onSelect: (scored: ScoredRecipe, origin: CardOrigin) => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
}

function RecipeCard({ scored, onSelect, isSaved, onToggleSave }: RecipeCardProps) {
  const { recipe, availableIngredients, missingIngredients, expiringIngredientsUsed, matchPercentage } = scored;
  const { settings } = useKitchen();
  const lang = settings?.language;
  const prefersReduced = useReducedMotion();

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onSelect(scored, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: rect.width,
      height: rect.height,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      onSelect(scored, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: rect.width,
        height: rect.height,
      });
    }
  };

  return (
    <motion.div
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      whileHover={prefersReduced ? undefined : { y: -4, scale: 1.015 }}
      whileTap={prefersReduced ? undefined : { scale: 0.98 }}
      transition={SPRING_CARD}
      className="group rounded-2xl ft-glass-card overflow-hidden flex flex-col cursor-pointer
                 hover:border-[#E41D2D]/30 hover:shadow-lg transition-shadow duration-300"
      tabIndex={0}
      role="button"
      aria-label={`View ${recipe.title} recipe`}
    >
      {/* Image Wrap */}
      <div className="relative h-48 bg-[#ECEAE7] overflow-hidden">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1B1B1B] shadow-sm">
            {matchPercentage}% ready
          </span>
          {expiringIngredientsUsed.length > 0 && (
            <span className="rounded-full bg-[#E41D2D] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              Uses {expiringIngredientsUsed[0].name}
            </span>
          )}
        </div>
        {recipe.isVegetarian && (
          <span className="absolute top-3 right-3 rounded-full bg-[#397A52] p-1.5 text-white shadow-sm z-10" title="Vegetarian">
            <Leaf className="h-3.5 w-3.5" />
          </span>
        )}
        {/* Save heart */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onToggleSave(recipe.id); }}
          className="absolute bottom-3 right-3 z-10 rounded-full bg-white/90 p-1.5 shadow-sm
                     hover:bg-white hover:scale-110 transition-transform focus-visible:ring-2
                     focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none"
          aria-label={isSaved ? "Unsave recipe" : "Save recipe"}
        >
          <Heart
            className={`h-3.5 w-3.5 transition-colors ${isSaved ? "fill-[#E41D2D] text-[#E41D2D]" : "text-[#777777]"}`}
          />
        </button>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 text-xs font-medium text-[#777777]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {recipe.cookingTimeMinutes} min
            </span>
            <span>·</span>
            <span>{recipe.difficulty}</span>
            <span>·</span>
            <span>{recipe.mealCategory}</span>
          </div>
          <h3 className="text-lg font-bold text-[#1B1B1B] mt-1.5 group-hover:text-[#E41D2D] transition-colors">
            {translateRecipeTitle(recipe.title, lang)}
          </h3>
          <p className="text-xs text-[#777777] line-clamp-2 mt-1">{translateRecipeDesc(recipe.title, recipe.description, lang)}</p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#ECEAE7] text-xs">
          <span className="font-semibold text-[#397A52]">
            {availableIngredients.length} available
            {missingIngredients.length > 0 && (
              <span className="text-[#777777] font-normal"> · {missingIngredients.length} missing</span>
            )}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[#1B1B1B]">
            <ChefHat className="h-3.5 w-3.5 text-[#E41D2D]" />
            Cook
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Expanded Recipe Modal Panel ──────────────────────────────────────────────
interface ExpandedRecipePanelProps {
  scored: ScoredRecipe;
  origin: CardOrigin;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
}

function ExpandedRecipePanel({ scored, origin, isSaved, onToggleSave, onClose }: ExpandedRecipePanelProps) {
  const { recipe, availableIngredients, missingIngredients, expiringIngredientsUsed, matchPercentage } = scored;
  const { settings } = useKitchen();
  const lang = settings?.language;
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());

  const availableNames = useMemo(
    () => new Set(availableIngredients.map((i) => i.name.toLowerCase())),
    [availableIngredients]
  );

  const toggleStep = useCallback((stepNum: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.has(stepNum) ? next.delete(stepNum) : next.add(stepNum);
      return next;
    });
  }, []);

  const toggleIngredient = useCallback((name: string) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  }, []);

  // Focus trap
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const focusable = el.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last?.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    el.addEventListener("keydown", trap);
    return () => el.removeEventListener("keydown", trap);
  }, []);

  return (
    <>
      {/* Dark Translucent Backdrop */}
      <motion.div
        key="recipe-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28, ease: EASE_CURVE }}
        onClick={onClose}
        className="fixed inset-0 z-[100] bg-[#1B1B1B]/55 backdrop-blur-md"
        aria-hidden="true"
      />

      {/* Center Wrapper for Floating Panel — Portaled to Body */}
      <div
        className="fixed inset-0 z-[101] flex items-center justify-center p-3 sm:p-6 md:p-8 pointer-events-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expanded-recipe-title"
      >
        <motion.div
          ref={panelRef}
          initial={
            prefersReduced
              ? { opacity: 0, scale: 0.95 }
              : {
                  opacity: 0,
                  scale: 0.9,
                  y: 20,
                }
          }
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={
            prefersReduced
              ? { opacity: 0, scale: 0.95 }
              : {
                  opacity: 0,
                  scale: 0.92,
                  y: 16,
                }
          }
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 30,
            mass: 0.85,
          }}
          className="pointer-events-auto w-full max-w-4xl rounded-3xl overflow-hidden flex flex-col shadow-2xl relative"
          style={{
            height: "85vh",
            maxHeight: "820px",
            background: "linear-gradient(145deg, rgba(252,248,242,0.98), rgba(240,234,226,0.96))",
            backdropFilter: "blur(32px) saturate(180%)",
            border: "1px solid rgba(255,255,255,0.85)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Hero Image Banner — Compact & Fixed */}
          <div className="relative h-44 sm:h-52 shrink-0 bg-[#ECEAE7] overflow-hidden">
            <img
              src={recipe.image}
              alt={recipe.title}
              className="h-full w-full object-cover"
            />
            {/* Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />

            {/* Top-Right Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <button
                type="button"
                onClick={() => onToggleSave(recipe.id)}
                className="flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold
                           shadow-sm hover:bg-white transition-all active:scale-[0.98]
                           focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none cursor-pointer"
                aria-label={isSaved ? "Unsave recipe" : "Save recipe"}
              >
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    isSaved ? "fill-[#E41D2D] text-[#E41D2D]" : "text-[#777777]"
                  }`}
                />
                {isSaved ? "Saved" : "Save"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-white/95 backdrop-blur-md p-2 shadow-sm hover:bg-white transition-all active:scale-[0.98]
                           focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none cursor-pointer"
                aria-label="Close recipe"
              >
                <X className="h-5 w-5 text-[#1B1B1B]" />
              </button>
            </div>

            {/* Bottom Badges on Image */}
            <div className="absolute bottom-3 left-5 z-10 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#1B1B1B] shadow-xs">
                {matchPercentage}% ready
              </span>
              {recipe.isVegetarian && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#397A52] px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                  <Leaf className="h-3 w-3" /> Vegetarian
                </span>
              )}
              {expiringIngredientsUsed.length > 0 && (
                <span className="rounded-full bg-[#D97706] px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
                  Uses expiring items
                </span>
              )}
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {/* Title & Metadata */}
            <div className="px-6 pt-5 pb-4 border-b border-[#ECEAE7]">
              <h2
                id="expanded-recipe-title"
                className="text-2xl font-bold text-[#1B1B1B] leading-tight"
              >
                {translateRecipeTitle(recipe.title, lang)}
              </h2>
              <p className="text-sm text-[#777777] mt-1 max-w-prose">{translateRecipeDesc(recipe.title, recipe.description, lang)}</p>
              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm font-medium text-[#777777]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#E41D2D]" />
                  {recipe.cookingTimeMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ChefHat className="h-4 w-4 text-[#E41D2D]" />
                  {recipe.difficulty}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#E41D2D]" />
                  {recipe.mealCategory}
                </span>
                <span className="font-semibold text-[#1B1B1B]">Serves {recipe.servings}</span>
              </div>
            </div>

            {/* Ingredients & Instructions Grid */}
            <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Ingredients Checklist */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B1B1B] mb-3">
                  Ingredients
                  <span className="ml-2 text-xs font-normal normal-case text-[#777777]">
                    ({availableIngredients.length} available, {missingIngredients.length} missing)
                  </span>
                </h3>
                <ul className="space-y-2">
                  {recipe.ingredients.map((ing) => {
                    const isAvailable = availableNames.has(ing.name.toLowerCase());
                    const isChecked = checkedIngredients.has(ing.name);
                    return (
                      <li
                        key={ing.name}
                        onClick={() => toggleIngredient(ing.name)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer
                                    transition-colors select-none
                                    ${
                                      isChecked
                                        ? "bg-[#397A52]/10"
                                        : isAvailable
                                        ? "bg-[#397A52]/5 hover:bg-[#397A52]/10"
                                        : "bg-[#E41D2D]/5 hover:bg-[#E41D2D]/10"
                                    }`}
                      >
                        <span
                          className={`shrink-0 flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors
                                     ${
                                       isChecked
                                         ? "border-[#397A52] bg-[#397A52]"
                                         : isAvailable
                                         ? "border-[#397A52]"
                                         : "border-[#E41D2D]/50"
                                     }`}
                        >
                          {isChecked && <CheckCircle2 className="h-3 w-3 text-white" />}
                        </span>
                        <span
                          className={`flex-1 text-sm transition-colors ${
                            isChecked ? "line-through text-[#777777]" : "text-[#1B1B1B]"
                          }`}
                        >
                          {translateItemName(ing.name, lang)}
                          <span className="ml-1 text-xs text-[#777777]">
                            ({ing.quantity} {translateUnit(ing.unit, lang)})
                          </span>
                        </span>
                        {isAvailable ? (
                          <span className="text-[10px] font-semibold text-[#397A52] bg-[#397A52]/10 rounded-full px-2 py-0.5">
                            In stock
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-[#E41D2D] bg-[#E41D2D]/10 rounded-full px-2 py-0.5">
                            Missing
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Cooking Steps Progression */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B1B1B] mb-3">
                  Instructions
                </h3>
                <ol className="space-y-3">
                  {recipe.steps.map((step) => {
                    const done = completedSteps.has(step.stepNumber);
                    return (
                      <li
                        key={step.stepNumber}
                        onClick={() => toggleStep(step.stepNumber)}
                        className={`flex gap-3 rounded-xl px-3 py-3 cursor-pointer transition-colors select-none
                                    ${done ? "bg-[#397A52]/10" : "bg-white/60 hover:bg-white/90"}`}
                      >
                        <span
                          className={`shrink-0 mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold
                                     border-2 transition-colors
                                     ${
                                       done
                                         ? "border-[#397A52] bg-[#397A52] text-white"
                                         : "border-[#ECEAE7] bg-white text-[#777777]"
                                     }`}
                        >
                          {done ? "✓" : step.stepNumber}
                        </span>
                        <p
                          className={`text-sm leading-snug transition-colors ${
                            done ? "line-through text-[#777777]" : "text-[#1B1B1B]"
                          }`}
                        >
                          {step.instruction}
                          {step.durationMinutes && (
                            <span className="ml-1 text-xs text-[#777777]">
                              ({step.durationMinutes} min)
                            </span>
                          )}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Actions Row */}
          <div className="shrink-0 px-6 py-3.5 border-t border-[#ECEAE7] bg-white/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-[#777777]">
              {completedSteps.size > 0
                ? `${completedSteps.size} of ${recipe.steps.length} steps completed`
                : "Tap any step or ingredient to check it off"}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#ECEAE7] bg-white/90 px-4 py-2 text-xs font-semibold
                           text-[#1B1B1B] hover:bg-white transition-colors active:scale-[0.98]
                           focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none cursor-pointer"
              >
                Close
              </button>
              <Link
                href={`/cook/${recipe.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-5 py-2 text-xs font-bold
                           text-white shadow-sm hover:bg-[#C41525] transition-colors active:scale-[0.97]
                           focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none"
              >
                <ChefHat className="h-4 w-4" />
                Start Cooking
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}

// ─── Main Recipes Page ────────────────────────────────────────────────────────
export default function RecipesPage() {
  const { recipes, inventory, savedRecipeIds, toggleSaveRecipe, settings } = useKitchen();
  const ui = useMemo(() => getUiTranslations(settings.language), [settings.language]);

  const [search, setSearch] = useState("");
  const [maxTime, setMaxTime] = useState<"all" | "15" | "30">("all");
  const [mealCat, setMealCat] = useState<string>("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [selected, setSelected] = useState<{
    scored: ScoredRecipe;
    origin: CardOrigin;
  } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [aiPicks, setAiPicks] = useState<{
    ids: string[];
    reasons: Record<string, string>;
  }>({ ids: [], reasons: {} });

  const handleAiChefPicks = useCallback(async () => {
    setAiLoading(true);
    setAiNotice(null);
    try {
      const res = await fetch("/api/ai/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inventory,
          recipes,
          language: settings.language,
        }),
      });
      const data = await res.json();
      setAiNotice(data.message ?? null);
      setAiPicks({
        ids: Array.isArray(data.recommendedRecipeIds) ? data.recommendedRecipeIds : [],
        reasons: data.reasons && typeof data.reasons === "object" ? data.reasons : {},
      });
    } catch {
      setAiNotice("Could not reach AI Chef right now — showing local pantry matches.");
    } finally {
      setAiLoading(false);
    }
  }, [inventory, recipes, settings.language]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const scoredAll = useMemo(
    () => scoreRecipesByInventory(recipes, inventory),
    [recipes, inventory]
  );

  const filtered = useMemo(() => {
    return scoredAll.filter(({ recipe }) => {
      if (
        search &&
        !recipe.title.toLowerCase().includes(search.toLowerCase()) &&
        !recipe.ingredients.some((i) =>
          i.name.toLowerCase().includes(search.toLowerCase())
        )
      ) {
        return false;
      }
      if (maxTime !== "all" && recipe.cookingTimeMinutes > Number(maxTime)) {
        return false;
      }
      if (mealCat !== "All" && recipe.mealCategory !== mealCat) {
        return false;
      }
      if (vegOnly && !recipe.isVegetarian) return false;
      return true;
    });
  }, [scoredAll, search, maxTime, mealCat, vegOnly]);

  const expiryPriority = filtered.filter((s) => s.expiringIngredientsUsed.length > 0);
  const quickMeals = filtered.filter((s) => s.recipe.cookingTimeMinutes <= 15);

  // Body scroll lock
  useEffect(() => {
    if (selected) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  // Escape key listener
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSelect = useCallback(
    (scored: ScoredRecipe, origin: CardOrigin) => {
      setSelected({ scored, origin });
    },
    []
  );

  const handleClose = useCallback(() => {
    setSelected(null);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
            Recipe Discovery
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#1B1B1B] mt-1">
            {ui.recipes.title}
          </h1>
          <p className="text-sm text-[#777777] mt-0.5">
            Prioritized around ingredients you already own and items expiring soon.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          disabled={aiLoading}
          onClick={handleAiChefPicks}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B1B1B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#333333] disabled:opacity-60 transition-all shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="h-4 w-4 text-[#F84646]" />
          {aiLoading ? "Thinking..." : ui.recipes.aiPicks}
        </motion.button>
      </div>

      {aiNotice && (
        <div className="rounded-2xl border border-[#F0D9CE] bg-[#FFF8F4] px-4 py-3 text-sm text-[#6B4A3A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E41D2D] shrink-0" />
            <span>{aiNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setAiNotice(null)}
            className="text-xs font-semibold text-[#777777] hover:text-[#1B1B1B] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {aiPicks.ids.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E41D2D]" />
            <h2 className="text-xl font-bold text-[#1B1B1B]">{ui.recipes.aiPicks}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {aiPicks.ids
              .map((id) => scoredAll.find((s) => s.recipe.id === id))
              .filter((s): s is ScoredRecipe => Boolean(s))
              .map((s) => (
                <div key={`ai-${s.recipe.id}`} className="space-y-2">
                  <RecipeCard
                    scored={s}
                    onSelect={handleSelect}
                    isSaved={mounted && savedRecipeIds.includes(s.recipe.id)}
                    onToggleSave={toggleSaveRecipe}
                  />
                  {aiPicks.reasons[s.recipe.id] && (
                    <p className="text-xs text-[#6B4A3A] bg-[#FFF8F4] border border-[#F0D9CE] rounded-xl px-3 py-2">
                      {aiPicks.reasons[s.recipe.id]}
                    </p>
                  )}
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Filters */}
      <div className="rounded-2xl ft-glass-card p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipes or ingredients (e.g. spinach, paneer, eggs)..."
            className="w-full rounded-xl border border-white/80 bg-white/70 backdrop-blur-md pl-10 pr-4 py-2 text-sm
                       focus:border-[#E41D2D] focus:bg-white focus:outline-none
                       focus-visible:ring-2 focus-visible:ring-[#E41D2D]/30 shadow-xs transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StylishSelect
            value={maxTime}
            onChange={(val) => setMaxTime(val as "all" | "15" | "30")}
            options={TIME_OPTIONS}
            icon={<Clock className="h-3.5 w-3.5" />}
            ariaLabel="Cooking time filter"
          />

          <StylishSelect
            value={mealCat}
            onChange={(val) => setMealCat(val)}
            options={MEAL_OPTIONS}
            icon={<Sparkles className="h-3.5 w-3.5" />}
            ariaLabel="Meal category filter"
          />

          <motion.button
            type="button"
            whileHover={{ y: -1, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setVegOnly(!vegOnly)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer select-none shadow-xs ${
              vegOnly
                ? "border-[#397A52] bg-[#397A52] text-white shadow-sm"
                : "border-white/80 bg-white/75 backdrop-blur-md text-[#1B1B1B] hover:bg-white hover:border-[#397A52]/40"
            }`}
          >
            <Leaf className={`h-3.5 w-3.5 ${vegOnly ? "text-white" : "text-[#397A52]"}`} />
            Vegetarian
          </motion.button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl ft-glass-card border-dashed p-12 text-center space-y-2">
          <p className="text-lg font-bold text-[#1B1B1B]">No recipes match</p>
          <p className="text-sm text-[#777777]">Try adjusting your cooking time or dietary filters.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {expiryPriority.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#E41D2D]" />
                <h2 className="text-xl font-bold text-[#1B1B1B]">Use what expires soon</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {expiryPriority.map((s) => (
                  <RecipeCard
                    key={`exp-${s.recipe.id}`}
                    scored={s}
                    onSelect={handleSelect}
                    isSaved={mounted && savedRecipeIds.includes(s.recipe.id)}
                    onToggleSave={toggleSaveRecipe}
                  />
                ))}
              </div>
            </section>
          )}

          {quickMeals.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#1B1B1B]">Quick meals (15 min or less)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {quickMeals.map((s) => (
                  <RecipeCard
                    key={`quick-${s.recipe.id}`}
                    scored={s}
                    onSelect={handleSelect}
                    isSaved={mounted && savedRecipeIds.includes(s.recipe.id)}
                    onToggleSave={toggleSaveRecipe}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#1B1B1B]">Explore all recipes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((s) => (
                <RecipeCard
                  key={`all-${s.recipe.id}`}
                  scored={s}
                  onSelect={handleSelect}
                  isSaved={mounted && savedRecipeIds.includes(s.recipe.id)}
                  onToggleSave={toggleSaveRecipe}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Expanded Recipe Modal Portaled to Document Body with Spring Exit */}
      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {selected && (
              <ExpandedRecipePanel
                key={selected.scored.recipe.id}
                scored={selected.scored}
                origin={selected.origin}
                isSaved={savedRecipeIds.includes(selected.scored.recipe.id)}
                onToggleSave={toggleSaveRecipe}
                onClose={handleClose}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
