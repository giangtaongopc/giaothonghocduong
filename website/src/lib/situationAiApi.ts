// Gọi Edge Function situation-ai (AI đọc lời kể tình huống – "Luật chạy được" GĐ4 bước 2). Trả mã lỗi để trang tự dịch.
import { FunctionsHttpError } from "@supabase/supabase-js";
import type { AiSituation } from "@/yield/situationParse";
import { client } from "./api";

export type AiError = "ai_rate_limited" | "ai_unavailable" | "ai_bad_output" | "ai_invalid" | "ai_failed" | "image_invalid" | "image_too_big";

export async function readSituationAi(
  text: string,
  image?: { mime: string; data: string },
  lang = "vi",
): Promise<{ ai: AiSituation; model: string } | { error: AiError; reason?: string }> {
  try {
    const { data, error } = await client().functions.invoke("situation-ai", {
      body: image ? { text: text.trim(), lang, image: { mime: image.mime, data: image.data } } : { text, lang },
    });
    if (!error) return data as { ai: AiSituation; model: string };
    if (error instanceof FunctionsHttpError) {
      try {
        const b = (await error.context.json()) as { error?: AiError; reason?: string };
        return { error: b.error ?? "ai_failed", reason: b.reason };
      } catch {
        /* lỗi chung */
      }
    }
    return { error: "ai_failed" };
  } catch {
    return { error: "ai_failed" };
  }
}
