// CHẤT LƯỢNG HÌNH của Sa hình A1 (người dùng 22/10: tối ưu cho máy yếu). Dùng chung bậc + cách đoán máy yếu của chế
// độ Lái xe (drive/quality.ts); thông số riêng: gương, màn thu nhỏ, khu sát hạch bớt chi tiết, trailer bay nhanh hơn.
// Chỗ nặng trên máy yếu là VẼ (mỗi khung hình vẽ cảnh tới 4 lần: màn chính, 2 gương, màn thu nhỏ) chứ không phải tải.
import type { QualityTier } from "../drive/quality";

export type { QualityTier };

export interface SaQuality {
  label: string;
  hint: string;
  /** Mật độ điểm ảnh tối đa (không vượt devicePixelRatio của máy) */
  dpr: number;
  shadows: boolean;
  /** Cạnh render target mỗi gương (px) và số gương vẽ lại mỗi khung hình (2 = cả hai; 1 = thay phiên) */
  mirrorRes: number;
  mirrorsPerFrame: number;
  /** Màn thu nhỏ góc nhìn thứ ba bật sẵn */
  pip: boolean;
  /** Khu sát hạch bỏ cây, xe đậu, song rào, xe chạy ngoài đường (người vẫn có) */
  lite: boolean;
  /** Tốc độ trailer mở đầu (máy yếu bay nhanh hơn – ngắn lại) */
  introSpeed: number;
  /** Khoá số khung hình / giây (đều hình, đỡ nóng máy) */
  maxFps: number;
}

export const SA_QUALITY: Record<QualityTier, SaQuality> = {
  low: {
    label: "Thấp",
    hint: "Máy yếu: hình nhẹ, bớt chi tiết, gương mờ hơn, 30 hình/giây",
    dpr: 1,
    shadows: false,
    mirrorRes: 192,
    mirrorsPerFrame: 1,
    pip: false,
    lite: true,
    introSpeed: 1.6,
    maxFps: 30,
  },
  medium: {
    label: "Vừa",
    hint: "Điện thoại tầm trung: đủ chi tiết, không bóng đổ",
    dpr: 1.25,
    shadows: false,
    mirrorRes: 256,
    mirrorsPerFrame: 1,
    pip: true,
    lite: false,
    introSpeed: 1,
    maxFps: 60,
  },
  high: {
    label: "Cao",
    hint: "Máy tính / điện thoại mạnh: đẹp nhất, có bóng đổ",
    dpr: 1.75,
    shadows: true,
    mirrorRes: 384,
    mirrorsPerFrame: 2,
    pip: true,
    lite: false,
    introSpeed: 1,
    maxFps: 60,
  },
};

export const SA_TIERS: QualityTier[] = ["low", "medium", "high"];

const KEY = "tdm-sahinh-quality";

/** Đoán lần đầu: máy tính → Cao; điện thoại ít nhân CPU / ít RAM → Thấp; điện thoại khác → Vừa. */
export function guessSaQuality(): QualityTier {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 8;
    const mem = nav.deviceMemory ?? 8;
    const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    if (!touch) return cores <= 2 || mem <= 2 ? "medium" : "high";
    if (cores <= 4 || mem <= 3) return "low";
    return "medium";
  } catch {
    return "medium";
  }
}

export function loadSaQuality(): QualityTier {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "low" || v === "medium" || v === "high") return v;
  } catch {
    /* trình duyệt chặn bộ nhớ */
  }
  return guessSaQuality();
}

export function saveSaQuality(t: QualityTier): void {
  try {
    window.localStorage.setItem(KEY, t);
  } catch {
    /* bỏ qua */
  }
}
