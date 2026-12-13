// Kiểm tra ảnh học sinh gửi kèm (Edge Function situation-ai – "Tình huống của bạn" có hình). TypeScript thuần → test bằng
// Vitest. Ảnh KHÔNG được lưu: kiểm xong gửi thẳng cho AI đọc rồi bỏ.
// SECURITY: chỉ nhận JPEG / PNG / WEBP, kiểm cả "chữ ký" đầu tệp (không tin mime khai báo), giới hạn dung lượng sau giải mã.

export const IMAGE_MAX_BYTES = 600 * 1024;
export type ImageMime = "image/jpeg" | "image/png" | "image/webp";

/** base64 → byte (null nếu sai dạng). */
export function decodeBase64(b64: string): Uint8Array | null {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64) || b64.length % 4 !== 0) return null;
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** Loại ảnh theo chữ ký đầu tệp. */
export function sniffImage(b: Uint8Array): ImageMime | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x)) return "image/png";
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

/** Ảnh hợp lệ → { mime, data (base64 gốc) }; sai → mã lỗi. */
export function checkImage(input: { mime: string; data: string }): { mime: ImageMime; data: string } | { error: "image_invalid" | "image_too_big" } {
  if (input.data.length > Math.ceil((IMAGE_MAX_BYTES * 4) / 3) + 8) return { error: "image_too_big" };
  const bytes = decodeBase64(input.data);
  if (!bytes) return { error: "image_invalid" };
  if (bytes.length > IMAGE_MAX_BYTES) return { error: "image_too_big" };
  const mime = sniffImage(bytes);
  if (!mime || mime !== input.mime) return { error: "image_invalid" };
  return { mime, data: input.data };
}
