// Thẻ kiểu blog (WordPress) cho trang /hoat-dong: bài nổi bật cỡ lớn + dòng bài (ảnh trái, chữ phải) + thẻ nhỏ ở cột phải.
// Vẫn giữ nhãn loại (Album / Bài viết / Video / Học sinh gửi) để nhìn là phân biệt được.
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Clock, Images, MapPin, Play, School } from "lucide-react";
import { BlurImg } from "./BlurImg";
import { publicUrl } from "../mediaUrl";
import { KIND, KindChip } from "./kinds";
import { cardHref, duration, viDate, type FeedCard } from "../publicApi";
import { useTx } from "@/i18n/tx";

// Thẻ lớn hiện trọn ảnh (object-contain) – phần trống là lớp mờ của chính ảnh đó; thẻ nhỏ vuông vẫn cắt cho gọn.
function Thumb({
  c,
  sizes,
  className,
  eager,
  crop,
  style,
}: {
  c: FeedCard;
  sizes: string;
  className: string;
  eager?: boolean;
  crop?: boolean;
  style?: CSSProperties;
}) {
  const tx = useTx("hoatDong");
  const k = KIND[c.kind];
  return (
    <span className={`relative block overflow-hidden bg-cream ${className}`} style={style}>
      {/* nền = chính ảnh đó phóng to + làm mờ, để phần trống quanh ảnh hiện trọn không bị loang màu */}
      {c.image && !crop && (c.image.keys.sm ?? c.image.keys.md) && (
        <span
          aria-hidden
          className="absolute inset-0 scale-125 bg-cover bg-center blur-2xl"
          style={{ backgroundImage: `url(${publicUrl((c.image.keys.sm ?? c.image.keys.md)!)})` }}
        />
      )}
      {c.image ? (
        <BlurImg
          m={c.image}
          sizes={sizes}
          className={`size-full ${crop ? "" : "bg-transparent! bg-none!"}`}
          alt=""
          eager={eager}
          imgClassName={`${crop ? "object-cover" : "object-contain"} transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none`}
        />
      ) : (
        <span className={`grid size-full place-items-center ${c.kind === "video" ? "bg-ink" : "bg-cream"}`}>
          <k.icon className={`size-12 ${c.kind === "video" ? "text-white/40" : "text-line"}`} aria-hidden />
        </span>
      )}
      {c.kind === "video" && (
        <span className="absolute inset-0 grid place-items-center" aria-hidden>
          <span className="grid size-14 place-items-center rounded-full bg-white/90 shadow-lg">
            <Play className="ml-1 size-7 fill-danger-ink text-danger-ink" />
          </span>
        </span>
      )}
      {c.kind === "video" && c.video_seconds ? (
        <span className="absolute bottom-2 right-2 rounded-md bg-ink/85 px-2 py-0.5 text-sm font-bold tabular-nums text-white">
          {duration(c.video_seconds)}
        </span>
      ) : null}
      {c.kind === "album" && c.count != null && (
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-0.5 text-sm font-bold text-white">
          <Images className="size-4" aria-hidden /> {tx("{n} ảnh", { n: c.count })}
        </span>
      )}
    </span>
  );
}

function Meta({ c }: { c: FeedCard }) {
  const tx = useTx("hoatDong");
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
      <time dateTime={c.published_at}>{viDate(c.published_at)}</time>
      {c.kind === "post" && c.reading_min ? (
        <span className="inline-flex items-center gap-1">
          <Clock className="size-4" aria-hidden /> {tx("{n} phút đọc", { n: c.reading_min })}
        </span>
      ) : null}
      {c.kind === "submission" && c.nickname && <span className="font-bold text-safe-ink">{c.nickname}</span>}
      {c.province && (
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-4" aria-hidden /> {c.province}
        </span>
      )}
      {c.school && (
        <span className="inline-flex items-center gap-1">
          <School className="size-4" aria-hidden /> {c.school}
        </span>
      )}
    </span>
  );
}

function Wrap({ c, className, children }: { c: FeedCard; className: string; children: ReactNode }) {
  // bài học sinh gửi: trang riêng có ở GĐ5
  if (c.kind === "submission") return <article className={className}>{children}</article>;
  return (
    <article>
      <Link to={cardHref(c)} className={className}>
        {children}
      </Link>
    </article>
  );
}

const readMore = (c: FeedCard) => (c.kind === "album" ? "Xem album" : c.kind === "video" ? "Xem video" : "Đọc tiếp");

