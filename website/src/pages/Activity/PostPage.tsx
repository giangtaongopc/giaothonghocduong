// Trang bài viết /hoat-dong/bai-viet/:slug và video /hoat-dong/video/:slug: ảnh bìa, tiêu đề, tác giả (biệt danh tài khoản),
// ngày, thời gian đọc → thân bài dạng khối (DocView: ảnh, cụm ảnh album, video, câu hỏi nhanh, nút dẫn) → nhãn → chia sẻ →
// bài liên quan. Biểu cảm + bình luận có ở GĐ4.
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ArrowLeft, CalendarDays, Clock, PenLine, PlayCircle, School } from "lucide-react";
import { Container, Notice, Spinner } from "@/components/ui";
import { setDocumentMeta } from "@/seo/meta";
import { DocView, Credit } from "@/activity/DocView";
import { BlurImg } from "@/activity/ui/BlurImg";
import { FeedCard } from "@/activity/ui/FeedCard";
import { KindChip } from "@/activity/ui/kinds";
import { ShareBar } from "@/activity/ui/ShareBar";
import { Comments, ReactionBar, VoteBox } from "@/activity/ui/Interact";
import { ActivityFooter } from "@/activity/ui/ActivityFooter";
import { duration, fetchPost, takeSsrData, viDate, type PubPost } from "@/activity/publicApi";
import { postMeta, postPath } from "@/activity/meta";
import { useLang } from "@/i18n";
import { useTx } from "@/i18n/tx";

export default function PostPage({ video }: { video?: boolean }) {
  const tx = useTx("hoatDong");
  const lang = useLang();
  const { slug = "" } = useParams();
  const [p, setP] = useState<PubPost | null | undefined>(() => takeSsrData<PubPost>("post", slug));
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setErr(null);
    fetchPost(slug)
      .then((x) => live && setP(x))
      .catch((e: Error) => live && setErr(e.message));
    return () => {
      live = false;
    };
  }, [slug]);

  useEffect(() => {
    if (p) setDocumentMeta(postMeta(p));
  }, [p]);

  if (p === undefined && !err) return <Spinner />;
  if (!p)
    return (
      <Container className="py-12">
        <Notice tone="warn" title={err ? tx("Chưa tải được bài") : tx("Không tìm thấy bài")}>
          {err ? tx(err) : tx("Bài có thể đã được gỡ hoặc đường dẫn chưa đúng.")}{" "}
          <Link to="/hoat-dong" className="font-bold underline">
            {tx("Về trang Hoạt động")}
          </Link>
        </Notice>
      </Container>
    );
  // đường dẫn đúng loại (bài Video ở /video/…, bài viết ở /bai-viet/…)
  if ((p.format === "video") !== !!video) return <Navigate to={postPath(p)} replace />;

  // ảnh đầu bài = ảnh đại diện (như WordPress: một ảnh dùng cho thẻ bài và đầu bài); bài cũ chưa có thì lấy ảnh bìa cũ
  const cover = (p.thumb_id && p.media[p.thumb_id]) || (p.cover_id ? p.media[p.cover_id] : undefined);
  // hiện trọn ảnh theo tỉ lệ thật; ảnh dọc giới hạn 4:5 cho khỏi quá dài (phần thừa là lớp mờ của ảnh)
  const coverRatio = cover?.width && cover.height ? Math.max(cover.width / cover.height, 0.8) : 16 / 10;
  const isVideo = p.format === "video";
  return (
    <>
      <article>
        <header className="bg-cream">
          <Container className="grid gap-3 pb-6 pt-4 md:pb-8">
            <Link
              to={`/hoat-dong?loai=${isVideo ? "video" : "post"}`}
              className="inline-flex min-h-11 w-fit items-center gap-1 font-bold text-muted hover:text-ink"
            >
              <ArrowLeft className="size-5" aria-hidden /> {tx("Hoạt động")}
            </Link>
            <p className="flex flex-wrap items-center gap-2">
              <KindChip kind={isVideo ? "video" : "post"} />
              {p.category && <span className="rounded-full bg-white px-3 py-0.5 text-sm font-bold">{tx(p.category.name)}</span>}
            </p>
            <h1 className="max-w-4xl text-3xl leading-tight md:text-5xl">{p.title}</h1>
            {p.summary && <p className="max-w-3xl text-lg text-muted">{p.summary}</p>}
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted">
              {p.author && (
                <span className="inline-flex items-center gap-1">
                  <PenLine className="size-4" aria-hidden /> {p.author}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-4" aria-hidden /> <time dateTime={p.published_at}>{viDate(p.published_at)}</time>
              </span>
              {isVideo && p.video_seconds ? (
                <span className="inline-flex items-center gap-1">
                  <PlayCircle className="size-4" aria-hidden /> {duration(p.video_seconds)}
                </span>
              ) : p.reading_min ? (
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-4" aria-hidden /> {tx("{n} phút đọc", { n: p.reading_min })}
                </span>
              ) : null}
              {p.school && (
                <span className="inline-flex items-center gap-1">
                  <School className="size-4" aria-hidden /> {p.school}
                </span>
              )}
            </p>
            {lang !== "vi" && (
              <p lang={lang} className="mt-2 text-sm text-muted">
                {tx("Nội dung bài do thầy cô, học sinh viết và hiển thị nguyên văn tiếng Việt.")}
              </p>
            )}
          </Container>
        </header>
        <Container className="mt-6">
          <div className="mx-auto max-w-3xl">
            {cover && !isVideo && (
              <figure className="mb-6">
                <div style={{ aspectRatio: coverRatio }} className="w-full overflow-hidden rounded-2xl">
                  <BlurImg m={cover} sizes="(min-width: 800px) 768px, 100vw" className="size-full" imgClassName="object-contain" eager />
                </div>
                <figcaption className="px-1 pt-1 text-right">
                  <Credit m={cover} />
                </figcaption>
              </figure>
            )}
            <DocView blocks={p.blocks} media={p.media} extra={{ slug: p.slug, albums: p.albums, quizzes: p.quizzes }} />
            {p.tags.length > 0 && (
              <p className="mt-8 flex flex-wrap gap-2">
                {p.tags.map((t) => (
                  <span key={t.slug} className="rounded-full bg-cream px-3 py-1 text-sm font-bold">
                    #{tx(t.label)}
                  </span>
                ))}
              </p>
            )}
            {/* GĐ4: biểu cảm · bình chọn tháng · chia sẻ · bình luận */}
            <div className="mt-8 grid gap-6 border-t border-line pt-6">
              <ReactionBar postId={p.id} />
              <VoteBox postId={p.id} />
              <ShareBar path={postPath(p)} title={p.title} />
            </div>
            <div className="mt-10 border-t border-line pt-6">
              <Comments postId={p.id} />
            </div>
          </div>
        </Container>
      </article>
      {p.related.length > 0 && (
        <Container className="mt-10">
          <h2 className="mb-4 text-2xl">{tx("Bài liên quan")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.related.map((c) => (
              <FeedCard key={c.id} c={c} />
            ))}
          </div>
        </Container>
      )}
      <ActivityFooter />
    </>
  );
}
