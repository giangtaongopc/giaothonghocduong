// HÌNH 2D NHÌN TỪ TRÊN (kiểu sa hình) của một cảnh Thuật toán E: các nhánh đường, vòng xuyến, biển QCVN 41 ở góc đường
// bên phải chiều đi vào, đèn tín hiệu, xe (chữ cái + tên), mũi tên hướng đi (quỹ đạo chuẩn của E). Thuần SVG.
import { useMemo } from "react";
import { cosD, exitOf, GEOM, sinD, trajectory, type Scene, type Vehicle } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { drawSign } from "@/signs/draw";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { useTx } from "@/i18n/tx";

const ROAD = 7; // bề rộng mặt đường (2 làn)
const LEN = 30;
const VIEW = 34;
const LIGHT: Record<string, string> = { xanh: "#1FA34A", do: "#D7262B", vang: "#F2C230", "vang-nhap-nhay": "#F2C230", tat: "#8A919E" };
const COLOR: Record<string, string> = {
  "xe-con": "#2D6CDF",
  "xe-tai": "#2E7D4F",
  "xe-khach": "#8E8A2E",
  "xe-buyt": "#8E8A2E",
  "mo-to": "#C0392B",
  "xe-gan-may": "#C0392B",
  "xe-dap": "#8E44AD",
  "xe-dap-dien": "#8E44AD",
  "xe-cong-an": "#2B3140",
  "xe-quan-su": "#4B5D2A",
  "xe-chua-chay": "#D7262B",
  "xe-cuu-thuong": "#F5F6F8",
};
const SIZE: Record<string, [number, number]> = {
  "xe-con": [4.2, 1.9],
  "xe-tai": [6.5, 2.3],
  "xe-khach": [7.5, 2.4],
  "xe-buyt": [7.5, 2.4],
  "mo-to": [2, 0.8],
  "xe-gan-may": [2, 0.8],
  "xe-dap": [1.8, 0.6],
  "xe-dap-dien": [1.8, 0.7],
  "xe-cong-an": [4.4, 1.9],
  "xe-quan-su": [6, 2.3],
  "xe-chua-chay": [7, 2.4],
  "xe-cuu-thuong": [5.2, 2.1],
};

const sx = (x: number) => x;
const sy = (y: number) => -y;

const signUrl = new Map<string, string>();
function signImage(code: string): string | null {
  if (!(code in QCVN41) || typeof document === "undefined") return null;
  let u = signUrl.get(code);
  if (!u) {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    drawSign(ctx, code as SignCode, 96);
    u = c.toDataURL();
    signUrl.set(code, u);
  }
  return u;
}

/** Vị trí đứng chờ của xe (đầu xe) trên nhánh vào: lùi theo hàng chờ, lệch sang phải. */
function standPose(scene: Scene, v: Vehicle) {
  const a = scene.arms.find((x) => x.id === v.arm)!.angle;
  const d = GEOM.R + 1 + (v.queue ?? 0) * 7.5 + (SIZE[v.kind]?.[0] ?? 4) / 2;
  const sameArm = scene.vehicles.filter((o) => o.arm === v.arm && (o.queue ?? 0) === (v.queue ?? 0));
  const side = sameArm.length > 1 ? (sameArm.indexOf(v) === 0 ? 1.0 : 2.6) : GEOM.lane;
  return { x: d * cosD(a) + side * cosD(a + 90), y: d * sinD(a) + side * sinD(a + 90), heading: a + 180 };
}

function ringPath(scene: Scene, v: Vehicle): string {
  const from = scene.arms.find((x) => x.id === v.arm)!.angle;
  const to = exitOf(scene, v).angle;
  const span = (((to - from) % 360) + 360) % 360 || 360;
  const r = 10;
  const pts: string[] = [];
  const steps = Math.max(6, Math.round(span / 8));
  pts.push(`M ${sx(16 * cosD(from) + GEOM.lane * cosD(from + 90))} ${sy(16 * sinD(from) + GEOM.lane * sinD(from + 90))}`);
  for (let i = 0; i <= steps; i++) {
    const a = from + 12 + ((span - 24) * i) / steps;
    pts.push(`L ${sx(r * cosD(a))} ${sy(r * sinD(a))}`);
  }
  pts.push(`L ${sx(16 * cosD(to) + GEOM.lane * cosD(to - 90))} ${sy(16 * sinD(to) + GEOM.lane * sinD(to - 90))}`);
  return pts.join(" ");
}

