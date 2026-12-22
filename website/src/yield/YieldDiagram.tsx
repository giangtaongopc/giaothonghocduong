// HÌNH 2D NHÌN TỪ TRÊN (kiểu sa hình) của một cảnh Thuật toán E: các nhánh đường, vòng xuyến, biển QCVN 41 ở góc đường
// bên phải chiều đi vào, đèn tín hiệu, xe (chữ cái + tên), mũi tên hướng đi (quỹ đạo chuẩn của E). Thuần SVG.
import { useMemo } from "react";
import { cosD, exitOf, GEOM, sinD, trajectory, type Scene, type Vehicle } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { drawSign } from "@/signs/draw";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { useTx } from "@/i18n/tx";
import { VehicleDrawing } from "@/vehicles3d/VehicleSvg";
import type { RoadVehicleId } from "@/content/roadVehicles";
import { colorOfKind, TOON } from "@/game/theme";
import { alongPath, mapProgress } from "./sim/arrow";
import type { SimResult } from "./sim/simulate";

const ROAD = 7; // bề rộng mặt đường (2 làn)
const LEN = 30;
const VIEW = 34;
const LIGHT: Record<string, string> = { xanh: "#1FA34A", do: "#D7262B", vang: "#F2C230", "vang-nhap-nhay": "#F2C230", tat: "#8A919E" };
/** Loại xe của Thuật toán E → hình xe vẽ tay (VehicleSvg). */
const DRAWING: Record<string, RoadVehicleId> = {
  "xe-con": "xe-con",
  "xe-tai": "xe-tai",
  "xe-khach": "xe-khach",
  "xe-buyt": "xe-buyt",
  "mo-to": "xe-mo-to",
  "xe-gan-may": "xe-gan-may",
  "xe-dap": "xe-dap",
  "xe-dap-dien": "xe-dap-dien",
  "xe-may-dien": "xe-may-dien",
  "xich-lo": "xich-lo",
  "xe-bon": "xe-bon",
  "xe-container": "xe-container",
  "xe-cong-an": "xe-cong-an",
  "xe-quan-su": "xe-quan-su",
  "xe-chua-chay": "xe-chua-chay",
  "xe-cuu-thuong": "xe-cuu-thuong",
};
/** Xe giữ màu thật (xe ưu tiên, xe đạp): không tô theo bảng màu. */
const OWN_COLOR = new Set(["xe-cong-an", "xe-quan-su", "xe-chua-chay", "xe-cuu-thuong", "xe-dap", "xe-dap-dien", "xich-lo"]);
/** Bề ngang hình xe trên sơ đồ (đơn vị sơ đồ ≈ m). */
const ICON_W: Record<string, number> = {
  "xe-container": 13,
  "xe-bon": 10,
  "xe-tai": 10,
  "xe-khach": 10.5,
  "xe-buyt": 10.5,
  "xe-quan-su": 10,
  "xe-chua-chay": 10,
};
const iconW = (kind: string) => ICON_W[kind] ?? (SIZE[kind] && SIZE[kind][0] < 3 ? 6.8 : 8);
/** Hình có chữ (xe buýt, xe ưu tiên…): không lật gương để chữ không bị ngược. */
const NO_FLIP = new Set(["xe-cong-an", "xe-quan-su", "xe-chua-chay", "xe-cuu-thuong", "xe-buyt", "xe-khach"]);
const SIZE: Record<string, [number, number]> = {
  "xe-con": [4.2, 1.9],
  "xe-tai": [6.5, 2.3],
  "xe-khach": [7.5, 2.4],
  "xe-buyt": [7.5, 2.4],
  "mo-to": [2, 0.8],
  "xe-gan-may": [2, 0.8],
  "xe-dap": [1.8, 0.6],
  "xe-dap-dien": [1.8, 0.7],
  "xe-may-dien": [1.9, 0.75],
  "xich-lo": [2.4, 1.2],
  "xe-bon": [7, 2.4],
  "xe-container": [10, 2.5],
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

function ringPath(scene: Scene, v: Vehicle): { x: number; y: number }[] {
  const from = scene.arms.find((x) => x.id === v.arm)!.angle;
  const to = exitOf(scene, v).angle;
  const span = (((to - from) % 360) + 360) % 360 || 360;
  const r = 10;
  const pts: { x: number; y: number }[] = [];
  const steps = Math.max(6, Math.round(span / 8));
  pts.push({ x: 16 * cosD(from) + GEOM.lane * cosD(from + 90), y: 16 * sinD(from) + GEOM.lane * sinD(from + 90) });
  for (let i = 0; i <= steps; i++) {
    const a = from + 12 + ((span - 24) * i) / steps;
    pts.push({ x: r * cosD(a), y: r * sinD(a) });
  }
  pts.push({ x: 16 * cosD(to) + GEOM.lane * cosD(to - 90), y: 16 * sinD(to) + GEOM.lane * sinD(to - 90) });
  return pts;
}

/**
 * `meView`: bản đồ nhỏ trong cảnh 3D – hình quạt vàng từ xe của BẠN theo hướng đang nhìn (`look`: độ, + trái, − phải) và
 * chữ "Bạn" dưới xe, để học sinh bấm Nhìn trái / phải vẫn biết mình đứng đâu, xe nào ở phía nào.
 * `run`: đang cho xe chạy – xe trên bản đồ đi theo xe trong cảnh, mũi tên mất dần theo xe.
 */
export function YieldDiagram({
  scene,
  highlight,
  className,
  meView,
  run,
}: {
  scene: Scene;
  highlight?: string | null;
  className?: string;
  meView?: { id: string; look: number } | null;
  run?: { result: SimResult; t: number } | null;
}) {
  const meV = meView ? scene.vehicles.find((v) => v.id === meView.id) : undefined;
  const tx = useTx("nhuongDuong");
  const paths = useMemo(
    () =>
      scene.vehicles.map((v) => {
        return { id: v.id, pts: scene.kind === "vong-xuyen" ? ringPath(scene, v) : trajectory(scene, v) };
      }),
    [scene],
  );
  const lineOf = (pts: { x: number; y: number }[]) => pts.map((p, i) => `${i ? "L" : "M"} ${sx(p.x)} ${sy(p.y)}`).join(" ");
  const progressOf = (id: string) => {
    const tr = run && run.result.status !== "khong-chay" ? run.result.tracks.find((x) => x.id === id) : undefined;
    return tr && run ? mapProgress(tr, run.result.dt, run.t) : null;
  };
  /** Chỗ của xe trên bản đồ: đứng chờ, hoặc đang chạy thì đi từ chỗ chờ vào mũi tên rồi đi thẳng ra khỏi hình. */
  const poseOf = (v: Vehicle) => {
    const stand = standPose(scene, v);
    const g = progressOf(v.id);
    if (!g) return stand;
    const at = alongPath(paths.find((p) => p.id === v.id)!.pts, g.along);
    if (g.along <= 0) return { ...stand, x: stand.x + (at.p.x - stand.x) * g.approach, y: stand.y + (at.p.y - stand.y) * g.approach };
    return { x: at.p.x + g.beyond * cosD(at.heading), y: at.p.y + g.beyond * sinD(at.heading), heading: at.heading };
  };
  const mePose = meV ? poseOf(meV) : null;
  return (
    <svg viewBox={`${-VIEW} ${-VIEW} ${2 * VIEW} ${2 * VIEW}`} className={className} role="img" aria-label={tx("Sơ đồ nút giao nhìn từ trên xuống")}>
      <defs>
        <marker id="yd-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#D7262B" />
        </marker>
      </defs>
      <rect x={-VIEW} y={-VIEW} width={2 * VIEW} height={2 * VIEW} fill={TOON.grass} />
      {/* các nhánh đường */}
      {scene.arms.map((a) => (
        <g key={a.id} transform={`rotate(${-a.angle})`}>
          <rect x={0} y={-ROAD / 2} width={LEN + 10} height={ROAD} fill={TOON.asphalt} />
          <line x1={GEOM.R + 0.5} y1={0} x2={LEN + 10} y2={0} stroke={TOON.lineYellow} strokeWidth={0.3} strokeDasharray="2 2" />
          {/* vạch dừng (làn đi vào: phía y âm trong hệ đã xoay = bên phải chiều đi vào) */}
          <line x1={GEOM.R} y1={0.1} x2={GEOM.R} y2={ROAD / 2 - 0.2} stroke="#FFFFFF" strokeWidth={0.5} transform="scale(1,-1)" />
        </g>
      ))}
      <circle r={scene.kind === "vong-xuyen" ? 16 : ROAD / 2 + 1.5} fill={TOON.asphalt} />
      {scene.kind === "vong-xuyen" && <circle r={7} fill={TOON.grass} stroke="#E8E4DA" strokeWidth={0.6} />}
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
      {/* hình quạt tầm nhìn của bạn */}
      {mePose && meView && (
        <path
          d={(() => {
            const h = mePose.heading + meView.look;
            const r = 26;
            const pts = [-38, -19, 0, 19, 38].map((d) => `L ${sx(mePose.x + r * cosD(h + d))} ${sy(mePose.y + r * sinD(h + d))}`);
            return `M ${sx(mePose.x)} ${sy(mePose.y)} ${pts.join(" ")} Z`;
          })()}
          fill="#FFC20E"
          opacity={0.38}
          stroke="#FFC20E"
          strokeWidth={0.4}
        />
      )}
      {/* mũi tên hướng đi */}
      {paths.map((p) => {
        const along = progressOf(p.id)?.along ?? 0;
        if (along >= 1) return null;
        return (
          <path
            key={p.id}
            d={lineOf(along > 0 ? alongPath(p.pts, along).rest : p.pts)}
            fill="none"
            stroke="#D7262B"
            strokeWidth={highlight === p.id ? 0.9 : 0.55}
            opacity={highlight && highlight !== p.id ? 0.35 : 0.95}
            markerEnd="url(#yd-arrow)"
          />
        );
      })}
      {/* xe: hình xe vẽ tay (nhìn ngang, đầu xe quay theo chiều đi trên màn hình) + nhãn bong bóng phía trên */}
      {scene.vehicles.map((v) => {
        const p = poseOf(v);
        const letter = v.label.match(/\(([A-Z])\)/)?.[1] ?? v.label.slice(0, 1);
        const w = iconW(v.kind);
        const h = w * 0.6;
        // hai xe đứng cạnh nhau cùng hàng: tách hình sang hai bên theo màn hình để không chồng lên nhau
        const pair = scene.vehicles.filter((o) => o.arm === v.arm && (o.queue ?? 0) === (v.queue ?? 0));
        const nudge = pair.length > 1 ? (pair.indexOf(v) === 0 ? -1 : 1) * (w * 0.32) : 0;
        const cx = sx(p.x) + nudge;
        const cy = sy(p.y);
        const flip = !NO_FLIP.has(v.kind) && Math.cos((p.heading * Math.PI) / 180) < -0.2;
        const tone = v.emergency ? "#B42318" : highlight === v.id ? "#1B7A35" : "#1F2A44";
        const top = cy - h * 0.55;
        return (
          <g key={v.id} opacity={highlight && highlight !== v.id ? 0.75 : 1}>
            <g transform={`translate(${cx - w / 2} ${cy - h / 2}) scale(${w / 200} ${h / 120})${flip ? " translate(200 0) scale(-1 1)" : ""}`}>
              <VehicleDrawing id={DRAWING[v.kind] ?? "xe-con"} tint={OWN_COLOR.has(v.kind) ? undefined : colorOfKind(v.kind)} />
            </g>
            <g transform={`translate(${cx} ${top - 2.1})`}>
              <path
                d="M-0.3,-3.2 h0.6 a1.6,1.6 0 0 1 1.6,1.6 v1.2 a1.6,1.6 0 0 1 -1.6,1.6 L0,2.3 L-0.3,1.2 a1.6,1.6 0 0 1 -1.6,-1.6 v-1.2 a1.6,1.6 0 0 1 1.6,-1.6 z"
                fill={tone}
                stroke="#FFFFFF"
                strokeWidth={0.3}
                strokeLinejoin="round"
              />
              <text y={-1} textAnchor="middle" dominantBaseline="central" fontSize={2.3} fontWeight={800} fill="#FFFFFF">
                {letter}
              </text>
            </g>
            {meV?.id === v.id && (
              <g transform={`translate(${cx} ${cy + h * 0.55 + 2.4})`}>
                <rect x={-4.2} y={-1.9} width={8.4} height={3.8} rx={1.9} fill="#FFC20E" stroke="#1F2A44" strokeWidth={0.3} />
                <text textAnchor="middle" dominantBaseline="central" fontSize={2.5} fontWeight={800} fill="#1F2A44">
                  {tx("Bạn")}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
