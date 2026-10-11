// CHẾ ĐỘ THI ĐẤU – Giai đoạn 2: kho nội dung cho dashboard (migration 013).
// Nghiệm thu: import thử 20 biển + 10 câu tình huống; câu thiếu căn cứ không duyệt được.
// Kèm: quyền + đăng nhập 2 lớp, chống ghi đè, đổi trạng thái hàng loạt, lịch sử sửa, quét căn cứ, nội dung xem trước.
// Dữ liệu ở đây là dữ liệu THỬ (mã biển, tên, căn cứ đều giả) – không phải nội dung QCVN / luật thật.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const aal2 = (k: string): Who => ({ id: U[k], aal: "aal2" });
const aal1 = (k: string): Who => ({ id: U[k], aal: "aal1" });

async function rpc<T = Json>(who: Who, sql: string, params: unknown[] = []): Promise<{ rows: T[]; error?: string }> {
  const r = await db.as<T>(who, sql, params);
  return { rows: r.rows ?? [], error: r.error };
}
async function ok<T = Json>(who: Who, sql: string, params: unknown[] = []): Promise<T[]> {
  const r = await rpc<T>(who, sql, params);
  if (r.error) throw new Error(r.error);
  return r.rows;
}

const BASIS_SIGN = (code: string) => ({
  type: "law",
  document: "QCVN 41:2024/BGTVT",
  sign_code: code,
  excerpt: `Trích đoạn thử của biển ${code}`,
  checked_date: "2026-10-12",
  reviewer: "Cô thử",
});
const BASIS_LAW = {
  type: "law",
  document: "Văn bản thử",
  article: "Điều 1",
  clause: "khoản 1",
  excerpt: "Trích đoạn thử",
  checked_date: "2026-10-12",
  reviewer: "Cô thử",
};

/** Media do Edge Function contest-media tạo (service role, truyền người tải lên). */
async function edgeMedia(by: string, path: string, extra: Record<string, unknown> = {}): Promise<string> {
  const m: Record<string, unknown> = { kind: "image", storage: "r2", mime: "image/webp", bytes: 1234, source: "drawn", ...extra };
  const r = await db.as<{ id: string }>(
    "service",
    `insert into public.contest_media (kind, storage, path, mime, bytes, source, created_by, duration_ms, sha256)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id`,
    [m.kind, m.storage, path, m.mime, m.bytes, m.source, by, m.duration_ms ?? null, m.sha256 ?? null],
  );
  if (r.error) throw new Error(r.error);
  return r.rows![0].id;
}

beforeAll(async () => {
  db = await TestDb.create();
  U.sa = await db.user("sa@x.vn", "super_admin", "Siêu quản trị");
  U.bank = await db.user("bank@x.vn", "admin", "Người soạn");
  U.review = await db.user("review@x.vn", "admin", "Người duyệt");
  U.other = await db.user("other@x.vn", "admin", "Quản trị điểm");
  U.teacher = await db.user("t@x.vn", "teacher", "Cô giáo");
  U.student = await db.user("s@hocsinh.invalid", "student", "Học sinh");
  await db.su(
    "insert into public.admin_permissions (user_id, perms) values ($1, '{contest_bank}'), ($2, '{contest_review}'), ($3, '{scores,export}')",
    [U.bank, U.review, U.other],
  );
}, 120_000);

