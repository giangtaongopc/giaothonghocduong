// /choi-nhanh/vao?ma=123456 – vào phòng bằng mã 6 số (quét QR ra trang này) + biệt danh. Không cần đăng nhập.
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { DoorOpen } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { deviceId, JOIN_ERRORS, roomJoin, saveTicket } from "@/lib/quickApi";
import { SaveNotice } from "@/quick/SaveNotice";

export default function QuickJoin() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [code, setCode] = useState((params.get("ma") ?? "").replace(/\D/g, "").slice(0, 6));
  const [nick, setNick] = useState(profile?.display_name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) return setError("Mã phòng gồm 6 chữ số.");
    const n = nick.trim();
    if (n.length < 2 || n.length > 24) return setError(JOIN_ERRORS.nickname_invalid);
    setBusy(true);
    try {
      const r = await roomJoin(code, n, deviceId());
      if (!r.ok || !r.room_id || !r.ticket) return setError(JOIN_ERRORS[r.error ?? "invalid"]);
      saveTicket("player", r.room_id, r.ticket);
      navigate(`/choi-nhanh/p/${r.room_id}`, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chưa vào được phòng.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Vào phòng" intro="Nhập mã phòng trên màn hình chính và chọn một biệt danh." />
      <Container className="grid max-w-md gap-4 py-8">
        <SaveNotice />
        <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
          <label>
            <span className="mb-1 block font-bold">Mã phòng</span>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="off"
              className="min-h-14 w-full rounded-2xl border-2 border-line bg-white px-4 text-center font-mono text-3xl font-black tracking-[0.3em]"
            />
          </label>
          <label>
            <span className="mb-1 block font-bold">Biệt danh</span>
            <input
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              maxLength={24}
              autoComplete="nickname"
              className="min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4 text-lg"
            />
            <span className="mt-1 block text-sm text-muted">2–24 ký tự, không trùng với bạn khác trong phòng. Đừng dùng họ tên thật.</span>
          </label>
          {error && <Notice tone="warn">{error}</Notice>}
          <Button type="submit" size="lg" loading={busy}>
            <DoorOpen className="size-5" aria-hidden /> Vào phòng
          </Button>
        </form>
      </Container>
    </>
  );
}
