import { GoogleGenAI, Type } from "@google/genai";
import fs from "fs";

const env = fs.readFileSync(".env.local", "utf-8");
const key = env.match(/GEMINI_API_KEY=(.+)/)[1].trim();
const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: "v1beta" } });

async function run() {
  const start = Date.now();
  try {
    const res = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: `You are Byte AI / FreshTrack, an intelligent, warm kitchen assistant.
User message: "Do u know telugu?"
Preferred language: Telugu

Guidelines:
1. If the user asks about Telugu or speaks in Telugu, respond in Telugu script (తెలుగు) warmly.
2. For greetings or conversational questions, set action="GENERAL_ANSWER" and requiresConfirmation=false.`,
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
          },
          required: ["reply", "action", "requiresConfirmation"],
        },
      },
    });
    console.log("SUCCESS in", Date.now() - start, "ms:\n", res.text);
  } catch (err) {
    console.error("ERROR in", Date.now() - start, "ms:", err);
  }
}
run();
