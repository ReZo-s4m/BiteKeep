"use client";

import React from "react";
import Link from "next/link";
import { Bell, Clock, UtensilsCrossed, ShoppingBasket, Send, Trash2 } from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { daysUntilExpiry } from "@/lib/kitchen-utils";
import { generateWhatsAppExpiryAlertMessage, generateWhatsAppUrl } from "@/lib/whatsapp";

export default function NotificationsPage() {
  const { inventory, shoppingList, activities, settings, updateSettings, showToast } =
    useKitchen();

  const expiring = inventory.filter((i) => {
    const d = daysUntilExpiry(i.expiryDate);
    return d !== null && d <= settings.expiryReminderDays;
  });

  const autoRemovedAlerts = activities.filter(
    (a) => a.type === "removed" && a.message.includes("Expired & auto-removed:")
  );

  const pendingShopping = shoppingList.filter((s) => !s.purchased);

  const togglePref = (key: keyof typeof settings.notifications) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
    showToast({ title: "Notification preference updated", variant: "info" });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
          Alerts & Reminders
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
          Notifications
        </h1>
      </div>

      {/* Live Alerts */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-[#1B1B1B]">Active Reminders</h2>

        {expiring.length > 0 && settings.notifications.expiryReminders && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E41D2D]/25 bg-white p-4 shadow-xs">
            <Link
              href="/expiring"
              className="flex items-start gap-4 flex-1 hover:opacity-90 transition-opacity"
            >
              <span className="rounded-xl bg-[#E41D2D]/10 p-2.5 text-[#E41D2D] shrink-0">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-sm text-[#1B1B1B]">
                  {expiring.length} ingredient{expiring.length > 1 ? "s" : ""}{" "}
                  expiring within {settings.expiryReminderDays} days
                </p>
                <p className="text-xs text-[#777777] mt-0.5">
                  {expiring.map((i) => i.name).join(", ")} — tap to view on Rescue Radar.
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => {
                const msg = generateWhatsAppExpiryAlertMessage(expiring, settings.householdName);
                const url = generateWhatsAppUrl(settings.kiranaPhoneNumber || "", msg);
                window.open(url, "_blank", "noopener,noreferrer");
                showToast({ title: "Opening WhatsApp Alert 📲", variant: "success" });
              }}
              className="self-end sm:self-auto shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#E41D2D]/10 hover:bg-[#E41D2D] hover:text-white px-3.5 py-2 text-xs font-bold text-[#E41D2D] transition-colors cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Send Alert to WhatsApp
            </button>
          </div>
        )}

        {autoRemovedAlerts.length > 0 && (
          <div className="rounded-2xl border border-[#D66B5D]/30 bg-[#FFF5F5] p-4 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl bg-[#D66B5D]/15 p-2 text-[#D66B5D]">
                <Trash2 className="h-4 w-4" />
              </span>
              <div>
                <p className="font-bold text-sm text-[#1B1B1B]">
                  Auto-Removed Expired Items ({autoRemovedAlerts.length})
                </p>
                <p className="text-xs text-[#777777]">
                  Items expired for more than 2 days are automatically cleared from your active kitchen.
                </p>
              </div>
            </div>
            <ul className="space-y-1.5 pl-11">
              {autoRemovedAlerts.map((alert) => (
                <li key={alert.id} className="text-xs font-medium text-[#1B1B1B] flex items-center justify-between gap-2">
                  <span>{alert.message.replace("Expired & auto-removed: ", "")}</span>
                  <span className="text-[10px] text-[#777777] shrink-0">
                    {new Date(alert.timestamp).toLocaleDateString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {settings.notifications.recipeSuggestions && (
          <Link
            href="/recipes"
            className="flex items-start gap-4 rounded-2xl ft-glass-card p-4 hover:shadow-sm transition-shadow"
          >
            <span className="rounded-xl bg-[#397A52]/12 p-2.5 text-[#397A52]">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-sm text-[#1B1B1B]">
                Dinner idea ready: Spinach Paneer Curry
              </p>
              <p className="text-xs text-[#777777] mt-0.5">
                Uses your Spinach and Paneer before they expire.
              </p>
            </div>
          </Link>
        )}

        {pendingShopping.length > 0 && settings.notifications.shoppingReminders && (
          <Link
            href="/shopping"
            className="flex items-start gap-4 rounded-2xl ft-glass-card p-4 hover:shadow-sm transition-shadow"
          >
            <span className="rounded-xl bg-[#F7F5F2] p-2.5 text-[#1B1B1B]">
              <ShoppingBasket className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-sm text-[#1B1B1B]">
                {pendingShopping.length} items waiting on your shopping list
              </p>
              <p className="text-xs text-[#777777] mt-0.5">
                {pendingShopping.map((i) => i.name).join(", ")}
              </p>
            </div>
          </Link>
        )}
      </div>

      {/* Preferences */}
      <div className="rounded-2xl ft-glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#E41D2D]" />
          <h2 className="text-lg font-bold text-[#1B1B1B]">
            Notification Preferences
          </h2>
        </div>

        <div className="divide-y divide-[#ECEAE7]">
          {(
            [
              ["expiryReminders", "Expiry Reminders"],
              ["inventoryUpdates", "Inventory Updates"],
              ["recipeSuggestions", "Recipe Suggestions"],
              ["shoppingReminders", "Shopping Reminders"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between py-3 cursor-pointer"
            >
              <span className="text-sm font-medium text-[#1B1B1B]">
                {label}
              </span>
              <input
                type="checkbox"
                checked={settings.notifications[key]}
                onChange={() => togglePref(key)}
                className="h-4 w-4 accent-[#E41D2D]"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
