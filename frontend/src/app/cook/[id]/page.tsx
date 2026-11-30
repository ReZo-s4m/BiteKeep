"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Check,
  Sparkles,
  ShieldAlert,
  Mic,
  MicOff,
  Minus,
  Plus,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import {
  getCookModeStrings,
  getSpeechLocale,
  translateCookingStep,
  translateItemName,
  translateRecipeTitle,
  translateUnit,
} from "@/lib/i18n";

function CookModeContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const planIdParam = searchParams.get("planId");
  const mealIdParam = searchParams.get("mealId");

  const {
    recipes,
    inventory,
    rescuePlans,
    activeRescuePlan,
    consumeInventoryItem,
    addSingleInventoryItem,
    completeRescueMeal,
    recordBehaviorEvent,
    settings,
    showToast,
    openVoiceWithPrompt,
    openCopilotWithPrompt,
  } = useKitchen();

  const recipe = useMemo(
    () => recipes.find((r) => r.id === params.id),
    [recipes, params.id]
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [ttsOn, setTtsOn] = useState(settings.ttsEnabled);
  const [handsFreeOn, setHandsFreeOn] = useState(false);
  const [saveLeftovers, setSaveLeftovers] = useState(true);

  // Match the specific rescue plan meal either by mealIdParam or active plan
  const matchingRescueMeal = useMemo(() => {
    if (!params.id) return null;

    // 1. Explicit mealId from query param
    if (mealIdParam) {
      for (const p of rescuePlans) {
        const found = p.meals.find((m) => m.id === mealIdParam);
        if (found) return found;
      }
    }

    // 2. Active plan match for this recipe
    if (activeRescuePlan) {
      return (
        activeRescuePlan.meals.find(
          (m) => m.recipeId === params.id && m.status === "scheduled"
        ) ??
        activeRescuePlan.meals.find((m) => m.recipeId === params.id) ??
        null
      );
    }

    return null;
  }, [rescuePlans, activeRescuePlan, params.id, mealIdParam]);

  // Timer state
  const currentStep = recipe?.steps[stepIndex];
  const initialSeconds = (currentStep?.durationMinutes ?? 3) * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  // Ingredient deduction & actual custom quantity state
  const [selectedIngredients, setSelectedIngredients] = useState<
    Record<string, boolean>
  >({});
  const [usedQuantities, setUsedQuantities] = useState<Record<string, number>>(
    {}
  );

  useEffect(() => {
    if (!recipe) return;
    const defaults: Record<string, boolean> = {};
    const qtys: Record<string, number> = {};
    for (const ing of recipe.ingredients) {
      defaults[ing.name] = !ing.optional;
      qtys[ing.name] = ing.quantity;
    }
    setSelectedIngredients(defaults);
    setUsedQuantities(qtys);
  }, [recipe]);

  useEffect(() => {
    const mins = recipe?.steps[stepIndex]?.durationMinutes ?? 3;
    setSecondsLeft(mins * 60);
    setTimerRunning(false);
  }, [stepIndex, recipe]);

  // Countdown timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const t = getCookModeStrings(settings.language);
  const speechLocale = getSpeechLocale(settings.language);
  const localizedInstruction = currentStep
    ? translateCookingStep(currentStep.instruction, settings.language)
    : "";

  // TTS step narration with explicit voice & locale selection
  useEffect(() => {
    if (!ttsOn || !currentStep || completed) return;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(
        `${t.stepOf(currentStep.stepNumber, recipe?.steps.length ?? 1)}. ${localizedInstruction}`
      );
      utter.lang = speechLocale;
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = speechLocale.slice(0, 2).toLowerCase();
      const matchingVoice =
        voices.find((v) => v.lang.toLowerCase() === speechLocale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matchingVoice) {
        utter.voice = matchingVoice;
      }
      window.speechSynthesis.speak(utter);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stepIndex, ttsOn, currentStep, completed, speechLocale, t, localizedInstruction, recipe?.steps.length]);

  // Hands-free voice commands
  const { status: voiceStatus, transcript, startListening, stopListening } =
    useVoiceRecognition();

  useEffect(() => {
    if (handsFreeOn) {
      startListening();
    } else {
      stopListening();
    }
  }, [handsFreeOn, startListening, stopListening]);

  // Parse hands-free voice commands
  useEffect(() => {
    if (!handsFreeOn || !transcript || !recipe) return;
    const cmd = transcript.toLowerCase();

    if (cmd.includes("next") || cmd.includes("aage")) {
      if (stepIndex < recipe.steps.length - 1) {
        setStepIndex((i) => i + 1);
        showToast({ title: "Next step", variant: "info" });
      } else {
        setCompleted(true);
      }
    } else if (cmd.includes("previous") || cmd.includes("back") || cmd.includes("peeche")) {
      setStepIndex((i) => Math.max(0, i - 1));
      showToast({ title: "Previous step", variant: "info" });
    } else if (cmd.includes("start timer") || cmd.includes("timer start") || cmd.includes("chalu")) {
      setTimerRunning(true);
      showToast({ title: "Timer started", variant: "info" });
    } else if (cmd.includes("pause") || cmd.includes("stop") || cmd.includes("ruk")) {
      setTimerRunning(false);
      showToast({ title: "Timer paused", variant: "info" });
    } else if (cmd.includes("read") || cmd.includes("bolo") || cmd.includes("repeat")) {
      if (typeof window !== "undefined" && "speechSynthesis" in window && currentStep) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(
          `Step ${currentStep.stepNumber}. ${currentStep.instruction}`
        );
        window.speechSynthesis.speak(utter);
      }
    }
  }, [transcript, handsFreeOn, recipe, stepIndex, currentStep, showToast]);

  if (!recipe) {
    return (
      <div className="rounded-2xl border border-[#ECEAE7] bg-white p-12 text-center space-y-4">
        <h1 className="text-2xl font-bold">Recipe not found</h1>
        <Link
          href="/recipes"
          className="inline-block rounded-xl bg-[#E41D2D] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Recipes
        </Link>
      </div>
    );
  }

  const progress = Math.round(((stepIndex + 1) / recipe.steps.length) * 100);
  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsDisplay = String(secondsLeft % 60).padStart(2, "0");

  const handleConfirmDeduct = () => {
    let updatedCount = 0;
    const customDeductions: Array<{
      inventoryItemId: string;
      quantityDeducted: number;
    }> = [];

    for (const ing of recipe.ingredients) {
      if (selectedIngredients[ing.name]) {
        const qtyToDeduct = Math.max(
          0.1,
          usedQuantities[ing.name] ?? ing.quantity
        );

        // Deduct from live inventory
        const ok = consumeInventoryItem(ing.name, qtyToDeduct);
        if (ok) updatedCount += 1;

        // Map to rescue plan target deduction
        const matchedItem = inventory.find(
          (i) => i.name.toLowerCase() === ing.name.toLowerCase()
        );
        if (matchedItem) {
          customDeductions.push({
            inventoryItemId: matchedItem.id,
            quantityDeducted: qtyToDeduct,
          });
        }
      }
    }

    // 1. Advance rescue plan meal if matching
    if (matchingRescueMeal) {
      completeRescueMeal(matchingRescueMeal.id, customDeductions);
    }

    // 2. Record behavioral event to update Kitchen Memory
    recordBehaviorEvent({
      type: "cooked",
      itemName: recipe.title,
      quantity: 1,
      unit: "meal",
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      notes: `Cooked ${recipe.cookingTimeMinutes}m meal`,
    });

    // 3. Add cooked leftover item with 48-hour shelf-life
    if (saveLeftovers) {
      const now = new Date();
      const expiry = new Date(now.getTime() + 48 * 3600 * 1000)
        .toISOString()
        .split("T")[0];
      addSingleInventoryItem({
        name: `${recipe.title} (Leftover)`,
        quantity: 1,
        unit: "bowl",
        category: "Cooked Leftovers",
        storage: "Refrigerator",
        purchaseDate: now.toISOString().split("T")[0],
        expiryDate: expiry,
        isEstimatedExpiry: true,
        isLeftover: true,
      });
    }

    showToast({
      title: "Cooking Completed!",
      description: `Deducted ${updatedCount} ingredients and logged to Kitchen Memory.`,
      variant: "success",
    });

    router.push("/expiring");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/recipes`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#777777] hover:text-[#1B1B1B] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Exit Cooking Mode
        </Link>

        <div className="flex items-center gap-2">
          {/* Hands-Free Voice Commands Toggle */}
          <button
            type="button"
            onClick={() => setHandsFreeOn(!handsFreeOn)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
              handsFreeOn
                ? "bg-[#E41D2D] text-white border-[#E41D2D] shadow-sm animate-pulse"
                : "border-[#ECEAE7] bg-white text-[#1B1B1B] hover:bg-[#ECEAE7]/50"
            }`}
            title="Hands-free voice commands: Say 'Next', 'Previous', 'Start Timer', 'Pause'"
          >
            {handsFreeOn ? (
              <>
                <Mic className="h-3.5 w-3.5" />
                Hands-Free On
              </>
            ) : (
              <>
                <MicOff className="h-3.5 w-3.5 text-[#777777]" />
                Hands-Free Off
              </>
            )}
          </button>

          {/* Voice Narration TTS Toggle */}
          <button
            type="button"
            onClick={() => setTtsOn(!ttsOn)}
            className="inline-flex items-center gap-2 rounded-full border border-[#ECEAE7] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:bg-[#ECEAE7]/50 transition-colors cursor-pointer"
          >
            {ttsOn ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#E41D2D]" />
                Voice Narration On
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#777777]" />
                Narration Off
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Rescue Plan Header Context Banner */}
      {matchingRescueMeal && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#E41D2D]/10 border border-[#E41D2D]/20 px-4 py-3 text-xs text-[#C81929] font-medium shadow-xs">
          <Sparkles className="h-4 w-4 shrink-0 text-[#E41D2D]" />
          <span className="flex-1">
            <strong>Active Rescue Plan:</strong> Completing this meal will rescue{" "}
            <strong>
              {matchingRescueMeal.rescuedIngredients
                .map((i) => translateItemName(i.name, settings.language))
                .join(", ")}
            </strong>{" "}
            and advance Day {matchingRescueMeal.dayIndex + 1} of your plan.
          </span>
          {matchingRescueMeal.status === "completed" && (
            <span className="rounded-full bg-[#397A52] text-white px-2.5 py-0.5 text-[10px] font-bold">
              Already Completed
            </span>
          )}
        </div>
      )}

      {/* Main Step Progression Card */}
      {!completed ? (
        <div className="rounded-3xl border border-white/80 bg-white/85 backdrop-blur-md p-6 sm:p-10 shadow-sm space-y-7">
          {/* Progress Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
              <span className="text-[#1B1B1B] font-bold">{translateRecipeTitle(recipe.title, settings.language)}</span>
              <span className="font-mono">
                Step {stepIndex + 1} of {recipe.steps.length} ({progress}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#ECEAE7] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="h-full bg-[#E41D2D]"
              />
            </div>
          </div>

          {/* Current Step Instruction Display */}
          <div className="space-y-4 min-h-[140px] flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E41D2D]">
              Step {currentStep?.stepNumber ?? stepIndex + 1}
            </span>
            <p className="text-xl sm:text-2xl font-semibold text-[#1B1B1B] leading-relaxed">
              {localizedInstruction || currentStep?.instruction}
            </p>
          </div>

          {/* Timer Display & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F7F5F2] border border-[#ECEAE7] p-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                Step Timer
              </p>
              <p className="font-mono text-3xl font-extrabold text-[#1B1B1B] mt-0.5">
                {minsDisplay}:{secsDisplay}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning(!timerRunning)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B1B1B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#333333] active:scale-95 transition-all cursor-pointer shadow-xs"
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-4 w-4" />
                    {t.pauseTimer}
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    {t.startTimer}
                  </>
                )}
              </button>
              <button
                type="button"
                aria-label="Reset timer"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft((currentStep?.durationMinutes ?? 3) * 60);
                }}
                className="rounded-xl border border-[#ECEAE7] bg-white p-2.5 text-[#1B1B1B] hover:bg-[#ECEAE7] active:scale-95 transition-all cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Contextual In-Cook Copilot Assistance Pill & Chips */}
          <div className="rounded-2xl bg-gradient-to-br from-[#FAF8F5] to-[#F3EFEA] border border-[#E41D2D]/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E41D2D] text-white shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold text-[#1B1B1B]">
                  {t.askByteTitle} ({settings.language || "English"})
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  openCopilotWithPrompt(
                    `How do I cook Step ${stepIndex + 1} of ${recipe.title}?`
                  )
                }
                className="rounded-lg bg-white border border-[#ECEAE7] px-2.5 py-1 text-[11px] font-bold text-[#E41D2D] hover:bg-[#E41D2D] hover:text-white transition-colors cursor-pointer shadow-xs"
              >
                Ask Copilot
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {recipe.ingredients.slice(0, 2).map((ing) => (
                <button
                  key={ing.name}
                  type="button"
                  onClick={() =>
                    openCopilotWithPrompt(
                      `What can I substitute for ${ing.name} in ${recipe.title}?`
                    )
                  }
                  className="rounded-full bg-white/90 border border-white hover:border-[#E41D2D]/40 px-3 py-1 text-[11px] font-medium text-[#1B1B1B] shadow-2xs hover:text-[#E41D2D] transition-colors cursor-pointer"
                >
                  ⇄ Substitute {ing.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  openCopilotWithPrompt(
                    `How do I know when Step ${stepIndex + 1} (${recipe.steps[stepIndex]?.instruction.slice(0, 30)}...) is ready?`
                  )
                }
                className="rounded-full bg-white/90 border border-white hover:border-[#E41D2D]/40 px-3 py-1 text-[11px] font-medium text-[#1B1B1B] shadow-2xs hover:text-[#E41D2D] transition-colors cursor-pointer"
              >
                ? How to tell when ready
              </button>
              <button
                type="button"
                onClick={() =>
                  openCopilotWithPrompt(
                    `My dish is too salty or thick for ${recipe.title}, how do I fix it?`
                  )
                }
                className="rounded-full bg-white/90 border border-white hover:border-[#E41D2D]/40 px-3 py-1 text-[11px] font-medium text-[#1B1B1B] shadow-2xs hover:text-[#E41D2D] transition-colors cursor-pointer"
              >
                ⚡ Fix consistency/spiciness
              </button>
            </div>
          </div>

          {/* Step Navigation Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-[#ECEAE7]">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 rounded-xl border border-[#ECEAE7] px-4 py-2.5 text-sm font-semibold text-[#1B1B1B] hover:bg-[#F7F5F2] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              {t.previous}
            </button>

            {stepIndex < recipe.steps.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setStepIndex((i) => Math.min(recipe.steps.length - 1, i + 1))
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#C81929] active:scale-95 transition-all cursor-pointer shadow-sm"
              >
                {t.nextStep}
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCompleted(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#397A52] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#2E6443] active:scale-95 transition-all cursor-pointer shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t.finishCooking}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Post-Cooking Actual Quantity Review & Deduction Matrix */
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/80 bg-white/90 backdrop-blur-md p-6 sm:p-10 shadow-lg space-y-6"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#397A52]/12 px-3 py-1 text-xs font-bold text-[#2A5E3E]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Recipe Completed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B1B1B]">
              Confirm actual ingredients used
            </h1>
            <p className="text-sm text-[#777777]">
              Check items used for{" "}
              <span className="font-semibold text-[#1B1B1B]">
                {recipe.title}
              </span>{" "}
              and adjust quantities if you used more or less. Only checked items
              will be deducted.
            </p>
          </div>

          {/* Ingredient Deduction Matrix with Quantity Stepper */}
          <div className="space-y-2.5">
            {recipe.ingredients.map((ing) => {
              const isChecked = Boolean(selectedIngredients[ing.name]);
              const currentQty = usedQuantities[ing.name] ?? ing.quantity;

              return (
                <div
                  key={ing.name}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 transition-all ${
                    isChecked
                      ? "border-[#397A52]/30 bg-white shadow-xs"
                      : "border-[#ECEAE7] bg-[#F7F5F2]/60 opacity-60"
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer min-w-[180px]">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) =>
                        setSelectedIngredients((prev) => ({
                          ...prev,
                          [ing.name]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#E41D2D] rounded"
                    />
                    <div>
                      <span className="font-bold text-sm text-[#1B1B1B] block">
                        {translateItemName(ing.name, settings.language)}
                      </span>
                      <span className="text-[11px] text-[#777777]">
                        Recipe calls for: {ing.quantity} {translateUnit(ing.unit, settings.language)}
                      </span>
                    </div>
                  </label>

                  {/* Quantity Stepper Editor */}
                  {isChecked && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#777777] font-medium mr-1">
                        Actual Used:
                      </span>
                      <div className="flex items-center rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            setUsedQuantities((prev) => ({
                              ...prev,
                              [ing.name]: Math.max(
                                0.25,
                                Number((currentQty - 0.5).toFixed(2))
                              ),
                            }))
                          }
                          className="p-1 rounded-lg hover:bg-white text-[#1B1B1B] transition-colors cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          value={currentQty}
                          onChange={(e) =>
                            setUsedQuantities((prev) => ({
                              ...prev,
                              [ing.name]: Math.max(
                                0.1,
                                parseFloat(e.target.value) || 0.1
                              ),
                            }))
                          }
                          className="w-14 text-center font-mono font-bold text-xs bg-transparent focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setUsedQuantities((prev) => ({
                              ...prev,
                              [ing.name]: Number((currentQty + 0.5).toFixed(2)),
                            }))
                          }
                          className="p-1 rounded-lg hover:bg-white text-[#1B1B1B] transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold text-[#1B1B1B] min-w-[32px]">
                        {ing.unit}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Leftover Save Option */}
          <label className="flex items-center justify-between rounded-2xl border border-[#397A52]/25 bg-[#397A52]/5 px-4 py-3.5 cursor-pointer hover:bg-[#397A52]/10 transition-colors">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={saveLeftovers}
                onChange={(e) => setSaveLeftovers(e.target.checked)}
                className="h-4 w-4 accent-[#397A52]"
              />
              <div>
                <span className="font-bold text-sm text-[#1B1B1B] block">
                  Save Leftovers to Refrigerator
                </span>
                <span className="text-xs text-[#777777]">
                  Logs a cooked leftover item with a 48-hour shelf-life reminder
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-[#397A52] bg-white rounded-full px-2.5 py-1 shadow-xs border border-[#397A52]/20">
              48h Window
            </span>
          </label>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEAE7]">
            <button
              type="button"
              onClick={() => setCompleted(false)}
              className="text-xs font-semibold text-[#777777] hover:text-[#1B1B1B] transition-colors"
            >
              ← Back to steps
            </button>

            <div className="flex items-center gap-3">
              <Link
                href="/recipes"
                className="rounded-xl border border-[#ECEAE7] px-4 py-2.5 text-xs font-semibold text-[#777777] hover:bg-[#F7F5F2] transition-colors"
              >
                Skip Update
              </Link>
              <button
                type="button"
                onClick={handleConfirmDeduct}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#C81929] active:scale-95 transition-all cursor-pointer shadow-sm"
              >
                <Check className="h-4 w-4" />
                Confirm & Update Kitchen
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function CookingModePage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm font-semibold text-[#777777]">
          Loading cooking session...
        </div>
      }
    >
      <CookModeContent />
    </Suspense>
  );
}
