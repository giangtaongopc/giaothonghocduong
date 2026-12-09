// THÀNH TÍCH TRÊN TRANG HỒ SƠ (/ho-so): huy hiệu hạng hiện tại (khiên lớn, kéo xoay) + tổng điểm + hạng kế, số huy hiệu chủ
// đề đã mở / bậc 3, vài huy hiệu chủ đề cao nhất; đường tới /huy-hieu xem đầy đủ. Dữ liệu từ badge_me + badge_topics_me.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Award } from "lucide-react";
import { Spinner } from "@/components/ui";
import { badgeMe, badgeTopicsMe, stepLabel, type BadgeMe, type TopicBadge, type TopicBadges } from "@/lib/badgeApi";
import { BadgeShield } from "./BadgeShield";
import { TopicDetail } from "./TopicDetail";
import { topicView } from "./topicView";
import { useTx } from "@/i18n/tx";
import { num } from "@/i18n";
import { Rich } from "@/i18n/Rich";
import { badgeText } from "./badgeText";

const fmt = (n: number) => num(n, 0);

export function ProfileBadges() {
  const [meRaw, setMe] = useState<BadgeMe | null>(null);
  const [topicsRaw, setTopics] = useState<TopicBadges | null>(null);
  const tx = useTx("huyHieu");
  const bt = useMemo(() => badgeText(tx), [tx]);
  const me = useMemo(() => bt.me(meRaw), [meRaw, bt]);
  const topics = useMemo(() => bt.topics(topicsRaw), [topicsRaw, bt]);
  const [done, setDone] = useState(false);
  const [pick, setPick] = useState<TopicBadge | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([badgeMe(), badgeTopicsMe()])
      .then(([m, t]) => {
        if (!alive) return;
        setMe(m);
        setTopics(t);
      })
      .catch(() => {})
      .finally(() => alive && setDone(true));
    return () => {
      alive = false;
    };
  }, []);

  const tier = me?.tier;
  const got = topics?.topics.filter((t) => t.level > 0) ?? [];
  const best = [...got].sort((a, b) => b.level - a.level).slice(0, 6);

  return (
    <section className="card grid gap-4 p-6" aria-labelledby="my-badges">
      <h2 id="my-badges" className="flex items-center gap-2 text-xl">
        <Award className="size-6" aria-hidden /> {tx("Thành tích của tôi")}
      </h2>
      {!done ? (
        <Spinner label={tx("Đang tải huy hiệu…")} />
      ) : !me ? (
        <p className="text-muted">{tx("Chưa tải được huy hiệu. Thử tải lại trang.")}</p>
      ) : (
        <>
          <div className="grid items-center gap-4 sm:grid-cols-[auto_1fr]">
            <div className="grid justify-items-center px-2 pb-3">
              {tier ? (
                <BadgeShield tier={tier} step={tier.step} player={me.name} size={180} />
              ) : (
                <p className="max-w-48 rounded-2xl bg-primary-soft p-4 text-center text-sm font-bold">
                  {tx("Chưa có hạng – tích đủ điểm để mở huy hiệu đầu tiên!")}
                </p>
              )}
            </div>
            <div className="grid content-start gap-1.5">
              {tier && (
                <p className="text-2xl font-black">
                  {tier.name} {stepLabel(tier.step, tier.steps)}
                </p>
              )}
              <p>
                {tx("Điểm tích lũy:")} <b className="tabular-nums">{fmt(me.total)}</b>
              </p>
              {me.next ? (
                <p className="text-sm text-muted">
                  {tx("Hạng kế:")} <b className="text-ink">{me.next.name}</b>
                  {me.next.points_left > 0 && ` ${tx("– còn {n} điểm", { n: fmt(me.next.points_left) })}`}
                  {me.next.missing.length > 0 && ` ${tx("và {n} điều kiện", { n: me.next.missing.length })}`}
                </p>
              ) : (
                tier && <p className="text-sm font-bold text-safe-ink">{tx("Đã ở hạng cao nhất!")}</p>
              )}
              {topics && (
                <p className="text-sm">
                  <Rich
                    text={tx("Huy hiệu chủ đề: <b>{got}</b> / {total} đã mở · <b>{gold}</b> đạt bậc 3", {
                      got: got.length,
                      total: topics.topics.length,
                      gold: got.filter((t) => t.level === 3).length,
                    })}
                  />
                </p>
              )}
            </div>
          </div>
          {topics && best.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-2 sm:justify-start" aria-label={tx("Huy hiệu chủ đề cao nhất")}>
              {best.map((t) => {
                const v = topicView(t, topics.colors);
                return (
                  <li key={`${t.source}:${t.ref}`} title={tx("{ten} – bậc {n} (bấm để xem lớn)", { ten: t.name, n: t.level })}>
                    <BadgeShield tier={v.tier} step={v.step} player={me.name} size={76} quiet onSelect={() => setPick(t)} />
                  </li>
                );
              })}
            </ul>
          )}
          {pick && topics && <TopicDetail topic={pick} colors={topics.colors} player={me.name} onClose={() => setPick(null)} />}
          <Link to="/huy-hieu" className="justify-self-start font-bold text-info underline underline-offset-4">
            {tx("Xem tất cả huy hiệu →")}
          </Link>
        </>
      )}
    </section>
  );
}
