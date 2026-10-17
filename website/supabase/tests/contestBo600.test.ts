// Bộ 600 câu hỏi sát hạch (Cục CSGT) vào kho đề – migration 016.
// Câu biển đầy đủ của bộ 600 dùng hình của câu (không cần biển QCVN), câu Phần 4 của bộ 600 có thể chỉ có chữ,
// hình nguồn 'bo600' không cần văn bản cho phép; nội dung tự soạn giữ quy tắc cũ. Dữ liệu THỬ.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const aal2 = (k: string): Who => ({ id: U[k], aal: "aal2" });
async function ok<T = Json>(who: Who, sql: string, params: unknown[] = []): Promise<T[]> {
  const r = await db.as<T>(who, sql, params);
  if (r.error) throw new Error(r.error);
  return r.rows ?? [];
}
const one = async (who: Who, sql: string, params: unknown[] = []): Promise<Json> => Object.values((await ok(who, sql, params))[0])[0];

const BASIS_600 = (no: number) => ({
  type: "official_advice",
  document: "Bộ 600 câu hỏi sát hạch (Cục CSGT, 2025)",
  issuer: "Cục Cảnh sát giao thông – Bộ Công an",
  question_no_600: no,
  checked_date: "2026-10-15",
  reviewer: "Quản trị – nhập nguyên văn",
});
const CHOICE = { options: [{ id: "a", text: "Biển 1." }, { id: "b", text: "Biển 2." }], answer: { choice: "a" } };

async function media(path: string, source: string): Promise<string> {
  const r = await db.as<{ id: string }>(
    "service",
    "insert into public.contest_media (kind, storage, path, mime, bytes, source, created_by) values ('image', 'r2', $1, 'image/jpeg', 1000, $2, $3) returning id",
    [path, source, U.sa],
  );
  if (r.error) throw new Error(r.error);
  return r.rows![0].id;
}
const save = async (q: Json) => (await ok<Json>(aal2("sa"), "select * from public.admin_contest_save_question($1::jsonb)", [JSON.stringify(q)]))[0];
const problems = async (id: string) => (await ok<Json>(aal2("sa"), "select * from public.admin_contest_questions($1)", [id]))[0].problems;
const approve = (entity: string, id: string) => ok<Json>(aal2("sa"), "select * from public.admin_contest_set_status($1, array[$2]::uuid[], 'approved')", [entity, id]);

beforeAll(async () => {
  db = await TestDb.create();
  U.sa = await db.user("sa@x.vn", "super_admin", "Siêu quản trị");
  U.teacher = await db.user("t@x.vn", "teacher", "Cô giáo");
}, 120_000);

