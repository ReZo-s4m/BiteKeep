"use client";

import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Plus,
  Mic,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  CheckCircle2,
  Minus,
  X,
  Sparkles,
  Save,
  Clock,
  Flame,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import type { Category, InventoryItem, StorageLocation } from "@/lib/schemas";
import { daysUntilExpiry } from "@/lib/kitchen-utils";
import { isoDateOffset } from "@/lib/sample-data";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import JellyRadio from "@/components/JellyRadio";
import StylishSelect, { type SelectOption } from "@/components/StylishSelect";
import {
  getUiTranslations,
  translateItemName,
  translateCategory,
  translateStorage,
  translateUnit,
  translateExpiryStatus,
} from "@/lib/i18n";

const EXPIRY_OPTIONS: SelectOption[] = [
  { value: "All", label: "Expiry: All" },
  { value: "Expiring Soon", label: "Expiring Soon (≤ 4d)", badge: "Urgent" },
  { value: "Fresh", label: "Fresh (> 4d)", badge: "Safe" },
  { value: "Unspecified", label: "Unspecified" },
];

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat",
  "Grains",
  "Pantry",
  "Other",
];

const STORAGES: ("All" | StorageLocation)[] = [
  "All",
  "Refrigerator",
  "Freezer",
  "Pantry",
];

const KITCHEN_CATEGORY_OPTIONS: SelectOption[] = CATEGORIES.filter((c) => c !== "All").map((c) => ({
  value: c,
  label: c,
}));

const KITCHEN_STORAGE_OPTIONS: SelectOption[] = STORAGES.filter((s) => s !== "All").map((s) => ({
  value: s,
  label: s,
}));

