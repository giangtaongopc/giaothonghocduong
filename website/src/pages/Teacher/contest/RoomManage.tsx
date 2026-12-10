// /giao-vien/phong/:id – điều hành phòng thi (giai đoạn 4): mã phòng + phiếu mã chỗ (QR), phòng chờ duyệt (mã HS + lớp +
// họ tên thật + biệt danh + đội + chỗ – CHỈ giáo viên thấy), mời ra, mã vào lại / xác nhận máy mới, gỡ chặn nhập sai,
// cổng sẵn sàng + bỏ qua người vắng (bắt buộc lý do) + bắt đầu, máy chiếu (mã xem riêng), nhật ký điều hành.

import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import {
  ArrowLeft,
  Ban,
  CircleCheck,
  Copy,
  KeyRound,
  MonitorPlay,
  Play,
  Printer,
  RefreshCw,
  ShieldOff,
  SkipForward,
  Smartphone,
  UserCheck,
  UserX,
} from "lucide-react";
import { Badge, Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import {
  cancelRoom,
  confirmDevice,
  createViewer,
  decideSeat,
  getRoom,
  newRoomCode,
  partStart,
  prettyCode,
  rejoinCode,
  reissueSeat,
  removeSeat,
  revokeViewer,
  roomEvents,
  setMemberPart,
  setSeatPart,
  skipAbsent,
  startRoom,
  unblockStudent,
  type RoomDetail,
  type RoomEvent,
  type RoomSeat,
  type SeatCode,
  type StudentCard,
} from "@/lib/contestRoomsApi";
import { PART_LABELS, type ContestPart } from "@/contest/types";
import { printSeatCodes } from "@/contest/printSeatCodes";
import { useRoomLive } from "@/contest/roomLive";
import { secondsUntil, serverNow, useServerClock } from "@/contest/clock";
import { TEAM_STYLES } from "@/contest/teamStyles";
import { errText, smallBtn } from "@/pages/Admin/contest/shared";
import { StaffGate } from "./setParts";
import { PlayPanel } from "./PlayPanel";
import { ResultsPanel } from "./ResultsPanel";
import { useTx, type Tx } from "@/i18n/tx";
import { DATE_LOCALE, currentLang } from "@/i18n";
import { Rich } from "@/i18n/Rich";

const STATUS: Record<string, string> = {
  setup: "Đang chuẩn bị",
  lobby: "Phòng chờ",
  running: "Đang thi",
  paused: "Tạm dừng",
  finished: "Đã kết thúc",
  cancelled: "Đã huỷ",
};
const SEAT_STATUS: Record<string, { text: string; tone: "info" | "warn" | "safe" | "danger" }> = {
  open: { text: "Còn trống", tone: "info" },
  pending: { text: "Chờ duyệt", tone: "warn" },
  approved: { text: "Đã vào", tone: "safe" },
  rejected: { text: "Đã từ chối", tone: "danger" },
  removed: { text: "Đã mời ra", tone: "danger" },
};

export default function RoomManage() {
  const tx = useTx("thiDauGv");
  const { id = "" } = useParams();
  return (
    <>
      <PageHeader eyebrow={tx("Chế độ thi đấu · Giáo viên")} title={tx("Điều hành phòng thi")} />
      <Container className="py-8">
        <StaffGate from={`/giao-vien/phong/${id}`}>
          <Manage id={id} />
        </StaffGate>
      </Container>
    </>
  );
}

function StudentLine({ s, nickname }: { s: StudentCard | null; nickname?: string | null }) {
  const tx = useTx("thiDauGv");
  if (!s) return <span className="text-muted">—</span>;
  return (
    <span className="grid">
      <b>{s.full_name ?? tx("(chưa có họ tên)")}</b>
      <span className="text-sm text-muted">
        {tx("{code} · Lớp {cls} · Biệt danh: {nick}", { code: s.login_code ?? "", cls: s.class_name ?? "?", nick: nickname ?? s.display_name ?? "" })}
      </span>
    </span>
  );
}

function since(iso: string | null, nowMs: number, tx: Tx): string {
  if (!iso) return tx("chưa kết nối");
  const sec = Math.round((nowMs - Date.parse(iso)) / 1000);
  if (sec < 40) return tx("đang online");
  return sec < 3600 ? tx("mất kết nối {n} phút", { n: Math.round(sec / 60) }) : tx("mất kết nối lâu");
}

function Manage({ id }: { id: string }) {
  const tx = useTx("thiDauGv");
  const location = useLocation();
  const [r, setR] = useState<RoomDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<SeatCode[] | null>((location.state as { codes?: SeatCode[] } | null)?.codes ?? null);
  const [rejoin, setRejoin] = useState<Record<string, string>>({});
  const [viewerLink, setViewerLink] = useState<string | null>(null);
  const [now, setNow] = useState(serverNow);
  useServerClock();

  const load = useCallback(async () => {
    try {
      setR(await getRoom(id));
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);
  useRoomLive(id, () => void load(), { listen: true, pollMs: 5000 });
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 500);
    return () => window.clearInterval(t);
  }, []);

  async function act(fn: () => Promise<unknown>, ok?: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg(ok);
      await load();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }
  const ask = (q: string) => {
    const v = window.prompt(tx(q))?.trim();
    return v && v.length >= 3 ? v : null;
  };

  if (error && !r) return <Notice tone="warn">{tx(error)}</Notice>;
  if (!r) return <Spinner />;
  const room = r.room;
  const lobby = room.status === "lobby";
  // Phòng ít thiết bị: cổng sẵn sàng trước mỗi phần (đổi người + Sẵn sàng lại)
  const inGate = room.mode === "per_team" && room.status === "running" && room.part_state === "gate";
  const playing = room.status === "running" || room.status === "paused" || room.status === "finished";
  const teamOf = (tid: string) => r.teams.find((t) => t.id === tid)!;
  const print = (list: SeatCode[]) => room.code && printSeatCodes({ title: room.title, roomCode: room.code, mode: room.mode, teams: r.teams, codes: list });
  const left = secondsUntil(room.start_at, now);

  return (
    <div className="grid gap-6">
      <Link to="/giao-vien/phong" className="inline-flex w-fit items-center gap-1 font-bold underline underline-offset-4">
        <ArrowLeft className="size-4" aria-hidden /> {tx("Phòng thi của tôi")}
      </Link>

      {/* Đầu trang: mã phòng + trạng thái */}
      <section className="card grid gap-4 p-5 md:grid-cols-[1fr_auto]">
        <div className="grid gap-1">
          <h2 className="text-2xl">{room.title}</h2>
          <p className="text-muted">
            {room.mode === "per_student" ? tx("Đủ thiết bị (mỗi học sinh 1 máy)") : tx("Ít thiết bị (mỗi đội 1 máy)")} · {tx(STATUS[room.status])} ·{" "}
            {tx("{list} câu", {
              list: Object.entries(r.items)
                .map(([p, n]) => (p === "0" ? tx("câu phụ {n}", { n }) : `P${p} ${n}`))
                .join(" · "),
            })}
          </p>
          {room.status === "running" && left > 0 && <p className="text-2xl font-black">{tx("Bắt đầu sau {n} giây…", { n: left })}</p>}
        </div>
        <div className="grid justify-items-start gap-2 md:justify-items-end">
          <p className="text-sm font-bold text-muted">{tx("Mã phòng")}</p>
          <p className="font-mono text-4xl font-black tracking-[0.2em]">{room.code ?? "—"}</p>
          {room.status !== "finished" && room.status !== "cancelled" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={smallBtn}
                disabled={busy}
                onClick={() =>
                  window.confirm(tx("Đổi mã phòng? Mã cũ hết dùng được (người đã vào không ảnh hưởng).")) &&
                  void act(() => newRoomCode(id), tx("Đã đổi mã phòng."))
                }
              >
                <RefreshCw className="size-4" aria-hidden /> {tx("Đổi mã phòng")}
              </button>
              <button
                type="button"
                className={smallBtn}
                disabled={busy}
                onClick={() => {
                  const reason = ask("Lý do huỷ phòng (bắt buộc):");
                  if (reason) void act(() => cancelRoom(id, reason), tx("Đã huỷ phòng."));
                }}
              >
                <Ban className="size-4" aria-hidden /> {tx("Huỷ phòng")}
              </button>
            </div>
          )}
        </div>
      </section>

      {msg && <Notice tone="info">{tx(msg)}</Notice>}

      {/* Mã chỗ ngồi */}
      {lobby && (
        <section className="card grid gap-3 p-5">
          <h2 className="flex items-center gap-2 text-xl">
            <KeyRound className="size-6" aria-hidden /> {tx("Mã chỗ ngồi")}
          </h2>
          {codes ? (
            <>
              <Notice tone="warn">{tx("Mã chỗ chỉ hiện MỘT lần (máy chủ chỉ lưu bản băm). In hoặc chép ngay; mất thì “Cấp lại mã các chỗ còn trống”.")}</Notice>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => print(codes)}>
                  <Printer className="size-5" aria-hidden /> {tx("In phiếu mã chỗ + QR")}
                </Button>
                <Button variant="secondary" onClick={() => setCodes(null)}>
                  {tx("Ẩn mã")}
                </Button>
              </div>
              <ul className="grid gap-1 sm:grid-cols-2">
                {codes.map((c) => (
                  <li key={c.seat_id} className="flex justify-between gap-2 rounded-xl bg-cream/60 px-3 py-1.5">
                    <span>
                      {teamOf(r.teams.find((t) => t.idx === c.team_idx)?.id ?? "")?.name} ·{" "}
                      {room.mode === "per_team" ? tx("Máy đội") : tx("Chỗ {n}", { n: c.slot })}
                    </span>
                    <span className="font-mono font-bold">{prettyCode(c.code)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted">{tx("Mã đã ẩn. Chỗ nào chưa có người mà mất phiếu: cấp lại (mã cũ hết hiệu lực).")}</p>
          )}
          <div>
            <button
              type="button"
              className={smallBtn}
              disabled={busy}
              onClick={() =>
                window.confirm(tx("Cấp mã MỚI cho mọi chỗ còn trống? Mã cũ của các chỗ đó hết dùng được.")) &&
                void act(async () => {
                  const list = await reissueSeat(id, null);
                  setCodes(list);
                }, tx("Đã cấp mã mới cho các chỗ còn trống – in phiếu ngay."))
              }
            >
              <RefreshCw className="size-4" aria-hidden /> {tx("Cấp lại mã các chỗ còn trống")}
            </button>
          </div>
        </section>
      )}

      {playing && <PlayPanel id={id} detail={r} onChanged={load} />}
      {playing && <ResultsPanel id={id} status={room.status} currentPart={room.current_part ?? null} onChanged={load} />}

      {/* Cổng sẵn sàng */}
      {(lobby || inGate) && (
        <section className="card grid gap-3 p-5">
          <h2 className="flex items-center gap-2 text-xl">
            <Play className="size-6" aria-hidden /> {tx("Cổng sẵn sàng")}{" "}
            {room.mode === "per_team" && room.current_part ? `– ${tx(PART_LABELS[room.current_part as ContestPart])}` : ""}
          </h2>
          <p>
            <Rich
              text={
                room.mode === "per_team"
                  ? tx("Sẵn sàng: <b>{n}</b> đội · Còn chờ: <b>{m}</b>", { n: r.gate.active, m: r.gate.missing.length })
                  : tx("Sẵn sàng: <b>{n}</b> chỗ · Còn chờ: <b>{m}</b>", { n: r.gate.active, m: r.gate.missing.length })
              }
            />
          </p>
          {r.gate.missing.length > 0 && (
            <ul className="grid gap-1 text-sm">
              {r.gate.missing.map((m) => {
                const t = teamOf(m.team_id);
                const seat = r.seats.find((s) => s.id === m.seat_id);
                return (
                  <li key={m.seat_id}>
                    {t.name}
                    {room.mode === "per_student" ? tx(" · chỗ {n}", { n: m.slot ?? "" }) : ""}: {tx(SEAT_STATUS[m.status].text)}
                    {m.status === "approved" && !m.ready ? tx(" – chưa bấm Sẵn sàng") : ""}
                    {room.mode === "per_team" && m.member === false ? tx(" – chưa chọn bạn thi phần này") : ""}
                    {seat?.student ? ` (${seat.student.full_name ?? seat.student.login_code})` : ""}
                  </li>
                );
              })}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={busy || r.gate.missing.length === 0}
              onClick={() => {
                const reason = ask("Lý do bỏ qua người / đội vắng (bắt buộc, ghi nhật ký):");
                if (reason) void act(() => skipAbsent(id, reason), tx("Đã bỏ qua – các chỗ / đội đó 0 điểm phần này."));
              }}
            >
              <SkipForward className="size-5" aria-hidden /> {tx("Bỏ qua người vắng")}
            </Button>
            <Button
              disabled={busy || !r.gate.can_start}
              onClick={() =>
                inGate
                  ? void act(() => partStart(id), tx("Đã mở phần – đếm ngược 5 giây, rồi bấm “Giao câu đầu”."))
                  : window.confirm(tx("Bắt đầu thi? Phòng sẽ KHOÁ – không nhận thêm ai.")) &&
                    void act(() => startRoom(id), tx("Đã bắt đầu – đếm ngược 5 giây."))
              }
            >
              <Play className="size-5" aria-hidden />{" "}
              {inGate ? tx("Mở {part}", { part: tx(PART_LABELS[(room.current_part ?? 1) as ContestPart]) }) : tx("Bắt đầu")}
            </Button>
          </div>
        </section>
      )}

      {/* Phòng chờ: từng đội */}
      <section className="grid gap-4">
        <h2 className="text-xl">{tx("Phòng chờ")}</h2>
        {r.teams.map((t) => {
          const c = TEAM_STYLES[t.color];
          const seats = r.seats.filter((s) => s.team_id === t.id);
          return (
            <div key={t.id} className="card overflow-hidden">
              <div className={`px-4 py-2 font-extrabold ${c.chip}`}>
                <span aria-hidden>{c.shape}</span> {t.name}
              </div>
              <ul className="divide-y divide-line">
                {seats.map((s) => (
                  <SeatRow
                    key={s.id}
                    s={s}
                    mode={room.mode}
                    lobby={lobby}
                    now={now}
                    busy={busy}
                    rejoin={rejoin[s.id]}
                    onApprove={() => void act(() => decideSeat(id, s.id, true))}
                    onReject={() => void act(() => decideSeat(id, s.id, false))}
                    onRemove={() => {
                      const reason = ask("Lý do mời ra khỏi phòng (bắt buộc):");
                      if (reason) void act(() => removeSeat(id, s.id, reason), tx("Đã mời ra – tài khoản bị chặn khỏi phòng này."));
                    }}
                    onRejoin={() =>
                      void act(async () => {
                        const code = await rejoinCode(id, s.id);
                        setRejoin((x) => ({ ...x, [s.id]: code }));
                      })
                    }
                    onConfirm={() => void act(() => confirmDevice(id, s.id), tx("Đã chuyển sang máy mới – máy cũ bị đẩy ra."))}
                    onReissue={() =>
                      void act(async () => {
                        const list = await reissueSeat(id, s.id);
                        setCodes(list);
                      }, tx("Đã cấp mã mới cho chỗ này – in phiếu ngay."))
                    }
                    onPart={(p) => void act(() => setSeatPart(id, s.id, p))}
                  />
                ))}
              </ul>
              {room.mode === "per_team" && (
                <div className="grid gap-2 border-t border-line p-4">
                  <p className="font-bold">{tx("Thành viên – ai thi phần nào (điểm ghi đúng người)")}</p>
                  <ul className="grid gap-2">
                    {t.members.map((m) => (
                      <li key={m.id} className="flex flex-wrap items-center justify-between gap-2">
                        <StudentLine s={m.student} nickname={m.nickname} />
                        <span className="flex items-center gap-2">
                          <span className="text-sm">{tx("{n} điểm", { n: m.points })}</span>
                          <select
                            className="min-h-11 rounded-2xl border-2 border-line bg-white px-3"
                            aria-label={tx("Phần của {name}", { name: m.nickname })}
                            value={m.part ?? ""}
                            disabled={busy || room.status === "finished" || room.status === "cancelled"}
                            onChange={(e) => void act(() => setMemberPart(id, m.id, e.target.value ? Number(e.target.value) : null))}
                          >
                            <option value="">{tx("Chưa thi phần nào")}</option>
                            {[1, 2, 3, 4].map((p) => (
                              <option key={p} value={p}>
                                {tx(PART_LABELS[p as ContestPart])}
                              </option>
                            ))}
                          </select>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Bị tạm chặn / bị mời ra */}
      {(r.blocked.length > 0 || r.banned.length > 0) && (
        <section className="card grid gap-3 p-5">
          {r.blocked.length > 0 && (
            <>
              <h2 className="flex items-center gap-2 text-xl">
                <ShieldOff className="size-6" aria-hidden /> {tx("Tạm chặn vì nhập sai mã nhiều lần")}
              </h2>
              <ul className="grid gap-2">
                {r.blocked.map((b) => (
                  <li key={b.student.user_id} className="flex flex-wrap items-center justify-between gap-2">
                    <StudentLine s={b.student} />
                    <span className="flex items-center gap-2 text-sm">
                      {tx("còn {n} phút", { n: Math.ceil(b.wait_seconds / 60) })}
                      <button
                        type="button"
                        className={smallBtn}
                        disabled={busy}
                        onClick={() => void act(() => unblockStudent(id, b.student.user_id), tx("Đã gỡ chặn."))}
                      >
                        {tx("Gỡ chặn")}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {r.banned.length > 0 && (
            <>
              <h2 className="text-lg">{tx("Đã mời ra (bị chặn khỏi phòng này)")}</h2>
              <ul className="grid gap-1 text-sm">
                {r.banned.map((b) => (
                  <li key={b.student.user_id}>
                    <StudentLine s={b.student} /> – {b.reason}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {/* Máy chiếu */}
      <section className="card grid gap-3 p-5">
        <h2 className="flex items-center gap-2 text-xl">
          <MonitorPlay className="size-6" aria-hidden /> {tx("Màn hình máy chiếu")}
        </h2>
        <p className="text-sm text-muted">{tx("Mã xem riêng: chỉ bảng điểm + biệt danh + tên đội; không vào phòng được; huỷ được bất cứ lúc nào.")}</p>
        {viewerLink && (
          <div className="grid gap-2 rounded-2xl bg-primary-soft p-3">
            <p className="text-sm font-bold">{tx("Đường dẫn chỉ hiện lần này – mở trên máy nối máy chiếu:")}</p>
            <code className="break-all">{viewerLink}</code>
            <button type="button" className={smallBtn} onClick={() => void navigator.clipboard?.writeText(viewerLink)}>
              <Copy className="size-4" aria-hidden /> {tx("Chép đường dẫn")}
            </button>
          </div>
        )}
        <div>
          <button
            type="button"
            className={smallBtn}
            disabled={busy || room.status === "cancelled"}
            onClick={() =>
              void act(async () => {
                const token = await createViewer(id, 6);
                setViewerLink(`${window.location.origin}/may-chieu#t=${token}`);
              })
            }
          >
            <MonitorPlay className="size-4" aria-hidden /> {tx("Tạo đường dẫn máy chiếu (6 giờ)")}
          </button>
        </div>
        {r.viewers.length > 0 && (
          <ul className="grid gap-1 text-sm">
            {r.viewers.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-2">
                {tx("Tạo {a} · hết hạn {b}", {
                  a: new Date(v.created_at).toLocaleTimeString(DATE_LOCALE[currentLang()]),
                  b: new Date(v.expires_at).toLocaleTimeString(DATE_LOCALE[currentLang()]),
                })}
                {v.revoked_at ? (
                  <Badge tone="danger">{tx("Đã huỷ")}</Badge>
                ) : (
                  <button
                    type="button"
                    className={smallBtn}
                    disabled={busy}
                    onClick={() => void act(() => revokeViewer(id, v.id), tx("Đã huỷ đường dẫn máy chiếu."))}
                  >
                    {tx("Huỷ")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {Object.keys(rejoin).length > 0 && (
        <Notice tone="info" title={tx("Mã vào lại (đọc cho học sinh – 10 phút, dùng 1 lần)")}>
          <ul>
            {Object.entries(rejoin).map(([sid, code]) => {
              const s = r.seats.find((x) => x.id === sid);
              return (
                <li key={sid}>
                  {s?.student?.full_name ?? s?.nickname}: <b className="font-mono text-lg tracking-widest">{code}</b>
                </li>
              );
            })}
          </ul>
        </Notice>
      )}

      <EventLog id={id} />
    </div>
  );
}

function SeatRow(p: {
  s: RoomSeat;
  mode: "per_student" | "per_team";
  lobby: boolean;
  now: number;
  busy: boolean;
  rejoin?: string;
  onApprove: () => void;
  onReject: () => void;
  onRemove: () => void;
  onRejoin: () => void;
  onConfirm: () => void;
  onReissue: () => void;
  onPart: (part: number) => void;
}) {
  const tx = useTx("thiDauGv");
  const { s } = p;
  const st = SEAT_STATUS[s.status];
  const stText = tx(st.text);
  return (
    <li className="grid gap-2 p-4 md:grid-cols-[8rem_1fr_auto] md:items-center">
      <div className="grid gap-1">
        <span className="font-bold">{p.mode === "per_team" ? tx("Máy đội") : tx("Chỗ {n}", { n: s.slot })}</span>
        {p.mode === "per_student" &&
          (p.lobby ? (
            <select
              className="min-h-10 rounded-xl border-2 border-line bg-white px-2 text-sm"
              aria-label={tx("Phần của chỗ {n}", { n: s.slot })}
              value={s.part ?? ""}
              disabled={p.busy}
              onChange={(e) => p.onPart(Number(e.target.value))}
            >
              {[1, 2, 3, 4].map((x) => (
                <option key={x} value={x}>
                  {tx("Phần {n}", { n: x })}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-sm">{s.part ? tx("Phần {n}", { n: s.part }) : ""}</span>
          ))}
      </div>
      <div className="grid gap-1">
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone={st.tone}>{stText}</Badge>
          {s.skipped && <Badge tone="warn">{tx("Bỏ qua")}</Badge>}
          {s.status === "approved" &&
            (s.ready ? (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-safe-ink">
                <CircleCheck className="size-4" aria-hidden /> {tx("Sẵn sàng")}
              </span>
            ) : (
              <span className="text-sm">{tx("Chưa sẵn sàng")}</span>
            ))}
          {(s.status === "approved" || s.status === "pending") && <span className="text-sm text-muted">{since(s.last_seen_at, p.now, tx)}</span>}
          {s.status === "open" && <span className="text-sm text-muted">{s.code_active ? tx("mã còn hiệu lực") : tx("mã hết hiệu lực")}</span>}
        </span>
        <StudentLine s={s.student} nickname={s.nickname} />
        {s.device_pending && (
          <span className="inline-flex items-center gap-1 text-sm font-bold text-danger-ink">
            <Smartphone className="size-4" aria-hidden /> {tx("Xin chuyển sang máy mới")}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        {s.status === "pending" && (
          <>
            <button type="button" className={smallBtn} disabled={p.busy} onClick={p.onApprove}>
              <UserCheck className="size-4" aria-hidden /> {tx("Cho vào")}
            </button>
            <button type="button" className={smallBtn} disabled={p.busy} onClick={p.onReject}>
              <UserX className="size-4" aria-hidden /> {tx("Từ chối")}
            </button>
          </>
        )}
        {s.status === "approved" && (
          <>
            {s.device_pending && (
              <button type="button" className={smallBtn} disabled={p.busy} onClick={p.onConfirm}>
                <Smartphone className="size-4" aria-hidden /> {tx("Xác nhận máy mới")}
              </button>
            )}
            <button type="button" className={smallBtn} disabled={p.busy} onClick={p.onRejoin}>
              <KeyRound className="size-4" aria-hidden /> {tx("Mã vào lại")}
            </button>
          </>
        )}
        {(s.status === "approved" || s.status === "pending") && (
          <button type="button" className={smallBtn} disabled={p.busy} onClick={p.onRemove}>
            <Ban className="size-4" aria-hidden /> {tx("Mời ra")}
          </button>
        )}
        {p.lobby && (s.status === "open" || s.status === "rejected" || s.status === "removed") && (
          <button type="button" className={smallBtn} disabled={p.busy} onClick={p.onReissue}>
            <RefreshCw className="size-4" aria-hidden /> {tx("Cấp mã mới")}
          </button>
        )}
      </div>
    </li>
  );
}

const ACTION_TEXT: Record<string, string> = {
  "room.create": "Tạo phòng",
  "room.start": "Bắt đầu thi",
  "room.cancel": "Huỷ phòng",
  "room.new_code": "Đổi mã phòng",
  "seat.claim": "Học sinh nhận chỗ",
  "seat.approve": "Cho vào",
  "seat.reject": "Từ chối",
  "seat.remove": "Mời ra",
  "seat.reissue": "Cấp lại mã chỗ",
  "seat.rejoin_code": "Cấp mã vào lại",
  "seat.rejoin_request": "Học sinh xin đổi máy",
  "seat.device_switch": "Chuyển sang máy mới",
  "seat.part": "Xếp phần cho chỗ",
  "member.part": "Chọn người thi phần",
  "attempt.unblock": "Gỡ chặn nhập sai",
  "viewer.create": "Tạo đường dẫn máy chiếu",
  "viewer.revoke": "Huỷ đường dẫn máy chiếu",
  "gate.skip": "Bỏ qua người vắng",
};

function EventLog({ id }: { id: string }) {
  const tx = useTx("thiDauGv");
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<RoomEvent[] | null>(null);
  useEffect(() => {
    if (!open) return;
    roomEvents(id)
      .then(setRows)
      .catch(() => setRows([]));
  }, [open, id]);
  return (
    <details className="card p-5" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer text-xl font-bold">{tx("Nhật ký điều hành")}</summary>
      {!rows ? (
        <Spinner />
      ) : (
        <ul className="mt-3 grid gap-1 text-sm">
          {rows.map((e) => (
            <li key={e.id}>
              {new Date(e.created_at).toLocaleString(DATE_LOCALE[currentLang()])} · <b>{e.actor ?? tx("Hệ thống")}</b> ·{" "}
              {ACTION_TEXT[e.action] ? tx(ACTION_TEXT[e.action]) : e.action}
              {e.reason ? ` – ${e.reason}` : ""}
            </li>
          ))}
          {rows.length === 0 && <li className="text-muted">{tx("Chưa có.")}</li>}
        </ul>
      )}
    </details>
  );
}
