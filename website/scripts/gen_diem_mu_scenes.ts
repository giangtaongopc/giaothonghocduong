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
//  2. BM006 DỰNG LẠI toàn bộ hiện trường + quỹ đạo (chủ dự án yêu cầu 17/12/2026): ngân hàng đặt ô đỗ vuông góc dính
//     liền lòng đường (trái Điều 18 khoản 6) và cho ô tô chạy tiến. Bản mới: đường → vỉa hè → bãi đỗ công cộng sau hàng
//     rào (biển I.408), ô tô lùi vào ô trong bãi – xem scripts/diem-mu-canh/BM006.ts. Lời mô tả, lời khuyên giữ nguyên.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dungBM006 } from "./diem-mu-canh/BM006.ts";

interface Sign {
  code: string;
  x: number;
  y: number;
  facing: number;
  label: string;
}
interface SceneJson {
  id: string;
  signs: Sign[];
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nguon = resolve(root, "../nganhangthoatdiemmu/Sinh Tinh Huong Auto");
const ra = resolve(root, "src/data/diem-mu/scenes");
/** Các tình huống đã làm xong trên web (thêm nhóm mới thì thêm mã vào đây). */
const DA_LAM = ["BM001", "BM002", "BM003", "BM004", "BM005", "BM006", "BM007", "BM008", "BM009", "BM010"];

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
  const sc = ds.find((s) => s.id === id);
  if (!sc) throw new Error(`Ngân hàng không có cảnh ${id}`);
  const ban: SceneJson = structuredClone(sc);
  ban.signs = [...(ban.signs ?? []), ...(BIEN_THEM[id] ?? [])];
  const xong = id === "BM006" ? dungBM006(ban) : ban;
  writeFileSync(resolve(ra, `${id}.json`), JSON.stringify(xong) + "\n");
}
writeFileSync(resolve(ra, "vocab.json"), readFileSync(resolve(nguon, "vocab.json"))); // chép nguyên tệp
console.log(`Đã ghi ${DA_LAM.length} cảnh + vocab.json → ${ra}`);
