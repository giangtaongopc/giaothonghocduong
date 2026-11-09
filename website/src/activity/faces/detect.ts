// Dò khuôn mặt NGAY TRÊN MÁY (MediaPipe Face Detector, Apache-2.0 – mô hình BlazeFace tầm gần, tự lưu trong web) để làm mờ
// trước khi tải ảnh lên. Ảnh KHÔNG gửi ra dịch vụ ngoài. Thư viện (~3–4 MB đã nén) chỉ tải khi mở khung chỉnh ảnh lần đầu.
// Mô hình tầm gần dễ sót mặt nhỏ ở ảnh đông người → dò thêm trên từng ô 2×2, 3×3, 4×4 (phóng to ≤ 3 lần), gộp khung trùng.
import type { FaceDetector } from "@mediapipe/tasks-vision";
import type { BlurRect } from "../imagePipeline";

let detector: Promise<FaceDetector> | null = null;

function getDetector(): Promise<FaceDetector> {
  if (!detector) {
    detector = (async () => {
      const [{ FaceDetector }, loader, binary, model] = await Promise.all([
        import("@mediapipe/tasks-vision"),
        import("@mediapipe/tasks-vision/vision_wasm_internal.js?url").then((m) => m.default as string),
        import("@mediapipe/tasks-vision/vision_wasm_internal.wasm?url").then((m) => m.default as string),
        import("./blaze_face_short_range.tflite?url").then((m) => m.default as string),
      ]);
      return FaceDetector.createFromOptions(
        { wasmLoaderPath: loader, wasmBinaryPath: binary },
        { baseOptions: { modelAssetPath: model, delegate: "CPU" }, runningMode: "IMAGE", minDetectionConfidence: 0.4 },
      );
    })();
    detector.catch(() => {
      detector = null; // lỗi mạng → lần sau thử lại
    });
  }
  return detector;
}

const iou = (a: BlurRect, b: BlurRect) => {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = x * y;
  return inter / (a.w * a.h + b.w * b.h - inter || 1);
};

/** Gộp các khung trùng (giữ khung lớn hơn). */
export function mergeRects(list: BlurRect[]): BlurRect[] {
  const out: BlurRect[] = [];
  for (const r of [...list].sort((a, b) => b.w * b.h - a.w * a.h)) {
    if (!out.some((o) => iou(o, r) > 0.3 || (r.x >= o.x && r.y >= o.y && r.x + r.w <= o.x + o.w && r.y + r.h <= o.y + o.h))) out.push(r);
  }
  return out;
}

/** Dò khuôn mặt trên ảnh đã vẽ vào canvas; trả vùng theo tỉ lệ 0–1. */
export async function detectFaces(img: HTMLCanvasElement): Promise<BlurRect[]> {
  const det = await getDetector();
  const W = img.width;
  const H = img.height;
  const found: BlurRect[] = [];
  const tile = document.createElement("canvas");
  for (const n of [1, 2, 3, 4]) {
    const tw = W / n;
    const th = H / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        // ô chồng nhau 15% để mặt nằm giữa 2 ô vẫn được dò
        const x0 = Math.max(0, i * tw - tw * 0.15);
        const y0 = Math.max(0, j * th - th * 0.15);
        const w = Math.min(W - x0, tw * 1.3);
        const h = Math.min(H - y0, th * 1.3);
        const scale = Math.min(3, 640 / Math.max(w, h)) || 1;
        tile.width = Math.round(w * scale);
        tile.height = Math.round(h * scale);
        tile.getContext("2d")!.drawImage(img, x0, y0, w, h, 0, 0, tile.width, tile.height);
        for (const d of det.detect(tile).detections) {
          const b = d.boundingBox;
          if (!b) continue;
          found.push({ x: (x0 + b.originX / scale) / W, y: (y0 + b.originY / scale) / H, w: b.width / scale / W, h: b.height / scale / H });
        }
      }
  }
  return mergeRects(found);
}
