// Trình xem ảnh toàn màn hình (album): vuốt trái / phải, phím ← → để chuyển, Esc hoặc nút ✕ to để đóng, chạm đúp / nút kính
// lúp để phóng to (phóng to thì kéo để xem các góc), chú thích + nguồn ảnh minh hoạ ở dưới. Tải trước ảnh kề bên.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { publicUrl, srcSet } from "../mediaUrl";
import type { PubMedia } from "../publicApi";
import { useTx } from "@/i18n/tx";

function Credit({ m }: { m: PubMedia }) {
  const tx = useTx("hoatDong");
  if (m.source !== "sample" || !m.credit_author) return null;
  return (
    <span className="block text-xs text-white/70">
      {tx("Ảnh minh hoạ: {x}", { x: m.credit_author })}
      {m.credit_license ? ` · ${m.credit_license}` : ""}
      {m.credit_source && (
        <>
          {" · "}
          <a href={m.credit_source} target="_blank" rel="noopener noreferrer" className="underline">
            {tx("nguồn")}
          </a>
        </>
      )}
    </span>
  );
}

export function Lightbox({ items, index, onClose, onIndex }: { items: PubMedia[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const tx = useTx("hoatDong");
  const [zoom, setZoom] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = items.length;
  const m = items[index];
  const go = useCallback(
    (d: number) => {
      setZoom(false);
      onIndex((index + d + n) % n);
    },
    [index, n, onIndex],
  );

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // tải trước ảnh kề bên để vuốt không phải chờ
  useEffect(() => {
    for (const d of [1, -1]) {
      const k = items[(index + d + n) % n]?.keys;
      const key = k?.lg ?? k?.md;
      if (key) new Image().src = publicUrl(key);
    }
  }, [index, items, n]);

  if (!m) return null;
  const caption = m.item_caption ?? m.caption;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tx("Ảnh {n} / {tong}", { n: index + 1, tong: n })}
      className="fixed inset-0 z-100 flex flex-col bg-black/95 text-white"
    >
      <div className="flex items-center justify-between gap-2 p-2">
        <span className="px-3 text-sm font-bold tabular-nums">
          {index + 1} / {n}
        </span>
        <span className="flex gap-1">
          <button
            type="button"
            onClick={() => setZoom(!zoom)}
            aria-label={zoom ? tx("Thu nhỏ") : tx("Phóng to")}
            className="grid size-12 place-items-center rounded-full hover:bg-white/10"
          >
            {zoom ? <ZoomOut className="size-6" aria-hidden /> : <ZoomIn className="size-6" aria-hidden />}
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={tx("Đóng")}
            className="grid size-12 place-items-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <X className="size-7" aria-hidden />
          </button>
        </span>
      </div>
      <div
        className={`relative min-h-0 flex-1 ${zoom ? "overflow-auto" : "overflow-hidden"}`}
        onTouchStart={(e) => {
          if (zoom || e.touches.length !== 1) return;
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          const t = touch.current;
          touch.current = null;
          if (!t || zoom) return;
          const dx = e.changedTouches[0].clientX - t.x;
          const dy = e.changedTouches[0].clientY - t.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
          else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) onClose();
        }}
        onDoubleClick={() => setZoom(!zoom)}
      >
        <img
          key={m.id}
          src={publicUrl(m.keys.lg ?? m.keys.md ?? m.keys.sm!)}
          srcSet={zoom ? undefined : srcSet(m.keys)}
          sizes="100vw"
          alt={m.alt ?? ""}
          decoding="async"
          className={zoom ? "max-w-none" : "absolute inset-0 m-auto max-h-full max-w-full object-contain"}
          style={zoom ? { width: `${Math.min(m.width ?? 1920, 1920)}px` } : undefined}
        />
      </div>
      {n > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={tx("Ảnh trước")}
            className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronLeft className="size-7" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={tx("Ảnh sau")}
            className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <ChevronRight className="size-7" aria-hidden />
          </button>
        </>
      )}
      <div className="min-h-14 p-3 text-center text-[15px]">
        {caption && <p>{caption}</p>}
        <Credit m={m} />
      </div>
    </div>,
    document.body,
  );
}
