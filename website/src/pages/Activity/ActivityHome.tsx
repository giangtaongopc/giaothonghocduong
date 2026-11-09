// Trang /hoat-dong: banner xoay vòng → dải "Con số" → bộ lọc (loại, trường, tháng, ô tìm) → lưới thẻ hỗn hợp tải dần khi
// cuộn (con trỏ published_at + id). Bộ lọc ghi lên thanh địa chỉ (?loai=album&thang=2026-11…) để gửi link được.
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { LayoutGrid, Search } from "lucide-react";
import { Button, Container, HazardBar, Notice } from "@/components/ui";
import { BannerSlot } from "@/activity/ui/BannerCarousel";
import { CardSkeleton, FeedCard } from "@/activity/ui/FeedCard";
import { KIND } from "@/activity/ui/kinds";
import { ActivityFooter } from "@/activity/ui/ActivityFooter";
import {
  fetchFeed,
  fetchFilters,
  fetchNumbers,
  takeSsrData,
  type ContentKind,
  type FeedCard as Card,
  type FeedFilter,
  type FeedPage,
  type PubNumbers,
} from "@/activity/publicApi";

const TABS: { id: ContentKind | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "album", label: KIND.album.label },
  { id: "post", label: KIND.post.label },
  { id: "video", label: KIND.video.label },
  { id: "submission", label: KIND.submission.label },
];
const KINDS = new Set(TABS.map((t) => t.id));
const monthLabel = (m: string) => `Tháng ${Number(m.slice(5))}/${m.slice(0, 4)}`;
const nf = new Intl.NumberFormat("vi-VN");

