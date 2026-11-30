"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Sparkles,
  Check,
  Trash2,
  Plus,
  X,
  AlertCircle,
  Loader2,
  Info,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import type { Category, ExtractedGroceryItem, StorageLocation } from "@/lib/schemas";
import { isoDateOffset } from "@/lib/sample-data";

const SAMPLE_PHRASES = [
  "I bought one litre milk, four tomatoes, six eggs and two bananas",
  "I bought two packets of paneer and one bunch spinach",
  "Add 2 kg rice and 4 onions",
];

const CATEGORIES: Category[] = [
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat",
  "Grains",
  "Pantry",
  "Other",
];

const STORAGES: StorageLocation[] = ["Refrigerator", "Freezer", "Pantry"];

export function VoiceGroceryModal() {
  const {
    isVoiceModalOpen,
    setIsVoiceModalOpen,
    voiceInitialTranscript,
    addInventoryItems,
  } = useKitchen();

  const {
    status,
    transcript,
    setTranscript,
    errorMessage,
    isSupported,
    startListening,
    stopListening,
    resetVoice,
  } = useVoiceRecognition();

  const [manualText, setManualText] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [sourceInfo, setSourceInfo] = useState<{
    source: "gemini-ai" | "demo-fallback";
    note?: string;
  } | null>(null);
  const [extractedItems, setExtractedItems] = useState<ExtractedGroceryItem[]>([]);

  useEffect(() => {
    if (isVoiceModalOpen) {
      setManualText(voiceInitialTranscript || "");
      setExtractError(null);
      if (!voiceInitialTranscript) {
        setExtractedItems([]);
        setSourceInfo(null);
      }
    } else {
      stopListening();
      resetVoice();
    }
  }, [isVoiceModalOpen, voiceInitialTranscript, stopListening, resetVoice]);

  useEffect(() => {
    if (transcript) {
      setManualText(transcript);
    }
  }, [transcript]);

  const handleExtract = async (textOverride?: string) => {
    const input = (textOverride ?? manualText).trim();
    if (!input) {
      setExtractError("Speak or type the groceries you bought first.");
      return;
    }

    setExtracting(true);
    setExtractError(null);
    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: input }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not extract items");
      }
      if (!data.items || data.items.length === 0) {
        setExtractError(
          "No grocery items detected. Try phrasing like: 'I bought 1 litre milk and 4 tomatoes'."
        );
        setExtractedItems([]);
      } else {
        setExtractedItems(data.items);
        setSourceInfo({ source: data.source, note: data.note });
      }
    } catch (err) {
      setExtractError(
        err instanceof Error ? err.message : "Failed to analyze groceries"
      );
    } finally {
      setExtracting(false);
    }
  };

  const updateRow = (idx: number, patch: Partial<ExtractedGroceryItem>) => {
    setExtractedItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const removeRow = (idx: number) => {
    setExtractedItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const addBlankRow = () => {
    setExtractedItems((prev) => [
      ...prev,
      {
        id: `ext-${Date.now()}`,
        name: "New Item",
        quantity: 1,
        unit: "pcs",
        category: "Other",
        storage: "Refrigerator",
        expiryDate: isoDateOffset(5),
        isEstimatedExpiry: false,
      },
    ]);
  };

  const handleConfirm = () => {
    if (extractedItems.length === 0) return;
    addInventoryItems(extractedItems);
    setIsVoiceModalOpen(false);
  };

  return (
    <AnimatePresence>
      {isVoiceModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsVoiceModalOpen(false)}
            className="fixed inset-0 bg-[#1B1B1B]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl ft-glass-card border border-white/80 shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#ECEAE7] bg-white/70 backdrop-blur-xl px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#E41D2D]">
                  Voice-First Grocery Entry
                </p>
                <h2
                  id="voice-modal-title"
                  className="text-lg font-bold tracking-tight text-[#1B1B1B]"
                >
                  Tell BiteKeep what you bought
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close voice grocery modal"
                onClick={() => setIsVoiceModalOpen(false)}
                className="rounded-full p-2 text-[#777777] hover:bg-[#F7F5F2] hover:text-[#1B1B1B] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Microphone Hero Area */}
              <div className="rounded-2xl bg-[#F7F5F2] border border-[#ECEAE7] p-6 flex flex-col items-center text-center gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    status === "listening" ? stopListening() : startListening()
                  }
                  aria-label={
                    status === "listening" ? "Stop listening" : "Start speaking"
                  }
                  className={`relative flex h-20 w-20 items-center justify-center rounded-full transition-colors shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E41D2D] focus-visible:ring-offset-2 cursor-pointer ${
                    status === "listening"
                      ? "bg-[#C81929] text-white"
                      : "bg-[#E41D2D] text-white hover:bg-[#C81929]"
                  }`}
                >
                  {status === "listening" && (
                    <motion.span
                      animate={{ scale: [1, 1.38, 1], opacity: [0.45, 0, 0.45] }}
                      transition={{ duration: 1.6, repeat: Infinity }}
                      className="absolute inset-0 rounded-full bg-[#E41D2D]"
                    />
                  )}
                  {status === "listening" ? (
                    <MicOff className="h-8 w-8 relative z-10" />
                  ) : (
                    <Mic className="h-8 w-8 relative z-10" />
                  )}
                </motion.button>

                {/* Waveform when listening */}
                {status === "listening" ? (
                  <div className="flex items-center gap-1 h-6" aria-hidden="true">
                    {[0.3, 0.7, 1, 0.5, 0.9, 0.4, 0.8].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={{ scaleY: [0.35, h, 0.35] }}
                        transition={{
                          duration: 0.7,
                          repeat: Infinity,
                          delay: i * 0.08,
                        }}
                        className="w-1 h-6 rounded-full bg-[#E41D2D] origin-center"
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-[#1B1B1B]">
                    {isSupported
                      ? "Tap the microphone and speak naturally"
                      : "Speech recognition unavailable in this browser — type below"}
                  </p>
                )}

                {errorMessage && (
                  <p className="text-xs text-[#D66B5D] flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errorMessage}
                  </p>
                )}

                {/* Text Fallback & Transcription Input */}
                <div className="w-full space-y-2 text-left">
                  <label
                    htmlFor="grocery-transcript"
                    className="text-xs font-semibold text-[#777777]"
                  >
                    Transcript / Text Fallback
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="grocery-transcript"
                      type="text"
                      value={manualText}
                      onChange={(e) => {
                        setManualText(e.target.value);
                        setTranscript(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleExtract();
                      }}
                      placeholder="e.g. I bought one litre milk, four tomatoes, six eggs and two bananas"
                      className="flex-1 rounded-xl border border-[#ECEAE7] bg-white px-4 py-2.5 text-sm text-[#1B1B1B] placeholder:text-[#777777]/70 focus:border-[#E41D2D] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleExtract()}
                      disabled={extracting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B1B1B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#333333] disabled:opacity-60 transition-colors shrink-0"
                    >
                      {extracting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Extracting...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 text-[#E41D2D]" />
                          Extract Items
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Quick Demo Phrases */}
                <div className="w-full flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-medium text-[#777777] mr-1">
                    Try saying:
                  </span>
                  {SAMPLE_PHRASES.map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => {
                        setManualText(phrase);
                        handleExtract(phrase);
                      }}
                      className="rounded-full border border-[#ECEAE7] bg-white px-3 py-1 text-[11px] font-medium text-[#1B1B1B] hover:border-[#E41D2D]/40 hover:text-[#E41D2D] transition-colors text-left"
                    >
                      &ldquo;{phrase}&rdquo;
                    </button>
                  ))}
                </div>
              </div>

              {extractError && (
                <div className="rounded-xl border border-[#D66B5D]/30 bg-[#D66B5D]/10 px-4 py-3 text-sm text-[#9E3528] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{extractError}</span>
                </div>
              )}

              {/* Review & Confirmation Section */}
              {extractedItems.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#1B1B1B]">
                        Review Extracted Groceries ({extractedItems.length})
                      </h3>
                      {sourceInfo && (
                        <p className="text-xs text-[#777777] flex items-center gap-1.5 mt-0.5">
                          <Info className="h-3.5 w-3.5 text-[#E7A33E]" />
                          <span>
                            {sourceInfo.source === "gemini-ai"
                              ? "Gemini AI"
                              : "Demo Fallback Parser"}{" "}
                            — {sourceInfo.note}
                          </span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={addBlankRow}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#ECEAE7] px-3 py-1.5 text-xs font-semibold text-[#1B1B1B] hover:bg-[#F7F5F2]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Row
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {extractedItems.map((item, idx) => (
                      <div
                        key={item.id ?? idx}
                        className="rounded-xl border border-[#ECEAE7] bg-[#F7F5F2]/60 p-3.5 space-y-2.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                          <div className="sm:col-span-4">
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                              Item
                            </label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                updateRow(idx, { name: e.target.value })
                              }
                              className="w-full rounded-lg border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-sm font-medium text-[#1B1B1B]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                              Qty
                            </label>
                            <input
                              type="number"
                              min={0.1}
                              step={0.5}
                              value={item.quantity}
                              onChange={(e) =>
                                updateRow(idx, {
                                  quantity: Math.max(0.1, Number(e.target.value)),
                                })
                              }
                              className="w-full rounded-lg border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-sm font-mono text-[#1B1B1B]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                              Unit
                            </label>
                            <input
                              type="text"
                              value={item.unit}
                              onChange={(e) =>
                                updateRow(idx, { unit: e.target.value })
                              }
                              className="w-full rounded-lg border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-sm text-[#1B1B1B]"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                              Expiry{" "}
                              {item.isEstimatedExpiry ? (
                                <span className="text-[#E7A33E]">(Est.)</span>
                              ) : (
                                "(Set)"
                              )}
                            </label>
                            <input
                              type="date"
                              value={item.expiryDate ?? ""}
                              onChange={(e) =>
                                updateRow(idx, {
                                  expiryDate: e.target.value || null,
                                  isEstimatedExpiry: false,
                                })
                              }
                              className="w-full rounded-lg border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-xs font-mono text-[#1B1B1B]"
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end pt-4 sm:pt-4">
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeRow(idx)}
                              className="rounded-lg p-1.5 text-[#777777] hover:bg-white hover:text-[#D66B5D] transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <select
                            aria-label="Category"
                            value={item.category}
                            onChange={(e) =>
                              updateRow(idx, {
                                category: e.target.value as Category,
                              })
                            }
                            className="rounded-lg border border-[#ECEAE7] bg-white px-2.5 py-1 text-xs text-[#1B1B1B]"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label="Storage"
                            value={item.storage}
                            onChange={(e) =>
                              updateRow(idx, {
                                storage: e.target.value as StorageLocation,
                              })
                            }
                            className="rounded-lg border border-[#ECEAE7] bg-white px-2.5 py-1 text-xs text-[#1B1B1B]"
                          >
                            {STORAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          {item.isEstimatedExpiry && (
                            <span className="text-[11px] text-[#9B6612] bg-[#E7A33E]/15 px-2 py-0.5 rounded-full">
                              AI-estimated expiry — edit date if package differs
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#ECEAE7]">
                    <button
                      type="button"
                      onClick={() => setIsVoiceModalOpen(false)}
                      className="rounded-xl border border-[#ECEAE7] px-4 py-2.5 text-sm font-semibold text-[#1B1B1B] hover:bg-[#F7F5F2]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#C81929] shadow-sm transition-colors"
                    >
                      <Check className="h-4 w-4" />
                      Confirm & Add to Kitchen
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
