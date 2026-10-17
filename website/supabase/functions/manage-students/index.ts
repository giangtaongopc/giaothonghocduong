// supabase/functions/manage-students/index.ts
// Giáo viên (hoặc admin được bật quyền "students") cấp / cấp lại mật khẩu / khoá tài khoản học sinh.
//
// Tài khoản học sinh = tài khoản Supabase Auth đăng nhập bằng mật khẩu, email NỘI BỘ dựng từ mã học sinh
// (HN-ND-7A2-05 → hnnd7a205@hocsinh.invalid). Học sinh không có và không cần email thật; tên miền .invalid
// không bao giờ nhận thư (RFC 2606).
//
// SECURITY:
// - Xác thực người gọi bằng JWT; quyền kiểm tra bằng hàm SQL can_manage_students(trường) chạy với JWT đó.
// - Chỉ thao tác trên tài khoản học sinh có mã thuộc ĐÚNG trường được phép.
// - Mật khẩu ban đầu không lưu ở đâu cả; học sinh bị bắt đổi ở lần đăng nhập đầu (must_change_password).
// - Không log mật khẩu, mã học sinh hay email.
// - service_role key chỉ tồn tại trong môi trường Edge Function.

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const ALLOWED_ORIGINS = parseOrigins(ALLOWED_ORIGIN); // nhiều tên miền, cách nhau bởi dấu phẩy
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// Phải khớp src/lib/studentCode.ts (có test kiểm tra)
const STUDENT_EMAIL_DOMAIN = "hocsinh.invalid";
const CLASS_CODE_RE = /^[0-9][A-Z0-9]{0,7}$/;
const BAN_FOREVER = "876000h"; // ~100 năm

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Password = z.string().min(8).max(72).refine((s) => s.trim().length >= 8);
const Body = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    school_id: z.string().uuid(),
    class_name: z.string().trim().min(1).max(10).regex(/^[^<>"'&\\\u0000-\u001f]+$/),
    from: z.number().int().min(1).max(99),
    to: z.number().int().min(1).max(99),
    school_year: z.string().regex(/^(\d{4})-(\d{4})$/),
    password: Password,
    replace: z.boolean().default(false),
  }).strict(),
  z.object({
    action: z.literal("reset_password"),
    school_id: z.string().uuid(),
    user_ids: z.array(z.string().uuid()).min(1).max(100),
    password: Password,
  }).strict(),
  z.object({
    action: z.literal("archive"),
    school_id: z.string().uuid(),
    user_ids: z.array(z.string().uuid()).min(1).max(500),
  }).strict(),
]);

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

export function classCode(className: string): string | null {
  const c = className.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "D").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return CLASS_CODE_RE.test(c) ? c : null;
}

export function emailForCode(code: string): string {
  return `${code.replace(/[^A-Z0-9]/gi, "").toLowerCase()}@${STUDENT_EMAIL_DOMAIN}`;
}

/** Chạy tối đa `limit` việc cùng lúc. */
async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

