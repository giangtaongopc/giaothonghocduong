// Tình huống biến đổi (Thuật toán A – migration 038 + Edge Function scenario-play):
//  - công khai: phiên bản mẫu đã duyệt (trang luyện tập chỉ sinh câu từ mẫu này);
//  - xếp hạng: mở lượt / lấy cảnh / trả lời qua Edge Function (máy chủ giữ đáp án, dựng lại cảnh từ hạt giống);
//  - quản trị (contest_bank / contest_review + 2 lớp): đăng ký mẫu, lưu kiểm định, duyệt, nhập lô câu, duyệt lô.
import { FunctionsHttpError } from "@supabase/supabase-js";
import type { PublicScene } from "../../supabase/functions/_shared/algo/scenario.ts";
import type { BankBatch, ValidationReport } from "../scenarioA/generate";
import { ApiError, client } from "./api";
import type { PublicProvision } from "./legalApi";
import { supabase } from "./supabase";

const MESSAGES: Record<string, string> = {
  scen_rate_limited: "Bạn mở quá nhiều lượt trong một giờ – nghỉ một lát rồi chơi tiếp nhé.",
  scen_no_questions: "Kho câu xếp hạng chưa có câu nào đã duyệt (hoặc bạn đã gặp hết câu mới).",
  scen_out_of_order: "Hãy trả lời câu trước đã.",
  scen_already_answered: "Câu này đã trả lời rồi.",
  scen_integrity: "Câu này không dựng lại được đúng như trong kho – máy chủ không chấm.",
  scen_template_locked: "Mẫu đã duyệt bị khoá nội dung – sửa mẫu phải tăng phiên bản.",
  scen_report_mismatch: "Báo cáo / lô câu không khớp nội dung mẫu đã đăng ký (mã băm hoặc engine khác).",
  scen_template_not_approved: "Mẫu của lô chưa được duyệt.",
  scen_review_incomplete: "Chưa xem đủ số câu ngẫu nhiên, hoặc có câu chưa đạt.",
  scen_invalid_item: "Lô câu có câu sai dữ liệu.",
  scen_not_approvable: "Mẫu chưa duyệt được",
  mfa_required: "Cần đăng nhập 2 lớp.",
  "not admin": "Tài khoản chưa có quyền kho đề.",
  "not allowed": "Lượt chơi trên máy này đã hết hạn.",
};

function scenError(e: { message: string; code?: string }): ApiError {
  if (e.code === "PGRST202" || e.code === "42883" || e.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 038).", "needs_migration");
  const key = Object.keys(MESSAGES).find((k) => e.message.includes(k));
  if (key === "scen_not_approvable") return new ApiError(`${MESSAGES[key]}: ${e.message.split(":").slice(1).join(":").trim()}`, key);
  return new ApiError(key ? MESSAGES[key] : "Chưa thực hiện được, thử lại sau nhé.", key ?? "scen_failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw scenError(error);
  return data as T;
}

async function invoke<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().functions.invoke("scenario-play", { body });
  if (!error) return data as T;
  let code = "scen_failed";
  if (error instanceof FunctionsHttpError) {
    try {
      code = ((await error.context.json()) as { error?: string }).error ?? code;
    } catch {
      /* lỗi chung */
    }
  }
  throw new ApiError(MESSAGES[code.replace("_", " ")] ?? MESSAGES[code] ?? "Chưa thực hiện được, thử lại sau nhé.", code);
}

export interface ApprovedTemplate {
  id: string;
  version: number;
  content_hash: string;
  engine: number;
}

/** Mẫu đã duyệt (lỗi / chưa chạy migration → rỗng). */
export async function approvedTemplates(): Promise<ApprovedTemplate[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("scen_public_templates");
  return error || !Array.isArray(data) ? [] : (data as ApprovedTemplate[]);
}

// ---------------------------------------------------------------------------------------------------------------------
// Xếp hạng
// ---------------------------------------------------------------------------------------------------------------------
export interface RankStart {
  session_id: string;
  ticket: string;
  total: number;
}
export interface RankResult {
  is_correct: boolean;
  answer: number;
  points: number;
  choice?: number;
  lesson: string;
  explain: {
    text: string;
    explain: string;
    correct: boolean;
    sim: { outcome: string; minGap: number; collisionAt: number | null; hiddenTime: number } | null;
  }[];
  provisions: PublicProvision[];
  provision_codes: string[];
  replay: { template: string; version: number; seed: number };
  saved?: { logged_in: boolean; can_save?: boolean; points?: number; cap_reached?: boolean };
}
export interface RankItem {
  idx: number;
  total: number;
  deadline_at: string;
  server_now: string;
  scene: PublicScene;
  result?: RankResult;
}

export const rankStart = (deviceId: string, count: 5 | 10) => invoke<RankStart>({ action: "start", device_id: deviceId, count });
export const rankItem = (s: RankStart, idx: number) => invoke<RankItem>({ action: "item", session_id: s.session_id, ticket: s.ticket, idx });
export const rankAnswer = (s: RankStart, idx: number, choice: number) =>
  invoke<RankResult>({ action: "answer", session_id: s.session_id, ticket: s.ticket, idx, choice });

// ---------------------------------------------------------------------------------------------------------------------
// Quản trị
// ---------------------------------------------------------------------------------------------------------------------
export interface AdminScenTemplate {
  id: string;
  version: number;
  content_hash: string;
  engine: number;
  title: string;
  basis_type: string;
  provisions: string[];
  status: "draft" | "approved" | "retired";
  validation: ValidationReport | null;
  validated_at: string | null;
  approved_at: string | null;
  legal_problems: string[];
}
export interface AdminScenBatch {
  id: string;
  template_id: string;
  template_version: number;
  engine: number;
  n_items: number;
  status: "pending" | "approved" | "rejected" | "disabled";
  review: { id: string; ok: boolean }[] | null;
  created_at: string;
  reviewed_at: string | null;
  plays: number;
}
export interface AdminScenOverview {
  can_bank: boolean;
  can_review: boolean;
  min_success_pct: number;
  min_seeds: number;
  review_sample: number;
  templates: AdminScenTemplate[];
  batches: AdminScenBatch[];
}
export interface BatchSampleItem {
  id: string;
  seed: number;
  hash: string;
  answer: number;
  options: string[];
  difficulty: number;
  terrain: string;
}

export const adminScenOverview = () => rpc<AdminScenOverview>("admin_scen_overview");
export const adminScenRegister = (meta: Record<string, unknown>) => rpc<{ changed: boolean }>("admin_scen_template_register", { p: meta });
export const adminScenSaveValidation = (id: string, version: number, report: ValidationReport) =>
  rpc<null>("admin_scen_template_validation", { p_id: id, p_version: version, p_report: report });
export const adminScenStatus = (id: string, version: number, status: "draft" | "approved" | "retired") =>
  rpc<null>("admin_scen_template_status", { p_id: id, p_version: version, p_status: status });
export const adminScenImport = (b: BankBatch) => rpc<{ batch_id: string | null; inserted: number; skipped: number }>("admin_scen_batch_import", { p: b });
export const adminScenSample = (batch: string, n: number) => rpc<BatchSampleItem[]>("admin_scen_batch_sample", { p_batch: batch, p_n: n });
export const adminScenReview = (batch: string, status: "approved" | "rejected" | "disabled", review: { id: string; ok: boolean }[]) =>
  rpc<null>("admin_scen_batch_review", { p_batch: batch, p_status: status, p_review: review });
