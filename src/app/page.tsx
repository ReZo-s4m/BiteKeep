"use client";

import React, { useEffect, useMemo, useState, useRef } from "react";
import FreshTrackHero from "@/components/FreshTrackHero";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  ArrowRight,
  Clock,
  CheckCircle2,
  Sparkles,
  ChefHat,
  Send,
  Zap,
  Leaf,
  TrendingDown,
  Star,
  Flame,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import {
  daysUntilExpiry,
  scoreRecipesByInventory,
} from "@/lib/kitchen-utils";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { TaglineReveal } from "@/components/TaglineReveal";
import BlurText from "@/components/BlurText";
import CountUp from "@/components/CountUp";
import AnimatedContent from "@/components/AnimatedContent";
import { ZeroWasteStreakCard } from "@/components/ZeroWasteStreakCard";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateStorage,
  translateUnit,
  translateRecipeTitle,
  translateRecipeDesc,
  translateMealSlot,
  translateExpiryStatus,
} from "@/lib/i18n";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// 
function FloatingOrb({
  delay,
  size,
  color,
  x,
  y,
}: {
  delay: number;
  size: number;
  color: string;
  x: string;
  y: string;
}) {
  return (
    <motion.div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        filter: "blur(40px)",
        pointerEvents: "none",
        zIndex: 0,
      }}
      animate={{
        y: [0, -30, 0, 20, 0],
        x: [0, 10, -8, 5, 0],
        scale: [1, 1.08, 0.96, 1.04, 1],
        opacity: [0.35, 0.55, 0.3, 0.5, 0.35],
      }}
      transition={{
        duration: 8 + delay * 1.5,
        ease: "easeInOut",
        repeat: Infinity,
        delay,
      }}
    />
  );
}

// 
function FeaturePill({
  icon: Icon,
  text,
  delay,
}: {
  icon: React.ElementType;
  text: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.4rem",
        padding: "0.4rem 0.85rem",
        borderRadius: "9999px",
        background: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.9)",
        fontSize: "0.72rem",
        fontWeight: 700,
        color: "#1B1B1B",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        whiteSpace: "nowrap",
      }}
    >
      <Icon style={{ width: 13, height: 13, color: "#E41D2D" }} />
      {text}
    </motion.div>
  );
}

// 
const TICKER_ITEMS = [
  "🍓 Berry / Rose Gelato & Fresh Berries",
  "🥑 Pistachio / Cream & Farm Crisp Greens",
  "🥭 Mango / Passion & Ripe Fruit Radar",
  "🍫 Dark Choc / Hazelnut & Pantry Essentials",
  "🫐 Blueberry / Lavender & Zero Waste Cooking",
  "🎙️ Voice Entry: 'I bought 1L milk, 4 tomatoes, 6 eggs'",
  "✨ AI Kitchen Pairing Active",
];

