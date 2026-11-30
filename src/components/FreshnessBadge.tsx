"use client";

import { daysUntilExpiry, formatExpiryLabel } from "@/lib/kitchen-utils";
import { AlertCircle, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

interface FreshnessBadgeProps {
  expiryDate: string | null;
  isEstimated?: boolean;
  compact?: boolean;
}

export function FreshnessBadge({
  expiryDate,
  isEstimated = false,
  compact = false,
}: FreshnessBadgeProps) {
  const days = daysUntilExpiry(expiryDate);
  const label = formatExpiryLabel(expiryDate, isEstimated);

  // ── High-contrast, solid & vivid color styling (no faint washed-out transparency)
  let badgeClasses = "bg-[#2D3748] text-white border-white/20 shadow-sm";
  let dotColor = "bg-white";
  let icon = <Clock className="w-3 h-3 text-white shrink-0" />;

  if (days !== null) {
    if (days < 0) {
      // Expired: Solid deep crimson-maroon
      badgeClasses = "bg-[#991B1B] text-white border-[#EF4444]/60 shadow-md";
      dotColor = "bg-[#FCA5A5]";
      icon = <AlertTriangle className="w-3 h-3 text-white shrink-0" />;
    } else if (days <= 2) {
      // Critical (0-2 days): Solid radiant brand red with pulse
      badgeClasses = "bg-[#DC2626] text-white border-white/40 shadow-lg ring-2 ring-[#DC2626]/30";
      dotColor = "bg-white animate-ping";
      icon = <AlertCircle className="w-3 h-3 text-white shrink-0 animate-pulse" />;
    } else if (days <= 4) {
      // Caution (3-4 days): Solid bright amber with dark charcoal typography
      badgeClasses = "bg-[#F59E0B] text-[#1B1B1B] border-amber-300 font-extrabold shadow-md";
      dotColor = "bg-[#1B1B1B]";
      icon = <Clock className="w-3 h-3 text-[#1B1B1B] shrink-0" />;
    } else {
      // Fresh (5+ days): Solid deep forest emerald
      badgeClasses = "bg-[#15803D] text-white border-emerald-400/50 shadow-md";
      dotColor = "bg-[#86EFAC]";
      icon = <CheckCircle2 className="w-3 h-3 text-white shrink-0" />;
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold uppercase tracking-wider ${badgeClasses} ${
        compact ? "px-2.5 py-1 text-[10px]" : "px-3 py-1.5 text-xs"
      }`}
    >
      <span className="relative flex h-2 w-2 items-center justify-center">
        <span className={`h-2 w-2 rounded-full ${dotColor}`} />
      </span>
      {icon}
      <span>{label}</span>
    </span>
  );
}
