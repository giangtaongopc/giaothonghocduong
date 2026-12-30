// Danh sách chữ CẦN DỊCH của Thoát Điểm Mù – chỉ dùng trong test (src/i18n/dictAreas.ts) và khi soạn từ điển, không nhập vào mã
// chạy trên web. Lấy đúng chữ người xem thấy: đã áp phần sửa lời (chinhLoi), đổi "học sinh" → "người đi bộ" (vaiNguoi) như lúc tải.
//  - `chuChung()`: khu vực `thoatDiemMu` – tên nhóm, tên tình huống, loại điểm mù, bước xử lý, nhãn trong cảnh.
//  - `chuNhom(n)`: khu vực `tdm<n>` – mô tả, giải thích, Đừng làm / Nên làm, lời kể, bối cảnh, ghi chú căn cứ của nhóm n.
//  - `chuCanCu()`: phần trích luật, thuộc khu vực `luat36`.
import { existsSync, readFileSync } from "node:fs";
import canCuRaw from "@/data/diem-mu/can-cu.gen.json";
import { BOI_CANH_MUC } from "./build";
import type { CanCuFile } from "./canCu";
import { DM_IMAGE_KINDS, DM_LICENSES, tieuDeAnh } from "./constants";
import { boiCanhGoc, CAN_CU_NOTE, CAN_CU_NOTE_QCVN, laBoiCanhTruong, NGAN_HANG, tenVai, THAM_DINH_NOTE, tinhHuongTrongNhom } from "./data";
import { chuanHoaCanh } from "./scene/load";
import type { Scene } from "./scene/types";
import type { TinhHuong } from "./types";

const CO_DAU = /[à-ỹđĐÀ-Ỹ]/;
const gon = (ds: (string | undefined)[]) => [...new Set(ds.filter((x): x is string => !!x && (CO_DAU.test(x) || /^[A-Z][a-z]+( [a-z]+)*$/.test(x))))];

const canh = (t: TinhHuong): Scene | null => {
  const f = `src/data/diem-mu/scenes/${t.id}.json`;
  return existsSync(f) ? chuanHoaCanh(JSON.parse(readFileSync(f, "utf8")) as Scene, laBoiCanhTruong(t)) : null;
};
const CAN_CU = canCuRaw as unknown as CanCuFile;

/** Nhãn vẽ trong cảnh: xe, người, công trình, biển báo. */
const nhanCanh = (s: Scene) => [
  ...s.actors.map((a) => a.label),
  ...s.objects.map((o) => o.label),
  ...s.labels.map((l) => l.text),
  ...s.signs.map((b) => b.label),
  s.status,
  ...Object.values(s.variants).map((v) => v.outcome.suyt),
];

export function chuChung(): string[] {
  const ds = NGAN_HANG.tinh_huong;
  return gon([
    ...NGAN_HANG.nhom.map((n) => n.ten),
    ...ds.flatMap((t) => [t.ten, t.loai_diem_mu, t.do_kho, t.do_tuoi, tenVai(t.vai_choi)]),
    ...[...Object.values(NGAN_HANG.thao_tac_dung)].flatMap((b) => [b.nhom, b.mo_ta]),
    ...BOI_CANH_MUC.map((m) => m.hoi),
    THAM_DINH_NOTE,
    CAN_CU_NOTE,
    CAN_CU_NOTE_QCVN,
    ...Object.values(DM_IMAGE_KINDS),
    ...DM_LICENSES,
    tieuDeAnh([]),
    tieuDeAnh(["minh_hoa"]),
    tieuDeAnh(["hien_truong"]),
    tieuDeAnh(["minh_hoa", "hien_truong"]),
    ...ds.flatMap((t) => {
      const s = canh(t);
      return s ? nhanCanh(s) : [];
    }),
  ]);
}

export function chuTinhHuong(t: TinhHuong): string[] {
  const s = canh(t);
  const c = CAN_CU.theo_tinh_huong[t.id];
  return gon([
    t.mo_ta,
    t.giai_thich_replay,
    ...t.hanh_dong_sai,
    ...t.dap_an,
    ...(s ? Object.values(s.variants).flatMap((v) => [v.text, v.story]) : []),
    ...(c ? [c.ghi_chu_sai, c.ghi_chu_dung, c.ghi_chu] : []),
    ...Object.values(boiCanhGoc(t.id)),
  ]);
}

export const chuNhom = (so: number): string[] => [...new Set(tinhHuongTrongNhom(so).flatMap(chuTinhHuong))];

export const chuCanCu = (): string[] =>
  gon([CAN_CU.van_ban, ...Object.values(CAN_CU.trich).flatMap((x) => [/^Điều \d+$/.test(x.dieu) ? undefined : x.dieu, x.ten_dieu, x.van_ban, ...x.lines])]);
