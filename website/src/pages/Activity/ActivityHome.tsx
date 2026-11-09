// Trang /hoat-dong dạng BLOG (kiểu WordPress – người dùng yêu cầu 09/11/2026):
//   banner xoay vòng (chưa đặt banner → banner mặc định) → dải "Con số" →
//   cột chính: thẻ loại nội dung · bài nổi bật cỡ lớn · danh sách bài (ảnh trái, chữ phải), tải dần khi cuộn
//   cột phải: tìm kiếm + lọc trường / tháng · Danh mục (số bài) · Bài mới nhất · Album mới · Nhãn
// Bộ lọc ghi lên thanh địa chỉ (?loai=post&danh-muc=tin-hoat-dong&nhan=diem-mu&thang=2026-11&q=…) để gửi link được.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowDown, FolderOpen, Images, LayoutGrid, SquarePen, Search, Tag, X } from "lucide-react";
import { Button, Container, LinkButton, Notice } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isAdminRole } from "@/lib/roles";
import { BannerSlot } from "@/activity/ui/BannerCarousel";
import { BlogRow, FeaturedCard, MiniRow, RowSkeleton } from "@/activity/ui/BlogCards";
import { BlurImg } from "@/activity/ui/BlurImg";
import { KIND, KindChip } from "@/activity/ui/kinds";
import { ActivityFooter } from "@/activity/ui/ActivityFooter";
import {
  cardHref,
  fetchFeed,
  fetchFilters,
  fetchNumbers,
  takeSsrData,
  type ContentKind,
  type FeedCard as Card,
  type FeedFilter,
  type FeedPage,
  type PubFilters,
  type PubNumbers,
} from "@/activity/publicApi";

const TABS: { id: ContentKind | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "post", label: KIND.post.label },
  { id: "album", label: KIND.album.label },
  { id: "video", label: KIND.video.label },
  { id: "submission", label: KIND.submission.label },
];
const KINDS = new Set(TABS.map((t) => t.id));
const monthLabel = (m: string) => `Tháng ${Number(m.slice(5))}/${m.slice(0, 4)}`;
const nf = new Intl.NumberFormat("vi-VN");
const field = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3 text-base focus:border-ink focus:outline-none";

