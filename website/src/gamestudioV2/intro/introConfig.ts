/**
 * Cấu hình phần mở đầu do admin đặt (video MP4/WebM + ảnh bìa, migration 073). Tải lười module API để gói màn mở đầu không kéo
 * Supabase; quá thời gian / lỗi / chưa chạy migration → null (dùng phần mở đầu tự vẽ).
 */
export interface IntroConfig {
  videoUrl: string | null;
  posterUrl: string | null;
  /** ghi nguồn do admin khai (hiện dưới thanh tải khi phát video) */
  credit: string | null;
}

export async function loadIntroConfig(timeoutMs: number): Promise<IntroConfig | null> {
  const timeout = new Promise<null>((res) => window.setTimeout(() => res(null), timeoutMs));
  const load = import("@/lib/gs2IntroApi").then((m) => m.fetchIntroPublic()).catch(() => null);
  return Promise.race([load, timeout]);
}
