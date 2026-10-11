// CHẾ ĐỘ THI ĐẤU – căn cứ pháp lý & điều kiện DUYỆT kho nội dung (migration 012).
// 1) Quy tắc căn cứ phía TypeScript (src/lib/contestBasis.ts) và phía database (contest_basis_problems) ra CÙNG mã lỗi.
// 2) Trigger kho: thiếu căn cứ không duyệt được; sửa mục đã duyệt → chờ duyệt lại; lịch sử sửa đổi; nhãn; bộ đề.
// Dữ liệu ở đây là dữ liệu THỬ (không phải nội dung luật thật).
import { beforeAll, describe, expect, it } from "vitest";
import { contestBasisProblems } from "@/lib/contestBasis";
import { TestDb } from "./harness";

let db: TestDb;

const OK_LAW = {
  type: "law",
  document: "Văn bản thử",
  article: "Điều 1",
  excerpt: "Trích đoạn thử",
  checked_date: "2026-10-11",
  reviewer: "Cô thử",
};

/** [tên, basis, chữ hiển thị] – mỗi ca chạy qua CẢ hai bên và phải ra cùng danh sách lỗi. */
const CASES: [string, unknown, string[]][] = [
  ["thiếu basis (null)", null, ["Đề"]],
  ["basis rỗng", {}, []],
  ["basis là mảng", [], []],
  ["loại sai", { type: "luat" }, []],
  ["luật đủ", OK_LAW, ["Đề bình thường", "Lựa chọn"]],
  ["luật thiếu văn bản/điều/trích đoạn/ngày/người", { type: "law" }, []],
  ["luật chỉ có mã biển", { ...OK_LAW, article: undefined, sign_code: "P.102" }, []],
  ["mã biển sai dạng", { ...OK_LAW, sign_code: "p102" }, []],
  ["mã biển nhiều chấm", { ...OK_LAW, sign_code: "R.E.9a" }, []],
  ["văn bản không phải chuỗi", { ...OK_LAW, document: 5 }, []],
  ["khuyến cáo thiếu cơ quan + nguồn", { type: "official_advice", checked_date: "2026-10-11", reviewer: "A" }, []],
  ["khuyến cáo có số câu 600", { type: "official_advice", issuer: "Cục thử", question_no_600: 123, checked_date: "2026-10-11", reviewer: "A" }, []],
  ["số câu 600 dạng chuỗi", { ...OK_LAW, question_no_600: "45" }, []],
  ["số câu 600 = 0", { ...OK_LAW, question_no_600: 0 }, []],
  ["số câu 600 = 601", { ...OK_LAW, question_no_600: 601 }, []],
  ["số câu 600 = chữ", { ...OK_LAW, question_no_600: "abc" }, []],
  ["số câu 600 = 12.5", { ...OK_LAW, question_no_600: 12.5 }, []],
  ["số câu 600 = true", { ...OK_LAW, question_no_600: true }, []],
  ["số câu 600 rỗng = không có", { ...OK_LAW, question_no_600: "" }, []],
  ["url http", { ...OK_LAW, url: "http://x.vn/a" }, []],
  ["url https", { ...OK_LAW, url: "https://x.vn/a" }, []],
  ["kỹ năng có chữ Luật", { type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" }, ["Theo Luật thì…"]],
  ["kỹ năng có chữ QUY ĐỊNH viết hoa", { type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" }, ["QUY  ĐỊNH"]],
  ["kỹ năng có chữ bị phạt", { type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" }, ["kẻo bị phạt"]],
  ["kỹ năng chữ tổ hợp (NFD)", { type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" }, ["lua\u0302\u0323t"]],
  ["kỹ năng sạch", { type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" }, ["Đi sát lề phải, quan sát kỹ"]],
  ["chữ luật trong trích đoạn không tính cho kỹ năng", { type: "safety_skill", excerpt: "luật", checked_date: "2026-10-11", reviewer: "A" }, ["Đi chậm"]],
  ["TODO trong trích đoạn", { ...OK_LAW, excerpt: "TODO: CẦN CĂN CỨ" }, []],
  ["todo trong đề", OK_LAW, ["todo sửa sau"]],
  ["mức phạt tiền", OK_LAW, ["Phạt 200.000 đồng"]],
  ["chữ mức phạt", OK_LAW, ["Mức phạt là gì?"]],
  ["5đ", OK_LAW, ["giá 5đ"]],
  ["10 đ.", OK_LAW, ["10 đ."]],
  ["3 triệu", OK_LAW, ["3 triệu"]],
  ["5 đường (không phải tiền)", OK_LAW, ["Ngã 5 đường, 2 đèn tín hiệu"]],
  ["ngày 30/2", { ...OK_LAW, checked_date: "2026-02-30" }, []],
  ["tháng 13", { ...OK_LAW, checked_date: "2026-13-01" }, []],
  ["năm 2 chữ số", { ...OK_LAW, checked_date: "26-01-01" }, []],
  ["năm 1999", { ...OK_LAW, checked_date: "1999-01-01" }, []],
  ["người đối chiếu toàn khoảng trắng", { ...OK_LAW, reviewer: "   " }, []],
];

beforeAll(async () => {
  db = await TestDb.create();
}, 120_000);

describe("quy tắc căn cứ: TypeScript khớp database", () => {
  for (const [name, basis, texts] of CASES) {
    it(name, async () => {
      const ts = contestBasisProblems(basis, texts).sort();
      const [row] = await db.su<{ p: string[] }>("select public.contest_basis_problems($1::jsonb, $2::text[]) as p", [
        basis === null ? null : JSON.stringify(basis),
        texts,
      ]);
      expect([...row.p].sort()).toEqual(ts);
    });
  }

  it("các ca mẫu ra đúng lỗi mong đợi", () => {
    expect(contestBasisProblems(OK_LAW, ["Đề"])).toEqual([]);
    expect(contestBasisProblems(null, [])).toEqual(["basis_missing"]);
    expect(contestBasisProblems({ type: "law" }, [])).toEqual([
      "law_document_missing",
      "law_article_missing",
      "law_excerpt_missing",
      "checked_date_missing",
      "reviewer_missing",
    ]);
    expect(contestBasisProblems(OK_LAW, ["Ngã 5 đường"])).toEqual([]);
    expect(contestBasisProblems(OK_LAW, ["Phạt 200.000 đồng"])).toEqual(["fine_amount"]);
    expect(contestBasisProblems({ type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" }, ["Luật"])).toEqual(["safety_words"]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Kho nội dung: chỉ mục đủ điều kiện mới được duyệt (trigger chạy cho MỌI đường ghi)
// ---------------------------------------------------------------------------------------------------------------
async function sqlError(sql: string, params: unknown[] = []): Promise<string> {
  try {
    await db.su(sql, params);
    return "";
  } catch (e) {
    return (e as Error).message;
  }
}

const LAW_SIGN = (code: string, doc = "QCVN 41:2024/BGTVT") => ({
  type: "law",
  document: doc,
  sign_code: code,
  excerpt: "Trích đoạn thử",
  checked_date: "2026-10-11",
  reviewer: "Cô thử",
});

interface MediaRow {
  kind: string;
  storage: string;
  mime: string;
  bytes: number;
  source: string;
  status: string;
  privacy_checked?: boolean;
  permission?: Record<string, string>;
  duration_ms?: number;
}

async function media(path: string, extra: Partial<MediaRow> = {}): Promise<string> {
  const m: MediaRow = { kind: "image", storage: "bundle", mime: "image/svg+xml", bytes: 2000, source: "drawn", status: "approved", ...extra };
  const [row] = await db.su<{ id: string }>(
    `insert into public.contest_media (kind, storage, path, mime, bytes, source, status, privacy_checked, permission, duration_ms)
     values ($1, $2, $3, $4, $5, $6, $7, coalesce($8::boolean, false), $9::jsonb, $10) returning id`,
    [m.kind, m.storage, path, m.mime, m.bytes, m.source, m.status, m.privacy_checked ?? null, m.permission ? JSON.stringify(m.permission) : null, m.duration_ms ?? null],
  );
  return row.id;
}

describe("kho nội dung: duyệt", () => {
  it("media: tự quay chưa làm mờ, chính thức chưa có văn bản cho phép, video quá 4 MB → không duyệt được", async () => {
    expect(await sqlError("select 1 from (select 1) x where false")).toBe("");
    const self = await sqlError(
      `insert into public.contest_media (kind, storage, path, mime, bytes, duration_ms, source, status)
       values ('video', 'r2', 'media/tu-quay.mp4', 'video/mp4', 1000, 5000, 'self_recorded', 'approved')`,
    );
    expect(self).toMatch(/contest_not_approvable: .*privacy_unchecked/);
    const official = await sqlError(
      `insert into public.contest_media (kind, storage, path, mime, bytes, duration_ms, source, status)
       values ('video', 'r2', 'media/chinh-thuc.mp4', 'video/mp4', 1000, 5000, 'official', 'approved')`,
    );
    expect(official).toMatch(/permission_missing/);
    const big = await sqlError(
      `insert into public.contest_media (kind, storage, path, mime, bytes, duration_ms, source, status)
       values ('video', 'r2', 'media/to.mp4', 'video/mp4', 5000000, 5000, 'engine', 'approved')`,
    );
    expect(big).toMatch(/video_too_large/);
    // Đủ điều kiện thì duyệt được
    await media("media/tu-quay-da-lam-mo.mp4", { kind: "video", storage: "r2", mime: "video/mp4", source: "self_recorded", privacy_checked: true, duration_ms: 6000 });
    await media("media/chinh-thuc-co-phep.mp4", {
      kind: "video",
      storage: "r2",
      mime: "video/mp4",
      source: "official",
      duration_ms: 6000,
      permission: { document: "Công văn thử số 1", issuer: "Cơ quan thử", date: "2026-10-01" },
    });
    // Đường dẫn lạ / đi ngược thư mục bị chặn
    expect(await sqlError("insert into public.contest_media (kind, storage, path, mime, source) values ('image', 'bundle', 'contest/../x.svg', 'image/svg+xml', 'drawn')")).toMatch(/check constraint/);
    expect(await sqlError("insert into public.contest_media (kind, storage, path, mime, source) values ('image', 'r2', 'contest/x.svg', 'image/svg+xml', 'drawn')")).toMatch(/check constraint/);
    expect(await sqlError("insert into public.contest_media (kind, storage, path, mime, source) values ('video', 'r2', 'media/x.svg', 'image/svg+xml', 'engine')")).toMatch(/contest_media_kind_mime/);
  });

  it("biển báo: chỉ QCVN 41:2024, đúng mã biển, có trích đoạn và hình đã duyệt", async () => {
    const img = await media("contest/signs/thu-1.svg");
    const insertSign = (code: string, basis: unknown, status = "approved", image: string | null = img) =>
      sqlError(
        `insert into public.contest_signs (code, group_name, name, meaning, image_media_id, basis, status)
         values ($1, 'Nhóm thử', 'Biển thử', 'Ý nghĩa thử', $2, $3::jsonb, $4)`,
        [code, image, JSON.stringify(basis), status],
      );
    expect(await insertSign("P.901", LAW_SIGN("P.901", "QCVN 41:2019/BGTVT"))).toMatch(/sign_basis_document/);
    expect(await insertSign("P.902", LAW_SIGN("P.903"))).toMatch(/sign_basis_mismatch/);
    expect(await insertSign("P.904", { ...LAW_SIGN("P.904"), excerpt: undefined })).toMatch(/law_excerpt_missing/);
    expect(await insertSign("P.905", LAW_SIGN("P.905"), "approved", null)).toMatch(/image_missing/);
    expect(await insertSign("P.906", { ...LAW_SIGN("P.906"), type: "safety_skill" })).toMatch(/sign_basis_type/);
    // Nháp thiếu căn cứ vẫn lưu được (chưa duyệt)
    expect(await insertSign("P.907", {}, "draft")).toBe("");
    expect(await insertSign("P.908", LAW_SIGN("P.908"))).toBe("");
    const [s] = await db.su<{ status: string; approved_at: Date | null; version: number }>(
      "select status, approved_at, version from public.contest_signs where code = 'P.908'",
    );
    expect(s.status).toBe("approved");
    expect(s.approved_at).not.toBeNull();
    expect(s.version).toBe(1);
  });

  it("câu hỏi: thiếu căn cứ / media / giải thích → không duyệt; đủ → duyệt", async () => {
    const pic = await media("contest/p2/tinh-huong-1.webp", { mime: "image/webp" });
    const draftPic = await media("contest/p2/chua-duyet.webp", { mime: "image/webp", status: "draft" });
    const q = (basis: unknown, mediaId: string | null, explanation: string | null, status = "approved", kind = "situation", part = 2) =>
      sqlError(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, media_id, basis, status)
         values ($1, $2, 'Xe nào được đi trước?', '[{"id":"a","text":"Xe con"},{"id":"b","text":"Xe tải"}]',
                 '{"choice":"a"}', $3, $4, $5::jsonb, $6)`,
        [part, kind, explanation, mediaId, JSON.stringify(basis), status],
      );
    expect(await q({}, pic, "Giải thích thử")).toMatch(/basis_missing/);
    expect(await q(OK_LAW, null, "Giải thích thử")).toMatch(/media_missing/);
    expect(await q(OK_LAW, draftPic, "Giải thích thử")).toMatch(/media_not_approved/);
    expect(await q(OK_LAW, pic, null)).toMatch(/explanation_missing/);
    expect(await q({ ...OK_LAW, excerpt: "TODO: CẦN CĂN CỨ" }, pic, "Giải thích thử")).toMatch(/todo/);
    // Dạng câu phải khớp phần thi
    expect(await q(OK_LAW, pic, "Giải thích thử", "draft", "situation", 4)).toMatch(/contest_questions_part_kind/);
    expect(await q(OK_LAW, pic, "Giải thích thử")).toBe("");
  });

  it("P4 cần hình (không nhận video); P3 phải có căn cứ luật và đáp án theo mức", async () => {
    const vid = await media("media/p4-video.mp4", { kind: "video", storage: "r2", mime: "video/mp4", source: "engine", duration_ms: 5000 });
    const p4 = await sqlError(
      `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, media_id, basis, status)
       values (4, 'safety_image', 'Bạn nào đi đúng?', '[{"id":"a","text":"Bạn A"},{"id":"b","text":"Bạn B"}]',
               '{"choice":"b"}', 'Giải thích thử', $1, $2::jsonb, 'approved')`,
      [vid, JSON.stringify({ type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" })],
    );
    expect(p4).toMatch(/media_kind/);

    const order = (answer: unknown, basis: unknown) =>
      sqlError(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status)
         values (3, 'priority_order', 'Xếp theo thứ tự được đi trước', $1::jsonb, $2::jsonb, 'Giải thích thử', $3::jsonb, 'approved')`,
        [
          JSON.stringify([
            { id: "x1", text: "Xe thử 1" },
            { id: "x2", text: "Xe thử 2" },
            { id: "x3", text: "Xe thử 3" },
          ]),
          JSON.stringify(answer),
          JSON.stringify(basis),
        ],
      );
    expect(await order({ levels: { x1: 1, x2: 1, x3: 1 } }, OK_LAW)).toMatch(/answer_levels_flat/);
    expect(await order({ levels: { x1: 1, x2: 2 } }, OK_LAW)).toMatch(/answer_levels/);
    expect(await order({ levels: { x1: 1, x2: 2, x3: 7 } }, OK_LAW)).toMatch(/answer_levels/);
    expect(await order({ levels: { x1: 1, x2: 2, x3: 2 } }, { type: "safety_skill", checked_date: "2026-10-11", reviewer: "A" })).toMatch(/law_required/);
    // Hai xe cùng mức (như Điều 27 khoản 2 điểm b) là hợp lệ
    expect(await order({ levels: { x1: 1, x2: 2, x3: 2 } }, OK_LAW)).toBe("");
  });

  it("cấu trúc lựa chọn / đáp án từng dạng câu", async () => {
    const shape = async (kind: string, options: unknown, answer: unknown) =>
      (
        await db.su<{ p: string[] }>("select public.contest_question_shape_problems($1, $2::jsonb, $3::jsonb) as p", [
          kind,
          JSON.stringify(options),
          JSON.stringify(answer),
        ])
      )[0].p;
    const abcd = ["a", "b", "c", "d"].map((id) => ({ id, text: `Lựa chọn ${id}` }));
    expect(await shape("sign_full", abcd, { choice: "c" })).toEqual([]);
    expect(await shape("sign_full", abcd, { choice: "e" })).toEqual(["answer_choice"]);
    expect(await shape("sign_full", abcd, {})).toEqual(["answer_choice"]);
    expect(await shape("sign_full", [...abcd, { id: "e", text: "Thừa" }], { choice: "a" })).toEqual(["option_count", "option_id_choice"]);
    expect(await shape("sign_full", [{ id: "a", text: "<b>x</b>" }, { id: "b", text: "y" }], { choice: "a" })).toEqual(["option_invalid"]);
    expect(await shape("sign_full", [{ id: "a", text: "x" }, { id: "a", text: "y" }], { choice: "a" })).toEqual(["option_id_duplicate"]);
    const match = [
      { id: "v1", text: "Xe thử 1", side: "left" },
      { id: "v2", text: "Xe thử 2", side: "left" },
      { id: "d1", text: "Nhiệm vụ 1", side: "right" },
      { id: "d2", text: "Nhiệm vụ 2", side: "right" },
      { id: "d3", text: "Nhiệm vụ nhiễu", side: "right" },
    ];
    expect(await shape("priority_match", match, { pairs: { v1: "d2", v2: "d1" } })).toEqual([]);
    expect(await shape("priority_match", match, { pairs: { v1: "d2", v2: "d2" } })).toEqual(["answer_pairs"]);
    expect(await shape("priority_match", match, { pairs: { v1: "d2" } })).toEqual(["answer_pairs"]);
    expect(await shape("priority_match", match, { pairs: { v1: "d2", v2: "v1" } })).toEqual(["answer_pairs"]);
    expect(await shape("priority_match", [{ id: "v1", text: "x" }, { id: "d1", text: "y", side: "right" }], { pairs: {} })).toEqual(["option_side"]);
  });

  it("sửa nội dung câu đã duyệt → về chờ duyệt, tăng phiên bản, ghi lịch sử", async () => {
    const pic = await media("contest/p2/lich-su.webp", { mime: "image/webp" });
    const [row] = await db.su<{ id: string }>(
      `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, media_id, basis, status)
       values (2, 'situation', 'Đề ban đầu', '[{"id":"a","text":"A"},{"id":"b","text":"B"}]', '{"choice":"a"}',
               'Giải thích thử', $1, $2::jsonb, 'approved') returning id`,
      [pic, JSON.stringify(OK_LAW)],
    );
    // Chỉ đổi trạng thái (không đổi nội dung) → không tăng phiên bản
    await db.su("update public.contest_questions set status = 'retired' where id = $1", [row.id]);
    await db.su("update public.contest_questions set status = 'approved' where id = $1", [row.id]);
    let [q] = await db.su<{ status: string; version: number }>("select status, version from public.contest_questions where id = $1", [row.id]);
    expect(q).toEqual({ status: "approved", version: 1 });
    await db.su("update public.contest_questions set prompt = 'Đề đã sửa' where id = $1", [row.id]);
    [q] = await db.su<{ status: string; version: number }>("select status, version from public.contest_questions where id = $1", [row.id]);
    expect(q).toEqual({ status: "pending", version: 2 });
    const hist = await db.su<{ action: string; version: number; changes: Record<string, [unknown, unknown]> }>(
      "select action, version, changes from public.contest_revisions where entity = 'question' and entity_id = $1 order by id",
      [row.id],
    );
    expect(hist.map((h) => h.action)).toEqual(["insert", "update", "update", "update"]);
    expect(hist[3].changes.prompt).toEqual(["Đề ban đầu", "Đề đã sửa"]);
    expect(hist[3].changes.status).toEqual(["approved", "pending"]);
    // Không ai sửa được lịch sử qua API
    const r = await db.as({ id: "00000000-0000-0000-0000-000000000001" }, "delete from public.contest_revisions");
    expect(r.error).toMatch(/permission denied/);
  });

  it("nhãn: phải có trong danh sách; không đổi mã, không xoá nhãn đang dùng", async () => {
    const img = await media("contest/signs/nhan.svg");
    expect(
      await sqlError(
        `insert into public.contest_signs (code, group_name, name, meaning, image_media_id, tags) values ('P.950', 'Nhóm', 'Tên', 'Nghĩa', $1, '{nhan-la}')`,
        [img],
      ),
    ).toMatch(/contest_unknown_tag/);
    expect(
      await sqlError(
        `insert into public.contest_signs (code, group_name, name, meaning, image_media_id, tags) values ('P.951', 'Nhóm', 'Tên', 'Nghĩa', $1, '{duong-sat}')`,
        [img],
      ),
    ).toBe("");
    expect(await sqlError("delete from public.contest_tags where slug = 'duong-sat'")).toMatch(/contest_tag_in_use/);
    expect(await sqlError("update public.contest_tags set slug = 'duong-sat-2' where slug = 'duong-sat'")).toMatch(/contest_tag_slug_locked/);
    expect(await sqlError("update public.contest_tags set label = 'Gần đường sắt (đổi tên)' where slug = 'duong-sat'")).toBe("");
    expect((await db.su("select count(*)::int as n from public.contest_tags where is_area"))[0]).toEqual({ n: 6 });
  });

  it("bộ đề: chỉ câu đã duyệt, đúng phần, không trùng câu; câu phụ chỉ nhận câu chọn 1 đáp án", async () => {
    const teacher = await db.user("set-owner@x.vn", "teacher", "Cô Bộ Đề");
    const pic = await media("contest/p2/bo-de.webp", { mime: "image/webp" });
    const newQ = async (status: string, part = 2, kind = "situation") =>
      (
        await db.su<{ id: string }>(
          `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, media_id, basis, status)
           values ($1, $2, 'Đề bộ đề', '[{"id":"a","text":"A"},{"id":"b","text":"B"}]', '{"choice":"a"}', 'Giải thích thử',
                   $3, $4::jsonb, $5) returning id`,
          [part, kind, kind === "situation" ? pic : null, JSON.stringify(OK_LAW), status],
        )
      )[0].id;
    const approved = await newQ("approved");
    const pending = await newQ("pending");
    const [set] = await db.su<{ id: string }>("insert into public.contest_sets (owner_id, title) values ($1, 'Bộ đề thử') returning id", [teacher]);
    const add = (q: string, part: number, pos: number) =>
      sqlError("insert into public.contest_set_items (set_id, part, position, question_id) values ($1, $2, $3, $4)", [set.id, part, pos, q]);
    expect(await add(pending, 2, 1)).toMatch(/contest_question_not_approved/);
    expect(await add(approved, 1, 1)).toMatch(/contest_part_mismatch/);
    expect(await add(approved, 2, 1)).toBe("");
    expect(await add(approved, 0, 1)).toMatch(/contest_set_items_question_key/);
    const order = (
      await db.su<{ id: string }>(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status)
         values (3, 'priority_order', 'Xếp', '[{"id":"x1","text":"1"},{"id":"x2","text":"2"},{"id":"x3","text":"3"}]',
                 '{"levels":{"x1":1,"x2":2,"x3":3}}', 'Giải thích', $1::jsonb, 'approved') returning id`,
        [JSON.stringify(OK_LAW)],
      )
    )[0].id;
    expect(await add(order, 0, 1)).toMatch(/contest_tiebreak_kind/);
    expect(await add(order, 3, 1)).toBe("");
    // Câu đang nằm trong bộ đề không xoá được (chỉ "ngừng dùng")
    expect(await sqlError("delete from public.contest_questions where id = $1", [approved])).toMatch(/foreign key/);
  });
});
