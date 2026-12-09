// BỘ SƯU TẬP HUY HIỆU CHỦ ĐỀ (migration 049): mỗi chủ đề trong database một huy hiệu 3 bậc, xếp theo nhóm. Chưa đạt: khiên
// xám; đạt: màu theo bậc. Dưới mỗi huy hiệu: bậc đã đạt + còn thiếu bao nhiêu. Bấm một huy hiệu → khung xem lớn giữa màn hình.
import { useMemo, useState } from "react";
import { TOPIC_UNIT, type TopicBadge, type TopicBadges } from "@/lib/badgeApi";
import { BadgeShield } from "./BadgeShield";
import { TopicDetail } from "./TopicDetail";
import { nextRatio, nextStep, topicView } from "./topicView";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

export function TopicCollection({ data, player }: { data: TopicBadges; player: string }) {
  const tx = useTx("huyHieu");
  const groups = useMemo(() => {
    const out: { family: string; items: TopicBadge[] }[] = [];
    for (const t of data.topics) {
      const g = out.find((x) => x.family === t.family);
      if (g) g.items.push(t);
      else out.push({ family: t.family, items: [t] });
    }
    return out;
  }, [data]);
  const [pick, setPick] = useState<TopicBadge | null>(null);
  const got = data.topics.filter((t) => t.level > 0).length;
  const gold = data.topics.filter((t) => t.level === 3).length;

  return (
    <div className="grid gap-6">
      <p className="text-muted">
        <Rich
          text={tx("Đã mở <b>{got}</b> / {total} huy hiệu · <b>{gold}</b> huy hiệu đạt bậc 3. Bấm một huy hiệu để xem lớn.", {
            got,
            total: data.topics.length,
            gold,
          })}
        />
      </p>
      {pick && <TopicDetail topic={pick} colors={data.colors} player={player} onClose={() => setPick(null)} />}
      {groups.map((g) => (
        <section key={g.family} className="grid gap-3" aria-label={g.family}>
          <h3 className="text-xl">{g.family}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {g.items.map((t) => {
              const v = topicView(t, data.colors);
              const next = nextStep(t, TOPIC_UNIT[t.source], tx);
              return (
                <li key={`${t.source}:${t.ref}`} className="grid justify-items-center gap-1 rounded-2xl border border-line bg-white p-3 text-center">
                  <BadgeShield
                    tier={v.tier}
                    step={v.step}
                    player={player}
                    size={108}
                    locked={v.locked}
                    progress={v.progress}
                    quiet
                    onSelect={() => setPick(t)}
                  />
                  <button type="button" onClick={() => setPick(t)} className="min-h-11 px-1 text-sm leading-tight font-bold hover:underline">
                    {t.name}
                  </button>
                  {t.level < 3 && (
                    <span className="h-1.5 w-full max-w-28 overflow-hidden rounded-full bg-line" aria-hidden>
                      <span className="block h-full rounded-full" style={{ width: `${nextRatio(t) * 100}%`, background: data.colors[t.level].base }} />
                    </span>
                  )}
                  <p className="text-xs text-muted">
                    {t.level > 0 ? tx("Bậc {n}/3", { n: t.level }) : tx("Chưa mở")}
                    {next ? ` · ${next}` : ` · ${tx("Hoàn thành!")}`}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
