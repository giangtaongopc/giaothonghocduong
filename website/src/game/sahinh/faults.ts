// BẢNG LỖI bài sát hạch số 1 hạng A1 – đọc từ src/content/sahinhFaults.json (mục, số điểm, căn cứ; thầy cô đối chiếu).
// Kiểm tra căn cứ: scripts/check_content_basis.ts (chạy trong bước build). Thuần TypeScript, không phụ thuộc React / DOM.
import raw from "../../content/sahinhFaults.json";

export type FaultCode =
  | "KHONG_CHINH_GUONG"
  | "XI_NHAN_SAI_VI_TRI"
  | "DE_VACH_GIOI_HAN"
  | "DE_VACH_CAN"
  | "CHAM_CHAN"
  | "CHET_MAY"
  | "LAI_MOT_TAY"
  | "QUA_THOI_GIAN"
  | "KHONG_NGOAI_DAU"
  | "KHONG_DOI_MU"
  | "SAI_TRINH_TU"
  | "TAT_MAY_KHI_CHAY";

export interface FaultDef {
  code: FaultCode;
  /** Mục trong Thông tư ("3.3") hoặc "Trò chơi" */
  clause: string;
  /** Điểm trừ mỗi lần; null = ĐÌNH CHỈ */
  points: number | null;
  title: string;
  text: string;
  basis: { type: "law" | "official_advice" | "safety_skill"; document: string | null; article: string | null; checked_date: string | null };
}

export const FAULTS = Object.fromEntries((raw.items as unknown as FaultDef[]).map((d) => [d.code, d])) as Record<FaultCode, FaultDef>;

/** Một lỗi đã phạm trong lượt: thời điểm (giây từ lúc xuất phát), vị trí xe. */
export interface Fault {
  code: FaultCode;
  t: number;
  x: number;
  y: number;
  points: number | null;
}

/** Dòng căn cứ ngắn để hiện trên phiếu kết quả. */
export function faultBasis(d: FaultDef): string {
  if (d.basis.type !== "law") return "Quy tắc của trò chơi";
  return `${d.basis.document}, ${d.basis.article}, mục ${d.clause}${d.basis.checked_date ? "" : " (chưa đối chiếu nguyên văn)"}`;
}
