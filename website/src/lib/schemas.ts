import { z } from "zod";

// Lọc từ ngữ không phù hợp cho biệt danh. Kiểm tra lại ở database (trigger trong migration 002).
// Chỉ chặn các dạng viết rõ ràng, tránh chặn nhầm từ thường (ví dụ "lớn" → "lon").
const BLOCKED_SUBSTRINGS = ["địt", "đụ", "lồn", "cặc", "buồi", "đéo", "vcl", "vkl", "dcm", "đcm", "dmm", "đmm", "clgt", "cmm", "dkm", "đkm", "fuck", "shit", "bitch"];
const BLOCKED_WORDS = ["đm", "dm", "vl", "cl", "đĩ", "cc"];

export function containsBlockedWord(text: string): boolean {
  const lower = text.toLowerCase().normalize("NFC");
  if (BLOCKED_SUBSTRINGS.some((w) => lower.includes(w))) return true;
  const words = lower.split(/[\s_]+/);
  return words.some((w) => BLOCKED_WORDS.includes(w));
}

export const displayNameSchema = z
  .string()
  .trim()
  .min(2, "Biệt danh cần ít nhất 2 ký tự")
  .max(24, "Biệt danh tối đa 24 ký tự")
  .regex(/^[\p{L}\p{N} _]+$/u, "Chỉ dùng chữ, số, khoảng trắng hoặc dấu gạch dưới")
  .refine((v) => !containsBlockedWord(v), "Biệt danh có từ không phù hợp, bạn chọn tên khác nhé");

export const classNameSchema = z
  .string()
  .trim()
  .max(10, "Tên lớp tối đa 10 ký tự")
  .regex(/^[\p{L}\p{N}/ .-]*$/u, "Tên lớp chỉ gồm chữ, số (ví dụ 7A2)");

export const certificateNameSchema = z
  .string()
  .trim()
  .max(60, "Họ tên tối đa 60 ký tự")
  .regex(/^[\p{L} .'-]*$/u, "Họ tên chỉ gồm chữ cái và khoảng trắng");

export const joinCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9-]{4,16}$/, "Mã trường gồm 4–16 chữ in hoa hoặc số");

export const emailSchema = z.string().trim().email("Email chưa đúng định dạng");

// Mật khẩu – Supabase Auth kiểm tra lại độ dài tối thiểu (cài trong Authentication → Providers → Email)
export const studentPasswordSchema = z
  .string()
  .min(8, "Mật khẩu cần ít nhất 8 ký tự")
  .max(72, "Mật khẩu tối đa 72 ký tự")
  .refine((v) => v.trim().length >= 8, "Mật khẩu không được chỉ toàn khoảng trắng");

export const staffPasswordSchema = z
  .string()
  .min(10, "Mật khẩu cần ít nhất 10 ký tự")
  .max(72, "Mật khẩu tối đa 72 ký tự")
  .refine((v) => /\p{L}/u.test(v) && /\d/.test(v), "Mật khẩu cần có cả chữ và số");

/** Mã trường 2–4 chữ cái in hoa không dấu (dùng trong mã học sinh). */
export const schoolCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{2,4}$/, "Mã trường gồm 2–4 chữ cái in hoa, không dấu (ví dụ ND)");

// Thông tin trường – server kiểm tra lại bằng ràng buộc trong migration 006
export const schoolNameSchema = z
  .string()
  .trim()
  .min(2, "Tên trường cần ít nhất 2 ký tự")
  .max(120, "Tên trường tối đa 120 ký tự")
  .regex(/^[^<>]*$/, "Tên trường không được chứa ký tự < >");

export const schoolAddressSchema = z
  .string()
  .trim()
  .max(200, "Địa chỉ tối đa 200 ký tự")
  .regex(/^[^<>]*$/, "Địa chỉ không được chứa ký tự < >")
  .refine((v) => v === "" || v.length >= 2, "Địa chỉ quá ngắn");

export const schoolPhoneSchema = z
  .string()
  .trim()
  .refine((v) => {
    if (v === "") return true;
    const digits = v.replace(/\D/g, "").length;
    return /^\+?\(?[0-9][0-9 .()-]{6,18}[0-9]$/.test(v) && digits >= 8 && digits <= 15;
  }, "Số điện thoại chưa đúng (8–15 chữ số, ví dụ 0238 3844 123)");

export const verifyCodeSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[0-9a-f]{18}$/, "Mã chứng nhận gồm 18 ký tự (0–9, a–f)");

export const studentSignupSchema = z.object({
  displayName: displayNameSchema,
  className: classNameSchema,
  joinCode: z.union([z.literal(""), joinCodeSchema]),
  consent: z.literal(true, { message: "Cần có sự đồng ý của bố mẹ hoặc thầy cô" }),
});

export const mistakeSchema = z.object({
  code: z.string().regex(/^[A-Z_]{2,40}$/),
  t: z.number().min(0).max(3600),
});

export const submitScoreSchema = z.object({
  session_id: z.string().uuid(),
  score: z.number().int().min(0).max(100000),
  mistakes: z.array(mistakeSchema).max(200),
});

export function firstError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Dữ liệu chưa hợp lệ";
}
