// BỘ SƯU TẬP HUY HIỆU CHỦ ĐỀ (migration 049): mỗi chủ đề trong database một huy hiệu 3 bậc, xếp theo nhóm. Chưa đạt: khiên
// xám; đạt: màu theo bậc. Dưới mỗi huy hiệu: bậc đã đạt + còn thiếu bao nhiêu. Bấm một huy hiệu → xem lớn (xoay, kéo xoay).
import { useMemo, useState } from "react";
import { TOPIC_UNIT, type TopicBadge, type TopicBadges } from "@/lib/badgeApi";
import { BadgeShield } from "./BadgeShield";
import { nextStep, topicView } from "./topicView";

export function TopicCollection({ data, player }: { data: TopicBadges; player: string }) {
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
  const big = pick ? topicView(pick, data.colors) : null;

  return (
    <div className="grid gap-6">
      <p className="text-muted">
        Đã mở <b className="text-ink">{got}</b> / {data.topics.length} huy hiệu · <b className="text-ink">{gold}</b> huy hiệu đạt bậc 3. Bấm một huy hiệu để xem
        lớn.
      </p>
      {pick && big && (
        <div className="grid items-center gap-6 rounded-2xl border border-line bg-white p-5 md:grid-cols-[auto_1fr]">
          <div className="grid justify-items-center px-4 pb-4">
            <BadgeShield key={`${pick.source}:${pick.ref}`} tier={big.tier} step={big.step} player={player} size={240} locked={big.locked} />
          </div>
          <div className="grid content-start gap-2">
            <p className="text-sm font-bold uppercase tracking-wide text-muted">{pick.family}</p>
            <h3 className="text-2xl">{pick.name}</h3>
            <ol className="grid gap-1.5">
              {[0, 1, 2].map((i) => (
                <li key={i} className={`flex items-start gap-2 ${pick.level > i ? "font-bold" : "text-muted"}`}>
                  <span
                    className="mt-0.5 inline-grid size-6 shrink-0 place-items-center rounded-full text-xs font-black"
                    style={{ background: data.colors[i].base, color: data.colors[i].text }}
                  >
                    {i + 1}
                  </span>
                  <span>
                    {pick.certs[i]} {pick.level > i ? "✓" : `(${Math.min(pick.have[i], pick.need[i])}/${pick.need[i]})`}
                  </span>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => setPick(null)} className="justify-self-start text-sm font-bold text-info underline">
              Đóng
            </button>
          </div>
        </div>
      )}
      {groups.map((g) => (
        <section key={g.family} className="grid gap-3" aria-label={g.family}>
          <h3 className="text-xl">{g.family}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {g.items.map((t) => {
              const v = topicView(t, data.colors);
              const next = nextStep(t, TOPIC_UNIT[t.source]);
              const active = pick?.source === t.source && pick.ref === t.ref;
              return (
                <li
                  key={`${t.source}:${t.ref}`}
                  className={`grid justify-items-center gap-1 rounded-2xl border p-3 text-center ${active ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
                >
                  <div onClickCapture={() => setPick(t)}>
                    <BadgeShield tier={v.tier} step={v.step} player={player} size={108} locked={v.locked} quiet />
                  </div>
                  <p className="text-sm font-bold leading-tight">{t.name}</p>
                  <p className="text-xs text-muted">
                    {t.level > 0 ? `Bậc ${t.level}/3` : "Chưa mở"}
                    {next ? ` · ${next}` : " · Hoàn thành!"}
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
