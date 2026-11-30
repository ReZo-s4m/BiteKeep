import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenAI, Type } from "@google/genai";
import {
  AssistantResponseSchema,
  InventoryItemSchema,
  RecipeSchema,
  ShoppingItemSchema,
} from "@/lib/schemas";
import { runAssistantFallback } from "@/lib/ai-fallback";
import { getGeminiApiKey, generateGeminiContent } from "@/lib/gemini-key";

const AssistantRequestSchema = z.object({
  message: z.string().min(1),
  language: z.string().optional(),
  inventory: z.array(InventoryItemSchema).default([]),
  recipes: z.array(RecipeSchema).default([]),
  shoppingList: z.array(ShoppingItemSchema).default([]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AssistantRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assistant request payload" },
        { status: 400 }
      );
    }

    const { message, language, inventory, recipes, shoppingList } = parsed.data;
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      const fallback = runAssistantFallback(
        message,
        inventory,
        recipes,
        shoppingList,
        language
      );
      return NextResponse.json(fallback);
    }

    try {
      const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
      const inventorySummary = inventory
        .map((i) => `${i.name}: ${i.quantity} ${i.unit} (expires ${i.expiryDate ?? "unspecified"})`)
        .join("; ");
      const recipeSummary = recipes
        .map((r) => `${r.id}: ${r.title} (${r.cookingTimeMinutes}m)`)
        .join("; ");

      const preferredLang = language || "English";

      const { response, model } = await generateGeminiContent(ai, {
        contents: `You are Byte AI, an intelligent, warm, helpful, voice-first kitchen assistant for BiteKeep, powered by Google Gemini (Gemini 3.1 Flash-Lite).
User message: "${message}"
User preferred language: ${preferredLang}
Current inventory: ${inventorySummary || "Empty"}
Available recipes: ${recipeSummary}

Guidelines:
1. Language: ALWAYS reply in ${preferredLang} (or if the user speaks in Telugu, Hindi, or Hinglish, reply fluently in that language).
2. If the user asks if you know Telugu (e.g. "do you know telugu", "do u know telugu", "telugu vacha", "telugu telusa"), reply warmly in Telugu: "నమస్కారం! అవును, నాకు తెలుగు వచ్చు. మీ వంటగది నిర్వహణలో నేను ఎలా సహాయపడగలను?" (Hello! Yes, I know Telugu. How can I help with your kitchen management?)
3. If the user greets you (e.g. "hi", "hello", "hey", "namaste", "namaskaram"), reply with a warm, friendly greeting welcoming them to BiteKeep and letting them know what you can do (log groceries, track expiry, recommend recipes).
4. If the user asks which model you are or what AI powers you, tell them clearly you are powered by Google Gemini (specifically Gemini 3.1 Flash-Lite) optimized for real-time kitchen intelligence.
5. If the user mentions adding groceries or cooking, select the structured kitchen action. Set requiresConfirmation=true for ADD_ITEM, UPDATE_ITEM, REMOVE_ITEM, CONSUME_ITEM, or ADD_TO_SHOPPING_LIST.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              action: {
                type: Type.STRING,
                enum: [
                  "ADD_ITEM",
                  "UPDATE_ITEM",
                  "REMOVE_ITEM",
                  "CONSUME_ITEM",
                  "QUERY_INVENTORY",
                  "QUERY_EXPIRY",
                  "GENERATE_RECIPE",
                  "ADD_TO_SHOPPING_LIST",
                  "GENERATE_RESCUE_PLAN",
                  "SUGGEST_SUBSTITUTION",
                  "GENERAL_ANSWER",
                ],
              },
              requiresConfirmation: { type: Type.BOOLEAN },
              targetItemName: { type: Type.STRING, nullable: true },
              quantityDelta: { type: Type.NUMBER, nullable: true },
              unit: { type: Type.STRING, nullable: true },
              recommendedRecipeIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                nullable: true,
              },
            },
            required: ["reply", "action", "requiresConfirmation"],
          },
        },
      });

      const raw = JSON.parse(response.text ?? "{}");
      const normalizedAction =
        !raw.action || raw.action === "none" || raw.action === "NONE"
          ? "GENERAL_ANSWER"
          : raw.action;

      const validated = AssistantResponseSchema.parse({
        ...raw,
        action: normalizedAction,
        source: "gemini-ai",
        modelUsed: model,
      });
      return NextResponse.json(validated);
    } catch (err: any) {
      const isQuota =
        err?.status === 429 ||
        String(err).includes("429") ||
        String(err).includes("quota") ||
        String(err).includes("RESOURCE_EXHAUSTED");
      if (isQuota) {
        console.warn("Gemini assistant quota reached. Using offline assistant engine.");
      }
      const fallback = runAssistantFallback(
        message,
        inventory,
        recipes,
        shoppingList,
        language
      );
      return NextResponse.json(fallback);
    }
  } catch {
    return NextResponse.json(
      { error: "Assistant request failed" },
      { status: 500 }
    );
  }
}
