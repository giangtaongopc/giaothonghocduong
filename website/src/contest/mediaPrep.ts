// Chuẩn bị tệp trước khi tải lên kho (chạy trong trình duyệt):
// - Ảnh chụp JPEG: xoay đúng chiều theo EXIF, thu nhỏ ≤ 1600 px, mã hoá lại (WebP, không được thì JPEG) → bỏ EXIF/GPS
//   ngay trên máy. Máy chủ vẫn làm sạch lại lần nữa (không tin trình duyệt).
// - PNG / WebP / SVG: giữ nguyên chất lượng nét vẽ biển báo (trừ ảnh quá lớn thì thu nhỏ).
// - Video: đo thời lượng (WebM ghi bằng MediaRecorder thường không ghi sẵn thời lượng).

export const MAX_SIDE = 1600;
export const VIDEO_TARGET = 3 * 1024 * 1024;
export const VIDEO_MAX = 4 * 1024 * 1024;

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));
}

async function reencode(file: File, lossless: boolean): Promise<{ blob: Blob; name: string }> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bmp.width * scale));
  canvas.height = Math.max(1, Math.round(bmp.height * scale));
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const base = file.name.replace(/\.[^.]+$/, "");
  const webp = await canvasBlob(canvas, "image/webp", lossless ? 1 : 0.88);
  if (webp && webp.type === "image/webp") return { blob: webp, name: `${base}.webp` };
  // Trình duyệt không mã hoá được WebP (Safari cũ) → PNG cho hình vẽ, JPEG cho ảnh chụp
  const fallback = lossless ? await canvasBlob(canvas, "image/png") : await canvasBlob(canvas, "image/jpeg", 0.88);
  if (!fallback) throw new Error("Không xử lý được ảnh.");
  return { blob: fallback, name: `${base}.${lossless ? "png" : "jpg"}` };
}

async function imageSide(file: File): Promise<number> {
  const bmp = await createImageBitmap(file);
  const side = Math.max(bmp.width, bmp.height);
  bmp.close();
  return side;
}

export async function prepareImage(file: File): Promise<{ blob: Blob; name: string }> {
  if (file.type === "image/svg+xml" || /\.svg$/i.test(file.name)) return { blob: file, name: file.name };
  if (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name)) return reencode(file, false);
  if ((await imageSide(file)) > MAX_SIDE || file.size > 2 * 1024 * 1024) return reencode(file, true);
  return { blob: file, name: file.name };
}

export function videoDurationMs(file: Blob): Promise<number | undefined> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    const done = (ms?: number) => {
      URL.revokeObjectURL(url);
      resolve(ms && Number.isFinite(ms) && ms > 0 ? Math.round(ms) : undefined);
    };
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration)) return done(v.duration * 1000);
      // WebM của MediaRecorder: tua tới cuối để trình duyệt tính thời lượng
      v.ontimeupdate = () => {
        v.ontimeupdate = null;
        done(v.duration * 1000);
      };
      v.currentTime = 1e7;
    };
    v.onerror = () => done(undefined);
    v.src = url;
  });
}

export const isVideoFile = (f: File) => f.type.startsWith("video/") || /\.(mp4|webm)$/i.test(f.name);
