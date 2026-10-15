// /thi/phong/:id – màn hình học sinh trong phòng thi (giai đoạn 4): phòng chờ, "Ai thi phần này?" (máy đội),
// "Sẵn sàng" (tải trước hình / video), đếm ngược 3–2–1 theo giờ server. Câu hỏi chạy ở giai đoạn 5.
// Vào lại: tải lại trang / rớt mạng trên CÙNG máy → tự vào lại; máy khác → "đang dùng trên thiết bị khác".

import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { CircleCheck, Hourglass, LoaderCircle, MonitorSmartphone, UserRound, UsersRound } from "lucide-react";
import { Button, Container, LinkButton, Notice, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { chooseMember, deviceId, heartbeat, myState, roomMediaUrls, setReady, type MyState } from "@/lib/contestRoomsApi";
import { PART_LABELS, type ContestPart } from "@/contest/types";
import { preloadMedia, useRoomLive } from "@/contest/roomLive";
import { secondsUntil, serverNow, useServerClock } from "@/contest/clock";
import { errText } from "@/pages/Admin/contest/shared";
import { TEAM_STYLES } from "@/contest/teamStyles";

export default function StudentRoom() {
  const { id = "" } = useParams();
  const { user, loading } = useAuth();
  return (
    <Container className="py-6">
      {loading ? <Spinner /> : !user ? <Notice tone="info">Đăng nhập bằng tài khoản mã học sinh để vào phòng. <Link to="/thi" className="font-bold underline">Vào phòng thi</Link></Notice> : <Room id={id} />}
    </Container>
  );
}

function Room({ id }: { id: string }) {
  const device = deviceId();
  const [st, setSt] = useState<MyState | null>(null);
  const [error, setError] = useState<string | null>(null);
  useServerClock();

  const load = useCallback(async () => {
    try {
      setSt(await myState(id, device));
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, [id, device]);

  useEffect(() => {
    void load();
  }, [load]);
  // Đã được cho vào: nghe kênh phòng + hỏi lại thưa; còn chờ: hỏi lại 3 giây / lần
  useRoomLive(id, () => void load(), { listen: st?.access === "approved", pollMs: st?.access === "approved" ? 15000 : 3000 });
  // Nhịp "đang online" cho giáo viên
  useEffect(() => {
    if (st?.access !== "approved" && st?.access !== "pending") return;
    const beat = () => void heartbeat(id, device).catch(() => undefined);
    beat();
    const t = window.setInterval(beat, 15000);
    return () => window.clearInterval(t);
  }, [st?.access, id, device]);

  if (error && !st) return <Notice tone="warn">{error}</Notice>;
  if (!st) return <Spinner label="Đang vào phòng…" />;

  switch (st.access) {
    case "none":
      return (
        <Notice tone="info" title="Bạn chưa ở phòng này">
          <LinkButton to="/thi" className="mt-2">Nhập mã phòng + mã chỗ</LinkButton>
        </Notice>
      );
    case "removed":
      return <Notice tone="warn" title="Bạn không còn trong phòng này">Thầy cô đã từ chối hoặc mời bạn ra khỏi phòng.</Notice>;
    case "cancelled":
      return <Notice tone="info" title="Phòng đã huỷ">Thầy cô đã huỷ phòng {st.room?.title}.</Notice>;
    case "other_device":
      return (
        <Notice tone="warn" title="Chỗ của bạn đang được dùng trên thiết bị khác">
          Mỗi chỗ chỉ dùng trên một máy. Muốn chuyển sang máy này: nhờ thầy cô cấp <b>mã vào lại</b>, rồi vào{" "}
          <Link to="/thi" className="font-bold underline">trang vào phòng</Link> → “Dùng mã vào lại”.
        </Notice>
      );
    case "device_pending":
      return (
        <Notice tone="info" title="Đang chờ thầy cô xác nhận máy mới">
          <span className="inline-flex items-center gap-2">
            <LoaderCircle className="size-5 animate-spin" aria-hidden /> Khi thầy cô xác nhận, máy cũ sẽ tự thoát khỏi phòng.
          </span>
        </Notice>
      );
    case "pending":
      return (
        <section className="card grid gap-3 p-6">
          <h1 className="text-2xl">{st.room?.title}</h1>
          <TeamBadge st={st} />
          <p className="flex items-center gap-2 text-lg font-bold">
            <Hourglass className="size-6" aria-hidden /> Đang chờ thầy cô cho vào…
          </p>
          <p className="text-muted">Thầy cô đang đối chiếu danh sách. Giữ trang này mở.</p>
        </section>
      );
    default:
      return <Approved st={st} reload={load} device={device} />;
  }
}

function TeamBadge({ st }: { st: MyState }) {
  if (!st.team) return null;
  const c = TEAM_STYLES[st.team.color];
  return (
    <p className="flex flex-wrap items-center gap-2">
      <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-extrabold ${c.chip}`}>
        <span aria-hidden>{c.shape}</span> {st.team.name}
      </span>
      {st.me && (
        <span className="font-bold">
          {st.me.nickname}
          {st.room?.mode === "per_team" ? " · Máy của đội" : st.me.part ? ` · ${PART_LABELS[st.me.part as ContestPart]}` : ""}
        </span>
      )}
    </p>
  );
}

function Approved({ st, reload, device }: { st: MyState; reload: () => Promise<void>; device: string }) {
  const room = st.room!;
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 250);
    return () => window.clearInterval(t);
  }, []);

  const perTeam = room.mode === "per_team";
  const part = perTeam ? room.current_part : st.me?.part;
  const chosen = perTeam ? st.roster?.find((m) => m.part === room.current_part) : null;

  async function ready(on: boolean) {
    setBusy(true);
    setError(null);
    try {
      if (on) {
        // Cổng sẵn sàng: tải xong hình / video của phần mới được bấm "Sẵn sàng"
        setProgress("Đang tải hình / video của phần thi…");
        const urls = await roomMediaUrls(room.id, device);
        await preloadMedia(urls, (d, t) => setProgress(t === 0 ? "Phần này không có hình / video cần tải." : `Đã tải ${d}/${t} hình / video…`));
      }
      await setReady(room.id, device, on);
      setProgress(null);
      await reload();
    } catch (e) {
      setError(errText(e, "Chưa tải xong hình / video – kiểm tra mạng rồi bấm lại."));
      setProgress(null);
    } finally {
      setBusy(false);
    }
  }

  async function choose(member: string) {
    setBusy(true);
    setError(null);
    try {
      await chooseMember(room.id, device, member);
      await reload();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  const left = secondsUntil(room.start_at, now);
  if (room.status === "running" || room.status === "paused") {
    return (
      <section className="card grid place-items-center gap-4 p-8 text-center">
        <TeamBadge st={st} />
        {st.me?.skipped ? (
          <p className="text-xl font-bold">Thầy cô đã bỏ qua {perTeam ? "đội bạn" : "bạn"} ở phần này.</p>
        ) : left > 0 ? (
          <>
            <p className="text-lg font-bold">Trận đấu bắt đầu sau</p>
            <p className="text-8xl font-black tabular-nums motion-safe:animate-pulse" aria-live="assertive">
              {left}
            </p>
          </>
        ) : (
          <>
            <p className="text-3xl font-black">Bắt đầu!</p>
            <p className="text-muted">Câu hỏi sẽ hiện ở đây (phần chạy câu hỏi đang được hoàn thiện – giai đoạn 5).</p>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="grid gap-4">
      <div className="card grid gap-3 p-6">
        <h1 className="text-2xl">{room.title}</h1>
        <TeamBadge st={st} />
        <p className="text-muted">
          {perTeam
            ? `Phòng ít thiết bị – cả đội thi trên máy này, lần lượt Phần 1 → 4. Đang chuẩn bị: ${PART_LABELS[(room.current_part ?? 1) as ContestPart]}.`
            : "Phòng đủ thiết bị – mỗi bạn một máy, làm phần của mình theo tốc độ riêng."}
        </p>
      </div>

      {perTeam && (
        <div className="card grid gap-3 p-6">
          <h2 className="flex items-center gap-2 text-xl">
            <UserRound className="size-6" aria-hidden /> Ai thi {PART_LABELS[(room.current_part ?? 1) as ContestPart]}?
          </h2>
          <p className="text-sm text-muted">Mỗi bạn chỉ thi MỘT phần. Điểm phần này ghi cho bạn được chọn. Thầy cô thấy và sửa được.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {(st.roster ?? []).map((m) => {
              const used = m.part !== null && m.part !== room.current_part;
              const on = m.part === room.current_part;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={busy || used}
                  aria-pressed={on}
                  onClick={() => m.id && void choose(m.id)}
                  className={`flex min-h-14 items-center justify-between rounded-2xl border-2 px-4 text-left font-bold disabled:opacity-50 ${on ? "border-ink bg-primary" : "border-line bg-white"}`}
                >
                  <span>{m.nickname}</span>
                  <span className="text-sm font-normal">{on ? "Thi phần này" : used ? `Đã thi phần ${m.part}` : ""}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!perTeam && (st.roster?.length ?? 0) > 0 && (
        <div className="card grid gap-2 p-6">
          <h2 className="flex items-center gap-2 text-xl">
            <UsersRound className="size-6" aria-hidden /> Đội của bạn
          </h2>
          <ul className="grid gap-1">
            {st.roster!.map((m) => (
              <li key={m.slot} className="flex items-center justify-between rounded-xl bg-cream/60 px-3 py-2">
                <span className="font-bold">{m.nickname}{m.is_me ? " (bạn)" : ""}</span>
                <span className="text-sm">{m.part ? `Phần ${m.part}` : "Chưa xếp phần"} · {m.ready ? "Sẵn sàng ✓" : "Chưa sẵn sàng"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card grid gap-3 p-6">
        {st.me?.ready ? (
          <>
            <p className="flex items-center gap-2 text-xl font-bold text-safe-ink">
              <CircleCheck className="size-6" aria-hidden /> Đã sẵn sàng – chờ thầy cô bắt đầu
            </p>
            <Button variant="secondary" disabled={busy} onClick={() => void ready(false)}>
              Chưa sẵn sàng
            </Button>
          </>
        ) : (
          <>
            <p className="text-muted">
              {part ? `Bấm “Sẵn sàng” để tải trước hình / video của ${PART_LABELS[part as ContestPart]}.` : "Chờ thầy cô xếp phần thi cho bạn."}
            </p>
            <Button size="lg" disabled={busy || !part || (perTeam && !chosen)} loading={busy} onClick={() => void ready(true)}>
              <MonitorSmartphone className="size-6" aria-hidden /> Sẵn sàng
            </Button>
            {perTeam && !chosen && <p className="text-sm font-bold">Chọn bạn thi phần này trước.</p>}
          </>
        )}
        {progress && <p aria-live="polite" className="font-bold">{progress}</p>}
        {error && <Notice tone="warn">{error}</Notice>}
      </div>
    </section>
  );
}
