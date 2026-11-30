"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Users,
  ChefHat,
  CheckCircle2,
  ShoppingBasket,
  Bookmark,
  AlertCircle,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { scoreRecipesByInventory } from "@/lib/kitchen-utils";

export default function RecipeDetailsPage() {
  const params = useParams<{ id: string }>();
  const {
    recipes,
    inventory,
    savedRecipeIds,
    toggleSaveRecipe,
    addShoppingItem,
    showToast,
  } = useKitchen();

  const scored = useMemo(() => {
    const all = scoreRecipesByInventory(recipes, inventory);
    return all.find((s) => s.recipe.id === params.id);
  }, [recipes, inventory, params.id]);

  if (!scored) {
    return (
      <div className="rounded-2xl ft-glass-card p-12 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1B1B1B]">Recipe not found</h1>
        <Link
          href="/recipes"
          className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Recipes
        </Link>
      </div>
    );
  }

  const {
    recipe,
    availableIngredients,
    missingIngredients,
    expiringIngredientsUsed,
  } = scored;
  const isSaved = savedRecipeIds.includes(recipe.id);

  const handleAddMissing = () => {
    if (missingIngredients.length === 0) return;
    for (const ing of missingIngredients) {
      addShoppingItem({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        category: "Pantry",
        addedFromRecipe: recipe.title,
      });
    }
    showToast({
      title: `Added ${missingIngredients.length} missing ingredient${
        missingIngredients.length > 1 ? "s" : ""
      } to shopping list`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Link
        href="/recipes"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#777777] hover:text-[#1B1B1B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to recipes
      </Link>

      {/* Hero Card */}
      <div className="rounded-3xl ft-glass-card overflow-hidden shadow-md">
        <div className="relative h-64 sm:h-80 bg-[#ECEAE7]">
          <img
            src={recipe.image}
            alt={recipe.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B1B]/80 via-[#1B1B1B]/20 to-transparent" />
          <div className="absolute bottom-6 inset-x-6 text-white space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[#E41D2D] px-3 py-1">
                {recipe.mealCategory}
              </span>
              {expiringIngredientsUsed.length > 0 && (
                <span className="rounded-full bg-white/20 backdrop-blur px-3 py-1">
                  Uses expiring:{" "}
                  {expiringIngredientsUsed.map((i) => i.name).join(", ")}
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {recipe.title}
            </h1>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEAE7] pb-6">
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#1B1B1B]">
              <span className="inline-flex items-center gap-2 font-semibold">
                <Clock className="h-4 w-4 text-[#E41D2D]" />
                {recipe.cookingTimeMinutes} mins
              </span>
              <span className="inline-flex items-center gap-2 font-semibold">
                <ChefHat className="h-4 w-4 text-[#E41D2D]" />
                {recipe.difficulty}
              </span>
              <span className="inline-flex items-center gap-2 font-semibold">
                <Users className="h-4 w-4 text-[#E41D2D]" />
                {recipe.servings} servings
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => toggleSaveRecipe(recipe.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isSaved
                    ? "border-[#1B1B1B] bg-[#1B1B1B] text-white"
                    : "border-[#ECEAE7] bg-white text-[#1B1B1B] hover:bg-[#F7F5F2]"
                }`}
              >
                <Bookmark className="h-4 w-4" />
                {isSaved ? "Saved" : "Save Recipe"}
              </button>

              {missingIngredients.length > 0 && (
                <button
                  type="button"
                  onClick={handleAddMissing}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-4 py-2.5 text-sm font-semibold text-[#1B1B1B] hover:bg-[#ECEAE7]"
                >
                  <ShoppingBasket className="h-4 w-4 text-[#E41D2D]" />
                  Add {missingIngredients.length} Missing
                </button>
              )}

              <Link
                href={`/cook/${recipe.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#C81929] shadow-sm transition-colors"
              >
                <ChefHat className="h-4 w-4" />
                Start Cooking
              </Link>
            </div>
          </div>

          <p className="text-base text-[#777777] leading-relaxed">
            {recipe.description}
          </p>

          {/* Ingredients Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#397A52]/8 border border-[#397A52]/20 p-5 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#2A5E3E] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Available in Your Kitchen ({availableIngredients.length})
              </h2>
              <ul className="space-y-2">
                {availableIngredients.map((ing) => (
                  <li
                    key={ing.name}
                    className="flex items-center justify-between text-sm text-[#1B1B1B]"
                  >
                    <span className="font-medium">{ing.name}</span>
                    <span className="font-mono text-xs text-[#777777]">
                      {ing.quantity} {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#F7F5F2] border border-[#ECEAE7] p-5 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#777777] flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[#E7A33E]" />
                Missing Ingredients ({missingIngredients.length})
              </h2>
              {missingIngredients.length === 0 ? (
                <p className="text-sm text-[#397A52] font-medium">
                  You have every required ingredient on hand!
                </p>
              ) : (
                <ul className="space-y-2">
                  {missingIngredients.map((ing) => (
                    <li
                      key={ing.name}
                      className="flex items-center justify-between text-sm text-[#1B1B1B]"
                    >
                      <span className="font-medium">{ing.name}</span>
                      <span className="font-mono text-xs text-[#777777]">
                        {ing.quantity} {ing.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Steps Preview */}
          <div className="space-y-4 pt-2">
            <h2 className="text-xl font-bold text-[#1B1B1B]">Preparation Steps</h2>
            <ol className="space-y-3">
              {recipe.steps.map((step) => (
                <li
                  key={step.stepNumber}
                  className="flex gap-4 rounded-2xl border border-[#ECEAE7] bg-[#F7F5F2]/50 p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B1B1B] text-xs font-bold text-white font-mono">
                    {step.stepNumber}
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm text-[#1B1B1B] leading-relaxed">
                      {step.instruction}
                    </p>
                    {step.durationMinutes ? (
                      <p className="text-xs font-mono text-[#777777]">
                        ~{step.durationMinutes} min
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
