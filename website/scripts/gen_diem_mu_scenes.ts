// THOÁT ĐIỂM MÙ – chép dữ liệu mô phỏng từ ngân hàng của chủ dự án sang web (mỗi tình huống một tệp, tải lười).
//   npm run diem-mu:scenes            (đọc ../nganhangthoatdiemmu/Sinh Tinh Huong Auto/scenes.json + vocab.json)
// Đầu ra: src/data/diem-mu/scenes/BMxxx.json + vocab.json (KHÔNG sửa tay – sửa ở đây rồi chạy lại).
// Chép NGUYÊN VĂN, chỉ thêm các bản vá ghi rõ dưới đây (đã được chủ dự án đồng ý):
//  1. Biển dừng, đỗ xe theo QCVN 41:2024 + Điều 18 Luật 36/2024 (17/12/2026):
//     – nơi xe đỗ hợp lệ (ven đường, bãi xe): I.408 "Nơi đỗ xe";
//     – xe đỗ ở chỗ luật cấm dừng, đỗ (khoản 4 Điều 18: điểm h nơi đường giao nhau / trong 5 m; điểm b đoạn đường cong
//       tầm nhìn bị che khuất): P.130 "Cấm dừng xe và đỗ xe" – để học sinh thấy chiếc xe đó đỗ sai.
//     – sân nhà, hẻm, cổng nhà (BM007, BM008, BM010): không đặt biển đường bộ (ngân hàng ghi không bắt buộc).
//     `facing` = hướng đi của dòng xe mà biển phục vụ (như các biển sẵn có trong ngân hàng).
//  2. Tình huống đã bỏ (src/diemMu/daBo.ts) không được chép, kể cả khi còn trong DA_LAM.
//  3. BM007 phương án "Nên làm" (17/12/2026, chủ dự án: "đứng yên chờ chết hả? tài xế không xuống kiểm tra?"): dữ liệu
//     gốc chỉ cho xe đứng yên 16 s, trẻ vẫn ngồi trong vùng khuất. Dựng lại ĐÚNG lời kể của chính ngân hàng
//     ("Tài xế đi một vòng quanh xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm") và Điều 16 Luật 36/2024 (lùi xe phải
//     quan sát, bảo đảm an toàn): tài xế xuống xe, đi ra sau đuôi, thấy trẻ, dắt trẻ vòng bên hông xe vào nhà, lên xe,
//     rồi mới lùi chậm (≈ 4 km/h). Phương án "Đừng làm" giữ nguyên.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DA_BO } from "../src/diemMu/daBo.ts";

