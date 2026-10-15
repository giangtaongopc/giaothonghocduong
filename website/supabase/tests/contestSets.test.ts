// CHẾ ĐỘ THI ĐẤU – Giai đoạn 3: bộ đề của giáo viên (migration 014).
// Giáo viên chỉ đọc kho ĐÃ DUYỆT (không kèm đáp án trong danh sách), bộ đề của ai người đó sửa, chống ghi đè,
// kiểm tra bộ đề hợp lệ, random theo nhãn / độ khó, gợi ý theo khu vực, media xem trước chỉ tệp đã duyệt.
// Dữ liệu ở đây là dữ liệu THỬ (nội dung, mã biển, căn cứ đều giả).
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
const Q: Record<string, string> = {};
const M: Record<string, string> = {};
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const as = (k: string): Who => ({ id: U[k], aal: "aal1" });

async function rpc<T = Json>(who: Who, sql: string, params: unknown[] = []): Promise<{ rows: T[]; error?: string }> {
  const r = await db.as<T>(who, sql, params);
  return { rows: r.rows ?? [], error: r.error };
}
async function ok<T = Json>(who: Who, sql: string, params: unknown[] = []): Promise<T[]> {
  const r = await rpc<T>(who, sql, params);
  if (r.error) throw new Error(r.error);
  return r.rows;
}
const one = async (who: Who, sql: string, params: unknown[] = []): Promise<Json> => Object.values((await ok(who, sql, params))[0])[0];

const BASIS = { type: "law", document: "Văn bản thử", article: "Điều 1", excerpt: "Trích đoạn thử", checked_date: "2026-10-12", reviewer: "Cô thử" };
const CHOICE = { options: [{ id: "a", text: "Đáp án A" }, { id: "b", text: "Đáp án B" }], answer: { choice: "b" } };

/** Thêm câu thẳng vào kho (bỏ qua trigger duyệt – chỉ để dựng dữ liệu thử). */
async function question(key: string, q: Record<string, unknown>): Promise<void> {
  const v: Json = { options: [], answer: {}, tags: [], difficulty: 2, status: "approved", media_id: null, sign_id: null, piece_sec: null, ...q };
  const [r] = await db.su<{ id: string }>(
    `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, media_id, sign_id, difficulty, tags,
                                           basis, status, piece_sec)
     values ($1, $2, $3, $4, $5, 'Giải thích thử', $6, $7, $8, $9, $10, $11, $12) returning id`,
    [v.part, v.kind, v.prompt, JSON.stringify(v.options), JSON.stringify(v.answer), v.media_id, v.sign_id, v.difficulty, v.tags,
     JSON.stringify(BASIS), v.status, v.piece_sec],
  );
  Q[key] = r.id;
}

async function media(key: string, path: string, status: string, extra: { kind?: string; duration_ms?: number } = {}): Promise<void> {
  const [r] = await db.su<{ id: string }>(
    `insert into public.contest_media (kind, storage, path, mime, bytes, source, status, duration_ms)
     values ($1, 'r2', $2, $3, 1000, 'drawn', $4, $5) returning id`,
    [extra.kind ?? "image", path, extra.kind === "video" ? "video/mp4" : "image/webp", status, extra.duration_ms ?? null],
  );
  M[key] = r.id;
}

