"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useKitchen } from "@/context/KitchenContext";

export default function VoicePage() {
  const router = useRouter();
  const { openVoiceWithPrompt } = useKitchen();

  useEffect(() => {
    // Open the voice modal and redirect back to overview
    openVoiceWithPrompt("");
    router.replace("/");
  }, [openVoiceWithPrompt, router]);

  return null;
}
