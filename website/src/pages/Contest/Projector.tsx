// /may-chieu#t=<mã xem> – màn hình máy chiếu (chỉ xem, không cần đăng nhập): tên phòng, 4 đội, biệt danh, điểm, đếm ngược.
// SECURITY: mã xem nằm sau dấu # (không gửi lên máy chủ web, không vào nhật ký truy cập); không thông tin cá nhân, không đáp án.

import { useCallback, useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import { viewerState, type ViewerState } from "@/lib/contestRoomsApi";
import { PART_LABELS, type ContestPart } from "@/contest/types";
import { secondsUntil, serverNow, useServerClock } from "@/contest/clock";
import { TEAM_STYLES } from "@/contest/teamStyles";

function tokenFromHash(): string {
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("t") ?? "";
}

const STATUS_TEXT: Record<string, string> = {
  setup: "Đang chuẩn bị",
  lobby: "Phòng chờ – các đội đang vào",
  running: "Đang thi",
  paused: "Tạm dừng",
  finished: "Đã kết thúc",
  cancelled: "Đã huỷ",
};

export default function Projector() {
  const [token] = useState(tokenFromHash);
  const [v, setV] = useState<ViewerState | null>(null);
  const [now, setNow] = useState(serverNow);
  useServerClock();

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setV(await viewerState(token));
    } catch {
      /* mất mạng: giữ màn hình cũ, lần sau hỏi lại */
    }
  }, [token]);

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 3000);
    return () => window.clearInterval(t);
  }, [load]);
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 250);
    return () => window.clearInterval(t);
  }, []);

  if (!token || (v && !v.ok)) {
    return (
      <main className="grid min-h-dvh place-items-center bg-ink p-8 text-center text-white">
        <div className="grid max-w-xl gap-3">
          <h1 className="text-3xl">Màn hình máy chiếu</h1>
          <p className="text-lg">
            {v?.error === "rate_limited" ? "Thử mã sai quá nhiều lần – chờ vài phút." : "Đường dẫn máy chiếu không đúng, đã hết hạn hoặc đã bị huỷ. Thầy cô tạo đường dẫn mới ở trang điều hành phòng."}
          </p>
        </div>
      </main>
    );
  }
  if (!v?.room) return <main className="grid min-h-dvh place-items-center bg-ink text-2xl text-white">Đang kết nối…</main>;

  const left = secondsUntil(v.room.start_at, now);
  return (
    <main className="min-h-dvh bg-cream p-6 lg:p-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xl font-bold text-muted">{STATUS_TEXT[v.room.status] ?? v.room.status}</p>
          <h1 className="text-4xl lg:text-6xl">{v.room.title}</h1>
        </div>
        {v.room.status === "running" && left > 0 ? (
          <p className="text-8xl font-black tabular-nums motion-safe:animate-pulse" aria-live="assertive">{left}</p>
        ) : v.room.mode === "per_team" && v.room.current_part ? (
          <p className="text-3xl font-extrabold">{PART_LABELS[v.room.current_part as ContestPart]}</p>
        ) : null}
      </header>
      <ol className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {(v.teams ?? []).map((t) => {
          const c = TEAM_STYLES[t.color];
          return (
            <li key={t.idx} className="overflow-hidden rounded-3xl bg-white shadow-lg">
              <div className={`flex items-center justify-between px-5 py-4 ${c.chip}`}>
                <span className="text-2xl font-black lg:text-3xl">
                  <span aria-hidden>{c.shape}</span> {t.name}
                </span>
                <span className="text-4xl font-black tabular-nums lg:text-5xl">{t.score}</span>
              </div>
              <ul className="grid gap-1 p-4 text-xl">
                {t.players.length === 0 && <li className="text-muted">Chưa có ai vào</li>}
                {t.players.map((p, i) => (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold">{p.nickname}</span>
                    <span className="flex items-center gap-1 text-base">
                      {p.part ? `P${p.part}` : ""}
                      {p.ready && <CircleCheck className="size-6 text-safe-ink" aria-label="Sẵn sàng" />}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
