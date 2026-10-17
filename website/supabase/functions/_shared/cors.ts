// CORS cho Edge Function: cho phép MỘT DANH SÁCH tên miền của website (VD tên miền riêng + bản *.vercel.app).
// Secret ALLOWED_ORIGIN: một hoặc nhiều địa chỉ, cách nhau bởi dấu phẩy:
//   ALLOWED_ORIGIN=https://giaothonghocduong.com,https://giaothonghocduong.vercel.app
// TypeScript thuần (không dùng API riêng của Deno) → test được bằng Vitest.
//
// SECURITY: trình duyệt chỉ nhận phản hồi khi Access-Control-Allow-Origin trùng ĐÚNG địa chỉ trang đang mở. Ta chỉ trả
// lại địa chỉ có trong danh sách (không bao giờ "*", không phản chiếu địa chỉ lạ); yêu cầu từ địa chỉ lạ → 403.

export function parseOrigins(v: string | undefined | null): string[] {
  return (v ?? "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter((s) => /^https?:\/\/[^\s/,]+$/.test(s));
}

/** Không cấu hình (chạy thử trên máy) hoặc không có Origin (gọi từ máy chủ) → cho qua; còn lại phải nằm trong danh sách. */
export function originAllowed(origin: string | null, allowed: readonly string[]): boolean {
  return allowed.length === 0 || !origin || allowed.includes(origin);
}

/** Giá trị Access-Control-Allow-Origin cho yêu cầu này. */
export function allowOriginFor(origin: string | null, allowed: readonly string[]): string {
  if (origin && allowed.includes(origin)) return origin;
  return allowed[0] ?? "";
}

/** Bọc handler: đặt Access-Control-Allow-Origin đúng theo từng yêu cầu (an toàn khi nhiều yêu cầu chạy xen kẽ). */
export function withCors(allowed: readonly string[], handler: (req: Request) => Response | Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    const res = await handler(req);
    const value = allowOriginFor(req.headers.get("origin"), allowed);
    try {
      if (value) res.headers.set("Access-Control-Allow-Origin", value);
      res.headers.set("Vary", "Origin");
      return res;
    } catch {
      // Header bất biến (hiếm) → tạo bản sao
      const h = new Headers(res.headers);
      if (value) h.set("Access-Control-Allow-Origin", value);
      h.set("Vary", "Origin");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
  };
}
