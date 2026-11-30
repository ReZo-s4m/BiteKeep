"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Refrigerator,
  Clock,
  UtensilsCrossed,
  MessageSquareText,
  ShoppingBasket,
  BarChart3,
  Bell,
  Settings,
  User,
  Mic,
  Menu,
  X,
  Sparkles,
  Send,
  Trash2,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { daysUntilExpiry } from "@/lib/kitchen-utils";
import { generateWhatsAppExpiryAlertMessage, generateWhatsAppUrl } from "@/lib/whatsapp";
import { LANGUAGE_OPTIONS, getLanguageShort, getUiTranslations } from "@/lib/i18n";
import { VoiceGroceryModal } from "@/components/VoiceGroceryModal";
import { SmartKitchenInputModal } from "@/components/SmartKitchenInputModal";
import { AiCopilotDrawer } from "@/components/AiCopilotDrawer";
import ShapeGrid, { ShapeGridShape } from "@/components/ShapeGrid";
import Strands from "@/components/ui/Strands";

const PRIMARY_NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/kitchen", label: "My Kitchen", icon: Refrigerator },
  { href: "/expiring", label: "Expiring", icon: Clock },
  { href: "/recipes", label: "Recipes", icon: UtensilsCrossed },
  { href: "/shopping", label: "Shopping", icon: ShoppingBasket },
];

