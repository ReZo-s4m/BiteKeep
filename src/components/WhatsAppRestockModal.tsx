"use client";

import React, { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  AlertTriangle,
  CheckCircle2,
  Phone,
  PackageCheck,
  Copy,
  Trash2,
  ExternalLink,
  Store,
  Users,
  ShieldAlert,
  MapPin,
  Home,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import type { ShoppingItem, ExtractedGroceryItem } from "@/lib/schemas";
import {
  sanitizeWhatsAppNumber,
  generateWhatsAppUrl,
  checkDuplicatePantryItems,
  generateWhatsAppOrderMessage,
  type MessageFormatType,
} from "@/lib/whatsapp";

interface WhatsAppRestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeliveryReceived: (prefillItems: ExtractedGroceryItem[]) => void;
}

export function WhatsAppRestockModal({
  isOpen,
  onClose,
  onDeliveryReceived,
}: WhatsAppRestockModalProps) {
  const {
    shoppingList,
    inventory,
    activeRescuePlan,
    settings,
    updateSettings,
    removeShoppingItem,
    showToast,
  } = useKitchen();

  const [phone, setPhone] = useState(settings.kiranaPhoneNumber || "919876543210");
  const [format, setFormat] = useState<MessageFormatType>(
    (settings.defaultMessageFormat as MessageFormatType) || "store_hinglish"
  );
  const [address, setAddress] = useState(`${settings.householdName || "Home Kitchen"}, Flat 402`);
  const [dismissedWarnings, setDismissedWarnings] = useState<Record<string, boolean>>({});
  const [hasSent, setHasSent] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  const handleUseCurrentLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setAddress(`${settings.householdName || "Home"}, Current Area`);
      showToast({ title: "Using current area", variant: "info" });
      return;
    }
    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`,
            {
              headers: {
                Accept: "application/json",
              },
            }
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address || {};
            const street = [addr.house_number, addr.road || addr.pedestrian || addr.residential]
              .filter(Boolean)
              .join(" ");
            const area = addr.neighbourhood || addr.suburb || addr.quarter || addr.city_district || addr.village;
            const city = addr.city || addr.town || addr.state_district || addr.state;
            const formatted = [street, area, city].filter(Boolean).join(", ");
            if (formatted) {
              setAddress(formatted);
              showToast({ title: "Location detected 📍", description: formatted, variant: "success" });
              setIsFetchingLocation(false);
              return;
            }
            if (data?.display_name) {
              const shortDisplay = data.display_name.split(",").slice(0, 3).join(",").trim();
              setAddress(shortDisplay);
              showToast({ title: "Location detected 📍", description: shortDisplay, variant: "success" });
              setIsFetchingLocation(false);
              return;
            }
          }
        } catch {
          // Reverse geocoding offline fallback below
        }
        setIsFetchingLocation(false);
        setAddress(`${settings.householdName || "Home Area"} (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
        showToast({ title: "Location coordinates attached", variant: "info" });
      },
      () => {
        setIsFetchingLocation(false);
        setAddress(`${settings.householdName || "Home"}, Current Area`);
        showToast({ title: "Location permission denied — using home area", variant: "info" });
      },
      { timeout: 6000, enableHighAccuracy: true }
    );
  };

  const handleUseSavedAddress = () => {
    setAddress(`${settings.householdName || "Home Kitchen"}, Flat 402, Ring Road`);
    showToast({ title: "Applied saved home address 🏠", variant: "info" });
  };

  // Active items to send
  const activeItems = useMemo(
    () => shoppingList.filter((item) => !item.purchased),
    [shoppingList]
  );

  // Cross-check for duplicate items already in kitchen!
  const duplicateWarnings = useMemo(() => {
    return checkDuplicatePantryItems(activeItems, inventory, activeRescuePlan).filter(
      (w) => !dismissedWarnings[w.shoppingItem.id]
    );
  }, [activeItems, inventory, activeRescuePlan, dismissedWarnings]);

  // Formatted WhatsApp message preview
  const messagePreview = useMemo(() => {
    return generateWhatsAppOrderMessage(activeItems, format, address, settings.householdName);
  }, [activeItems, format, address, settings.householdName]);

  const sanitizedPhone = useMemo(() => sanitizeWhatsAppNumber(phone), [phone]);

  const handleSendWhatsApp = () => {
    if (activeItems.length === 0) {
      showToast({
        title: "Shopping List is empty",
        description: "Add items to your list before sending a restock order.",
        variant: "info",
      });
      return;
    }

    // Save phone & format preferences
    updateSettings({
      kiranaPhoneNumber: sanitizedPhone,
      defaultMessageFormat: format,
    });

    const url = generateWhatsAppUrl(sanitizedPhone, messagePreview);
    window.open(url, "_blank", "noopener,noreferrer");
    setHasSent(true);

    showToast({
      title: "Opening WhatsApp Restock",
      description: sanitizedPhone
        ? `Sending order to ${sanitizedPhone}`
        : "Choose your Kirana contact or family group in WhatsApp",
      variant: "success",
    });
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(messagePreview);
    showToast({
      title: "Order Copied to Clipboard",
      description: "You can paste this in any messaging app.",
      variant: "info",
    });
  };

  const handleRemoveDuplicate = (shoppingItemId: string, name: string) => {
    removeShoppingItem(shoppingItemId);
    showToast({
      title: `Removed ${name} from order`,
      description: "Prevented duplicate pantry purchase! 🌿",
      variant: "success",
    });
  };

  const handleDismissWarning = (shoppingItemId: string) => {
    setDismissedWarnings((prev) => ({ ...prev, [shoppingItemId]: true }));
  };

  const handleDeliveryReceivedClick = () => {
    // Map active ordered items into ExtractedGroceryItems for intake review
    const prefill: ExtractedGroceryItem[] = activeItems.map((item) => {
      let estimatedDays = 7;
      let storage: "Refrigerator" | "Pantry" | "Freezer" = "Refrigerator";

      const lower = item.name.toLowerCase();
      if (lower.includes("milk") || lower.includes("doodh")) {
        estimatedDays = 4;
        storage = "Refrigerator";
      } else if (lower.includes("egg") || lower.includes("anday")) {
        estimatedDays = 14;
        storage = "Refrigerator";
      } else if (lower.includes("paneer")) {
        estimatedDays = 5;
        storage = "Refrigerator";
      } else if (lower.includes("bread")) {
        estimatedDays = 4;
        storage = "Pantry";
      } else if (lower.includes("tomato") || lower.includes("tamatar")) {
        estimatedDays = 6;
        storage = "Refrigerator";
      } else if (lower.includes("rice") || lower.includes("atta") || lower.includes("oil")) {
        estimatedDays = 60;
        storage = "Pantry";
      }

      const expiryDate = new Date(
        Date.now() + 1000 * 60 * 60 * 24 * estimatedDays
      )
        .toISOString()
        .slice(0, 10);

      return {
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        storage,
        expiryDate,
        isEstimatedExpiry: true,
        expiryNote: `Estimated ${estimatedDays} days shelf life`,
      };
    });

    onClose();
    onDeliveryReceived(prefill);
  };

  if (!isOpen) return null;

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1B1B1B]/55 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/80 bg-gradient-to-b from-[#FAF8F5] via-[#F5EFE6] to-[#EFE7DC] p-5 sm:p-7 shadow-2xl z-10 space-y-6"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#ECEAE7] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B1B1B] text-white shadow-xs">
                <Store className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold text-[#1B1B1B]">
                    Kirana Restock Shortcut
                  </h2>
                  <span className="rounded-full bg-[#397A52]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#397A52] border border-[#397A52]/30">
                    Direct wa.me
                  </span>
                </div>
                <p className="text-xs text-[#777777] mt-0.5">
                  BiteKeep stops you from running out, and stops you from buying what you already have.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[#777777] hover:bg-black/5 hover:text-[#1B1B1B] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* SAFEGUARD: "You already have this!" Pre-Send Duplicate Detection */}
          {duplicateWarnings.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#E7A33E]/40 bg-[#FFF9F0] p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center gap-2 text-[#B87015]">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold">
                  Wait! You already have {duplicateWarnings.length} of these in your kitchen
                </h3>
              </div>
              <p className="text-xs text-[#777777] leading-relaxed">
                BiteKeep checked your current pantry & fridge. Removing duplicates prevents unnecessary grocery spend and kitchen food waste.
              </p>

              <div className="space-y-2 pt-1">
                {duplicateWarnings.map((warning) => (
                  <div
                    key={warning.shoppingItem.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-white/90 border border-[#E7A33E]/30 p-3 shadow-xs"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#1B1B1B]">
                        {warning.shoppingItem.name} ({warning.shoppingItem.quantity} {warning.shoppingItem.unit})
                      </p>
                      <p className="text-[11px] text-[#B87015] font-medium">
                        {warning.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveDuplicate(
                            warning.shoppingItem.id,
                            warning.shoppingItem.name
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#397A52] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2E6443] transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove from Order
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDismissWarning(warning.shoppingItem.id)}
                        className="rounded-lg border border-[#ECEAE7] px-2.5 py-1.5 text-xs font-medium text-[#777777] hover:bg-black/5"
                      >
                        Keep anyway
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Ordering Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* WhatsApp Recipient Phone */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1B1B1B] flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#397A52]" />
                WhatsApp Recipient Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 919876543210 (Kirana or Family)"
                className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-xs font-mono focus:border-[#25D366] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/40 transition-all shadow-xs"
              />
              <p className="text-[11px] text-[#777777]">
                Digits only with country code (e.g. 91). Leave empty to pick from contacts.
              </p>
            </div>

            {/* Message Tone Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#1B1B1B] flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5 text-[#397A52]" />
                Message Format & Tone
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/80 p-1 border border-white/80 shadow-xs">
                <button
                  type="button"
                  onClick={() => setFormat("store_hinglish")}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
                    format === "store_hinglish"
                      ? "bg-[#1B1B1B] text-white shadow-xs"
                      : "text-[#777777] hover:text-[#1B1B1B]"
                  }`}
                >
                  Kirana (Hinglish)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat("store_english")}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
                    format === "store_english"
                      ? "bg-[#1B1B1B] text-white shadow-xs"
                      : "text-[#777777] hover:text-[#1B1B1B]"
                  }`}
                >
                  Store (English)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat("family_hinglish")}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
                    format === "family_hinglish"
                      ? "bg-[#1B1B1B] text-white shadow-xs"
                      : "text-[#777777] hover:text-[#1B1B1B]"
                  }`}
                >
                  Family (Ghar)
                </button>
              </div>
            </div>
          </div>

          {/* Delivery Address / Note with 1-Tap Options */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#1B1B1B]">
                Delivery Address / House Note
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isFetchingLocation}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/90 border border-[#ECEAE7] px-2.5 py-1 text-[11px] font-bold text-[#397A52] hover:bg-[#397A52]/10 transition-colors cursor-pointer"
                  title="Use current GPS coordinate link"
                >
                  <MapPin className="h-3 w-3" />
                  {isFetchingLocation ? "Fetching GPS..." : "📍 Current Location"}
                </button>
                <button
                  type="button"
                  onClick={handleUseSavedAddress}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/90 border border-[#ECEAE7] px-2.5 py-1 text-[11px] font-bold text-[#1B1B1B] hover:bg-black/5 transition-colors cursor-pointer"
                  title="Use default home kitchen address"
                >
                  <Home className="h-3 w-3 text-[#777777]" />
                  Home
                </button>
              </div>
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Current GPS location or Flat 402, Ring Road"
              className="w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2 text-xs focus:border-[#397A52] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#397A52]/40 transition-all shadow-xs"
            />
          </div>

          {/* Live Message Preview Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1B1B1B]">
                WhatsApp Message Preview ({activeItems.length} items)
              </span>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#777777] hover:text-[#1B1B1B] transition-colors"
              >
                <Copy className="h-3 w-3" />
                Copy text
              </button>
            </div>
            <pre className="w-full rounded-2xl border border-white/90 bg-white/90 p-4 text-xs font-mono text-[#1B1B1B] whitespace-pre-wrap leading-relaxed shadow-inner max-h-48 overflow-y-auto">
              {messagePreview}
            </pre>
          </div>

          {/* Post-Order Flow: Delivery Arrived / Received */}
          {hasSent && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-[#397A52]/40 bg-[#F2F8F4] p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#397A52]">
                  <CheckCircle2 className="h-4 w-4" />
                  Order Sent via WhatsApp!
                </div>
                <p className="text-[11px] text-[#777777]">
                  When the delivery arrives, tap below to confirm freshness and move items straight into your kitchen.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDeliveryReceivedClick}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#397A52] px-4 py-2 text-xs font-bold text-white hover:bg-[#2E6443] shadow-sm transition-all shrink-0 cursor-pointer"
              >
                <PackageCheck className="h-4 w-4" />
                Delivery Arrived / Restock
              </button>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-[11px] text-[#777777] text-center sm:text-left">
              Universal wa.me protocol works with WhatsApp App and WhatsApp Web.
            </p>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto rounded-xl border border-[#ECEAE7] px-4 py-2.5 text-xs font-bold text-[#777777] hover:bg-black/5 transition-colors"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B1B1B] hover:bg-[#333333] text-white px-5 py-2.5 text-xs font-extrabold shadow-md transition-all cursor-pointer"
              >
                <Send className="h-4 w-4 text-[#397A52]" />
                Send Order to Kirana
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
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