/** Bài nổi bật (bài mới nhất) kiểu WordPress: ảnh đại diện trọn khung theo tỉ lệ thật ở trên, chữ ở dưới. */
export function FeaturedCard({ c }: { c: FeedCard }) {
  const tx = useTx("hoatDong");
  // ảnh ngang giữ đúng tỉ lệ; ảnh dọc/vuông giới hạn 5:4 cho thẻ khỏi quá cao (phần thừa là nền mờ của ảnh)
  const w = c.image?.width,
    h = c.image?.height;
  const ratio = w && h ? Math.min(Math.max(w / h, 1.25), 2) : 16 / 10;
  return (
    <Wrap c={c} className="group grid overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition-shadow hover:shadow-md">
      <Thumb c={c} sizes="(min-width: 1024px) 760px, 100vw" className="w-full" style={{ aspectRatio: ratio }} eager />
      <span className="grid content-center gap-3 p-5 md:p-7">
        <span className="flex flex-wrap items-center gap-2">
          <KindChip kind={c.kind} />
          {c.category && <span className="rounded-full bg-cream px-3 py-0.5 text-sm font-bold">{tx(c.category)}</span>}
          <span className="rounded-full bg-primary px-3 py-0.5 text-sm font-extrabold">{tx("Mới nhất")}</span>
        </span>
        <span className="text-2xl font-extrabold leading-tight text-ink group-hover:underline md:text-3xl">{c.title}</span>
        {c.summary && <span className="line-clamp-4 text-[17px] text-muted">{c.summary}</span>}
        <Meta c={c} />
        <span className="inline-flex items-center gap-1 font-extrabold text-ink">
          {tx(readMore(c))} <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
        </span>
      </span>
    </Wrap>
  );
}

/** Dòng bài kiểu blog: ảnh trái, chữ phải (điện thoại: ảnh trên). */
export function BlogRow({ c }: { c: FeedCard }) {
  const tx = useTx("hoatDong");
  const ring = c.kind === "submission" ? "border-2 border-dashed border-safe" : "border border-line";
  return (
    <Wrap
      c={c}
      className={`group grid overflow-hidden rounded-3xl bg-white shadow-sm transition-shadow hover:shadow-md sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] ${ring}`}
    >
      <Thumb c={c} sizes="(min-width: 640px) 300px, 100vw" className="aspect-[16/10] w-full sm:aspect-auto sm:h-full sm:min-h-48" />
      <span className="grid content-start gap-2 p-4 md:p-5">
        <span className="flex flex-wrap items-center gap-2">
          <KindChip kind={c.kind} />
          {c.category && <span className="text-sm font-bold text-muted">{tx(c.category)}</span>}
        </span>
        <span className="text-xl font-extrabold leading-snug text-ink group-hover:underline">{c.title}</span>
        {c.summary && <span className="line-clamp-3 text-[15px] text-muted">{c.summary}</span>}
        <Meta c={c} />
        {c.kind !== "submission" && (
          <span className="mt-1 inline-flex items-center gap-1 text-[15px] font-extrabold text-ink">
            {tx(readMore(c))} <ArrowRight className="size-4" aria-hidden />
          </span>
        )}
      </span>
    </Wrap>
  );
}

/** Thẻ nhỏ ở cột phải (Bài mới nhất). */
export function MiniRow({ c }: { c: FeedCard }) {
  return (
    <Wrap c={c} className="group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-3 rounded-2xl p-1.5 hover:bg-cream">
      <Thumb c={c} sizes="88px" className="aspect-square w-full rounded-xl" crop />
      <span className="grid gap-0.5">
        <span className="line-clamp-2 font-bold leading-snug text-ink group-hover:underline">{c.title}</span>
        <span className="text-sm text-muted">{viDate(c.published_at)}</span>
      </span>
    </Wrap>
  );
}

export function RowSkeleton({ big }: { big?: boolean }) {
  return (
    <div className={`grid overflow-hidden rounded-3xl border border-line bg-white ${big ? "" : "sm:grid-cols-[2fr_3fr]"}`} aria-hidden>
      <div className={`animate-pulse bg-cream motion-reduce:animate-none ${big ? "aspect-[4/3]" : "aspect-[16/10] sm:aspect-auto sm:min-h-48"}`} />
      <div className="grid content-start gap-2 p-5">
        <div className="h-5 w-20 rounded-full bg-cream" />
        <div className="h-6 w-4/5 rounded bg-cream" />
        <div className="h-4 w-3/5 rounded bg-cream" />
      </div>
    </div>
  );
}
