import { describe, expect, it } from "vitest";
import { allowOriginFor, originAllowed, parseOrigins, withCors } from "../functions/_shared/cors";

const LIST = parseOrigins(" https://giaothonghocduong.com/ , https://giaothonghocduong.vercel.app,rác,https://a.vn/x ");

describe("CORS nhiều tên miền (Edge Function)", () => {
  it("đọc danh sách: bỏ dấu / cuối, bỏ giá trị sai", () => {
    expect(LIST).toEqual(["https://giaothonghocduong.com", "https://giaothonghocduong.vercel.app"]);
    expect(parseOrigins(undefined)).toEqual([]);
  });

  it("chỉ cho tên miền trong danh sách; không phản chiếu địa chỉ lạ", () => {
    expect(originAllowed("https://giaothonghocduong.com", LIST)).toBe(true);
    expect(originAllowed("https://giaothonghocduong.vercel.app", LIST)).toBe(true);
    expect(originAllowed("https://giaothonghocduong.com.evil.vn", LIST)).toBe(false);
    expect(originAllowed("https://evil.vn", LIST)).toBe(false);
    expect(originAllowed(null, LIST)).toBe(true); // gọi từ máy chủ, không có Origin
    expect(allowOriginFor("https://evil.vn", LIST)).toBe("https://giaothonghocduong.com");
    expect(allowOriginFor("https://giaothonghocduong.vercel.app", LIST)).toBe("https://giaothonghocduong.vercel.app");
  });

  it("withCors đặt đúng header theo từng yêu cầu", async () => {
    const h = withCors(LIST, () => new Response("ok", { headers: { "Access-Control-Allow-Origin": LIST[0] } }));
    const a = await h(new Request("https://x.supabase.co/functions/v1/f", { method: "OPTIONS", headers: { origin: "https://giaothonghocduong.vercel.app" } }));
    expect(a.headers.get("access-control-allow-origin")).toBe("https://giaothonghocduong.vercel.app");
    const b = await h(new Request("https://x.supabase.co/functions/v1/f", { method: "OPTIONS", headers: { origin: "https://giaothonghocduong.com" } }));
    expect(b.headers.get("access-control-allow-origin")).toBe("https://giaothonghocduong.com");
    const c = await h(new Request("https://x.supabase.co/functions/v1/f", { method: "OPTIONS", headers: { origin: "https://evil.vn" } }));
    expect(c.headers.get("access-control-allow-origin")).toBe("https://giaothonghocduong.com");
    expect(c.headers.get("vary")).toBe("Origin");
  });
});
