// Xử lý ảnh Hoạt động NGAY TRÊN MÁY người tải (không gửi ảnh gốc đi đâu): xoay đúng chiều theo EXIF, mã hoá lại bằng canvas
// thành webp → MẤT HẾT EXIF / GPS / tên máy; tạo 3 cỡ công khai (480, 1024, 1920 px cạnh dài) + bản gốc riêng tư
// (≤ 2560 px) + blurhash (ảnh mờ hiện trong lúc tải). Máy chủ (Edge Function activity-media) vẫn làm sạch + kiểm lại.
import { encode } from "blurhash";

export const VARIANTS = { sm: 480, md: 1024, lg: 1920, orig: 2560 } as const;
export type Variant = keyof typeof VARIANTS;
/** Ảnh nhận vào (trước khi nén): ≤ 10 MB, chỉ jpg / png / webp – không nhận SVG ở phân hệ này. */
export const MAX_INPUT_BYTES = 10 * 1024 * 1024;
export const INPUT_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** Mỗi bản sau nén phải ≤ 2 MB (giới hạn của máy chủ) – quá thì hạ chất lượng. */
const MAX_OUTPUT_BYTES = 2 * 1024 * 1024 - 32 * 1024;

export interface ProcessedImage {
  files: Record<Variant, Blob>;
  /** Kích thước bản lớn (lg). */
  width: number;
  height: number;
  blurhash: string;
}

/** Thu nhỏ giữ tỉ lệ để cạnh dài ≤ max; không phóng to ảnh nhỏ. */
export function fitSize(w: number, h: number, max: number): { w: number; h: number } {
  const k = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

/** Lý do không nhận tệp (null = nhận). */
export function rejectReason(file: { type: string; size: number }): string | null {
  if (!(INPUT_TYPES as readonly string[]).includes(file.type)) return "Chỉ nhận ảnh JPG, PNG hoặc WebP.";
  if (file.size > MAX_INPUT_BYTES) return "Ảnh lớn hơn 10 MB – hãy chọn ảnh nhỏ hơn.";
  return null;
}

function canvasOf(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((ok) => c.toBlob((b) => ok(b), type, q));

/** Mã hoá canvas thành webp (hạ chất lượng nếu quá nặng). Trình duyệt không xuất được webp → null. */
async function webp(c: HTMLCanvasElement): Promise<Blob | null> {
  for (const q of [0.82, 0.72, 0.6, 0.5]) {
    const b = await toBlob(c, "image/webp", q);
    if (!b || b.type !== "image/webp") return null;
    if (b.size <= MAX_OUTPUT_BYTES) return b;
  }
  return null;
}

export async function processImage(file: File): Promise<ProcessedImage> {
  const why = rejectReason(file);
  if (why) throw new Error(why);
  // imageOrientation "from-image": xoay theo EXIF trước khi vẽ (sau đó EXIF bị bỏ hẳn)
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const files = {} as Record<Variant, Blob>;
    let lg = { w: 0, h: 0 };
    for (const v of Object.keys(VARIANTS) as Variant[]) {
      const s = fitSize(bmp.width, bmp.height, VARIANTS[v]);
      const c = canvasOf(s.w, s.h);
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("Trình duyệt không xử lý được ảnh.");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bmp, 0, 0, s.w, s.h);
      const b = (await webp(c)) ?? (v === "orig" ? await toBlob(c, "image/jpeg", 0.85) : null);
      if (!b) throw new Error("Trình duyệt này chưa xuất được ảnh WebP – hãy dùng Chrome, Edge, Firefox hoặc Safari bản mới.");
      files[v] = b;
      if (v === "lg") lg = s;
    }
    // blurhash từ bản rất nhỏ (32 px) – 4×3 thành phần là đủ cho ảnh mờ chờ tải
    const t = fitSize(bmp.width, bmp.height, 32);
    const c = canvasOf(t.w, t.h);
    const ctx = c.getContext("2d")!;
    ctx.drawImage(bmp, 0, 0, t.w, t.h);
    const blurhash = encode(ctx.getImageData(0, 0, t.w, t.h).data, t.w, t.h, 4, 3);
    return { files, width: lg.w, height: lg.h, blurhash };
  } finally {
    bmp.close();
  }
}