describe("quyền + đăng nhập 2 lớp", () => {
  it("chỉ người có quyền kho đề / duyệt VÀ đã đăng nhập 2 lớp mới xem được kho", async () => {
    expect((await rpc(aal1("bank"), "select * from public.admin_contest_tags()")).error).toMatch(/mfa_required/);
    expect((await rpc(aal2("bank"), "select * from public.admin_contest_tags()")).error).toBeUndefined();
    expect((await rpc(aal2("review"), "select * from public.admin_contest_tags()")).error).toBeUndefined();
    expect((await rpc(aal2("other"), "select * from public.admin_contest_tags()")).error).toMatch(/not admin/);
    expect((await rpc(aal2("teacher"), "select * from public.admin_contest_questions()")).error).toMatch(/not admin/);
    expect((await rpc(aal2("student"), "select * from public.admin_contest_signs()")).error).toMatch(/not admin/);
    expect((await rpc("anon", "select * from public.admin_contest_signs()")).error).toMatch(/permission denied/);
    expect((await rpc(aal1("sa"), "select * from public.admin_contest_scan()")).error).toMatch(/mfa_required/);
    expect((await rpc(aal2("sa"), "select * from public.admin_contest_scan()")).error).toBeUndefined();
  });

  it("contest_my_admin cho giao diện biết quyền + trạng thái 2 lớp", async () => {
    expect((await ok(aal1("bank"), "select * from public.contest_my_admin()"))[0]).toEqual({ aal2: false, can_bank: true, can_review: false, can_audit: false });
    expect((await ok(aal2("sa"), "select * from public.contest_my_admin()"))[0]).toEqual({ aal2: true, can_bank: true, can_review: true, can_audit: true });
    expect((await ok(aal2("student"), "select * from public.contest_my_admin()"))[0]).toEqual({ aal2: true, can_bank: false, can_review: false, can_audit: false });
  });

  it("người chỉ có quyền duyệt không sửa được kho; người soạn không duyệt được", async () => {
    expect((await rpc(aal2("review"), "select public.admin_contest_save_tag('thu', 'Nhãn thử', false, 99)")).error).toMatch(/not admin/);
    const [{ id }] = await ok<{ id: string }>(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [
      JSON.stringify({ code: "P.801", group_name: "Nhóm thử", name: "Biển thử quyền", meaning: "Ý nghĩa thử", basis: BASIS_SIGN("P.801") }),
    ]);
    const r = await rpc(aal2("bank"), "select * from public.admin_contest_set_status('sign', array[$1]::uuid[], 'approved')", [id]);
    expect(r.error).toMatch(/not admin/);
    const pend = await ok(aal2("bank"), "select * from public.admin_contest_set_status('sign', array[$1]::uuid[], 'pending')", [id]);
    expect(pend).toEqual([{ id, ok: true, problems: [] }]);
  });
});

describe("nhãn", () => {
  it("thêm / sửa / xoá; không xoá nhãn đang dùng; đếm số mục dùng nhãn", async () => {
    await ok(aal2("bank"), "select public.admin_contest_save_tag('deo-doc-thu', 'Đèo dốc thử', true, 50)");
    await ok(aal2("bank"), "select public.admin_contest_save_tag('deo-doc-thu', 'Đèo dốc (đổi tên)', true, 51)");
    const tags = await ok<Json>(aal2("review"), "select * from public.admin_contest_tags()");
    expect(tags.find((t) => t.slug === "deo-doc-thu")).toMatchObject({ label: "Đèo dốc (đổi tên)", is_area: true, sort_order: 51, questions: 0, signs: 0 });
    expect((await rpc(aal2("bank"), "select public.admin_contest_save_tag('Sai-Ma', 'Nhãn', false, 0)")).error).toBeUndefined(); // tự viết thường
    expect((await rpc(aal2("bank"), "select public.admin_contest_save_tag('sai ma', 'Nhãn', false, 0)")).error).toMatch(/check constraint/);
    await ok(aal2("bank"), "select public.admin_contest_save_sign($1::jsonb)", [
      JSON.stringify({ code: "P.802", group_name: "Nhóm thử", name: "Biển có nhãn", meaning: "Ý nghĩa", tags: ["deo-doc-thu"] }),
    ]);
    expect((await rpc(aal2("bank"), "select public.admin_contest_delete_tag('deo-doc-thu')")).error).toMatch(/contest_tag_in_use/);
    expect((await rpc(aal2("bank"), "select public.admin_contest_delete_tag('sai-ma')")).error).toBeUndefined();
  });
});

