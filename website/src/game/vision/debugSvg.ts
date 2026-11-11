// ẢNH LỚP CHẨN ĐOÁN (sửa lỗi mô hình vùng mù – Việc 2): dùng chung cho scripts/vision_debug.ts và trang chuyên đề (?debug=1).
// Tô riêng từng lớp: thấy trực tiếp / qua gương chính / (dưới lớp đỏ) kênh tuỳ chọn nào cứu được ô / không thấy; vẽ mắt,
// mép táp-lô, bậu cửa, gương + hướng chỉnh, khung lưới; báo số ô mù chạm biên lưới.

import { buildScene } from "./scene";
import { meets, meetsIndirect, STATE, type GridSpec, type VisionMap } from "./trace";
import { PERSONS, type PersonId, type VehicleSpec } from "./specs";

const PX = 20;
export const DEBUG_COLOR = {
  direct: "#E8F5E9",
  main: "#90CAF9",
  wide: "#80DEEA",
  close: "#FFCC80",
  front: "#F8BBD0",
  camera: "#CE93D8",
  blind: "#E53935",
  body: "#455A64",
};

function rect(g: GridSpec, i: number, j: number, fill: string) {
  return `<rect x="${(20 + i * g.cell * PX).toFixed(1)}" y="${(70 + (g.nv - 1 - j) * g.cell * PX).toFixed(1)}" width="${(g.cell * PX + 0.3).toFixed(1)}" height="${(g.cell * PX + 0.3).toFixed(1)}" fill="${fill}"/>`;
}

function frame(spec: VehicleSpec, person: PersonId, g: GridSpec, cells: string[], title: string, extra: string[]) {
  const sc = buildScene(spec);
  const W = g.nu * g.cell * PX;
  const H = g.nv * g.cell * PX;
  const X = (u: number) => 20 + (u - g.u0) * PX;
  const Y = (v: number) => 70 + (g.v0 + g.nv * g.cell - v) * PX;
  const c = spec.cab;
  const o: string[] = [];
  for (const b of sc.occluders)
    o.push(
      `<rect x="${X(b.min[0])}" y="${Y(b.max[1])}" width="${(b.max[0] - b.min[0]) * PX}" height="${(b.max[1] - b.min[1]) * PX}" fill="none" stroke="#263238" stroke-width="1.5"/>`,
    );
  o.push(`<line x1="${X(-c.halfWidth.v)}" y1="${Y(-c.front.v)}" x2="${X(c.halfWidth.v)}" y2="${Y(-c.front.v)}" stroke="#000" stroke-width="3"/>`);
  o.push(`<text x="${X(c.halfWidth.v) + 4}" y="${Y(-c.front.v) - 4}" font-size="11">táp-lô ${c.dash.z.v} m</text>`);
  for (const [s, z] of [
    [-1, c.sideWindow.sillLeft.v],
    [1, c.sideWindow.sillRight.v],
  ] as const) {
    o.push(
      `<line x1="${X(s * c.halfWidth.v)}" y1="${Y(-c.front.v - c.pillarA.depth.v)}" x2="${X(s * c.halfWidth.v)}" y2="${Y(-c.sideWindow.back.v)}" stroke="#000" stroke-width="3"/>`,
    );
    o.push(`<text x="${X(s * c.halfWidth.v) + (s > 0 ? 4 : -78)}" y="${Y(-1.0)}" font-size="11">bậu ${s > 0 ? "phải" : "trái"} ${z} m</text>`);
  }
  o.push(
    `<circle cx="${X(sc.eyeCenter[0])}" cy="${Y(sc.eyeCenter[1])}" r="4" fill="#1B5E20"/><text x="${X(sc.eyeCenter[0]) - 30}" y="${Y(sc.eyeCenter[1]) + 16}" font-size="11">mắt ${sc.eyeCenter[2]} m</text>`,
  );
  for (const m of sc.mirrors) {
    const a = spec.mirrors.find((x) => x.id === m.id)!.aim;
    const len = 2.5 / Math.hypot(a[0], a[1]);
    o.push(`<circle cx="${X(m.center[0])}" cy="${Y(m.center[1])}" r="3.5" fill="#0D47A1"/>`);
    o.push(
      `<line x1="${X(m.center[0])}" y1="${Y(m.center[1])}" x2="${X(m.center[0] + a[0] * len)}" y2="${Y(m.center[1] + a[1] * len)}" stroke="#0D47A1" stroke-width="1.5" marker-end="url(#ar)"/>`,
    );
  }
  const FW = Math.max(W + 40, 720);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FW}" height="${H + 150}" font-family="system-ui,sans-serif">
