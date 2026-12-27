// Nghiệm thu bộ ảnh đại diện Thoát Điểm Mù (việc giao Codex: docs/diem-mu/giao-codex-anh-dai-dien.md).
// Chạy từ website/: node scripts/kiem_anh_dai_dien.mjs   → mã thoát 0 = đạt hết, 1 = còn thiếu (in ra thiếu gì).
// Người làm ảnh KHÔNG được sửa tệp này.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const GOC = path.resolve(import.meta.dirname, "../../anh-dai-dien-diem-mu");
const CANH = path.resolve(import.meta.dirname, "../src/data/diem-mu/scenes");
const ids = fs
  .readdirSync(CANH)
  .filter((f) => /^BM\d{3}\.json$/.test(f))
  .map((f) => f.slice(0, 5))
  .sort();
const CO_MAN = ["360x800", "390x844", "768x1024", "1366x768", "1920x1080"];
const thieu = [];
const bao = (giaiDoan, chu) => thieu.push(`[${giaiDoan}] ${chu}`);
const docJson = (ten, macDinh) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(GOC, ten), "utf8"));
  } catch {
    bao("JSON", `không đọc được ${ten}`);
    return macDinh;
  }
};
const lietKe = (thuMuc, duoi) => {
  const d = path.join(GOC, thuMuc);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => duoi.test(f) && fs.statSync(path.join(d, f)).size > 3000) : [];
};

/** Kích thước ảnh WebP đọc từ phần đầu tệp (VP8 / VP8L / VP8X). */
function coWebp(b) {
  if (b.length < 30 || b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") return null;
  const loai = b.toString("latin1", 12, 16);
  if (loai === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (loai === "VP8L") {
    const n = b.readUInt32LE(21);
    return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1];
  }
  if (loai === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return null;
}

// GĐ2: ảnh ứng viên
for (const id of ids) {
  const n = lietKe(`ung-vien/${id}`, /\.(jpe?g|png|webp)$/).length;
  if (n < 24) bao("GĐ2", `${id}: ${n}/24 ảnh ứng viên`);
}

// GĐ3–5: ảnh cuối + bảng kê
const ke = docJson("anh-dai-dien.json", []);
const theoId = new Map((Array.isArray(ke) ? ke : []).map((x) => [x.id, x]));
const dauVet = new Map();
for (const id of ids) {
  const tep = path.join(GOC, "xong", `${id}.webp`);
  if (!fs.existsSync(tep)) bao("GĐ5", `${id}: chưa có xong/${id}.webp`);
  else {
    const b = fs.readFileSync(tep);
    const co = coWebp(b);
    if (!co || co[0] !== 1280 || co[1] !== 800) bao("GĐ5", `${id}: kích thước ${co ? co.join("x") : "không đọc được"}, cần 1280x800`);
    if (b.length > 150 * 1024) bao("GĐ5", `${id}: ${Math.round(b.length / 1024)} KB, tối đa 150 KB`);
    if (b.length < 15 * 1024) bao("GĐ5", `${id}: ${Math.round(b.length / 1024)} KB, nghi ảnh trống`);
    const h = crypto.createHash("sha256").update(b).digest("hex");
    if (dauVet.has(h)) bao("GĐ5", `${id}: trùng hệt ${dauVet.get(h)}`);
    dauVet.set(h, id);
  }
  const x = theoId.get(id);
  if (!x) {
    bao("GĐ5", `${id}: chưa có trong anh-dai-dien.json`);
    continue;
  }
  if (!["Đừng làm", "Nên làm"].includes(x.cach)) bao("GĐ5", `${id}: thiếu cach`);
  if (!x.goc || typeof x.giay !== "number") bao("GĐ5", `${id}: thiếu goc / giay`);
  if (typeof x.alt !== "string" || x.alt.trim().length < 40) bao("GĐ5", `${id}: alt quá ngắn`);
  if (typeof x.caption !== "string" || x.caption.trim().length < 15) bao("GĐ5", `${id}: caption quá ngắn`);
  if (typeof x.lyDo !== "string" || x.lyDo.trim().length < 30) bao("GĐ4", `${id}: chưa ghi lý do chọn ảnh`);
}
const alt = [...theoId.values()].map((x) => x.alt);
if (new Set(alt).size !== alt.length) bao("GĐ5", "có alt bị chép giống nhau");

// GĐ6: chụp thử trên giao diện web
const nhom = [...new Set(ids.map((id) => JSON.parse(fs.readFileSync(path.join(CANH, `${id}.json`), "utf8")).group.no))];
const trang = ["danh-sach", ...nhom.map((n) => `nhom-${n}`), ...ids];
for (const co of CO_MAN) {
  const co_ = new Set(lietKe(`giao-dien/${co}`, /\.(jpe?g|png|webp)$/).map((f) => f.replace(/\.\w+$/, "")));
  const con = trang.filter((t) => !co_.has(t));
  if (con.length) bao("GĐ6", `${co}: thiếu ${con.length}/${trang.length} trang (${con.slice(0, 6).join(", ")}…)`);
}
const gd = docJson("ket-qua-giao-dien.json", {});
if (!Array.isArray(gd.loi) || gd.loi.length) bao("GĐ6", `ket-qua-giao-dien.json: còn ${gd.loi?.length ?? "?"} lỗi chưa xử lý`);

// GĐ7: hai lượt chấm lại
for (const luot of [1, 2]) {
  const c = docJson(`cham-luot-${luot}.json`, {});
  for (const id of ids) {
    const d = c[id];
    if (!d) bao("GĐ7", `lượt ${luot}: chưa chấm ${id}`);
    else if (!(d.tong >= 8) || typeof d.thay !== "string" || d.thay.length < 40) bao("GĐ7", `lượt ${luot}: ${id} dưới 8 điểm hoặc chưa tả ảnh`);
  }
}
if (!fs.existsSync(path.join(GOC, "BAO-CAO.md"))) bao("GĐ8", "chưa có BAO-CAO.md");
if (!fs.existsSync(path.join(GOC, "xem-tat-ca.html"))) bao("GĐ8", "chưa có xem-tat-ca.html");

if (thieu.length) {
  console.log(`CHƯA ĐẠT: còn ${thieu.length} mục`);
  for (const t of thieu.slice(0, 60)) console.log(" - " + t);
  if (thieu.length > 60) console.log(` … và ${thieu.length - 60} mục nữa`);
  process.exit(1);
}
console.log(`ĐẠT: đủ ${ids.length} ảnh đại diện, đã chụp thử giao diện và chấm hai lượt.`);
