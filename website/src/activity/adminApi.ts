// Gọi máy chủ cho trang quản trị Hoạt động (migration 056). Máy chủ kiểm lại mọi quyền + mọi trường dữ liệu.
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ApiError, client } from "@/lib/api";
import type { DocNode } from "./doc";

export type Keys = Partial<Record<"sm" | "md" | "lg", string>>;
export type PostStatus = "draft" | "pending" | "scheduled" | "published" | "archived";
export type AlbumStatus = "draft" | "pending" | "published" | "archived";

export interface Bootstrap {
  is_manager: boolean;
  school_id: string | null;
  school_name: string | null;
  categories: Category[];
  tags: { slug: string; label: string }[];
  consents: { id: string; event_name: string; school_id: string; school_name: string | null; valid: boolean; granted_on: string; valid_until: string | null }[];
  schools: { id: string; name: string }[];
}
export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort: number;
  posts: number;
}
export interface MediaItem {
  id: string;
  kind: "image";
  status: "processing" | "ready" | "hidden";
  source: "staff" | "student" | "sample";
  keys: Keys;
  width: number | null;
  height: number | null;
  blurhash: string | null;
  alt: string | null;
  caption: string | null;
  has_people: boolean;
  consent_id: string | null;
  credit_author: string | null;
  credit_source: string | null;
  credit_license: string | null;
  uploader: string | null;
  school_id: string | null;
  used: number;
  created_at: string;
}
export interface PostRow {
  id: string;
  slug: string;
  title: string;
  status: PostStatus;
  category: string | null;
  author: string | null;
  school: string | null;
  thumb: Keys | null;
  version: number;
  updated_at: string;
  published_at: string | null;
  publish_at: string | null;
  reject_reason: string | null;
}
export interface Post {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  blocks: DocNode[];
  category_id: string | null;
  cover_id: string | null;
  thumb_id: string | null;
  share_image_id: string | null;
  comment_mode: "preset" | "moderated" | "off";
  /** Bài viết | Video (migration 057): thẻ Video có nút phát + thời lượng; video chính = khối video đầu tiên */
  format: "article" | "video";
  video_seconds: number | null;
  school_id: string | null;
  show_school: boolean;
  status: PostStatus;
  reject_reason: string | null;
  publish_at: string | null;
  published_at: string | null;
  reading_min: number | null;
  seo_title: string | null;
  seo_description: string | null;
  version: number;
  author: string | null;
  tags: string[];
  revisions: { version: number; edited_at: string; by: string | null; note: string | null }[];
  updated_at: string;
}
export type PostInput = Omit<
  Post,
  "id" | "status" | "reject_reason" | "publish_at" | "published_at" | "reading_min" | "author" | "revisions" | "updated_at" | "version"
> & {
  id?: string;
  version?: number;
  note?: string;
};

const ERRORS: [string, string][] = [
  ["mfa_required", "Cần đăng nhập 2 lớp để quản lý Hoạt động."],
  ["video_missing", "Bài loại Video cần có ít nhất một khối Video YouTube trong nội dung."],
  ["bad_format", "Loại bài không hợp lệ."],
  ["not admin", 'Tài khoản chưa được bật quyền "Hoạt động".'],
  ["not_allowed", "Không có quyền với nội dung này (giáo viên chỉ làm được với nội dung trường mình và không tự đăng)."],
  ["slug_taken", "Đường dẫn này đã có bài / album khác dùng – đổi đường dẫn khác."],
  ["post_conflict", "Bài vừa được người khác lưu. Tải lại trang để xem bản mới rồi sửa tiếp (bản đang soạn sẽ mất nếu tải lại – hãy chép nội dung trước)."],
  ["doc_invalid:image", "Có ảnh không dùng được (ảnh đã xoá, hoặc ảnh của trường khác)."],
  ["doc_invalid:link", "Có liên kết tới trang ngoài danh sách cho phép (chỉ nhận đường dẫn trong web hoặc trang cơ quan nhà nước trong danh sách)."],
  ["doc_invalid:quiz", "Câu hỏi nhanh phải là câu đã duyệt và có căn cứ."],
  ["doc_invalid:cta", "Nút dẫn chỉ trỏ tới trang trong web (bắt đầu bằng /)."],
  ["doc_invalid", "Nội dung có định dạng chưa hỗ trợ – xoá phần vừa dán vào rồi thử lại."],
  ["consent_required", "Có ảnh có học sinh chưa gắn giấy đồng ý còn hiệu lực (đủ phụ huynh + học sinh) – chưa đăng được."],
  ["media_not_ready", "Có ảnh chưa tải xong hoặc đã bị ẩn."],
  ["post_empty", "Bài chưa có nội dung."],
  ["album_empty", "Album chưa có ảnh."],
  ["bad_time", "Giờ hẹn phải ở tương lai."],
  ["reason_required", "Cần ghi lý do (3–300 ký tự)."],
  ["category_not_found", "Danh mục không còn – chọn danh mục khác."],
  ["consent_not_found", "Không tìm thấy giấy đồng ý này."],
  ["media_in_use", "Ảnh đang dùng trong bài / album / banner – gỡ khỏi chỗ đó trước khi xoá."],
  ["link_not_allowed", "Đường dẫn của nút không nằm trong danh sách cho phép."],
  ["banner_image_required", "Banner đăng lên phải có ảnh (máy tính)."],
  ["bad_status", "Trạng thái hiện tại không làm được thao tác này."],
  ["check constraint", "Thông tin chưa hợp lệ (độ dài, ký tự < > …)."],
  ["not_found", "Không còn mục này – tải lại trang."],
];

