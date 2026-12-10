// /sa-hinh-a1/phong (và /sa-hinh-a1/vao/:ma từ QR / link): PHÒNG THI THỬ Sa hình nhiều người (migration 030).
// Tạo phòng (giám khảo, không cần đăng nhập) hoặc vào phòng bằng mã 6 số + biệt danh.
import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { DoorOpen, Flag } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { DRILLS, type DrillId } from "@/game/sahinh/course";
import { SA_JOIN_ERRORS, deviceId, saRoomCreate, saRoomJoin, saveRoomTicket } from "@/lib/saRoomApi";
import { SA_DISCLAIMER } from "./saHinhText";
import { useTx } from "@/i18n/tx";

const GAPS = [15, 20, 30, 45, 60];

export default function SaRoomHome() {
  const { ma } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const tx = useTx("saHinh");
  // tạo phòng
  const [drill, setDrill] = useState<DrillId>("ca-bai");
  const [assist, setAssist] = useState<"thi" | "luyen">("thi");
  const [gap, setGap] = useState(20);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);
  // vào phòng
  const [code, setCode] = useState((ma ?? "").replace(/\D/g, "").slice(0, 6));
  const [nick, setNick] = useState(profile?.display_name ?? "");
  const [joining, setJoining] = useState(false);
  const [joinErr, setJoinErr] = useState<string | null>(null);

  async function create() {
    setCreating(true);
    setCreateErr(null);
    try {
      const r = await saRoomCreate(deviceId(), drill, assist, gap);
      saveRoomTicket("host", r.room_id, r.host_ticket);
      navigate(`/sa-hinh-a1/phong/${r.room_id}/giam-khao`);
    } catch (e) {
      setCreateErr(e instanceof ApiError ? e.message : "Chưa tạo được phòng.");
    } finally {
      setCreating(false);
    }
  }

  async function join(e: FormEvent) {
    e.preventDefault();
    setJoinErr(null);
    if (code.length !== 6) return setJoinErr("Mã phòng gồm 6 chữ số.");
    const n = nick.trim();
    if (n.length < 2 || n.length > 24) return setJoinErr(SA_JOIN_ERRORS.nickname_invalid);
    setJoining(true);
    try {
      const r = await saRoomJoin(code, n, deviceId());
      if (!r.ok || !r.room_id || !r.ticket) return setJoinErr(SA_JOIN_ERRORS[r.error ?? "invalid"]);
      saveRoomTicket("player", r.room_id, r.ticket);
      navigate(`/sa-hinh-a1/p/${r.room_id}`, { replace: true });
    } catch (err) {
      setJoinErr(err instanceof ApiError ? err.message : "Chưa vào được phòng.");
    } finally {
      setJoining(false);
    }
  }

  const choice = (on: boolean) => `rounded-2xl border-2 px-3 py-2 text-left font-bold ${on ? "border-ink bg-primary-soft" : "border-line bg-white"}`;

  return (
    <>
      <PageHeader
        eyebrow={tx("Sa hình A1 · Thi thử nhiều người")}
        title={tx("Phòng thi thử sa hình")}
        intro={tx(
          "Giám khảo tạo phòng và chiếu mã lên màn hình. Thí sinh quét QR hoặc nhập mã, mỗi người chạy trên máy của mình, xuất phát lần lượt theo số báo danh. Không cần đăng nhập – ai đăng nhập thì kết quả được lưu vào tài khoản.",
        )}
      />
      <Container className="grid gap-6 py-8 lg:grid-cols-2">
        <section className="card grid content-start gap-4 p-6" aria-labelledby="vao-h">
          <h2 id="vao-h" className="flex items-center gap-2 text-xl">
            <DoorOpen className="size-6" aria-hidden /> {tx("Thí sinh: vào phòng")}
          </h2>
          <form onSubmit={join} className="grid gap-4" noValidate>
            <label>
              <span className="mb-1 block font-bold">{tx("Mã phòng")}</span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="off"
                className="min-h-14 w-full rounded-2xl border-2 border-line bg-white px-4 text-center font-mono text-3xl font-black tracking-[0.3em]"
              />
            </label>
            <label>
              <span className="mb-1 block font-bold">{tx("Biệt danh")}</span>
              <input
                value={nick}
                onChange={(e) => setNick(e.target.value)}
                maxLength={24}
                autoComplete="nickname"
                className="min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4 text-lg"
              />
            </label>
            {joinErr && <Notice tone="danger">{tx(joinErr)}</Notice>}
            <Button type="submit" size="lg" loading={joining}>
              {tx("Vào phòng")}
            </Button>
          </form>
        </section>

        <section className="card grid content-start gap-4 p-6" aria-labelledby="tao-h">
          <h2 id="tao-h" className="flex items-center gap-2 text-xl">
            <Flag className="size-6" aria-hidden /> {tx("Giám khảo: tạo phòng")}
          </h2>
          <fieldset className="grid gap-2">
            <legend className="mb-1 font-bold">{tx("Bài thi")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {DRILLS.map((d) => (
                <button key={d.id} type="button" aria-pressed={drill === d.id} onClick={() => setDrill(d.id)} className={choice(drill === d.id)}>
                  {tx(d.name)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="grid gap-2">
            <legend className="mb-1 font-bold">{tx("Mức")}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" aria-pressed={assist === "thi"} onClick={() => setAssist("thi")} className={choice(assist === "thi")}>
                {tx("Thi thật")} <span className="block text-sm font-normal text-muted">{tx("Không hỗ trợ – như bài thi")}</span>
              </button>
              <button type="button" aria-pressed={assist === "luyen"} onClick={() => setAssist("luyen")} className={choice(assist === "luyen")}>
                {tx("Luyện tập")} <span className="block text-sm font-normal text-muted">{tx("Hỗ trợ giữ thăng bằng, bám đường")}</span>
              </button>
            </div>
          </fieldset>
          <fieldset className="grid gap-2">
            <legend className="mb-1 font-bold">{tx("Hai thí sinh xuất phát cách nhau")}</legend>
            <div className="flex flex-wrap gap-2">
              {GAPS.map((g) => (
                <button key={g} type="button" aria-pressed={gap === g} onClick={() => setGap(g)} className={choice(gap === g)}>
                  {tx("{n} giây", { n: g })}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted">
              {tx("40 thí sinh, cách nhau {gap} giây: người cuối xuất phát sau khoảng {m} phút.", { gap, m: Math.ceil((39 * gap) / 60) })}
            </p>
          </fieldset>
          {createErr && <Notice tone="danger">{tx(createErr)}</Notice>}
          <Button size="lg" variant="secondary" onClick={() => void create()} loading={creating}>
            {tx("Tạo phòng")}
          </Button>
          <p className="text-xs text-muted">{tx("Màn hình giám khảo chỉ mở được trên trình duyệt đã tạo phòng – nên tạo trên máy nối máy chiếu.")}</p>
        </section>
        <p className="text-sm text-muted lg:col-span-2">{tx(SA_DISCLAIMER)}</p>
      </Container>
    </>
  );
}
