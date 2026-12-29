/** Đường dẫn chỉ có nội dung công khai bằng tiếng Việt. */
export const vietnameseOnly = (path: string) => /^\/(hoat-dong|thoat-diem-mu|van-ban-luat)(\/|$)/i.test(path);

/** Phòng riêng, hồ sơ và trang quản trị do robots.txt xử lý ở mọi ngôn ngữ. */
export function needsNoIndex(path: string, lang: string): boolean {
  const normalized = path.replace(/\/+$/, "");
  return (
    /^\/(?:dang-?nhap|doi-mat-khau|dat-lai-mat-khau|chung-nhan|may-chieu|phu-huynh|xem-mau-xe|thi|tinh-huong\/in|choi\/lai-xe\/demo|choi-nhanh\/vao|sa-hinh-a1\/(?:giam-khao|phong|kiem-tra-ban-phim))$/i.test(
      normalized,
    ) ||
    /^\/(?:verify|vao|khao-sat|choi-nhanh\/mot-minh|sa-hinh-a1\/vao)(\/|$)/i.test(normalized) ||
    (lang !== "vi" && vietnameseOnly(normalized))
  );
}
