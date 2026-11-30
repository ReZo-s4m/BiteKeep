import { NextResponse } from "next/server";
import { z } from "zod";
import { GoogleGenAI, Type } from "@google/genai";
import { InventoryItemSchema, RecipeSchema } from "@/lib/schemas";
import { getGeminiApiKey, generateGeminiContent } from "@/lib/gemini-key";

const AiRecipesRequestSchema = z.object({
  inventory: z.array(InventoryItemSchema).default([]),
  recipes: z.array(RecipeSchema).default([]),
  language: z.string().default("English"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AiRecipesRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid recipes AI request payload" },
        { status: 400 }
      );
    }

    const { inventory, recipes, language } = parsed.data;
    const apiKey = getGeminiApiKey();

    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        source: "key-not-set",
        message: "Gemini API key not set — showing local pantry matches.",
        recommendedRecipeIds: [],
        reasons: {},
      });
    }

    try {
      const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
      const inventorySummary = inventory
        .map(
          (i) =>
            `${i.name} (${i.quantity} ${i.unit}, expires ${i.expiryDate ?? "unspecified"})`
        )
        .join("; ");
      const recipeSummary = recipes
        .map(
          (r) =>
            `${r.id}: ${r.title} (${r.cookingTimeMinutes}m, ingredients: ${r.ingredients
              .map((ing) => ing.name)
              .join(", ")})`
        )
        .join("\n");

      const { response, model } = await generateGeminiContent(ai, {
        contents: `You are BiteKeep AI Chef.
Available pantry inventory: ${inventorySummary || "Empty"}
Candidate recipes:
${recipeSummary}

Pick up to 3 best recipes that rescue expiring items first and use what is available.
Write short, helpful 1-sentence reasons in ${language}.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    recipeId: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ["recipeId", "reason"],
                },
              },
            },
            required: ["recommendations"],
          },
        },
      });

      const raw = response.text ? JSON.parse(response.text) : { recommendations: [] };
      const recs = Array.isArray(raw.recommendations) ? raw.recommendations : [];
      const recommendedRecipeIds: string[] = [];
      const reasons: Record<string, string> = {};

      for (const r of recs) {
        if (typeof r?.recipeId === "string" && typeof r?.reason === "string") {
          recommendedRecipeIds.push(r.recipeId);
          reasons[r.recipeId] = r.reason;
        }
      }

      return NextResponse.json({
        ok: true,
        source: "gemini-2.5-flash",
        message: `AI Chef ranked ${recommendedRecipeIds.length} recipes from your kitchen inventory.`,
        recommendedRecipeIds,
        reasons,
      });
    } catch (err: any) {
      const isQuota =
        err?.status === 429 ||
        String(err).includes("429") ||
        String(err).includes("quota") ||
        String(err).includes("RESOURCE_EXHAUSTED");
      return NextResponse.json({
        ok: true,
        source: "fallback",
        message: isQuota
          ? "Gemini daily request quota reached — prioritized from your kitchen inventory."
          : "AI Chef temporarily unavailable — showing local pantry matches.",
        recommendedRecipeIds: [],
        reasons: {},
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI recipe recommendations" },
      { status: 500 }
    );
  }
}
