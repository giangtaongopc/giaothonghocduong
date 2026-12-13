// Thu nhỏ ảnh tình huống ngay trên trình duyệt trước khi gửi AI ("Luật chạy được" GĐ4 – thêm hình).
// Vẽ lại lên canvas rồi xuất JPEG → bỏ hết EXIF (GPS, máy chụp, giờ chụp); cạnh dài nhất ≤ 1024 px để nhẹ (~100–250 KB).
// Ảnh chỉ ở trong bộ nhớ trang và gửi một lần cho AI đọc; máy chủ không lưu.
export type SituationPhoto = { id: string; mime: "image/jpeg"; data: string; url: string };

export const PHOTO_MAX_SIDE = 1024;

export async function shrinkPhoto(file: File): Promise<SituationPhoto> {
  if (!file.type.startsWith("image/")) throw new Error("not_image");
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const s = Math.min(1, PHOTO_MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * s));
  c.height = Math.max(1, Math.round(bmp.height * s));
  const g = c.getContext("2d");
  if (!g) throw new Error("no_canvas");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const url = c.toDataURL("image/jpeg", 0.82);
  return { id: `${file.size}-${file.lastModified}-${c.width}x${c.height}`, mime: "image/jpeg", data: url.slice(url.indexOf(",") + 1), url };
}