// ─── Unique High-Contrast Freshness Life Gauge (Compact & Legible) ────────────
function FreshnessLifeGauge({ expiryDate, lang }: { expiryDate: string | null; lang?: string }) {
  const days = daysUntilExpiry(expiryDate);

  let activeSegments = 0;
  let statusText = "Open Date";
  let statusColor = "#9CA3AF";
  let bgGradient = "from-gray-500 to-gray-700";
  let icon = <Clock className="w-3 h-3 text-gray-400" />;

  if (days !== null) {
    if (days < 0) {
      activeSegments = 0;
      statusText = "EXPIRED";
      statusColor = "#EF4444";
      bgGradient = "from-red-600 to-red-800";
      icon = <ShieldAlert className="w-3 h-3 text-red-400" />;
    } else if (days <= 2) {
      activeSegments = Math.max(1, days);
      statusText = days === 0 ? "EXP TODAY" : `${days}D CRITICAL`;
      statusColor = "#EF4444";
      bgGradient = "from-red-500 to-rose-600";
      icon = <Flame className="w-3 h-3 text-red-500 animate-pulse" />;
    } else if (days <= 4) {
      activeSegments = 3;
      statusText = `${days}D USE SOON`;
      statusColor = "#F59E0B";
      bgGradient = "from-amber-400 to-amber-600";
      icon = <Clock className="w-3 h-3 text-amber-400" />;
    } else if (days <= 6) {
      activeSegments = 4;
      statusText = `${days}D FRESH`;
      statusColor = "#10B981";
      bgGradient = "from-emerald-400 to-emerald-600";
      icon = <ShieldCheck className="w-3 h-3 text-emerald-400" />;
    } else {
      activeSegments = 5;
      statusText = `${days}D PEAK`;
      statusColor = "#059669";
      bgGradient = "from-green-400 to-emerald-600";
      icon = <Sparkles className="w-3 h-3 text-emerald-300" />;
    }
  }

  return (
    <div className="bg-[#151413]/90 backdrop-blur-md text-white px-3 py-2 rounded-xl border border-white/10 shadow-sm space-y-1.5">
      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
        <span className="flex items-center gap-1.5">
          {icon}
          <span style={{ color: statusColor }}>{statusText}</span>
        </span>
        <span className="font-mono text-[9px] text-white/70 font-bold">
          {days === null ? "—" : days < 0 ? "Past" : `${days}d left`}
        </span>
      </div>

      {/* 5-Segment Illuminated Life Bar */}
      <div className="grid grid-cols-5 gap-1 h-2 w-full bg-white/10 rounded-full p-0.5 overflow-hidden">
        {[1, 2, 3, 4, 5].map((seg) => {
          const isFilled = seg <= activeSegments;
          return (
            <div
              key={seg}
              className={`h-full rounded-xs transition-all duration-300 ${
                isFilled
                  ? `bg-gradient-to-r ${bgGradient} shadow-[0_0_8px_rgba(255,255,255,0.4)]`
                  : "bg-white/10"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Nutritional & Culinary Benefits Generator ────────────────────────────────
function getFoodNutritionalBenefits(name: string, category: string): {
  headline: string;
  perks: string[];
  storageTip: string;
} {
  const n = name.toLowerCase();
  if (n.includes("spinach") || n.includes("green") || n.includes("kale")) {
    return {
      headline: "Power Greens",
      perks: ["Iron & Vit K", "Anti-inflammatory"],
      storageTip: "Paper towel in crisper drawer",
    };
  }
  if (n.includes("tomato")) {
    return {
      headline: "Lycopene Rich",
      perks: ["High Vit C", "Cell protector"],
      storageTip: "Stem-down at cool room temp",
    };
  }
  if (n.includes("milk") || n.includes("dairy")) {
    return {
      headline: "Calcium & Protein",
      perks: ["Bone strength", "Vit D fortified"],
      storageTip: "Middle fridge shelf, not the door",
    };
  }
  if (n.includes("paneer") || n.includes("cheese") || n.includes("tofu")) {
    return {
      headline: "High Protein",
      perks: ["Muscle fuel", "Low GI score"],
      storageTip: "Submerge in fresh water daily",
    };
  }
  if (n.includes("egg")) {
    return {
      headline: "Complete Protein",
      perks: ["Choline for brain", "Lutein for eyes"],
      storageTip: "Carton on central fridge shelf",
    };
  }
  if (
    n.includes("banana") ||
    n.includes("fruit") ||
    n.includes("apple") ||
    n.includes("mango")
  ) {
    return {
      headline: "Natural Energy",
      perks: ["Potassium rich", "Prebiotic fiber"],
      storageTip: "Keep dry to slow ripening",
    };
  }
  if (n.includes("onion") || n.includes("garlic")) {
    return {
      headline: "Immunity Boost",
      perks: ["Allicin & Quercetin", "Prebiotic ally"],
      storageTip: "Dark, ventilated basket",
    };
  }
  if (category === "Vegetables") {
    return {
      headline: "Fiber & Nutrients",
      perks: ["Digestive health", "Low calorie density"],
      storageTip: "Crisper with medium humidity",
    };
  }
  if (category === "Fruits") {
    return {
      headline: "Antioxidants",
      perks: ["Hydration support", "Flavonoids"],
      storageTip: "Cool, dry space; chill when ripe",
    };
  }
  if (category === "Meat") {
    return {
      headline: "Essential Amino Acids",
      perks: ["Iron & B12 booster", "High satiety"],
      storageTip: "Bottom shelf in airtight tray",
    };
  }
  return {
    headline: "Pantry Staple",
    perks: ["Versatile cooking base", "Zero waste"],
    storageTip: "Airtight container, no direct sun",
  };
}

// ─── Medium Accessible Kitchen Item Card ─────────────────────────────────────
function KitchenInteractiveCard({
  item,
  isEditing,
  onOpenEdit,
  onConsume,
}: {
  item: InventoryItem;
  isEditing: boolean;
  onOpenEdit: () => void;
  onConsume: () => void;
}) {
  const { settings } = useKitchen();
  const lang = settings?.language;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{
        opacity: isEditing ? 0.55 : 1,
        scale: isEditing ? 0.96 : 1,
      }}
      exit={{ opacity: 0, scale: 0.94 }}
      whileHover={
        isEditing
          ? undefined
          : {
              scale: 1.015,
              y: -2,
              boxShadow: "0 12px 24px -6px rgba(0, 0, 0, 0.08)",
            }
      }
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      onClick={onOpenEdit}
      className="group cursor-pointer rounded-2xl bg-white/95 border border-[#E5E0D8] hover:border-[#E41D2D]/40 transition-all duration-300 p-4 flex flex-col justify-between gap-3.5 shadow-xs overflow-hidden"
    >
      {/* Top Section: Unobstructed Medium Food Photo + Clear High-Contrast Info */}
      <div className="flex items-start gap-3.5">
        {/* Clean, Unobstructed Image — zero badges covering the photo */}
        <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-black/5 bg-[#ECEAE7]">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Readable Info for All Ages */}
        <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[6rem]">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-[#1B1B1B] group-hover:text-[#E41D2D] transition-colors truncate">
                {translateItemName(item.name, lang)}
              </h3>
              <span className="font-mono text-xs font-bold text-[#1B1B1B] shrink-0 bg-[#1B1B1B]/[0.05] border border-[#E5E0D8] px-2 py-0.5 rounded-lg">
                {item.quantity} {translateUnit(item.unit, lang)}
              </span>
            </div>
            <p className="text-xs text-[#555555] font-medium mt-0.5">
              {translateCategory(item.category, lang)} · {translateStorage(item.storage, lang)}
            </p>
          </div>

          {/* Expiry Badge placed cleanly in info column — never covering the image */}
          <div className="pt-1.5 flex items-center flex-wrap gap-1.5">
            <FreshnessBadge
              expiryDate={item.expiryDate}
              isEstimated={item.isEstimatedExpiry}
            />
          </div>
        </div>
      </div>

      {/* Freshness Life Gauge */}
      <div>
        <FreshnessLifeGauge expiryDate={item.expiryDate} lang={lang} />
      </div>

      {/* Action Row: Large, Clear Buttons */}
      <div className="flex items-center gap-2 pt-1.5 border-t border-[#ECEAE7]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onConsume();
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B1B1B]/[0.04] hover:bg-[#397A52] hover:text-white py-2 px-3 text-sm font-bold text-[#1B1B1B] border border-[#E5E0D8] transition-all cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          {lang === "Telugu" ? "వాడినట్లు గుర్తించు" : lang === "Hinglish" ? "Use Ho Gaya" : "Mark as Used"}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenEdit();
          }}
          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-[#E5E0D8] bg-[#1B1B1B]/[0.04] hover:bg-[#E41D2D] hover:text-white text-xs font-bold text-[#555555] transition-colors cursor-pointer"
          title="Edit item"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>
    </motion.div>
  );
}

// ─── Pop-Out Spring-Animated Square Editable Form ─────────────────────────────
function PopOutEditModal({
  item,
  onClose,
  onSave,
  onDelete,
}: {
  item: InventoryItem;
  onClose: () => void;
  onSave: (updated: Partial<InventoryItem>) => void;
  onDelete: () => void;
}) {
  const [editName, setEditName] = useState(item.name);
  const [editQty, setEditQty] = useState(String(item.quantity));
  const [editUnit, setEditUnit] = useState(item.unit);
  const [editCat, setEditCat] = useState<Category>(item.category);
  const [editStorage, setEditStorage] = useState<StorageLocation>(item.storage);
  const [editExpiry, setEditExpiry] = useState(item.expiryDate ?? "");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(editQty);
    if (!editName.trim() || Number.isNaN(qty) || qty <= 0) return;
    onSave({
      name: editName.trim(),
      quantity: qty,
      unit: editUnit.trim() || "pcs",
      category: editCat,
      storage: editStorage,
      expiryDate: editExpiry || null,
      isEstimatedExpiry: false,
    });
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ perspective: 1100 }}
    >
      {/* Frosted Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#1B1B1B]/40 backdrop-blur-sm"
      />

      {/* Pop-Out Spring Square Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.62, y: 40, rotateX: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, scale: 0.72, y: 24, rotateX: -10 }}
        transition={{
          type: "spring",
          stiffness: 460,
          damping: 23,
          mass: 0.85,
        }}
        className="relative z-10 w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-[#E41D2D]/80 bg-white/95 backdrop-blur-2xl shadow-[0_30px_70px_-15px_rgba(228,29,45,0.28),_0_20px_50px_rgba(0,0,0,0.18)] p-6 space-y-4"
      >
        {/* Header with Item Thumbnail & Live Beacon */}
        <div className="flex items-center justify-between pb-3 border-b border-[#ECEAE7]">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={item.image}
              alt={item.name}
              className="w-11 h-11 rounded-2xl object-cover border border-[#ECEAE7] shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#E41D2D] animate-ping" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#E41D2D]">
                  Quick Edit
                </span>
              </div>
              <h4 className="font-extrabold text-base text-[#1B1B1B] truncate">
                {item.name}
              </h4>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close edit mode"
            onClick={onClose}
            className="p-2 rounded-full text-[#777777] hover:bg-[#F7F5F2] hover:text-[#1B1B1B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Staggered Animated Form Inputs */}
        <motion.form
          onSubmit={handleSave}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.25 }}
          className="space-y-3.5"
        >
          {/* Item Name */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
              Item Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3 py-2 text-sm font-bold text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none transition-colors"
              required
            />
          </div>

          {/* Quantity Stepper & Unit */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
              Quantity &amp; Unit
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl bg-[#F7F5F2] border border-[#ECEAE7] px-2 py-1">
                <button
                  type="button"
                  onClick={() =>
                    setEditQty((q) =>
                      String(Math.max(0.5, (parseFloat(q) || 1) - 1))
                    )
                  }
                  className="p-1.5 rounded-lg hover:bg-white text-[#1B1B1B] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  step="any"
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  className="w-14 text-center bg-transparent font-mono font-extrabold text-sm text-[#1B1B1B] focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditQty((q) => String((parseFloat(q) || 0) + 1))
                  }
                  className="p-1.5 rounded-lg hover:bg-white text-[#1B1B1B] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                value={editUnit}
                onChange={(e) => setEditUnit(e.target.value)}
                placeholder="unit"
                className="flex-1 rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3 py-2 text-sm font-bold text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Category & Storage Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
                Category
              </label>
              <StylishSelect
                value={editCat}
                onChange={(val) => setEditCat(val as Category)}
                options={KITCHEN_CATEGORY_OPTIONS}
                ariaLabel="Item category"
                className="w-full"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
                Storage
              </label>
              <StylishSelect
                value={editStorage}
                onChange={(val) => setEditStorage(val as StorageLocation)}
                options={KITCHEN_STORAGE_OPTIONS}
                ariaLabel="Item storage"
                className="w-full"
              />
            </div>
          </div>

          {/* Expiry Date */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#777777] block mb-1">
              Expiry Date
            </label>
            <input
              type="date"
              value={editExpiry}
              onChange={(e) => setEditExpiry(e.target.value)}
              className="w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3 py-2 text-sm font-semibold text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-2.5">
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E41D2D] py-2.5 text-sm font-extrabold text-white hover:bg-[#C81929] shadow-md transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </motion.button>
            <motion.button
              type="button"
              onClick={onDelete}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2.5 rounded-xl border border-[#ECEAE7] text-[#D66B5D] hover:bg-[#D66B5D] hover:text-white transition-colors cursor-pointer"
              aria-label="Delete item"
              title="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.form>
      </motion.div>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}

// ─── Main Kitchen Page Component ──────────────────────────────────────────────
export default function KitchenPage() {
  const {
    inventory,
    addSingleInventoryItem,
    updateInventoryItem,
    removeInventoryItem,
    consumeInventoryItem,
    openVoiceWithPrompt,
    showToast,
    settings,
  } = useKitchen();

  const ui = useMemo(() => getUiTranslations(settings.language), [settings.language]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | Category>("All");
  const [storageFilter, setStorageFilter] = useState<"All" | StorageLocation>("All");
  const [expiryFilter, setExpiryFilter] = useState<
    "All" | "Expiring Soon" | "Fresh" | "Unspecified"
  >("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Track which card is in square editable mode
  const [activeSquareEditId, setActiveSquareEditId] = useState<string | null>(null);

  // Add Item Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formQty, setFormQty] = useState("1");
  const [formUnit, setFormUnit] = useState("pcs");
  const [formCategory, setFormCategory] = useState<Category>("Vegetables");
  const [formStorage, setFormStorage] = useState<StorageLocation>("Refrigerator");
  const [formPurchaseDate, setFormPurchaseDate] = useState("");
  const [formExpiryDate, setFormExpiryDate] = useState("");

  const openAddModal = () => {
    setFormName("");
    setFormQty("1");
    setFormUnit("pcs");
    setFormCategory("Vegetables");
    setFormStorage("Refrigerator");
    setFormPurchaseDate(isoDateOffset(0));
    setFormExpiryDate(isoDateOffset(5));
    setModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(formQty);
    if (!formName.trim() || Number.isNaN(qty) || qty <= 0) {
      showToast({
        title: "Please enter a valid item name and quantity",
        variant: "error",
      });
      return;
    }

    addSingleInventoryItem({
      name: formName.trim(),
      quantity: qty,
      unit: formUnit.trim() || "pcs",
      category: formCategory,
      storage: formStorage,
      purchaseDate: formPurchaseDate,
      expiryDate: formExpiryDate || null,
      isEstimatedExpiry: false,
    });
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return inventory.filter((item) => {
      if (
        search &&
        !item.name.toLowerCase().includes(search.toLowerCase()) &&
        !item.category.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (categoryFilter !== "All" && item.category !== categoryFilter) {
        return false;
      }
      if (storageFilter !== "All" && item.storage !== storageFilter) {
        return false;
      }
      if (expiryFilter !== "All") {
        const d = daysUntilExpiry(item.expiryDate);
        if (expiryFilter === "Unspecified" && d !== null) return false;
        if (expiryFilter === "Expiring Soon" && (d === null || d > 4)) return false;
        if (expiryFilter === "Fresh" && (d === null || d <= 4)) return false;
      }
      return true;
    });
  }, [inventory, search, categoryFilter, storageFilter, expiryFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
            Smart Kitchen Inventory
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
            {ui.kitchen.title}
          </h1>
          <p className="text-sm text-[#777777] mt-0.5">
            {inventory.length} items tracked · Tap any card to open square edit mode
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openVoiceWithPrompt("")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C81929] transition-colors shadow-sm cursor-pointer"
          >
            <Mic className="h-4 w-4" />
            {ui.kitchen.voiceAdd}
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white/70 backdrop-blur-md px-4 py-2.5 text-sm font-semibold text-[#1B1B1B] hover:bg-white active:scale-[0.98] transition-all shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {ui.kitchen.addItem}
          </button>
        </div>
      </div>

      {/* Filters & Search with JellyRadio Integration & Warm Frosted Glass */}
      <div className="rounded-2xl ft-glass-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777777]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search groceries (e.g. spinach, paneer, tomatoes)..."
              className="w-full rounded-xl border border-white/80 bg-white/70 backdrop-blur-sm pl-10 pr-4 py-2.5 text-sm text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none shadow-xs transition-all"
            />
          </div>

          {/* Storage & Expiry Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Storage JellyRadio filter */}
            <div className="hidden sm:inline-flex items-center">
              <JellyRadio
                items={STORAGES.map((s) => ({
                  value: s,
                  label: s === "All" ? "All Storage" : s,
                }))}
                value={storageFilter}
                onChange={(val) => setStorageFilter(val as any)}
                size="sm"
                gap={4}
                radius={12}
                chipColor="#F7F5F2"
                activeColor="#1B1B1B"
                textColor="#777777"
                activeTextColor="#FFFFFF"
                swell={0.14}
                barge={4}
                stiffness={600}
                bounce={0.25}
              />
            </div>

            {/* Mobile storage dropdown fallback */}
            <select
              aria-label="Filter by storage"
              value={storageFilter}
              onChange={(e) =>
                setStorageFilter(e.target.value as "All" | StorageLocation)
              }
              className="sm:hidden rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3 py-2 text-xs font-semibold text-[#1B1B1B]"
            >
              {STORAGES.map((s) => (
                <option key={s} value={s}>
                  Storage: {s}
                </option>
              ))}
            </select>

            <StylishSelect
              value={expiryFilter}
              onChange={(val) =>
                setExpiryFilter(
                  val as
                    | "All"
                    | "Expiring Soon"
                    | "Fresh"
                    | "Unspecified"
                )
              }
              options={EXPIRY_OPTIONS}
              icon={<Clock className="h-3.5 w-3.5" />}
              ariaLabel="Filter by expiry"
            />

            {/* View Mode Switcher with JellyRadio */}
            <div className="inline-flex items-center">
              <JellyRadio
                items={[
                  {
                    value: "grid",
                    label: "Grid",
                    icon: <LayoutGrid className="w-3.5 h-3.5" />,
                  },
                  {
                    value: "list",
                    label: "List",
                    icon: <List className="w-3.5 h-3.5" />,
                  },
                ]}
                value={viewMode}
                onChange={(val) => setViewMode(val as "grid" | "list")}
                size="sm"
                gap={4}
                radius={12}
                chipColor="#F7F5F2"
                activeColor="#1B1B1B"
                textColor="#777777"
                activeTextColor="#FFFFFF"
                swell={0.16}
                barge={4}
                stiffness={620}
                bounce={0.25}
              />
            </div>
          </div>
        </div>

        {/* Category JellyRadio Filter Row */}
        <div className="overflow-x-auto pb-1 -mx-2 px-2 scrollbar-none flex items-center">
          <JellyRadio
            items={CATEGORIES}
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val as any)}
            size="sm"
            gap={6}
            radius={14}
            chipColor="#F7F5F2"
            activeColor="#E41D2D"
            textColor="#666666"
            activeTextColor="#FFFFFF"
            swell={0.16}
            barge={5}
            stiffness={600}
            bounce={0.28}
          />
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl ft-glass-card border-dashed p-12 text-center space-y-3">
          <p className="text-lg font-bold text-[#1B1B1B]">
            No matching items in your kitchen
          </p>
          <p className="text-sm text-[#777777] max-w-md mx-auto">
            Try clearing your filters or speak to FreshTrack to add groceries
            hands-free.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("All");
                setStorageFilter("All");
                setExpiryFilter("All");
              }}
              className="rounded-xl border border-[#ECEAE7] px-4 py-2 text-xs font-semibold text-[#1B1B1B]"
            >
              Clear filters
            </button>
            <button
              type="button"
              onClick={() => openVoiceWithPrompt("")}
              className="rounded-xl bg-[#E41D2D] px-4 py-2 text-xs font-semibold text-white"
            >
              Talk to add items
            </button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* ── GRID VIEW: Medium Semicircle & Benefits Card with Smooth Hover Lift ── */
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
        >
          <AnimatePresence>
            {filtered.map((item) => (
              <KitchenInteractiveCard
                key={item.id}
                item={item}
                isEditing={activeSquareEditId === item.id}
                onOpenEdit={() => setActiveSquareEditId(item.id)}
                onConsume={() => {
                  consumeInventoryItem(item.id, item.quantity);
                  showToast({
                    title: `Marked ${item.name} as consumed`,
                    variant: "success",
                  });
                }}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        /* ── LIST VIEW ── */
        <div className="rounded-2xl ft-glass-card overflow-hidden divide-y divide-white/50">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-3.5 hover:bg-[#F7F5F2]/50 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-11 w-11 rounded-xl object-cover shrink-0 bg-[#ECEAE7]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-[#1B1B1B] truncate">
                      {translateItemName(item.name, settings.language)}
                    </h3>
                    <FreshnessBadge
                      expiryDate={item.expiryDate}
                      isEstimated={item.isEstimatedExpiry}
                      compact
                    />
                  </div>
                  <p className="text-xs text-[#777777] mt-0.5">
                    {translateCategory(item.category, settings.language)} · {translateStorage(item.storage, settings.language)} · {translateExpiryStatus(daysUntilExpiry(item.expiryDate), settings.language)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-[#1B1B1B]">
                  {item.quantity} {translateUnit(item.unit, settings.language)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveSquareEditId(item.id)}
                  className="p-1.5 rounded-lg text-[#777777] hover:bg-[#ECEAE7] hover:text-[#1B1B1B] cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    consumeInventoryItem(item.id, item.quantity);
                    showToast({
                      title: `Consumed ${item.name}`,
                      variant: "success",
                    });
                  }}
                  className="p-1.5 rounded-lg text-[#777777] hover:bg-[#397A52] hover:text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Global Add Item Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#ECEAE7] space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#ECEAE7]">
              <h2 className="text-lg font-extrabold text-[#1B1B1B]">
                Add Item to Kitchen
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-full text-[#777777] hover:bg-[#F7F5F2] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#1B1B1B] block mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Fresh Tomatoes"
                  className="w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1B1B1B] block mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    className="w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1B1B1B] block mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="pcs, kg, L"
                    className="w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#1B1B1B] block mb-1">
                    Category
                  </label>
                  <StylishSelect
                    value={formCategory}
                    onChange={(val) => setFormCategory(val as Category)}
                    options={KITCHEN_CATEGORY_OPTIONS}
                    ariaLabel="Category"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#1B1B1B] block mb-1">
                    Storage
                  </label>
                  <StylishSelect
                    value={formStorage}
                    onChange={(val) => setFormStorage(val as StorageLocation)}
                    options={KITCHEN_STORAGE_OPTIONS}
                    ariaLabel="Storage"
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1B1B1B] block mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                  className="w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm text-[#1B1B1B] focus:border-[#E41D2D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#ECEAE7] px-4 py-2 text-xs font-semibold text-[#1B1B1B] hover:bg-[#F7F5F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E41D2D] px-5 py-2 text-xs font-bold text-white hover:bg-[#C81929] cursor-pointer"
                >
                  Add Item
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Pop-Out Spring-Animated Square Editor */}
      <AnimatePresence>
        {activeSquareEditId && (() => {
          const activeItem = inventory.find((i) => i.id === activeSquareEditId);
          if (!activeItem) return null;
          return (
            <PopOutEditModal
              key={activeItem.id}
              item={activeItem}
              onClose={() => setActiveSquareEditId(null)}
              onSave={(updated) => {
                updateInventoryItem(activeItem.id, updated);
                setActiveSquareEditId(null);
                showToast({
                  title: `Updated ${updated.name || activeItem.name}`,
                  variant: "success",
                });
              }}
              onDelete={() => {
                removeInventoryItem(activeItem.id);
                setActiveSquareEditId(null);
                showToast({
                  title: `Removed ${activeItem.name}`,
                  variant: "info",
                });
              }}
            />
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
