// THOÁT ĐIỂM MÙ – chuyển ngân hàng tình huống gốc (ngan-hang-v4_2.json, chủ dự án soạn) thành bản CÔNG KHAI cho web.
//  - Chỉ chép các trường trong danh sách cho phép (dieu_luat_doi_chieu và mọi trường lạ KHÔNG đi ra ngoài).
//  - Ghép boi-canh.json (7 mục bối cảnh) và anh.json (ảnh chủ dự án gửi) theo id – hai tệp riêng để khi chủ dự án
//    chép đè bản ngân hàng mới thì không mất dữ liệu đã nhập.
//  - Kiểm tra: id trùng, vai lạ, số nhóm, mã thao tác không có trong từ điển, thiếu chữ… → lỗi (không sinh tệp).
//  - Không sửa nội dung: chữ giữ nguyên, chỉ cắt khoảng trắng hai đầu.
// TypeScript thuần, chạy được bằng node --experimental-strip-types (scripts/gen_diem_mu.ts) và trong Vitest.

import { VAI_IDS, type Anh, type BoiCanh, type NganHang, type Nhom, type ThaoTac, type TinhHuong, type Vai, type XeLonId } from "./types.ts";

export const ANH_PREFIX = "/images/thoat-diem-mu/";

/** 7 mục bối cảnh – thứ tự và câu hỏi đúng như chủ dự án quy định. */
export const BOI_CANH_MUC: readonly { key: keyof BoiCanh; hoi: string }[] = [
  { key: "nguyen_nhan", hoi: "Nguyên nhân tình huống" },
  { key: "loai_xe_thuong_gap", hoi: "Loại tình huống thường gặp cho xe nào" },
  { key: "loai_duong", hoi: "Loại đường gì" },
  { key: "xe_co_mat", hoi: "Có các xe gì có mặt trong tình huống" },
  { key: "mat_do", hoi: "Mật độ giao thông lúc đó" },
  { key: "bien_bao", hoi: "Biển báo gì" },
  { key: "dac_biet", hoi: "Có gì đặc biệt thì ghi thêm" },
];

/** Từ khoá trong tên / mô tả → trang điểm mù xe lớn có sẵn. Chỉ để gợi ý liên kết "Xem thêm", không phải nội dung luật. */
const XE_LON_TU_KHOA: readonly [RegExp, XeLonId][] = [
  [/xe buýt|xe bus|xe đưa đón/i, "xe-buyt"],
  [/giường nằm|xe khách/i, "xe-giuong-nam"],
  [/xe tải/i, "xe-tai"],
  [/container|công[- ]?te[- ]?nơ|đầu kéo|rơ[- ]?moóc/i, "container"],
  [/xe bồn|bồn xăng/i, "xe-bon-xang-dau"],
  [/bê tông|xe trộn/i, "xe-tron-be-tong"],
];

export function xeLonLienQuan(text: string): XeLonId[] {
  return XE_LON_TU_KHOA.filter(([re]) => re.test(text)).map(([, id]) => id);
}

