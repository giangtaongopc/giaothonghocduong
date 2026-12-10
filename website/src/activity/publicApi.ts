// Đọc nội dung Hoạt động ĐÃ ĐĂNG (migration 057) – gọi thẳng REST của Supabase bằng khoá công khai, không tải thư viện
// supabase-js (trang chủ + /hoat-dong mở nhanh trên điện thoại). Máy chủ chỉ trả cột an toàn: biệt danh, ảnh công khai,
// tên trường khi nội dung cho phép; không có email / họ tên thật / bản gốc ảnh / đáp án câu hỏi.
import { isDemoMode, supabaseAnonKey, supabaseUrl } from "@/lib/supabaseConfig";
import type { DocNode } from "./doc";
import type { PublicKeys } from "./mediaUrl";
import { currentLang, DATE_LOCALE } from "@/i18n";

export type ContentKind = "album" | "post" | "video" | "submission";

export interface PubMedia {
  id: string;
  keys: PublicKeys;
  width: number | null;
  height: number | null;
  blurhash: string | null;
  alt: string | null;
  caption?: string | null;
  source?: string;
  credit_author?: string | null;
  credit_source?: string | null;
  credit_license?: string | null;
  /** chú thích riêng trong album */
  item_caption?: string;
}

export interface FeedCard {
  kind: ContentKind;
  id: string;
  slug?: string;
  title: string;
  summary?: string;
  published_at: string;
  school?: string;
  image?: PubMedia;
  reading_min?: number;
  video_seconds?: number;
  category?: string;
  count?: number;
  thumbs?: PubMedia[];
  nickname?: string;
  province?: string;
}

export interface FeedFilter {
  kind?: ContentKind | "all";
  school?: string;
  month?: string;
  q?: string;
  /** slug danh mục (058) */
  category?: string;
  /** slug nhãn (058) */
  tag?: string;
  before_at?: string;
  before_id?: string;
  limit?: number;
}
export interface FeedPage {
  items: FeedCard[];
  next?: { before_at: string; before_id: string } | null;
}

export interface PubQuiz {
  prompt: string;
  options: { id: string; text: string }[];
  media?: { kind: "image" | "video"; src: string; width?: number; height?: number; title?: string };
}
export interface PubAlbumRef {
  slug: string;
  title: string;
  count: number;
  items: PubMedia[];
}

export interface PubPost {
  id: string;
  slug: string;
  format: "article" | "video";
  title: string;
  summary?: string;
  blocks: DocNode[];
  cover_id?: string;
  thumb_id?: string;
  share_image_id?: string;
  video_id?: string;
  video_seconds?: number;
  reading_min?: number;
  published_at: string;
  updated_at: string;
  comment_mode: "preset" | "moderated" | "off";
  seo_title?: string;
  seo_description?: string;
  author?: string;
  school?: string;
  category?: { slug: string; name: string };
  tags: { slug: string; label: string }[];
  media: Record<string, PubMedia>;
  albums: Record<string, PubAlbumRef>;
  quizzes: Record<string, PubQuiz>;
  related: FeedCard[];
}

export interface PubAlbum {
  id: string;
  slug: string;
  title: string;
  summary?: string;
  event_date?: string;
  published_at: string;
  updated_at: string;
  school?: string;
  cover?: PubMedia;
  items: PubMedia[];
  tags: { slug: string; label: string }[];
  related: FeedCard[];
}

export interface PubBanner {
  id: string;
  title: string;
  subtitle?: string;
  cta_label?: string;
  cta_href?: string;
  desktop?: PubMedia;
  mobile?: PubMedia;
}

export interface PubNumbers {
  students: number;
  schools: number;
  plays: number;
}

export class PublicApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

async function rpc<T>(fn: string, args: Record<string, unknown> = {}, signal?: AbortSignal): Promise<T> {
  if (isDemoMode) throw new PublicApiError("Bản chạy thử chưa nối máy chủ – chưa có nội dung Hoạt động.", "demo");
  let res: Response;
  try {
    res = await fetch(`${supabaseUrl!.replace(/\/+$/, "")}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: supabaseAnonKey!, Authorization: `Bearer ${supabaseAnonKey!}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new PublicApiError("Chưa tải được nội dung – kiểm tra kết nối mạng rồi thử lại.", "network");
  }
  if (!res.ok) {
    let code = String(res.status);
    try {
      code = ((await res.json()) as { message?: string }).message ?? code;
    } catch {
      /* không phải JSON */
    }
    throw new PublicApiError(code === "not_found" ? "Không tìm thấy nội dung." : "Chưa tải được nội dung – kiểm tra mạng rồi thử lại.", code);
  }
  return (await res.json()) as T;
}

export const fetchFeed = (f: FeedFilter, signal?: AbortSignal) => rpc<FeedPage>("activity_public_feed", { p_filter: f }, signal);
export interface PubFilters {
  schools: { id: string; name: string }[];
  months: string[];
  categories?: { slug: string; name: string; count: number }[];
  tags?: { slug: string; label: string; count: number }[];
}
export const fetchFilters = () => rpc<PubFilters>("activity_public_filters");
export const fetchPost = (slug: string) => rpc<PubPost | null>("activity_public_post", { p_slug: slug });
export const fetchAlbum = (slug: string) => rpc<PubAlbum | null>("activity_public_album", { p_slug: slug });
export const fetchBanners = (placement: "home" | "activity") => rpc<PubBanner[]>("activity_public_banners", { p_placement: placement });
export const fetchNumbers = () => rpc<PubNumbers>("activity_public_numbers");
/** Kết quả bình chọn "Bài viết hay nhất" tháng trước (061) – null khi máy chủ chưa cập nhật. */
export const fetchVoteResults = () =>
  rpc<{ month: string; top: { rank: number; votes: number; card: FeedCard }[] } | null>("activity_vote_results", {}).catch(() => null);
export const checkQuiz = (slug: string, question: string, choice: string) =>
  rpc<{ correct: boolean; answer: string; explanation?: string }>("activity_quiz_check", { p_slug: slug, p_question: question, p_choice: choice });

/** Đường dẫn trang của một thẻ. */
export function cardHref(c: Pick<FeedCard, "kind" | "slug" | "id">): string {
  if (c.kind === "album") return `/hoat-dong/album/${c.slug}`;
  if (c.kind === "video") return `/hoat-dong/video/${c.slug}`;
  if (c.kind === "post") return `/hoat-dong/bai-viet/${c.slug}`;
  return `/hoat-dong?bai=${c.id}`;
}

/** Dữ liệu trang đã có sẵn trong HTML do máy chủ dựng (api/hoat-dong.js) – đọc một lần để khỏi tải lại. */
export function takeSsrData<T>(kind: "post" | "album" | "feed", key: string): T | undefined {
  if (typeof document === "undefined") return undefined;
  const el = document.getElementById("activity-ssr");
  if (!el || el.dataset.kind !== kind || el.dataset.key !== key) return undefined;
  el.remove();
  try {
    return JSON.parse(el.textContent ?? "") as T;
  } catch {
    return undefined;
  }
}

/** "1:35" từ số giây. */
export function duration(sec?: number): string {
  if (!sec) return "";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = String(sec % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Ngày kiểu Việt Nam "09/11/2026". */
export const viDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString(DATE_LOCALE[currentLang()], { timeZone: "Asia/Ho_Chi_Minh" }) : "");