beforeAll(async () => {
  db = await TestDb.create();
  U.teacher = await db.user("t1@x.vn", "teacher", "Cô Một");
  U.teacher2 = await db.user("t2@x.vn", "teacher", "Thầy Hai");
  U.admin = await db.user("a@x.vn", "admin", "Quản trị");
  U.student = await db.user("s@hocsinh.invalid", "student", "Học sinh");
  U.gone = await db.user("old@x.vn", "teacher", "Cô đã nghỉ");
  await db.su("update public.profiles set archived_at = now() where id = $1", [U.gone]);

  await db.su("set session_replication_role = replica");
  try {
    await media("img", "media/2026/anh.webp", "approved");
    await media("draftImg", "media/2026/nhap.webp", "draft");
    await media("signImg", "media/2026/bien.webp", "draft"); // chưa duyệt riêng nhưng thuộc biển đã duyệt
    await media("clip", "media/2026/clip.mp4", "approved", { kind: "video", duration_ms: 8200 });
    const [sign] = await db.su<{ id: string }>(
      `insert into public.contest_signs (code, group_name, name, meaning, image_media_id, tiles_media_ids, tags, basis, status)
       values ('P.901', 'Nhóm thử', 'Biển thử đường sắt', 'Ý nghĩa thử', $1, array[$1, $1, $1, $1]::uuid[], '{duong-sat}', $2, 'approved')
       returning id`,
      [M.signImg, JSON.stringify({ ...BASIS, sign_code: "P.901" })],
    );
    await question("p1", { part: 1, kind: "sign_full", prompt: "Biển này là biển gì", sign_id: sign.id, ...CHOICE, tags: ["thuong-gap"] });
    await question("p1puzzle", { part: 1, kind: "sign_puzzle", prompt: "Đoán biển qua 4 mảnh", sign_id: sign.id, ...CHOICE, piece_sec: 10 });
    await question("p2", { part: 2, kind: "situation", prompt: "Xe nào đi trước", media_id: M.clip, ...CHOICE, tags: ["do-thi"], difficulty: 3 });
    await question("p3", {
      part: 3, kind: "priority_order", prompt: "Xếp thứ tự ưu tiên",
      options: [{ id: "x", text: "Xe X" }, { id: "y", text: "Xe Y" }, { id: "z", text: "Xe Z" }], answer: { levels: { x: 1, y: 2, z: 3 } },
    });
    await question("p4", { part: 4, kind: "safety_image", prompt: "Hình nào an toàn", media_id: M.img, ...CHOICE, tags: ["truong-hoc"], difficulty: 1 });
    await question("p4b", { part: 4, kind: "safety_image", prompt: "Đội mũ bảo hiểm thế nào", media_id: M.img, ...CHOICE, difficulty: 1 });
    await question("draft", { part: 4, kind: "safety_image", prompt: "Câu nháp bí mật", media_id: M.draftImg, ...CHOICE, status: "draft" });
    await question("pending", { part: 4, kind: "safety_image", prompt: "Câu chờ duyệt", media_id: M.img, ...CHOICE, status: "pending" });
  } finally {
    await db.su("set session_replication_role = origin");
  }
}, 120_000);

describe("quyền", () => {
  it("giáo viên / quản trị dùng được (không cần 2 lớp); học sinh, tài khoản đã lưu trữ, khách thì không", async () => {
    expect((await rpc(as("teacher"), "select public.contest_teacher_bank()")).error).toBeUndefined();
    expect((await rpc(as("admin"), "select public.contest_set_list()")).error).toBeUndefined();
    expect((await rpc(as("student"), "select public.contest_teacher_bank()")).error).toMatch(/not staff/);
    expect((await rpc(as("student"), "select public.contest_set_save('{\"title\":\"Bộ đề\"}'::jsonb)")).error).toMatch(/not staff/);
    expect((await rpc(as("gone"), "select public.contest_set_list()")).error).toMatch(/not staff/);
    expect((await rpc("anon", "select public.contest_teacher_bank()")).error).toMatch(/permission denied/);
    // Hàm nội bộ không gọi trực tiếp được
    expect((await rpc(as("teacher"), "select public.contest_set_problems($1)", [Q.p1])).error).toMatch(/permission denied/);
    // Bảng vẫn đóng
    expect((await rpc(as("teacher"), "select * from public.contest_sets")).error).toMatch(/permission denied/);
    expect((await rpc(as("teacher"), "select * from public.contest_questions")).error).toMatch(/permission denied/);
  });
});

