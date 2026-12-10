// /diem-nguy-hiem – "Điểm nguy hiểm quanh trường em": bài học sinh gửi đã được thầy cô duyệt (GĐ5). Lọc theo tỉnh, tải dần;
// bấm ảnh xem phóng to; ?bai=<mã> mở thẳng một bài (dùng cho link chia sẻ và yêu cầu gỡ ảnh). Mỗi bài có link "Yêu cầu gỡ".
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { MapPin, PencilLine, School, ShieldAlert } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { Avatar } from "@/lib/avatars";
import { BlurImg } from "@/activity/ui/BlurImg";
import { Lightbox } from "@/activity/ui/Lightbox";
import { ActivityFooter } from "@/activity/ui/ActivityFooter";
import { viDate } from "@/activity/publicApi";
import { fetchSubmissions, type PubSubmission, type SubmissionPage } from "@/activity/submitApi";
import { useTx } from "@/i18n/tx";

function SpotCard({ s, focus }: { s: PubSubmission; focus: boolean }) {
  const tx = useTx("hoatDong");
  const [open, setOpen] = useState<number | null>(null);
  const url = `https://giaothonghocduong.com/diem-nguy-hiem?bai=${s.id}`;
  return (
    <article
      id={`bai-${s.id}`}
      className={`grid gap-3 overflow-hidden rounded-3xl border-2 border-dashed bg-white p-3 md:p-4 ${focus ? "border-primary ring-4 ring-primary/40" : "border-safe"}`}
    >
      <div className={`grid gap-1 overflow-hidden rounded-2xl ${s.media.length > 1 ? "grid-cols-2" : ""}`}>
        {s.media.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setOpen(i)}
            className={s.media.length === 3 && i === 0 ? "row-span-2" : ""}
            aria-label={tx("Xem lớn ảnh {n}", { n: i + 1 })}
          >
            <BlurImg m={m} sizes="(min-width: 768px) 400px, 100vw" className={`w-full ${s.media.length === 1 ? "aspect-[4/3]" : "aspect-square h-full"}`} />
          </button>
        ))}
      </div>
      <h2 className="text-xl leading-snug">{s.title}</h2>
      <p className="whitespace-pre-line text-[15px]">{s.description}</p>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5 font-bold text-safe-ink">
          <Avatar id={s.avatar ?? null} size={24} /> {s.nickname}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-4" aria-hidden /> {[s.ward, s.province].filter(Boolean).join(", ")}
        </span>
        {s.school && (
          <span className="inline-flex items-center gap-1">
            <School className="size-4" aria-hidden /> {s.school}
          </span>
        )}
        <time dateTime={s.published_at}>{viDate(s.published_at)}</time>
      </p>
      <Link to={`/hoat-dong/yeu-cau-go?url=${encodeURIComponent(url)}`} className="inline-flex w-fit items-center gap-1 text-sm font-bold text-muted underline">
        <ShieldAlert className="size-4" aria-hidden /> {tx("Yêu cầu gỡ ảnh này")}
      </Link>
      {open !== null && <Lightbox items={s.media} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </article>
  );
}

export default function DangerSpots() {
  const tx = useTx("hoatDong");
  const [sp, setSp] = useSearchParams();
  const focus = sp.get("bai");
  const province = Number(sp.get("tinh")) || undefined;
  const [page, setPage] = useState<SubmissionPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(
    (more?: SubmissionPage["next"]) => {
      setLoading(true);
      setErr(null);
      fetchSubmissions({ province, limit: 12, ...(more ?? {}) })
        .then((p) => setPage((old) => (more && old ? { ...p, items: [...old.items, ...p.items] } : p)))
        .catch((e: Error) => setErr(e.message))
        .finally(() => setLoading(false));
    },
    [province],
  );
  useEffect(() => load(), [load]);
  // mở thẳng một bài qua ?bai=…: cuộn tới bài đó khi đã tải
  useEffect(() => {
    if (focus && page) document.getElementById(`bai-${focus}`)?.scrollIntoView({ block: "center" });
  }, [focus, page]);

  return (
    <>
      <PageHeader
        eyebrow={tx("Học sinh gửi")}
        title={tx("Điểm nguy hiểm quanh trường")}
        intro={tx(
          "Các bạn học sinh chụp và kể lại những chỗ nguy hiểm trên đường đến trường. Thầy cô duyệt trước khi đăng; khuôn mặt, biển số đã được làm mờ.",
        )}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <LinkButton to="/diem-nguy-hiem/gui-bai">
            <PencilLine className="size-5" aria-hidden /> {tx("Gửi bài của em")}
          </LinkButton>
          {!!page?.provinces.length && (
            <label>
              <span className="sr-only">{tx("Lọc theo tỉnh")}</span>
              <select
                className="min-h-12 rounded-full border-2 border-ink bg-white px-4 font-bold"
                value={province ?? ""}
                onChange={(e) => {
                  const n = new URLSearchParams(sp);
                  if (e.target.value) n.set("tinh", e.target.value);
                  else n.delete("tinh");
                  n.delete("bai");
                  setSp(n, { replace: true });
                }}
              >
                <option value="">{tx("Mọi tỉnh / thành")}</option>
                {page.provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.count})
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </PageHeader>
      <Container className="mt-8 grid gap-4">
        {err && <Notice tone="warn">{tx(err)}</Notice>}
        {page && !page.items.length && !loading && (
          <p className="rounded-3xl bg-cream p-8 text-center text-lg text-muted">{tx("Chưa có bài nào được đăng – bạn hãy là người gửi đầu tiên!")}</p>
        )}
        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {page?.items.map((s) => (
            <SpotCard key={s.id} s={s} focus={s.id === focus} />
          ))}
        </div>
        {page?.next && (
          <Button type="button" variant="secondary" loading={loading} className="justify-self-center" onClick={() => load(page.next)}>
            {tx("Xem thêm")}
          </Button>
        )}
      </Container>
      <ActivityFooter />
    </>
  );
}
