"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import type { StorageLocation } from "@/lib/schemas";
import StylishSelect, { type SelectOption } from "@/components/StylishSelect";

const STORAGE_OPTIONS: SelectOption[] = [
  { value: "Refrigerator", label: "Refrigerator" },
  { value: "Freezer", label: "Freezer" },
  { value: "Pantry", label: "Pantry" },
];

const REMINDER_OPTIONS: SelectOption[] = [
  { value: "1", label: "1 day before" },
  { value: "2", label: "2 days before" },
  { value: "3", label: "3 days before" },
  { value: "5", label: "5 days before" },
  { value: "7", label: "7 days before" },
];

const UNIT_OPTIONS: SelectOption[] = [
  { value: "Metric", label: "Metric (g, kg, mL, L)" },
  { value: "Imperial", label: "Imperial (oz, lb, fl oz)" },
];

const LANGUAGE_SELECT_OPTIONS: SelectOption[] = [
  { value: "English", label: "English" },
  { value: "Hinglish", label: "Hinglish" },
  { value: "Telugu", label: "తెలుగు (Telugu)" },
];

export default function SettingsPage() {
  const { settings, updateSettings, resetDemoData, showToast } = useKitchen();

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
          Preferences
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
          Settings
        </h1>
      </div>

      <div className="rounded-2xl ft-glass-card p-6 space-y-5">
        <h2 className="text-lg font-bold text-[#1B1B1B]">
          Kitchen & Voice Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              App & Voice Language
            </label>
            <StylishSelect
              value={settings.language || "English"}
              onChange={(val) => {
                updateSettings({
                  language: val as "English" | "Hinglish" | "Telugu",
                  defaultMessageFormat:
                    val === "Telugu"
                      ? "store_telugu"
                      : val === "Hinglish"
                      ? "store_hinglish"
                      : "store_english",
                });
                showToast({
                  title: `Language set to ${val}`,
                  variant: "info",
                });
              }}
              options={LANGUAGE_SELECT_OPTIONS}
              ariaLabel="App language"
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Default Storage Location
            </label>
            <StylishSelect
              value={settings.defaultStorage}
              onChange={(val) => {
                updateSettings({
                  defaultStorage: val as StorageLocation,
                });
                showToast({ title: "Saved default storage", variant: "info" });
              }}
              options={STORAGE_OPTIONS}
              ariaLabel="Default storage location"
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Expiry Reminder Window
            </label>
            <StylishSelect
              value={String(settings.expiryReminderDays)}
              onChange={(val) => {
                updateSettings({
                  expiryReminderDays: Number(val),
                });
                showToast({ title: "Updated reminder window", variant: "info" });
              }}
              options={REMINDER_OPTIONS}
              ariaLabel="Expiry reminder window"
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Preferred Units
            </label>
            <StylishSelect
              value={settings.preferredUnits}
              onChange={(val) =>
                updateSettings({
                  preferredUnits: val as "Metric" | "Imperial",
                })
              }
              options={UNIT_OPTIONS}
              ariaLabel="Preferred measurement units"
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Currency & Regional Pricing
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/80 bg-white/75 backdrop-blur-md px-3.5 py-2.5 text-xs font-semibold text-[#1B1B1B] shadow-xs">
              <span className="font-bold text-[#E41D2D]">₹ (Rs.)</span>
              <span>Indian Rupee — INR</span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-[#ECEAE7] space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#1B1B1B]">
                Cooking Mode Voice Readout
              </p>
              <p className="text-xs text-[#777777]">
                Read recipe steps aloud automatically during cooking
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.ttsEnabled}
              onChange={(e) =>
                updateSettings({ ttsEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#E41D2D]"
            />
          </label>
        </div>
      </div>

      {/* WhatsApp Kirana Restock Configuration */}
      <div className="rounded-2xl ft-glass-card p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#1B1B1B]">
            1-Click WhatsApp Kirana Restock
          </h2>
          <p className="text-xs text-[#777777] mt-0.5">
            Many households message their local store or family members. FreshTrack automatically generates restock messages with local units and pantry duplicate checks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Kirana / Contact WhatsApp Number
            </label>
            <input
              type="text"
              value={settings.kiranaPhoneNumber || ""}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                updateSettings({ kiranaPhoneNumber: digits });
              }}
              placeholder="e.g. 919876543210"
              className="w-full rounded-xl border border-white/80 bg-white/70 backdrop-blur-md px-3.5 py-2 text-xs font-mono focus:border-[#25D366] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/40 shadow-xs transition-all"
            />
            <p className="text-[10px] text-[#777777] mt-1">
              wa.me format: Digits only with country code (91 for India).
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Default Message Format
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/80 p-1 border border-white/80 shadow-xs">
              <button
                type="button"
                onClick={() => updateSettings({ defaultMessageFormat: "store_hinglish" })}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
                  settings.defaultMessageFormat === "store_hinglish"
                    ? "bg-[#25D366] text-white shadow-xs"
                    : "text-[#777777] hover:text-[#1B1B1B]"
                }`}
              >
                Hinglish
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ defaultMessageFormat: "store_english" })}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
                  settings.defaultMessageFormat === "store_english"
                    ? "bg-[#25D366] text-white shadow-xs"
                    : "text-[#777777] hover:text-[#1B1B1B]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ defaultMessageFormat: "family_hinglish" })}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors ${
                  settings.defaultMessageFormat === "family_hinglish"
                    ? "bg-[#25D366] text-white shadow-xs"
                    : "text-[#777777] hover:text-[#1B1B1B]"
                }`}
              >
                Family
              </button>
            </div>
            <p className="text-[10px] text-[#777777] mt-1">
              Supports local units: packet, dozen, kg, litre, grams.
            </p>
          </div>
        </div>
      </div>

      {/* Demo Data Reset */}
      <div className="rounded-2xl ft-glass-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#1B1B1B]">
            Demo Kitchen Reset
          </h2>
          <p className="text-xs text-[#777777]">
            Restore the initial sample groceries, recipes, and shopping list.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-4 py-2 text-xs font-semibold text-[#1B1B1B] hover:bg-[#ECEAE7]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