describe("kho ĐÃ DUYỆT cho giáo viên", () => {
  it("chỉ câu đã duyệt, không kèm đáp án / lựa chọn / giải thích", async () => {
    const list: Json[] = await one(as("teacher"), "select public.contest_teacher_bank()");
    const ids = list.map((q) => q.id);
    expect(ids).toContain(Q.p1);
    expect(ids).not.toContain(Q.draft);
    expect(ids).not.toContain(Q.pending);
    for (const q of list) {
      expect(q).not.toHaveProperty("answer");
      expect(q).not.toHaveProperty("options");
      expect(q).not.toHaveProperty("explanation");
    }
    expect(JSON.stringify(list)).not.toContain("Câu nháp bí mật");
  });

  it("lọc theo phần, nhãn (câu biển báo thừa hưởng nhãn của biển), độ khó, tìm chữ; phần 0 = câu dùng làm câu hỏi phụ", async () => {
    const ids = async (sql: string, p: unknown[] = []) => ((await one(as("teacher"), sql, p)) as Json[]).map((q) => q.id).sort();
    expect(await ids("select public.contest_teacher_bank(4::smallint)")).toEqual([Q.p4, Q.p4b].sort());
    expect(await ids("select public.contest_teacher_bank(null, '{duong-sat}')")).toEqual([Q.p1, Q.p1puzzle].sort());
    expect(await ids("select public.contest_teacher_bank(null, '{truong-hoc,do-thi}')")).toEqual([Q.p2, Q.p4].sort());
    expect(await ids("select public.contest_teacher_bank(null, null, 1::smallint)")).toEqual([Q.p4, Q.p4b].sort());
    expect(await ids("select public.contest_teacher_bank(null, null, null, 'MŨ BẢO')")).toEqual([Q.p4b]);
    expect(await ids("select public.contest_teacher_bank(null, null, null, 'đường sắt')")).toEqual([]); // không tìm theo tên biển
    expect(await ids("select public.contest_teacher_bank(null, null, null, '%')")).toEqual([]); // không phải ký tự đại diện
    expect(await ids("select public.contest_teacher_bank(0::smallint)")).toEqual([Q.p1, Q.p2, Q.p4, Q.p4b].sort());
    const p1: Json = ((await one(as("teacher"), "select public.contest_teacher_bank(1::smallint)")) as Json[]).find((q) => q.id === Q.p1);
    expect(p1).toMatchObject({ tags: ["duong-sat", "thuong-gap"], media_kind: "sign", basis_label: "Văn bản thử · Điều 1" });
    expect(p1).not.toHaveProperty("sign_name");
  });

  it("đếm câu đã duyệt theo phần; nhãn kèm số câu đã duyệt", async () => {
    const counts = await ok<Json>(as("teacher"), "select * from public.contest_teacher_counts()");
    expect(counts.filter((c) => c.part === 4).reduce((n, c) => n + Number(c.n), 0)).toBe(2);
    const tags = await ok<Json>(as("teacher"), "select * from public.contest_teacher_tags()");
    expect(tags.find((t) => t.slug === "duong-sat")).toMatchObject({ is_area: true, approved: 2 });
  });
});

describe("xem trước một câu", () => {
  it("câu đã duyệt: đủ nội dung như học sinh thấy; câu nháp → không tìm thấy", async () => {
    const p = await one(as("teacher"), "select public.contest_teacher_preview($1)", [Q.p4]);
    expect(p).toMatchObject({ question_id: Q.p4, answer: {}, explanation: null, basis: {}, answer_hidden: true, answer_sec: 60, max_points: 100 });
    expect(p.content.options).toHaveLength(2);
    expect((await rpc(as("teacher"), "select public.contest_teacher_preview($1)", [Q.draft])).error).toMatch(/contest_question_not_found/);
    expect((await rpc(as("student"), "select public.contest_teacher_preview($1)", [Q.p4])).error).toMatch(/not staff/);
  });

  it("áp phần chỉnh của giáo viên; video không đọc đề ngắn hơn clip; phần chỉnh sai → báo lỗi", async () => {
    const p = await one(as("teacher"), "select public.contest_teacher_preview($1, $2::jsonb)", [Q.p4, JSON.stringify({ answer_sec: 30, max_points: 200 })]);
    expect(p).toMatchObject({ answer_sec: 30, max_points: 200 });
    const v = await one(as("teacher"), "select public.contest_teacher_preview($1, '{\"read_sec\": 2}'::jsonb)", [Q.p2]);
    expect(v.read_sec).toBe(9); // clip 8,2 s → 9 s
    const z = await one(as("teacher"), "select public.contest_teacher_preview($1, '{\"piece_sec\": 6, \"piece_mode\": \"key_last\"}'::jsonb)", [Q.p1puzzle]);
    expect(z).toMatchObject({ piece_sec: 6, piece_mode: "key_last" });
    for (const bad of [{ answer_sec: 2 }, { max_points: 5000 }, { min_points: 300 }, { piece_mode: "xx" }, { answer_sec: "30" }]) {
      expect((await rpc(as("teacher"), "select public.contest_teacher_preview($1, $2::jsonb)", [Q.p1puzzle, JSON.stringify(bad)])).error).toMatch(/contest_override_invalid/);
    }
  });
});

