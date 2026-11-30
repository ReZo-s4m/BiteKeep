import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "FreshTrack",
    aiMode: process.env.GEMINI_API_KEY ? "gemini-ai" : "demo-fallback",
    persistenceMode: isSupabaseConfigured ? "supabase" : "local-demo",
    timestamp: new Date().toISOString(),
  });
}
