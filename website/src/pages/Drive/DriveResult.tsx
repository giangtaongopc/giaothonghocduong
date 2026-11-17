// Màn kết quả của chế độ lái (GĐ5, đặc tả 9.3): điểm, số sao, phát lại khoảnh khắc nguy hiểm nhất (nhìn từ trên
// cao, có vùng tài xế không thấy), các tình huống điểm mù, lỗi kèm giải thích thân thiện + dòng "Căn cứ: …".
// Lời giải thích lỗi lấy từ src/content/feedback.json (không viết ở đây).

import { lazy, Suspense } from "react";
import { BookOpen, Repeat, RotateCcw } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { Button, HazardBar, LinkButton, Notice, Spinner, Stars } from "@/components/ui";
import { basisLine, feedbackFor } from "@/content/feedback";
import { BLIND_GRACE, DRIVE_POSITIVE, starsFor, type DriveCode, type DriveEvent } from "@/game/logic/scoring";
import type { DangerReason, DriveRunResult, Situation } from "@/game/scenario/run";
import type { DriveWorld } from "@/game/scenario/worlds";
import { PerfReport } from "./driveShared";

const ReplayCanvas = lazy(() => import("@/game/replay/ReplayCanvas").then((m) => ({ default: m.ReplayCanvas })));

const STAR_MESSAGES = [
  "Không sao – ai cũng cần luyện tập. Xem đoạn phát lại và phần giải thích rồi thử lại nhé!",
  "Khá rồi! Xem lại những chỗ chưa an toàn bên dưới nhé.",
  "Rất tốt! Sửa nốt những chỗ bên dưới để đạt 3 sao.",
  "Xuất sắc! Bạn quan sát và giữ khoảng cách rất an toàn.",
];

const fmt = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

function caption(reason: DangerReason, bike: boolean): string {
  switch (reason) {
    case "collision":
      return "Va chạm.";
    case "turn_bike":
      return "Rẽ phải khi có xe máy sát bên phải.";
    case "unsafe_lane":
      return "Chuyển làn khi làn bên cạnh không đủ khoảng trống.";
    case "red_light":
      return "Đi qua vạch dừng khi đèn đỏ.";
    case "yellow_light":
      return "Đèn vàng mà vẫn đi qua vạch dừng dù còn kịp dừng.";
    case "hidden":
      return bike ? "Bạn đang ở chỗ tài xế xe tải KHÔNG nhìn thấy." : "Có xe máy ở chỗ bạn – tài xế – KHÔNG nhìn thấy.";
    case "convex":
      return bike ? "Bạn chạy sát hông xe tải – tài xế chỉ thấy bạn qua gương cầu lồi nhỏ." : "Xe máy sát bên phải, chỉ hiện trong gương cầu lồi nhỏ.";
    case "harsh":
      return "Vào cua quá nhanh.";
    case "near":
      return bike ? "Bạn chạy sát xe tải." : "Xe máy chạy sát xe tải.";
    default:
      return "Lúc xe của tình huống tới gần bạn nhất.";
  }
}

type Tone = "ok" | "warn" | "bad" | "none";

function outcome(s: Situation, r: DriveRunResult): { tone: Tone; text: string } {
  if (s.actorId < 0) return { tone: "none", text: "Đường quá đông nên tình huống này không diễn ra." };
  if (!s.presented && !s.engaged) return { tone: "none", text: "Tình huống này chưa kịp diễn ra." };
  if (r.role === "motorbike") {
    if (s.collided) return { tone: "bad", text: "Có va chạm với xe tải." };
    if (s.hiddenTime > BLIND_GRACE) return { tone: "bad", text: `Bạn ở chỗ tài xế không thấy ${fmt(s.hiddenTime)} giây.` };
    if (s.convexTime >= 2) return { tone: "warn", text: `Bạn chạy sát hông xe tải ${fmt(s.convexTime)} giây – tài xế chỉ thấy bạn qua gương cầu lồi nhỏ.` };
    if (s.hiddenTime > 0) return { tone: "warn", text: "Bạn có lướt qua chỗ tài xế không thấy (chưa tới 1 giây) – đừng nán lại ở đó." };
    return { tone: "ok", text: "Bạn giữ khoảng cách an toàn với xe tải." };
  }
  if (r.autopilot) {
    if (s.spotted) return { tone: "ok", text: "Bạn đã bấm CÓ XE! kịp lúc." };
    if (s.missed) return { tone: "bad", text: "Xe máy ở sát xe mà bạn chưa bấm CÓ XE!" };
    return { tone: "none", text: "Xe máy chỉ lướt qua rất nhanh." };
  }
  if (s.collided) return { tone: "bad", text: "Có va chạm với xe máy." };
  if (s.turnedWithBike) return { tone: "bad", text: "Bạn rẽ khi xe máy còn sát bên phải." };
  if (s.engaged) return { tone: "ok", text: "Bạn không rẽ khi xe máy còn sát bên phải." };
  return { tone: "none", text: "Xe máy chưa tới sát xe bạn." };
}