describe("bộ đề", () => {
  let setId = "";
  let version = 0;

  it("tạo bộ đề: thiếu phần → báo part_empty; phần chỉnh bằng giá trị kho lưu null; mảnh chỉ cho câu 4 mảnh", async () => {
    const [r] = await ok<Json>(as("teacher"), "select * from public.contest_set_save($1::jsonb)", [
      JSON.stringify({
        title: "Bộ đề lớp 8A",
        area_tags: ["duong-sat"],
        items: [
          { part: 1, question_id: Q.p1puzzle, piece_sec: 10, piece_mode: "key_last" },
          { part: 1, question_id: Q.p1, answer_sec: 60, max_points: 150, piece_sec: 8 },
          { part: 4, question_id: Q.p4 },
        ],
      }),
    ]);
    setId = r.id;
    version = r.version;
    expect(version).toBe(1);
    const s = await one(as("teacher"), "select public.contest_set_get($1)", [setId]);
    expect(s.problems.sort()).toEqual(["part_empty:2", "part_empty:3"]);
    expect(s.items.map((i: Json) => [i.part, i.position, i.question_id])).toEqual([[1, 1, Q.p1puzzle], [1, 2, Q.p1], [4, 1, Q.p4]]);
    expect(s.items[0]).toMatchObject({ piece_sec: null, piece_mode: "key_last" });
    expect(s.items[1]).toMatchObject({ answer_sec: null, max_points: 150, piece_sec: null, piece_mode: null });
    expect(s.items[1].question).not.toHaveProperty("answer");
  });

  it("sửa theo số phiên bản; bản cũ → contest_conflict", async () => {
    const items = [
      { part: 1, question_id: Q.p1 },
      { part: 2, question_id: Q.p2, read_sec: 3 },
      { part: 3, question_id: Q.p3 },
      { part: 4, question_id: Q.p4b },
      { part: 4, question_id: Q.p4 },
    ];
    const [r] = await ok<Json>(as("teacher"), "select * from public.contest_set_save($1::jsonb)", [
      JSON.stringify({ id: setId, version, title: "Bộ đề lớp 8A (sửa)", area_tags: [], items }),
    ]);
    expect(r.version).toBe(2);
    const stale = await rpc(as("teacher"), "select * from public.contest_set_save($1::jsonb)", [JSON.stringify({ id: setId, version, title: "Ghi đè", items })]);
    expect(stale.error).toMatch(/contest_conflict/);
    version = r.version;
    const s = await one(as("teacher"), "select public.contest_set_get($1)", [setId]);
    expect(s).toMatchObject({ title: "Bộ đề lớp 8A (sửa)", version: 2, problems: [] });
    expect(s.items.filter((i: Json) => i.part === 4).map((i: Json) => i.question_id)).toEqual([Q.p4b, Q.p4]);
  });

  it("chặn: câu chưa duyệt, trùng câu, sai phần, câu hỏi phụ không phải câu chọn, nhãn không phải khu vực, quá cỡ", async () => {
    const save = (items: Json[], extra: Json = {}) =>
      rpc(as("teacher"), "select * from public.contest_set_save($1::jsonb)", [JSON.stringify({ title: "Bộ đề thử", items, ...extra })]);
    const notApproved = await save([{ part: 4, question_id: Q.pending }]);
    expect(notApproved.error).toMatch(/contest_question_not_approved/);
    expect((await save([{ part: 4, question_id: Q.p4 }, { part: 4, question_id: Q.p4 }])).error).toMatch(/duplicate key/);
    expect((await save([{ part: 2, question_id: Q.p4 }])).error).toMatch(/contest_part_mismatch/);
    expect((await save([{ part: 0, question_id: Q.p3 }])).error).toMatch(/contest_tiebreak_kind/);
    expect((await save([], { area_tags: ["thuong-gap"] })).error).toMatch(/contest_unknown_tag/);
    expect((await save([{ part: 9, question_id: Q.p4 }])).error).toMatch(/contest_set_invalid/);
    expect((await save([{ part: 4, question_id: Q.p4, max_points: 50, min_points: 80 }])).error).toMatch(/contest_points_invalid/);
    expect((await save([], { title: "<b>" })).error).toMatch(/check constraint/);
    // Câu hỏi phụ hợp lệ
    expect((await save([{ part: 0, question_id: Q.p4 }])).error).toBeUndefined();
  });

  it("bộ đề người khác: không đọc, không sửa, không xoá, không nhân bản được (như không tồn tại)", async () => {
    expect((await rpc(as("teacher2"), "select public.contest_set_get($1)", [setId])).error).toMatch(/contest_set_not_found/);
    expect((await rpc(as("teacher2"), "select * from public.contest_set_save($1::jsonb)", [JSON.stringify({ id: setId, version, title: "Chiếm", items: [] })])).error).toMatch(/contest_set_not_found/);
    expect((await rpc(as("teacher2"), "select public.contest_set_delete($1)", [setId])).error).toMatch(/contest_set_not_found/);
    expect((await rpc(as("teacher2"), "select public.contest_set_copy($1)", [setId])).error).toMatch(/contest_set_not_found/);
    expect(await one(as("teacher2"), "select public.contest_set_list()")).toEqual([]);
  });

  it("câu bị ngừng dùng sau khi lưu → bộ đề báo not_approved; nhân bản bỏ câu đó", async () => {
    await db.su("update public.contest_questions set status = 'retired' where id = $1", [Q.p4b]);
    const s = await one(as("teacher"), "select public.contest_set_get($1)", [setId]);
    expect(s.problems).toEqual([`not_approved:${Q.p4b}`]);
    expect(s.items.find((i: Json) => i.question_id === Q.p4b).question.status).toBe("retired");
    const copy = await one(as("teacher"), "select public.contest_set_copy($1)", [setId]);
    const c = await one(as("teacher"), "select public.contest_set_get($1)", [copy]);
    expect(c.title).toBe("Bộ đề lớp 8A (sửa) (bản sao)");
    expect(c.items.filter((i: Json) => i.part === 4).map((i: Json) => [i.question_id, i.position])).toEqual([[Q.p4, 1]]);
    expect(c.items.find((i: Json) => i.part === 2).read_sec).toBe(3);
    await db.su("update public.contest_questions set status = 'approved' where id = $1", [Q.p4b]);
  });

  it("danh sách bộ đề: số câu từng phần + lỗi; xoá; ghi nhật ký", async () => {
    const list: Json[] = await one(as("teacher"), "select public.contest_set_list()");
    expect(list.find((s) => s.id === setId)).toMatchObject({ parts: { "0": 0, "1": 1, "2": 1, "3": 1, "4": 2 }, problems: [] });
    const events = await db.su<Json>("select action, actor_id from public.contest_events where action like 'set.%' order by id");
    expect(events.map((e) => e.action)).toContain("set.save");
    expect(events.every((e) => e.actor_id !== null)).toBe(true);
    await ok(as("teacher"), "select public.contest_set_delete($1)", [setId]);
    expect((await rpc(as("teacher"), "select public.contest_set_get($1)", [setId])).error).toMatch(/contest_set_not_found/);
  });
});

