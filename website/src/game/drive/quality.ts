// Bậc chất lượng đồ hoạ của chế độ lái (đặc tả mục 10): số xe, độ phân giải gương, tần suất cập nhật
// gương, bóng đổ, dpr. Bậc "vừa" là mục tiêu ≥ 30 FPS trên điện thoại tầm trung. Tự hạ bậc khi FPS thấp
// làm ở GĐ6.

export type QualityTier = "low" | "medium" | "high";

export interface QualitySettings {
  label: string;
  /** Số xe máy tính duy trì trên toàn bản đồ. */
  vehicles: number;
  /** Cạnh render target của mỗi gương (px). */
  mirrorRes: number;
  /** Mỗi khung hình chỉ cập nhật một gương (hai gương thay phiên). */
  mirrorAlternate: boolean;
  shadows: boolean;
  /** Mật độ điểm ảnh tối đa (không vượt devicePixelRatio của máy). */
  dpr: number;
}

export const QUALITY: Record<QualityTier, QualitySettings> = {
  low: { label: "Thấp", vehicles: 22, mirrorRes: 256, mirrorAlternate: true, shadows: false, dpr: 1 },
  medium: { label: "Vừa", vehicles: 30, mirrorRes: 384, mirrorAlternate: false, shadows: false, dpr: 1.25 },
  high: { label: "Cao", vehicles: 40, mirrorRes: 512, mirrorAlternate: false, shadows: true, dpr: 1.75 },
};

export const QUALITY_TIERS: QualityTier[] = ["low", "medium", "high"];

const KEY = "tdm-drive-quality";

export function loadQuality(): QualityTier {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "low" || v === "medium" || v === "high") return v;
  } catch {
    /* trình duyệt chặn bộ nhớ */
  }
  return "medium";
}

export function saveQuality(t: QualityTier): void {
  try {
    window.localStorage.setItem(KEY, t);
  } catch {
    /* bỏ qua */
  }
}
