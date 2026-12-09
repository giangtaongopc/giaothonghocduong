// Bảng xếp hạng (GĐ-D, migration 024): ngày / tuần / tháng, toàn quốc hoặc theo tỉnh; báo cáo một dòng.
// SECURITY: máy chủ chỉ trả hạng, ảnh có sẵn, biệt danh, tỉnh, điểm + report_key (băm, không suy ngược được).
import { ApiError, client } from "./api";

export type RankPeriod = "day" | "week" | "month";
export interface RankRow {
  rank: number;
  nickname: string;
  avatar_id: string | null;
  avatar_path?: string | null;
  province: string | null;
  points: number;
  report_key: string;
  me: boolean;
}
export interface RankBoard {
  period: RankPeriod;
  from: string;
  to: string;
  province: string | null;
  refreshed_at: string | null;
  total: number;
  rows: RankRow[];
  me: { rank: number; points: number } | null;
}
export type ReportReason = "name" | "cheat" | "other";

export const RANK_MESSAGES: Record<string, string> = {
  rank_self: "Không tự báo cáo chính mình được.",
  rank_not_found: "Không tìm thấy người này trên bảng (có thể đã được gỡ).",
  rank_rate_limited: "Bạn đã báo cáo đủ số lần hôm nay – cảm ơn bạn!",
  rank_invalid: "Thông tin báo cáo chưa hợp lệ.",
  "not authenticated": "Cần đăng nhập để báo cáo.",
};

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 024).", "needs_migration");
    const k = Object.keys(RANK_MESSAGES).find((x) => error.message.includes(x));
    throw new ApiError(k ? RANK_MESSAGES[k] : "Chưa thực hiện được, thử lại sau nhé.", k ?? "rank_failed");
  }
  return data as T;
}

export const rankBoard = (period: RankPeriod, province: number | null) => rpc<RankBoard>("rank_board", { p_period: period, p_province: province, p_limit: 50 });
export const rankReport = (key: string, reason: ReportReason, note: string | null) =>
  rpc<{ ok: boolean }>("rank_report", { p_key: key, p_reason: reason, p_note: note });

/** Nguồn danh mục 34 tỉnh, thành (đặc tả 6.3) – khớp app_settings.province_source (migration 024). */
export const PROVINCE_SOURCE = "File Excel của nhóm dự án (Doc/vietnam-sap-nhap-phuong-xa-moi.xlsx) – CẦN ĐỐI CHIẾU VĂN BẢN CHÍNH THỨC";