/** Banner mặc định khi quản trị chưa đặt banner nào cho trang Hoạt động (ảnh minh hoạ có ghi nguồn). */
function DefaultBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-ink text-white" aria-label="Giới thiệu trang Hoạt động">
      <img
        src="/activity-samples/cong-truong-trung-vuong.jpg"
        alt="Cổng chính một trường trung học cơ sở, cổng sắt màu xanh, mái ngói, hai bên cắm cờ"
        width={1600}
        height={1067}
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/10" />
      <div className="relative grid min-h-72 content-end gap-2 p-6 sm:min-h-80 md:max-w-2xl md:p-10">
        <KindChip kind="banner" className="w-fit" />
        <p className="text-3xl font-extrabold leading-tight md:text-5xl">Hoạt động an toàn giao thông học đường</p>
        <p className="text-white/90 md:text-lg">Tin các buổi trải nghiệm, album ảnh, video thi đấu và bài học sinh gửi về con đường đến trường.</p>
        <a
          href="#bai-moi"
          className="mt-2 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-ink shadow-[0_3px_0_#B88A00] hover:bg-primary-dark"
        >
          Xem bài mới <ArrowDown className="size-5" aria-hidden />
        </a>
      </div>
      <p className="absolute bottom-1 right-3 text-[11px] text-white/70">
        Ảnh minh hoạ: Trần Cương Thiết · Phạm vi công cộng ·{" "}
        <a href="https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg" target="_blank" rel="noopener noreferrer" className="underline">
          nguồn
        </a>
      </p>
    </section>
  );
}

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
    <dl className="grid grid-cols-3 gap-2 rounded-3xl bg-ink px-4 py-3 text-center text-white md:py-4" aria-label="Con số">
      {items.map(([label, v]) => (
        <div key={label} className="grid">
          <dt className="order-2 text-sm text-white/80">{label}</dt>
          <dd className="order-1 text-2xl font-extrabold tabular-nums text-primary md:text-3xl">{v == null ? "…" : nf.format(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Widget({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-4">
      <h2 className="mb-3 flex items-center gap-2 border-b-4 border-primary pb-2 text-lg">
        {icon} {title}
      </h2>
      {children}
    </section>
  );
}

/** Danh sách nhỏ cho cột phải (bài mới nhất / album mới) – tải riêng, không theo bộ lọc. */
function useLatest(kind: ContentKind, limit: number) {
  const [list, setList] = useState<Card[] | null>(null);
  useEffect(() => {
    fetchFeed({ kind, limit })
      .then((p) => setList(p.items))
      .catch(() => setList([]));
  }, [kind, limit]);
  return list;
}

export default function ActivityHome() {
  const { profile } = useAuth();
  const [sp, setSp] = useSearchParams();
  const kindParam = sp.get("loai") ?? "all";
  const kind = (KINDS.has(kindParam as ContentKind) ? kindParam : "all") as FeedFilter["kind"];
  const school = sp.get("truong") ?? "";
  const month = sp.get("thang") ?? "";
  const category = sp.get("danh-muc") ?? "";
  const tag = sp.get("nhan") ?? "";
  const q = sp.get("q") ?? "";
  const [qInput, setQInput] = useState(q);
  const isDefault = kind === "all" && !school && !month && !q && !category && !tag;

  const [items, setItems] = useState<Card[] | null>(() => (isDefault ? (takeSsrData<FeedPage>("feed", "all")?.items ?? null) : null));
  const [next, setNext] = useState<FeedPage["next"]>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [filters, setFilters] = useState<PubFilters>({ schools: [], months: [] });
  const latest = useLatest("post", 5);
  const albums = useLatest("album", 6);
  const sentinel = useRef<HTMLDivElement>(null);
  const gen = useRef(0);

  useEffect(() => {
    fetchFilters()
      .then(setFilters)
      .catch(() => undefined);
  }, []);

  const base = useCallback(
    (): FeedFilter => ({
      kind,
      school: school || undefined,
      month: month || undefined,
      q: q || undefined,
      category: category || undefined,
      tag: tag || undefined,
      limit: 10,
    }),
    [kind, school, month, q, category, tag],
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

  // cuộn gần cuối danh sách → tải thêm
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !next) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && more(), { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [more, next]);

  function set(key: string, value: string) {
    const n = new URLSearchParams(sp);
    if (value && !(key === "loai" && value === "all")) n.set(key, value);
    else n.delete(key);
    setSp(n, { replace: true, preventScrollReset: true });
  }

  // ô tìm: chờ ngừng gõ 350 ms
  useEffect(() => {
    if (qInput === q) return;
    const t = window.setTimeout(() => set("q", qInput.trim()), 350);
    return () => window.clearTimeout(t);
  }, [qInput]); // eslint-disable-line react-hooks/exhaustive-deps

  const catName = filters.categories?.find((c) => c.slug === category)?.name ?? category;
  const tagName = filters.tags?.find((t) => t.slug === tag)?.label ?? tag;
  const [first, ...rest] = items ?? [];

  return (
    <>
      <Container className="grid gap-4 pt-5 md:pt-8">
        <BannerSlot placement="activity" fallback={<DefaultBanner />} />
        <Numbers />
      </Container>

      <Container className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* CỘT CHÍNH */}
        <div className="grid content-start gap-5" id="bai-moi">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h1 className="text-3xl md:text-4xl">Hoạt động</h1>
            {isAdminRole(profile?.role) && (
              <LinkButton to="/admin/hoat-dong/bai-viet/moi" variant="secondary">
                <SquarePen className="size-5" aria-hidden /> Viết bài
              </LinkButton>
            )}
          </div>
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
          {(category || tag || q || school || month) && (
            <p className="flex flex-wrap items-center gap-2 text-[15px]">
              <span className="text-muted">Đang lọc:</span>
              {(
                [
                  ["danh-muc", category && `Danh mục: ${catName}`],
                  ["nhan", tag && `#${tagName}`],
                  ["q", q && `“${q}”`],
                  ["truong", school && (filters.schools.find((s) => s.id === school)?.name ?? "Trường")],
                  ["thang", month && monthLabel(month)],
                ] as const
              )
                .filter(([, label]) => label)
                .map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => (key === "q" ? (setQInput(""), set("q", "")) : set(key, ""))}
                    className="inline-flex min-h-9 items-center gap-1 rounded-full bg-primary-soft px-3 font-bold"
                  >
                    {label} <X className="size-4" aria-label="Bỏ lọc" />
                  </button>
                ))}
            </p>
          )}

          {err && <Notice tone="warn">{err}</Notice>}
          <div className="grid gap-5" aria-busy={loading}>
            {first && <FeaturedCard c={first} />}
            {rest.map((c) => (
              <BlogRow key={`${c.kind}-${c.id}`} c={c} />
            ))}
            {(items === null || (loading && !items.length)) && (
              <>
                <RowSkeleton big />
                <RowSkeleton />
                <RowSkeleton />
              </>
            )}
            {loading && !!items?.length && next && <RowSkeleton />}
          </div>
          {items && !items.length && !loading && !err && (
            <div className="grid justify-items-center gap-3 rounded-3xl border-2 border-dashed border-line bg-cream p-10 text-center">
              <FolderOpen className="size-12 text-muted" aria-hidden />
              <p className="text-lg font-bold">{isDefault ? "Chưa có bài nào được đăng." : "Không có bài khớp bộ lọc."}</p>
              {isDefault && isAdminRole(profile?.role) ? (
                <LinkButton to="/admin/hoat-dong/bai-viet/moi">
                  <SquarePen className="size-5" aria-hidden /> Viết bài đầu tiên
                </LinkButton>
              ) : (
                <p className="text-muted">{isDefault ? "Quay lại sau nhé!" : "Thử bỏ bớt bộ lọc."}</p>
              )}
            </div>
          )}
          <div ref={sentinel} />
          {next && !loading && (
            <Button type="button" variant="secondary" className="justify-self-center" onClick={more}>
              Xem thêm bài
            </Button>
          )}
        </div>

        {/* CỘT PHẢI */}
        <aside className="grid content-start gap-5" aria-label="Danh mục và bài mới">
          <Widget title="Tìm kiếm" icon={<Search className="size-5" aria-hidden />}>
            <div className="grid gap-2">
              <label>
                <span className="sr-only">Tìm trong Hoạt động</span>
                <input
                  type="search"
                  className={field}
                  placeholder="Tìm theo tiêu đề…"
                  maxLength={80}
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                />
              </label>
              <label>
                <span className="sr-only">Lọc theo trường</span>
                <select className={field} value={school} onChange={(e) => set("truong", e.target.value)}>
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
                <select className={field} value={month} onChange={(e) => set("thang", e.target.value)}>
                  <option value="">Mọi tháng</option>
                  {filters.months.map((m) => (
                    <option key={m} value={m}>
                      {monthLabel(m)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Widget>

          <Widget title="Danh mục" icon={<FolderOpen className="size-5" aria-hidden />}>
            {filters.categories?.length ? (
              <ul className="grid">
                {filters.categories.map((c) => (
                  <li key={c.slug}>
                    <button
                      type="button"
                      onClick={() => set("danh-muc", category === c.slug ? "" : c.slug)}
                      aria-pressed={category === c.slug}
                      className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2 text-left font-semibold hover:bg-cream ${category === c.slug ? "bg-primary-soft" : ""}`}
                    >
                      <span>{c.name}</span>
                      <span className="rounded-full bg-cream px-2 text-sm font-bold text-muted">{c.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Chưa có bài trong danh mục nào.</p>
            )}
          </Widget>

          <Widget title="Bài mới nhất" icon={<SquarePen className="size-5" aria-hidden />}>
            {latest === null ? (
              <p className="text-sm text-muted">Đang tải…</p>
            ) : latest.length ? (
              <div className="grid gap-1">
                {latest.map((c) => (
                  <MiniRow key={c.id} c={c} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Chưa có bài viết.</p>
            )}
          </Widget>

          <Widget title="Album mới" icon={<Images className="size-5" aria-hidden />}>
            {albums?.length ? (
              <ul className="grid grid-cols-3 gap-1.5">
                {albums.map((a) => (
                  <li key={a.id}>
                    <Link to={cardHref(a)} className="block overflow-hidden rounded-xl" title={a.title}>
                      {a.image ? (
                        <BlurImg m={a.image} sizes="100px" className="aspect-square w-full" alt={a.title} />
                      ) : (
                        <span className="block aspect-square bg-cream" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{albums === null ? "Đang tải…" : "Chưa có album."}</p>
            )}
          </Widget>

          {!!filters.tags?.length && (
            <Widget title="Nhãn" icon={<Tag className="size-5" aria-hidden />}>
              <p className="flex flex-wrap gap-2">
                {filters.tags.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => set("nhan", tag === t.slug ? "" : t.slug)}
                    aria-pressed={tag === t.slug}
                    className={`min-h-9 rounded-full border-2 px-3 text-sm font-bold ${tag === t.slug ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
                  >
                    #{t.label} <span className="opacity-60">{t.count}</span>
                  </button>
                ))}
              </p>
            </Widget>
          )}
        </aside>
      </Container>
      <ActivityFooter />
    </>
  );
}
