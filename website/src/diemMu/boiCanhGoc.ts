// 7 mục "Bối cảnh tình huống" lấy từ ngân hàng của chủ dự án (Ngan_hang_diem_mu_V4_3, trường boi_canh) – thuần TS.
// Chỉ bỏ những câu ghi chú cho người dựng game (không dành cho người đọc) và nhãn đầu câu trùng với tên mục; không thêm chữ.
import type { BoiCanh } from "./types";

/** Tên trường trong ngân hàng V4.3 → khoá của trang web. */
const KHOA: Record<string, keyof BoiCanh> = {
  nguyen_nhan: "nguyen_nhan",
  xe_thuong_gap: "loai_xe_thuong_gap",
  loai_duong: "loai_duong",
  xe_co_mat: "xe_co_mat",
  mat_do_giao_thong: "mat_do",
  bien_bao: "bien_bao",
  dac_biet: "dac_biet",
};

/** Câu ghi chú nội bộ cho việc dựng game / duyệt bản đồ – không hiện cho học sinh. */
const CAU_NOI_BO = [/trong game/i, /dựng game/i, /tài nguyên tối thiểu/i, /hiện trường gốc/i, /^Chỉ hiển thị khi/i];

/** Nhãn đầu câu lặp lại tên mục → bỏ (mật độ giữ chữ "Giả định" để không hiểu nhầm là số liệu thật). */
const NHAN_DAU: [RegExp, string][] = [
  [/^Đối tượng\/phương tiện thường gặp:\s*/, ""],
  [/^Loại đường và đặc điểm bố trí:\s*/, ""],
  [/^Thành phần hiện trường:\s*/, ""],
  [/^Mật độ \/ thời điểm giả định để mô phỏng:\s*/, "Giả định: "],
  [/^Bối cảnh đặc thù:\s*/, ""],
];

export function lamSachMuc(x: string): string {
  let s = x
    .split(/(?<=\.)\s+/)
    .filter((c) => !CAU_NOI_BO.some((re) => re.test(c)))
    .join(" ")
    .trim();
  for (const [re, thay] of NHAN_DAU) s = s.replace(re, thay);
  return s;
}

export function lamSachBoiCanh(raw: Record<string, string | null | undefined>): Partial<BoiCanh> {
  const out: Partial<BoiCanh> = {};
  for (const [k, v] of Object.entries(raw)) {
    const khoa = KHOA[k];
    if (khoa && typeof v === "string" && v.trim()) out[khoa] = lamSachMuc(v);
  }
  return out;
}
