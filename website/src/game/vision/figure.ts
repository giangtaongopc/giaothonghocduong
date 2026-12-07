// HÌNH CHO THUYẾT MINH (GĐ6 – đặc tả mục 9): mỗi xe một hình nhìn từ trên xuống, cấu hình gương chuẩn, người đi xe máy.
// Vẽ từ dữ liệu tính sẵn (VisionTable) + bảng thông số (specs) – không số nào vẽ tay. SVG thuần (chuỗi), dùng chung cho
// script xuất hình (scripts/vision_figures.ts).

import type { ZoneId } from "../logic/blindZone";
import { PERSONS, VISION_VEHICLES, type MirrorSetup, type PersonId, type VisionVehicleId } from "./specs";
import { STATE } from "./trace";
import { STANDARD_SETUP, zonesForFile, type VisionTable } from "./visionData";

const ZONE_NAME: Record<ZoneId, string> = { FRONT: "Phía trước", RIGHT: "Bên phải", LEFT: "Bên trái", REAR: "Phía sau" };
const fmtVi = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export interface FigureOptions {
  person?: PersonId;
  setup?: MirrorSetup;
  /** điểm ảnh mỗi mét */
  px?: number;
  /** Đường viền CHÍNH XÁC theo từng ô lưới (chế độ "Chi tiết") thay cho đa giác đã làm mượt (mặc định). */
  exact?: boolean;
  /** Tô lớp "chỉ thấy qua gương / camera" (mặc định có). */
  mirrorLayer?: boolean;
  /** Dịch câu chữ (đa ngôn ngữ MT-015); mặc định giữ tiếng Việt. {tên} trong câu được điền từ vars. */
  tx?: (s: string, vars?: Record<string, string | number>) => string;
  /** Định dạng số diện tích (1 chữ số thập phân); mặc định kiểu Việt Nam "12,5". */
  fmt?: (x: number) => string;
}

