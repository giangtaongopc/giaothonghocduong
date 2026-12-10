// /thi – học sinh vào phòng thi: tài khoản mã học sinh (là ai) + mã phòng + mã chỗ (có mặt trong phòng).
// QR trên phiếu chỗ ngồi mở /thi#p=<mã phòng>&c=<mã chỗ> (phần # không gửi lên máy chủ web); vẫn phải đăng nhập.

import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { DoorOpen, KeyRound, LogIn } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { deviceId, JOIN_ERRORS, joinRoom, normalizeCode, rejoinRoom, type JoinResult } from "@/lib/contestRoomsApi";
import { errText, field } from "@/pages/Admin/contest/shared";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

const PENDING_KEY = "tdm.contest.join";

/** Đọc mã từ QR (#p=…&c=…) rồi xoá khỏi thanh địa chỉ; giữ tạm trong phiên để qua bước đăng nhập. */
function readCodes(): { room: string; seat: string } {
  const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  let room = normalizeCode(h.get("p") ?? "");
  let seat = normalizeCode(h.get("c") ?? "");
  try {
    if (room || seat) {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({ room, seat }));
      history.replaceState(null, "", window.location.pathname);
    } else {
      const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "{}") as { room?: string; seat?: string };
      room = saved.room ?? "";
      seat = saved.seat ?? "";
    }
  } catch {
    /* bỏ qua */
  }
  return { room, seat };
}

export default function Join() {
  const tx = useTx("thiDau");
  return (
    <>
      <PageHeader
        eyebrow={tx("Chế độ thi đấu")}
        title={tx("Vào phòng thi")}
        intro={tx("Nhập mã phòng và mã chỗ ngồi trên phiếu thầy cô phát (hoặc quét mã QR).")}
      />
      <Container className="py-8">
        <JoinBody />
      </Container>
    </>
  );
}

function JoinBody() {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const tx = useTx("thiDau");
  const [init] = useState(readCodes);
  const [room, setRoom] = useState(init.room);
  const [seat, setSeat] = useState(init.seat);
  const [rejoin, setRejoin] = useState("");
  const [mode, setMode] = useState<"join" | "rejoin">("join");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<JoinResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (result?.ok && result.room_id) {
      try {
        sessionStorage.removeItem(PENDING_KEY);
      } catch {
        /* bỏ qua */
      }
      navigate(`/thi/phong/${result.room_id}`);
    }
  }, [result, navigate]);

  if (isDemoMode) return <Notice tone="info">{tx("Chế độ demo: phòng thi cần website kết nối máy chủ.")}</Notice>;
  if (loading) return <Spinner />;
  if (!user)
    return (
      <div className="card grid max-w-xl gap-4 p-6">
        <p>
          <Rich text={tx("Đăng nhập bằng <b>tài khoản mã học sinh</b> thầy cô đã cấp, rồi quay lại trang này (mã phòng / mã chỗ được giữ lại).")} />
        </p>
        <LinkButton to="/dang-nhap?from=/thi">
          <LogIn className="size-5" aria-hidden /> {tx("Đăng nhập học sinh")}
        </LinkButton>
      </div>
    );
  if (!profile?.login_code)
    return <Notice tone="warn">{tx("Phòng thi chỉ dành cho tài khoản mã học sinh do thầy cô cấp. Đăng xuất rồi đăng nhập bằng mã học sinh.")}</Notice>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const r = mode === "join" ? await joinRoom(room, seat, deviceId()) : await rejoinRoom(room, rejoin, deviceId());
      setResult(r);
      if (r.error === "need_rejoin") setMode("rejoin");
    } catch (err) {
      setError(tx(errText(err)));
    } finally {
      setBusy(false);
    }
  }

  const message = result && !result.ok && result.error ? tx(JOIN_ERRORS[result.error]) : null;
  return (
    <form onSubmit={(e) => void submit(e)} className="card grid max-w-xl gap-4 p-6">
      <p className="text-sm text-muted">
        {tx("Đang đăng nhập:")} <b>{profile.login_code}</b> ({profile.display_name})
      </p>
      <label className="grid gap-1 font-bold">
        {tx("Mã phòng")}
        <input
          className={`${field} font-mono text-xl tracking-widest uppercase`}
          value={room}
          onChange={(e) => setRoom(normalizeCode(e.target.value).slice(0, 6))}
          autoComplete="off"
          inputMode="text"
          required
          minLength={6}
          maxLength={6}
        />
      </label>
      {mode === "join" ? (
        <label className="grid gap-1 font-bold">
          {tx("Mã chỗ ngồi")}
          <input
            className={`${field} font-mono text-xl tracking-widest uppercase`}
            value={seat}
            onChange={(e) => setSeat(normalizeCode(e.target.value).slice(0, 8))}
            autoComplete="off"
            required
            minLength={8}
            maxLength={9}
            placeholder="ABCD-EFGH"
          />
        </label>
      ) : (
        <label className="grid gap-1 font-bold">
          {tx("Mã vào lại (thầy cô cấp khi đổi máy)")}
          <input
            className={`${field} font-mono text-xl tracking-widest uppercase`}
            value={rejoin}
            onChange={(e) => setRejoin(normalizeCode(e.target.value).slice(0, 6))}
            autoComplete="off"
            required
            minLength={6}
            maxLength={6}
          />
        </label>
      )}
      {message && (
        <Notice tone={result?.error === "need_rejoin" ? "info" : "warn"}>
          {message}
          {result?.error === "rate_limited" && result.wait_seconds ? " " + tx("(khoảng {n} phút)", { n: Math.ceil(result.wait_seconds / 60) }) : ""}
        </Notice>
      )}
      {error && <Notice tone="warn">{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>
          {mode === "join" ? <DoorOpen className="size-5" aria-hidden /> : <KeyRound className="size-5" aria-hidden />}
          {mode === "join" ? tx("Vào phòng") : tx("Chuyển sang máy này")}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setMode(mode === "join" ? "rejoin" : "join")}>
          {mode === "join" ? tx("Đổi máy? Dùng mã vào lại") : tx("Dùng mã chỗ ngồi")}
        </Button>
      </div>
      <p className="text-sm text-muted">{tx("Mã chỗ chỉ dùng được một lần và gắn với tài khoản của em. Nhập sai nhiều lần sẽ bị tạm chặn.")}</p>
    </form>
  );
}
