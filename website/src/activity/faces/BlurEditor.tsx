// Khung chỉnh vùng làm mờ trước khi tải ảnh lên (GĐ5): tự dò khuôn mặt trên máy rồi làm mờ; người tải kéo trên ảnh để thêm
// vùng mờ (mặt sót, biển số xe…), bấm ✕ để bỏ vùng. Xem trước đúng như bản sẽ đăng (làm mờ kiểu ô vuông).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LoaderCircle, ScanFace, X } from "lucide-react";
import { pixelate, type BlurRect } from "../imagePipeline";
import { detectFaces } from "./detect";
import { useTx } from "@/i18n/tx";

const MAX = 1100;

export function BlurEditor({
  file,
  note,
  onDone,
  onCancel,
}: {
  file: File;
  /** dòng nhắc riêng (học sinh: không chụp mặt người, không để lộ biển số) */
  note?: string;
  onDone: (rects: BlurRect[]) => void;
  onCancel: () => void;
}) {
  const tx = useTx("hoatDong");
  const view = useRef<HTMLCanvasElement>(null);
  const [src, setSrc] = useState<HTMLCanvasElement | null>(null);
  const [rects, setRects] = useState<BlurRect[]>([]);
  const [state, setState] = useState<"loading" | "detecting" | "ready" | "failed">("loading");
  const [drag, setDrag] = useState<{ x: number; y: number; cx: number; cy: number } | null>(null);

  // nạp ảnh (đúng chiều xoay) vào canvas gốc cỡ ≤ 1100 px
  useEffect(() => {
    let live = true;
    (async () => {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const k = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      if (!live) return;
      setSrc(c);
      setState("detecting");
      try {
        const found = await detectFaces(c);
        if (live) {
          setRects(found);
          setState("ready");
        }
      } catch {
        if (live) setState("failed");
      }
    })().catch(() => live && setState("failed"));
    return () => {
      live = false;
    };
  }, [file]);

  // vẽ bản xem trước (đã làm mờ)
  useEffect(() => {
    const v = view.current;
    if (!v || !src) return;
    v.width = src.width;
    v.height = src.height;
    const ctx = v.getContext("2d")!;
    ctx.drawImage(src, 0, 0);
    pixelate(ctx, rects, v.width, v.height);
  }, [src, rects]);

  const pos = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  const box = drag && { x: Math.min(drag.x, drag.cx), y: Math.min(drag.y, drag.cy), w: Math.abs(drag.cx - drag.x), h: Math.abs(drag.cy - drag.y) };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tx("Làm mờ khuôn mặt")} className="fixed inset-0 z-100 grid place-items-center bg-ink/70 p-3">
      <div className="grid max-h-full w-full max-w-4xl grid-rows-[auto_minmax(0,1fr)_auto] gap-3 overflow-hidden rounded-3xl bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <ScanFace className="size-6" aria-hidden /> {tx("Làm mờ khuôn mặt, biển số")}
            </p>
            <p className="text-sm text-muted">
              {state === "loading" && tx("Đang mở ảnh…")}
              {state === "detecting" && tx("Đang tự dò khuôn mặt ngay trên máy (lần đầu tải bộ nhận diện khoảng 4 MB)…")}
              {state === "ready" &&
                (rects.length
                  ? tx("Đã làm mờ {n} vùng. Kéo trên ảnh để thêm vùng mờ (mặt sót, biển số), bấm ✕ để bỏ vùng.", { n: rects.length })
                  : tx("Không thấy khuôn mặt. Nếu còn mặt người hay biển số, kéo trên ảnh để làm mờ."))}
              {state === "failed" && tx("Chưa dò tự động được – kéo trên ảnh để tự làm mờ từng khuôn mặt, biển số.")}
            </p>
            {note && <p className="mt-1 text-sm font-bold text-danger-ink">{tx(note)}</p>}
          </div>
          <button type="button" onClick={onCancel} aria-label={tx("Huỷ")} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-cream">
            <X className="size-6" aria-hidden />
          </button>
        </div>

        <div className="grid min-h-0 place-items-center overflow-auto rounded-2xl bg-cream">
          {!src ? (
            <LoaderCircle className="m-10 size-8 animate-spin text-muted" aria-hidden />
          ) : (
            <div
              className="relative touch-none select-none"
              style={{ aspectRatio: `${src.width} / ${src.height}`, width: `min(100%, ${src.width}px, calc((100dvh - 15rem) * ${src.width / src.height}))` }}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                const p = pos(e);
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                setDrag({ x: p.x, y: p.y, cx: p.x, cy: p.y });
              }}
              onPointerMove={(e) => drag && setDrag({ ...drag, cx: pos(e).x, cy: pos(e).y })}
              onPointerUp={() => {
                if (box && box.w > 0.015 && box.h > 0.015) setRects((r) => [...r, box]);
                setDrag(null);
              }}
            >
              <canvas ref={view} className="block size-full cursor-crosshair rounded-xl" />
              {rects.map((r, i) => (
                <div
                  key={i}
                  className="absolute rounded-md border-2 border-primary shadow-[0_0_0_1px_rgba(31,42,68,0.6)]"
                  style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` }}
                >
                  <button
                    type="button"
                    aria-label={tx("Bỏ vùng mờ {n}", { n: i + 1 })}
                    onClick={() => setRects((all) => all.filter((_, k) => k !== i))}
                    className="absolute -right-3 -top-3 grid size-7 place-items-center rounded-full bg-ink text-white"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
              ))}
              {box && (
                <div
                  className="pointer-events-none absolute border-2 border-dashed border-ink bg-primary/30"
                  style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
                />
              )}
              {state === "detecting" && (
                <span className="absolute inset-x-0 bottom-2 mx-auto flex w-fit items-center gap-2 rounded-full bg-ink/80 px-3 py-1 text-sm font-bold text-white">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden /> {tx("Đang dò khuôn mặt…")}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {rects.length > 0 && (
            <button type="button" onClick={() => setRects([])} className="min-h-11 rounded-full px-4 font-bold text-muted underline">
              {tx("Bỏ hết vùng mờ")}
            </button>
          )}
          <button type="button" onClick={onCancel} className="min-h-11 rounded-full border-2 border-ink px-5 font-bold">
            {tx("Huỷ")}
          </button>
          <button
            type="button"
            disabled={state === "loading" || state === "detecting"}
            onClick={() => onDone(rects)}
            className="min-h-11 rounded-full bg-primary px-5 font-extrabold text-ink shadow-[0_3px_0_#B88A00] disabled:opacity-50"
          >
            {rects.length ? tx("Làm mờ và tải lên") : tx("Tải lên")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Mở khung làm mờ cho một ảnh, chờ người dùng xong (null = huỷ). */
export function useBlurReview() {
  const [req, setReq] = useState<{ file: File; note?: string; resolve: (r: BlurRect[] | null) => void } | null>(null);
  const review = (file: File, note?: string) => new Promise<BlurRect[] | null>((resolve) => setReq({ file, note, resolve }));
  const node = req && (
    <BlurEditor
      key={req.file.name + req.file.size + req.file.lastModified}
      file={req.file}
      note={req.note}
      onDone={(r) => {
        req.resolve(r);
        setReq(null);
      }}
      onCancel={() => {
        req.resolve(null);
        setReq(null);
      }}
    />
  );
  return { review, node };
}