export function figureSvg(id: VisionVehicleId, t: VisionTable, opt: FigureOptions = {}): string {
  const person = opt.person ?? "xe-may";
  const setup = opt.setup ?? STANDARD_SETUP;
  const px = opt.px ?? 22;
  const tx = opt.tx ?? ((s: string, v?: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (v && k in v ? String(v[k]) : m)));
  const fmt = opt.fmt ?? fmtVi;
  const spec = VISION_VEHICLES[id];
  const g = t.grid;
  const st = t.states(person, setup);
  const W = g.nu * g.cell * px;
  const H = g.nv * g.cell * px;
  const top = 92; // tiêu đề
  const bottom = 132; // chú giải
  const pad = 24;
  const FW = Math.max(W + 2 * pad, 760);
  /** lề trái của khung bản đồ (căn giữa khi hình rộng hơn bản đồ) */
  const ox = (FW - W) / 2;
  const X = (u: number) => ox + (u - g.u0) * px;
  const Y = (v: number) => top + (g.v0 + g.nv * g.cell - v) * px;
  const parts: string[] = [];

  // lưới 5 m
  for (let u = Math.ceil(g.u0 / 5) * 5; u <= g.u0 + g.nu * g.cell; u += 5)
    parts.push(`<line x1="${X(u)}" y1="${top}" x2="${X(u)}" y2="${top + H}" stroke="#E5E9F0"/>`);
  for (let v = Math.ceil(g.v0 / 5) * 5; v <= g.v0 + g.nv * g.cell; v += 5)
    parts.push(`<line x1="${ox}" y1="${Y(v)}" x2="${ox + W}" y2="${Y(v)}" stroke="#E5E9F0"/>`);

  // ô chỉ thấy qua gương (xanh nhạt) – gộp theo hàng
  const cw = g.cell * px;
  for (let j = 0; j < g.nv && opt.mirrorLayer !== false; j++) {
    let i = 0;
    while (i < g.nu) {
      const s = st[j * g.nu + i];
      let k = i + 1;
      while (k < g.nu && st[j * g.nu + k] === s) k++;
      if (s === STATE.MIRROR || s === STATE.CAMERA)
        parts.push(
          `<rect x="${X(g.u0 + i * g.cell).toFixed(1)}" y="${Y(g.v0 + (j + 1) * g.cell).toFixed(1)}" width="${((k - i) * cw + 0.4).toFixed(1)}" height="${(cw + 0.4).toFixed(1)}" fill="${s === STATE.MIRROR ? "#CFE0FF" : "#E4D7FF"}"/>`,
        );
      i = k;
    }
  }

  // vùng mù: đường viền ô (không rút gọn), tô chẵn-lẻ
  const areas = t.zoneAreas(person, setup);
  // cùng đa giác đã làm mượt như trên trang web (zonesForFile: bỏ bóng cột kính phía trước, bo viền lệch diện tích < 1%)
  const zoneShapes = opt.exact
    ? t.zoneLoops(person, setup).map((z) => ({ zone: z.zone, loops: z.loops }))
    : zonesForFile(t, person, setup, 0.12).map((z) => ({ zone: z.zone, loops: [...z.outer, ...z.holes] }));
  for (const { zone, loops } of zoneShapes) {
    const d = loops.map((l) => `M${l.map((p) => `${X(p.u).toFixed(1)},${Y(p.v).toFixed(1)}`).join("L")}Z`).join("");
    parts.push(`<path d="${d}" fill="#E5383B" fill-opacity="0.62" fill-rule="evenodd" stroke="#B42318" stroke-width="1.2" data-zone="${zone}"/>`);
  }

  // thân xe: cabin + thân sau / rơ moóc (khung xe thẳng hàng), mắt tài xế, gương chính
  const c = spec.cab;
  const L = spec.dims.length.v;
  const bw = spec.body.width.v / 2;
  const hw = c.halfWidth.v;
  const rect = (u0: number, v0: number, u1: number, v1: number, fill: string) =>
    `<rect x="${X(u0)}" y="${Y(v1)}" width="${(u1 - u0) * px}" height="${(v1 - v0) * px}" rx="3" fill="${fill}" stroke="#1F2A44" stroke-width="1.5"/>`;
  const bodyFront = spec.articulated && spec.kinematics.kingpinBack ? spec.kinematics.kingpinBack.v - 1.2 : c.back.v + 0.15;
  parts.push(rect(-bw, -L, bw, -bodyFront, "#E9EDF2"));
  parts.push(rect(-hw, -c.back.v, hw, -c.front.v, "#FFC20E"));
  // kính chắn gió
  parts.push(`<rect x="${X(-hw + c.pillarA.width.v)}" y="${Y(-c.front.v) - 4}" width="${(2 * hw - 2 * c.pillarA.width.v) * px}" height="5" fill="#1F2A44"/>`);
  const [eu, ev] = [spec.eye.center[0].v, spec.eye.center[1].v];
  parts.push(`<circle cx="${X(eu)}" cy="${Y(ev)}" r="5" fill="#16A34A" stroke="#fff" stroke-width="1.5"/>`);
  for (const m of spec.mirrors) {
    const used = m.cls === "main" || setup !== "a";
    if (!used) continue;
    const mu = m.center[0].v;
    const mv = m.center[1].v;
    parts.push(`<line x1="${X(Math.sign(mu) * hw)}" y1="${Y(mv)}" x2="${X(mu)}" y2="${Y(mv)}" stroke="#1F2A44" stroke-width="2"/>`);
    parts.push(`<rect x="${X(mu) - 4}" y="${Y(mv) - 7}" width="8" height="14" rx="2" fill="#4B6BD6" stroke="#1F2A44"/>`);
  }

  // nhãn diện tích từng vùng
  const labelAt: Record<ZoneId, [number, number]> = {
    FRONT: [0, Math.min(3.5, g.v0 + g.nv * g.cell - 1.5)],
    RIGHT: [bw + 4.5, -L * 0.45],
    LEFT: [-bw - 4.5, -L * 0.45],
    REAR: [0, -L - 4],
  };
  for (const z of Object.keys(ZONE_NAME) as ZoneId[]) {
    if (areas[z] < 0.05) continue;
    const [u, v] = labelAt[z];
    parts.push(
      `<g font-family="'Be Vietnam Pro',system-ui,sans-serif" text-anchor="middle"><rect x="${X(u) - 52}" y="${Y(v) - 17}" width="104" height="36" rx="8" fill="#fff" fill-opacity="0.92" stroke="#B42318"/><text x="${X(u)}" y="${Y(v) - 2}" font-size="12" font-weight="700" fill="#1F2A44">${esc(tx(ZONE_NAME[z]))}</text><text x="${X(u)}" y="${Y(v) + 13}" font-size="12" fill="#B42318">${fmt(areas[z])} m²</text></g>`,
    );
  }

  // tiêu đề, chú giải, thước
  const total = Object.values(areas).reduce((a, b) => a + b, 0);
  const setupText = setup === "a" ? tx("2 gương chính – mức bắt buộc theo QCVN 09:2024/BGTVT Phụ lục C") : tx("cấu hình gương ({cauHinh})", { cauHinh: setup });
  const FH = top + H + bottom;
  const ly = top + H + 26;
  const legend = [
    ["#E5383B", tx("Tài xế không thấy (vùng mù)")],
    ...(opt.mirrorLayer === false ? [] : [["#CFE0FF", tx("Chỉ thấy qua gương")]]),
    ["#FFFFFF", opt.mirrorLayer === false ? tx("Thấy được (trực tiếp hoặc qua gương)") : tx("Thấy trực tiếp qua kính")],
  ]
    .map(
      ([fill, text], k) =>
        `<rect x="${pad + k * 240}" y="${ly}" width="16" height="16" rx="3" fill="${fill}" stroke="#94A3B8"/><text x="${pad + 22 + k * 240}" y="${ly + 13}">${esc(text)}</text>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}" width="${FW}" height="${FH}" font-family="'Be Vietnam Pro',system-ui,sans-serif">
<rect width="${FW}" height="${FH}" fill="#fff"/>
<text x="${pad}" y="32" font-size="22" font-weight="800" fill="#1F2A44">${esc(tx(spec.name))}</text>
<text x="${pad}" y="56" font-size="14" fill="#334155">${esc(tx("Vùng tài xế không thấy {nguoi} – tổng {dt} m²", { nguoi: tx(PERSONS[person].name).toLowerCase(), dt: fmt(total) }))}</text>
<text x="${pad}" y="76" font-size="12" fill="#64748B">${esc(tx("Gương: {g}.", { g: setupText }))}</text>
<rect x="${ox}" y="${top}" width="${W}" height="${H}" fill="#fff" stroke="#CBD5E1"/>
${parts.join("\n")}
<g font-size="12" fill="#1F2A44">${legend}</g>
<g font-size="12" fill="#1F2A44"><rect x="${pad}" y="${ly + 34}" width="${5 * px}" height="5" fill="#1F2A44"/>${[1, 2, 3, 4]
    .map((k) => `<rect x="${pad + k * px - 0.5}" y="${ly + 30}" width="1" height="9" fill="#1F2A44"/>`)
    .join(
      "",
    )}<text x="${pad}" y="${ly + 30}" font-size="10">0</text><text x="${pad + px - 3}" y="${ly + 28}" font-size="10">1 m</text><text x="${pad + 5 * px + 8}" y="${ly + 40}">5 m${opt.exact ? esc(tx(" · viền theo ô lưới {o} m (chính xác)", { o: g.cell })) : ""}</text></g>
<text x="${pad}" y="${ly + 66}" font-size="11" fill="#64748B">${esc(tx("Hướng chỉnh + độ cong gương theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Đầu xe hướng lên trên; chấm xanh lá: mắt tài xế."))}</text>
<text x="${pad}" y="${ly + 82}" font-size="11" fill="#64748B">${esc(tx("Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe."))}</text>
<text x="${pad}" y="${ly + 98}" font-size="11" fill="#64748B">${esc(tx("Kích thước xe, vị trí ghế lái, chỗ lắp gương là số giả định (chưa đối chiếu catalogue). Dữ liệu {ban}.", { ban: `${t.file.specVersion} · ${t.file.algoVersion}` }))}</text>
</svg>`;
}
