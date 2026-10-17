import { describe, expect, it } from "vitest";
import { GENERIC_LOGIN, authMessage, signupIsProbe } from "./authMessages";
import { saveBlockers } from "./accountApi";

describe("không dò được email tồn tại qua thông báo lỗi (nghiệm thu GĐ-A)", () => {
  it("sai mật khẩu / không có tài khoản / đã có tài khoản → cùng một câu", () => {
    for (const code of ["invalid_credentials", "user_not_found", "email_exists", "user_already_exists", "identity_not_found"]) {
      expect(authMessage({ code }, "email")).toBe(GENERIC_LOGIN.email);
      expect(authMessage({ code }, "email")).toBe("Email hoặc mật khẩu không đúng.");
    }
    expect(signupIsProbe({ code: "user_already_exists" })).toBe(true);
    expect(signupIsProbe({ code: "email_exists" })).toBe(true);
    expect(signupIsProbe({ code: "weak_password" })).toBe(false);
  });
  it("lỗi khác không nhắc tới email", () => {
    for (const code of ["over_request_rate_limit", "captcha_failed", "weak_password", "unexpected_failure", ""]) {
      expect(authMessage({ code }, "email")).not.toMatch(/không tồn tại|chưa có tài khoản|đã có tài khoản|đã được đăng ký/);
    }
  });
});

describe("việc còn thiếu để được lưu điểm", () => {
  it("không nhắc ngưỡng tuổi; liệt kê đúng việc", () => {
    const t = saveBlockers({ signed_in: true, can_save: false, email_verified: false, missing: ["birth_year", "avatar"], needs_parent: true, parent: null });
    expect(t).toEqual(["Xác minh email (mở thư xác nhận và bấm nút trong thư)", "Khai năm sinh", "Chọn ảnh đại diện", "Nhờ bố mẹ / người giám hộ xác nhận qua email"]);
    expect(t.join(" ")).not.toMatch(/16|tuổi/);
    expect(saveBlockers({ signed_in: true, can_save: true })).toEqual([]);
  });
});
