// /huy-hieu – HUY HIỆU CỦA EM: hạng theo tổng điểm tích lũy (không bao giờ tụt) + điều kiện kiến thức (migration 048).
// Hiện huy hiệu hình khiên (xoay + loé sáng khi mở), tiến độ tới hạng kế, còn thiếu gì, và cả bậc thang các hạng.
// Lên hạng mới so với lần xem trước (nhớ trong trình duyệt) → lời chúc mừng.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { CircleCheck, CircleDashed } from "lucide-react";
import { Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import {
  badgeCatalog,
  badgeMe,
  badgeRules,
  badgeTopicCatalog,
  badgeTopicsMe,
  stepLabel,
  type BadgeMe,
  type BadgeRules,
  type BadgeTier,
  type ReqKey,
  type TopicBadges,
} from "@/lib/badgeApi";
import { BadgeShield } from "@/badges/BadgeShield";
import { TopicCollection } from "@/badges/TopicCollection";
import { useTx } from "@/i18n/tx";
import { num } from "@/i18n";
import { badgeText } from "@/badges/badgeText";

const fmt = (n: number) => num(n, 0);

function ReqList({ tier, have }: { tier: BadgeTier; have: Record<ReqKey, number> | null }) {
  const tx = useTx("huyHieu");
  const bt = badgeText(tx);
  const reqs = Object.entries(tier.req) as [ReqKey, number][];
  if (reqs.length === 0) return <p className="text-sm text-muted">{tx("Chỉ cần đủ điểm.")}</p>;
  return (
    <ul className="grid gap-1 text-sm">
      {reqs.map(([k, n]) => {
        const ok = have ? (have[k] ?? 0) >= n : false;
        return (
          <li key={k} className={`flex items-start gap-1.5 ${ok ? "text-safe-ink" : ""}`}>
            {ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CircleDashed className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />}
            <span>
              {bt.req(k, n)}
              {have && !ok && k !== "sa_score" && (
                <span className="text-muted">
                  {" "}
                  ({fmt(have[k] ?? 0)}/{fmt(n)})
                </span>
              )}
              {have && !ok && k === "sa_score" && <span className="text-muted"> {tx("(cao nhất {n})", { n: have[k] ?? 0 })}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Badges() {
  const { user, loading } = useAuth();
  const [catRaw, setCat] = useState<BadgeTier[] | null>(null);
  const [meRaw, setMe] = useState<BadgeMe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rules, setRules] = useState<BadgeRules | null>(null);
  const [topicsRaw, setTopics] = useState<TopicBadges | null>(null);
  const tx = useTx("huyHieu");
  const bt = useMemo(() => badgeText(tx), [tx]);
  const cat = useMemo(() => catRaw?.map(bt.tier) ?? null, [catRaw, bt]);
  const me = useMemo(() => bt.me(meRaw), [meRaw, bt]);
  const topics = useMemo(() => bt.topics(topicsRaw), [topicsRaw, bt]);
  // huy hiệu chủ đề: đã đăng nhập → của em; chưa → danh mục (tất cả chưa mở)
  useEffect(() => {
    if (loading) return;
    void (user ? badgeTopicsMe() : badgeTopicCatalog()).then(setTopics);
  }, [user, loading]);

  useEffect(() => {
    badgeCatalog()
      .then(setCat)
      .catch((e) => setError(e.message));
    void badgeRules().then(setRules);
  }, []);
  useEffect(() => {
    document.title = `${tx("Huy hiệu")} – Giao Thông Học Đường`;
  }, [tx]);
  useEffect(() => {
    if (loading || !user) return;
    badgeMe()
      .then(setMe)
      .catch((e) => setError(e.message));
  }, [user, loading]);

  const tier = me?.tier ?? null;
  const next = me?.next ?? null;
  const from = tier?.min_points ?? 0;
  const pct = next ? Math.min(100, Math.round(((me!.total - from) / Math.max(next.min_points - from, 1)) * 100)) : 100;

  return (
    <>
      <PageHeader
        eyebrow={tx("Thành tích")}
        title={tx("Huy hiệu")}
        intro={tx(
          "Điểm em tích lũy từ Chơi nhanh, Xe nào đi trước, màn chơi 3D và thi mô phỏng Sa hình A1 đưa em lên hạng – Đồng, Bạc, Vàng, Bạch kim, Kim cương, Huyền thoại. Hạng không bao giờ tụt. Từ hạng Vàng cần thêm điều kiện kiến thức.",
        )}
      />
      <Container className="grid gap-10 py-8">
        {error && <Notice tone="warn">{tx(error)}</Notice>}

        <section aria-labelledby="my-badge" className="grid grid-cols-1 items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
          <h2 id="my-badge" className="sr-only">
            {tx("Huy hiệu của em")}
          </h2>
          <div className="grid min-w-0 justify-items-center pb-6 sm:px-4">
            {!cat ? (
              <Spinner />
            ) : tier ? (
              <BadgeShield tier={tier} step={tier.step} player={me!.name} size={300} />
            ) : (
              cat[0] && (
                <BadgeShield
                  tier={cat[0]}
                  player={me?.name ?? tx("Tên của em")}
                  size={300}
                  locked
                  progress={(me?.total ?? 0) / Math.max(1, cat[0].min_points)}
                />
              )
            )}
          </div>
          <div className="grid content-start gap-4">
            {!loading && !user ? (
              <>
                <p className="text-lg">{tx("Đăng nhập để tích điểm và nhận huy hiệu mang tên em.")}</p>
                <LinkButton to="/dang-nhap" size="lg" className="justify-self-start">
                  {tx("Đăng nhập")}
                </LinkButton>
              </>
            ) : !me ? (
              <Spinner label={tx("Đang tải huy hiệu…")} />
            ) : (
              <>
                <div>
                  <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Tổng điểm tích lũy")}</p>
                  <p className="text-4xl font-black tabular-nums">{fmt(me.total)}</p>
                  <p className="text-muted">
                    {tier ? (
                      <>
                        {tx("Hạng hiện tại:")} <b className="text-ink">{tier.name}</b>{" "}
                        {stepLabel(tier.step, tier.steps) && <b className="text-ink">{stepLabel(tier.step, tier.steps)}</b>}
                      </>
                    ) : (
                      tx("Chưa có hạng – cố lên nhé!")
                    )}
                  </p>
                </div>
                {next ? (
                  <div className="grid gap-2 rounded-2xl border border-line bg-white p-4">
                    <p className="font-bold">
                      {next.points_left > 0
                        ? tx("Lên hạng {hang}: còn {n} điểm", { hang: next.name, n: fmt(next.points_left) })
                        : tx("Lên hạng {hang}: đã đủ điểm", { hang: next.name })}
                    </p>
                    <div className="h-4 overflow-hidden rounded-full bg-cream" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: next.colors.base }} />
                    </div>
                    <ReqList tier={next} have={me.have} />
                    {next.missing.some((m) => m.key === "lessons") && (
                      <Link to="/kien-thuc" className="text-sm font-bold text-info underline">
                        {tx("Học các bài Kiến thức (làm câu hỏi cuối bài khi đã đăng nhập)")}
                      </Link>
                    )}
                    {next.missing.some((m) => m.key === "situations") && (
                      <Link to="/tinh-huong" className="text-sm font-bold text-info underline">
                        {tx("Luyện Tình huống trên đường")}
                      </Link>
                    )}
                    {next.missing.some((m) => m.key === "sa_pass" || m.key === "sa_score") && (
                      <Link to="/sa-hinh-a1" className="text-sm font-bold text-info underline">
                        {tx("Thi mô phỏng Sa hình A1")}
                      </Link>
                    )}
                    {next.missing.some((m) => m.key === "topics3") && (
                      <a href="#collection" className="text-sm font-bold text-info underline">
                        {tx("Xem bộ sưu tập huy hiệu chủ đề bên dưới")}
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="rounded-2xl bg-primary-soft p-4 font-bold">{tx("Em đã ở hạng cao nhất. Tuyệt vời!")}</p>
                )}
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="collection" className="grid gap-4">
          <div>
            <h2 id="collection" className="text-2xl">
              {tx("Bộ sưu tập huy hiệu chủ đề")}
            </h2>
            <p className="text-muted">
              {tx(
                "Mỗi chủ đề em học – biển báo, nhường đường, từng chặng tình huống, từng màn chơi, từng bài Sa hình – là một huy hiệu 3 bậc: bậc 1 đồng, bậc 2 bạc, bậc 3 vàng. Chủ đề mới được thêm vào trang web sẽ tự có huy hiệu mới.",
              )}
            </p>
          </div>
          {topics ? <TopicCollection data={topics} player={me?.name ?? tx("Tên của em")} /> : <Spinner label={tx("Đang tải bộ sưu tập…")} />}
        </section>

        <section aria-labelledby="ladder" className="grid gap-4">
          <h2 id="ladder" className="text-2xl">
            {tx("Các hạng huy hiệu")}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(cat ?? []).map((t) => {
              const got = !!tier && (t.min_points < tier.min_points || t.code === tier.code);
              return (
                <li key={t.code} className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-2xl border border-line bg-white p-4">
                  <BadgeShield
                    tier={t}
                    step={t.steps}
                    player={me?.name ?? tx("Tên của em")}
                    size={92}
                    locked={!got}
                    progress={(me?.total ?? 0) / Math.max(1, t.min_points)}
                  />
                  <div className="grid gap-1">
                    <p className="text-lg font-black">{t.name}</p>
                    <p className="text-sm font-bold tabular-nums">{tx("Từ {n} điểm", { n: fmt(t.min_points) })}</p>
                    <ReqList tier={t} have={me?.have ?? null} />
                  </div>
                </li>
              );
            })}
          </ul>
          {rules && (
            <Notice title={tx("Điểm được tính thế nào?")}>
              {tx(
                "Mỗi câu trả lời đúng ở Chơi nhanh, Xe nào đi trước: {a} – {b} điểm (càng nhanh càng nhiều). Màn chơi 3D: điểm màn × {mult} (lấy lần cao nhất trong ngày). Thi mô phỏng Sa hình A1 (cả bài, chế độ thi, đạt): 80 – 89 điểm được {p80} · 90 – 94 được {p90} · 95 – 99 được {p95} · 100 được {p100} (lấy lần cao nhất trong ngày); rớt không tính. Mỗi ngày tối đa {cap} điểm – chăm học mỗi ngày quan trọng hơn chơi thật lâu một lúc.",
                {
                  a: fmt(500),
                  b: fmt(1000),
                  mult: rules.level_points_mult,
                  p80: fmt(rules.sa_points["80"]),
                  p90: fmt(rules.sa_points["90"]),
                  p95: fmt(rules.sa_points["95"]),
                  p100: fmt(rules.sa_points["100"]),
                  cap: fmt(rules.daily_cap),
                },
              )}
            </Notice>
          )}
        </section>
      </Container>
    </>
  );
}
