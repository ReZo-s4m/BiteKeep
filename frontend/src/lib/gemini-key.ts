import fs from "node:fs";
import path from "node:path";

/**
 * Resolves GEMINI_API_KEY from process.env first, then falls back to
 * .env.local / backend/.env so key updates work even without a dev server restart.
 */
export function getGeminiApiKey(): string {
  const candidates = [
    path.join(process.cwd(), ".env.local"),
    path.join(process.cwd(), "backend", ".env"),
    path.join(process.cwd(), ".env"),
  ];

  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const content = fs.readFileSync(filePath, "utf-8");
      const match = content.match(/^GEMINI_API_KEY\s*=\s*(.+)$/m);
      if (match?.[1]) {
        const cleaned = match[1].trim().replace(/^["']|["']$/g, "");
        if (cleaned) return cleaned;
      }
    } catch {
      // ignore unreadable env files
    }
  }

  return process.env.GEMINI_API_KEY?.trim() || "";
}

export const GEMINI_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

export async function generateGeminiContent(
  ai: any,
  params: {
    contents: any;
    config?: any;
    timeoutMs?: number;
  }
) {
  const timeoutMs = params.timeoutMs ?? 12000;
  let lastErr: any = null;

  for (const model of GEMINI_MODELS) {
    try {
      const generatePromise = ai.models.generateContent({
        ...params,
        model,
      });

      const response = await Promise.race([
        generatePromise,
        new Promise<never>((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(`Model ${model} timed out after ${timeoutMs}ms`)
              ),
            timeoutMs
          )
        ),
      ]);

      return { response, model };
    } catch (err: any) {
      lastErr = err;
      const status = err?.status || (err?.code ? Number(err.code) : 0);
      const isRecoverable =
        status === 404 ||
        status === 503 ||
        String(err).includes("404") ||
        String(err).includes("503") ||
        String(err).includes("timed out") ||
        String(err).includes("not found") ||
        String(err).includes("high demand") ||
        String(err).includes("not available");
      if (isRecoverable) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}