function apiError(e: { message: string; code?: string }): ApiError {
  if (e.code === "PGRST202" || e.code === "PGRST205") return new ApiError("Máy chủ chưa chạy file SQL 056 (Hoạt động GĐ2).", "needs_migration");
  const hit = ERRORS.find(([k]) => e.message.includes(k));
  return new ApiError(hit ? hit[1] : "Thao tác chưa thành công, thử lại sau.", hit?.[0] ?? "failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw apiError(error);
  return data as T;
}

export const getBootstrap = () => rpc<Bootstrap>("activity_admin_bootstrap");
export const saveCategory = (c: { id?: string; slug: string; name: string; description?: string | null; sort?: number }) =>
  rpc<string>("activity_category_save", { p: c });
export const deleteCategory = (id: string) => rpc<void>("activity_category_delete", { p_id: id });
export const saveTag = (slug: string, label: string) => rpc<void>("activity_tag_save", { p_slug: slug, p_label: label });
export const deleteTag = (slug: string) => rpc<void>("activity_tag_delete", { p_slug: slug });

export const listMedia = (q?: string, before?: string) => rpc<MediaItem[]>("activity_media_list", { p_q: q ?? null, p_before: before ?? null, p_limit: 60 });
export const updateMedia = (
  id: string,
  p: Partial<Pick<MediaItem, "alt" | "caption" | "has_people" | "consent_id" | "credit_author" | "credit_source" | "credit_license">>,
) => rpc<void>("activity_media_update", { p_id: id, p });
/** Xoá ảnh chưa dùng (Edge Function xoá tệp trong kho). */
export async function deleteMedia(id: string): Promise<void> {
  const { error } = await client().functions.invoke("activity-media", { body: { action: "delete", media_id: id } });
  if (!error) return;
  let msg = "server_error";
  if (error instanceof FunctionsHttpError) msg = ((await error.context.json().catch(() => ({}))) as { error?: string }).error ?? msg;
  throw apiError({ message: msg });
}

export const listPosts = (status?: PostStatus | null, q?: string) =>
  rpc<PostRow[]>("activity_post_list", { p_status: status ?? null, p_q: q ?? null, p_category: null });
export const getPost = (id: string) => rpc<Post>("activity_post_get", { p_id: id });
export const savePost = (p: PostInput) => rpc<{ id: string; slug: string; version: number; status: PostStatus }>("activity_post_save", { p });
export const setPostStatus = (id: string, action: "submit" | "publish" | "schedule" | "unpublish" | "archive" | "reject", reason?: string, at?: string) =>
  rpc<PostStatus>("activity_post_status", { p_id: id, p_action: action, p_reason: reason ?? null, p_at: at ?? null });
export const getRevision = (id: string, version: number) =>
  rpc<{ version: number; title: string; summary: string | null; blocks: DocNode[]; by: string | null; edited_at: string }>("activity_post_revision", {
    p_id: id,
    p_version: version,
  });
export const restoreRevision = (id: string, version: number) => rpc<{ id: string; version: number }>("activity_post_restore", { p_id: id, p_version: version });
export const deletePost = (id: string) => rpc<void>("activity_post_delete", { p_id: id });
export const searchQuiz = (q: string) =>
  rpc<{ id: string; part: number; kind: string; prompt: string; options: unknown }[]>("activity_quiz_search", { p_q: q });

export interface AlbumRow {
  id: string;
  slug: string;
  title: string;
  status: AlbumStatus;
  school: string | null;
  cover: Keys | null;
  items: number;
  event_date: string | null;
  updated_at: string;
  published_at: string | null;
  reject_reason: string | null;
  consent_ok: boolean;
}
export interface AlbumItem {
  media_id: string;
  caption: string | null;
  keys: Keys;
  alt: string | null;
  width: number | null;
  height: number | null;
  blurhash: string | null;
  has_people: boolean;
  status: string;
}
export interface Album {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  event_date: string | null;
  school_id: string | null;
  contest_room_id: string | null;
  show_school: boolean;
  cover_id: string | null;
  consent_id: string | null;
  status: AlbumStatus;
  reject_reason: string | null;
  items: AlbumItem[];
  tags: string[];
}
export const listAlbums = (status?: AlbumStatus | null) => rpc<AlbumRow[]>("activity_album_list", { p_status: status ?? null });
export const getAlbum = (id: string) => rpc<Album>("activity_album_get", { p_id: id });
export const saveAlbum = (p: Record<string, unknown>) => rpc<{ id: string; slug: string; status: AlbumStatus }>("activity_album_save", { p });
export const setAlbumStatus = (id: string, action: "submit" | "publish" | "unpublish" | "archive" | "reject", reason?: string) =>
  rpc<AlbumStatus>("activity_album_status", { p_id: id, p_action: action, p_reason: reason ?? null });
export const deleteAlbum = (id: string) => rpc<void>("activity_album_delete", { p_id: id });

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  image_desktop_id: string | null;
  image_mobile_id: string | null;
  desktop: (MediaItem & { keys: Keys }) | null;
  mobile: (MediaItem & { keys: Keys }) | null;
  cta_label: string | null;
  cta_href: string | null;
  placement: "home" | "activity";
  starts_at: string | null;
  ends_at: string | null;
  priority: number;
  status: "draft" | "published" | "archived";
  updated_at: string;
}
export const listBanners = () => rpc<Banner[]>("activity_banner_list");
export const saveBanner = (p: Record<string, unknown>) => rpc<string>("activity_banner_save", { p });
export const deleteBanner = (id: string) => rpc<void>("activity_banner_delete", { p_id: id });

