// Xác thực 2 lớp (TOTP – ứng dụng Google Authenticator, Microsoft Authenticator…) bằng Supabase Auth.
// Bắt buộc với quản trị kho đề thi đấu (đặc tả mục 11.8). Mã bí mật do Supabase giữ; trình duyệt chỉ hiện mã QR một lần.

import { supabase } from "./supabase";
import { ApiError } from "./api";

function auth() {
  if (!supabase) throw new ApiError("Chưa kết nối máy chủ (chế độ demo).", "demo_mode");
  return supabase.auth;
}

export interface MfaState {
  /** Phiên hiện tại đã qua bước 2 lớp. */
  aal2: boolean;
  /** Đã có ứng dụng xác thực đã kích hoạt (chỉ cần nhập mã). */
  factorId: string | null;
}

export async function getMfaState(): Promise<MfaState> {
  const a = auth();
  const [{ data: level, error: e1 }, { data: factors, error: e2 }] = await Promise.all([a.mfa.getAuthenticatorAssuranceLevel(), a.mfa.listFactors()]);
  if (e1 || e2) throw new ApiError("Không kiểm tra được xác thực 2 lớp.", "mfa_failed");
  const verified = (factors?.totp ?? []).find((f) => f.status === "verified");
  return { aal2: level?.currentLevel === "aal2", factorId: verified?.id ?? null };
}

export interface TotpEnrollment {
  factorId: string;
  /** Ảnh QR (SVG dạng data:) để quét bằng ứng dụng xác thực. */
  qr: string;
  /** Mã bí mật để nhập tay khi không quét được QR. */
  secret: string;
}

/** Bắt đầu thêm ứng dụng xác thực (xoá các lần thêm dở dang trước đó). */
export async function startTotpEnrollment(): Promise<TotpEnrollment> {
  const a = auth();
  const { data: factors } = await a.mfa.listFactors();
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.status === "unverified") await a.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await a.mfa.enroll({ factorType: "totp", friendlyName: `Kho đề ${new Date().toISOString().slice(0, 10)}` });
  if (error || !data) {
    const msg = error?.message ?? "";
    if (/not enabled|disabled/i.test(msg)) throw new ApiError("Supabase chưa bật xác thực 2 lớp TOTP (Authentication → Multi-Factor).", "mfa_disabled");
    throw new ApiError("Chưa bắt đầu được xác thực 2 lớp, thử lại sau.", "mfa_failed");
  }
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

/** Nhập mã 6 số: kích hoạt ứng dụng mới hoặc nâng phiên hiện tại lên 2 lớp. */
export async function verifyTotp(factorId: string, code: string): Promise<void> {
  const clean = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean)) throw new ApiError("Mã gồm 6 chữ số.", "mfa_code");
  const { error } = await auth().mfa.challengeAndVerify({ factorId, code: clean });
  if (error) {
    if (/invalid|expired/i.test(error.message)) throw new ApiError("Mã chưa đúng hoặc đã hết hạn – nhập mã mới đang hiện trên ứng dụng.", "mfa_code");
    if (/rate|too many/i.test(error.message)) throw new ApiError("Nhập sai quá nhiều lần, đợi một lát rồi thử lại.", "mfa_rate");
    throw new ApiError("Chưa xác thực được, thử lại sau.", "mfa_failed");
  }
}
