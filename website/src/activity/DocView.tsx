// Vẽ nội dung bài viết từ KHỐI JSON – chỉ các khối / định dạng trong danh sách, không bao giờ chèn HTML thô
// (không chèn chuỗi HTML vào trang). Dùng cho xem trước ở trang quản trị và trang bài viết công khai.
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Images } from "lucide-react";
import { hrefOk, type DocMark, type DocNode } from "./doc";
import { publicUrl, srcSet } from "./mediaUrl";
import type { Keys } from "./adminApi";
import type { PubAlbumRef, PubQuiz } from "./publicApi";
import { QuizBlock } from "./ui/QuizBlock";
import { useTx } from "@/i18n/tx";

export interface DocMedia {
  keys: Keys;
  width: number | null;
  height: number | null;
  alt: string | null;
  source?: string;
  credit_author?: string | null;
  credit_source?: string | null;
  credit_license?: string | null;
}

const align = (n: DocNode): CSSProperties | undefined => {
  const a = n.attrs?.textAlign;
  return a === "center" || a === "right" || a === "justify" ? { textAlign: a } : undefined;
};

function withMark(m: DocMark, child: ReactNode, key: number): ReactNode {
  switch (m.type) {
    case "bold":
      return <strong key={key}>{child}</strong>;
    case "italic":
      return <em key={key}>{child}</em>;
    case "underline":
      return <u key={key}>{child}</u>;
    case "strike":
      return <s key={key}>{child}</s>;
    case "link": {
      const href = m.attrs?.href ?? "";
      // SECURITY: kiểm lại liên kết khi vẽ (dữ liệu cũ / bị sửa tay vẫn không thành javascript:…)
      if (!hrefOk(href)) return child;
      if (href.startsWith("/"))
        return (
          <Link key={key} to={href} className="font-semibold text-info underline underline-offset-2">
            {child}
          </Link>
        );
      return (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-info underline underline-offset-2">
          {child}
        </a>
      );
    }
    default:
      return child;
  }
}

