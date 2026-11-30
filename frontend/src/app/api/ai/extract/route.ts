import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  ExtractGroceriesRequestSchema,
  ExtractGroceriesResponseSchema,
  ExtractedGroceryItemSchema,
  type ExtractedGroceryItem,
} from "@/lib/schemas";
import { extractGroceriesFallback } from "@/lib/ai-fallback";
import { isoDateOffset } from "@/lib/sample-data";
import { getGeminiApiKey, generateGeminiContent } from "@/lib/gemini-key";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsedReq = ExtractGroceriesRequestSchema.safeParse(body);

    if (!parsedReq.success) {
      return NextResponse.json(
        { error: parsedReq.error.issues[0]?.message ?? "Invalid request" },
        { status: 400 }
      );
    }

    const { transcript, images, mode } = parsedReq.data;
    const apiKey = getGeminiApiKey();

    // Helper fallback for demo/offline mode
    const getOfflineFallback = (): ExtractedGroceryItem[] => {
      if (mode === "receipt") {
        return [
          {
            id: `rec-${Date.now()}-1`,
            name: "Whole Wheat Bread",
            quantity: 1,
            unit: "loaf",
            category: "Grains",
            storage: "Pantry",
            expiryDate: isoDateOffset(5),
            isEstimatedExpiry: true,
            expiryNote: "Receipt recognized item (~5 days)",
          },
          {
            id: `rec-${Date.now()}-2`,
            name: "Farm Fresh Milk",
            quantity: 1,
            unit: "litre",
            category: "Dairy",
            storage: "Refrigerator",
            expiryDate: isoDateOffset(4),
            isEstimatedExpiry: true,
            expiryNote: "Receipt recognized item (~4 days)",
          },
          {
            id: `rec-${Date.now()}-3`,
            name: "Brown Eggs",
            quantity: 6,
            unit: "pcs",
            category: "Dairy",
            storage: "Refrigerator",
            expiryDate: isoDateOffset(10),
            isEstimatedExpiry: true,
            expiryNote: "Receipt recognized item (~10 days)",
          },
        ];
      }

      if (mode === "camera" || mode === "video" || mode === "gallery") {
        return [
          {
            id: `vis-${Date.now()}-1`,
            name: "Ripe Bananas",
            quantity: 4,
            unit: "pcs",
            category: "Fruits",
            storage: "Pantry",
            expiryDate: isoDateOffset(3),
            isEstimatedExpiry: true,
            expiryNote: "Visual detection (~3 days)",
          },
          {
            id: `vis-${Date.now()}-2`,
            name: "Fresh Tomatoes",
            quantity: 5,
            unit: "pcs",
            category: "Vegetables",
            storage: "Refrigerator",
            expiryDate: isoDateOffset(4),
            isEstimatedExpiry: true,
            expiryNote: "Visual detection (~4 days)",
          },
        ];
      }

      return extractGroceriesFallback(transcript || "one litre milk, four tomatoes");
    };

    if (!apiKey) {
      const items = getOfflineFallback();
      const payload = ExtractGroceriesResponseSchema.parse({
        items,
        source: "demo-fallback",
        note: `Gemini API key not set — offline parser active for ${mode || "voice"}. Review items before adding.`,
      });
      return NextResponse.json(payload);
    }

    try {
      const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });

      let promptText = `Extract grocery food items and ingredients from this input.
Today's ISO date is ${isoDateOffset(0)}. Mode: ${mode || "standard"}.
For each item, extract name, numeric quantity, unit, category (Vegetables, Fruits, Dairy, Meat, Grains, Pantry, Cooked Leftovers, Other), storage (Refrigerator, Freezer, Pantry), and estimated shelf life in days if commonly known (otherwise null).`;

      if (transcript) {
        promptText += `\nUser statement: "${transcript}"`;
      }

      if (mode === "receipt") {
        promptText += `\nAnalyze the receipt image: extract grocery items, pack quantities, and identify food items vs non-food items (exclude non-food like soap, napkins).`;
      } else if (mode === "video" || mode === "camera") {
        promptText += `\nAnalyze the visible food items in the captured frames. Consolidate items if visible across multiple frames without duplicate counting.`;
      }

      const contentParts: any[] = [{ text: promptText }];

      // Attach base64 images if present
      if (images && images.length > 0) {
        for (const imgUrl of images.slice(0, 4)) {
          const match = imgUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            contentParts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2],
              },
            });
          }
        }
      }

      const { response } = await generateGeminiContent(ai, {
        contents: contentParts,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      enum: [
                        "Vegetables",
                        "Fruits",
                        "Dairy",
                        "Meat",
                        "Grains",
                        "Pantry",
                        "Cooked Leftovers",
                        "Other",
                      ],
                    },
                    storage: {
                      type: Type.STRING,
                      enum: ["Refrigerator", "Freezer", "Pantry"],
                    },
                    estimatedDays: { type: Type.NUMBER, nullable: true },
                  },
                  required: ["name", "quantity", "unit", "category", "storage"],
                },
              },
            },
            required: ["items"],
          },
        },
      });

      const rawJson = JSON.parse(response.text ?? "{}");
      const mapped = (rawJson.items ?? []).map(
        (item: {
          name: string;
          quantity: number;
          unit: string;
          category: string;
          storage: string;
          estimatedDays?: number | null;
        }) => {
          const days =
            typeof item.estimatedDays === "number" && item.estimatedDays > 0
              ? Math.round(item.estimatedDays)
              : null;
          return ExtractedGroceryItemSchema.parse({
            id: `ext-${Math.random().toString(36).slice(2, 9)}`,
            name: item.name,
            quantity: item.quantity > 0 ? item.quantity : 1,
            unit: item.unit || "pcs",
            category: item.category,
            storage: item.storage,
            expiryDate: days !== null ? isoDateOffset(days) : null,
            isEstimatedExpiry: days !== null,
            expiryNote:
              days !== null
                ? `AI-estimated (~${days} days)`
                : "Expiry unspecified — please set if known",
          });
        }
      );

      const payload = ExtractGroceriesResponseSchema.parse({
        items: mapped,
        source: "gemini-ai",
        note: `Extracted via Gemini AI vision & NLP. Review items before adding.`,
      });
      return NextResponse.json(payload);
    } catch (err: any) {
      const isQuota =
        err?.status === 429 ||
        String(err).includes("429") ||
        String(err).includes("quota") ||
        String(err).includes("RESOURCE_EXHAUSTED");
      if (isQuota) {
        console.warn("Gemini extract quota reached (20/day limit on free tier). Using offline parser.");
      }
      const items = getOfflineFallback();
      const payload = ExtractGroceriesResponseSchema.parse({
        items,
        source: "demo-fallback",
        note: isQuota
          ? "Gemini daily request quota reached — extracted groceries using offline parser. Review items before adding."
          : "Processed with offline parser. Review items before confirming.",
      });
      return NextResponse.json(payload);
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to process grocery extraction" },
      { status: 500 }
    );
  }
}
