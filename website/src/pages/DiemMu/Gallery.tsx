// Ảnh (thật / minh hoạ) của một tình huống Thoát Điểm Mù: dải ảnh nhỏ có mũi tên < >; bấm ảnh mở lightbox toàn màn hình
// (mũi tên, vuốt ngang, Esc, bấm ra ngoài để đóng) – trong lightbox ghi tác giả, giấy phép, nguồn và chữ mô tả (alt).
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { DM_IMAGE_KINDS, tieuDeAnh } from "@/diemMu/constants";
import { dmImageUrl, type DmImage } from "@/lib/diemMuApi";
import type { Tx } from "@/i18n/tx";
import { KhungChuaAnh } from "./shared";

export function Gallery({ images, loading, tx }: { images: DmImage[]; loading: boolean; tx: Tx }) {
  const list = [...images].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
  const [mo, setMo] = useState<number | null>(null);
  const dai = useRef<HTMLUListElement>(null);
  const cuon = (huong: 1 | -1) => dai.current?.scrollBy({ left: huong * dai.current.clientWidth * 0.8, behavior: "smooth" });

  if (loading) return <div className="h-24 w-full animate-pulse rounded-2xl bg-line/60" aria-label={tx("Đang tải ảnh")} />;
  if (!list.length) return <KhungChuaAnh className="!aspect-[16/6] rounded-2xl" />;

  return (
    <div className="relative">
      <ul
        ref={dai}
        className="flex snap-x gap-2 overflow-x-auto scroll-smooth px-9 pb-1 [scrollbar-width:none]"
        aria-label={tx("{ten} – bấm để xem lớn", { ten: tx(tieuDeAnh(list.map((im) => im.kind))) })}
      >
        {list.map((im, k) => {
          const u = dmImageUrl(im.path);
          return (
            <li key={im.id} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => setMo(k)}
                aria-label={tx("Xem lớn ảnh {k}/{n}: {ten}", { k: k + 1, n: list.length, ten: tx(im.alt) })}
                className="relative block w-28 overflow-hidden rounded-xl border-2 border-line hover:border-primary focus-visible:border-ink"
              >
                {u ? (
                  <img src={u} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-line object-cover" />
                ) : (
                  <span className="block aspect-[4/3] bg-line" />
                )}
                {(im.kind === "minh_hoa" || im.kind === "so_do") && (
                  <span className="absolute inset-x-0 bottom-0 bg-ink/75 py-0.5 text-center text-xs font-bold text-white">{tx(DM_IMAGE_KINDS[im.kind])}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {list.length > 2 && (
        <>
          <button
            type="button"
            onClick={() => cuon(-1)}
            aria-label={tx("Ảnh trước")}
            className="absolute top-1/2 left-0 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-white shadow"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => cuon(1)}
            aria-label={tx("Ảnh sau")}
            className="absolute top-1/2 right-0 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-white shadow"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </>
      )}
      <p className="mt-1 text-sm text-muted">{tx("{n} ảnh · bấm ảnh để xem lớn, kèm tác giả và giấy phép.", { n: list.length })}</p>
      {mo !== null && <Lightbox list={list} i={mo} setI={setMo} tx={tx} />}
    </div>
  );
}

function Lightbox({ list, i, setI, tx }: { list: DmImage[]; i: number; setI: (i: number | null) => void; tx: Tx }) {
  const n = list.length;
  const di = useCallback((d: number) => setI((((i + d) % n) + n) % n), [i, n, setI]);
  const dong = useCallback(() => setI(null), [setI]);
  const nutDong = useRef<HTMLButtonElement>(null);
  const vuot = useRef<number | null>(null);

  useEffect(() => {
    const truoc = document.activeElement as HTMLElement | null;
    nutDong.current?.focus();
    const of = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = of;
      truoc?.focus();
    };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") dong();
      else if (e.key === "ArrowLeft") di(-1);
      else if (e.key === "ArrowRight") di(1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [di, dong]);

  const cur = list[i];
  const url = dmImageUrl(cur.path);
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tx("Ảnh {k}/{n}", { k: i + 1, n })}
      className="fixed inset-0 z-[60] flex flex-col bg-ink/92"
      onClick={(e) => e.target === e.currentTarget && dong()}
      onPointerDown={(e) => (vuot.current = e.clientX)}
      onPointerUp={(e) => {
        if (vuot.current === null) return;
        const dx = e.clientX - vuot.current;
        vuot.current = null;
        if (Math.abs(dx) > 50 && n > 1) di(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between gap-2 p-2 text-white">
        <span className="px-2 font-bold tabular-nums">
          {i + 1}/{n}
        </span>
        <button
          ref={nutDong}
          type="button"
          onClick={dong}
          aria-label={tx("Đóng (Esc)")}
          className="inline-flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
        >
          <X className="size-6" aria-hidden />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2" onClick={(e) => e.target === e.currentTarget && dong()}>
        {url ? (
          <img src={url} alt={tx(cur.alt)} className="max-h-full max-w-full rounded-lg object-contain select-none" draggable={false} />
        ) : (
          <KhungChuaAnh className="w-full max-w-xl rounded-lg" />
        )}
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => di(-1)}
              aria-label={tx("Ảnh trước")}
              className="absolute top-1/2 left-2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow"
            >
              <ChevronLeft className="size-7" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => di(1)}
              aria-label={tx("Ảnh sau")}
              className="absolute top-1/2 right-2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow"
            >
              <ChevronRight className="size-7" aria-hidden />
            </button>
          </>
        )}
      </div>
      <div className="mx-auto w-full max-w-3xl space-y-1 p-3 text-[15px] text-white">
        {cur.caption && <p>{tx(cur.caption)}</p>}
        <p className="text-white/80">{tx("Mô tả: {ten}", { ten: tx(cur.alt) })}</p>
        <p className="text-sm text-white/80">
          {tx(DM_IMAGE_KINDS[cur.kind])} · {tx("Ảnh: {ten}", { ten: cur.author ?? "" })} · {tx("Giấy phép: {ten}", { ten: tx(cur.license ?? "") })}
          {cur.source_url && (
            <>
              {" · "}
              <a
                href={cur.source_url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1 font-bold text-white underline"
              >
                {cur.source_title || tx("Nguồn")} <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </>
          )}
        </p>
      </div>
    </div>,
    document.body,
  );
}
