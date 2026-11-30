"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Check,
  ChefHat,
  Clock,
  Flame,
  Loader2,
  Mic,
  MicOff,
  Send,
  ShoppingBag,
  Sparkles,
  User,
  Utensils,
  Volume2,
  X,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { daysUntilExpiry } from "@/lib/kitchen-utils";
import type { AssistantResponse } from "@/lib/schemas";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  actionData?: AssistantResponse;
  confirmed?: boolean;
  dismissed?: boolean;
}

const PROMPT_TILES = [
  {
    icon: <Flame className="h-3.5 w-3.5 text-[#E41D2D]" />,
    label: "What is expiring soon?",
    badge: "Urgent Check",
    query: "What ingredients are expiring soon in my kitchen?",
  },
  {
    icon: <Utensils className="h-3.5 w-3.5 text-[#397A52]" />,
    label: "What can I cook tonight?",
    badge: "Recipe Match",
    query: "What can I cook with the ingredients I have right now?",
  },
  {
    icon: <ShoppingBag className="h-3.5 w-3.5 text-[#D97706]" />,
    label: "Add groceries to list",
    badge: "Quick Restock",
    query: "Add onions, eggs, and Greek yogurt to my shopping list",
  },
  {
    icon: <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />,
    label: "Zero-waste meal plan",
    badge: "Smart Prep",
    query: "Suggest a zero-waste dinner plan using my oldest produce first",
  },
];

