"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
}

interface StylishSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  icon?: React.ReactNode;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function StylishSelect({
  value,
  onChange,
  options,
  icon,
  placeholder = "Select...",
  ariaLabel,
  className = "",
}: StylishSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  // Has non-default value chosen
  const isFiltered = value !== "all" && value !== "All" && value !== "";

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <motion.button
        type="button"
        whileHover={{ y: -1, scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || selectedOption?.label || placeholder}
        className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold
                   transition-all shadow-xs cursor-pointer select-none
                   focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none
                   ${
                     isFiltered
                       ? "border border-[#E41D2D]/40 bg-white text-[#C81929] shadow-sm"
                       : "border border-white/80 bg-white/75 backdrop-blur-md text-[#1B1B1B] hover:bg-white hover:border-[#E41D2D]/30"
                   }`}
      >
        {/* Leading icon */}
        {icon && (
          <span
            className={`shrink-0 transition-colors ${
              isFiltered ? "text-[#E41D2D]" : "text-[#777777]"
            }`}
          >
            {icon}
          </span>
        )}

        {/* Selected Label */}
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        {/* Animated Chevron */}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 450, damping: 25 }}
          className="ml-1 shrink-0 text-[#777777]"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </motion.span>
      </motion.button>

      {/* Popover Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{
              type: "spring",
              stiffness: 480,
              damping: 28,
              mass: 0.7,
            }}
            role="listbox"
            aria-label={ariaLabel || "Options"}
            className="absolute top-full right-0 sm:right-auto sm:left-0 mt-1.5 min-w-[170px] max-w-[240px]
                       z-40 p-1.5 rounded-2xl shadow-xl overflow-hidden"
            style={{
              background:
                "linear-gradient(145deg, rgba(255, 255, 255, 0.96), rgba(247, 245, 242, 0.92))",
              backdropFilter: "blur(24px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow:
                "0 18px 40px -10px rgba(27, 27, 27, 0.14), 0 6px 16px -4px rgba(27, 27, 27, 0.06)",
            }}
          >
            <div className="space-y-0.5">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl
                               text-xs font-semibold text-left transition-colors cursor-pointer select-none
                               focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none
                               ${
                                 isSelected
                                   ? "bg-[#E41D2D]/10 text-[#C81929] font-bold"
                                   : "text-[#1B1B1B] hover:bg-black/5 hover:text-[#E41D2D]"
                               }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {opt.icon && (
                        <span
                          className={`shrink-0 ${
                            isSelected ? "text-[#E41D2D]" : "text-[#777777]"
                          }`}
                        >
                          {opt.icon}
                        </span>
                      )}
                      <span className="truncate">{opt.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {opt.badge && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#ECEAE7] text-[#777777]">
                          {opt.badge}
                        </span>
                      )}
                      {isSelected && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        >
                          <Check className="h-3.5 w-3.5 text-[#E41D2D]" />
                        </motion.span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default StylishSelect;