export function YieldDiagram({ scene, highlight, className }: { scene: Scene; highlight?: string | null; className?: string }) {
  const tx = useTx("nhuongDuong");
  const paths = useMemo(
    () =>
      scene.vehicles.map((v) => {
        if (scene.kind === "vong-xuyen") return { id: v.id, d: ringPath(scene, v) };
        const t = trajectory(scene, v);
        return { id: v.id, d: t.map((p, i) => `${i ? "L" : "M"} ${sx(p.x)} ${sy(p.y)}`).join(" ") };
      }),
    [scene],
  );
  return (
    <svg viewBox={`${-VIEW} ${-VIEW} ${2 * VIEW} ${2 * VIEW}`} className={className} role="img" aria-label={tx("Sơ đồ nút giao nhìn từ trên xuống")}>
      <defs>
        <marker id="yd-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#D7262B" />
        </marker>
      </defs>
      <rect x={-VIEW} y={-VIEW} width={2 * VIEW} height={2 * VIEW} fill="#9CC67A" />
      {/* các nhánh đường */}
      {scene.arms.map((a) => (
        <g key={a.id} transform={`rotate(${-a.angle})`}>
          <rect x={0} y={-ROAD / 2} width={LEN + 10} height={ROAD} fill="#5B6270" />
          <line x1={GEOM.R + 0.5} y1={0} x2={LEN + 10} y2={0} stroke="#F2C230" strokeWidth={0.25} strokeDasharray="2 2" />
          {/* vạch dừng (làn đi vào: phía y âm trong hệ đã xoay = bên phải chiều đi vào) */}
          <line x1={GEOM.R} y1={0.1} x2={GEOM.R} y2={ROAD / 2 - 0.2} stroke="#FFFFFF" strokeWidth={0.5} transform="scale(1,-1)" />
        </g>
      ))}
      <circle r={scene.kind === "vong-xuyen" ? 16 : ROAD / 2 + 1.5} fill="#5B6270" />
      {scene.kind === "vong-xuyen" && <circle r={7} fill="#9CC67A" stroke="#E8E4DA" strokeWidth={0.6} />}
      {/* biển + đèn ở góc bên phải chiều đi vào */}
      {scene.arms.map((a) => {
        const d = (scene.kind === "vong-xuyen" ? 17 : GEOM.R) + 3;
        const px = d * cosD(a.angle) + (ROAD / 2 + 2.2) * cosD(a.angle + 90);
        const py = d * sinD(a.angle) + (ROAD / 2 + 2.2) * sinD(a.angle + 90);
        const signs = (a.signs ?? []).map(signImage).filter((u): u is string => !!u);
        return (
          <g key={a.id}>
            {signs.map((u, i) => (
              <image key={i} href={u} x={sx(px) - 2.4 + i * 4.8} y={sy(py) - 2.4} width={4.8} height={4.8} />
            ))}
            {a.light && (
              <g transform={`translate(${sx(px) + (signs.length ? 5 : 0)} ${sy(py)})`}>
                <rect x={-1.3} y={-1.3} width={2.6} height={2.6} rx={0.6} fill="#111" />
                <circle r={0.9} fill={LIGHT[a.light]} />
              </g>
            )}
            {a.arrows && (
              // đèn mũi tên: ← ↑ → theo hướng nhìn của xe đi vào (xoay theo nhánh)
              <g transform={`translate(${sx(px) + (signs.length || a.light ? 5 : 0)} ${sy(py)}) rotate(${-(a.angle + 90)})`}>
                {(["trai", "thang", "phai"] as const).map((d, i) =>
                  a.arrows?.[d] ? (
                    <g key={d} transform={`translate(${(i - 1) * 2.6} 0)`}>
                      <rect x={-1.2} y={-1.2} width={2.4} height={2.4} rx={0.4} fill="#111" />
                      <path
                        d={
                          d === "thang"
                            ? "M0,-0.8 L0.7,0 L0.25,0 L0.25,0.8 L-0.25,0.8 L-0.25,0 L-0.7,0 z"
                            : d === "trai"
                              ? "M-0.8,0 L0,-0.7 L0,-0.25 L0.8,-0.25 L0.8,0.25 L0,0.25 L0,0.7 z"
                              : "M0.8,0 L0,-0.7 L0,-0.25 L-0.8,-0.25 L-0.8,0.25 L0,0.25 L0,0.7 z"
                        }
                        fill={LIGHT[a.arrows[d]!]}
                      />
                    </g>
                  ) : null,
                )}
              </g>
            )}
          </g>
        );
      })}
      {/* mũi tên hướng đi */}
      {paths.map((p) => (
        <path
          key={p.id}
          d={p.d}
          fill="none"
          stroke="#D7262B"
          strokeWidth={highlight === p.id ? 0.9 : 0.55}
          opacity={highlight && highlight !== p.id ? 0.35 : 0.95}
          markerEnd="url(#yd-arrow)"
        />
      ))}
      {/* xe */}
      {scene.vehicles.map((v) => {
        const p = standPose(scene, v);
        const [L, W] = SIZE[v.kind] ?? [4, 1.9];
        const letter = v.label.match(/\(([A-Z])\)/)?.[1] ?? v.label.slice(0, 1);
        return (
          <g key={v.id} transform={`translate(${sx(p.x)} ${sy(p.y)}) rotate(${-p.heading})`}>
            <rect x={-L / 2} y={-W / 2} width={L} height={W} rx={0.4} fill={COLOR[v.kind] ?? "#2D6CDF"} stroke="#111" strokeWidth={0.15} />
            {v.emergency && <rect x={L / 2 - 1.6} y={-W / 2} width={0.6} height={W} fill="#FF1E1E" />}
            <g transform={`rotate(${p.heading})`}>
              <circle r={1.5} fill="#FFFFFF" stroke="#111" strokeWidth={0.15} />
              <text textAnchor="middle" dominantBaseline="central" fontSize={2} fontWeight={800} fill="#111">
                {letter}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
