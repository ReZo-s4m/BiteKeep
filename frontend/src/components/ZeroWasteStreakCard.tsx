"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingDown, Share2, UtensilsCrossed, Leaf } from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { generateWhatsAppUrl } from "@/lib/whatsapp";

interface ZeroWasteStreakCardProps {
  className?: string;
}

export function ZeroWasteStreakCard({ className = "" }: ZeroWasteStreakCardProps) {
  const { kitchenMemory, inventory, showToast } = useKitchen();

  const savingsINR = kitchenMemory.monthlyEstimatedSavingsINR ?? 1450;
  const cookedMeals = kitchenMemory.totalCookedMealsCount ?? 0;

  const handleShareOnWhatsApp = () => {
    const formattedINR = savingsINR.toLocaleString("en-IN");
    const text = [
      `🌿 Saved ₹${formattedINR} on groceries this month with BiteKeep!`,
      `🍳 ${cookedMeals} home-cooked meals made using ingredients before they expired.`,
      "",
      "Stop guessing what sits behind the milk.",
    ].join("\n");
    const url = generateWhatsAppUrl("", text);
    window.open(url, "_blank", "noopener,noreferrer");
    showToast({
      title: "Opening WhatsApp",
      description: "Sharing your monthly kitchen savings summary.",
      variant: "success",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-3xl ft-glass-card p-5 sm:p-6 shadow-sm border border-white/80 bg-white/80 space-y-4 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#397A52]/10 text-[#397A52] border border-[#397A52]/20">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1B1B1B]">
              Monthly Kitchen Impact
            </h3>
            <p className="text-xs text-[#777777]">
              Real savings from cooking what you already have
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleShareOnWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEAE7] bg-white hover:bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-[#1B1B1B] shadow-2xs transition-colors cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5 text-[#397A52]" />
          Share Summary
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#FAF6F0] border border-[#ECEAE7]/80 p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            <span>Saved This Month</span>
            <TrendingDown className="h-4 w-4 text-[#397A52]" />
          </div>
          <div className="flex items-baseline gap-1.5" suppressHydrationWarning>
            <span className="text-2xl font-bold text-[#397A52]" suppressHydrationWarning>
              ₹{savingsINR.toLocaleString("en-IN")}
            </span>
            <span className="text-xs font-medium text-[#777777]">(Rs.)</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#ECEAE7]/80 p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            <span>Meals Cooked</span>
            <UtensilsCrossed className="h-4 w-4 text-[#1B1B1B]" />
          </div>
          <div className="flex items-baseline gap-1.5" suppressHydrationWarning>
            <span className="text-2xl font-bold text-[#1B1B1B]" suppressHydrationWarning>
              {cookedMeals}
            </span>
            <span className="text-xs font-medium text-[#777777]">
              rescued recipes
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#ECEAE7]/80 p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            <span>Active Pantry</span>
            <Leaf className="h-4 w-4 text-[#397A52]" />
          </div>
          <div className="flex items-baseline gap-1.5" suppressHydrationWarning>
            <span className="text-2xl font-bold text-[#1B1B1B]" suppressHydrationWarning>
              {inventory.length}
            </span>
            <span className="text-xs font-medium text-[#777777]">
              items tracked
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