describe("random & gợi ý theo khu vực", () => {
  it("random theo phần / nhãn / độ khó, bỏ câu đã có", async () => {
    const r: Json[] = await one(as("teacher"), "select public.contest_set_random(4::smallint, 5)");
    expect(r.map((q) => q.id).sort()).toEqual([Q.p4, Q.p4b].sort());
    expect(r[0]).not.toHaveProperty("answer");
    const ex: Json[] = await one(as("teacher"), "select public.contest_set_random(4::smallint, 5, null, null, array[$1]::uuid[])", [Q.p4]);
    expect(ex.map((q) => q.id)).toEqual([Q.p4b]);
    const tag: Json[] = await one(as("teacher"), "select public.contest_set_random(4::smallint, 5, '{truong-hoc}')");
    expect(tag.map((q) => q.id)).toEqual([Q.p4]);
    const tie: Json[] = await one(as("teacher"), "select public.contest_set_random(0::smallint, 10)");
    expect(tie.map((q) => q.id)).not.toContain(Q.p3);
    expect(tie.map((q) => q.id)).not.toContain(Q.p1puzzle);
    expect((await rpc(as("teacher"), "select public.contest_set_random(4::smallint, 0)")).error).toMatch(/contest_set_invalid/);
  });

  it("gợi ý ưu tiên câu mang nhãn khu vực đã chọn (kể cả nhãn của biển), đúng số câu mỗi phần", async () => {
    const s: Json[] = await one(as("teacher"), "select public.contest_set_suggest('{truong-hoc,duong-sat,thuong-gap}', array[1, 1, 0, 1])");
    expect(s.map((q) => q.part)).toEqual([1, 2, 4]);
    expect(s[0].matched).toEqual(["duong-sat"]); // "thuong-gap" không phải nhãn khu vực → bỏ qua
    expect(s.find((q) => q.part === 4)).toMatchObject({ id: Q.p4, matched: ["truong-hoc"] });
    expect(s.find((q) => q.part === 2).matched).toEqual([]);
    expect((await rpc(as("teacher"), "select public.contest_set_suggest('{}', array[1, 1])")).error).toMatch(/contest_set_invalid/);
  });
});

