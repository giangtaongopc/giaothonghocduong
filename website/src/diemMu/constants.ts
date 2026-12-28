// THOÁT ĐIỂM MÙ – danh mục dùng chung cho database (migration 082), trang quản trị và trang công khai.
// TypeScript thuần (test supabase/tests/thoatDiemMu.test.ts so khớp với SQL).

export const DM_BUCKET = "thoat-diem-mu";
/** Kho giới hạn 200 KB; trình duyệt nén về ≤ 150 KB trước khi tải. */
export const DM_IMAGE_MAX_BYTES = 150 * 1024;
export const DM_IMAGE_MAX_SIDE = 1280;
export const DM_IMAGE_PATH = /^anh\/BM[0-9]{3}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$/;

/** Khớp public.dm_licenses() */
export const DM_LICENSES = ["Tự chụp / tự vẽ", "Được tác giả cho phép", "CC0 1.0", "CC BY 4.0", "CC BY-SA 4.0", "Phạm vi công cộng"] as const;
export type DmLicense = (typeof DM_LICENSES)[number];
export const DM_LICENSE_SELF: DmLicense = "Tự chụp / tự vẽ";

export const DM_IMAGE_KINDS = {
  hien_truong: "Hiện trường",
  goc_nhin: "Góc nhìn người tham gia",
  so_do: "Sơ đồ",
  minh_hoa: "Minh hoạ",
  khac: "Khác",
} as const;
export type DmImageKind = keyof typeof DM_IMAGE_KINDS;

/** Tiêu đề khung ảnh theo loại ảnh đang có: ảnh chụp từ mô phỏng / sơ đồ KHÔNG được gọi là "ảnh thật". */
export function tieuDeAnh(kinds: DmImageKind[]): string {
  if (!kinds.length) return "Hình ảnh";
  const ve = kinds.filter((k) => k === "minh_hoa" || k === "so_do").length;
  return ve === kinds.length ? "Ảnh minh hoạ" : ve ? "Ảnh thật và minh hoạ" : "Ảnh thật";
}

export const DM_STATUS = { nhap: "Nháp", da_dang: "Đã đăng", an: "Ẩn" } as const;
export type DmStatus = keyof typeof DM_STATUS;

/** Điều kiện để một ảnh được "Đã đăng" (giống ràng buộc dm_images_publish_check). Trả về lý do thiếu, rỗng = đủ. */
export function dmPublishMissing(img: { author: string | null; license: string | null; source_url: string | null }): string[] {
  const miss: string[] = [];
  if (!img.author?.trim()) miss.push("tác giả");
  if (!img.license) miss.push("giấy phép");
  if (img.license && img.license !== DM_LICENSE_SELF && !img.source_url?.trim()) miss.push("đường dẫn nguồn");
  return miss;
}