const TONE_CLASS: Record<Tone, string> = {
  ok: "border-safe/40 bg-safe-soft",
  warn: "border-primary bg-primary-soft",
  bad: "border-danger/30 bg-danger-soft",
  none: "border-line bg-white",
};
const TONE_ICON: Record<Tone, string> = { ok: "✅", warn: "⚠️", bad: "❌", none: "➖" };

interface Group {
  code: DriveCode;
  count: number;
  dur: number;
}

function group(events: readonly DriveEvent[], positive: boolean): Group[] {
  const out = new Map<DriveCode, Group>();
  for (const e of events) {
    if (DRIVE_POSITIVE.has(e.code) !== positive) continue;
    const g = out.get(e.code) ?? { code: e.code, count: 0, dur: 0 };
    g.count++;
    g.dur += e.dur ?? 0;
    out.set(e.code, g);
  }
  return [...out.values()];
}

export function DriveResult({
  result,
  world,
  reduced,
  onRestart,
  other,
  perfText,
  roleLabel,
}: {
  result: DriveRunResult;
  world: DriveWorld;
  reduced: boolean;
  onRestart: () => void;
  /** Vai còn lại (gợi ý "Đổi vai thử xem!"). */
  other: { to: string; label: string };
  /** Bản tóm tắt hiệu năng của lượt (thầy cô ghi lại khi đo trên điện thoại thật). */
  perfText: string;
  /** Tên vai hiện ở đầu kết quả (mặc định theo vai; vai xe hai bánh ghi rõ loại xe). */
  roleLabel?: string;
}) {
  const r = result;
  const stars = starsFor(r.score.score, 100, r.score.mistakeCount);
  const bike = r.role === "motorbike";
  const mistakes = group(r.events, false);
  const good = group(r.events, true);
  const roleName = roleLabel ?? (bike ? "Vai xe máy" : r.autopilot ? "Vai tài xế xe tải · Tự lái" : "Vai tài xế xe tải · Tự điều khiển");

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-cream">
      <HazardBar />
      <div className="mx-auto grid max-w-2xl gap-6 px-4 py-8">
        <section className="card flex flex-col items-center p-6 text-center md:p-8" aria-live="polite">
          <Mascot mood={stars >= 2 ? "happy" : "think"} wave={stars === 3} className="h-28 w-auto" />
          <p className="mt-2 text-sm font-bold uppercase tracking-wide text-muted">Kết quả · {roleName}</p>
          <p className="mt-1 text-6xl font-extrabold">
            {r.score.score}
            <span className="text-2xl text-muted">/100</span>
          </p>
          <div className="mt-2">
            <Stars count={stars} size="lg" />
          </div>
          <p className="mt-3 max-w-md text-lg">{STAR_MESSAGES[stars]}</p>
          <p className="mt-3 rounded-full bg-primary-soft px-4 py-1.5 font-bold">
            🔁 Đổi vai thử xem! Ngồi ở {other.label} để thấy chính tình huống này từ phía bên kia.
          </p>
          <Notice tone="info" className="mt-4 w-full">
            Bản thử nghiệm: điểm của chế độ lái chưa được lưu lên bảng xếp hạng.
          </Notice>
        </section>

        <section className="card p-5 md:p-6" aria-labelledby="phat-lai">
          <h2 id="phat-lai" className="text-xl">
            Phát lại khoảnh khắc nguy hiểm nhất
          </h2>
          {r.clip ? (
            <>
              <p className="mt-1 text-muted">
                Giây thứ {fmt(r.clip.peakT)} của lượt chơi: {caption(r.clip.reason as DangerReason, bike)}
              </p>
              <div className="mt-4">
                <Suspense fallback={<Spinner label="Đang chuẩn bị đoạn phát lại…" />}>
                  <ReplayCanvas
                    clip={r.clip}
                    net={world.net}
                    sim={world.sim}
                    focus={bike ? "near-containers" : "player-truck"}
                    reduced={reduced}
                    caption={caption(r.clip.reason as DangerReason, bike)}
                  />
                </Suspense>
              </div>
            </>
          ) : (
            <p className="mt-2">Lượt này không có lúc nào nguy hiểm – tuyệt vời!</p>
          )}
        </section>

        <section className="card p-5 md:p-6" aria-labelledby="tinh-huong">
          <h2 id="tinh-huong" className="text-xl">
            Các tình huống điểm mù
          </h2>
          <ol className="mt-4 grid gap-3">
            {r.situations.map((s) => {
              const o = outcome(s, r);
              return (
                <li key={`${s.leg}-${s.def.id}`} className={`rounded-2xl border p-4 ${TONE_CLASS[o.tone]}`}>
                  <p className="text-sm font-bold text-muted">Chặng {s.leg + 1}</p>
                  <p className="font-bold">{s.def.title}</p>
                  <p className="mt-1">
                    <span aria-hidden>{TONE_ICON[o.tone]} </span>
                    {o.text}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {(good.length > 0 || r.laneChanges > 0) && (
          <section className="card p-5 md:p-6" aria-labelledby="lam-tot">
            <h2 id="lam-tot" className="text-xl">
              Bạn đã làm tốt
            </h2>
            <ul className="mt-4 grid gap-3">
              {good.map((g) => {
                const info = feedbackFor(g.code);
                return (
                  <li key={g.code} className="rounded-2xl border border-safe/40 bg-safe-soft p-4">
                    <p className="font-bold text-safe-ink">
                      {info?.title ?? g.code} (×{g.count})
                    </p>
                    {info && <p className="mt-1">{info.text}</p>}
                  </li>
                );
              })}
              {r.laneChanges > 0 && (
                <li className="rounded-2xl border border-line bg-white p-4">
                  Bật xi nhan trước khi chuyển làn:{" "}
                  <b>
                    {r.signaledChanges}/{r.laneChanges}
                  </b>{" "}
                  lần.
                </li>
              )}
            </ul>
          </section>
        )}

        {mistakes.length > 0 && (
          <section className="card p-5 md:p-6" aria-labelledby="can-nho">
            <h2 id="can-nho" className="text-xl">
              Những chỗ cần nhớ
            </h2>
            <ul className="mt-4 grid gap-3">
              {mistakes.map((g) => {
                const info = feedbackFor(g.code);
                const line = basisLine(info?.basis ?? null);
                return (
                  <li key={g.code} className="rounded-2xl border border-danger/30 bg-danger-soft p-4">
                    <p className="font-bold text-danger-ink">
                      {info?.title ?? g.code}
                      {g.code === "IN_BLIND_ZONE" ? ` (tổng ${fmt(g.dur)} giây)` : g.count > 1 ? ` (×${g.count})` : ""}
                    </p>
                    {info && <p className="mt-1">{info.text}</p>}
                    {line && <p className="mt-2 text-sm text-muted">{line}</p>}
                    {line && info?.basis?.excerpt && (
                      <details className="mt-1 text-sm">
                        <summary className="cursor-pointer font-bold text-muted">Xem nguyên văn</summary>
                        <blockquote className="mt-1 border-l-4 border-line pl-3 italic">{info.basis.excerpt}</blockquote>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <nav className="grid gap-3 sm:grid-cols-3" aria-label="Tiếp theo">
          <Button onClick={onRestart}>
            <RotateCcw className="size-5" aria-hidden /> Chơi lại
          </Button>
          <LinkButton to={other.to} variant="secondary">
            <Repeat className="size-5" aria-hidden /> Đổi vai
          </LinkButton>
          <LinkButton to="/kien-thuc/diem-mu-xe-lon" variant="secondary">
            <BookOpen className="size-5" aria-hidden /> Bài học
          </LinkButton>
        </nav>

        <PerfReport text={perfText} />
      </div>
    </div>
  );
}
