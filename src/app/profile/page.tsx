"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import type { UserSettings } from "@/lib/schemas";
import StylishSelect, { type SelectOption } from "@/components/StylishSelect";

const DIETARY_OPTIONS: SelectOption[] = [
  { value: "Any", label: "Any Diet" },
  { value: "Vegetarian", label: "Vegetarian", badge: "Veg" },
  { value: "Vegan", label: "Vegan", badge: "Plant" },
  { value: "High-Protein", label: "High-Protein", badge: "Protein" },
];

export default function ProfilePage() {
  const { settings, updateSettings, showToast } = useKitchen();

  const [userName, setUserName] = useState(settings.userName);
  const [householdName, setHouseholdName] = useState(settings.householdName);
  const [householdSize, setHouseholdSize] = useState(
    String(settings.householdSize)
  );
  const [dietaryPreference, setDietaryPreference] = useState<
    UserSettings["dietaryPreference"]
  >(settings.dietaryPreference);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      userName: userName.trim() || "Aarav",
      householdName: householdName.trim() || "Home Kitchen",
      householdSize: Math.max(1, Number(householdSize) || 1),
      dietaryPreference,
    });
    showToast({ title: "Profile & household updated", variant: "success" });
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#E41D2D]">
          Account
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1B1B1B] mt-1">
          Profile & Household
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl ft-glass-card p-6 space-y-5"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-[#ECEAE7]">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1B1B1B] text-white text-lg font-bold">
            {userName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1B1B1B]">{userName}</h2>
            <p className="text-xs text-[#777777]">{householdName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-[#777777]">
              Your Name
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777]">
              Household Name
            </label>
            <input
              type="text"
              value={householdName}
              onChange={(e) => setHouseholdName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777]">
              Household Size
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={householdSize}
              onChange={(e) => setHouseholdSize(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#ECEAE7] bg-[#F7F5F2] px-3.5 py-2 text-sm font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#777777] block mb-1.5">
              Dietary Preference
            </label>
            <StylishSelect
              value={dietaryPreference}
              onChange={(val) =>
                setDietaryPreference(val as UserSettings["dietaryPreference"])
              }
              options={DIETARY_OPTIONS}
              ariaLabel="Dietary preference"
              className="w-full"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C81929]"
          >
            <Check className="h-4 w-4" />
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
