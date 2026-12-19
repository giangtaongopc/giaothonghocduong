// SINH VÙNG MÙ cho Thoát Điểm Mù (MT-045 GĐ1 – docs/diem-mu/vung-mu-thong-nhat.md):
//   npm run diem-mu:vung-mu
// → src/data/diem-mu/vung-mu.json (dữ liệu đóng gói, web dùng khi database trống / lỗi)
// → vùng "SINH TỰ ĐỘNG" trong supabase/migrations/083_vung_mu_xe.sql (dữ liệu khởi tạo bảng dm_vung_mu – KHÔNG sửa tay vùng đó).
//
// Xe lớn có thông số trong src/game/vision/specs.ts: dò tia bằng CÙNG thuật toán trang chủ (trace.ts, cấu hình gương chuẩn
// STANDARD_SETUP, người TOPIC_PERSON) trên xe dựng lại theo CHIỀU DÀI XE TRONG CẢNH (cabin, mắt, gương giữ nguyên xe gốc),
// rồi đổi toạ độ [u phải, v trước, gốc cản trước] → vocab [x trước, y trái, gốc tâm xe]. Container tách vùng theo chốt kéo:
// phần trước chốt theo khung đầu kéo, phần sau theo khung rơ-moóc (gập khi rẽ). Phía sau cắt ở SAU_TOI_DA m sau đuôi xe.
// Loại xe khác: giữ vùng vẽ tay của ngân hàng, ghi rõ GIẢ ĐỊNH.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SPEC_VERSION, VISION_VEHICLES, type VehicleSpec, type VisionVehicleId } from "../src/game/vision/specs";
import { ALGO_VERSION, classify, personHeights, traceVision } from "../src/game/vision/trace";
import { encodeStates, STANDARD_SETUP, TOPIC_PERSON, VisionTable, zonesForFile, type VisionDataFile } from "../src/game/vision/visionData";
import type { Pt, Vocab, Zone } from "../src/diemMu/scene/types";
import { dienTich, loiVungMuXe, type VungMuBo, type VungMuXe } from "../src/diemMu/vungMu";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "data", "diem-mu", "vung-mu.json");
const SQL = join(ROOT, "supabase", "migrations", "083_vung_mu_xe.sql");
const vocab = JSON.parse(readFileSync(join(ROOT, "src", "data", "diem-mu", "scenes", "vocab.json"), "utf8")) as Vocab;

const SAU_TOI_DA = 15;
const CELL = 0.25;
const N = 256;
const TOL = 0.45;
const r2 = (x: number) => Math.round(x * 100) / 100;
/**
 * DẢI CHIỀU CAO người bị khuất: người càng thấp thì vùng không thấy càng rộng. Mỗi dải một bộ vùng (hmax = chiều cao người);
 * động cơ (observerZones) chọn bộ có hmax nhỏ nhất ≥ chiều cao mục tiêu của cảnh. 1,7 m = học sinh đi xe đạp của trang chủ
 * (TOPIC_PERSON); dải thấp hơn = điểm đặc trưng của học sinh đi bộ (specs.ts, cao 1,3 m) co giãn theo chiều cao.
 */
const DAI = [0.8, 1.0, 1.1, 1.3, 1.7];
const H_TRANG_CHU = Math.max(...personHeights(TOPIC_PERSON));
const diemDacTrung = (h: number) =>
  Math.abs(h - H_TRANG_CHU) < 1e-9 ? personHeights(TOPIC_PERSON) : personHeights("di-bo").map((z) => r2((z * h) / personHeights("di-bo")[0]));

/** Loại xe của ngân hàng → xe gốc trong specs.ts (cùng cabin / gương), dựng lại theo chiều dài trong cảnh. */
const THEO_THONG_SO: Record<string, { coSo: VisionVehicleId; ten: string }> = {
  xe_tai: { coSo: "xe-tai", ten: "Xe tải thùng" },
  xe_cuu_ho: { coSo: "xe-tai", ten: "Xe cứu hộ" },
  xe_buyt: { coSo: "xe-buyt", ten: "Xe buýt" },
  xe_dua_don: { coSo: "xe-buyt", ten: "Xe đưa đón học sinh" },
  xe_khach: { coSo: "xe-giuong-nam", ten: "Xe khách" },
  xe_container: { coSo: "container", ten: "Xe container (đầu kéo + rơ-moóc)" },
};
const TEN_GIA_DINH: Record<string, string> = {
  xe_may: "Xe máy",
  xe_dap: "Xe đạp",
  o_to_con: "Ô tô con",
  o_to_suv: "Ô tô SUV",
  xe_van: "Xe van",
  xe_tai_nho: "Xe tải nhỏ",
  may_xuc: "Máy xúc",
  may_gat: "Máy gặt",
  may_keo: "Máy kéo",
  xe_nang: "Xe nâng",
  xe_nang_cont: "Xe nâng container",
};

