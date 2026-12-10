// Trang /hoat-dong dạng BLOG (kiểu WordPress – người dùng yêu cầu 09/11/2026):
//   banner xoay vòng (chưa đặt banner → banner mặc định) → dải "Con số" →
//   cột chính (CHỈ bài viết): bài nổi bật cỡ lớn · danh sách bài (ảnh trái, chữ phải), tải dần khi cuộn
//   cột phải: tìm kiếm + lọc trường / tháng · Danh mục (số bài) · Bài mới nhất · Nhãn
// Bộ lọc ghi lên thanh địa chỉ (?danh-muc=tin-hoat-dong&nhan=diem-mu&thang=2026-11&q=…) để gửi link được.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { ArrowDown, FolderOpen, MapPinned, SquarePen, Trophy, Search, Tag, X } from "lucide-react";
import { Button, Container, LinkButton, Notice } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isAdminRole } from "@/lib/roles";
import { BannerSlot } from "@/activity/ui/BannerCarousel";
import { BlogRow, FeaturedCard, MiniRow, RowSkeleton } from "@/activity/ui/BlogCards";
import { KindChip } from "@/activity/ui/kinds";
import { ActivityFooter } from "@/activity/ui/ActivityFooter";
import {
  fetchFeed,
  fetchFilters,
  fetchNumbers,
  fetchVoteResults,
  takeSsrData,
  type ContentKind,
  type FeedCard as Card,
  type FeedFilter,
  type FeedPage,
  type PubFilters,
  type PubNumbers,
} from "@/activity/publicApi";
import { useTx, type Tx } from "@/i18n/tx";
import { currentLang, DATE_LOCALE } from "@/i18n";

const monthLabel = (m: string, tx: Tx) => tx("Tháng {m}/{y}", { m: Number(m.slice(5, 7)), y: m.slice(0, 4) });
const field = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3 text-base focus:border-ink focus:outline-none";

/** Banner mặc định khi quản trị chưa đặt banner nào cho trang Hoạt động (ảnh minh hoạ có ghi nguồn). */
function DefaultBanner() {
  const tx = useTx("hoatDong");
  return (
    <section className="relative overflow-hidden rounded-3xl bg-ink text-white" aria-label={tx("Giới thiệu trang Hoạt động")}>
      <img
        src="/activity-samples/cong-truong-trung-vuong.jpg"
        alt={tx("Cổng chính một trường trung học cơ sở, cổng sắt màu xanh, mái ngói, hai bên cắm cờ")}
        width={1600}
        height={1067}
        fetchPriority="high"
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/10" />
      <div className="relative grid min-h-72 content-end gap-2 p-6 pb-12 sm:min-h-80 md:max-w-2xl md:p-10 md:pb-12">
        <KindChip kind="banner" className="w-fit" />
        <p className="text-3xl font-extrabold leading-tight md:text-5xl">{tx("Hoạt động an toàn giao thông học đường")}</p>
        <p className="text-white/90 md:text-lg">{tx("Tin các buổi trải nghiệm, câu chuyện học sinh và chia sẻ của thầy cô về an toàn giao thông.")}</p>
        <a
          href="#bai-moi"
          className="mt-2 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-ink shadow-[0_3px_0_#B88A00] hover:bg-primary-dark"
        >
          {tx("Xem bài mới")} <ArrowDown className="size-5" aria-hidden />
        </a>
      </div>
      <p className="absolute inset-x-3 bottom-2 text-right text-xs leading-snug text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.8)]">
        {tx("Ảnh minh hoạ: {x}", { x: "Trần Cương Thiết" })} · {tx("Phạm vi công cộng")} ·{" "}
        <a
          href="https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block py-1 underline underline-offset-2"
        >
          {tx("nguồn")}
        </a>
      </p>
    </section>
  );
}

