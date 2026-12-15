// Cảnh minh hoạ 2D (nhìn từ trên xuống) cho tình huống BM001: xe máy tránh ô tô đỗ mà không quan sát phía sau.
// Hình học thuần, không ngẫu nhiên: vị trí các xe là hàm của thời điểm t (0..1); vùng đỏ là phần phía sau người lái xe máy mà họ không nhìn thấy
// khi không quay đầu/không nhìn gương. Đây là hình minh hoạ giáo dục, số đo là giả định để dựng hình, chưa có nguồn đo.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

const Canh3D = lazy(() => import("./CanhMinhHoa3D").then((m) => ({ default: m.CanhMinhHoa3D })));
const W = 360;
const H = 520;
const LANE_X = [150, 230]; // tâm làn phải (xe đỗ sát lề, xe máy) và làn trái
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number, a: number, b: number) => Math.min(b, Math.max(a, t));

/** Xe máy: chạy từ dưới lên, đến gần xe đỗ thì lách sang làn trái (t từ 0,35 đến 0,65). */
export function viTriXeMay(t: number) {
  const y = lerp(470, 60, t);
  const x = lerp(LANE_X[0], LANE_X[1], ease(clamp((t - 0.35) / 0.3, 0, 1)));
  const lech = Math.atan2(LANE_X[1] - LANE_X[0], 90) * (t > 0.35 && t < 0.65 ? 1 : 0);
  return { x, y, lech };
}
/** Ô tô phía sau: ở làn trái, nhanh hơn xe máy, bắt kịp đúng lúc xe máy lách sang. */
export function viTriOTo(t: number) {
  return { x: LANE_X[1], y: lerp(560, 150, t) };
}

export function CanhMinhHoa() {
  const [t, setT] = useState(0);
  const [chay, setChay] = useState(false);
  const [che3d, setChe3d] = useState(true);
  const raf = useRef(0);
  useEffect(() => {
    if (!chay) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => {
        const n = v + dt / 8;
        if (n >= 1) {
          setChay(false);
          return 1;
        }
        return n;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [chay]);

  const m = viTriXeMay(t);
  const c = viTriOTo(t);
  const gap = c.y - m.y; // >0: ô tô nằm sau xe máy (phía dưới hình)
  const nguyHiem = t > 0.4 && t < 0.7 && gap > 0 && gap < 160;
  // Vùng khuất: hình quạt rộng ±70° phía sau người lái (không nhìn thấy khi mắt hướng phía trước), dài 150.
  const R = 150;
  const a = (70 * Math.PI) / 180;
  const quat = `M ${m.x} ${m.y + 14} L ${m.x + R * Math.sin(a)} ${m.y + 14 + R * Math.cos(a)} A ${R} ${R} 0 0 1 ${m.x - R * Math.sin(a)} ${m.y + 14 + R * Math.cos(a)} Z`;

  return (
    <figure>
      <div className="mb-2 flex gap-2" role="group" aria-label="Kiểu hình">
        {[
          [true, "3D"],
          [false, "2D nhìn từ trên"],
        ].map(([v, n]) => (
          <button
            key={String(v)}
            type="button"
            aria-pressed={che3d === v}
            onClick={() => setChe3d(v as boolean)}
            className={"min-h-11 rounded-full border-2 px-4 font-bold " + (che3d === v ? "border-primary bg-primary/10" : "border-line bg-white")}
          >
            {n as string}
          </button>
        ))}
      </div>
      {che3d ? (
        <Suspense fallback={<p className="p-4 text-muted">Đang tải cảnh 3D…</p>}>
          <Canh3D t={t} />
        </Suspense>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Xe máy lách sang làn trái để tránh ô tô đỗ trong khi ô tô phía sau đang đến gần"
          className="w-full max-w-md rounded-2xl border-2 border-line bg-[#d9d6cc]"
        >
          <rect x="100" y="0" width="200" height={H} fill="#5b5f66" />
          <line x1="200" y1="0" x2="200" y2={H} stroke="#fff" strokeWidth="3" strokeDasharray="18 14" />
          <rect x="60" y="0" width="40" height={H} fill="#bdb8a8" />
          <rect x="300" y="0" width="40" height={H} fill="#bdb8a8" />
          {/* ô tô đỗ sát lề phải */}
          <rect x="112" y="200" width="56" height="110" rx="12" fill="#c0392b" />
          <rect x="120" y="222" width="40" height="22" rx="4" fill="#f4e9d8" opacity=".7" />
          <text x="140" y="332" textAnchor="middle" fontSize="12" fill="#222">
            Ô tô đỗ
          </text>
          {/* vùng khuất */}
          <path d={quat} fill="#e11d48" opacity={nguyHiem ? 0.4 : 0.22} />
          {/* ô tô phía sau */}
          <rect x={c.x - 24} y={c.y - 48} width="48" height="96" rx="12" fill="#2563eb" />
          <rect x={c.x - 16} y={c.y - 30} width="32" height="20" rx="4" fill="#f4e9d8" opacity=".7" />
          <text x={c.x} y={c.y + 66} textAnchor="middle" fontSize="12" fill="#222">
            Ô tô phía sau
          </text>
          {/* xe máy */}
          <g transform={`translate(${m.x} ${m.y}) rotate(${(m.lech * 180) / Math.PI})`}>
            <rect x="-7" y="-26" width="14" height="52" rx="6" fill="#111" />
            <circle cx="0" cy="0" r="9" fill="#f59e0b" />
          </g>
          <text x={m.x} y={m.y - 36} textAnchor="middle" fontSize="12" fill="#222">
            Xe máy
          </text>
          {nguyHiem && (
            <text x="200" y="40" textAnchor="middle" fontSize="15" fontWeight="700" fill="#b91c1c">
              Nguy cơ va chạm: không thấy xe phía sau!
            </text>
          )}
        </svg>
      )}
      <figcaption className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setChay((v) => !v)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line bg-white px-4 font-bold hover:border-primary"
        >
          {chay ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />} {chay ? "Tạm dừng" : "Chạy"}
        </button>
        <button
          type="button"
          onClick={() => {
            setChay(false);
            setT(0);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line bg-white px-4 font-bold hover:border-primary"
        >
          <RotateCcw className="size-5" aria-hidden /> Làm lại
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.005}
          value={t}
          onChange={(e) => {
            setChay(false);
            setT(Number(e.target.value));
          }}
          aria-label="Tiến trình tình huống"
          className="min-w-40 flex-1"
        />
        <p className="w-full text-[15px] text-muted">
          Vùng đỏ là phía sau người lái xe máy mà họ không nhìn thấy nếu không quay đầu hoặc không nhìn gương. Hình minh hoạ, kích thước chỉ để dựng hình.
        </p>
      </figcaption>
    </figure>
  );
}