export interface BuildResult {
  data: NganHang | null;
  errors: string[];
  warnings: string[];
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** Chữ hoặc mảng chữ → mảng chữ (giữ nguyên nội dung). */
function strList(v: unknown): string[] | null {
  if (typeof v === "string") return v.trim() ? [v.trim()] : [];
  if (Array.isArray(v) && v.every((x) => typeof x === "string")) return v.map((x) => x.trim()).filter(Boolean);
  return null;
}

/** tu_dien.nhom: chấp nhận mảng chữ (vị trí = số – 1), mảng {so, ten} hoặc đối tượng { "01": "tên" }. */
function readNhom(v: unknown, errors: string[]): Nhom[] {
  const out: Nhom[] = [];
  if (Array.isArray(v)) {
    v.forEach((x, i) => {
      if (typeof x === "string") out.push({ so: i + 1, ten: x.trim() });
      else if (isObj(x) && typeof x.ten === "string") out.push({ so: Number(x.so), ten: x.ten.trim() });
      else errors.push(`tu_dien.nhom[${i}] không đọc được`);
    });
  } else if (isObj(v)) {
    for (const [k, x] of Object.entries(v)) {
      const ten = typeof x === "string" ? x : isObj(x) && typeof x.ten === "string" ? x.ten : null;
      if (ten === null) errors.push(`tu_dien.nhom["${k}"] không đọc được`);
      else out.push({ so: Number(k), ten: ten.trim() });
    }
  } else errors.push("Thiếu tu_dien.nhom (tên 26 nhóm)");
  for (const n of out) if (!Number.isInteger(n.so) || n.so < 1) errors.push(`Số nhóm không hợp lệ: ${JSON.stringify(n)}`);
  return out.sort((a, b) => a.so - b.so);
}

/** Từ điển thao tác: { MA: { nhom, mo_ta } } hoặc { MA: "mô tả" }. */
function readThaoTac(v: unknown, ten: string, errors: string[]): Record<string, ThaoTac> {
  const out: Record<string, ThaoTac> = {};
  if (!isObj(v)) {
    errors.push(`Thiếu tu_dien.${ten}`);
    return out;
  }
  for (const [ma, x] of Object.entries(v)) {
    if (typeof x === "string") out[ma] = { nhom: "", mo_ta: x.trim() };
    else if (isObj(x) && typeof x.mo_ta === "string") out[ma] = { nhom: typeof x.nhom === "string" ? x.nhom.trim() : "", mo_ta: x.mo_ta.trim() };
    else errors.push(`tu_dien.${ten}.${ma} không đọc được`);
  }
  return out;
}

function readAnh(id: string, v: unknown, warnings: string[]): Anh | null {
  if (!isObj(v)) return null;
  const url = typeof v.url === "string" ? v.url.trim() : "";
  if (!url) return null;
  // Chỉ dùng ảnh chủ dự án gửi, đã lưu trong web. Link ngoài (kể cả link tìm kiếm Google Images) không hiện.
  if (!url.startsWith(ANH_PREFIX)) {
    warnings.push(`${id}: ảnh "${url.slice(0, 60)}" không nằm trong ${ANH_PREFIX} – bỏ qua`);
    return null;
  }
  return { url, nguon: typeof v.nguon === "string" ? v.nguon.trim() : "", giay_phep: typeof v.giay_phep === "string" ? v.giay_phep.trim() : "" };
}

function readBoiCanh(id: string, v: unknown, errors: string[]): BoiCanh | null {
  if (v === undefined || v === null) return null;
  if (!isObj(v)) {
    errors.push(`${id}: boi_canh không phải đối tượng`);
    return null;
  }
  const out = {} as BoiCanh;
  for (const { key } of BOI_CANH_MUC) {
    const x = v[key];
    if (x !== undefined && typeof x !== "string") errors.push(`${id}: boi_canh.${key} phải là chữ`);
    out[key] = typeof x === "string" ? x.trim() : "";
  }
  return out;
}

/**
 * @param raw nội dung ngan-hang-v4_2.json
 * @param boiCanh nội dung boi-canh.json: { BM002: { nguyen_nhan, … } }
 * @param anh nội dung anh.json: { BM002: { url, nguon, giay_phep } } – ghi đè trường anh trong ngân hàng gốc
 */
export function buildNganHang(raw: unknown, boiCanh: unknown = {}, anh: unknown = {}): BuildResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!isObj(raw) || !isObj(raw.tu_dien) || !Array.isArray(raw.tinh_huong)) {
    return { data: null, errors: ["Tệp ngân hàng thiếu tu_dien hoặc tinh_huong"], warnings };
  }
  const td = raw.tu_dien;
  const bc: Obj = isObj(boiCanh) ? boiCanh : {};
  const an: Obj = isObj(anh) ? anh : {};

  const vai = {} as Record<Vai, string>;
  const rawVai = isObj(td.vai) ? td.vai : {};
  for (const v of VAI_IDS) {
    const s = rawVai[v];
    if (typeof s !== "string") errors.push(`Thiếu tu_dien.vai.${v}`);
    vai[v] = typeof s === "string" ? s.trim() : v;
  }
  const nhom = readNhom(td.nhom, errors);
  const nhomSo = new Set(nhom.map((n) => n.so));
  if (nhomSo.size !== nhom.length) errors.push("tu_dien.nhom có số nhóm trùng");
  const thaoTacDung = readThaoTac(td.thao_tac_dung, "thao_tac_dung", errors);
  const thaoTacSai = readThaoTac(td.thao_tac_sai, "thao_tac_sai", errors);

  const seen = new Set<string>();
  const tinhHuong: TinhHuong[] = [];
  raw.tinh_huong.forEach((x, i) => {
    if (!isObj(x) || typeof x.id !== "string") {
      errors.push(`tinh_huong[${i}] thiếu id`);
      return;
    }
    const id = x.id.trim();
    const e = (m: string) => errors.push(`${id}: ${m}`);
    if (seen.has(id)) e("id trùng");
    seen.add(id);
    const s = (k: string, required = true) => {
      const v = x[k];
      if (typeof v === "string" && v.trim()) return v.trim();
      if (typeof v === "number") return String(v);
      if (required) e(`thiếu ${k}`);
      else warnings.push(`${id}: chưa có ${k}`);
      return "";
    };

    // nhom: {so, ten} hoặc số
    const rn = x.nhom;
    const so = isObj(rn) ? Number(rn.so) : Number(rn);
    if (!nhomSo.has(so)) e(`số nhóm ${JSON.stringify(rn)} không có trong tu_dien.nhom`);
    else if (isObj(rn) && typeof rn.ten === "string" && rn.ten.trim() !== nhom.find((n) => n.so === so)?.ten) {
      warnings.push(`${id}: tên nhóm "${rn.ten}" khác tu_dien.nhom`);
    }

    const vc = x.vai_choi as Vai;
    if (!VAI_IDS.includes(vc)) e(`vai_choi lạ: ${String(x.vai_choi)}`);

    const tt = isObj(x.thao_tac) ? x.thao_tac : {};
    const list = (k: string) => {
      const l = strList(tt[k]);
      if (l === null) e(`thao_tac.${k} không phải danh sách mã`);
      return l ?? [];
    };
    const thao_tac = { bat_buoc: list("bat_buoc"), chap_nhan_them: list("chap_nhan_them"), sai: list("sai") };
    if (!thao_tac.bat_buoc.length) e("thao_tac.bat_buoc rỗng");
    for (const m of [...thao_tac.bat_buoc, ...thao_tac.chap_nhan_them]) if (!thaoTacDung[m]) e(`mã ${m} không có trong tu_dien.thao_tac_dung`);
    for (const m of thao_tac.sai) if (!thaoTacSai[m]) e(`mã ${m} không có trong tu_dien.thao_tac_sai`);

    const text = (k: string) => {
      const l = strList(x[k]);
      if (l === null || !l.length) e(`thiếu ${k}`);
      return l ?? [];
    };

    const ten = s("ten");
    const mo_ta = s("mo_ta");
    const loai_diem_mu = s("loai_diem_mu");
    const vai_tro_goc = s("vai_tro_goc", false);
    tinhHuong.push({
      id,
      core_id: s("core_id"),
      ten,
      nhom: so,
      mo_ta,
      loai_diem_mu,
      vai_choi: vc,
      vai_tro_goc,
      do_kho: s("do_kho", false),
      do_tuoi: s("do_tuoi", false),
      giai_thich_replay: s("giai_thich_replay"),
      hanh_dong_sai: text("hanh_dong_sai"),
      dap_an: text("dap_an"),
      thao_tac,
      trang_thai_tham_dinh: s("trang_thai_tham_dinh", false),
      anh: readAnh(id, an[id] ?? x.anh, warnings),
      boi_canh: readBoiCanh(id, bc[id] ?? x.boi_canh, errors),
      xe_lon: xeLonLienQuan([ten, mo_ta, loai_diem_mu, vai_tro_goc].join(" ")),
    });
  });

  for (const k of Object.keys(bc)) if (!seen.has(k)) errors.push(`boi-canh.json có id ${k} không có trong ngân hàng`);
  for (const k of Object.keys(an)) if (!seen.has(k)) errors.push(`anh.json có id ${k} không có trong ngân hàng`);
  if (typeof raw.so_tinh_huong === "number" && raw.so_tinh_huong !== tinhHuong.length) {
    errors.push(`so_tinh_huong = ${raw.so_tinh_huong} nhưng có ${tinhHuong.length} tình huống`);
  }
  for (const n of nhom) if (!tinhHuong.some((t) => t.nhom === n.so)) warnings.push(`Nhóm ${n.so} chưa có tình huống nào`);

  if (errors.length) return { data: null, errors, warnings };
  return {
    data: {
      phien_ban: typeof raw.phien_ban === "string" ? raw.phien_ban : "",
      ngay: typeof raw.ngay === "string" ? raw.ngay : "",
      vai,
      nhom,
      thao_tac_dung: thaoTacDung,
      thao_tac_sai: thaoTacSai,
      tinh_huong: tinhHuong,
    },
    errors,
    warnings,
  };
}
