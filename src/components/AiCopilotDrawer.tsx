"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  ChefHat,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  RotateCcw,
  Undo2,
  ShieldAlert,
  ArrowRight,
  BrainCircuit,
  Settings2,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { getCopilotPageContext } from "@/lib/copilot-context";
import type { AssistantResponse } from "@/lib/schemas";
import { getSpeechLocale } from "@/lib/i18n";
import Avatar from "@/components/ui/components-primitives-avatar";
import { AiThinkingOrb } from "@/components/ui/ai-thinking-orb";

interface ChatMessage {
  id: string;
  sender: "user" | "copilot";
  text: string;
  timestamp: string;
  actionData?: AssistantResponse;
  actionStatus?: "pending" | "confirmed" | "undone";
}

interface AiCopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

export function AiCopilotDrawer({
  isOpen,
  onClose,
  initialPrompt = "",
}: AiCopilotDrawerProps) {
  const pathname = usePathname();
  const {
    inventory,
    recipes,
    shoppingList,
    activeRescuePlan,
    kitchenMemory,
    addInventoryItems,
    consumeInventoryItem,
    removeInventoryItem,
    addShoppingItem,
    createRescuePlan,
    undoLastAction,
    canUndo,
    lastUndoDescription,
    showToast,
    settings,
  } = useKitchen();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const latestVoiceTranscriptRef = useRef<string>("");
  const lastHandledPromptRef = useRef<string>("");

  const pageContext = getCopilotPageContext(
    pathname,
    inventory,
    recipes,
    shoppingList,
    activeRescuePlan,
    kitchenMemory
  );

  // Initialize first welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const isTelugu = settings?.language === "Telugu";
      const isHinglish = settings?.language === "Hinglish";
      const welcomeText = isTelugu
        ? `నమస్కారం! నేను మీ BiteKeep Copilot ని. మీ **${pageContext.pageName}** (${pageContext.summary}) కి సిద్ధంగా ఉన్నాను. నాతో English, Hinglish లేదా Telugu లో మాట్లాడండి!`
        : isHinglish
          ? `Namaste! Main aapka BiteKeep Copilot hoon. Main aapke **${pageContext.pageName}** (${pageContext.summary}) ke sath sync hoon. Mujhse English ya Hinglish me kuch bhi puchiye!`
          : `Hi! I'm your BiteKeep Copilot. I'm actively tuned into your **${pageContext.pageName}** (${pageContext.summary}). Ask me anything in English, Hinglish, or Telugu!`;

      setMessages([
        {
          id: "welcome-1",
          sender: "copilot",
          text: welcomeText,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  }, [pageContext.pageName, pageContext.summary, messages.length, settings?.language]);

  // Handle initialPrompt if passed
  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt !== lastHandledPromptRef.current) {
      lastHandledPromptRef.current = initialPrompt;
      setInputText(initialPrompt);
      handleSendMessage(initialPrompt);
    }
  }, [isOpen, initialPrompt]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  // Voice recognition setup (English, Hinglish, Hindi, Telugu)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = getSpeechLocale(settings?.language);

        recognition.onresult = (event: any) => {
          let transcript = "";
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setInputText(transcript);
          if (transcript.trim()) {
            latestVoiceTranscriptRef.current = transcript.trim();
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          const text = latestVoiceTranscriptRef.current;
          if (text) {
            latestVoiceTranscriptRef.current = "";
            handleSendMessage(text);
          }
        };

        recognitionRef.current = recognition;
      }
    }
  }, [settings?.language]);

  const toggleListening = async () => {
    // 1. If currently listening, stop
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch { }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    // 2. Primary: High-speed browser SpeechRecognition (zero quota, real-time typing)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = getSpeechLocale(settings?.language);
        latestVoiceTranscriptRef.current = "";
        recognitionRef.current.start();
        setIsListening(true);
        return;
      } catch {
        // Fall through to MediaRecorder if recognition throws
      }
    }

    // 3. Fallback: MediaRecorder -> /api/ai/transcribe
    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== "undefined"
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mimeType = MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/mp4";
        const recorder = new MediaRecorder(stream, { mimeType });
        audioChunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(audioChunksRef.current, { type: mimeType });
          if (blob.size < 200) return;

          setIsTyping(true);
          try {
            const base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(String(reader.result || ""));
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });

            const res = await fetch("/api/ai/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType,
                language: settings?.language ?? "English",
              }),
            });
            const data = await res.json();
            if (data.ok && data.transcript) {
              setInputText(data.transcript);
              await handleSendMessage(data.transcript);
            } else if (data.message) {
              showToast({
                title: "Voice Assistant",
                description: data.message,
                variant: "info",
              });
            }
          } catch {
            showToast({
              title: "Voice Assistant",
              description: "Voice capture completed. You can edit and send below.",
              variant: "info",
            });
          } finally {
            setIsTyping(false);
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsListening(true);
        return;
      } catch {
        // failed mic access
      }
    }

    showToast({
      title: "Microphone Access Required",
      description: "Please allow microphone access or type your command below.",
      variant: "info",
    });
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          language: settings.language || "English",
          inventory,
          recipes,
          shoppingList,
        }),
      });

      if (!res.ok) throw new Error("Request failed");
      const data: AssistantResponse = await res.json();

      const copilotMsg: ChatMessage = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        actionData: data,
        actionStatus: data.requiresConfirmation ? "pending" : "confirmed",
      };

      setMessages((prev) => [...prev, copilotMsg]);
    } catch {
      // Local deterministic fallback
      const copilotMsg: ChatMessage = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        text: "I am working in offline demo mode. You can tell me what you bought, ask what's expiring, or ask to plan meals!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, copilotMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleExecuteAction = (msgId: string, actionData: AssistantResponse) => {
    switch (actionData.action) {
      case "ADD_ITEM":
        if (actionData.extractedItems && actionData.extractedItems.length > 0) {
          addInventoryItems(actionData.extractedItems);
        }
        break;
      case "CONSUME_ITEM":
        if (actionData.targetItemName) {
          consumeInventoryItem(actionData.targetItemName, actionData.quantityDelta);
        }
        break;
      case "REMOVE_ITEM":
        if (actionData.targetItemName) {
          const match = inventory.find(
            (i) => i.name.toLowerCase() === actionData.targetItemName?.toLowerCase()
          );
          if (match) removeInventoryItem(match.id);
        }
        break;
      case "ADD_TO_SHOPPING_LIST":
        if (actionData.shoppingItems) {
          for (const item of actionData.shoppingItems) {
            addShoppingItem(item);
          }
        }
        break;
      case "GENERATE_RESCUE_PLAN":
        createRescuePlan(3, "3-Day Food Rescue Plan");
        break;
      default:
        break;
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, actionStatus: "confirmed" } : m))
    );
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        sender: "copilot",
        text: `Chat cleared. Ready for your commands in **${pageContext.pageName}**!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1B1B1B]/40 backdrop-blur-xs"
        />

        {/* Drawer Window */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full sm:w-[440px] max-w-full bg-gradient-to-b from-[#FAF6F0]/98 via-[#F4EEE6]/96 to-[#EDE6DC]/98 backdrop-blur-2xl border-l border-white/70 h-full flex flex-col shadow-2xl"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-white/60 bg-white/40 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <Avatar color="red" size="sm" blinking />
              <div>
                <h3 className="text-sm font-extrabold text-[#1B1B1B] flex items-center gap-1.5">
                  Byte AI Agent
                  <span className="rounded-full bg-[#397A52]/15 px-2 py-0.5 text-[10px] font-bold text-[#397A52]" title="Powered by Google Gemini 3.1 Flash-Lite with automatic failover">
                    Gemini 3.1 Flash-Lite
                  </span>
                </h3>
                <p className="text-[11px] text-[#777777] font-medium">
                  {pageContext.badgeLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowMemoryModal(!showMemoryModal)}
                title="Kitchen Memory & Behavioral Stats"
                className="p-1.5 rounded-lg text-[#777777] hover:bg-white hover:text-[#1B1B1B] transition-colors cursor-pointer"
              >
                <BrainCircuit className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear Chat History"
                className="p-1.5 rounded-lg text-[#777777] hover:bg-white hover:text-[#1B1B1B] transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#777777] hover:bg-white hover:text-[#1B1B1B] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Kitchen Memory Dropdown Preview */}
          <AnimatePresence>
            {showMemoryModal && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="border-b border-white/60 bg-white/70 p-4 space-y-2 text-xs text-[#1B1B1B] shrink-0"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5 text-[#1B1B1B]">
                    <BrainCircuit className="h-4 w-4 text-[#E41D2D]" />
                    Kitchen Memory & Habits
                  </span>
                  <span className="text-[10px] text-[#777777]">Rule-based signals</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="rounded-xl bg-[#FAF6F0] p-2 border border-[#ECEAE7]">
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">
                      Avg Cook Time
                    </span>
                    <strong className="text-sm font-black text-[#1B1B1B]">
                      {kitchenMemory.averageCookTimeMinutes} mins
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#FAF6F0] p-2 border border-[#ECEAE7]">
                    <span className="text-[#777777] block text-[10px] uppercase font-bold">
                      Meals Cooked
                    </span>
                    <strong className="text-sm font-black text-[#397A52]">
                      {kitchenMemory.totalCookedMealsCount} meals
                    </strong>
                  </div>
                </div>
                {kitchenMemory.mostWastedItems.length > 0 && (
                  <p className="text-[11px] text-[#777777] pt-1">
                    Watchlist (frequently wasted):{" "}
                    <strong>
                      {kitchenMemory.mostWastedItems.map((w) => w.name).join(", ")}
                    </strong>
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Undo Banner if an undoable action was recently triggered */}
          {canUndo && (
            <div className="bg-[#1B1B1B] text-white px-4 py-2 flex items-center justify-between text-xs shrink-0">
              <span className="truncate pr-2">{lastUndoDescription}</span>
              <button
                type="button"
                onClick={() => undoLastAction()}
                className="inline-flex items-center gap-1 rounded bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[11px] font-bold transition-colors cursor-pointer"
              >
                <Undo2 className="h-3 w-3" />
                Undo
              </button>
            </div>
          )}

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-xs ${isUser
                      ? "bg-[#1B1B1B] text-white rounded-br-xs"
                      : "bg-white/90 border border-white/80 text-[#1B1B1B] rounded-bl-xs"
                      }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Action Confirmation Card */}
                    {msg.actionData && msg.actionData.requiresConfirmation && (
                      <div className="mt-3 pt-2.5 border-t border-[#ECEAE7] space-y-2">
                        {msg.actionStatus === "confirmed" ? (
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#397A52]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Action Executed Successfully
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#777777]">
                              Confirm action:
                            </span>
                            <button
                              type="button"
                              onClick={() => handleExecuteAction(msg.id, msg.actionData!)}
                              className="rounded-lg bg-[#E41D2D] hover:bg-[#C81929] px-3 py-1 text-[11px] font-bold text-white shadow-xs transition-colors cursor-pointer"
                            >
                              Execute Action
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-[#777777] mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isTyping && (
              <div className="py-2 px-1">
                <AiThinkingOrb />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Contextual Suggestion Pills */}
          <div className="px-4 py-2 border-t border-white/60 bg-white/30 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
              {pageContext.suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  className="shrink-0 rounded-full bg-white/80 hover:bg-white border border-white/90 px-3 py-1 text-[11px] font-medium text-[#1B1B1B] hover:text-[#E41D2D] shadow-2xs transition-colors cursor-pointer truncate max-w-[200px]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Audio Visualizer Wave while listening */}
          {isListening && (
            <div className="px-4 py-2 bg-[#E41D2D]/10 border-t border-[#E41D2D]/20 flex items-center justify-between text-xs font-bold text-[#E41D2D] shrink-0">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-[#E41D2D] animate-ping" />
                <span>Listening (English / Hindi / Hinglish)...</span>
              </div>
              <button
                type="button"
                onClick={toggleListening}
                className="text-xs text-[#E41D2D] underline cursor-pointer"
              >
                Stop
              </button>
            </div>
          )}

          {/* Input Bar */}
          <div className="p-4 border-t border-white/60 bg-white/50 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2 rounded-2xl bg-white border border-white/80 p-1.5 pl-3 shadow-sm focus-within:border-[#E41D2D]/50 focus-within:ring-2 focus-within:ring-[#E41D2D]/15 transition-all"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask Byte anything about your kitchen..."
                className="flex-1 bg-transparent text-xs text-[#1B1B1B] placeholder:text-[#777777] focus:outline-none"
              />

              <button
                type="button"
                onClick={toggleListening}
                className={`p-2 rounded-xl transition-all cursor-pointer ${isListening
                  ? "bg-[#E41D2D] text-white shadow-xs animate-pulse"
                  : "text-[#777777] hover:bg-[#FAF6F0] hover:text-[#1B1B1B]"
                  }`}
                title="Speak naturally in English or Hindi"
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              <button
                type="submit"
                disabled={!inputText.trim() || isTyping}
                className="p-2 rounded-xl bg-[#1B1B1B] hover:bg-[#333333] text-white transition-all active:scale-95 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