function Numbers() {
  const [n, setN] = useState<PubNumbers | null>(null);
  useEffect(() => {
    fetchNumbers()
      .then(setN)
      .catch(() => undefined);
  }, []);
  const items: [string, number | undefined][] = [
    ["học sinh tham gia", n?.students],
    ["trường", n?.schools],
    ["lượt chơi", n?.plays],
  ];
  return (
    <dl className="grid grid-cols-3 gap-2 rounded-3xl bg-ink p-4 text-center text-white md:p-6" aria-label="Con số">
      {items.map(([label, v]) => (
        <div key={label} className="grid gap-0.5">
          <dt className="order-2 text-sm text-white/80 md:text-base">{label}</dt>
          <dd className="order-1 text-2xl font-extrabold tabular-nums text-primary md:text-4xl">{v == null ? "…" : nf.format(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ActivityHome() {
  const [sp, setSp] = useSearchParams();
  const kindParam = sp.get("loai") ?? "all";
  const kind = (KINDS.has(kindParam as ContentKind) ? kindParam : "all") as FeedFilter["kind"];
  const school = sp.get("truong") ?? "";
  const month = sp.get("thang") ?? "";
  const q = sp.get("q") ?? "";
  const [qInput, setQInput] = useState(q);
  const isDefault = kind === "all" && !school && !month && !q;

  const [items, setItems] = useState<Card[] | null>(() => (isDefault ? (takeSsrData<FeedPage>("feed", "all")?.items ?? null) : null));
  const [next, setNext] = useState<FeedPage["next"]>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [filters, setFilters] = useState<{ schools: { id: string; name: string }[]; months: string[] }>({ schools: [], months: [] });
  const sentinel = useRef<HTMLDivElement>(null);
  const gen = useRef(0);

  useEffect(() => {
    fetchFilters()
      .then(setFilters)
      .catch(() => undefined);
  }, []);

  const base = useCallback(
    (): FeedFilter => ({ kind, school: school || undefined, month: month || undefined, q: q || undefined, limit: 12 }),
    [kind, school, month, q],
  );

  // đổi bộ lọc → tải lại trang đầu
  useEffect(() => {
    const my = ++gen.current;
    const ctl = new AbortController();
    setLoading(true);
    setErr(null);
    fetchFeed(base(), ctl.signal)
      .then((p) => {
        if (my !== gen.current) return;
        setItems(p.items);
        setNext(p.next ?? null);
      })
      .catch((e: Error) => {
        if (my === gen.current && e.name !== "AbortError") setErr(e.message);
      })
      .finally(() => my === gen.current && setLoading(false));
    return () => ctl.abort();
  }, [base]);

  const more = useCallback(() => {
    if (!next || loading) return;
    const my = gen.current;
    setLoading(true);
    fetchFeed({ ...base(), ...next })
      .then((p) => {
        if (my !== gen.current) return;
        setItems((old) => [...(old ?? []), ...p.items.filter((c) => !old?.some((o) => o.id === c.id))]);
        setNext(p.next ?? null);
      })
      .catch((e: Error) => my === gen.current && setErr(e.message))
      .finally(() => my === gen.current && setLoading(false));
  }, [next, loading, base]);

  // cuộn gần cuối lưới → tải thêm
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !next) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && more(), { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, next]);

  // ô tìm: chờ ngừng gõ 350 ms
  useEffect(() => {
    if (qInput === q) return;
    const t = window.setTimeout(() => set("q", qInput.trim()), 350);
    return () => window.clearTimeout(t);
  }, [qInput]); // eslint-disable-line react-hooks/exhaustive-deps

  function set(key: string, value: string) {
    const n = new URLSearchParams(sp);
    if (value && !(key === "loai" && value === "all")) n.set(key, value);
    else n.delete(key);
    setSp(n, { replace: true });
  }

  const field = "min-h-12 rounded-2xl border-2 border-line bg-white px-3 text-base focus:border-ink focus:outline-none";
  return (
    <>
      <header className="bg-cream">
        <HazardBar />
        <Container className="grid gap-5 py-6 md:py-10">
          <div>
            <p className="mb-1 text-sm font-bold uppercase tracking-wide text-muted">Thoát Điểm Mù</p>
            <h1 className="text-3xl md:text-5xl">Hoạt động</h1>
            <p className="mt-2 max-w-2xl text-lg text-muted">Album ảnh, bài viết, video các buổi trải nghiệm và bài học sinh gửi về con đường đến trường.</p>
          </div>
          <BannerSlot placement="activity" />
          <Numbers />
        </Container>
      </header>

      <Container className="mt-6 grid gap-4">
        <div
          role="tablist"
          aria-label="Loại nội dung"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: "none" }}
        >
          {TABS.map((t) => {
            const on = kind === t.id;
            const Icon = t.id === "all" ? LayoutGrid : KIND[t.id].icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => set("loai", t.id)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 font-bold ${on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"}`}
              >
                <Icon className="size-5" aria-hidden /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="relative">
            <span className="sr-only">Tìm trong Hoạt động</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              className={`${field} w-full pl-10`}
              placeholder="Tìm theo tiêu đề…"
              maxLength={80}
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
            />
          </label>
          <label>
            <span className="sr-only">Lọc theo trường</span>
            <select className={`${field} w-full`} value={school} onChange={(e) => set("truong", e.target.value)}>
              <option value="">Mọi trường</option>
              {filters.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Lọc theo tháng</span>
            <select className={`${field} w-full`} value={month} onChange={(e) => set("thang", e.target.value)}>
              <option value="">Mọi tháng</option>
              {filters.months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {err && <Notice tone="warn">{err}</Notice>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy={loading}>
          {items?.map((c) => (
            <FeedCard key={`${c.kind}-${c.id}`} c={c} />
          ))}
          {(items === null || (loading && !items.length)) && Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}
          {loading && !!items?.length && next && Array.from({ length: 3 }, (_, i) => <CardSkeleton key={`m${i}`} />)}
        </div>
        {items && !items.length && !loading && !err && (
          <p className="rounded-3xl bg-cream p-8 text-center text-lg text-muted">
            {isDefault ? "Chưa có hoạt động nào được đăng – quay lại sau nhé!" : "Không có nội dung khớp bộ lọc."}
          </p>
        )}
        <div ref={sentinel} />
        {next && !loading && (
          <Button type="button" variant="secondary" className="justify-self-center" onClick={more}>
            Xem thêm
          </Button>
        )}
      </Container>
      <ActivityFooter />
    </>
  );
}
