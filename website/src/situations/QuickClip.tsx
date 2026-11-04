// Cảnh 3D của câu "Tình huống 3D" trong Chơi nhanh (migration 044): dựng biến thể từ (mã tình huống, hạt giống máy chủ chọn)
// bằng Thuật toán A – mọi máy trong phòng ra cùng một cảnh. Đang đọc đề / trả lời: cảnh chạy tới lúc phải quyết định rồi
// dừng. Câu đã đóng: phát CÁCH XỬ LÝ ĐÚNG (lựa chọn an toàn) tới hết cảnh. Tải riêng (lazy) – câu khác không kéo three.js.
// SECURITY: hạt giống chỉ đổi cảnh, không đổi đáp án; đáp án vẫn do máy chủ chấm.
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { baseScenario } from "./content";
import { SituationScene, type CamMode, type SceneClock } from "./SituationScene";
import type { Situation } from "./types";
import { generateSituation } from "./variants";

function Driver({ clock, s, closed }: { clock: MutableRefObject<SceneClock>; s: Situation; closed: boolean }) {
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const c = clock.current;
    c.t = closed ? Math.min(s.duration, c.t + dt) : Math.min(s.decisionAt, c.t + dt);
  });
  return null;
}

export default function QuickClip({
  situation,
  seed,
  closed,
  title,
  safeText,
}: {
  situation: string;
  seed: number;
  closed: boolean;
  title: string;
  safeText?: string;
}) {
  const base = baseScenario(situation);
  // cùng hạt giống → cùng cảnh trên mọi máy; biến thể không qua được kiểm chứng → dùng cảnh gốc
  const s = useMemo(() => {
    if (!base) return null;
    const g = generateSituation(base, seed >>> 0);
    return g.ok ? g.situation : base;
  }, [base, seed]);
  const clock = useRef<SceneClock>({ t: 0 });
  const cam = useRef<CamMode>("follow");
  const mark = useRef<"none" | "near" | "crash">("none");
  const safe = s?.choices.find((c) => c.outcome === "safe") ?? null;
  // đóng câu: phát lại từ lúc quyết định với lựa chọn an toàn
  useEffect(() => {
    if (closed && s) clock.current.t = Math.min(clock.current.t, s.decisionAt);
  }, [closed, s]);
  if (!s) return null;
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#1F2A44]">
      <SafeCanvas
        className="absolute inset-0"
        fov={55}
        allowShadows={false}
        label={`Cảnh 3D tình huống: ${title}`}
        fallback={<p className="grid h-full place-items-center p-6 text-center text-white">Máy không hiển thị được 3D – đọc tình huống bên dưới rồi chọn.</p>}
      >
        <SituationScene situation={s} choice={closed ? safe : null} clock={clock} camMode={cam} mark={mark} />
        <Driver clock={clock} s={s} closed={closed} />
      </SafeCanvas>
      {closed && safe && (
        <p className="absolute inset-x-2 bottom-2 rounded-xl bg-white/90 px-3 py-1.5 text-sm font-bold text-ink">Cách xử lý an toàn: {safeText ?? safe.text}</p>
      )}
    </div>
  );
}