/** Ảnh có srcset 3 cỡ; ảnh minh hoạ lấy từ mạng ghi nguồn ngay dưới ảnh. */
export function MediaImg({
  m,
  sizes = "(min-width: 768px) 720px, 100vw",
  className = "",
  eager,
}: {
  m: DocMedia;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  const src = m.keys.md ?? m.keys.lg ?? m.keys.sm;
  if (!src) return null;
  return (
    <img
      src={publicUrl(src)}
      srcSet={srcSet(m.keys)}
      sizes={sizes}
      width={m.width ?? undefined}
      height={m.height ?? undefined}
      alt={m.alt ?? ""}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}

export function Credit({ m }: { m: DocMedia }) {
  const tx = useTx("hoatDong");
  if (m.source !== "sample" || !m.credit_author) return null;
  return (
    <span className="block text-xs text-muted">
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

/** Dữ liệu thêm cho trang công khai: album nhúng + câu hỏi nhanh (trang quản trị không có → hiện ô giữ chỗ). */
export interface DocExtra {
  slug: string;
  albums: Record<string, PubAlbumRef>;
  quizzes: Record<string, PubQuiz>;
}

function AlbumStrip({ a }: { a: PubAlbumRef }) {
  const tx = useTx("hoatDong");
  const items = a.items.slice(0, 6);
  return (
    <figure className="not-prose my-8">
      <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-2xl">
        {items.map((m) => (
          <Link key={m.id} to={`/hoat-dong/album/${a.slug}`} className="block aspect-square bg-cream">
            <MediaImg m={m} sizes="(min-width: 768px) 240px, 33vw" className="size-full object-cover" />
          </Link>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-bold">{a.title}</span>
        <Link to={`/hoat-dong/album/${a.slug}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-info-soft px-4 font-bold text-info">
          <Images className="size-4" aria-hidden /> {tx("Xem cả album ({n} ảnh)", { n: a.count })}
        </Link>
      </figcaption>
    </figure>
  );
}

function Node({ n, media, k, extra }: { n: DocNode; media: Record<string, DocMedia>; k: number; extra?: DocExtra }): ReactNode {
  const tx = useTx("hoatDong");
  const kids = () => n.content?.map((c, i) => <Node key={i} n={c} media={media} k={i} extra={extra} />);
  switch (n.type) {
    case "text":
      return (n.marks ?? []).reduce<ReactNode>((acc, m, i) => withMark(m, acc, i), n.text ?? "");
    case "paragraph":
      return <p style={align(n)}>{kids()}</p>;
    case "heading": {
      const level = Number(n.attrs?.level);
      if (level === 3) return <h3 style={align(n)}>{kids()}</h3>;
      if (level === 4) return <h4 style={align(n)}>{kids()}</h4>;
      return <h2 style={align(n)}>{kids()}</h2>;
    }
    case "bulletList":
      return <ul>{kids()}</ul>;
    case "orderedList":
      return <ol>{kids()}</ol>;
    case "listItem":
      return <li>{kids()}</li>;
    case "blockquote":
      return <blockquote>{kids()}</blockquote>;
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "activityImage": {
      const m = media[String(n.attrs?.mediaId)];
      if (!m) return null;
      const size = n.attrs?.size === "small" ? "mx-auto max-w-sm" : n.attrs?.size === "full" ? "" : "mx-auto max-w-3xl";
      return (
        <figure className={`not-prose my-6 ${size}`}>
          <MediaImg m={m} className="h-auto w-full rounded-2xl" />
          {(typeof n.attrs?.caption === "string" || m.source === "sample") && (
            <figcaption className="mt-2 text-center text-sm text-muted">
              {typeof n.attrs?.caption === "string" && n.attrs.caption}
              <Credit m={m} />
            </figcaption>
          )}
        </figure>
      );
    }
    case "activityVideo": {
      const id = String(n.attrs?.embedId ?? "");
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
      return (
        <figure className="not-prose my-6">
          <div className="aspect-video overflow-hidden rounded-2xl bg-ink">
            {/* youtube-nocookie: không đặt cookie theo dõi trước khi bấm phát; không tự phát */}
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
              title={typeof n.attrs?.caption === "string" ? n.attrs.caption : "Video"}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              className="size-full"
            />
          </div>
          {typeof n.attrs?.caption === "string" && <figcaption className="mt-2 text-center text-sm text-muted">{n.attrs.caption}</figcaption>}
        </figure>
      );
    }
    case "activityCta": {
      const href = String(n.attrs?.href ?? "");
      if (!/^\/(?!\/)/.test(href)) return null;
      return (
        <p className="not-prose my-6">
          <Link to={href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-extrabold no-underline">
            {String(n.attrs?.label ?? tx("Xem thêm"))} <ArrowRight className="size-5" aria-hidden />
          </Link>
        </p>
      );
    }
    case "activityQuiz": {
      const qid = String(n.attrs?.questionId ?? "");
      if (extra) return extra.quizzes[qid] ? <QuizBlock slug={extra.slug} id={qid} q={extra.quizzes[qid]} /> : null;
      return (
        <p
          className="not-prose my-6 rounded-2xl border-2 border-dashed border-primary bg-primary-soft p-4 text-sm font-bold"
          data-quiz={String(n.attrs?.questionId ?? "")}
        >
          Câu hỏi nhanh (hiện ở trang bài viết công khai)
        </p>
      );
    }
    case "activityAlbum": {
      const aid = String(n.attrs?.albumId ?? "");
      if (extra) return extra.albums[aid] ? <AlbumStrip a={extra.albums[aid]} /> : null;
      return (
        <p className="not-prose my-6 rounded-2xl border-2 border-dashed border-line bg-cream p-4 text-sm font-bold" data-album={String(n.attrs?.albumId ?? "")}>
          Cụm ảnh từ album (hiện ở trang bài viết công khai)
        </p>
      );
    }
    default:
      return <Fragment key={k} />;
  }
}

export function DocView({
  blocks,
  media,
  extra,
  className = "",
}: {
  blocks: DocNode[];
  media: Record<string, DocMedia>;
  extra?: DocExtra;
  className?: string;
}) {
  return (
    <div className={`activity-doc ${className}`}>
      {blocks.map((n, i) => (
        <Node key={i} n={n} media={media} k={i} extra={extra} />
      ))}
    </div>
  );
}