interface Sign {
  code: string;
  x: number;
  y: number;
  facing: number;
  label: string;
}
type Track = [number, number, number, number, number][];
interface SceneJson {
  id: string;
  signs: Sign[];
  actors: { id: string; type: string; role: string; label: string; static?: number[]; hien?: Record<string, number[]>; taiXeCua?: string }[];
  variants: Record<string, { duration: number; tracks: Record<string, Track>; events: Record<string, unknown>[] }>;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nguon = resolve(root, "../nganhangthoatdiemmu/Sinh Tinh Huong Auto");
const ra = resolve(root, "src/data/diem-mu/scenes");
/** Các tình huống đã làm xong trên web (thêm nhóm mới thì thêm mã vào đây). */
const DA_LAM = ["BM001", "BM002", "BM003", "BM004", "BM005", "BM007", "BM008", "BM009", "BM010"];

const DO_XE = (x: number, y: number, facing = 0): Sign => ({ code: "I.408", x, y, facing, label: "Nơi đỗ xe" });
const CAM_DUNG_DO = (x: number, y: number, facing = 0): Sign => ({ code: "P.130", x, y, facing, label: "Cấm dừng xe và đỗ xe" });
const BIEN_THEM: Record<string, Sign[]> = {
  BM001: [DO_XE(7, -7)], // ô tô đỗ sát lề phải
  BM002: [DO_XE(-3, -3.9)], // hai ô tô đỗ ven đường
  BM003: [CAM_DUNG_DO(-12, -6.1)], // ô tô dừng sát góc giao lộ – Điều 18 khoản 4 điểm h
  BM004: [DO_XE(-4, -7)], // xe giao hàng dừng ven phố
  BM005: [CAM_DUNG_DO(-6, -3.6)], // ô tô đỗ ở đoạn đường cong hẹp – Điều 18 khoản 4 điểm b
  BM009: [DO_XE(-14, -8.4)], // bãi đỗ xe
};

const r2 = (n: number) => Math.round(n * 100) / 100;
/**
 * Quỹ đạo từ các mốc [t, x, y] (đi thẳng đều giữa hai mốc), lấy mẫu 0,25 s trong [0, het].
 * h: hướng đi (người) – đứng yên thì giữ hướng trước; `hCo` cố định hướng đầu xe (xe lùi: hướng ngược chiều di chuyển).
 */
function quyDao(moc: [number, number, number][], het: number, h0: number, hCo?: number): Track {
  const tai = (t: number): [number, number] => {
    if (t <= moc[0][0]) return [moc[0][1], moc[0][2]];
    for (let i = 0; i < moc.length - 1; i++) {
      const [ta, xa, ya] = moc[i];
      const [tb, xb, yb] = moc[i + 1];
      if (t <= tb) {
        const k = (t - ta) / (tb - ta || 1);
        return [xa + (xb - xa) * k, ya + (yb - ya) * k];
      }
    }
    const c = moc[moc.length - 1];
    return [c[1], c[2]];
  };
  const out: Track = [];
  let h = h0;
  for (let i = 0; i * 0.25 <= het + 1e-9; i++) {
    const t = i * 0.25;
    const [x, y] = tai(t);
    const [x2, y2] = tai(t + 0.25);
    const d = Math.hypot(x2 - x, y2 - y);
    if (hCo === undefined && d > 0.01) h = Math.atan2(y2 - y, x2 - x);
    out.push([t, r2(x), r2(y), r2(hCo ?? h), r2(d / 0.25)]);
  }
  return out;
}

/** Bản vá 3: BM007 "Nên làm" – tài xế xuống xe kiểm tra, dắt trẻ vào nhà rồi mới lùi chậm. */
function vaBM007(sc: SceneJson) {
  const v = sc.variants.right;
  const BAC = Math.PI / 2;
  // xe SUV đầu hướng bắc (vào nhà), tâm (0; 10,9), dài 4,8 m → đuôi ở y = 8,5; cửa lái bên trái (phía tây, x < 0)
  // tài xế (người lớn ≈ 1,4 m/s): xuống xe 1,0 s → dọc hông trái ra sau đuôi → thấy trẻ → tới chỗ trẻ, nói chuyện
  // → dắt trẻ vòng hông trái xe tới cửa nhà (mặt nhà ở y = 14) → quay lại cửa lái, lên xe 16,6 s
  const taiXe: [number, number, number][] = [
    [1.0, -1.4, 11.6],
    [3.6, -1.4, 8.0],
    [5.0, -0.3, 6.5],
    [6.0, -0.3, 6.5],
    [9.0, -2.0, 7.6],
    [14.65, -2.0, 13.0],
    [15.3, -2.0, 13.0],
    [16.4, -1.4, 11.6],
  ];
  // trẻ (≈ 1,1 m/s khi được dắt): đứng dậy, đi cạnh tài xế (phía ngoài, xa xe) → vào nhà lúc 15,6 s
  const tre: [number, number, number][] = [
    [6.0, 0.4, 6.0],
    [9.0, -2.6, 7.4],
    [14.65, -2.6, 13.6],
    [15.6, -2.6, 14.6],
  ];
  // xe: đứng yên tới 17,0 s (đã có người kiểm tra, sau đuôi trống) → lùi chậm ra phía cổng: tăng tốc 1 s lên 1,2 m/s
  // (≈ 4,3 km/h), lùi đều, giảm tốc 1 s, dừng ở y = 4,5
  const xe: [number, number, number][] = [
    [0, 0, 11],
    [0.75, 0, 10.9],
    [17.0, 0, 10.9],
    [18.0, 0, 10.3],
    [22.33, 0, 5.1],
    [23.33, 0, 4.5],
  ];
  const het = 24;
  v.duration = het;
  v.tracks.p = quyDao(xe, het, BAC, BAC);
  v.tracks.c = quyDao(tre, het, -BAC);
  v.tracks.tx = quyDao(taiXe, het, -BAC);
  v.events = [
    { t: 0.2, type: "wait", by: "p" },
    { t: 3.6, type: "seen", by: "tx", target: "c" },
    { t: 17.0, type: "go", by: "p" },
  ];
  const c = sc.actors.find((a) => a.id === "c");
  if (!c) throw new Error("BM007: không thấy trẻ (c)");
  c.hien = { wrong: [0, 1e9], right: [0, 15.6] };
  sc.actors.push({ id: "tx", type: "nguoi_di_bo", role: "traffic", label: "Bạn (xuống xe kiểm tra)", taiXeCua: "p", hien: { right: [1.0, 16.6] } });
}
const VA_CANH: Record<string, (sc: SceneJson) => void> = { BM007: vaBM007 };

const doc = (p: string) => JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));

const tep = resolve(nguon, "scenes.json");
if (!existsSync(tep)) {
  console.error(`Không thấy tệp: ${tep}`);
  process.exit(1);
}
const goc = doc(tep);
const ds: SceneJson[] = Array.isArray(goc) ? goc : (goc.scenes ?? Object.values(goc));
mkdirSync(ra, { recursive: true });
for (const id of DA_LAM) {
  if (id in DA_BO) throw new Error(`${id} đã bỏ (src/diemMu/daBo.ts) – xoá khỏi DA_LAM`);
  const sc = ds.find((s) => s.id === id);
  if (!sc) throw new Error(`Ngân hàng không có cảnh ${id}`);
  const ban: SceneJson = structuredClone(sc);
  ban.signs = [...(ban.signs ?? []), ...(BIEN_THEM[id] ?? [])];
  VA_CANH[id]?.(ban);
  writeFileSync(resolve(ra, `${id}.json`), JSON.stringify(ban) + "\n");
}
writeFileSync(resolve(ra, "vocab.json"), readFileSync(resolve(nguon, "vocab.json"))); // chép nguyên tệp
console.log(`Đã ghi ${DA_LAM.length} cảnh + vocab.json → ${ra}`);
