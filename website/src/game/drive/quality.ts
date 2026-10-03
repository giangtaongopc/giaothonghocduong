// Bậc chất lượng đồ hoạ của chế độ lái (đặc tả mục 10): số xe, độ phân giải gương, tần suất cập nhật
// gương, bóng đổ, dpr, giới hạn khung hình. Bậc "vừa" là mục tiêu ≥ 30 FPS trên điện thoại tầm trung;
// bậc "thấp" dành cho máy yếu: gương nhỏ, mỗi khung hình chỉ vẽ lại 1 gương (các gương thay phiên),
// khoá 30 khung hình/giây cho đều và đỡ nóng máy. Máy chậm kéo dài thì trang tự hạ một bậc.

export type QualityTier = "low" | "medium" | "high";

export interface QualitySettings {
  label: string;
  /** Số xe máy tính duy trì trên toàn bản đồ. */
  vehicles: number;
  /** Cạnh dài render target của mỗi gương (px). */
  mirrorRes: number;
  /** Số gương được vẽ lại mỗi khung hình (các gương thay phiên nhau). */
  mirrorsPerFrame: number;
  shadows: boolean;
  /** Mật độ điểm ảnh tối đa (không vượt devicePixelRatio của máy). */
  dpr: number;
  /** Giới hạn số khung hình mỗi giây. */
  maxFps: number;
}

export const QUALITY: Record<QualityTier, QualitySettings> = {
  low: { label: "Thấp", vehicles: 22, mirrorRes: 256, mirrorsPerFrame: 1, shadows: false, dpr: 1, maxFps: 30 },
  medium: { label: "Vừa", vehicles: 30, mirrorRes: 384, mirrorsPerFrame: 2, shadows: false, dpr: 1.25, maxFps: 60 },
  high: { label: "Cao", vehicles: 40, mirrorRes: 512, mirrorsPerFrame: 3, shadows: true, dpr: 1.75, maxFps: 60 },
};

export const QUALITY_TIERS: QualityTier[] = ["low", "medium", "high"];

/** Tự hạ bậc khi FPS trung bình dưới mức này trong AUTO_WINDOW giây liền. */
export const AUTO_MIN_FPS = 25;
export const AUTO_WINDOW = 3;

const KEY = "tdm-drive-quality";

/** Đoán bậc phù hợp lần đầu: điện thoại ít nhân / ít RAM → "thấp", còn lại "vừa". */
export function guessQuality(): QualityTier {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 8;
    const mem = nav.deviceMemory ?? 8;
    const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    if (touch && (cores <= 4 || mem <= 3)) return "low";
  } catch {
    /* trình duyệt không cho đọc thông tin máy */
  }
  return "medium";
}

export function loadQuality(): QualityTier {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "low" || v === "medium" || v === "high") return v;
  } catch {
    /* trình duyệt chặn bộ nhớ */
  }
  return guessQuality();
}

export function saveQuality(t: QualityTier): void {
  try {
    window.localStorage.setItem(KEY, t);
  } catch {
    /* bỏ qua */
  }
}

/** Bậc thấp hơn một nấc (null nếu đã thấp nhất). */
export function lowerTier(t: QualityTier): QualityTier | null {
  return t === "high" ? "medium" : t === "medium" ? "low" : null;
}
