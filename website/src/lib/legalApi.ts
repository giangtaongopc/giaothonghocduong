// Kho căn cứ pháp lý (migration 037): quản trị xem kho / nhập Excel / xoá dòng nhập nhầm (quyền "legal" + 2 lớp; xem kho
// còn cho "contest_bank", "contest_review"); công khai: nguyên văn căn cứ ĐÃ ĐỐI CHIẾU để hiện trong lời giải thích.
// SECURITY: máy chủ kiểm tra lại MỌI dòng (admin_legal_import) – kiểm tra phía trình duyệt chỉ để báo lỗi sớm.
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import type { LegalDocRow, LegalDocument, LegalKho, LegalKind, LegalProvRow, LegalProvision, LegalRowError } from "./legal";

export interface LegalUsage {
  questions: number;
  signs: number;
  situations: number;
}

export interface AdminLegalKho extends LegalKho {
  /** Hôm nay theo giờ Việt Nam (máy chủ). */
  today: string;
  /** Có quyền "legal" (nhập / xoá) – không có thì chỉ xem. */
  can_edit: boolean;
  documents: (LegalDocument & { updated_at: string })[];
  provisions: (LegalProvision & { updated_at: string })[];
  /** Mã căn cứ → số câu hỏi / biển báo / tình huống đang trỏ tới (chỉ mã có dùng). */
  usage: Record<string, LegalUsage>;
}

export interface LegalImportResult {
  ok: boolean;
  dry_run: boolean;
  errors: LegalRowError[];
  counts: { docs_new: number; docs_changed: number; docs_same: number; provs_new: number; provs_changed: number; provs_same: number } | null;
}

function legalError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 037).", "needs_migration");
  if (error.message.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (error.message.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Kho căn cứ”.", "forbidden");
  if (error.message.includes("legal_payload_too_large")) return new ApiError("Tệp quá lớn (tối đa 500 văn bản, 5.000 dòng căn cứ).", "invalid");
  if (error.message.includes("legal_payload_invalid")) return new ApiError("Dữ liệu gửi lên sai dạng.", "invalid");
  if (error.message.includes("legal_verified_locked")) return new ApiError("Căn cứ đã đối chiếu – không xoá được.", "invalid");
  if (error.message.includes("legal_not_latest")) return new ApiError("Chỉ xoá được phiên bản cao nhất.", "invalid");
  if (error.message.includes("legal_in_use"))
    return new ApiError("Đang được dùng (câu hỏi / biển / tình huống hoặc còn căn cứ thuộc văn bản) – không xoá được.", "invalid");
  if (error.message.includes("legal_not_found")) return new ApiError("Không tìm thấy (có thể đã bị xoá).", "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminLegalKho(): Promise<AdminLegalKho> {
  const { data, error } = await client().rpc("admin_legal_kho");
  if (error) throw legalError(error, "Không tải được kho căn cứ.");
  return data as AdminLegalKho;
}

/** Kiểm tra (dryRun = true) hoặc nhập thật. Còn một dòng lỗi → máy chủ không ghi gì. */
export async function adminLegalImport(docs: LegalDocRow[], provs: LegalProvRow[], dryRun: boolean): Promise<LegalImportResult> {
  const { data, error } = await client().rpc("admin_legal_import", { p_docs: docs, p_provs: provs, p_dry_run: dryRun });
  if (error) throw legalError(error, "Nhập kho căn cứ chưa thành công.");
  return data as LegalImportResult;
}

export async function adminLegalDeleteProvision(code: string, version: number): Promise<void> {
  const { error } = await client().rpc("admin_legal_delete_provision", { p_code: code, p_version: version });
  if (error) throw legalError(error, "Xoá căn cứ chưa thành công.");
}

export async function adminLegalDeleteDocument(code: string): Promise<void> {
  const { error } = await client().rpc("admin_legal_delete_document", { p_code: code });
  if (error) throw legalError(error, "Xoá văn bản chưa thành công.");
}

export interface PublicProvision {
  code: string;
  version: number;
  doc_code: string;
  doc_title: string;
  doc_number: string | null;
  article: string | null;
  clause: string | null;
  point: string | null;
  excerpt: string;
  kind: LegalKind;
}

/** Nguyên văn các căn cứ đã đối chiếu, còn hiệu lực hôm nay (tối đa 50 mã). Lỗi / chưa cập nhật máy chủ → []. */
export async function publicProvisions(codes: readonly string[]): Promise<PublicProvision[]> {
  if (!supabase || codes.length === 0) return [];
  const { data, error } = await supabase.rpc("legal_public_provisions", { p_codes: codes.slice(0, 50) });
  if (error || !Array.isArray(data)) return [];
  return data as PublicProvision[];
}
