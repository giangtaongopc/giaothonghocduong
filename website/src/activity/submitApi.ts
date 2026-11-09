// Bài học sinh gửi "Điểm nguy hiểm quanh trường em" (migration 062). Gửi / xem bài của mình: qua supabase-js (có phiên đăng
// nhập). Trang công khai: REST thẳng bằng khoá công khai (không tải supabase-js).
import { client } from "@/lib/api";
import { isDemoMode, supabaseAnonKey, supabaseUrl } from "@/lib/supabaseConfig";
import type { PubMedia } from "./publicApi";
import type { PublicKeys } from "./mediaUrl";

export interface PubSubmission {
  id: string;
  title: string;
  description: string;
  published_at: string;
  nickname?: string;
  avatar?: string;
  province?: string;
  ward?: string;
  school?: string;
  media: PubMedia[];
}
export interface SubmissionPage {
  items: PubSubmission[];
  next?: { before_at: string; before_id: string } | null;
  provinces: { id: number; name: string; count: number }[];
}
export interface MySubmission {
  id: string;
  title: string;
  description: string;
  status: "pending" | "published" | "rejected" | "removed";
  reject_reason: string | null;
  province: string | null;
  created_at: string;
  published_at: string | null;
  media: { id: string; keys: PublicKeys; width: number | null; height: number | null; blurhash: string | null; alt: string | null }[];
}

const ERRORS: Record<string, string> = {
  not_eligible: "Chỉ tài khoản học sinh đã hoàn tất hồ sơ mới gửi bài được (từ 16 tuổi trở xuống cần phụ huynh đồng ý).",
  rate_limited: "Bạn đã gửi nhiều bài – mỗi ngày tối đa 3 bài, tối đa 5 bài đang chờ duyệt.",
  bad_words: "Bài có từ chưa phù hợp – sửa lại giúp mình nhé.",
  no_links: "Bài không được chứa đường link.",
  no_contact: "Không ghi email hay số điện thoại trong bài.",
  bad_area: "Chọn tỉnh / thành và xã / phường cho đúng.",
  bad_media: "Cần 1 đến 4 ảnh do chính bạn tải lên.",
  bad_submission: "Tiêu đề cần 3–120 ký tự, mô tả 10–1500 ký tự.",
  not_found: "Không tìm thấy bài (có thể đã được duyệt).",
};

function fail(e: { message?: string } | null): never {
  const m = e?.message ?? "";
  const k = Object.keys(ERRORS).find((x) => m.includes(x));
  throw new Error(k ? ERRORS[k] : "Chưa gửi được – kiểm tra mạng rồi thử lại.");
}

export async function createSubmission(p: {
  title: string;
  description: string;
  province_id: number;
  ward_id?: number | null;
  show_school: boolean;
  media_ids: string[];
}): Promise<{ id: string }> {
  const { data, error } = await client().rpc("activity_submission_create", { p });
  if (error) fail(error);
  return data as { id: string };
}

export async function mySubmissions(): Promise<MySubmission[]> {
  const { data, error } = await client().rpc("activity_my_submissions");
  if (error) fail(error);
  return (data ?? []) as MySubmission[];
}

export async function deleteSubmission(id: string): Promise<void> {
  const { error } = await client().rpc("activity_submission_delete", { p_id: id });
  if (error) fail(error);
}

/** Trang công khai /diem-nguy-hiem (chỉ bài đã đăng). */
export async function fetchSubmissions(f: { province?: number; before_at?: string; before_id?: string; limit?: number }): Promise<SubmissionPage> {
  if (isDemoMode) return { items: [], next: null, provinces: [] };
  const res = await fetch(`${supabaseUrl!.replace(/\/+$/, "")}/rest/v1/rpc/activity_public_submissions`, {
    method: "POST",
    headers: { apikey: supabaseAnonKey!, Authorization: `Bearer ${supabaseAnonKey!}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_filter: f }),
  }).catch(() => null);
  if (!res?.ok) throw new Error("Chưa tải được bài – kiểm tra mạng rồi thử lại.");
  return (await res.json()) as SubmissionPage;
}