describe("bộ 600 câu", () => {
  it("hình nguồn bo600 duyệt được không cần văn bản cho phép (khác video mô phỏng 'official')", async () => {
    const img = await media("media/2026/c301.jpeg", "bo600");
    expect((await approve("media", img))[0]).toMatchObject({ ok: true, problems: [] });
    const off = await media("media/2026/mo-phong.jpeg", "official");
    expect((await approve("media", off))[0].problems).toContain("permission_missing");
  });

  it("câu biển đầy đủ của bộ 600: hình của câu thay cho biển QCVN; câu tự soạn vẫn bắt buộc biển", async () => {
    const img = await media("media/2026/c302.jpeg", "bo600");
    await approve("media", img);
    const q = await save({ ref: "B600-302", part: 1, kind: "sign_full", prompt: "Biển nào cấm xe ô tô tải?", ...CHOICE,
      explanation: "Đáp án đúng: Biển 1.", media_id: img, basis: BASIS_600(302), status: "pending" });
    expect(await problems(q.id)).toEqual([]);
    expect((await approve("question", q.id))[0]).toMatchObject({ ok: true });
    // Nội dung vào trận: hình của câu
    const p = await one(aal2("sa"), "select public.admin_contest_preview($1)", [q.id]);
    expect(p.content.media).toMatchObject({ id: img, kind: "image" });
    // Không có số câu bộ 600 → vẫn cần biển QCVN
    const own = await save({ part: 1, kind: "sign_full", prompt: "Biển tự soạn là biển gì?", ...CHOICE, explanation: "Giải thích.",
      media_id: img, basis: { ...BASIS_600(1), question_no_600: undefined, url: "https://example.gov.vn/x" }, status: "pending" });
    expect(await problems(own.id)).toContain("sign_missing");
  });

  it("câu Phần 4 của bộ 600 chỉ có chữ được duyệt; câu tự soạn Phần 4 vẫn cần hình", async () => {
    const q = await save({ ref: "B600-093", part: 4, kind: "safety_image", prompt: "Tại nơi đường giao nhau không có vòng xuyến, nhường đường thế nào?",
      ...CHOICE, explanation: "Đáp án đúng.", basis: BASIS_600(93), status: "pending" });
    expect(await problems(q.id)).toEqual([]);
    const own = await save({ part: 4, kind: "safety_image", prompt: "Câu tự soạn không hình", ...CHOICE, explanation: "Giải thích.",
      basis: { type: "safety_skill", document: "Kỹ năng", checked_date: "2026-10-15", reviewer: "Cô" }, status: "pending" });
    expect(await problems(own.id)).toContain("media_missing");
    // Phần 2 (tình huống) luôn cần hình / video, kể cả câu bộ 600
    const sit = await save({ part: 2, kind: "situation", prompt: "Xe nào đi trước?", ...CHOICE, explanation: "Đáp án.", basis: BASIS_600(486), status: "pending" });
    expect(await problems(sit.id)).toContain("media_missing");
  });

  it("giáo viên không thấy số câu bộ 600 (tra ra đáp án)", async () => {
    const list: Json[] = await one({ id: U.teacher }, "select public.contest_teacher_bank()");
    const q = list.find((x) => x.prompt === "Biển nào cấm xe ô tô tải?");
    expect(q.basis_label).toBe("Bộ 600 câu hỏi sát hạch (Cục CSGT, 2025)");
    // Bỏ mã UUID + dấu thời gian trước khi dò (chúng ngẫu nhiên, có lúc chứa "302" → test chập chờn)
    const text = JSON.stringify(list).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "").replace(/\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-][\d:]+)?/g, "");
    expect(text).not.toMatch(/302|question_no_600/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// GĐ6 – biển 4 mảnh từ câu một biển của bộ 600 (migration 019)
describe("biển 4 mảnh từ bộ 600 câu", () => {
  it("câu một biển là nguồn; tạo câu 4 mảnh (duyệt luôn khi có quyền duyệt); nội dung vào trận có 4 mảnh + mảnh đặc trưng", async () => {
    const img = await media("media/2026/c334.jpeg", "bo600");
    await approve("media", img);
    const src = await save({ ref: "B600-334", part: 1, kind: "sign_full", prompt: "Biển báo này có ý nghĩa như thế nào?",
      options: [{ id: "a", text: "Đường cấm súc vật vận tải hàng hóa." }, { id: "b", text: "Đường cấm súc vật vận tải hành khách." }],
      answer: { choice: "a" }, explanation: "Đáp án đúng.", media_id: img, basis: BASIS_600(334), status: "pending" });
    await approve("question", src.id);
    const cands: Json[] = await one(aal2("sa"), "select public.admin_contest_puzzle_candidates()");
    expect(cands.map((c) => c.ref)).toContain("B600-334");
    expect(cands.map((c) => c.ref)).not.toContain("B600-302"); // "Biển nào…" (nhiều biển) không làm 4 mảnh
    const tiles = [];
    for (let i = 1; i <= 4; i++) tiles.push(await media(`media/2026/c334-m${i}.png`, "bo600"));
    const r = await one(aal2("sa"), "select public.admin_contest_make_puzzle($1, $2::uuid[], 3::smallint, 8::smallint)", [src.id, tiles]);
    expect(r).toMatchObject({ ref: "B600-334-4M", status: "approved", problems: [] });
    const p = await one(aal2("sa"), "select public.admin_contest_preview($1)", [r.id]);
    expect(p).toMatchObject({ kind: "sign_puzzle", piece_sec: 8, answer: { choice: "a" } });
    expect(p.content.tiles.map((t: Json) => t.id)).toEqual(tiles);
    expect(p.content).toMatchObject({ key_tile: 3, full_image: { id: img } });
    // Làm lại (thay mảnh) – cùng mã câu, không nhân bản
    const again = await one(aal2("sa"), "select public.admin_contest_make_puzzle($1, $2::uuid[], null, 10::smallint)", [src.id, [...tiles].reverse()]);
    expect(again.id).toBe(r.id);
    expect((await one(aal2("sa"), "select public.admin_contest_puzzle_candidates()")).find((c: Json) => c.ref === "B600-334").puzzle).toMatchObject({ id: r.id });
  });

  it("chặn: nguồn không phải câu biển bộ 600, mảnh trùng / thiếu, người không có quyền kho đề", async () => {
    const [own] = await db.su<Json>("select id from public.contest_questions where prompt = 'Biển tự soạn là biển gì?'");
    const img = await media("media/2026/m-x.png", "bo600");
    const err = async (who: Who, id: string, tiles: string[]) =>
      (await db.as(who, "select public.admin_contest_make_puzzle($1, $2::uuid[])", [id, tiles])).error;
    const [src] = await db.su<Json>("select id from public.contest_questions where ref = 'B600-334'");
    expect(await err(aal2("sa"), own.id, [img, img, img, img])).toMatch(/contest_puzzle_source/);
    expect(await err(aal2("sa"), src.id, [img, img, img, img])).toMatch(/contest_puzzle_tiles/);
    expect(await err(aal2("sa"), src.id, [img])).toMatch(/contest_puzzle_tiles/);
    expect(await err({ id: U.teacher, aal: "aal2" }, src.id, [img, img, img, img])).toMatch(/not admin/);
  });
});