<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#0D47A1"/></marker></defs>
<rect width="100%" height="100%" fill="#fff"/>
<text x="20" y="28" font-size="16" font-weight="700">${title}</text>
<text x="20" y="48" font-size="12" fill="#555">${spec.name} · ${PERSONS[person].name} · khung lưới ${(g.nu * g.cell).toFixed(1)} × ${(g.nv * g.cell).toFixed(1)} m</text>
${cells.join("")}
<rect x="20" y="70" width="${W}" height="${H}" fill="none" stroke="#999" stroke-dasharray="4 3"/>
${o.join("\n")}
${extra.map((t, k) => `<text x="20" y="${H + 92 + k * 16}" font-size="12">${t}</text>`).join("")}
</svg>`;
}

const LEGEND = Object.entries({
  "thấy trực tiếp": DEBUG_COLOR.direct,
  "gương chính": DEBUG_COLOR.main,
  "góc rộng": DEBUG_COLOR.wide,
  "quan sát gần": DEBUG_COLOR.close,
  "phía trước": DEBUG_COLOR.front,
  camera: DEBUG_COLOR.camera,
  "KHÔNG THẤY (cấu hình a)": DEBUG_COLOR.blind,
})
  .map(([k, v]) => `<tspan fill="${v}" font-size="14">■</tspan> ${k}`)
  .join("  ");

/** Lớp chẩn đoán từ bản đồ đầy đủ kênh (traceVision). */
export function debugSvg(spec: VehicleSpec, person: PersonId, map: VisionMap, title = "Lớp chẩn đoán"): { svg: string; edge: number } {
  const g = map.grid;
  const cells: string[] = [];
  let edge = 0;
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      const k = j * g.nu + i;
      if (map.body[k]) continue;
      const d = map.masks.direct[k];
      if (meets(d, map.nPoints, "macDinh")) {
        cells.push(rect(g, i, j, DEBUG_COLOR.direct));
        continue;
      }
      if (meetsIndirect(d | map.masks.main[k], map.nPoints, "macDinh")) {
        cells.push(rect(g, i, j, DEBUG_COLOR.main));
        continue;
      }
      if (i === 0 || j === 0 || i === g.nu - 1 || j === g.nv - 1) edge++;
      let saved = false;
      for (const ch of ["wide", "close", "front", "camera"] as const)
        if (meetsIndirect(d | map.masks.main[k] | map.masks[ch][k], map.nPoints, "macDinh")) {
          cells.push(rect(g, i, j, DEBUG_COLOR[ch]), rect(g, i, j, "rgba(229,57,53,0.55)"));
          saved = true;
          break;
        }
      if (!saved) cells.push(rect(g, i, j, DEBUG_COLOR.blind));
    }
  const svg = frame(spec, person, g, cells, title, [
    LEGEND,
    "Ô đỏ đậm: không kênh nào thấy. Ô đỏ nhạt có nền màu: mù với cấu hình (a) nhưng gương tuỳ chọn (màu nền) thấy được.",
    edge
      ? `Có ${edge} ô mù chạm biên lưới – sau đường mắt → mép sau kính cửa, ngoài phạm vi gương tối thiểu, vùng mù mở rộng ra ngoài khung tính.`
      : "Vùng mù khép kín trong lưới.",
  ]);
  return { svg, edge };
}

/** Lớp "trước" từ bảng trạng thái đã lưu (chỉ có trạng thái cuối). */
export function statesSvg(spec: VehicleSpec, person: PersonId, g: GridSpec, st: Uint8Array, title: string, note: string): string {
  const cells: string[] = [];
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      const s = st[j * g.nu + i];
      if (s === STATE.BODY) continue;
      cells.push(rect(g, i, j, s === STATE.BLIND ? DEBUG_COLOR.blind : s === STATE.DIRECT ? DEBUG_COLOR.direct : DEBUG_COLOR.main));
    }
  return frame(spec, person, g, cells, title, [LEGEND, note]);
}
