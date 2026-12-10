// Trang album /hoat-dong/album/:slug: tiêu đề, ngày, trường (nếu được phép), mô tả → lưới ảnh → bấm ảnh mở trình xem toàn
// màn hình (vuốt, phóng to, phím mũi tên). ?anh=3 mở thẳng ảnh thứ 3 (gửi link một ảnh). Biểu cảm có ở GĐ4.
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft, CalendarDays, Images, School } from "lucide-react";
import { Container, HazardBar, Notice, Spinner } from "@/components/ui";
import { setDocumentMeta } from "@/seo/meta";
import { BlurImg } from "@/activity/ui/BlurImg";
import { FeedCard } from "@/activity/ui/FeedCard";
import { KindChip } from "@/activity/ui/kinds";
import { Lightbox } from "@/activity/ui/Lightbox";
import { ShareBar } from "@/activity/ui/ShareBar";
import { ActivityFooter } from "@/activity/ui/ActivityFooter";
import { fetchAlbum, takeSsrData, viDate, type PubAlbum } from "@/activity/publicApi";
import { albumMeta } from "@/activity/meta";
import { useTx } from "@/i18n/tx";

export default function AlbumPage() {
  const tx = useTx("hoatDong");
  const { slug = "" } = useParams();
  const [sp, setSp] = useSearchParams();
  const [al, setAl] = useState<PubAlbum | null | undefined>(() => takeSsrData<PubAlbum>("album", slug));
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setErr(null);
    fetchAlbum(slug)
      .then((a) => live && setAl(a))
      .catch((e: Error) => live && setErr(e.message));
    return () => {
      live = false;
    };
  }, [slug]);

  useEffect(() => {
    if (al) setDocumentMeta(albumMeta(al));
  }, [al]);

  const open = Number(sp.get("anh")) - 1;
  const setOpen = (i: number | null) => {
    const n = new URLSearchParams(sp);
    if (i === null) n.delete("anh");
    else n.set("anh", String(i + 1));
    setSp(n, { replace: true, preventScrollReset: true });
  };

  if (al === undefined && !err) return <Spinner />;
  if (!al)
    return (
      <Container className="py-12">
        <Notice tone="warn" title={err ? tx("Chưa tải được album") : tx("Không tìm thấy album")}>
          {err ? tx(err) : tx("Album có thể đã được gỡ hoặc đường dẫn chưa đúng.")}{" "}
          <Link to="/hoat-dong" className="font-bold underline">
            {tx("Về trang Hoạt động")}
          </Link>
        </Notice>
      </Container>
    );

  return (
    <>
      <header className="bg-cream">
        <HazardBar />
        <Container className="grid gap-3 py-6 md:py-10">
          <Link to="/hoat-dong?loai=album" className="inline-flex min-h-11 w-fit items-center gap-1 font-bold text-muted hover:text-ink">
            <ArrowLeft className="size-5" aria-hidden /> {tx("Hoạt động")}
          </Link>
          <KindChip kind="album" className="w-fit" />
          <h1 className="text-3xl md:text-5xl">{al.title}</h1>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-5" aria-hidden /> {viDate(al.event_date ?? al.published_at)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Images className="size-5" aria-hidden /> {tx("{n} ảnh", { n: al.items.length })}
            </span>
            {al.school && (
              <span className="inline-flex items-center gap-1">
                <School className="size-5" aria-hidden /> {al.school}
              </span>
            )}
          </p>
          {al.summary && <p className="max-w-3xl whitespace-pre-line text-lg">{al.summary}</p>}
          {al.tags.length > 0 && (
            <p className="flex flex-wrap gap-2">
              {al.tags.map((t) => (
                <span key={t.slug} className="rounded-full bg-white px-3 py-1 text-sm font-bold">
                  #{tx(t.label)}
                </span>
              ))}
            </p>
          )}
        </Container>
      </header>

      <Container className="mt-6">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {al.items.map((m, i) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="block w-full overflow-hidden rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-info"
                aria-label={tx("Xem lớn ảnh {n}: {mota}", { n: i + 1, mota: m.alt ?? "" })}
              >
                <BlurImg
                  m={m}
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
                  className="aspect-square w-full"
                  eager={i < 4}
                  imgClassName="object-cover transition-transform hover:scale-105 motion-reduce:transition-none"
                />
              </button>
              {(m.item_caption ?? m.caption) && <p className="mt-1 line-clamp-2 text-sm text-muted">{m.item_caption ?? m.caption}</p>}
            </li>
          ))}
        </ul>
        {!al.items.length && <p className="rounded-3xl bg-cream p-8 text-center text-muted">{tx("Album chưa có ảnh công khai.")}</p>}
        <div className="mt-8">
          <ShareBar path={`/hoat-dong/album/${al.slug}`} title={al.title} />
        </div>
        {al.related.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-2xl">{tx("Album khác")}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {al.related.map((c) => (
                <FeedCard key={c.id} c={c} />
              ))}
            </div>
          </section>
        )}
      </Container>
      <ActivityFooter />
      {open >= 0 && open < al.items.length && <Lightbox items={al.items} index={open} onClose={() => setOpen(null)} onIndex={(i) => setOpen(i)} />}
    </>
  );
}
