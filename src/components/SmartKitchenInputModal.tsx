"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Video,
  Image as ImageIcon,
  Receipt,
  Mic,
  MicOff,
  PenLine,
  X,
  Plus,
  Trash2,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  Layers,
  Info,
} from "lucide-react";
import { useKitchen } from "@/context/KitchenContext";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import type {
  Category,
  ExtractedGroceryItem,
  StorageLocation,
} from "@/lib/schemas";
import { isoDateOffset } from "@/lib/sample-data";

type InputMode =
  | "camera"
  | "video"
  | "gallery"
  | "receipt"
  | "voice"
  | "manual";

const CATEGORIES: Category[] = [
  "Vegetables",
  "Fruits",
  "Dairy",
  "Meat",
  "Grains",
  "Pantry",
  "Cooked Leftovers",
  "Other",
];

const STORAGES: StorageLocation[] = ["Refrigerator", "Freezer", "Pantry"];

const SAMPLE_VOICE_PHRASES = [
  "I bought 1L milk, 4 tomatoes, 6 eggs and 2 bananas",
  "6 anday aur 1 packet bread add karo",
  "Add 200 grams paneer and one bunch spinach",
];

interface SmartKitchenInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: InputMode;
  initialItems?: Array<ExtractedGroceryItem & { sourceMode?: string }>;
}