describe("lưu có chống ghi đè; sửa thông tin quản lý không phải duyệt lại", () => {
  it("sửa với số phiên bản cũ → contest_conflict; nhãn / độ khó không bắt duyệt lại; ý nghĩa thì có", async () => {
    const img = await edgeMedia(U.bank, "media/2026/bien-ghi-de.webp");
    await ok(aal2("review"), "select * from public.admin_contest_set_status('media', array[$1]::uuid[], 'approved')", [img]);
    const base = { code: "P.803", group_name: "Nhóm thử", name: "Biển ghi đè", meaning: "Ý nghĩa 1", image_media_id: img, basis: BASIS_SIGN("P.803") };
    const [s] = await ok<{ id: string; version: number }>(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [JSON.stringify(base)]);
    expect(s.version).toBe(1);
    const approve = await ok<Json>(aal2("review"), "select * from public.admin_contest_set_status('sign', array[$1]::uuid[], 'approved')", [s.id]);
    expect(approve[0]).toMatchObject({ ok: true });
    // Người khác đã sửa (phiên bản 1 → 2): bản đang mở (phiên bản 1) lưu sẽ bị từ chối
    const v2 = await ok<{ version: number }>(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [
      JSON.stringify({ ...base, id: s.id, version: 1, difficulty: 3, tags: ["thuong-gap"] }),
    ]);
    expect(v2[0].version).toBe(2);
    let [row] = await ok<Json>(aal2("bank"), "select status, version from public.admin_contest_signs($1)", [s.id]);
    expect(row).toEqual({ status: "approved", version: 2 }); // nhãn, độ khó: không phải duyệt lại
    const stale = await rpc(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [JSON.stringify({ ...base, id: s.id, version: 1, meaning: "Ý nghĩa 2" })]);
    expect(stale.error).toMatch(/contest_conflict/);
    await ok(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [JSON.stringify({ ...base, id: s.id, version: 2, meaning: "Ý nghĩa 2" })]);
    [row] = await ok<Json>(aal2("bank"), "select status, version from public.admin_contest_signs($1)", [s.id]);
    expect(row).toEqual({ status: "pending", version: 3 }); // đổi ý nghĩa: phải duyệt lại
  });

  it("không tự đặt trạng thái 'đã duyệt' khi lưu", async () => {
    const r = await rpc(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [
      JSON.stringify({ code: "P.804", group_name: "Nhóm", name: "Tên", meaning: "Nghĩa", status: "approved" }),
    ]);
    expect(r.error).toMatch(/contest_status_invalid/);
  });
});

