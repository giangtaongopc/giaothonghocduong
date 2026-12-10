// Banner xoay vòng (trang chủ + đầu trang Hoạt động): tự chuyển 6 giây, vuốt trái / phải được, dừng khi chạm / di chuột /
// tab vào; người dùng bật "giảm chuyển động" thì không tự chuyển. Ảnh điện thoại (đứng) dùng khi màn hình hẹp.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { publicUrl, srcSet } from "../mediaUrl";
import { fetchBanners, type PubBanner } from "../publicApi";
import { KindChip } from "./kinds";
import { useTx } from "@/i18n/tx";

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Cta({ b }: { b: PubBanner }) {
  if (!b.cta_label || !b.cta_href) return null;
  const cls =
    "mt-3 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-ink shadow-[0_3px_0_#B88A00] hover:bg-primary-dark";
  // SECURITY: đường dẫn đã kiểm ở máy chủ (nội bộ "/…" hoặc tên miền cho phép); link ngoài mở tab mới, không gửi trang nguồn
  return b.cta_href.startsWith("/") ? (
    <Link to={b.cta_href} className={cls}>
      {b.cta_label} <ArrowRight className="size-5" aria-hidden />
    </Link>
  ) : (
    <a href={b.cta_href} target="_blank" rel="noopener noreferrer" className={cls}>
      {b.cta_label} <ArrowRight className="size-5" aria-hidden />
    </a>
  );
}

function Slide({ b, first }: { b: PubBanner; first: boolean }) {
  const d = b.desktop!;
  const m = b.mobile;
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink text-white">
      <picture>
        {m?.keys.md && <source media="(max-width: 639px)" srcSet={srcSet(m.keys)} sizes="100vw" />}
        <img
          src={publicUrl(d.keys.lg ?? d.keys.md ?? d.keys.sm!)}
          srcSet={srcSet(d.keys)}
          sizes="(min-width: 1152px) 1152px, 100vw"
          alt={d.alt ?? ""}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : undefined}
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 grid gap-1 p-5 pb-10 md:p-8 md:pb-12">
        <KindChip kind="banner" />
        <p className="max-w-2xl text-2xl font-extrabold leading-tight md:text-4xl">{b.title}</p>
        {b.subtitle && <p className="max-w-2xl text-white/90 md:text-lg">{b.subtitle}</p>}
        <Cta b={b} />
      </div>
    </div>
  );
}

export function BannerCarousel({ banners, className = "" }: { banners: PubBanner[]; className?: string }) {
  const tx = useTx("hoatDong");
  const list = banners.filter((b) => b.desktop);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const n = list.length;

  const go = useCallback(
    (to: number) => {
      const t = track.current;
      const next = ((to % n) + n) % n;
      setI(next);
      t?.scrollTo({ left: next * t.clientWidth, behavior: reduced() ? "auto" : "smooth" });
    },
    [n],
  );

  useEffect(() => {
    if (n < 2 || paused || userPaused || reduced()) return;
    const id = window.setInterval(() => go(i + 1), 6000);
    return () => window.clearInterval(id);
  }, [n, i, paused, userPaused, go]);

  if (!n) return null;
  return (
    <section
      aria-roledescription="carousel"
      aria-label={tx("Thông báo nổi bật")}
      className={`relative overflow-hidden rounded-3xl ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div
        ref={track}
        className="flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto overscroll-x-contain sm:aspect-[16/7] [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
        onScroll={(e) => {
          const t = e.currentTarget;
          const at = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
          if (at !== i) setI(at);
        }}
      >
        {list.map((b, k) => (
          <div
            key={b.id}
            className="h-full w-full shrink-0 snap-center"
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} / ${n}`}
            aria-hidden={k !== i}
          >
            <Slide b={b} first={k === 0} />
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button
            type="button"
            aria-label={tx("Thông báo trước")}
            onClick={() => go(i - 1)}
            className="absolute left-2 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow hover:bg-white sm:grid"
          >
            <ChevronLeft className="size-6" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={tx("Thông báo sau")}
            onClick={() => go(i + 1)}
            className="absolute right-2 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow hover:bg-white sm:grid"
          >
            <ChevronRight className="size-6" aria-hidden />
          </button>
          <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1">
            {list.map((b, k) => (
              <button
                key={b.id}
                type="button"
                aria-label={tx("Xem thông báo {n}", { n: k + 1 })}
                aria-current={k === i}
                onClick={() => go(k)}
                className="grid size-8 place-items-center"
              >
                <span className={`block h-2 rounded-full transition-all ${k === i ? "w-6 bg-primary" : "w-2 bg-white/70"}`} />
              </button>
            ))}
            {!reduced() && (
              <button
                type="button"
                aria-label={userPaused ? tx("Tiếp tục tự chuyển") : tx("Dừng tự chuyển")}
                onClick={() => setUserPaused(!userPaused)}
                className="grid size-8 place-items-center text-white"
              >
                {userPaused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

/** Banner tự tải theo vị trí. Chưa có banner (hoặc lỗi mạng): hiện `fallback` nếu có, không thì không hiện gì. */
export function BannerSlot({
  placement,
  className,
  wrap,
  fallback,
}: {
  placement: "home" | "activity";
  className?: string;
  wrap?: (node: ReactNode) => ReactNode;
  fallback?: ReactNode;
}) {
  const [list, setList] = useState<PubBanner[]>([]);
  useEffect(() => {
    let live = true;
    fetchBanners(placement)
      .then((b) => live && setList(b))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [placement]);
  const node = list.some((b) => b.desktop) ? <BannerCarousel banners={list} className={className} /> : fallback;
  if (!node) return null;
  return wrap ? wrap(node) : node;
}