const NHAN: Record<string, string> = {
  truoc: "Vùng mù trước đầu xe",
  hong_phai: "Vùng mù hông phải",
  hong_trai: "Vùng mù hông trái",
  sau: "Vùng mù sau xe",
  hong_phai_romooc: "Vùng mù hông phải rơ-moóc",
  hong_trai_romooc: "Vùng mù hông trái rơ-moóc",
  sau_romooc: "Vùng mù sau rơ-moóc",
};
const TEN_VUNG = { FRONT: "truoc", RIGHT: "hong_phai", LEFT: "hong_trai", REAR: "sau" } as const;

/** Xe gốc dựng lại theo chiều dài mới (thân / rơ-moóc kéo dài hoặc rút ngắn, cabin + gương giữ nguyên). Lưới phía sau đủ cho SAU_TOI_DA. */
function theoChieuDai(base: VehicleSpec, length: number, kingpinBack?: number): VehicleSpec {
  return {
    ...base,
    dims: { ...base.dims, length: { ...base.dims.length, v: length } },
    kinematics: kingpinBack === undefined ? base.kinematics : { ...base.kinematics, kingpinBack: { v: kingpinBack, s: "gd-dong-hoc" } },
    grid: { ...base.grid, rear: SAU_TOI_DA + 5 },
  };
}

/** Cắt đa giác giữ phần x ≥ c (ge) hoặc x ≤ c (Sutherland–Hodgman). */
function catX(poly: Pt[], c: number, ge: boolean): Pt[] {
  const inside = (p: Pt) => (ge ? p[0] >= c - 1e-9 : p[0] <= c + 1e-9);
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (c - a[0]) / (b[0] - a[0]);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  }
  return out;
}

const sach = (p: Pt[]): Pt[] => {
  const o: Pt[] = [];
  for (const q of p.map(([x, y]) => [r2(x), r2(y)] as Pt)) {
    const l = o[o.length - 1];
    if (!l || l[0] !== q[0] || l[1] !== q[1]) o.push(q);
  }
  if (o.length > 1 && o[0][0] === o[o.length - 1][0] && o[0][1] === o[o.length - 1][1]) o.pop();
  return o;
};
const dung = (p: Pt[]) => p.length >= 3 && Math.abs(dienTich(p)) >= 0.25;

