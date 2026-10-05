// Chuẩn hoá logo trước khi tải lên: thu về tối đa 256×256, mã hoá WebP (PNG nếu trình duyệt không hỗ trợ WebP).
// SECURITY/riêng tư: vẽ lại qua canvas nên thông tin EXIF (vị trí chụp, máy chụp) bị bỏ khỏi ảnh.

export const LOGO_ACCEPT = "image/png,image/jpeg,image/webp";
export const LOGO_MAX_INPUT_BYTES = 5 * 1024 * 1024;
export const LOGO_MAX_BYTES = 300 * 1024; // khớp file_size_limit của bucket school-logos (migration 006)

export async function prepareLogo(file: File, size = 256): Promise<Blob> {
  if (!LOGO_ACCEPT.split(",").includes(file.type)) throw new Error("Chỉ nhận ảnh PNG, JPG hoặc WebP.");
  if (file.size > LOGO_MAX_INPUT_BYTES) throw new Error("Ảnh lớn quá (tối đa 5 MB).");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Không đọc được ảnh này, thử ảnh khác nhé.");
  }
  const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không xử lý được ảnh.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = await toBlob(canvas, "image/webp", 0.86);
  if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/png");
  if (!blob) throw new Error("Không xử lý được ảnh.");
  if (blob.size > LOGO_MAX_BYTES) throw new Error("Ảnh sau khi thu nhỏ vẫn quá 300 KB, thử ảnh khác nhé.");
  return blob;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}
