// Vẽ bản đồ tầm nhìn thành SVG nhìn từ trên xuống, đúng tỉ lệ, có thước 1 m / 5 m (dùng cho ảnh báo cáo + tài liệu).
// Mù: đỏ + gạch chéo (người mù màu vẫn phân biệt); thấy qua gương: xanh dương nhạt; camera: tím nhạt; trực tiếp: trắng.
import { STATE, type VisionMap } from "./trace";

const COLORS: Record<number, string> = {
  [STATE.BODY]: "#1F2A44",
  [STATE.DIRECT]: "#FFFFFF",
  [STATE.MIRROR]: "#CFE3FA",
  [STATE.CAMERA]: "#E3D7F7",
  [STATE.BLIND]: "url(#mu)",
};

/** SVG của một bản đồ đã phân loại; px = điểm ảnh trên mỗi mét. */
export function visionSvg(map: VisionMap, states: Uint8Array, title: string, px = 14): string {
  const g = map.grid;
  const W = g.nu * g.cell * px;
  const H = g.nv * g.cell * px;
  const cw = g.cell * px;
  const parts: string[] = [];
  // gộp các ô liền nhau cùng trạng thái trên một hàng (SVG nhẹ)
  for (let j = 0; j < g.nv; j++) {
    const y = (g.nv - 1 - j) * cw; // v tăng lên trên
    let i = 0;
    while (i < g.nu) {
      const s = states[j * g.nu + i];
      let k = i + 1;
      while (k < g.nu && states[j * g.nu + k] === s) k++;
      if (s !== STATE.DIRECT)
        parts.push(
          `<rect x="${(i * cw).toFixed(1)}" y="${y.toFixed(1)}" width="${((k - i) * cw + 0.3).toFixed(1)}" height="${(cw + 0.3).toFixed(1)}" fill="${COLORS[s]}"/>`,
        );
      i = k;
    }
  }
  // thước 1 m và 5 m
  const sx = 10;
  const sy = H - 14;
  const ruler = `<g font-family="system-ui" font-size="11" fill="#1F2A44"><rect x="${sx}" y="${sy}" width="${5 * px}" height="4" fill="#1F2A44"/><rect x="${sx}" y="${sy - 6}" width="${px}" height="4" fill="#E9A800"/><text x="${sx}" y="${sy - 10}">1 m</text><text x="${sx + 5 * px + 4}" y="${sy + 5}">5 m</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${(H + 26).toFixed(0)}" width="${W.toFixed(0)}" height="${(H + 26).toFixed(0)}">
<defs><pattern id="mu" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F28B82"/><line x1="0" y1="0" x2="0" y2="6" stroke="#B42318" stroke-width="2"/></pattern></defs>
<rect width="${W}" height="${H}" fill="#fff" stroke="#ccc"/>${parts.join("")}${ruler}
<text x="${W / 2}" y="${H + 18}" text-anchor="middle" font-family="system-ui" font-size="13" font-weight="700" fill="#1F2A44">${title}</text></svg>`;
}