describe("media xem trước cho giáo viên", () => {
  it("chỉ media đã duyệt hoặc thuộc biển / câu đã duyệt", async () => {
    const ids: string[] = await one(as("teacher"), "select public.contest_staff_media_ids($1::uuid[])", [[M.img, M.draftImg, M.signImg, M.clip]]);
    expect(ids.sort()).toEqual([M.img, M.signImg, M.clip].sort());
    expect((await rpc(as("student"), "select public.contest_staff_media_ids($1::uuid[])", [[M.img]])).error).toMatch(/not staff/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// NGHIỆM THU GĐ3 (A1–A6 theo yêu cầu duyệt 15/10/2026) – mỗi mục một test, gọi thẳng hàm SQL như qua REST / RPC.
// ---------------------------------------------------------------------------------------------------------------
describe("nghiệm thu GĐ3", () => {
  /** Mọi hàm giáo viên gọi được (danh sách trong contestRls.test.ts) – gom toàn bộ phản hồi để dò đáp án. */
  async function everythingTeacherCanRead(setId: string): Promise<string> {
    const calls: [string, unknown[]][] = [
      ["select public.contest_teacher_bank()", []],
      ["select public.contest_teacher_bank(0::smallint)", []],
      ["select * from public.contest_teacher_tags()", []],
      ["select * from public.contest_teacher_counts()", []],
      ["select public.contest_set_list()", []],
      ["select public.contest_set_get($1)", [setId]],
      ["select public.contest_set_random(1::smallint, 30)", []],
      ["select public.contest_set_random(3::smallint, 30)", []],
      ["select public.contest_set_suggest('{duong-sat,truong-hoc}', array[30, 30, 30, 30])", []],
      ...[Q.p1, Q.p1puzzle, Q.p2, Q.p3, Q.p4].map((id): [string, unknown[]] => ["select public.contest_teacher_preview($1)", [id]]),
    ];
    let all = "";
    for (const [sql, params] of calls) all += JSON.stringify(await ok(as("teacher"), sql, params));
    return all;
  }
  const save = (who: string, p: Json) => rpc<Json>(as(who), "select * from public.contest_set_save($1::jsonb)", [JSON.stringify(p)]);

  it("A1 – giáo viên KHÔNG đọc được đáp án đúng qua API", async () => {
    const r = await save("teacher", { title: "Bộ đề dò đáp án", items: [{ part: 1, question_id: Q.p1 }, { part: 3, question_id: Q.p3 }] });
    const all = await everythingTeacherCanRead(r.rows[0].id);
    // Đáp án (choice / levels / pairs), giải thích, tên + ý nghĩa + mã biển (= đáp án câu biển báo), trích đoạn căn cứ
    expect(all).not.toMatch(/"choice"|"levels"|"pairs"/);
    for (const secret of ["Giải thích thử", "Biển thử đường sắt", "Ý nghĩa thử", "P.901", "Trích đoạn thử"]) expect(all).not.toContain(secret);
    expect(all).not.toMatch(/"answer":\{"/); // "answer" chỉ có dạng rỗng {}
    // Hàm của kho đề (có đáp án) – giáo viên bị chặn kể cả đã đăng nhập 2 lớp; bảng không đọc thẳng được
    const t2: Who = { id: U.teacher, aal: "aal2" };
    expect((await rpc(t2, "select public.admin_contest_preview($1)", [Q.p1])).error).toMatch(/not admin/);
    expect((await rpc(t2, "select * from public.admin_contest_questions($1)", [Q.p1])).error).toMatch(/not admin/);
    for (const t of ["contest_questions", "contest_signs", "contest_room_items", "contest_revisions"]) {
      expect((await rpc(as("teacher"), `select * from public.${t}`)).error, t).toMatch(/permission denied/);
    }
  });

  it("A2 – giáo viên A không đọc / sửa / xoá / nhân bản bộ đề của giáo viên B", async () => {
    const { id, version } = (await save("teacher2", { title: "Bộ đề của thầy Hai", items: [{ part: 4, question_id: Q.p4 }] })).rows[0];
    expect((await rpc(as("teacher"), "select public.contest_set_get($1)", [id])).error).toMatch(/contest_set_not_found/);
    expect((await save("teacher", { id, version, title: "Sửa trộm", items: [] })).error).toMatch(/contest_set_not_found/);
    expect((await rpc(as("teacher"), "select public.contest_set_delete($1)", [id])).error).toMatch(/contest_set_not_found/);
    expect((await rpc(as("teacher"), "select public.contest_set_copy($1)", [id])).error).toMatch(/contest_set_not_found/);
    expect(((await one(as("teacher"), "select public.contest_set_list()")) as Json[]).map((s) => s.id)).not.toContain(id);
    expect((await rpc(as("teacher"), "update public.contest_sets set title = 'x' where id = $1", [id])).error).toMatch(/permission denied/);
    expect((await rpc(as("teacher"), "delete from public.contest_set_items where set_id = $1", [id])).error).toMatch(/permission denied/);
    expect(await one(as("teacher2"), "select public.contest_set_get($1)", [id])).toMatchObject({ title: "Bộ đề của thầy Hai", version: 1 });
  });

  it("A3 – câu ngừng dùng / chờ duyệt / nháp không thêm được vào bộ đề (server chặn)", async () => {
    await db.su("update public.contest_questions set status = 'retired' where id = $1", [Q.p4b]);
    try {
      for (const q of [Q.p4b, Q.pending, Q.draft]) {
        expect((await save("teacher", { title: "Bộ đề thử A3", items: [{ part: 4, question_id: q }] })).error).toMatch(/contest_question_not_approved/);
      }
      const pool = JSON.stringify(await one(as("teacher"), "select public.contest_set_random(4::smallint, 30)"));
      for (const q of [Q.p4b, Q.pending, Q.draft]) expect(pool).not.toContain(q);
      // Ghi thẳng vào bảng (bỏ qua hàm) cũng không được
      const direct = await rpc(as("teacher"), "insert into public.contest_set_items (set_id, part, position, question_id) values (gen_random_uuid(), 4, 1, $1)", [Q.p4b]);
      expect(direct.error).toMatch(/permission denied/);
    } finally {
      await db.su("update public.contest_questions set status = 'approved' where id = $1", [Q.p4b]);
    }
  });

  it("A4 – màn hình bộ đề không sửa được nội dung câu và căn cứ (server từ chối trường lạ)", async () => {
    const snapshot = () => db.su<Json>("select prompt, options, answer, explanation, basis, version from public.contest_questions where id = $1", [Q.p4]);
    const before = await snapshot();
    const tries: Json[] = [
      { title: "A4", items: [{ part: 4, question_id: Q.p4, prompt: "Đề bị sửa" }] },
      { title: "A4", items: [{ part: 4, question_id: Q.p4, answer: { choice: "a" } }] },
      { title: "A4", items: [{ part: 4, question_id: Q.p4, basis: { type: "safety_skill" } }] },
      { title: "A4", items: [{ part: 4, question_id: Q.p4, explanation: "Giải thích mới" }] },
      { title: "A4", items: [], questions: [{ id: Q.p4, prompt: "Đề bị sửa" }] },
      { title: "A4", owner_id: U.teacher2, items: [] },
    ];
    for (const t of tries) expect((await save("teacher", t)).error, JSON.stringify(t)).toMatch(/contest_set_invalid/);
    // Hàm sửa kho của quản trị: giáo viên bị chặn
    const t2: Who = { id: U.teacher, aal: "aal2" };
    expect((await rpc(t2, "select * from public.admin_contest_save_question($1::jsonb)", [JSON.stringify({ id: Q.p4, prompt: "Đề bị sửa" })])).error).toMatch(/not admin/);
    expect((await rpc(t2, "select public.admin_contest_import('question', '[]'::jsonb, false)")).error).toMatch(/not admin/);
    expect(await snapshot()).toEqual(before);
  });

  it("A5 – hai tab cùng sửa một bộ đề: tab lưu sau bị báo xung đột, không ghi đè im lặng", async () => {
    const { id, version } = (await save("teacher", { title: "Bộ đề hai tab", items: [{ part: 1, question_id: Q.p1 }] })).rows[0];
    // Cả hai tab mở cùng phiên bản `version`
    expect((await save("teacher", { id, version, title: "Tab 1 lưu trước", items: [{ part: 3, question_id: Q.p3 }] })).error).toBeUndefined();
    expect((await save("teacher", { id, version, title: "Tab 2 lưu sau", items: [{ part: 4, question_id: Q.p4 }] })).error).toMatch(/contest_conflict/);
    const s = await one(as("teacher"), "select public.contest_set_get($1)", [id]);
    expect(s).toMatchObject({ title: "Tab 1 lưu trước", version: version + 1 });
    expect(s.items.map((i: Json) => i.question_id)).toEqual([Q.p3]);
  });

  it("A6 – thiếu phần / câu ngừng dùng → không 'sẵn sàng'; trùng câu → không lưu được ở mọi trạng thái", async () => {
    const full = [{ part: 1, question_id: Q.p1 }, { part: 2, question_id: Q.p2 }, { part: 3, question_id: Q.p3 }, { part: 4, question_id: Q.p4 }];
    const countSets = async () => ((await one(as("teacher"), "select public.contest_set_list()")) as Json[]).length;
    const n0 = await countSets();
    // Bộ đề mới thiếu Phần 2 + "sẵn sàng" → không tạo gì cả
    expect((await save("teacher", { title: "Thiếu phần 2", status: "ready", items: full.filter((i) => i.part !== 2) })).error).toMatch(/contest_set_not_ready/);
    expect(await countSets()).toBe(n0);
    // Trùng câu → chặn cả nháp lẫn sẵn sàng
    for (const status of ["draft", "ready"]) {
      expect((await save("teacher", { title: "Trùng câu", status, items: [...full, { part: 4, question_id: Q.p4 }] })).error).toMatch(/duplicate key/);
    }
    expect(await countSets()).toBe(n0);
    // Đủ 4 phần → sẵn sàng
    const good = await save("teacher", { title: "Đủ 4 phần", status: "ready", items: full });
    expect(good.error).toBeUndefined();
    const { id, version } = good.rows[0];
    expect(await one(as("teacher"), "select public.contest_set_get($1)", [id])).toMatchObject({ status: "ready", problems: [] });
    // Bộ đề đang sẵn sàng bị bớt một phần → lần lưu bị từ chối, bản cũ giữ nguyên
    expect((await save("teacher", { id, version, title: "Đủ 4 phần", status: "ready", items: full.slice(0, 3) })).error).toMatch(/contest_set_not_ready/);
    expect(await one(as("teacher"), "select public.contest_set_get($1)", [id])).toMatchObject({ status: "ready", version, problems: [] });
    // Lưu nháp thì được
    expect((await save("teacher", { id, version, title: "Đủ 4 phần", status: "draft", items: full.slice(0, 3) })).error).toBeUndefined();
    // Câu bị ngừng dùng sau khi đã sẵn sàng → danh sách báo lỗi (giai đoạn 4 không cho tạo phòng từ bộ đề này)
    const rid = (await save("teacher", { title: "Sẵn sàng rồi ngừng dùng", status: "ready", items: full })).rows[0].id;
    await db.su("update public.contest_questions set status = 'retired' where id = $1", [Q.p2]);
    try {
      const row = ((await one(as("teacher"), "select public.contest_set_list()")) as Json[]).find((s) => s.id === rid);
      expect(row).toMatchObject({ status: "ready", problems: [`not_approved:${Q.p2}`] });
    } finally {
      await db.su("update public.contest_questions set status = 'approved' where id = $1", [Q.p2]);
    }
    expect((await save("teacher", { title: "Trạng thái lạ", status: "published", items: [] })).error).toMatch(/contest_set_invalid/);
  });
});