export function SmartKitchenInputModal({
  isOpen,
  onClose,
  defaultMode = "voice",
  initialItems,
}: SmartKitchenInputModalProps) {
  const { addInventoryItems, showToast } = useKitchen();

  const [mode, setMode] = useState<InputMode>(defaultMode);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Unified items matrix ready for review/confirmation
  const [reviewItems, setReviewItems] = useState<
    Array<ExtractedGroceryItem & { sourceMode?: string }>
  >([]);
  const [hasProcessed, setHasProcessed] = useState(false);

  // Camera Live Stream state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);

  // Video recording state
  const [recordingVideo, setRecordingVideo] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);

  // Voice Recognition state
  const {
    status: voiceStatus,
    transcript: voiceTranscript,
    setTranscript: setVoiceTranscript,
    startListening,
    stopListening,
    resetVoice,
  } = useVoiceRecognition();
  const [manualVoiceText, setManualVoiceText] = useState("");

  // Clean up media streams on close
  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      setCapturedPhotos([]);
      setVideoBlobUrl(null);
      setReviewItems([]);
      setHasProcessed(false);
      setErrorMessage(null);
      stopListening();
      resetVoice();
    } else {
      setMode(defaultMode);
      if (initialItems && initialItems.length > 0) {
        setReviewItems(initialItems);
        setHasProcessed(true);
      }
    }
  }, [isOpen, defaultMode, initialItems]);

  // Manage camera stream when entering/leaving camera or video mode
  const startCameraStream = async () => {
    try {
      setErrorMessage(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: mode === "video",
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraActive(false);
      setErrorMessage(
        "Camera stream not directly accessible or permission denied. You can select photos from your device gallery or upload a video instead."
      );
    }
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // 1. Snapshot capture from live camera
  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      setCapturedPhotos((prev) => [...prev, dataUrl]);
    }
  };

  // 2. Client-side Video frame extraction (1 frame every 1.5s, max 4 frames)
  const extractFramesFromVideo = async (videoUrl: string): Promise<string[]> => {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.src = videoUrl;
      v.muted = true;
      v.crossOrigin = "anonymous";

      const frames: string[] = [];
      v.onloadedmetadata = async () => {
        const duration = Math.min(v.duration || 4, 8);
        const interval = Math.max(1.2, duration / 3);
        const canvas = document.createElement("canvas");
        canvas.width = 480;
        canvas.height = 360;
        const ctx = canvas.getContext("2d");

        for (let t = 0.5; t < duration && frames.length < 4; t += interval) {
          v.currentTime = t;
          await new Promise((r) => {
            v.onseeked = r;
          });
          if (ctx) {
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            frames.push(canvas.toDataURL("image/jpeg", 0.75));
          }
        }
        resolve(frames);
      };
      v.onerror = () => resolve([]);
    });
  };

  // 3. Process inputs through the unified extraction API
  const processExtraction = async (
    params: {
      mode: InputMode;
      transcript?: string;
      images?: string[];
    }
  ) => {
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!res.ok) throw new Error("Recognition failed");
      const data = await res.json();
      const extracted: ExtractedGroceryItem[] = data.items ?? [];

      // Duplicate consolidation: merge items if item name matches
      const consolidatedMap = new Map<string, ExtractedGroceryItem>();
      for (const item of extracted) {
        const key = item.name.toLowerCase().trim();
        if (consolidatedMap.has(key)) {
          const existing = consolidatedMap.get(key)!;
          existing.quantity += item.quantity;
        } else {
          consolidatedMap.set(key, { ...item });
        }
      }

      const consolidatedList = Array.from(consolidatedMap.values()).map((i) => ({
        ...i,
        sourceMode: params.mode,
      }));

      setReviewItems(consolidatedList);
      setHasProcessed(true);
      stopCameraStream();
    } catch {
      setErrorMessage("Could not parse items. Please review or add manually.");
      setHasProcessed(true);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Photo Submission
  const handleSubmitPhotos = async () => {
    if (capturedPhotos.length === 0) return;
    await processExtraction({
      mode: "camera",
      images: capturedPhotos.slice(0, 4),
    });
  };

  // Handle Video Processing
  const handleProcessVideo = async (url: string) => {
    setIsProcessing(true);
    const frames = await extractFramesFromVideo(url);
    await processExtraction({
      mode: "video",
      images: frames,
    });
  };

  // Handle Receipt Upload
  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      await processExtraction({
        mode: "receipt",
        images: [base64],
      });
    };
    reader.readAsDataURL(file);
  };

  // Handle Gallery Photos Upload
  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;

    const base64Promises = files.map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(base64Promises).then(async (images) => {
      await processExtraction({
        mode: "gallery",
        images,
      });
    });
  };

  // Handle Voice Processing
  const handleProcessVoice = async () => {
    const text = manualVoiceText || voiceTranscript;
    if (!text.trim()) return;
    await processExtraction({
      mode: "voice",
      transcript: text,
    });
  };

  // Row Manipulation in Unified Review Matrix
  const updateRow = (index: number, patch: Partial<ExtractedGroceryItem>) => {
    setReviewItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const removeRow = (index: number) => {
    setReviewItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addManualRow = () => {
    const newRow: ExtractedGroceryItem = {
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: "",
      quantity: 1,
      unit: "pcs",
      category: "Vegetables",
      storage: "Refrigerator",
      expiryDate: isoDateOffset(5),
      isEstimatedExpiry: false,
    };
    setReviewItems((prev) => [newRow, ...prev]);
    setHasProcessed(true);
  };

  // Confirm and persist to kitchen inventory
  const handleConfirmAll = () => {
    const valid = reviewItems.filter((i) => i.name.trim().length > 0);
    if (valid.length === 0) {
      showToast({
        title: "No valid items",
        description: "Please specify at least one ingredient name.",
        variant: "error",
      });
      return;
    }

    addInventoryItems(valid);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1B1B1B]/45 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-b from-[#FAF6F0]/98 via-[#F4EEE6]/96 to-[#EDE6DC]/98 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl z-10 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-3 border-b border-white/60 shrink-0">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E41D2D]/10 px-3 py-0.5 text-xs font-bold text-[#E41D2D]">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Kitchen Intake
              </div>
              <h2 className="text-xl font-extrabold text-[#1B1B1B]">
                {hasProcessed ? "Review Extracted Groceries" : "Add Food to Your Kitchen"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-[#777777] hover:bg-white/70 hover:text-[#1B1B1B] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mode Switcher Tabs (Only if not yet in review state) */}
          {!hasProcessed && (
            <div className="grid grid-cols-6 gap-1 p-1 bg-white/70 border border-white/80 rounded-2xl my-3 shrink-0 text-center">
              {[
                { id: "camera", label: "Camera", icon: Camera },
                { id: "video", label: "Video", icon: Video },
                { id: "gallery", label: "Gallery", icon: ImageIcon },
                { id: "receipt", label: "Receipt", icon: Receipt },
                { id: "voice", label: "Voice", icon: Mic },
                { id: "manual", label: "Manual", icon: PenLine },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id as InputMode);
                      stopCameraStream();
                      if (tab.id === "manual") {
                        addManualRow();
                      }
                    }}
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                      active
                        ? "bg-[#1B1B1B] text-white shadow-xs"
                        : "text-[#777777] hover:text-[#1B1B1B]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Modal Content Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-4 py-2">
            {isProcessing && (
              <div className="rounded-2xl border border-white/80 bg-white/80 p-8 text-center space-y-3">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-[#E41D2D]" />
                <p className="text-sm font-bold text-[#1B1B1B]">
                  Analyzing food items & extracting grocery data...
                </p>
                <p className="text-xs text-[#777777]">
                  Using AI vision and shelf-life estimation
                </p>
              </div>
            )}

            {errorMessage && (
              <div className="flex items-center gap-2.5 rounded-xl bg-[#E41D2D]/10 border border-[#E41D2D]/20 p-3 text-xs text-[#C81929]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* MODE 1: Camera Mode */}
            {!hasProcessed && mode === "camera" && (
              <div className="rounded-2xl border border-white/80 bg-white/80 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1B1B1B]">
                    Take Photos of Ingredients or Packaging
                  </p>
                  <label className="text-xs text-[#E41D2D] font-bold cursor-pointer hover:underline">
                    <span>Native Camera</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleReceiptUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={startCameraStream}
                    className="w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#ECEAE7] bg-[#FAF6F0] p-8 hover:bg-[#F4EEE6] transition-colors cursor-pointer"
                  >
                    <Camera className="h-8 w-8 text-[#E41D2D]" />
                    <span className="text-xs font-bold text-[#1B1B1B]">
                      Start Camera Viewfinder
                    </span>
                    <span className="text-[11px] text-[#777777]">
                      Point at fruits, produce or open pantry shelves
                    </span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-h-56">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={capturePhoto}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] hover:bg-[#C81929] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <Camera className="h-4 w-4" />
                        Snap Photo ({capturedPhotos.length})
                      </button>
                      <button
                        type="button"
                        onClick={stopCameraStream}
                        className="rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-xs font-bold text-[#777777] cursor-pointer"
                      >
                        Stop Camera
                      </button>
                    </div>
                  </div>
                )}

                {capturedPhotos.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#ECEAE7]">
                    <p className="text-[11px] font-bold text-[#777777] uppercase tracking-wider">
                      Captured Photos ({capturedPhotos.length}):
                    </p>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                      {capturedPhotos.map((photo, pIdx) => (
                        <div
                          key={pIdx}
                          className="relative h-16 w-16 rounded-xl overflow-hidden border border-white shrink-0"
                        >
                          <img
                            src={photo}
                            alt="Snap"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setCapturedPhotos((prev) =>
                                prev.filter((_, idx) => idx !== pIdx)
                              )
                            }
                            className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 text-white flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleSubmitPhotos}
                      disabled={isProcessing}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#397A52] hover:bg-[#2E6443] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" />
                      Recognize Ingredients ({capturedPhotos.length} photos)
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MODE 2: Video Walkthrough Mode */}
            {!hasProcessed && mode === "video" && (
              <div className="rounded-2xl border border-white/80 bg-white/80 p-5 text-center space-y-4">
                <div className="max-w-md mx-auto space-y-1">
                  <p className="text-sm font-bold text-[#1B1B1B]">
                    Fridge or Pantry Sweep Video
                  </p>
                  <p className="text-xs text-[#777777]">
                    Record a 5-second walkthrough of your shelves. We extract representative frames and consolidate duplicate items.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <label className="inline-flex items-center gap-2 rounded-xl bg-[#1B1B1B] hover:bg-[#333333] px-5 py-3 text-xs font-bold text-white shadow-sm transition-all cursor-pointer">
                    <Video className="h-4 w-4" />
                    <span>Upload or Record Video</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = URL.createObjectURL(file);
                          setVideoBlobUrl(url);
                          handleProcessVideo(url);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* MODE 3: Gallery Photo Upload */}
            {!hasProcessed && mode === "gallery" && (
              <div className="rounded-2xl border border-white/80 bg-white/80 p-6 text-center space-y-4">
                <div className="max-w-md mx-auto space-y-1">
                  <p className="text-sm font-bold text-[#1B1B1B]">
                    Select Photos from Your Gallery
                  </p>
                  <p className="text-xs text-[#777777]">
                    Upload grocery items, packaging labels, or fridge photos.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] hover:bg-[#C81929] px-6 py-3 text-xs font-bold text-white shadow-sm transition-all cursor-pointer">
                  <ImageIcon className="h-4 w-4" />
                  <span>Choose Images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* MODE 4: Receipt Scanner */}
            {!hasProcessed && mode === "receipt" && (
              <div className="rounded-2xl border border-white/80 bg-white/80 p-6 text-center space-y-4">
                <div className="max-w-md mx-auto space-y-1">
                  <p className="text-sm font-bold text-[#1B1B1B]">
                    Supermarket Receipt Scanner
                  </p>
                  <p className="text-xs text-[#777777]">
                    Snap or upload your store receipt. BiteKeep extracts grocery line items and excludes non-food purchases.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 rounded-xl bg-[#397A52] hover:bg-[#2E6443] px-6 py-3 text-xs font-bold text-white shadow-sm transition-all cursor-pointer">
                  <Receipt className="h-4 w-4" />
                  <span>Scan / Upload Receipt</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* MODE 5: Voice Spoken Grocery Input */}
            {!hasProcessed && mode === "voice" && (
              <div className="rounded-2xl border border-white/80 bg-white/80 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#1B1B1B]">
                    Speak Your Groceries (English & Hinglish)
                  </p>
                  <span className="text-[10px] text-[#777777]">
                    Tap mic to begin
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (voiceStatus === "listening") {
                        stopListening();
                      } else {
                        startListening();
                      }
                    }}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm transition-all cursor-pointer shrink-0 ${
                      voiceStatus === "listening"
                        ? "bg-[#E41D2D] animate-pulse"
                        : "bg-[#1B1B1B] hover:bg-[#333333]"
                    }`}
                  >
                    {voiceStatus === "listening" ? (
                      <MicOff className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </button>

                  <input
                    type="text"
                    value={manualVoiceText || voiceTranscript}
                    onChange={(e) => setManualVoiceText(e.target.value)}
                    placeholder="Speak or type (e.g. 6 anday, 1L milk, 4 tomatoes)"
                    className="flex-1 rounded-xl border border-[#ECEAE7] bg-white px-3.5 py-2.5 text-xs text-[#1B1B1B] focus:outline-none"
                  />
                </div>

                {/* Sample Phrases */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-[#777777] font-bold">
                    Quick suggestions:
                  </span>
                  {SAMPLE_VOICE_PHRASES.map((phrase, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => setManualVoiceText(phrase)}
                      className="rounded-full bg-white border border-[#ECEAE7] px-2.5 py-0.5 text-[10px] text-[#1B1B1B] hover:border-[#E41D2D] cursor-pointer"
                    >
                      &ldquo;{phrase}&rdquo;
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleProcessVoice}
                  disabled={!manualVoiceText && !voiceTranscript}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E41D2D] hover:bg-[#C81929] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Extract Groceries
                </button>
              </div>
            )}

            {/* UNIFIED CONFIRMATION MATRIX TABLE */}
            {hasProcessed && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1B1B1B]">
                      Detected Items ({reviewItems.length})
                    </span>
                    <span className="text-[10px] text-[#777777]">
                      Edit quantities, categories or expiry dates
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={addManualRow}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#ECEAE7] px-2.5 py-1 text-xs font-bold text-[#1B1B1B] hover:bg-[#FAF6F0] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Add Row
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-1">
                  {reviewItems.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="rounded-2xl border border-white/90 bg-white/85 p-3.5 space-y-2.5 shadow-xs"
                    >
                      <div className="grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-5 sm:col-span-4">
                          <label className="text-[10px] font-bold text-[#777777] uppercase tracking-wider block mb-1">
                            Item Name
                          </label>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateRow(idx, { name: e.target.value })
                            }
                            placeholder="e.g. Tomatoes"
                            className="w-full rounded-xl border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1B1B1B]"
                          />
                        </div>

                        <div className="col-span-3 sm:col-span-2">
                          <label className="text-[10px] font-bold text-[#777777] uppercase tracking-wider block mb-1">
                            Qty
                          </label>
                          <input
                            type="number"
                            min="0.1"
                            step="any"
                            value={item.quantity}
                            onChange={(e) =>
                              updateRow(idx, {
                                quantity: Number(e.target.value) || 1,
                              })
                            }
                            className="w-full rounded-xl border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-xs text-[#1B1B1B]"
                          />
                        </div>

                        <div className="col-span-3 sm:col-span-2">
                          <label className="text-[10px] font-bold text-[#777777] uppercase tracking-wider block mb-1">
                            Unit
                          </label>
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) =>
                              updateRow(idx, { unit: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-xs text-[#1B1B1B]"
                          />
                        </div>

                        <div className="col-span-12 sm:col-span-3">
                          <label className="text-[10px] font-bold text-[#777777] uppercase tracking-wider block mb-1">
                            Best Before
                          </label>
                          <input
                            type="date"
                            value={item.expiryDate || ""}
                            onChange={(e) =>
                              updateRow(idx, {
                                expiryDate: e.target.value || null,
                                isEstimatedExpiry: false,
                              })
                            }
                            className="w-full rounded-xl border border-[#ECEAE7] bg-white px-2.5 py-1.5 text-xs text-[#1B1B1B]"
                          />
                        </div>

                        <div className="col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeRow(idx)}
                            className="p-1 rounded-lg text-[#777777] hover:text-[#D66B5D] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Category and Storage dropdowns */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#ECEAE7]/80">
                        <select
                          value={item.category}
                          onChange={(e) =>
                            updateRow(idx, {
                              category: e.target.value as Category,
                            })
                          }
                          className="rounded-lg border border-[#ECEAE7] bg-white px-2 py-1 text-xs text-[#1B1B1B]"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>

                        <select
                          value={item.storage}
                          onChange={(e) =>
                            updateRow(idx, {
                              storage: e.target.value as StorageLocation,
                            })
                          }
                          className="rounded-lg border border-[#ECEAE7] bg-white px-2 py-1 text-xs text-[#1B1B1B]"
                        >
                          {STORAGES.map((stor) => (
                            <option key={stor} value={stor}>
                              {stor}
                            </option>
                          ))}
                        </select>

                        {item.isEstimatedExpiry && (
                          <span className="text-[10px] font-semibold text-[#D97706] bg-[#D97706]/10 px-2 py-0.5 rounded-full">
                            Estimated shelf life
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Confirmation Footer */}
          <div className="pt-3 border-t border-white/60 flex items-center justify-between shrink-0">
            {hasProcessed ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setHasProcessed(false);
                    setReviewItems([]);
                  }}
                  className="rounded-xl border border-white/80 bg-white/70 px-4 py-2 text-xs font-bold text-[#777777] hover:bg-white transition-colors cursor-pointer"
                >
                  Back to Scanner
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAll}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E41D2D] hover:bg-[#C81929] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  Confirm & Add {reviewItems.length} Items to Kitchen
                </button>
              </>
            ) : (
              <div className="w-full flex items-center justify-between text-xs text-[#777777]">
                <span>Choose any input mode above to begin</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/80 bg-white/70 px-4 py-2 text-xs font-bold text-[#1B1B1B] hover:bg-white transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
