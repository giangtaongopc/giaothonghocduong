// Thư xin phụ huynh đồng ý (GĐ-A). TypeScript thuần – Edge Function parent-consent dùng, Vitest kiểm tra.
// Nội dung: tên dự án, lý do nhận thư, đường dẫn + hạn dùng, cách bỏ qua / rút lại đồng ý. Không có năm sinh, không có
// thông tin nào khác của học sinh ngoài biệt danh.
// SECURITY: biệt danh do người dùng đặt → luôn escape khi đưa vào HTML; đường dẫn chỉ ghép từ SITE_URL cấu hình sẵn.

export const PROJECT_NAME = "Giao Thông Học Đường";
export const DOMAIN = "giaothonghocduong.com";
/** Hộp thư nhận (Cloudflare Email Routing → Gmail quản trị) – "trả lời tới" của thư gửi phụ huynh. */
export const CONTACT = `lienhe@${DOMAIN}`;

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Đường dẫn trang phụ huynh: mã nằm sau dấu # (không vào nhật ký máy chủ web). */
export function consentLink(siteUrl: string, token: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  if (!/^https:\/\/[^\s/]+$/.test(base) && !/^http:\/\/localhost(:\d+)?$/.test(base)) throw new Error("site_url_invalid");
  if (!/^[0-9a-f]{64}$/.test(token)) throw new Error("token_invalid");
  return `${base}/phu-huynh#t=${token}`;
}

export function consentEmail(p: { nickname: string; link: string; days: number }): { subject: string; html: string; text: string } {
  const nick = p.nickname.slice(0, 40);
  const subject = `[${PROJECT_NAME}] Xin phép bố mẹ cho "${nick}" lưu điểm`;
  const lines = [
    "Xin chào anh/chị,",
    "",
    `Anh/chị nhận thư này vì một tài khoản trên website ${PROJECT_NAME} (học và chơi về an toàn giao thông) có biệt danh "${nick}" đã ghi email này là email của bố/mẹ hoặc người giám hộ.`,
    "",
    "Trước khi lưu điểm và đưa biệt danh của em lên bảng xếp hạng, chúng tôi cần anh/chị đồng ý. Khi chưa đồng ý, em vẫn học và chơi được bình thường, chỉ là điểm không được lưu.",
    "",
    `Xem thông tin và chọn "Đồng ý" hoặc "Không đồng ý": ${p.link}`,
    `Đường dẫn dùng được trong ${p.days} ngày. Sau khi đồng ý, anh/chị vẫn rút lại được bất cứ lúc nào bằng chính đường dẫn này.`,
    "",
    "Nếu anh/chị không biết tài khoản này, hãy bỏ qua thư – tài khoản sẽ không được lưu điểm.",
    "",
    `${PROJECT_NAME} (${DOMAIN}) – cần hỗ trợ, trả lời thư này hoặc viết cho ${CONTACT}`,
  ];
  const text = lines.join("\n");
  const e = escapeHtml;
  const html = `<!doctype html><html lang="vi"><body style="margin:0;background:#fffdf5;font-family:Arial,sans-serif;color:#1f2a44">
<div style="max-width:560px;margin:0 auto;padding:24px">
<p style="font-size:20px;font-weight:bold;margin:0 0 16px">${e(PROJECT_NAME)}</p>
<p>Xin chào anh/chị,</p>
<p>Anh/chị nhận thư này vì một tài khoản trên website ${e(PROJECT_NAME)} (học và chơi về an toàn giao thông) có biệt danh <b>"${e(nick)}"</b> đã ghi email này là email của bố/mẹ hoặc người giám hộ.</p>
<p>Trước khi lưu điểm và đưa biệt danh của em lên bảng xếp hạng, chúng tôi cần anh/chị đồng ý. Khi chưa đồng ý, em vẫn học và chơi được bình thường, chỉ là điểm không được lưu.</p>
<p style="margin:24px 0"><a href="${e(p.link)}" style="background:#ffc629;color:#1f2a44;padding:14px 22px;border-radius:999px;font-weight:bold;text-decoration:none;display:inline-block">Xem thông tin và trả lời</a></p>
<p style="font-size:14px">Đường dẫn dùng được trong ${p.days} ngày. Sau khi đồng ý, anh/chị vẫn rút lại được bất cứ lúc nào bằng chính đường dẫn này.</p>
<p style="font-size:14px">Nếu anh/chị không biết tài khoản này, hãy bỏ qua thư – tài khoản sẽ không được lưu điểm.</p>
<p style="font-size:12px;color:#5b6475">Thư tự động từ ${e(PROJECT_NAME)} (${DOMAIN}). Cần hỗ trợ: trả lời thư này hoặc viết cho <a href="mailto:${CONTACT}" style="color:#1f2a44">${CONTACT}</a></p>
</div></body></html>`;
  return { subject, html, text };
}
