// GĐ-B: mẫu thư Supabase Auth + thư phụ huynh + kiểm tra DNS email + chuyển hướng tên miền.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AUTH_EMAILS, BRAND, CONTACT, DOMAIN, EXPIRY } from "../templates/authEmails";
import { CONTACT as CONSENT_CONTACT, PROJECT_NAME, consentEmail } from "../functions/_shared/consentEmail";
import { evaluate } from "../../scripts/emailDns";

describe("mẫu thư Supabase Auth (đặc tả 8: tiếng Việt, tên dự án, lý do nhận thư, hạn dùng)", () => {
  it("đủ 5 mẫu, tệp .html khớp nguồn authEmails.ts (đã chạy npm run email:templates)", () => {
    expect(AUTH_EMAILS.map((t) => t.supabaseName)).toEqual(["Confirm sign up", "Magic link", "Reset password", "Change email address", "Reauthentication"]);
    for (const t of AUTH_EMAILS) {
      // Git trên Windows có thể đổi xuống dòng thành CRLF khi checkout – so nội dung, bỏ qua kiểu xuống dòng
      expect(readFileSync(new URL(`../templates/${t.file}`, import.meta.url), "utf8").replace(/\r\n/g, "\n"), t.file).toBe(t.html);
    }
  });

  it("mỗi thư: tên dự án, lý do nhận thư, hạn dùng, cách bỏ qua, liên hệ; đúng biến Supabase; không ảnh / script / liên kết lạ", () => {
    for (const t of AUTH_EMAILS) {
      expect(t.subject).toContain(BRAND);
      for (const s of [BRAND, DOMAIN, "Bạn nhận thư này vì", `hết hạn sau ${EXPIRY}`, "bỏ qua thư", CONTACT]) expect(t.html, `${t.file}: ${s}`).toContain(s);
      expect(t.html).toContain("{{ .Email }}");
      expect(t.html).toContain(t.supabaseName === "Reauthentication" ? "{{ .Token }}" : 'href="{{ .ConfirmationURL }}"');
      expect(t.html).not.toMatch(/<script|<img|<link|<iframe|@import|on[a-z]+=/i);
      const hrefs = [...t.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      expect(hrefs.every((h) => h === "{{ .ConfirmationURL }}" || h === `mailto:${CONTACT}`), t.file).toBe(true);
      expect(t.html).not.toMatch(/Thoát Điểm Mù/); // một tên duy nhất trong thư (khớp tên người gửi)
    }
    expect(AUTH_EMAILS.find((t) => t.file === "change-email.html")!.html).toContain("{{ .NewEmail }}");
  });

  it("thư phụ huynh cùng tên dự án + hộp thư liên hệ", () => {
    expect(PROJECT_NAME).toBe(BRAND);
    expect(CONSENT_CONTACT).toBe(CONTACT);
    const m = consentEmail({ nickname: "Bé Na", link: "https://giaothonghocduong.com/phu-huynh#t=" + "a".repeat(64), days: 7 });
    expect(m.html).toContain(`mailto:${CONTACT}`);
    expect(m.text).toContain(DOMAIN);
  });
});

describe("kiểm tra DNS email", () => {
  const good = {
    dkim: ["p=" + "A".repeat(216)],
    sendMx: ["feedback-smtp.ap-northeast-1.amazonses.com"],
    sendTxt: ["v=spf1 include:amazonses.com ~all"],
    dmarc: ["v=DMARC1; p=none; rua=mailto:lienhe@giaothonghocduong.com"],
    rootMx: ["route1.mx.cloudflare.net", "route2.mx.cloudflare.net"],
    rootTxt: ["v=spf1 include:_spf.mx.cloudflare.net ~all"],
  };
  it("đủ bản ghi → mọi mục đạt", () => {
    expect(evaluate(good, "lienhe@giaothonghocduong.com").filter((c) => !c.ok)).toEqual([]);
    // Resend kiểu mới (CNAME send → *.forge.rmta.net) cũng đạt
    expect(evaluate({ ...good, sendMx: ["feedback.forge.rmta.net"], sendTxt: ["v=spf1 ip4:52.3.252.119 ip4:44.222.39.36 ip4:199.249.231.0/24 ~all"] }, "lienhe@giaothonghocduong.com").filter((c) => !c.ok)).toEqual([]);
    // Máy chủ mail riêng (không phải Cloudflare) cũng đạt
    expect(evaluate({ ...good, rootMx: ["mail.giaothonghocduong.com"] }, "lienhe@giaothonghocduong.com").filter((c) => !c.ok)).toEqual([]);
    expect(evaluate({ ...good, rootMx: [] }, "lienhe@giaothonghocduong.com").find((c) => c.name === "MX nhận thư (lienhe@)")!.ok).toBe(false);
  });
  it("thiếu DKIM / SPF trùng / 2 DMARC → báo đúng mục", () => {
    const bad = evaluate({ ...good, dkim: [], rootTxt: ["v=spf1 a ~all", "v=spf1 include:_spf.mx.cloudflare.net ~all"], dmarc: ["v=DMARC1; p=none", "v=DMARC1; p=reject"] }, "lienhe@giaothonghocduong.com");
    const failed = bad.filter((c) => !c.ok).map((c) => c.name);
    expect(failed).toEqual(["DKIM (resend._domainkey)", "DMARC (_dmarc)", "DMARC báo cáo về hộp thư nhận", "SPF tên miền chính"]);
  });
});

describe("chuyển hướng tên miền (vercel.json)", () => {
  it("vercel.app + www → https://giaothonghocduong.com, giữ đường dẫn; CSP giữ nguyên", () => {
    const v = JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"));
    const hosts = v.redirects.filter((r: { has?: unknown }) => r.has).map((r: { has: { value: string }[]; destination: string; permanent: boolean }) => [r.has[0].value, r.destination, r.permanent]);
    expect(hosts).toEqual([
      ["giaothonghocduong.vercel.app", "https://giaothonghocduong.com/$1", true],
      ["www.giaothonghocduong.com", "https://giaothonghocduong.com/$1", true],
    ]);
    const csp = v.headers[0].headers.find((h: { key: string }) => h.key === "Content-Security-Policy").value as string;
    // chỉ chính trang mình được nhúng (điện thoại ảo của chế độ quay ?quay=1) – trang ngoài vẫn không nhúng được
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
