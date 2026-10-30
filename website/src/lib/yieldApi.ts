// Thuật toán E – cảnh "Tự dựng ngã tư" lưu thành câu chờ duyệt (migration 040; quyền "contest_bank" + đăng nhập 2 lớp).
// SECURITY: lời giải gửi lên chỉ để người duyệt xem; khi dùng ở chế độ xếp hạng máy chủ giải lại từ cảnh.
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ApiError, client } from "./api";
import type { publicYieldQuestion, yieldBankItem } from "../../supabase/functions/_shared/algo/yield/question.ts";
import { YIELD_QUESTION_VERSION } from "../../supabase/functions/_shared/algo/yield/question.ts";
import type { Basis } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import type { Scene } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import type { Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { RULESET_VERSION } from "../../supabase/functions/_shared/algo/yield/rules.ts";

export interface YieldSceneRow {
  id: string;
  title: string;
  scene: Scene;
  ruleset: string;
  solution: { status: string; layers: string[][]; waiting: string[]; rules: string[]; proof: string[] };
  status: "cho-duyet" | "da-duyet" | "loai";
  note: string | null;
  created_at: string;
  reviewed_at: string | null;
  mine: boolean;
}

function yieldError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 040).", "needs_migration");
  if (error.message.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (error.message.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Kho đề thi đấu”.", "forbidden");
  if (error.message.includes("yield_scene_invalid"))
    return new ApiError("Cảnh chưa hợp lệ (số nhánh, số xe 2–8, hướng đi) hoặc luật không xác định được thứ tự.", "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminYieldSceneSave(title: string, scene: Scene, sol: Solution): Promise<string> {
  const summary = { status: sol.status, layers: sol.layers, waiting: sol.waiting.map((w) => w.id), rules: sol.rulesUsed, proof: sol.proof };
  const { data, error } = await client().rpc("admin_yield_scene_save", { p_title: title, p_scene: scene, p_ruleset: RULESET_VERSION, p_solution: summary });
  if (error) throw yieldError(error, "Không lưu được cảnh.");
  return data as string;
}

export async function adminYieldScenes(status: YieldSceneRow["status"] | null = null): Promise<YieldSceneRow[]> {
  const { data, error } = await client().rpc("admin_yield_scenes", { p_status: status });
  if (error) throw yieldError(error, "Không tải được danh sách cảnh.");
  return (data ?? []) as YieldSceneRow[];
}

export async function adminYieldSceneReview(id: string, status: YieldSceneRow["status"]): Promise<void> {
  const { error } = await client().rpc("admin_yield_scene_review", { p_id: id, p_status: status });
  if (error) throw yieldError(error, "Không đổi được trạng thái.");
}

// ---------------------------------------------------------------------------------------------------------------------
// Kho câu sinh sẵn + xếp hạng (migration 041, Edge Function yield-play)
// ---------------------------------------------------------------------------------------------------------------------
const RANK_MESSAGES: Record<string, string> = {
  yield_rate_limited: "Bạn mở quá nhiều lượt trong một giờ – nghỉ một lát rồi chơi tiếp nhé.",
  yield_no_questions: "Kho câu xếp hạng chưa có câu nào đã duyệt (hoặc bạn đã gặp hết câu mới).",
  yield_out_of_order: "Hãy trả lời câu trước đã.",
  yield_already_answered: "Câu này đã trả lời rồi.",
  yield_integrity: "Câu này không dựng lại được đúng như trong kho – máy chủ không chấm.",
  yield_review_incomplete: "Chưa xem đủ số câu ngẫu nhiên, hoặc có câu chưa đạt.",
  yield_invalid_item: "Lô câu có câu sai dữ liệu.",
  not_allowed: "Lượt chơi trên máy này đã hết hạn.",
};

async function invokeYield<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().functions.invoke("yield-play", { body });
  if (!error) return data as T;
  let code = "yield_failed";
  if (error instanceof FunctionsHttpError) {
    try {
      code = ((await error.context.json()) as { error?: string }).error ?? code;
    } catch {
      /* lỗi chung */
    }
  }
  throw new ApiError(RANK_MESSAGES[code] ?? "Chưa thực hiện được, thử lại sau nhé (máy chủ có thể chưa cập nhật).", code);
}

export interface YieldRankStart {
  session_id: string;
  ticket: string;
  total: number;
}
export interface YieldRankResult {
  is_correct: boolean;
  answer: number;
  points: number;
  choice?: number | null;
  proof: string[];
  basis: Basis[];
  misconception: { name: string; fix: string } | null;
  saved?: { logged_in: boolean; can_save?: boolean; points?: number };
}
export interface YieldRankItem {
  idx: number;
  total: number;
  deadline_at: string;
  server_now: string;
  question: ReturnType<typeof publicYieldQuestion>;
  result?: YieldRankResult;
}

export const yieldRankStart = (deviceId: string, count: 5 | 10) => invokeYield<YieldRankStart>({ action: "start", device_id: deviceId, count });
export const yieldRankItem = (s: YieldRankStart, idx: number) =>
  invokeYield<YieldRankItem>({ action: "item", session_id: s.session_id, ticket: s.ticket, idx });
export const yieldRankAnswer = (s: YieldRankStart, idx: number, choice: number) =>
  invokeYield<YieldRankResult>({ action: "answer", session_id: s.session_id, ticket: s.ticket, idx, choice });

export interface YieldBatch {
  id: string;
  ruleset: string;
  engine: number;
  n_items: number;
  status: "pending" | "approved" | "rejected" | "disabled";
  created_at: string;
  reviewed_at: string | null;
  plays: number;
}

function batchError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 041).", "needs_migration");
  const key = Object.keys(RANK_MESSAGES).find((k) => error.message.includes(k));
  if (key) return new ApiError(RANK_MESSAGES[key], key);
  return yieldError(error, fallback);
}

export async function adminYieldBatchImport(
  items: ReturnType<typeof yieldBankItem>[],
): Promise<{ batch_id: string | null; inserted: number; skipped: number }> {
  const { data, error } = await client().rpc("admin_yield_batch_import", { p: { ruleset: RULESET_VERSION, engine: YIELD_QUESTION_VERSION, items } });
  if (error) throw batchError(error, "Không nhập được lô câu.");
  return data as { batch_id: string | null; inserted: number; skipped: number };
}
export async function adminYieldBatches(): Promise<YieldBatch[]> {
  const { data, error } = await client().rpc("admin_yield_batches");
  if (error) throw batchError(error, "Không tải được danh sách lô.");
  return (data ?? []) as YieldBatch[];
}
export async function adminYieldBatchSample(batch: string, n: number): Promise<{ id: string; seed: number; digest: string; answer: number; ask: string }[]> {
  const { data, error } = await client().rpc("admin_yield_batch_sample", { p_batch: batch, p_n: n });
  if (error) throw batchError(error, "Không lấy được câu mẫu.");
  return (data ?? []) as { id: string; seed: number; digest: string; answer: number; ask: string }[];
}
export async function adminYieldBatchReview(batch: string, status: "approved" | "rejected" | "disabled", review: { id: string; ok: boolean }[]): Promise<void> {
  const { error } = await client().rpc("admin_yield_batch_review", { p_batch: batch, p_status: status, p_review: review });
  if (error) throw batchError(error, "Không duyệt được lô.");
}
