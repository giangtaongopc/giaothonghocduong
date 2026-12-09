// /choi-nhanh – cách chơi MẶC ĐỊNH (GĐ-C): chọn chế độ + số câu → chơi một mình ngay, hoặc tạo phòng mã 6 số cho cả lớp,
// hoặc nhập mã phòng để vào. Không cần đăng nhập (đăng nhập để lưu điểm).
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { DoorOpen, Play, Users } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { Turnstile, captchaEnabled } from "@/components/Turnstile";
import { ApiError } from "@/lib/api";
import { isDemoMode } from "@/lib/supabase";
import { deviceId, quickCatalog, roomCreate, saveTicket, soloStart, type QuickCatalog, type QuickCount, type QuickMode } from "@/lib/quickApi";
import { DIFFICULTIES, QUICK_MODES } from "@/quick/modes";
import { SaveNotice } from "@/quick/SaveNotice";
import { useTx } from "@/i18n/tx";

export default function QuickHome() {
  const navigate = useNavigate();
  const tx = useTx("choiNhanh");
  const [cat, setCat] = useState<QuickCatalog | null>(null);
  const [mode, setMode] = useState<QuickMode>("mixed");
  const [count, setCount] = useState<QuickCount>(10);
  const [difficulty, setDifficulty] = useState<number | null>(null);
  const [busy, setBusy] = useState<"solo" | "room" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) return;
    quickCatalog()
      .then(setCat)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Chưa tải được danh sách chế độ."));
  }, []);

  const enabled = (m: QuickMode) => cat?.modes.find((x) => x.mode === m)?.enabled ?? false;
  const countOf = (m: QuickMode) => {
    const x = cat?.modes.find((y) => y.mode === m);
    return x ? x.count : 0;
  };

  async function solo() {
    setBusy("solo");
    setError(null);
    try {
      const s = await soloStart(mode, count, deviceId(), difficulty, null);
      saveTicket("solo", s.session_id, s.ticket);
      navigate(`/choi-nhanh/mot-minh/${s.session_id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa bắt đầu được.");
      setBusy(null);
    }
  }

  async function room() {
    if (captchaEnabled && !token) return setError("Đợi ô xác minh “không phải người máy” hiện dấu tích nhé.");
    setBusy("room");
    setError(null);
    try {
      const r = await roomCreate({ mode, count, difficulty, tag: null, device_id: deviceId(), captcha_token: token });
      saveTicket("host", r.room_id, r.host_ticket);
      navigate(`/choi-nhanh/phong/${r.room_id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa tạo được phòng.");
      setBusy(null);
    }
  }

  function join(e: FormEvent) {
    e.preventDefault();
    const code = pin.replace(/\D/g, "");
    if (code.length !== 6) return setError("Mã phòng gồm 6 chữ số.");
    navigate(`/vao/${code}`);
  }

  return (
    <>
      <PageHeader title={tx("Chơi nhanh")} intro={tx("Chọn chủ đề, chơi ngay bằng câu hỏi đã được kiểm tra căn cứ pháp lý – một mình hoặc cùng cả lớp.")} />
      <Container className="grid max-w-4xl gap-6 py-8">
        <form onSubmit={join} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-1 block font-bold">{tx("Có mã phòng?")}</span>
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="off"
              placeholder={tx("6 chữ số")}
              aria-label={tx("Mã phòng 6 chữ số")}
              className="min-h-14 w-full rounded-2xl border-2 border-line bg-white px-4 text-center font-mono text-2xl font-black tracking-[0.3em]"
            />
          </label>
          <Button type="submit" size="lg">
            <DoorOpen className="size-5" aria-hidden /> {tx("Vào phòng")}
          </Button>
        </form>

        <SaveNotice />

        <section className="card grid gap-5 p-5" aria-labelledby="mode-head">
          <h2 id="mode-head" className="text-xl">
            {tx("1. Chọn chế độ")}
          </h2>
          {!cat && !error && !isDemoMode && <Spinner />}
          {isDemoMode && <Notice tone="info">{tx("Website chưa kết nối máy chủ (chế độ demo) nên chưa chơi được.")}</Notice>}
          <div role="radiogroup" aria-label={tx("Chế độ chơi")} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_MODES.map((m) => {
              const on = mode === m.mode;
              const ok = enabled(m.mode);
              return (
                <button
                  key={m.mode}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={!ok}
                  onClick={() => setMode(m.mode)}
                  className={`flex min-h-24 items-start gap-3 rounded-2xl border-2 p-4 text-left ${on ? "border-ink bg-primary-soft" : "border-line bg-white hover:bg-cream"} disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <m.icon className="mt-0.5 size-7 shrink-0" aria-hidden />
                  <span className="grid gap-1">
                    <span className="font-black">
                      {tx(m.title)}
                      {cat && !ok && <span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-xs font-bold">{tx("Sắp ra mắt")}</span>}
                    </span>
                    <span className="text-sm text-muted">{tx(m.desc)}</span>
                    {cat && ok && (
                      <span className="text-xs font-bold text-muted">
                        {countOf(m.mode) === null ? tx("Máy tự sinh – mỗi lượt một bộ mới") : tx("{n} câu trong kho", { n: countOf(m.mode) ?? 0 })}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset>
              <legend className="mb-2 font-bold">{tx("2. Số câu")}</legend>
              <div className="grid grid-cols-3 gap-2">
                {([5, 10, 20] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={count === n}
                    onClick={() => setCount(n)}
                    className={`min-h-12 rounded-2xl border-2 text-lg font-black ${count === n ? "border-ink bg-primary" : "border-line bg-white"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-bold">{tx("Độ khó")}</legend>
              <div className="grid grid-cols-4 gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    aria-pressed={difficulty === d.value}
                    onClick={() => setDifficulty(d.value)}
                    className={`min-h-12 rounded-2xl border-2 text-sm font-bold ${difficulty === d.value ? "border-ink bg-primary" : "border-line bg-white"}`}
                  >
                    {tx(d.label)}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {captchaEnabled && <Turnstile onToken={setToken} />}
          {error && <Notice tone="warn">{tx(error)}</Notice>}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" disabled={!cat || !enabled(mode) || busy !== null} loading={busy === "solo"} onClick={() => void solo()}>
              <Play className="size-5" aria-hidden /> {tx("Chơi một mình")}
            </Button>
            <Button size="lg" variant="secondary" disabled={!cat || !enabled(mode) || busy !== null} loading={busy === "room"} onClick={() => void room()}>
              <Users className="size-5" aria-hidden /> {tx("Tạo phòng cho cả lớp")}
            </Button>
          </div>
          <p className="text-sm text-muted">
            {tx("Tạo phòng: màn hình này thành màn hình chính (nên mở trên máy chiếu), mọi người vào bằng mã 6 số hoặc quét QR trên điện thoại.")}
          </p>
        </section>
      </Container>
    </>
  );
}