function AssistantInner() {
  const searchParams = useSearchParams();
  const {
    inventory,
    recipes,
    shoppingList,
    settings,
    addInventoryItems,
    consumeInventoryItem,
    removeInventoryItem,
    addShoppingItem,
    showToast,
  } = useKitchen();

  const {
    status,
    transcript,
    startListening,
    stopListening,
  } = useVoiceRecognition();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: `Hello ${settings.userName || "Chef"}! I am your FreshTrack Culinary Intelligence Engine. I monitor ${inventory.length} ingredients across your kitchen in real time. Ask me what is expiring, request tailored recipes, or tell me what ingredients you consumed.`,
      timestamp: "Just now",
    },
  ]);

  // Audio recording timer simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "listening") {
      setRecordingSeconds(0);
      timer = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(timer);
  }, [status]);

  // Sync transcript from voice recognition
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const now = new Date();
    const timeString = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: query,
      timestamp: timeString,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          inventory,
          recipes,
          shoppingList,
        }),
      });
      const data: AssistantResponse = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          actionData: data,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: "I encountered a hiccup processing your kitchen request. Please check your network or try again.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialQ = searchParams.get("q");
    if (initialQ) {
      sendMessage(initialQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfirmAction = (
    msgId: string,
    actionData: AssistantResponse
  ) => {
    if (actionData.action === "ADD_ITEM" && actionData.extractedItems) {
      addInventoryItems(actionData.extractedItems);
    } else if (
      actionData.action === "CONSUME_ITEM" &&
      actionData.targetItemName
    ) {
      const ok = consumeInventoryItem(
        actionData.targetItemName,
        actionData.quantityDelta ?? 1
      );
      showToast({
        title: ok
          ? `Updated ${actionData.targetItemName}`
          : `${actionData.targetItemName} not found in kitchen`,
        variant: ok ? "success" : "info",
      });
    } else if (
      actionData.action === "REMOVE_ITEM" &&
      actionData.targetItemName
    ) {
      const match = inventory.find((i) =>
        i.name.toLowerCase().includes(actionData.targetItemName!.toLowerCase())
      );
      if (match) removeInventoryItem(match.id);
    } else if (
      actionData.action === "ADD_TO_SHOPPING_LIST" &&
      actionData.shoppingItems
    ) {
      for (const s of actionData.shoppingItems) {
        addShoppingItem(s);
      }
      showToast({
        title: "Added items to shopping list",
        variant: "success",
      });
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, confirmed: true } : m))
    );
  };

  const expiringItems = inventory.filter((item) => {
    const d = daysUntilExpiry(item.expiryDate);
    return d !== null && d <= 3;
  });

  return (
    <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-10rem)] lg:h-[calc(100vh-7.5rem)] space-y-3.5">
      {/* ── Custom Distinctive Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#397A52] animate-pulse" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#E41D2D]">
              Conversational Engine · Neural Kitchen OS
            </p>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1B1B1B] mt-0.5">
            Artisan Kitchen Intelligence &amp; Culinary Reasoning
          </h1>
        </div>

        {/* Live Status Indicators */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 backdrop-blur-md px-3 py-1 text-xs font-semibold text-[#1B1B1B] shadow-xs">
            <Activity className="h-3.5 w-3.5 text-[#397A52]" />
            {inventory.length} items synced
          </span>
          {expiringItems.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E41D2D]/10 border border-[#E41D2D]/30 px-3 py-1 text-xs font-bold text-[#C81929] shadow-xs animate-pulse">
              <Flame className="h-3.5 w-3.5 text-[#E41D2D]" />
              {expiringItems.length} urgent
            </span>
          )}
        </div>
      </div>

      {/* ── Expressive Animated Quick Action Tiles ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
        {PROMPT_TILES.map((tile) => (
          <motion.button
            key={tile.label}
            type="button"
            whileHover={{ y: -2, scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => sendMessage(tile.query)}
            className="flex flex-col items-start gap-1 p-3 rounded-2xl ft-glass-card border border-white/80
                       hover:border-[#E41D2D]/40 text-left transition-all shadow-xs cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full">
              <span className="p-1.5 rounded-xl bg-white shadow-xs group-hover:scale-110 transition-transform">
                {tile.icon}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#ECEAE7] text-[#777777] group-hover:bg-[#E41D2D]/10 group-hover:text-[#E41D2D] transition-colors">
                {tile.badge}
              </span>
            </div>
            <p className="text-xs font-bold text-[#1B1B1B] mt-1 group-hover:text-[#E41D2D] transition-colors line-clamp-1">
              {tile.label}
            </p>
          </motion.button>
        ))}
      </div>

      {/* ── Messages Chat Surface ── */}
      <div className="flex-1 overflow-y-auto rounded-3xl ft-glass-card p-4 sm:p-6 space-y-4 overscroll-contain border border-white/85 shadow-sm">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={`flex items-start gap-2.5 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {/* Assistant Avatar Badge */}
              {!isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E41D2D] to-[#B51422] text-white shadow-sm mt-0.5">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl px-4 sm:px-5 py-3.5 space-y-3 shadow-xs ${
                  isUser
                    ? "bg-gradient-to-r from-[#1B1B1B] to-[#2B2B2B] text-white rounded-tr-xs"
                    : "bg-white/80 backdrop-blur-md text-[#1B1B1B] border border-white/90 rounded-tl-xs"
                }`}
              >
                {/* Header row with role and time */}
                <div className="flex items-center justify-between gap-3 text-[10px] font-semibold opacity-70 border-b border-current/10 pb-1.5">
                  <span>{isUser ? "You" : "Culinary Engine"}</span>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Message Body Text */}
                <p className="text-sm leading-relaxed whitespace-pre-wrap font-normal">
                  {msg.text}
                </p>

                {/* Recommended Recipes Interactive Cards */}
                {msg.actionData?.recommendedRecipeIds &&
                  msg.actionData.recommendedRecipeIds.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#E41D2D]">
                        Suggested Recipes
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.actionData.recommendedRecipeIds.map((rid) => {
                          const rec = recipes.find((r) => r.id === rid);
                          if (!rec) return null;
                          return (
                            <Link
                              key={rec.id}
                              href={`/recipes/${rec.id}`}
                              className="group flex items-center gap-3 rounded-2xl bg-white/90 border border-[#ECEAE7] p-2.5
                                         hover:border-[#E41D2D] hover:shadow-sm transition-all"
                            >
                              <img
                                src={rec.image}
                                alt={rec.title}
                                className="h-12 w-12 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-xs text-[#1B1B1B] truncate group-hover:text-[#E41D2D] transition-colors">
                                  {rec.title}
                                </p>
                                <p className="text-[11px] text-[#777777] flex items-center gap-1 mt-0.5">
                                  <Clock className="h-3 w-3" />
                                  {rec.cookingTimeMinutes}m · {rec.difficulty}
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 text-[#777777] group-hover:text-[#E41D2D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* Controlled Action Confirmation Interactive Card */}
                {msg.actionData?.requiresConfirmation &&
                  !msg.confirmed &&
                  !msg.dismissed && (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="rounded-2xl bg-[#FAF8F5] border border-[#E41D2D]/20 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E41D2D] block">
                          Pending Kitchen Action
                        </span>
                        <span className="text-xs font-semibold text-[#1B1B1B]">
                          Action: {msg.actionData.action.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setMessages((prev) =>
                              prev.map((m) =>
                                m.id === msg.id ? { ...m, dismissed: true } : m
                              )
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-[#ECEAE7] bg-white px-3 py-1.5 text-xs font-semibold text-[#777777] hover:bg-[#ECEAE7]/50 transition-colors cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleConfirmAction(msg.id, msg.actionData!)
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-[#E41D2D] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#C81929] shadow-xs active:scale-95 transition-all cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          Execute Action
                        </button>
                      </div>
                    </motion.div>
                  )}

                {msg.confirmed && (
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#397A52] pt-1">
                    <Check className="h-4 w-4" />
                    Kitchen inventory updated successfully
                  </div>
                )}
              </div>

              {/* User Avatar Badge */}
              {isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1B1B1B] text-white text-xs font-bold shadow-sm mt-0.5">
                  <User className="h-4 w-4" />
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Thinking Indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 text-xs font-semibold text-[#777777] pl-10"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#E41D2D]/10 text-[#E41D2D]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </div>
            <span>Reasoning culinary combinations &amp; pantry matches...</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Docked Smart Command Bar with Metronome Audio & Styled Send ── */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="rounded-2xl ft-glass-card p-2 flex items-center gap-2 border border-white/90 shadow-md relative shrink-0"
      >
        {/* Metronome / Rhythm Audio Waveform Microphone Button */}
        <div className="relative">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title={
              status === "listening"
                ? "Recording voice... Click to finish"
                : "Rhythmic voice input — Click to speak"
            }
            aria-label={
              status === "listening" ? "Stop microphone" : "Start microphone"
            }
            onClick={() =>
              status === "listening" ? stopListening() : startListening()
            }
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all shadow-sm cursor-pointer select-none
                       focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none ${
                         status === "listening"
                           ? "bg-[#C81929] text-white ring-4 ring-[#E41D2D]/25"
                           : "bg-[#E41D2D] text-white hover:bg-[#C81929]"
                       }`}
          >
            {status === "listening" ? (
              <MicOff className="h-5 w-5 relative z-10" />
            ) : (
              <Mic className="h-5 w-5 relative z-10" />
            )}
          </motion.button>

          {/* Rhythmic Metronome Waveform Visualizer (when listening) */}
          {status === "listening" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute -top-11 left-0 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B1B1B] text-white shadow-lg text-[10px] font-mono z-20 whitespace-nowrap"
            >
              {/* Metronome Bars */}
              <div className="flex items-center gap-0.5 h-3">
                {[0.4, 0.9, 0.6, 1.0, 0.5, 0.8, 0.3].map((h, i) => (
                  <motion.span
                    key={i}
                    animate={{ scaleY: [0.3, h, 0.3] }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      delay: i * 0.07,
                      ease: "easeInOut",
                    }}
                    className="w-0.5 h-3 rounded-full bg-[#E41D2D] origin-bottom"
                  />
                ))}
              </div>
              <span className="font-bold text-[#E41D2D]">REC</span>
              <span>00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}</span>
            </motion.div>
          )}
        </div>

        {/* Input Text Box */}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask FreshTrack anything (e.g. 'What can I cook with tomatoes & eggs?')..."
          className="flex-1 rounded-xl border border-transparent bg-transparent px-3 py-2 text-sm text-[#1B1B1B]
                     placeholder:text-[#777777] focus:outline-none focus:bg-white/50 transition-all font-medium"
        />

        {/* Character Count / Rhythm Meter */}
        {input.length > 0 && (
          <span className="text-[10px] font-mono font-semibold text-[#777777] px-2 py-1 rounded-md bg-[#ECEAE7]/80 shrink-0">
            {input.length} chars
          </span>
        )}

        {/* Expressive Flying Send Button */}
        <motion.button
          type="submit"
          disabled={loading || !input.trim()}
          whileHover={
            !loading && input.trim()
              ? { scale: 1.04, y: -1 }
              : undefined
          }
          whileTap={
            !loading && input.trim()
              ? { scale: 0.96 }
              : undefined
          }
          className={`flex items-center gap-2 rounded-xl px-4 sm:px-5 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer select-none
                     focus-visible:ring-2 focus-visible:ring-[#E41D2D]/60 focus-visible:outline-none ${
                       input.trim()
                         ? "bg-[#1B1B1B] text-white hover:bg-[#333333] active:scale-[0.98]"
                         : "bg-[#ECEAE7] text-[#777777] cursor-not-allowed opacity-60"
                     }`}
        >
          <motion.span
            animate={
              input.trim()
                ? { x: [0, 2, 0], y: [0, -1, 0] }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Send className="h-3.5 w-3.5" />
          </motion.span>
          <span className="hidden sm:inline">Send</span>
        </motion.button>
      </form>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-[#777777] flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-[#E41D2D]" />
          Connecting to Culinary Intelligence Engine...
        </div>
      }
    >
      <AssistantInner />
    </Suspense>
  );
}
