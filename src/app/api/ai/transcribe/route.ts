import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey, generateGeminiContent } from "@/lib/gemini-key";

const TranscribeRequestSchema = z.object({
  audioBase64: z.string().min(10),
  mimeType: z.string().default("audio/webm"),
  language: z.string().default("English"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = TranscribeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid audio transcription payload" },
        { status: 400 }
      );
    }

    const { audioBase64, mimeType, language } = parsed.data;
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      return NextResponse.json({
        ok: false,
        source: "key-not-set",
        transcript: "",
        message: "Gemini API key not set — use browser mic or type your message.",
      });
    }

    // Strip data URL prefix if present
    const base64Data = audioBase64.includes(",")
      ? audioBase64.split(",")[1]
      : audioBase64;

    const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
    const { response, model } = await generateGeminiContent(ai, {
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        {
          text: `Transcribe any clear spoken words in this audio (preferred language: ${language}). If there is only silence or no intelligible speech, reply with exactly SILENT. Return ONLY the transcription or SILENT.`,
        },
      ],
    });

    const raw = (response.text ?? "").trim();
    const transcript = raw.toUpperCase() === "SILENT" ? "" : raw;

    return NextResponse.json({
      ok: true,
      source: model,
      transcript,
    });
  } catch (err: any) {
    const isQuota =
      err?.status === 429 ||
      String(err).includes("429") ||
      String(err).includes("quota") ||
      String(err).includes("RESOURCE_EXHAUSTED");

    if (isQuota) {
      console.warn("Gemini transcription quota reached (20/day limit on free tier).");
      return NextResponse.json(
        {
          ok: false,
          source: "quota-exceeded",
          transcript: "",
          message: "Gemini 20 req/day quota reached. Using instant browser voice recognition.",
        },
        { status: 200 }
      );
    }

    console.error("Transcription error:", err?.message || err);
    return NextResponse.json(
      { ok: false, transcript: "", error: "Audio transcription failed" },
      { status: 200 }
    );
  }
}
