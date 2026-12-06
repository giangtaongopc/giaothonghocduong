import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATAR_IDS } from "./avatars";
import { PRIVACY_VERSION } from "./site";
import { consentEmail, consentLink, escapeHtml } from "../../supabase/functions/_shared/consentEmail";

describe("ảnh đại diện có sẵn", () => {
  it("mã trong code khớp đúng danh sách nạp ở migration 022", () => {
    const sql = readFileSync(new URL("../../supabase/migrations/022_accounts.sql", import.meta.url), "utf8");
    const block = sql.slice(sql.indexOf("insert into public.avatars"), sql.indexOf("on conflict (id) do update set label"));
    const ids = [...block.matchAll(/\('([a-z0-9-]+)', '/g)].map((m) => m[1]);
    expect(ids).toEqual(AVATAR_IDS);
    expect(new Set(AVATAR_IDS).size).toBe(AVATAR_IDS.length);
  });
  it("phiên bản chính sách trên trang khớp app_settings.privacy_version (ghi vào bằng chứng phụ huynh đồng ý)", () => {
    // phiên bản đặt ở migration mới nhất có ghi privacy_version (022 rồi 078, …)
    const dir = new URL("../../supabase/migrations/", import.meta.url);
    const versions = readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .flatMap((f) => [...readFileSync(new URL(f, dir), "utf8").matchAll(/\('privacy_version', '"([^"]+)"'\)/g)].map((m) => m[1]));
    expect(versions.at(-1)).toBe(PRIVACY_VERSION);
  });
});

describe("thư xin phụ huynh", () => {
  const token = "a".repeat(64);
  it("đường dẫn: mã sau dấu #, chỉ https (hoặc localhost khi thử)", () => {
    expect(consentLink("https://thoatdiemmu.vn/", token)).toBe(`https://thoatdiemmu.vn/phu-huynh#t=${token}`);
    expect(consentLink("http://localhost:5173", token)).toContain("localhost:5173/phu-huynh#t=");
    expect(() => consentLink("http://thoatdiemmu.vn", token)).toThrow();
    expect(() => consentLink("https://a.vn/x?y", token)).toThrow();
    expect(() => consentLink("https://a.vn", "abc")).toThrow();
  });

  it("biệt danh được escape trong HTML; thư có tên dự án, lý do, hạn dùng, cách bỏ qua; không có năm sinh", () => {
    const m = consentEmail({ nickname: '<img src=x onerror="a">', link: consentLink("https://a.vn", token), days: 7 });
    expect(m.html).not.toContain("<img src=x");
    expect(m.html).toContain("&lt;img src=x onerror=&quot;a&quot;&gt;");
    for (const s of ["Giao Thông Học Đường", "nhận thư này vì", "7 ngày", "bỏ qua thư", "rút lại"]) expect(m.text).toContain(s);
    expect(m.text).not.toMatch(/năm sinh|tuổi/);
    expect(escapeHtml(`'"&`)).toBe("&#39;&quot;&amp;");
  });
});
