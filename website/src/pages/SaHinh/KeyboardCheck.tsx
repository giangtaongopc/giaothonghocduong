// Màn KIỂM TRA BÀN PHÍM (đặc tả Sa hình A1 mục 2.2): bấm giữ cùng lúc từng tổ hợp sẽ dùng khi chạy; tổ hợp nào giữ đủ
// mà máy không nhận hết phím = bàn phím bị kẹt phím (ghosting). Cũng phát hiện bộ gõ tiếng Việt đang chặn phím.
import { useEffect, useRef, useState } from "react";
import { Check, Keyboard, X } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { SA_ENGINE_VERSION } from "@/game/sahinh/config";
import { GAME_CODES, KEYMAP, KEY_COMBOS, KEY_LABELS, comboCodes, comboMissing, looksLikeImeKey } from "@/game/sahinh/keyboard";
import { logTrial } from "@/lib/saHinhApi";
import { ImeWarning } from "./SaHinhLab";
import { SA_DISCLAIMER } from "./saHinhText";

const LABEL_BY_CODE: Record<string, string> = Object.fromEntries(
  (Object.keys(KEYMAP) as (keyof typeof KEYMAP)[]).map((a) => [KEYMAP[a], KEY_LABELS[a].key]),
);

type Result = { id: string; ok: boolean; missing: string[] };

export default function KeyboardCheck() {
  const [down, setDown] = useState<Set<string>>(new Set());
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [ime, setIme] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);
  const idRef = useRef(crypto.randomUUID());
  const combo = KEY_COMBOS[idx];
  const done = idx >= KEY_COMBOS.length;

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (looksLikeImeKey(e)) setIme(true);
      if (!GAME_CODES.has(e.code)) return;
      e.preventDefault();
      setDown((d) => new Set(d).add(e.code));
    };
    const ku = (e: KeyboardEvent) => {
      if (GAME_CODES.has(e.code)) e.preventDefault();
      setDown((d) => {
        const n = new Set(d);
        n.delete(e.code);
        return n;
      });
    };
    const blur = () => setDown(new Set());
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", blur);
    };
  }, []);

  // Giữ đủ cả tổ hợp → đạt, sang tổ hợp tiếp theo
  useEffect(() => {
    if (!combo || comboMissing(combo, down).length > 0) return;
    setResults((r) => [...r, { id: combo.id, ok: true, missing: [] }]);
    setIdx((i) => i + 1);
  }, [down, combo]);

  function markStuck() {
    if (!combo) return;
    setResults((r) => [...r, { id: combo.id, ok: false, missing: comboMissing(combo, down) }]);
    setIdx((i) => i + 1);
  }

  useEffect(() => {
    if (!done || saved !== null) return;
    void logTrial(idRef.current, "keyboard", {
      device: "keyboard",
      engine: SA_ENGINE_VERSION,
      kbPassed: results.filter((r) => r.ok).map((r) => r.id),
      kbFailed: results.filter((r) => !r.ok).map((r) => r.id),
      imeDetected: ime,
      screen: `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`,
    }).then(setSaved);
  }, [done, results, ime, saved]);

  const failed = results.filter((r) => !r.ok);
  return (
    <>
      <PageHeader eyebrow="Sa hình A1 · Bản thử" title="Kiểm tra bàn phím" intro="Bấm giữ CÙNG LÚC các phím của từng tổ hợp. Máy nhận đủ thì tự sang tổ hợp sau." />
      <Container className="grid max-w-3xl gap-6 py-8">
        {ime && <ImeWarning />}
        {!done ? (
          <section className="card grid gap-4 p-5" aria-live="polite">
            <p className="text-sm font-bold text-muted">
              Tổ hợp {idx + 1} / {KEY_COMBOS.length}
            </p>
            <h2 className="text-xl">{combo.label}</h2>
            <div className="flex flex-wrap gap-2">
              {comboCodes(combo).map((c) => (
                <span
                  key={c}
                  className={`inline-flex h-12 min-w-12 items-center justify-center rounded-xl border-2 border-b-4 px-3 font-mono text-lg font-bold ${down.has(c) ? "border-safe bg-safe-soft" : "border-ink/20 bg-white"}`}
                >
                  {LABEL_BY_CODE[c] ?? c}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted">Phím xanh = máy đã nhận. Đang nhận {down.size} phím.</p>
            <div>
              <Button variant="secondary" onClick={markStuck}>
                <X className="size-5" aria-hidden /> Tôi đang giữ đủ mà vẫn có phím chưa xanh
              </Button>
            </div>
          </section>
        ) : (
          <section className="card grid gap-3 p-5">
            <h2 className="text-xl">{failed.length === 0 ? "Bàn phím đạt – không kẹt phím" : `Có ${failed.length} tổ hợp bị kẹt phím`}</h2>
            <ul className="grid gap-1">
              {results.map((r) => {
                const c = KEY_COMBOS.find((x) => x.id === r.id)!;
                return (
                  <li key={r.id} className="flex items-center gap-2">
                    {r.ok ? <Check className="size-5 text-safe" aria-hidden /> : <X className="size-5 text-danger" aria-hidden />}
                    {c.label}
                    {!r.ok && r.missing.length > 0 && <span className="text-sm text-muted">– không nhận: {r.missing.map((m) => LABEL_BY_CODE[m] ?? m).join(", ")}</span>}
                  </li>
                );
              })}
            </ul>
            {failed.length > 0 && (
              <Notice tone="warn">Báo thầy cô số máy này. Bàn phím kẹt phím thì khi thi có thể không bấm được còi / xi nhan lúc đang ga và lái.</Notice>
            )}
            <p className="text-sm text-muted">{saved === null ? "Đang gửi kết quả ẩn danh…" : saved ? "Đã gửi kết quả ẩn danh." : "Chưa gửi được kết quả."}</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  idRef.current = crypto.randomUUID();
                  setResults([]);
                  setIdx(0);
                  setSaved(null);
                }}
              >
                Kiểm tra lại
              </Button>
              <LinkButton to="/sa-hinh-a1/thu?tb=ban-phim">
                <Keyboard className="size-5" aria-hidden /> Chạy thử bằng bàn phím
              </LinkButton>
            </div>
          </section>
        )}
        <p className="text-sm text-muted">{SA_DISCLAIMER}</p>
      </Container>
    </>
  );
}