function tinh(loai: string): VungMuXe {
  const m = THEO_THONG_SO[loai];
  const v = vocab.vehicles[loai];
  const base = VISION_VEHICLES[m.coSo];
  const tl = v.trailer;
  // container: mũi đầu kéo ở +L/2 khung đầu kéo; chốt kéo ở tl.hitch; rơ-moóc dài tl.L sau chốt
  const kingpin = tl ? v.L / 2 - tl.hitch : undefined;
  const L = tl ? kingpin! + tl.L : v.L;
  const spec = theoChieuDai(base, L, kingpin);
  const t0 = Date.now();
  const zones: Zone[] = [];
  const trailerZones: Zone[] = [];
  for (const HMAX of DAI) {
    const map = traceVision(spec, TOPIC_PERSON, { cell: CELL, mirrorSamples: N, heights: diemDacTrung(HMAX) });
    const file = {
      id: m.coSo,
      specVersion: SPEC_VERSION,
      algoVersion: ALGO_VERSION,
      mirrorSamples: N,
      grid: map.grid,
      persons: { [TOPIC_PERSON]: { [STANDARD_SETUP]: encodeStates(classify(map, STANDARD_SETUP)) } },
      areas: {},
    } as unknown as VisionDataFile;
    const vung = zonesForFile(new VisionTable(file), TOPIC_PERSON, STANDARD_SETUP, TOL, 0, L);
    const day = -L - SAU_TOI_DA; // v của mép cắt phía sau
    for (const z of vung) {
      const ten = TEN_VUNG[z.zone];
      for (const ring of z.outer) {
        // [u, v] → v ≥ đáy (cắt phía sau), rồi đổi khung
        const uv: Pt[] = catX(
          ring.map((p) => [p.v, p.u] as Pt),
          day,
          true,
        );
        if (!dung(uv)) continue;
        if (kingpin === undefined) {
          const poly = sach(uv.map(([vv, u]) => [vv + L / 2, -u] as Pt));
          if (dung(poly)) zones.push({ name: ten, label: NHAN[ten], hmax: HMAX, poly });
          continue;
        }
        // container: trước chốt kéo → khung đầu kéo; sau chốt → khung rơ-moóc (gốc tại chốt)
        const truoc = sach(catX(uv, -kingpin, true).map(([vv, u]) => [vv + v.L / 2, -u] as Pt));
        if (dung(truoc)) zones.push({ name: ten, label: NHAN[ten], hmax: HMAX, poly: truoc });
        const sau = sach(catX(uv, -kingpin, false).map(([vv, u]) => [vv + kingpin, -u] as Pt));
        const tr = ten === "truoc" ? ten : `${ten}_romooc`;
        if (dung(sau)) trailerZones.push({ name: tr, label: NHAN[tr] ?? NHAN[ten], hmax: HMAX, poly: sau });
      }
    }
  }
  console.log(`${loai} ← ${m.coSo} dài ${L} m: ${zones.length} + ${trailerZones.length} vùng (${Date.now() - t0} ms)`);
  return {
    loai,
    ten: m.ten,
    nguon: "thong-so",
    ghiChu:
      `Tính bằng thuật toán dò tia của trang chủ (cùng cabin, mắt tài xế, gương chính hai bên theo QCVN 09:2024 / QCVN 33:2024 như xe "${base.name}"), ` +
      `dựng lại theo chiều dài xe trong cảnh ${L} m. Mỗi dải chiều cao người bị khuất (${DAI.join(" / ")} m – 1,7 m là học sinh đi xe đạp như trang chủ) một bộ vùng; người càng thấp vùng càng rộng. Thông số xe còn là giả định, chờ catalogue. ` +
      `Phía sau chỉ vẽ tới ${SAU_TOI_DA} m sau đuôi xe (thực tế còn dài hơn).`,
    zones,
    ...(tl ? { trailerZones } : {}),
  };
}

const xe: Record<string, VungMuXe> = {};
for (const loai of Object.keys(THEO_THONG_SO)) xe[loai] = tinh(loai);
for (const [loai, ten] of Object.entries(TEN_GIA_DINH)) {
  const v = vocab.vehicles[loai];
  if (!v) throw new Error(`vocab không có ${loai}`);
  xe[loai] = {
    loai,
    ten,
    nguon: "gia-dinh",
    ghiChu: `Vùng vẽ tay của ngân hàng tình huống (${vocab.version}) – GIẢ ĐỊNH, chưa có thông số / catalogue để tính.`,
    zones: v.zones,
    ...(v.trailer ? { trailerZones: v.trailer.zones } : {}),
  };
}
for (const x of Object.values(xe)) {
  const e = loiVungMuXe(x);
  if (e) throw new Error(`${x.loai}: ${e}`);
}

const bo: VungMuBo = { version: "1", specVersion: SPEC_VERSION, algoVersion: ALGO_VERSION, nguoiMau: TOPIC_PERSON, sauToiDa: SAU_TOI_DA, xe };
writeFileSync(OUT, JSON.stringify(bo) + "\n");
console.log(`→ ${OUT}`);

// ---- vùng sinh tự động trong migration 083
const BAT = "-- >>> SINH TỰ ĐỘNG (npm run diem-mu:vung-mu) – không sửa tay";
const HET = "-- <<< HẾT VÙNG SINH TỰ ĐỘNG";
const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const dong = Object.values(xe).map(
  (x) =>
    `  (${q(x.loai)}, ${q(x.ten)}, ${q(x.nguon)}, ${q(x.ghiChu)}, ${q(JSON.stringify(x.zones))}::jsonb, ${x.trailerZones ? `${q(JSON.stringify(x.trailerZones))}::jsonb` : "null"})`,
);
const sinh = `${BAT}\ninsert into public.dm_vung_mu (loai, ten, nguon, ghi_chu, zones, trailer_zones) values\n${dong.join(",\n")}\non conflict (loai) do nothing;\n${HET}`;
const sql = readFileSync(SQL, "utf8");
const a = sql.indexOf(BAT);
const b = sql.indexOf(HET);
if (a < 0 || b < a) throw new Error(`Không thấy vùng sinh tự động trong ${SQL}`);
writeFileSync(SQL, sql.slice(0, a) + sinh + sql.slice(b + HET.length));
console.log(`→ ${SQL} (${dong.length} loại xe)`);