const SECONDARY_NAV = [
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/notifications", label: "Alerts", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/profile", label: "Profile", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    inventory,
    activities,
    settings,
    openVoiceWithPrompt,
    isVoiceModalOpen,
    setIsVoiceModalOpen,
    updateSettings,
    showToast,
    backendStatus,
    isCopilotOpen,
    setIsCopilotOpen,
    copilotInitialPrompt,
  } = useKitchen();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isDraggingRef = useRef(false);
  const ui = getUiTranslations(settings.language);

  useEffect(() => {
    setMounted(true);
  }, []);

  const expiringItemsList = inventory.filter((item) => {
    const d = daysUntilExpiry(item.expiryDate);
    return d !== null && d <= 3;
  });
  const expiringCount = expiringItemsList.length;

  const autoRemovedAlerts = activities.filter(
    (a) => a.type === "removed" && a.message.includes("Expired & auto-removed:")
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Route-matched ShapeGrid theme for cohesive visual personality across pages
  const gridTheme: {
    shape: ShapeGridShape;
    hoverColor: string;
    lineColor: string;
  } = (() => {
    if (pathname.startsWith("/kitchen")) {
      return {
        shape: "hexagon",
        hoverColor: "#397A52",
        lineColor: "rgba(57, 122, 82, 0.11)",
      };
    }
    if (pathname.startsWith("/expiring")) {
      return {
        shape: "diamond",
        hoverColor: "#D97706",
        lineColor: "rgba(217, 119, 6, 0.11)",
      };
    }
    if (pathname.startsWith("/recipes")) {
      return {
        shape: "circle",
        hoverColor: "#E41D2D",
        lineColor: "rgba(228, 29, 45, 0.09)",
      };
    }
    if (pathname.startsWith("/assistant")) {
      return {
        shape: "hexagon",
        hoverColor: "#7C3AED",
        lineColor: "rgba(124, 58, 237, 0.10)",
      };
    }
    if (pathname.startsWith("/shopping")) {
      return {
        shape: "square",
        hoverColor: "#059669",
        lineColor: "rgba(5, 150, 105, 0.10)",
      };
    }
    if (pathname.startsWith("/insights")) {
      return {
        shape: "triangle",
        hoverColor: "#2563EB",
        lineColor: "rgba(37, 99, 235, 0.10)",
      };
    }
    return {
      shape: "tile",
      hoverColor: "#E41D2D",
      lineColor: "rgba(27, 27, 27, 0.085)",
    };
  })();

  return (
    <div className="min-h-screen flex bg-transparent text-[#1B1B1B] relative">
      {/* Global Interactive ShapeGrid Background (All Pages) */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        <ShapeGrid
          shape={gridTheme.shape}
          direction="diagonal"
          lineColor={gridTheme.lineColor}
          hoverColor={gridTheme.hoverColor}
          hoverFillColor={gridTheme.hoverColor}
          fillOpacity={0.14}
          cellSize={46}
          lineWidth={1}
          speed={0.35}
          radius={1.8}
          trail={0.65}
          glow={0.35}
          twinkle={0.28}
          fade={0.75}
          clickCascade={true}
          intro={true}
          opacity={0.9}
        />
      </div>

      {/* Main Content Area — Full Width Gen-Z Floating Layout */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 pb-24 lg:pb-8">
        {/* Gen-Z Floating Frosted-Glass Pill Navbar */}
        <header className="sticky top-3 z-30 w-full max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex h-14 items-center justify-between gap-3 rounded-full border border-white/85 bg-white/75 backdrop-blur-2xl px-3 sm:px-4 shadow-[0_10px_32px_rgba(27,27,27,0.06)]">
            {/* Brand: BiteKeep + Generated Logo */}
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <img
                src="/bitekeep-logo.jpg"
                alt="BiteKeep Logo"
                className="h-9 w-9 rounded-full object-cover shadow-xs border border-black/5 group-hover:scale-105 transition-transform"
              />
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-base sm:text-lg text-[#1B1B1B]">
                  BiteKeep
                </span>
                <span className="hidden xl:inline-flex h-2 w-2 rounded-full bg-[#397A52]" />
              </div>
            </Link>

            {/* Center: Animated Pill Navigation Tabs (Desktop) */}
            <nav
              className="hidden lg:flex items-center gap-1 rounded-full bg-[#1B1B1B]/5 p-1 border border-black/5"
              aria-label="Main Navigation"
            >
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "text-white"
                        : "text-[#1B1B1B]/75 hover:text-[#1B1B1B]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="genz-nav-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#1B1B1B] shadow-sm -z-10"
                      />
                    )}
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        active ? "text-white" : "text-[#777777]"
                      }`}
                    />
                    <span>
                      {item.href === "/"
                        ? ui.nav.overview
                        : item.href === "/kitchen"
                        ? ui.nav.kitchen
                        : item.href === "/expiring"
                        ? ui.nav.expiring
                        : item.href === "/recipes"
                        ? ui.nav.recipes
                        : item.href === "/shopping"
                        ? ui.nav.shopping
                        : item.label}
                    </span>
                    {item.href === "/expiring" && mounted && expiringCount > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                          active
                            ? "bg-[#E41D2D] text-white"
                            : "bg-[#E41D2D]/15 text-[#E41D2D]"
                        }`}
                      >
                        {expiringCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Language Pill, Quick Action Pills & System Shortcuts */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Multi-Language Dropdown Selector */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLangMenuOpen((prev) => !prev)}
                  title="Choose Language"
                  className="inline-flex items-center gap-1 rounded-full bg-[#1B1B1B]/5 hover:bg-[#1B1B1B]/10 border border-black/5 px-2.5 py-1.5 text-[11px] font-bold text-[#1B1B1B] transition-colors cursor-pointer"
                >
                  <span>🌐</span>
                  <span>{getLanguageShort(settings.language)}</span>
                </button>

                <AnimatePresence>
                  {langMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setLangMenuOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-10 z-50 w-44 rounded-2xl bg-white border border-[#E5E0D8] shadow-xl p-1.5 space-y-0.5"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => {
                          const selected = (settings.language || "English") === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                updateSettings({
                                  language: opt.value,
                                  defaultMessageFormat:
                                    opt.value === "Telugu"
                                      ? "store_telugu"
                                      : opt.value === "Hinglish"
                                      ? "store_hinglish"
                                      : "store_english",
                                });
                                setLangMenuOpen(false);
                                showToast({
                                  title: `Language set to ${opt.nativeLabel}`,
                                  variant: "info",
                                });
                              }}
                              className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#1B1B1B] text-white"
                                  : "text-[#1B1B1B] hover:bg-[#FAF6F0]"
                              }`}
                            >
                              <span>{opt.nativeLabel}</span>
                              {selected && <span className="text-[10px]">✓</span>}
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => openVoiceWithPrompt("")}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E41D2D] to-[#FF5252] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm cursor-pointer"
              >
                <Mic className="h-3.5 w-3.5" />
                <span>{ui.nav.speak}</span>
              </motion.button>

              <div className="flex items-center gap-1 rounded-full bg-[#1B1B1B]/5 p-1 border border-black/5 relative">
                <Link
                  href="/insights"
                  title="Insights"
                  className={`hidden lg:inline-flex rounded-full p-1.5 transition-colors ${
                    isActive("/insights")
                      ? "bg-[#1B1B1B] text-white"
                      : "text-[#777777] hover:text-[#1B1B1B] hover:bg-white/60"
                  }`}
                >
                  <BarChart3 className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((prev) => !prev)}
                  title="Notifications"
                  aria-label="Toggle Notifications"
                  className={`relative rounded-full p-1.5 transition-colors cursor-pointer ${
                    notificationsOpen
                      ? "bg-[#1B1B1B] text-white"
                      : "text-[#777777] hover:text-[#1B1B1B] hover:bg-white/60"
                  }`}
                >
                  <Bell className="h-4 w-4" />
                  {mounted && (expiringCount > 0 || autoRemovedAlerts.length > 0) && (
                    <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#E41D2D]" />
                  )}
                </button>
                <Link
                  href="/settings"
                  title="Settings"
                  className={`hidden lg:inline-flex rounded-full p-1.5 transition-colors ${
                    isActive("/settings")
                      ? "bg-[#1B1B1B] text-white"
                      : "text-[#777777] hover:text-[#1B1B1B] hover:bg-white/60"
                  }`}
                >
                  <Settings className="h-4 w-4" />
                </Link>

                {/* Notifications Popover Dialog */}
                <AnimatePresence>
                  {notificationsOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setNotificationsOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-2xl bg-white border border-[#E5E0D8] shadow-2xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-[#ECEAE7] pb-2.5">
                          <div className="flex items-center gap-2">
                            <Bell className="h-4 w-4 text-[#E41D2D]" />
                            <h3 className="text-sm font-bold text-[#1B1B1B]">
                              Kitchen Notifications
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNotificationsOpen(false)}
                            className="rounded-lg p-1 text-[#777777] hover:bg-black/5 hover:text-[#1B1B1B]"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="max-h-72 overflow-y-auto space-y-2.5 pr-0.5">
                          {expiringCount > 0 ? (
                            <div className="rounded-xl bg-[#FFF8F6] border border-[#E41D2D]/20 p-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#E41D2D] flex items-center gap-1.5">
                                  <Clock className="h-3.5 w-3.5" />
                                  {expiringCount} Expiring Soon
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const msg = generateWhatsAppExpiryAlertMessage(
                                      expiringItemsList,
                                      settings.householdName
                                    );
                                    const url = generateWhatsAppUrl(
                                      settings.kiranaPhoneNumber || "",
                                      msg
                                    );
                                    window.open(url, "_blank", "noopener,noreferrer");
                                    showToast({ title: "Opening WhatsApp Alert", variant: "success" });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#E41D2D] text-white px-2 py-1 text-[10px] font-bold hover:bg-[#C81929] cursor-pointer"
                                >
                                  <Send className="h-2.5 w-2.5" />
                                  Alert via WhatsApp
                                </button>
                              </div>
                              <p className="text-xs text-[#555555]">
                                {expiringItemsList
                                  .slice(0, 4)
                                  .map((i) => i.name)
                                  .join(", ")}
                                {expiringCount > 4 ? ` +${expiringCount - 4} more` : ""}
                              </p>
                              <Link
                                href="/expiring"
                                onClick={() => setNotificationsOpen(false)}
                                className="inline-block text-[11px] font-bold text-[#1B1B1B] underline"
                              >
                                Rescue these items →
                              </Link>
                            </div>
                          ) : (
                            <div className="rounded-xl bg-[#FAF6F0] p-3 text-xs text-[#555555]">
                              All pantry items are in good condition!
                            </div>
                          )}

                          {autoRemovedAlerts.length > 0 && (
                            <div className="rounded-xl bg-[#FAF6F0] border border-[#E5E0D8] p-3 space-y-1.5">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B1B1B]">
                                <Trash2 className="h-3.5 w-3.5 text-[#D66B5D]" />
                                Auto-Removed (&gt;2 days expired)
                              </div>
                              <ul className="space-y-1">
                                {autoRemovedAlerts.slice(0, 3).map((a) => (
                                  <li key={a.id} className="text-[11px] text-[#555555]">
                                    • {a.message.replace("Expired & auto-removed: ", "")}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-[#ECEAE7] flex items-center justify-between text-xs">
                          <Link
                            href="/notifications"
                            onClick={() => setNotificationsOpen(false)}
                            className="font-bold text-[#397A52] hover:underline"
                          >
                            Manage Preferences →
                          </Link>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/profile"
                title={`${settings.householdName} (${settings.userName})`}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B1B1B] text-white text-[11px] font-extrabold shadow-xs hover:scale-105 transition-transform"
              >
                {settings.userName.slice(0, 2).toUpperCase()}
              </Link>

              <button
                type="button"
                aria-label="Open menu"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-full p-2 text-[#1B1B1B] hover:bg-black/5"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8"
        >
          {children}
        </main>
      </div>

      {/* Gen-Z Floating Dark Capsule Bottom Dock (Mobile) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-30 rounded-full border border-white/15 bg-[#1B1B1B]/95 backdrop-blur-2xl px-3 shadow-2xl"
      >
        <div className="grid grid-cols-5 items-center h-14 text-white">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
              pathname === "/" ? "text-[#FF6B6B]" : "text-white/70"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Home
          </Link>
          <Link
            href="/kitchen"
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
              pathname.startsWith("/kitchen") ? "text-[#FF6B6B]" : "text-white/70"
            }`}
          >
            <Refrigerator className="h-4 w-4" />
            Kitchen
          </Link>
          <div className="flex justify-center">
            <button
              type="button"
              aria-label="Talk to your kitchen"
              onClick={() => openVoiceWithPrompt("")}
              className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-[#E41D2D] to-[#FF6B6B] text-white shadow-lg border-4 border-[#FAF6F0] active:scale-95 transition-transform"
            >
              <Mic className="h-5 w-5" />
            </button>
          </div>
          <Link
            href="/expiring"
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
              pathname.startsWith("/expiring") ? "text-[#FF6B6B]" : "text-white/70"
            }`}
          >
            <Clock className="h-4 w-4" />
            Expiring
          </Link>
          <button
            type="button"
            onClick={() => setIsCopilotOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
              isCopilotOpen ? "text-[#FF6B6B]" : "text-white/70"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Byte AI
          </button>
        </div>
      </nav>

      {/* Mobile Drawer for Secondary Routes */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#1B1B1B]/40"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-80 max-w-[88vw] bg-[#F4EEE6]/92 backdrop-blur-2xl border-l border-white/60 h-full p-6 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src="/bitekeep-logo.jpg"
                      alt="BiteKeep"
                      className="h-7 w-7 rounded-lg object-cover"
                    />
                    <span className="heading-6 text-[#1B1B1B]">BiteKeep</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-full hover:bg-white/60 transition-colors duration-300 ft-ease focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-1">
                  {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: Math.min(0.4, idx * 0.06),
                          duration: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 title-4 transition-colors duration-300 ft-ease focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none ${isActive(item.href)
                            ? "bg-[#E41D2D]/12 text-[#C81929] font-semibold"
                            : "text-[#1B1B1B] hover:bg-white/60"
                            }`}
                        >
                          <Icon className="h-4 w-4" />
                          {item.href === "/"
                            ? ui.nav.overview
                            : item.href === "/kitchen"
                            ? ui.nav.kitchen
                            : item.href === "/expiring"
                            ? ui.nav.expiring
                            : item.href === "/recipes"
                            ? ui.nav.recipes
                            : item.href === "/shopping"
                            ? ui.nav.shopping
                            : item.label}
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[#777777]">
                Your kitchen remembers. You just talk.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Smart Kitchen Input Modal (Unified 6-Mode Intake: Camera, Video, Gallery, Receipt, Voice, Manual) */}
      <SmartKitchenInputModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      {/* Draggable Floating Byte AI Agent Blob */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.12}
        onDragStart={() => {
          isDraggingRef.current = true;
        }}
        onDragEnd={() => {
          setTimeout(() => {
            isDraggingRef.current = false;
          }, 120);
        }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-20 lg:bottom-7 right-4 sm:right-7 z-40 cursor-grab active:cursor-grabbing select-none"
      >
        <button
          type="button"
          onClick={() => {
            if (!isDraggingRef.current) {
              setIsCopilotOpen(true);
            }
          }}
          className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#1B1B1B] via-[#2D2220] to-[#1B1B1B] text-white p-2 sm:px-4 sm:py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.35)] border-2 border-white/20 hover:border-[#E41D2D]/60 transition-all cursor-pointer group backdrop-blur-xl"
          aria-label="Open Byte AI Agent"
          title="Drag me anywhere! Click to talk with Byte AI"
        >
          {/* Animated React Bits Strands WebGL2 Byte AI Logo */}
          <div className="relative h-9 w-9 rounded-full overflow-hidden shrink-0">
            <Strands energy={0.75} glassSize={1.1} speed={1.1} />
          </div>

          <div className="flex flex-col text-left pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black tracking-tight text-white">Byte AI</span>
              <span className="flex h-1.5 w-1.5 rounded-full bg-[#397A52] animate-pulse" />
            </div>
            <span className="hidden sm:inline-block text-[10px] font-semibold text-white/70">
              Bite Copilot
            </span>
          </div>
        </button>
      </motion.div>

      {/* Global Contextual AI Copilot Drawer */}
      <AiCopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        initialPrompt={copilotInitialPrompt}
      />
    </div>
  );
}