export interface Consent {
  id: string;
  school_id: string;
  contest_room_id: string | null;
  event_name: string;
  purpose: string;
  method: "paper_signed" | "online";
  guardian_consent: boolean;
  child_consent: boolean;
  granted_on: string;
  valid_until: string | null;
  revoked_at: string | null;
  revoked_reason: string | null;
  note: string | null;
  created_at: string;
}
export const listConsents = () => rpc<Consent[]>("activity_admin_consents");
export const saveConsent = (p: Record<string, unknown>) => rpc<string>("activity_consent_save", { p });
export const revokeConsent = (id: string, reason: string) => rpc<void>("activity_consent_revoke", { p_id: id, p_reason: reason });

export interface Queue {
  posts: { id: string; title: string; author: string | null; school: string | null; at: string }[];
  albums: { id: string; title: string; author: string | null; school: string | null; at: string }[];
  comments: { id: string; body: string | null; nick: string | null; content_type: string; content_id: string; at: string }[];
  submissions: { id: string; title: string; description: string; nick: string | null; province: string | null; at: string; media: Keys[] }[];
  reports: { id: string; content_type: string; content_id: string; reason: string; note: string | null; reporter: string | null; at: string }[];
  takedowns: {
    id: string;
    content_type: string;
    content_id: string | null;
    content_url: string | null;
    requester_name: string;
    requester_email: string;
    relation: string | null;
    reason: string;
    created_at: string;
  }[];
}
export const getQueue = () => rpc<Queue>("activity_queue");
export const moderateComment = (id: string, action: "show" | "hide") => rpc<void>("activity_comment_moderate", { p_id: id, p_action: action });
export const moderateSubmission = (id: string, action: "publish" | "reject" | "remove", reason?: string) =>
  rpc<void>("activity_submission_moderate", { p_id: id, p_action: action, p_reason: reason ?? null });
export const handleReport = (id: string, action: "dismiss" | "action") => rpc<void>("activity_report_handle", { p_id: id, p_action: action });
export const handleTakedown = (id: string, action: "remove" | "reject", note: string) =>
  rpc<void>("activity_takedown_handle", { p_id: id, p_action: action, p_note: note });

export const listLog = () =>
  rpc<{ id: number; action: string; actor: string; target_id: string | null; detail: Record<string, unknown>; reason: string | null; created_at: string }[]>(
    "activity_log_list",
    { p_limit: 300 },
  );

/** Thông tin công khai của ảnh (xem trước trong trình soạn / trang công khai). */
export const mediaInfo = (ids: string[]) =>
  ids.length === 0
    ? Promise.resolve([])
    : rpc<
        {
          id: string;
          status: string;
          width: number | null;
          height: number | null;
          blurhash: string | null;
          alt: string | null;
          caption: string | null;
          keys: Keys;
          credit_author: string | null;
          credit_source: string | null;
          credit_license: string | null;
          source: string;
        }[]
      >("activity_media_info", { p_ids: ids });
