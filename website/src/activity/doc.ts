// Nội dung bài viết Hoạt động = mảng KHỐI (JSON của trình soạn thảo TipTap), không phải HTML. Máy chủ kiểm lại từng khối
// (activity_doc_check, migration 056); trang công khai vẽ bằng DocView (chỉ các khối trong danh sách) → không có đường chèn mã.

export interface DocMark {
  type: "bold" | "italic" | "underline" | "strike" | "link";
  attrs?: { href?: string };
}
export interface DocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  text?: string;
  marks?: DocMark[];
}

/** Tên miền liên kết ngoài được phép (khớp app_settings.activity_link_domains ở migration 056). */
export const LINK_DOMAINS = ["giaothonghocduong.com", "vbpl.vn", "chinhphu.vn", "baochinhphu.vn", "csgt.vn", "moet.gov.vn", "bocongan.gov.vn"];

/** Liên kết hợp lệ: đường dẫn nội bộ "/…" hoặc https tới tên miền (con) trong danh sách. */
export function hrefOk(href: string): boolean {
  if (/^\/(?!\/)[A-Za-z0-9/_.#?=&%-]*$/.test(href)) return true;
  const m = /^https:\/\/([A-Za-z0-9.-]+)(?:[/?#]|$)/.exec(href);
  if (!m || /[\s<>"]/.test(href)) return false;
  const host = m[1].toLowerCase();
  return LINK_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}

/** Mã video YouTube từ đường dẫn (youtube.com/watch?v=…, youtu.be/…, /shorts/…, /embed/…) hoặc chính mã 11 ký tự. */
export function youtubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(s);
  return m ? m[1] : null;
}

/** Đường dẫn bài từ tiêu đề tiếng Việt: "Buổi trải nghiệm điểm mù" → "buoi-trai-nghiem-diem-mu". */
export function slugify(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** Mã các ảnh dùng trong nội dung. */
export function docMediaIds(blocks: DocNode[]): string[] {
  const out = new Set<string>();
  const walk = (n: DocNode) => {
    const id = n.attrs?.mediaId;
    if (typeof id === "string") out.add(id);
    n.content?.forEach(walk);
  };
  blocks.forEach(walk);
  return [...out];
}

/** Chữ thuần của nội dung (đếm chữ, tóm tắt tự động). */
export function docText(blocks: DocNode[]): string {
  const parts: string[] = [];
  const walk = (n: DocNode) => {
    if (n.text) parts.push(n.text);
    n.content?.forEach(walk);
    if (["paragraph", "heading", "listItem"].includes(n.type)) parts.push(" ");
  };
  blocks.forEach(walk);
  return parts.join("").replace(/\s+/g, " ").trim();
}

export const wordCount = (blocks: DocNode[]) => (docText(blocks).match(/\S+/g) ?? []).length;