/** Khoá tài khoản: đổi email nội bộ (trả mã cho người mới), cấm đăng nhập, đánh dấu archived_at. */
async function archiveUser(admin: SupabaseClient, userId: string): Promise<boolean> {
  const { error } = await admin.auth.admin.updateUserById(userId, {
    email: `archived-${userId}@${STUDENT_EMAIL_DOMAIN}`,
    email_confirm: true,
    ban_duration: BAN_FOREVER,
  });
  if (error) {
    console.error("archive auth failed", error.message);
    return false;
  }
  const { error: pErr } = await admin.from("profiles").update({ archived_at: new Date().toISOString() }).eq("id", userId);
  if (pErr) console.error("archive profile failed", pErr.message);
  return !pErr;
}

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  const origin = req.headers.get("origin");
  if (!originAllowed(origin, ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

  // 1. Xác thực người gọi
  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json(401, { error: "unauthorized" });

  // 2. Kiểm tra dữ liệu
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, { error: "invalid_body" });
  }

  // 3. Quyền với trường này (hàm SQL chạy bằng JWT của người gọi)
  const { data: allowed, error: permErr } = await userClient.rpc("can_manage_students", { p_school: body.school_id });
  if (permErr) {
    console.error("permission check failed", permErr.message);
    return json(500, { error: "server_error" });
  }
  if (allowed !== true) return json(403, { error: "forbidden" });

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  // ---------------------------------------------------------------- tạo tài khoản
  if (body.action === "create") {
    const [y1, y2] = body.school_year.split("-").map(Number);
    if (y2 !== y1 + 1) return json(400, { error: "invalid_school_year" });
    if (body.to < body.from || body.to - body.from >= 60) return json(400, { error: "invalid_range" });
    const cls = classCode(body.class_name);
    if (!cls) return json(400, { error: "invalid_class" });

    const { data: school } = await admin.from("schools").select("id, code, province_id").eq("id", body.school_id).maybeSingle();
    if (!school) return json(404, { error: "school_not_found" });
    const { data: province } = school.province_id
      ? await admin.from("provinces").select("code").eq("id", school.province_id).maybeSingle()
      : { data: null };
    if (!school.code || !province?.code) return json(400, { error: "school_code_missing" });

    const numbers = Array.from({ length: body.to - body.from + 1 }, (_, i) => body.from + i);
    const codes = numbers.map((n) => `${province.code}-${school.code}-${cls}-${String(n).padStart(2, "0")}`);

    // Mã đang có người dùng (năm học cũ, học sinh chuyển đi…) → cần giáo viên tích xác nhận mới khoá & cấp lại
    const { data: taken, error: takenErr } = await admin
      .from("profiles")
      .select("id, login_code, display_name, class_name, school_year, must_change_password")
      .in("login_code", codes)
      .is("archived_at", null);
    if (takenErr) {
      console.error("conflict check failed", takenErr.message);
      return json(500, { error: "server_error" });
    }
    if (taken && taken.length > 0 && !body.replace) {
      return json(409, {
        error: "conflicts",
        conflicts: taken.map((t) => ({
          login_code: t.login_code,
          display_name: t.display_name,
          school_year: t.school_year,
          activated: !t.must_change_password,
        })),
      });
    }
    for (const t of taken ?? []) {
      if (!(await archiveUser(admin, t.id))) return json(500, { error: "archive_failed" });
    }

    const results = await pool(codes, 5, async (code) => {
      const email = emailForCode(code);
      let { data: created, error } = await admin.auth.admin.createUser({
        email,
        password: body.password,
        email_confirm: true,
        app_metadata: { kind: "student" },
      });
      // Email nội bộ còn vướng tài khoản Auth cũ không có hồ sơ đang dùng (tạo dở, đã khoá…) → dọn rồi tạo lại
      if (error && /already|exists|registered/i.test(error.message)) {
        const { data: oldId } = await admin.rpc("find_auth_user_by_email", { p_email: email });
        if (typeof oldId === "string") {
          const { data: oldProfile } = await admin.from("profiles").select("id, archived_at").eq("id", oldId).maybeSingle();
          if (!oldProfile) await admin.auth.admin.deleteUser(oldId);
          else if (oldProfile.archived_at) await archiveUser(admin, oldId);
          else return { code, ok: false as const, error: "taken" };
          ({ data: created, error } = await admin.auth.admin.createUser({
            email,
            password: body.password,
            email_confirm: true,
            app_metadata: { kind: "student" },
          }));
        }
      }
      if (error || !created?.user) {
        console.error("create user failed", error?.message);
        return { code, ok: false as const, error: /password/i.test(error?.message ?? "") ? "weak_password" : "create_failed" };
      }
      const { error: pErr } = await admin.from("profiles").insert({
        id: created.user.id,
        display_name: `Học sinh ${code.slice(-2)}`,
        role: "student",
        school_id: school.id,
        class_name: body.class_name.trim(),
        login_code: code,
        school_year: body.school_year,
        must_change_password: true,
        issued_by: user.id,
      });
      if (pErr) {
        console.error("create profile failed", pErr.message);
        await admin.auth.admin.deleteUser(created.user.id); // không để tài khoản mồ côi
        return { code, ok: false as const, error: "create_failed" };
      }
      return { code, ok: true as const };
    });

    return json(200, {
      created: results.filter((r) => r.ok).map((r) => r.code),
      failed: results.filter((r) => !r.ok).map((r) => ({ code: r.code, error: "error" in r ? r.error : "create_failed" })),
      archived: (taken ?? []).length,
    });
  }

  // Các thao tác còn lại: chỉ trên học sinh có mã, đang dùng, thuộc đúng trường
  const { data: targets, error: tErr } = await admin
    .from("profiles")
    .select("id")
    .in("id", body.user_ids)
    .eq("school_id", body.school_id)
    .not("login_code", "is", null)
    .is("archived_at", null);
  if (tErr) {
    console.error("target lookup failed", tErr.message);
    return json(500, { error: "server_error" });
  }
  const ids = (targets ?? []).map((t) => t.id as string);
  if (ids.length === 0) return json(404, { error: "students_not_found" });

  // ---------------------------------------------------------------- cấp lại mật khẩu
  if (body.action === "reset_password") {
    const done = await pool(ids, 5, async (id) => {
      const { error } = await admin.auth.admin.updateUserById(id, { password: body.password });
      if (error) {
        console.error("reset failed", error.message); // không log mật khẩu
        return false;
      }
      await admin.from("profiles").update({ must_change_password: true }).eq("id", id);
      return true;
    });
    return json(200, { updated: done.filter(Boolean).length, failed: done.filter((d) => !d).length });
  }

  // ---------------------------------------------------------------- khoá tài khoản
  const done = await pool(ids, 5, (id) => archiveUser(admin, id));
  return json(200, { archived: done.filter(Boolean).length, failed: done.filter((d) => !d).length });
}));
