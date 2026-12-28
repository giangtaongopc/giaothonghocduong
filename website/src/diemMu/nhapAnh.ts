// Nhập cả bộ ảnh minh hoạ vào Thoát Điểm Mù (trang /admin/thoat-diem-mu): đọc bảng kê anh-dai-dien.json, ghép với tệp ảnh
// và ảnh đã có trong database để biết ảnh nào cần tải, ảnh nào làm dở, ảnh nào đã xong. TypeScript thuần (test nhapAnh.test.ts).
// Chạy lại được: nhận ra ảnh cũ qua đúng câu mô tả (alt) của tình huống đó.
import { DM_IMAGE_KINDS, DM_LICENSES, type DmImageKind, type DmLicense, type DmStatus } from "./constants";

export const TEN_BANG_KE = "anh-dai-dien.json";

export interface MucAnh {
  id: string;
  /** Tên tệp ảnh, không kèm thư mục */
  tep: string;
  kind: DmImageKind;
  license: DmLicense;
  alt: string;
  caption: string;
}

/** Đọc bảng kê; dòng sai thì bỏ qua và ghi lý do. `maHopLe`: mã tình huống đang có trên web. */
export function docBangKe(chu: string, maHopLe: ReadonlySet<string>): { muc: MucAnh[]; loi: string[] } {
  let mang: unknown;
  try {
    mang = JSON.parse(chu);
  } catch {
    return { muc: [], loi: [`${TEN_BANG_KE} không đọc được.`] };
  }
  if (!Array.isArray(mang)) return { muc: [], loi: [`${TEN_BANG_KE} phải là một danh sách.`] };
  const muc: MucAnh[] = [];
  const loi: string[] = [];
  const daCo = new Set<string>();
  mang.forEach((r: unknown, i) => {
    const x = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
    const s = (k: string) => (typeof x[k] === "string" ? (x[k] as string).trim() : "");
    const id = s("id");
    const ten = id || `Dòng ${i + 1}`;
    const tep = s("tep").split(/[\\/]/).pop() ?? "";
    const alt = s("alt");
    const caption = s("caption");
    if (!maHopLe.has(id)) loi.push(`${ten}: không có tình huống này trên web.`);
    else if (daCo.has(id)) loi.push(`${ten}: bị ghi hai lần.`);
    else if (!/\.(webp|jpe?g|png)$/i.test(tep)) loi.push(`${ten}: thiếu tên tệp ảnh.`);
    else if (alt.length < 3 || alt.length > 200) loi.push(`${ten}: mô tả ảnh phải từ 3 đến 200 ký tự.`);
    else if (caption.length > 300) loi.push(`${ten}: chú thích dài quá 300 ký tự.`);
    else if (!Object.hasOwn(DM_IMAGE_KINDS, s("kind"))) loi.push(`${ten}: loại ảnh không đúng.`);
    else if (!(DM_LICENSES as readonly string[]).includes(s("license"))) loi.push(`${ten}: giấy phép không đúng.`);
    else {
      daCo.add(id);
      muc.push({ id, tep, alt, caption, kind: s("kind") as DmImageKind, license: s("license") as DmLicense });
    }
  });
  return { muc, loi };
}

export interface AnhDaCo {
  id: string;
  situation_id: string;
  alt: string;
  is_cover: boolean;
  status: DmStatus;
}

export interface ViecAnh<F> {
  muc: MucAnh;
  /** Tệp cần tải; null = ảnh đã nằm trong kho từ lần chạy trước, chỉ điền nốt thông tin */
  file: F | null;
  /** Mã ảnh đã có (làm nốt), null = ảnh mới */
  anhId: string | null;
  /** Đặt làm ảnh bìa? Tình huống đã có ảnh bìa khác thì giữ nguyên bìa cũ. */
  datBia: boolean;
}

/** Ảnh "Đã đăng" hoặc "Ẩn" cùng mô tả = đã xử lý, không đụng vào. Ảnh còn "Nháp" = lần trước làm dở, làm nốt. */
export function lapKeHoach<F extends { name: string }>(muc: MucAnh[], files: F[], daCo: AnhDaCo[]) {
  const theoTen = new Map(files.map((f) => [f.name.toLowerCase(), f]));
  const viec: ViecAnh<F>[] = [];
  const xong: string[] = [];
  const thieuTep: string[] = [];
  const giuBia: string[] = [];
  for (const m of muc) {
    const cung = daCo.filter((a) => a.situation_id === m.id);
    const cu = cung.find((a) => a.alt.trim() === m.alt);
    if (cu && cu.status !== "nhap") {
      xong.push(m.id);
      continue;
    }
    const file = cu ? null : (theoTen.get(m.tep.toLowerCase()) ?? null);
    if (!cu && !file) {
      thieuTep.push(m.id);
      continue;
    }
    const biaKhac = cung.some((a) => a.is_cover && a !== cu);
    if (biaKhac) giuBia.push(m.id);
    viec.push({ muc: m, file, anhId: cu?.id ?? null, datBia: !biaKhac });
  }
  return { viec, xong, thieuTep, giuBia };
}
