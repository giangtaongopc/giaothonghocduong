// Thẻ trong lưới Hoạt động – mỗi loại một kiểu nhìn là phân biệt được (đặc tả mục 1):
//   Album: lưới 4 ảnh nhỏ + số ảnh · Bài viết: ảnh bìa ngang + tóm tắt + thời gian đọc · Video: ảnh bìa + nút phát + thời lượng
//   Học sinh gửi: viền nét đứt xanh lá + biệt danh + khu vực / trường (nếu em cho phép)
import { Link } from "react-router";
import { Clock, Images, MapPin, Play, School } from "lucide-react";
import { BlurImg } from "./BlurImg";
import { KIND, KindChip } from "./kinds";
import { cardHref, duration, viDate, type FeedCard as Card } from "../publicApi";
import { useTx } from "@/i18n/tx";

const SIZES = "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw";

function AlbumMosaic({ c }: { c: Card }) {
  const t = c.thumbs ?? [];
  if (t.length < 4)
    return c.image ? <BlurImg m={c.image} sizes={SIZES} className="aspect-[16/10] w-full" /> : <span className="block aspect-[16/10] bg-cream" />;
  return (
    <span className="grid aspect-[16/10] grid-cols-2 grid-rows-2 gap-0.5 bg-white">
      {t.slice(0, 4).map((m) => (
        <BlurImg key={m.id} m={m} sizes="(min-width: 1024px) 180px, 50vw" className="size-full" alt="" />
      ))}
    </span>
  );
}

export function FeedCard({ c }: { c: Card }) {
  const tx = useTx("hoatDong");
  const k = KIND[c.kind];
  const body = (
    <>
      <span className="relative block">
        {c.kind === "album" ? (
          <AlbumMosaic c={c} />
        ) : c.image ? (
          <BlurImg m={c.image} sizes={SIZES} className="aspect-[16/9] w-full" imgClassName="object-contain" alt="" />
        ) : (
          <span className={`grid aspect-[16/9] place-items-center ${c.kind === "video" ? "bg-ink" : "bg-cream"}`}>
            <k.icon className={`size-12 ${c.kind === "video" ? "text-white/40" : "text-line"}`} aria-hidden />
          </span>
        )}
        <KindChip kind={c.kind} className="absolute left-3 top-3 shadow" />
        {c.kind === "album" && c.count != null && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-0.5 text-sm font-bold text-white">
            <Images className="size-4" aria-hidden /> {tx("{n} ảnh", { n: c.count })}
          </span>
        )}
        {c.kind === "video" && (
          <>
            <span className="absolute inset-0 grid place-items-center" aria-hidden>
              <span className="grid size-16 place-items-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110 motion-reduce:transition-none">
                <Play className="ml-1 size-8 fill-danger-ink text-danger-ink" />
              </span>
            </span>
            {c.video_seconds ? (
              <span className="absolute bottom-3 right-3 rounded-md bg-ink/85 px-2 py-0.5 text-sm font-bold tabular-nums text-white">
                {duration(c.video_seconds)}
              </span>
            ) : null}
          </>
        )}
      </span>
      <span className="grid gap-1.5 p-4">
        <span className="text-lg font-extrabold leading-snug text-ink group-hover:underline">{c.title}</span>
        {c.summary && <span className="line-clamp-2 text-[15px] text-muted">{c.summary}</span>}
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <time dateTime={c.published_at}>{viDate(c.published_at)}</time>
          {c.kind === "post" && c.reading_min ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-4" aria-hidden /> {tx("{n} phút đọc", { n: c.reading_min })}
            </span>
          ) : null}
          {c.category && <span>{tx(c.category)}</span>}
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
      </span>
    </>
  );
  const cls = `group block overflow-hidden rounded-3xl border bg-white text-left shadow-sm transition-shadow hover:shadow-md ${k.ring}`;
  // bài học sinh gửi: trang riêng có ở GĐ5
  if (c.kind === "submission") return <article className={cls}>{body}</article>;
  return (
    <article>
      <Link to={cardHref(c)} className={cls}>
        {body}
      </Link>
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white" aria-hidden>
      <div className="aspect-[16/9] animate-pulse bg-cream motion-reduce:animate-none" />
      <div className="grid gap-2 p-4">
        <div className="h-5 w-4/5 rounded bg-cream" />
        <div className="h-4 w-3/5 rounded bg-cream" />
      </div>
    </div>
  );
}
