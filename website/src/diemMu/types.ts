// THOÁT ĐIỂM MÙ – kiểu dữ liệu của bản CÔNG KHAI (đã lọc) mà trang web đọc.
// Nguồn gốc: src/data/diem-mu/ngan-hang-v4_2.json (chủ dự án soạn, KHÔNG sửa tay) + boi-canh.json + anh.json
// → scripts/gen_diem_mu.ts → src/data/diem-mu/thoat-diem-mu.gen.json (chỉ giữ trường trong danh sách cho phép;
// dieu_luat_doi_chieu chỉ dùng nội bộ nên không bao giờ vào bản công khai / gói JavaScript).
// TypeScript thuần – không phụ thuộc React, chạy được trong Node.

export const VAI_IDS = ["DI_BO", "XE_DAP", "XE_MAY", "O_TO", "XE_LON", "QUAN_SAT"] as const;
export type Vai = (typeof VAI_IDS)[number];

/** 6 loại xe lớn có trang /chuyen-de/diem-mu/:xe (trùng BigVehicleId ở src/game/logic/bigVehicles.ts). */
export type XeLonId = "container" | "xe-tai" | "xe-tron-be-tong" | "xe-bon-xang-dau" | "xe-buyt" | "xe-giuong-nam";

export interface ThaoTac {
  nhom: string;
  mo_ta: string;
}

/** Ảnh thật – chỉ ảnh chủ dự án gửi, đã nén, lưu ở public/images/thoat-diem-mu/. */
export interface Anh {
  /** Đường dẫn trong web, luôn bắt đầu bằng /images/thoat-diem-mu/ */
  url: string;
  nguon: string;
  giay_phep: string;
}

/** Câu trả lời 7 mục chủ dự án gửi trước khi dựng cảnh minh hoạ (lưu để không hỏi lại). */
export interface BoiCanh {
  nguyen_nhan: string;
  loai_xe_thuong_gap: string;
  loai_duong: string;
  xe_co_mat: string;
  mat_do: string;
  bien_bao: string;
  dac_biet: string;
}

export interface TinhHuong {
  id: string;
  core_id: string;
  ten: string;
  /** Số nhóm 1–26 */
  nhom: number;
  mo_ta: string;
  loai_diem_mu: string;
  vai_choi: Vai;
  vai_tro_goc: string;
  do_kho: string;
  do_tuoi: string;
  giai_thich_replay: string;
  /** "Đừng làm" – một hoặc nhiều ý */
  hanh_dong_sai: string[];
  /** "Nên làm" – một hoặc nhiều ý */
  dap_an: string[];
  thao_tac: { bat_buoc: string[]; chap_nhan_them: string[]; sai: string[] };
  trang_thai_tham_dinh: string;
  anh: Anh | null;
  boi_canh: BoiCanh | null;
  /** Loại xe lớn liên quan → liên kết sang /chuyen-de/diem-mu/:xe */
  xe_lon: XeLonId[];
}

export interface Nhom {
  so: number;
  ten: string;
}

export interface NganHang {
  phien_ban: string;
  ngay: string;
  vai: Record<Vai, string>;
  nhom: Nhom[];
  thao_tac_dung: Record<string, ThaoTac>;
  thao_tac_sai: Record<string, ThaoTac>;
  tinh_huong: TinhHuong[];
}
