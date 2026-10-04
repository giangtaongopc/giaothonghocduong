// Lời giải thích lỗi của chế độ lái – đọc từ feedback.json (dữ liệu do thầy cô đối chiếu, xem _ghi_chu trong tệp).
// Kiểm tra căn cứ pháp lý: scripts/check_content_basis.ts (chạy trong bước build).

import raw from "./feedback.json";
import type { DriveCode } from "@/game/logic/scoring";

export type BasisType = "law" | "official_advice" | "safety_skill";

export interface Basis {
  type: BasisType;
  /** Tên văn bản (luật, nghị định…) hoặc tài liệu khuyến cáo. */
  document: string | null;
  /** Cơ quan ban hành (khuyến cáo chính thức). */
  issuer: string | null;
  article: string | null;
  clause: string | null;
  /** Trích đoạn nguyên văn do thầy cô cung cấp. */
  excerpt: string | null;
  url: string | null;
  checked_date: string | null;
  reviewer: string | null;
}

export interface FeedbackItem {
  code: DriveCode;
  title: string;
  text: string;
  basis: Basis | null;
}

const items = (raw as { items: FeedbackItem[] }).items;

export const FEEDBACK: Readonly<Partial<Record<DriveCode, FeedbackItem>>> = Object.fromEntries(items.map((it) => [it.code, it]));

export function feedbackFor(code: DriveCode): FeedbackItem | null {
  return FEEDBACK[code] ?? null;
}

/** Dòng nhỏ "Căn cứ: …" dưới lỗi – chỉ với căn cứ pháp luật / khuyến cáo chính thức (kỹ năng an toàn: không có). */
export function basisLine(b: Basis | null): string | null {
  if (!b) return null;
  if (b.type === "law") {
    const parts = [b.document, b.article, b.clause].filter((x): x is string => !!x);
    return parts.length > 0 ? `Căn cứ: ${parts.join(", ")}` : null;
  }
  if (b.type === "official_advice") {
    const parts = [b.document, b.issuer].filter((x): x is string => !!x);
    return parts.length > 0 ? `Căn cứ: ${parts.join(" – ")}` : null;
  }
  return null;
}