function Numbers() {
  const tx = useTx("hoatDong");
  const [n, setN] = useState<PubNumbers | null>(null);
  useEffect(() => {
    fetchNumbers()
      .then(setN)
      .catch(() => undefined);
  }, []);
  const items: [string, number | undefined][] = [
    [tx("học sinh tham gia"), n?.students],
    [tx("trường"), n?.schools],
    [tx("lượt chơi"), n?.plays],
  ];
  return (
    <dl className="grid grid-cols-3 gap-2 rounded-3xl bg-ink px-4 py-3 text-center text-white md:py-4" aria-label={tx("Con số")}>
      {items.map(([label, v]) => (
        <div key={label} className="grid">
          <dt className="order-2 text-sm text-white/80">{label}</dt>
          <dd className="order-1 text-2xl font-extrabold tabular-nums text-primary md:text-3xl">
            {v == null ? "…" : new Intl.NumberFormat(DATE_LOCALE[currentLang()]).format(v)}
          </dd>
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
  const tx = useTx("hoatDong");
  const { profile } = useAuth();
  const [sp, setSp] = useSearchParams();
  // Trang Hoạt động chỉ hiện BÀI VIẾT (người dùng yêu cầu 09/11/2026); album / video chèn vào trong bài
  const kind: FeedFilter["kind"] = "post";
  const school = sp.get("truong") ?? "";
  const month = sp.get("thang") ?? "";
  const category = sp.get("danh-muc") ?? "";
  const tag = sp.get("nhan") ?? "";
  const q = sp.get("q") ?? "";
  const [qInput, setQInput] = useState(q);
  const isDefault = !school && !month && !q && !category && !tag;

  const [items, setItems] = useState<Card[] | null>(() => (isDefault ? (takeSsrData<FeedPage>("feed", "all")?.items ?? null) : null));
  const [next, setNext] = useState<FeedPage["next"]>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [filters, setFilters] = useState<PubFilters>({ schools: [], months: [] });
  const latest = useLatest("post", 5);
  const [best, setBest] = useState<Awaited<ReturnType<typeof fetchVoteResults>>>(null);
  useEffect(() => {
    void fetchVoteResults().then(setBest);
  }, []);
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
            <h1 className="text-3xl md:text-4xl">{tx("Hoạt động")}</h1>
            {isAdminRole(profile?.role) && (
              <LinkButton to="/admin/hoat-dong/bai-viet/moi" variant="secondary">
                <SquarePen className="size-5" aria-hidden /> {tx("Viết bài")}
              </LinkButton>
            )}
          </div>
          {(category || tag || q || school || month) && (
            <p className="flex flex-wrap items-center gap-2 text-[15px]">
              <span className="text-muted">{tx("Đang lọc:")}</span>
              {(
                [
                  ["danh-muc", category && tx("Danh mục: {ten}", { ten: tx(catName) })],
                  ["nhan", tag && `#${tx(tagName)}`],
                  ["q", q && `“${q}”`],
                  ["truong", school && (filters.schools.find((s) => s.id === school)?.name ?? tx("Trường"))],
                  ["thang", month && monthLabel(month, tx)],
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
                    {label} <X className="size-4" aria-label={tx("Bỏ lọc")} />
                  </button>
                ))}
            </p>
          )}

          {err && <Notice tone="warn">{tx(err)}</Notice>}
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
              <p className="text-lg font-bold">{isDefault ? tx("Chưa có bài nào được đăng.") : tx("Không có bài khớp bộ lọc.")}</p>
              {isDefault && isAdminRole(profile?.role) ? (
                <LinkButton to="/admin/hoat-dong/bai-viet/moi">
                  <SquarePen className="size-5" aria-hidden /> {tx("Viết bài đầu tiên")}
                </LinkButton>
              ) : (
                <p className="text-muted">{isDefault ? tx("Quay lại sau nhé!") : tx("Thử bỏ bớt bộ lọc.")}</p>
              )}
            </div>
          )}
          <div ref={sentinel} />
          {next && !loading && (
            <Button type="button" variant="secondary" className="justify-self-center" onClick={more}>
              {tx("Xem thêm bài")}
            </Button>
          )}
        </div>

        {/* CỘT PHẢI */}
        <aside className="grid content-start gap-5" aria-label={tx("Danh mục và bài mới")}>
          <Widget title={tx("Tìm kiếm")} icon={<Search className="size-5" aria-hidden />}>
            <div className="grid gap-2">
              <label>
                <span className="sr-only">{tx("Tìm trong Hoạt động")}</span>
                <input
                  type="search"
                  className={field}
                  placeholder={tx("Tìm theo tiêu đề…")}
                  maxLength={80}
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                />
              </label>
              <label>
                <span className="sr-only">{tx("Lọc theo trường")}</span>
                <select className={field} value={school} onChange={(e) => set("truong", e.target.value)}>
                  <option value="">{tx("Mọi trường")}</option>
                  {filters.schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="sr-only">{tx("Lọc theo tháng")}</span>
                <select className={field} value={month} onChange={(e) => set("thang", e.target.value)}>
                  <option value="">{tx("Mọi tháng")}</option>
                  {filters.months.map((m) => (
                    <option key={m} value={m}>
                      {monthLabel(m, tx)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Widget>

          <Widget title={tx("Danh mục")} icon={<FolderOpen className="size-5" aria-hidden />}>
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
                      <span>{tx(c.name)}</span>
                      <span className="rounded-full bg-cream px-2 text-sm font-bold text-muted">{c.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{tx("Chưa có bài trong danh mục nào.")}</p>
            )}
          </Widget>

          {/* GĐ5: bài học sinh gửi ở trang riêng */}
          <section className="grid gap-2 rounded-3xl border-2 border-dashed border-safe bg-safe-soft p-4">
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <MapPinned className="size-5" aria-hidden /> {tx("Điểm nguy hiểm quanh trường")}
            </p>
            <p className="text-[15px]">{tx("Học sinh chụp và kể lại chỗ nguy hiểm trên đường đến trường để các bạn cùng tránh.")}</p>
            <div className="flex flex-wrap gap-2">
              <LinkButton to="/diem-nguy-hiem" variant="safe">
                {tx("Xem bài học sinh gửi")}
              </LinkButton>
              <LinkButton to="/diem-nguy-hiem/gui-bai" variant="secondary">
                {tx("Gửi bài")}
              </LinkButton>
            </div>
          </section>

          {!!best?.top.length && (
            <Widget
              title={tx("Bài hay nhất tháng {m}/{y}", { m: Number(best.month.slice(5, 7)), y: best.month.slice(0, 4) })}
              icon={<Trophy className="size-5" aria-hidden />}
            >
              <div className="grid gap-1">
                {best.top.map((t) => (
                  <div key={t.card.id} className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-1">
                    <span className="grid size-7 place-items-center rounded-full bg-primary text-sm font-extrabold">{t.rank}</span>
                    <MiniRow c={t.card} />
                  </div>
                ))}
              </div>
            </Widget>
          )}

          <Widget title={tx("Bài mới nhất")} icon={<SquarePen className="size-5" aria-hidden />}>
            {latest === null ? (
              <p className="text-sm text-muted">{tx("Đang tải…")}</p>
            ) : latest.length ? (
              <div className="grid gap-1">
                {latest.map((c) => (
                  <MiniRow key={c.id} c={c} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">{tx("Chưa có bài viết.")}</p>
            )}
          </Widget>

          {!!filters.tags?.length && (
            <Widget title={tx("Nhãn")} icon={<Tag className="size-5" aria-hidden />}>
              <p className="flex flex-wrap gap-2">
                {filters.tags.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => set("nhan", tag === t.slug ? "" : t.slug)}
                    aria-pressed={tag === t.slug}
                    className={`min-h-9 rounded-full border-2 px-3 text-sm font-bold ${tag === t.slug ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
                  >
                    #{tx(t.label)} <span className="opacity-60">{t.count}</span>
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
