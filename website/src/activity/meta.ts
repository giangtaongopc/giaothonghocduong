// Tiêu đề + mô tả trang Hoạt động (trình duyệt). Máy chủ dựng HTML (api/_activity-ssr.js) dùng cùng cách ghép để thẻ
// <title> lúc chia sẻ và lúc xem giống nhau. Tên "Giao Thông Học Đường" luôn có trong tiêu đề.
import type { PageMeta } from "@/seo/meta";
import type { PubAlbum, PubPost } from "./publicApi";

const BRAND = "Giao Thông Học Đường";
const cut = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…`);

export const postPath = (p: Pick<PubPost, "format" | "slug">) => `/hoat-dong/${p.format === "video" ? "video" : "bai-viet"}/${p.slug}`;

export const postMeta = (p: Pick<PubPost, "title" | "seo_title" | "seo_description" | "summary">): PageMeta => ({
  title: `${p.seo_title ?? p.title} | ${BRAND}`,
  description: cut(p.seo_description ?? p.summary ?? `${p.title} – Hoạt động của ${BRAND}.`, 170),
});

export const albumMeta = (a: Pick<PubAlbum, "title" | "summary" | "items">): PageMeta => ({
  title: `${a.title} – Album ảnh | ${BRAND}`,
  description: cut(a.summary ?? `${a.items.length} ảnh – ${a.title}. Hoạt động của ${BRAND}.`, 170),
});
