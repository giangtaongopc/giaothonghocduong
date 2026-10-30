// Thuật toán E – cảnh "Tự dựng ngã tư" lưu thành câu chờ duyệt (migration 040; quyền "contest_bank" + đăng nhập 2 lớp).
// SECURITY: lời giải gửi lên chỉ để người duyệt xem; khi dùng ở chế độ xếp hạng máy chủ giải lại từ cảnh.
import { ApiError, client } from "./api";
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
