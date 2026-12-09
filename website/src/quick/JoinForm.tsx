// Form vào phòng Chơi nhanh: mã 6 số (có thể cố định) + biệt danh. Đã đăng nhập → tích "Dùng tên trong hồ sơ" thay cho
// gõ biệt danh. Dùng cho trang Vào phòng và nút "Tham gia trên máy này" của chủ phòng (giống "Join on this device").
import { useState, type FormEvent } from "react";
import { DoorOpen } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { deviceId, JOIN_ERRORS, roomJoin, saveTicket } from "@/lib/quickApi";
import { useTx } from "@/i18n/tx";

export function JoinForm({
  fixedCode,
  initialCode = "",
  submitLabel,
  onJoined,
}: {
  fixedCode?: string;
  initialCode?: string;
  submitLabel?: string;
  onJoined: (roomId: string) => void;
}) {
  const { profile } = useAuth();
  const tx = useTx("choiNhanh");
  const [code, setCode] = useState((fixedCode ?? initialCode).replace(/\D/g, "").slice(0, 6));
  const [useProfile, setUseProfile] = useState(!!profile?.display_name);
  const [nick, setNick] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const profileName = profile?.display_name ?? "";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) return setError(tx("Mã phòng gồm 6 chữ số."));
    const n = (useProfile && profileName ? profileName : nick).trim();
    if (n.length < 2 || n.length > 24) return setError(tx(JOIN_ERRORS.nickname_invalid));
    setBusy(true);
    try {
      const r = await roomJoin(code, n, deviceId());
      if (!r.ok || !r.room_id || !r.ticket) return setError(tx(JOIN_ERRORS[r.error ?? "invalid"]));
      saveTicket("player", r.room_id, r.ticket);
      onJoined(r.room_id);
    } catch (err) {
      setError(err instanceof ApiError ? tx(err.message) : tx("Chưa vào được phòng."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      {!fixedCode && (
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
      )}
      {profileName && (
        <label className="flex min-h-11 items-center gap-3 rounded-2xl bg-cream px-4 py-2">
          <input type="checkbox" checked={useProfile} onChange={(e) => setUseProfile(e.target.checked)} className="size-5" />
          <span>
            {tx("Dùng tên trong hồ sơ:")} <b>{profileName}</b>
          </span>
        </label>
      )}
      {(!useProfile || !profileName) && (
        <label>
          <span className="mb-1 block font-bold">{tx("Biệt danh")}</span>
          <input
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            maxLength={24}
            autoComplete="nickname"
            className="min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4 text-lg"
          />
          <span className="mt-1 block text-sm text-muted">{tx("2–24 ký tự, không trùng với bạn khác trong phòng. Đừng dùng họ tên thật.")}</span>
        </label>
      )}
      {error && <Notice tone="warn">{error}</Notice>}
      <Button type="submit" size="lg" loading={busy}>
        <DoorOpen className="size-5" aria-hidden /> {submitLabel ?? tx("Vào phòng")}
      </Button>
    </form>
  );
}
