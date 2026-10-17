// Xuất mẫu thư Supabase Auth ra supabase/templates/*.html + README (dán vào Supabase Dashboard).
// Chạy: npm run email:templates
import { writeFileSync } from "node:fs";
import { AUTH_EMAILS } from "../supabase/templates/authEmails.ts";

const dir = new URL("../supabase/templates/", import.meta.url);
for (const t of AUTH_EMAILS) writeFileSync(new URL(t.file, dir), t.html);
const readme = [
  "# Mẫu thư Supabase Auth (tiếng Việt)",
  "",
  "TỰ SINH từ `authEmails.ts` (`npm run email:templates`) – không sửa tay các tệp .html.",
  "Dán vào Supabase → Authentication → Emails → Templates: chọn mẫu, dán **Subject**, chuyển ô Body sang chế độ Source rồi dán toàn bộ tệp .html.",
  "Hạn đường dẫn trong thư ghi \"1 giờ\" = Email OTP Expiration 3600 giây (Authentication → Sign In / Providers → Email).",
  "",
  "| Mẫu trong Supabase | Subject | Tệp |",
  "|---|---|---|",
  ...AUTH_EMAILS.map((t) => `| ${t.supabaseName} | ${t.subject} | \`${t.file}\` |`),
  "",
  "Mẫu \"Invite user\" không dùng (website không mời tài khoản qua email). Thư xin phụ huynh đồng ý gửi bằng Edge Function",
  "`parent-consent` (mẫu ở `supabase/functions/_shared/consentEmail.ts`), không nằm ở đây.",
  "",
].join("\n");
writeFileSync(new URL("README.md", dir), readme);
console.log(`Đã xuất ${AUTH_EMAILS.length} mẫu thư + README vào supabase/templates/`);