function MarqueeTicker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      style={{
        overflow: "hidden",
        width: "100%",
        background:
          "linear-gradient(90deg, #1B1B1B 0%, #2a2a2a 50%, #1B1B1B 100%)",
        borderRadius: "1rem",
        padding: "0.65rem 0",
      }}
    >
      <motion.div
        style={{ display: "flex", gap: "3rem", width: "max-content" }}
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 24, ease: "linear", repeat: Infinity }}
      >
        {items.map((item, i) => (
          <span
            key={i}
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "rgba(255,255,255,0.85)",
              whiteSpace: "nowrap",
              letterSpacing: "0.04em",
            }}
          >
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// 
function RecipeCardMotion({
  recipe,
  availableIngredients,
  missingIngredients,
  expiringIngredientsUsed,
  idx,
}: {
  recipe: {
    id: string;
    image: string;
    title: string;
    description: string;
    cookingTimeMinutes: number;
  };
  availableIngredients: Array<{ name: string }>;
  missingIngredients: Array<{ name: string }>;
  expiringIngredientsUsed: Array<{ name: string }>;
  idx: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.5,
        delay: 0.1 * idx,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ scale: 1.01, x: 2 }}
    >
      <Link
        href={`/recipes/${recipe.id}`}
        style={{ textDecoration: "none" }}
        className="group flex flex-col sm:flex-row gap-4 rounded-2xl ft-glass-card p-4 hover:border-white hover:shadow-[0_16px_40px_rgba(0,0,0,0.09)] transition-all"
      >
        <div className="sm:w-44 h-36 sm:h-auto rounded-xl overflow-hidden bg-[#ECEAE7] shrink-0">
          <motion.img
            src={recipe.image}
            alt={recipe.title}
            className="h-full w-full object-cover"
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="flex-1 py-1 flex flex-col justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#777777]">
                <Clock className="h-3.5 w-3.5" />
                {recipe.cookingTimeMinutes} min
              </span>
              {expiringIngredientsUsed.length > 0 && (
                <motion.span
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  suppressHydrationWarning
                  className="rounded-full bg-[#E41D2D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C81929]"
                >
                  Uses {expiringIngredientsUsed.map((i) => i.name).join(", ")}
                </motion.span>
              )}
            </div>
            <h3 className="text-lg font-bold text-[#1B1B1B] mt-1 group-hover:text-[#E41D2D] transition-colors">
              {recipe.title}
            </h3>
            <p className="text-xs text-[#777777] line-clamp-2 mt-1">
              {recipe.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#ECEAE7] text-xs">
            <div className="flex items-center gap-3">
              <span suppressHydrationWarning className="font-semibold text-[#397A52]">
                {availableIngredients.length} in kitchen
              </span>
              <span suppressHydrationWarning className="text-[#777777]">
                {missingIngredients.length === 0
                  ? "All ingredients ready"
                  : `${missingIngredients.length} missing`}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-[#1B1B1B]">
              <ChefHat className="h-3.5 w-3.5 text-[#E41D2D]" />
              View recipe
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function OverviewPage() {
  const {
    hydrated,
    inventory,
    recipes,
    activities,
    settings,
    activeRescuePlan,
    kitchenMemory,
    openVoiceWithPrompt,
    consumeInventoryItem,
    showToast,
  } = useKitchen();

  const [quickInput, setQuickInput] = useState("");
  const [greeting, setGreeting] = useState("Welcome");
  const [todayFormatted, setTodayFormatted] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setGreeting(getGreeting());
    setTodayFormatted(
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(new Date())
    );
  }, []);

  const expiringItems = useMemo(() => {
    return inventory
      .map((item) => ({ item, days: daysUntilExpiry(item.expiryDate) }))
      .filter((x) => x.days !== null && x.days <= 5)
      .sort((a, b) => (a.days ?? 99) - (b.days ?? 99))
      .slice(0, 4);
  }, [inventory]);

  const attentionCount = useMemo(
    () =>
      inventory.filter((i) => {
        const d = daysUntilExpiry(i.expiryDate);
        return d !== null && d <= 2;
      }).length,
    [inventory]
  );

  const scoredRecipes = useMemo(
    () => scoreRecipesByInventory(recipes, inventory).slice(0, 3),
    [recipes, inventory]
  );

  const nextRescueMeal = useMemo(() => {
    if (!activeRescuePlan) return null;
    return (
      activeRescuePlan.meals.find((m) => m.status === "scheduled") ??
      activeRescuePlan.meals[0] ??
      null
    );
  }, [activeRescuePlan]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) {
      openVoiceWithPrompt("");
      return;
    }
    openVoiceWithPrompt(quickInput.trim());
    setQuickInput("");
  };

  return (
    <div className="space-y-10 pb-8" style={{ position: "relative" }}>
      {/* Section Divider */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: -1,
          overflow: "hidden",
        }}
      >
        <FloatingOrb delay={0} size={320} color="rgba(228,29,45,0.07)" x="70%" y="10%" />
        <FloatingOrb delay={2} size={220} color="rgba(57,122,82,0.08)" x="10%" y="30%" />
        <FloatingOrb delay={4} size={260} color="rgba(231,163,62,0.06)" x="85%" y="55%" />
        <FloatingOrb delay={1} size={190} color="rgba(99,102,241,0.05)" x="20%" y="70%" />
      </div>

      {/* Greeting Header */}
      <div className="pb-1">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1B1B1B]">
          <span suppressHydrationWarning>{greeting}</span>,{" "}
          <span suppressHydrationWarning>{settings.userName}</span>{" "}
          <span className="inline-block origin-[70%_70%] hover:rotate-12 transition-transform cursor-default" aria-hidden="true">
            {"\uD83D\uDC4B"}
          </span>
        </h1>
      </div>

      {/* SECTION 1: Clean Hero */}
      <section>
        <FreshTrackHero>
          {/* Center Area: Clean Copy & Rotating Carousel */}
          <div className="max-w-[600px] space-y-5 my-auto pt-4 pb-2 pointer-events-auto">
            <div className="space-y-3">
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-tight text-balance bg-gradient-to-r from-[#000000] to-[#444444] bg-clip-text text-transparent">
                {getUiTranslations(settings.language).hero.line1}
                <br />
                {getUiTranslations(settings.language).hero.line2}
              </h2>
            </div>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <motion.button
                type="button"
                onClick={() => openVoiceWithPrompt("")}
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#E41D2D] px-5 py-2.5 sm:px-6 sm:py-3 text-sm font-bold text-white shadow-lg hover:bg-[#C81929] transition-colors cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                {getUiTranslations(settings.language).hero.talkCta}
              </motion.button>

              <Link
                href="/kitchen"
                className="inline-flex items-center gap-2 rounded-full bg-[#1B1B1B]/12 hover:bg-[#1B1B1B]/20 backdrop-blur-md border border-black/10 px-5 py-2.5 sm:py-3 text-sm font-bold text-[#1B1B1B] transition-all"
              >
                {getUiTranslations(settings.language).hero.exploreCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            {/* Clean Shady Translucent Quick Input */}
            <form
              onSubmit={handleQuickSubmit}
              className="pt-1 max-w-md"
              aria-label="Quick kitchen voice or text command"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-[#1B1B1B]/[0.06] backdrop-blur-md p-1.5 pl-3.5 shadow-sm focus-within:bg-white/90 focus-within:border-[#E41D2D]/50 transition-all">
                <Mic className="h-4 w-4 text-[#E41D2D] shrink-0" />
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder={getUiTranslations(settings.language).hero.inputPlaceholder}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-[#1B1B1B] placeholder:text-[#555555] focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  aria-label="Send grocery input"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B1B1B] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#333333] transition-all cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </FreshTrackHero>
      </section>

      {/* Section Divider */}
      {activeRescuePlan && (
        <AnimatedContent distance={20} duration={0.5}>
          <div className="rounded-3xl border border-white/90 bg-gradient-to-r from-white/95 via-[#FAF6F0]/90 to-[#F4EEE6]/95 backdrop-blur-2xl p-6 sm:p-7 shadow-[0_12px_36px_rgba(27,27,27,0.05)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E41D2D]/10 px-3 py-1 text-xs font-bold text-[#E41D2D]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Kitchen Rescue Engine
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#1B1B1B]" suppressHydrationWarning>
                  {activeRescuePlan.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#777777]" suppressHydrationWarning>
                  {mounted
                    ? `${activeRescuePlan.progress}% complete · ${activeRescuePlan.meals.filter((m) => m.status === "completed").length} of ${activeRescuePlan.meals.length} meals cooked. Projected to prevent ₹${activeRescuePlan.estimatedSavingsINR} waste.`
                    : "Zero-waste rescue plan active · Loading current progress..."}
                </p>

                {/* Progress bar */}
                <div className="h-2 w-full max-w-md rounded-full bg-[#1B1B1B]/10 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: mounted ? activeRescuePlan.progress / 100 : 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    style={{ originX: 0 }}
                    className="h-full bg-gradient-to-r from-[#E41D2D] to-[#397A52] rounded-full"
                  />
                </div>
              </div>

              {/* Next Planned Meal Card & Direct Link */}
              <div className="flex flex-wrap items-center gap-4">
                {nextRescueMeal && (
                  <div className="flex items-center gap-3 bg-white/80 border border-white/90 rounded-2xl p-3 shadow-xs">
                    <div className="h-12 w-12 rounded-xl bg-[#ECEAE7] overflow-hidden shrink-0">
                      <img
                        src={
                          recipes.find((r) => r.id === nextRescueMeal.recipeId)?.image ||
                          "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80"
                        }
                        alt={nextRescueMeal.recipeTitle}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                        Next Up Â· {nextRescueMeal.mealSlot}
                      </p>
                      <p className="text-xs font-bold text-[#1B1B1B] truncate max-w-[140px]">
                        {nextRescueMeal.recipeTitle}
                      </p>
                      <p className="text-[10px] text-[#397A52] font-semibold">
                        {nextRescueMeal.cookingTimeMinutes}m prep
                      </p>
                    </div>
                  </div>
                )}

                <Link
                  href="/expiring"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#1B1B1B] hover:bg-[#333333] px-5 py-3 text-xs font-bold text-white shadow-sm transition-all active:scale-[0.98]"
                >
                  Open Rescue Hub
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </AnimatedContent>
      )}

      {/* Section Divider */}
      <ZeroWasteStreakCard />

      {/* Section Divider */}
      {/* Section Divider */}
      {/* Section Divider */}
      <AnimatedContent distance={24} duration={0.55}>
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
                Zero-Waste Priority
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
                Use these first
              </h2>
              <p className="text-sm text-[#777777]">
                Let&apos;s make sure nothing in your kitchen goes to waste.
              </p>
            </div>
            <Link
              href="/expiring"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B1B1B] hover:text-[#E41D2D] transition-colors"
            >
              View expiry timeline
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {expiringItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-white/80 bg-white/80 backdrop-blur-xl p-8 text-center shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
            >
              <p className="text-base font-semibold text-[#1B1B1B]">
                Everything is fresh!
              </p>
              <p className="text-sm text-[#777777] mt-1">
                No ingredients are expiring in the next 5 days.
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" suppressHydrationWarning>
              {mounted ? (
                expiringItems.map(({ item }, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.08 * idx,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="group rounded-2xl ft-glass-card overflow-hidden hover:border-white hover:shadow-[0_16px_40px_rgba(0,0,0,0.09)] transition-all flex flex-col"
                  >
                    <div className="relative h-36 bg-[#ECEAE7] overflow-hidden">
                      <motion.img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        whileHover={{ scale: 1.08 }}
                        transition={{ duration: 0.5 }}
                      />
                      <div className="absolute top-3 left-3">
                        <FreshnessBadge
                          expiryDate={item.expiryDate}
                          isEstimated={item.isEstimatedExpiry}
                          compact
                        />
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 suppressHydrationWarning className="font-bold text-base text-[#1B1B1B]">
                            {translateItemName(item.name, settings.language)}
                          </h3>
                          <span suppressHydrationWarning className="font-mono text-xs font-semibold text-[#777777]">
                            {item.quantity} {translateUnit(item.unit, settings.language)}
                          </span>
                        </div>
                        <p suppressHydrationWarning className="text-xs text-[#777777] mt-0.5">
                          {translateStorage(item.storage, settings.language)} &middot; {translateCategory(item.category, settings.language)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#ECEAE7]">
                        <button
                          type="button"
                          onClick={() => {
                            consumeInventoryItem(item.id, 1);
                            showToast({
                              title: `Marked 1 ${item.unit} ${item.name} as used`,
                              variant: "success",
                            });
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F7F5F2] px-2.5 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:bg-[#397A52] hover:text-white transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Used 1
                        </button>
                        <Link
                          href="/recipes"
                          className="inline-flex items-center justify-center rounded-lg border border-[#ECEAE7] px-2.5 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:border-[#E41D2D] hover:text-[#E41D2D] transition-colors"
                        >
                          Cook
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full h-36 flex items-center justify-center rounded-2xl bg-white/40 animate-pulse text-xs text-[#777777]">
                  Loading kitchen inventory...
                </div>
              )}
            </div>
          )}
        </section>
      </AnimatedContent>

      {/* Section Divider */}
      {/* Section Divider */}
      {/* Section Divider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recipe Suggestions */}
        <AnimatedContent distance={20} duration={0.55} className="lg:col-span-7">
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#397A52]">
                  Smart Pairing
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
                  What you can cook today
                </h2>
              </div>
              <Link
                href="/recipes"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B1B1B] hover:text-[#E41D2D]"
              >
                All recipes <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-4" suppressHydrationWarning>
              {mounted ? (
                scoredRecipes.map(
                  (
                    {
                      recipe,
                      availableIngredients,
                      missingIngredients,
                      expiringIngredientsUsed,
                    },
                    idx
                  ) => (
                    <RecipeCardMotion
                      key={recipe.id}
                      recipe={recipe}
                      availableIngredients={availableIngredients}
                      missingIngredients={missingIngredients}
                      expiringIngredientsUsed={expiringIngredientsUsed}
                      idx={idx}
                    />
                  )
                )
              ) : (
                <div className="h-32 flex items-center justify-center rounded-2xl bg-white/40 animate-pulse text-xs text-[#777777]">
                  Loading recipes...
                </div>
              )}
            </div>
          </section>
        </AnimatedContent>

        {/* Assistant CTA + Recent Activity */}
        <AnimatedContent distance={20} duration={0.55} className="lg:col-span-5">
          <section className="space-y-5">
            {/* AI Companion Card */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="rounded-2xl overflow-hidden relative"
              style={{
                background:
                  "linear-gradient(135deg, #1B1B1B 0%, #2D1B1B 60%, #1B1B1B 100%)",
                padding: "1.5rem",
              }}
            >
              {/* Animated mesh gradient */}
              <motion.div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse at 80% 20%, rgba(228,29,45,0.25) 0%, transparent 60%)",
                  pointerEvents: "none",
                }}
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="relative space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
                  <motion.div
                    animate={{ rotate: [0, 20, -20, 0] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                  >
                    <Sparkles className="h-4 w-4" />
                  </motion.div>
                  Kitchen Companion
                </div>
                <h3 className="text-xl font-bold leading-snug text-white">
                  Not sure what to make tonight?
                </h3>
                <p className="text-sm text-white/75 leading-relaxed">
                  Ask FreshTrack what&apos;s expiring, log ingredients you used, or
                  get an instant dinner plan from what you already own.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href="/assistant?q=What+can+I+cook+today%3F"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E41D2D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C81929] transition-colors"
                  >
                    Ask &ldquo;What can I cook today?&rdquo;
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Recent Activity with Warm Frosted Glass */}
            <div className="rounded-2xl ft-glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1B1B1B]">
                  Recent Activity
                </h3>
                <span className="text-xs text-[#777777]">Live log</span>
              </div>

              <div className="space-y-3" suppressHydrationWarning>
                <AnimatePresence>
                  {mounted && activities.slice(0, 5).map((act, idx) => (
                    <motion.div
                      key={act.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.3, delay: 0.05 * idx }}
                      className="flex items-start gap-3 text-sm pb-3 border-b border-[#ECEAE7] last:border-0 last:pb-0"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${act.type === "added"
                          ? "bg-[#397A52]"
                          : act.type === "used" || act.type === "cooked"
                            ? "bg-[#E7A33E]"
                            : "bg-[#777777]"
                          }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#1B1B1B]">
                          {act.message}
                        </p>
                        <p className="text-[11px] text-[#777777]">
                          {act.isSample ? "Sample activity" : "Just now"}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </section>
        </AnimatedContent>
      </div>

      {/* Clean Minimal Footer */}
      <footer className="pt-6 pb-2 border-t border-[#ECEAE7] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#777777]">
        <p className="font-semibold text-[#1B1B1B]">BiteKeep · Keep every bite fresh</p>
        <div className="flex items-center gap-5">
          <Link href="/kitchen" className="hover:text-[#1B1B1B] transition-colors">My Kitchen</Link>
          <Link href="/expiring" className="hover:text-[#1B1B1B] transition-colors">Expiring</Link>
          <Link href="/settings" className="hover:text-[#1B1B1B] transition-colors">Settings</Link>
        </div>
      </footer>
    </div>
  );
}