describe("media", () => {
  it("người tải lên ghi đúng tên; sửa thông tin có chống ghi đè; xoá được bản nháp chưa dùng", async () => {
    const m = await edgeMedia(U.bank, "media/2026/thu-xoa.webp");
    const [row] = await ok<Json>(aal2("review"), "select * from public.admin_contest_media($1)", [m]);
    expect(row).toMatchObject({ created_by_name: "Người soạn", used_by: 0, status: "draft", version: 1 });
    const [rev] = await ok<Json>(aal2("review"), "select * from public.admin_contest_revisions('media', $1)", [m]);
    expect(rev).toMatchObject({ action: "insert", changed_by_name: "Người soạn" });
    expect((await rpc(aal2("bank"), "select public.admin_contest_update_media($1, 9, '{\"title\":\"x\"}')", [m])).error).toMatch(/contest_conflict/);
    const [{ v }] = await ok<{ v: number }>(aal2("bank"), "select public.admin_contest_update_media($1, 1, $2::jsonb) as v", [m, JSON.stringify({ title: "Hình xoá thử" })]);
    expect(v).toBe(2);
    const del = await ok<Json>(aal2("bank"), "select * from public.admin_contest_delete_media($1)", [m]);
    expect(del).toEqual([{ storage: "r2", path: "media/2026/thu-xoa.webp" }]);
    // Đã duyệt / đang được dùng → không xoá được
    const used = await edgeMedia(U.bank, "media/2026/dang-dung.webp");
    await ok(aal2("bank"), "select * from public.admin_contest_save_sign($1::jsonb)", [
      JSON.stringify({ code: "P.805", group_name: "Nhóm", name: "Biển dùng hình", meaning: "Nghĩa", image_media_id: used }),
    ]);
    expect((await rpc(aal2("bank"), "select * from public.admin_contest_delete_media($1)", [used])).error).toMatch(/foreign key/);
    const appr = await edgeMedia(U.bank, "media/2026/da-duyet.webp");
    await ok(aal2("review"), "select * from public.admin_contest_set_status('media', array[$1]::uuid[], 'approved')", [appr]);
    expect((await rpc(aal2("bank"), "select * from public.admin_contest_delete_media($1)", [appr])).error).toMatch(/contest_media_not_deletable/);
  });

  it("cùng một tệp (sha256) chỉ lưu một lần", async () => {
    await edgeMedia(U.bank, "media/2026/a.webp", { sha256: "c".repeat(64) });
    await expect(edgeMedia(U.bank, "media/2026/b.webp", { sha256: "c".repeat(64) })).rejects.toThrow(/contest_media_sha256_key/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// NGHIỆM THU GĐ2: import thử 20 biển + 10 câu tình huống; câu thiếu căn cứ không duyệt được
// ---------------------------------------------------------------------------------------------------------------
describe("import hàng loạt (nghiệm thu GĐ2)", () => {
  const signRows = () =>
    Array.from({ length: 20 }, (_, i) => {
      const code = `P.${700 + i}`;
      return {
        code,
        group_name: i < 10 ? "Nhóm thử A" : "Nhóm thử B",
        name: `Biển thử số ${i + 1}`,
        meaning: `Ý nghĩa thử của biển số ${i + 1}`,
        image_path: `media/2026/bien-${i + 1}.webp`,
        tags: i % 2 ? ["thuong-gap"] : ["truong-hoc", "do-thi"],
        difficulty: (i % 3) + 1,
        basis: BASIS_SIGN(code),
        status: "pending",
      };
    });
  const situationRows = () =>
    Array.from({ length: 10 }, (_, i) => ({
      ref: `TH-${String(i + 1).padStart(3, "0")}`,
      part: 2,
      kind: "situation",
      prompt: `Tình huống thử ${i + 1}: xe nào được đi trước?`,
      options: ["a", "b", "c", "d"].map((id) => ({ id, text: `Phương án ${id} của câu ${i + 1}` })),
      answer: { choice: "abcd"[i % 4] },
      explanation: `Giải thích thử câu ${i + 1}`,
      media_path: `media/2026/tinh-huong-${i + 1}.webp`,
      answer_sec: 60,
      read_sec: 8,
      // 2 câu cuối THIẾU căn cứ (chưa có trích đoạn bộ 600 câu) – vẫn vào kho nhưng không duyệt được
      basis: i >= 8 ? { type: "official_advice", excerpt: "TODO: CẦN CĂN CỨ" } : { ...BASIS_LAW, article: `Điều ${i + 1}` },
      status: "pending",
    }));

  beforeAll(async () => {
    for (let i = 1; i <= 20; i++) {
      const id = await edgeMedia(U.bank, `media/2026/bien-${i}.webp`);
      await db.su("update public.contest_media set status = 'approved' where id = $1", [id]);
    }
    for (let i = 1; i <= 10; i++) {
      const id = await edgeMedia(U.bank, `media/2026/tinh-huong-${i}.webp`);
      await db.su("update public.contest_media set status = 'approved' where id = $1", [id]);
    }
  });

  const count = async (t: string, where = "true") => (await db.su<{ n: number }>(`select count(*)::int as n from public.${t} where ${where}`))[0].n;

  it("chạy thử (dry run): báo số dòng sẽ thêm, KHÔNG ghi gì", async () => {
    const before = await count("contest_signs");
    const [{ r }] = await ok<{ r: Json }>(aal2("bank"), "select public.admin_contest_import('sign', $1::jsonb, true) as r", [JSON.stringify(signRows())]);
    expect(r).toMatchObject({ ok: true, dry_run: true, committed: false, created: 20, updated: 0, errors: [], ids: [] });
    expect(await count("contest_signs")).toBe(before);
  });

  it("một dòng lỗi → báo đúng dòng, không ghi dòng nào (không import nửa vời)", async () => {
    const rows = signRows();
    rows[6] = { ...rows[6], name: "<b>Biển</b>" };
    rows[12] = { ...rows[12], image_path: "media/2026/khong-co.webp" };
    rows[15] = { ...rows[15], tags: ["nhan-khong-co"] };
    rows[18] = { ...rows[18], code: rows[3].code };
    const before = await count("contest_signs");
    const [{ r }] = await ok<{ r: Json }>(aal2("bank"), "select public.admin_contest_import('sign', $1::jsonb, false) as r", [JSON.stringify(rows)]);
    expect(r.ok).toBe(false);
    expect(r.committed).toBe(false);
    expect(r.errors.map((e: Json) => e.row)).toEqual([7, 13, 16, 19]);
    expect(r.errors[0].constraint).toBe("contest_signs_name_check");
    expect(r.errors[1].message).toBe("contest_media_not_found");
    expect(r.errors[2].message).toBe("contest_unknown_tag");
    expect(r.errors[3].message).toBe("contest_duplicate_in_file");
    expect(await count("contest_signs")).toBe(before);
  });

  it("import 20 biển: đủ 20, đúng nhóm / nhãn / căn cứ; import lại cùng tệp → cập nhật, không nhân bản", async () => {
    const [{ r }] = await ok<{ r: Json }>(aal2("bank"), "select public.admin_contest_import('sign', $1::jsonb, false) as r", [JSON.stringify(signRows())]);
    expect(r).toMatchObject({ ok: true, committed: true, created: 20, updated: 0, warnings: [] });
    expect(r.ids).toHaveLength(20);
    expect(await count("contest_signs", "code like 'P.7%' and status = 'pending'")).toBe(20);
    const [{ r: again }] = await ok<{ r: Json }>(aal2("bank"), "select public.admin_contest_import('sign', $1::jsonb, false) as r", [JSON.stringify(signRows())]);
    expect(again).toMatchObject({ ok: true, created: 0, updated: 20 });
    expect(await count("contest_signs", "code like 'P.7%'")).toBe(20);
    // Duyệt cả 20: đủ căn cứ → duyệt được hết
    const ids = (await db.su<{ id: string }>("select id from public.contest_signs where code like 'P.7%'")).map((x) => x.id);
    const res = await ok<Json>(aal2("review"), "select * from public.admin_contest_set_status('sign', $1::uuid[], 'approved', 'Đợt duyệt thử')", [ids]);
    expect(res.filter((x) => x.ok)).toHaveLength(20);
  });

  it("import 10 câu tình huống: câu thiếu căn cứ vào kho kèm cảnh báo, KHÔNG duyệt được; câu đủ căn cứ duyệt được", async () => {
    const [{ r }] = await ok<{ r: Json }>(aal2("bank"), "select public.admin_contest_import('question', $1::jsonb, false) as r", [JSON.stringify(situationRows())]);
    expect(r).toMatchObject({ ok: true, committed: true, created: 10, errors: [] });
    expect(r.warnings.map((w: Json) => w.row)).toEqual([9, 10]);
    expect(r.warnings[0].problems).toEqual(expect.arrayContaining(["todo", "advice_issuer_missing", "checked_date_missing", "reviewer_missing"]));
    const ids = (await db.su<{ id: string; ref: string }>("select id, ref from public.contest_questions where ref like 'TH-%' order by ref")).map((x) => x.id);
    const res = await ok<Json>(aal2("review"), "select * from public.admin_contest_set_status('question', $1::uuid[], 'approved')", [ids]);
    expect(res.filter((x) => x.ok)).toHaveLength(8);
    const failed = res.filter((x) => !x.ok);
    expect(failed.map((x) => x.id)).toEqual(ids.slice(8));
    expect(failed[0].problems).toEqual(expect.arrayContaining(["todo", "advice_issuer_missing"]));
    expect(await count("contest_questions", "ref in ('TH-009', 'TH-010') and status = 'pending'")).toBe(2);
    // Ngay cả super admin (đường ghi trực tiếp vào bảng) cũng không duyệt được câu thiếu căn cứ
    await expect(db.su("update public.contest_questions set status = 'approved' where ref = 'TH-009'")).rejects.toThrow(/contest_not_approvable/);
  });

  it("lỗi cấu trúc câu hỏi, mã biển / media không có → lỗi dòng", async () => {
    const rows: Json[] = situationRows().slice(0, 4).map((q, i) => ({ ...q, ref: `LOI-${i}` }));
    rows[0].answer = { choice: "e" };
    rows[1].media_path = "media/khong-co.webp";
    rows[2] = { ...rows[2], part: 1, kind: "sign_full", media_path: null, sign_code: "P.999" };
    rows[3] = { ...rows[3], part: 4 };
    const [{ r }] = await ok<{ r: Json }>(aal2("bank"), "select public.admin_contest_import('question', $1::jsonb, true) as r", [JSON.stringify(rows)]);
    expect(r.errors.map((e: Json) => [e.row, e.constraint ?? e.message])).toEqual([
      [1, "contest_shape: answer_choice"],
      [2, "contest_media_not_found"],
      [3, "contest_sign_not_found"],
      [4, "contest_questions_part_kind"],
    ]);
  });

  it("nhật ký hệ thống ghi lần import và lần duyệt (ai, bao nhiêu)", async () => {
    const ev = await ok<Json>(aal2("sa"), "select action, actor, target, reason from public.admin_contest_events(1) where action like 'bank.%' order by id");
    expect(ev.map((e) => e.action)).toEqual(expect.arrayContaining(["bank.import", "bank.status"]));
    expect(ev.find((e) => e.action === "bank.import")).toMatchObject({ actor: "Người soạn", target: { entity: "sign", created: 20 } });
    expect(ev.find((e) => e.reason === "Đợt duyệt thử")).toMatchObject({ actor: "Người duyệt", target: { status: "approved", changed: 20 } });
  });
});

describe("đổi trạng thái, lịch sử, quét căn cứ", () => {
  it("gỡ duyệt cần quyền duyệt; mã không có → not_found", async () => {
    const [q] = await db.su<{ id: string }>("select id from public.contest_questions where ref = 'TH-001'");
    expect(await ok(aal2("bank"), "select * from public.admin_contest_set_status('question', array[$1, $2]::uuid[], 'draft')", [q.id, randomUUID()])).toEqual([
      { id: q.id, ok: false, problems: ["review_required"] },
      { id: expect.any(String), ok: false, problems: ["not_found"] },
    ]);
  });

  it("lịch sử ghi đúng người, đúng thay đổi", async () => {
    const [q] = await db.su<{ id: string; version: number }>("select id, version from public.contest_questions where ref = 'TH-002'");
    const [full] = await ok<Json>(aal2("bank"), "select * from public.admin_contest_questions($1)", [q.id]);
    await ok(aal2("bank"), "select * from public.admin_contest_save_question($1::jsonb)", [JSON.stringify({ ...full, prompt: "Đề đã sửa lại", media_path: null })]);
    const hist = await ok<Json>(aal2("review"), "select * from public.admin_contest_revisions('question', $1)", [q.id]);
    expect(hist[0]).toMatchObject({ action: "update", changed_by_name: "Người soạn" });
    expect(hist[0].changes.prompt[1]).toBe("Đề đã sửa lại");
    expect(hist[0].changes.status).toEqual(["approved", "pending"]);
    expect(hist.at(-1)).toMatchObject({ action: "insert", changed_by_name: "Người soạn" });
  });

  it("quét kho: hiện câu thiếu căn cứ và câu đã duyệt nhưng nay hình bị ngừng dùng", async () => {
    const [m] = await db.su<{ id: string }>("select media_id as id from public.contest_questions where ref = 'TH-003'");
    await ok(aal2("review"), "select * from public.admin_contest_set_status('media', array[$1]::uuid[], 'retired')", [m.id]);
    const scan = await ok<Json>(aal2("review"), "select * from public.admin_contest_scan()");
    const th3 = scan.find((x) => x.label.startsWith("TH-003"));
    expect(th3).toMatchObject({ entity: "question", status: "approved", problems: ["media_not_approved"] });
    expect(scan.find((x) => x.label.startsWith("TH-009"))?.problems).toEqual(expect.arrayContaining(["todo"]));
    expect(scan[0].status).toBe("approved"); // mục đã duyệt mà có lỗi hiện lên đầu
    const counts = await ok<Json>(aal2("review"), "select * from public.admin_contest_counts()");
    expect(counts.find((c) => c.entity === "question" && c.part === 2 && c.status === "approved")?.n).toBe(7);
  });
});

describe("nội dung xem trước = nội dung đưa vào trận", () => {
  it("câu biển báo thừa hưởng căn cứ của biển; nội dung có hình biển, không lộ đáp án vào phần nội dung", async () => {
    const [sign] = await db.su<{ id: string; image_media_id: string }>("select id, image_media_id from public.contest_signs where code = 'P.700'");
    const [{ id }] = await ok<{ id: string }>(aal2("bank"), "select * from public.admin_contest_save_question($1::jsonb)", [
      JSON.stringify({
        part: 1, kind: "sign_full", prompt: "Biển này có ý nghĩa gì?", sign_id: sign.id, explanation: "Giải thích thử",
        options: ["a", "b", "c", "d"].map((x) => ({ id: x, text: `Nghĩa ${x}` })), answer: { choice: "b" },
      }),
    ]);
    const [q] = await ok<Json>(aal2("bank"), "select inherited_basis, basis, problems from public.admin_contest_questions($1)", [id]);
    expect(q.inherited_basis).toBe(true);
    expect(q.basis.sign_code).toBe("P.700");
    expect(q.problems).toEqual([]);
    const [{ p }] = await ok<{ p: Json }>(aal2("review"), "select public.admin_contest_preview($1) as p", [id]);
    expect(p).toMatchObject({ part: 1, kind: "sign_full", scoring: "speed", answer: { choice: "b" }, problems: [] });
    expect(p.content.media).toMatchObject({ id: sign.image_media_id, kind: "image", storage: "r2" });
    expect(JSON.stringify(p.content)).not.toContain('"choice"');
    const res = await ok<Json>(aal2("review"), "select * from public.admin_contest_set_status('question', array[$1]::uuid[], 'approved')", [id]);
    expect(res[0].ok).toBe(true);
  });

  it("câu video: chỉ hiện đáp án khi video phát xong (thời gian đọc đề ≥ độ dài video)", async () => {
    const vid = await edgeMedia(U.bank, "media/2026/clip.mp4", { kind: "video", mime: "video/mp4", source: "engine", duration_ms: 9300 });
    const [{ id }] = await ok<{ id: string }>(aal2("bank"), "select * from public.admin_contest_save_question($1::jsonb)", [
      JSON.stringify({ part: 2, kind: "situation", prompt: "Xem clip", media_id: vid, read_sec: 3, options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], answer: { choice: "a" } }),
    ]);
    const [{ p }] = await ok<{ p: Json }>(aal2("bank"), "select public.admin_contest_preview($1) as p", [id]);
    expect(p.read_sec).toBe(10);
    expect(p.content.media).toMatchObject({ kind: "video", duration_ms: 9300 });
  });

  it("câu xếp thứ tự: các mục bị trộn, KHÔNG bao giờ hiện sẵn đúng thứ tự đáp án", async () => {
    for (let n = 0; n < 12; n++) {
      const opts = ["x1", "x2", "x3"].map((x) => ({ id: `${x}${n}`, text: `Xe ${x}` }));
      const levels = Object.fromEntries(opts.map((o, i) => [o.id, i + 1]));
      const [{ id }] = await ok<{ id: string }>(aal2("bank"), "select * from public.admin_contest_save_question($1::jsonb)", [
        JSON.stringify({ part: 3, kind: "priority_order", prompt: "Xếp theo thứ tự được đi trước", options: opts, answer: { levels } }),
      ]);
      const [{ p }] = await ok<{ p: Json }>(aal2("bank"), "select public.admin_contest_preview($1) as p", [id]);
      expect(p.scoring).toBe("rank");
      const shown: string[] = p.content.options.map((o: Json) => o.id);
      expect([...shown].sort()).toEqual(opts.map((o) => o.id).sort());
      const sorted = shown.every((x, i) => i === 0 || levels[shown[i - 1]] <= levels[x]);
      expect(sorted, shown.join(",")).toBe(false);
    }
  });
});
