// THUẬT TOÁN E – migration 041 (kho câu "xe nào đi trước" sinh sẵn + xếp hạng chấm ở Edge Function):
// 1) nhập lô (contest_bank), duyệt lô chỉ khi xem đủ câu ngẫu nhiên đều đạt (contest_review); học sinh / khách bị chặn;
// 2) lượt xếp hạng chỉ service_role; câu lần lượt; đáp án + mã băm dựng lại phải trùng kho; điểm vào bảng xếp hạng;
// 3) RLS: không ai đọc thẳng kho câu, hạt giống, đáp án.
// Câu thử sinh bằng chính bộ sinh câu E (question.ts).
import { beforeAll, describe, expect, it } from "vitest";
import { generateYieldQuestion, yieldBankItem, YIELD_QUESTION_VERSION } from "../functions/_shared/algo/yield/question";
import { RULESET_VERSION } from "../functions/_shared/algo/yield/rules";
import { TestDb } from "./harness";

let db: TestDb;
let bank: string;
let reviewer: string;
let student: string;
const DEVICE = "22222222-2222-4222-8222-222222222222";
const items = Array.from({ length: 12 }, (_, i) => yieldBankItem(generateYieldQuestion(1000 + i)!));
const A = (id: string) => ({ id, aal: "aal2" as const });

beforeAll(async () => {
  db = await TestDb.create();
  bank = await db.user("kho-e@vidu.vn", "admin", "Kho đề E");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{contest_bank}')", [bank]);
  reviewer = await db.user("duyet-e@vidu.vn", "admin", "Duyệt E");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{contest_review}')", [reviewer]);
  student = await db.user("hs-xh@vidu.vn", "student", "Học sinh XH");
  // đủ điều kiện lưu điểm (như rankBoard.test): người lớn, có tỉnh, có ảnh
  const [prov] = await db.su<{ id: number }>("select min(id) as id from public.provinces");
  await db.su("update public.profiles set birth_year = 1990, province_id = $2, avatar_id = 'o-to' where id = $1", [student, prov.id]);
}, 120_000);

let batch = "";

describe("041 – kho câu sinh sẵn", () => {
  it("nhập lô (kho đề) → trùng hạt giống bỏ qua; học sinh / người duyệt không nhập được", async () => {
    const body = JSON.stringify({ ruleset: RULESET_VERSION, engine: YIELD_QUESTION_VERSION, items });
    expect((await db.as(A(student), "select public.admin_yield_batch_import($1::jsonb)", [body])).error).toBeTruthy();
    expect((await db.as(A(reviewer), "select public.admin_yield_batch_import($1::jsonb)", [body])).error).toBeTruthy();
    const r = await db.as<{ r: { batch_id: string; inserted: number } }>(A(bank), "select public.admin_yield_batch_import($1::jsonb) as r", [body]);
    expect(r.error).toBeUndefined();
    expect(r.rows![0].r.inserted).toBe(12);
    batch = r.rows![0].r.batch_id;
    const again = await db.as<{ r: { inserted: number; skipped: number } }>(A(bank), "select public.admin_yield_batch_import($1::jsonb) as r", [body]);
    expect(again.rows![0].r).toMatchObject({ inserted: 0, skipped: 12 });
  });

  it("câu sai dữ liệu → từ chối cả lô", async () => {
    const bad = JSON.stringify({ ruleset: RULESET_VERSION, engine: 1, items: [{ ...items[0], seed: 77, digest: "xyz" }] });
    expect((await db.as(A(bank), "select public.admin_yield_batch_import($1::jsonb)", [bad])).error).toMatch(/yield_invalid_item/);
  });

  it("duyệt lô: chưa xem đủ 10 câu / có câu chưa đạt → từ chối; xem đủ → duyệt; kho đề không duyệt được", async () => {
    const sample = await db.as<{ r: { id: string }[] }>(A(reviewer), "select public.admin_yield_batch_sample($1, 10) as r", [batch]);
    const ids = sample.rows![0].r.map((x) => x.id);
    expect(ids).toHaveLength(10);
    const rev = (n: number, ok = true) => JSON.stringify(ids.slice(0, n).map((id) => ({ id, ok })));
    expect((await db.as(A(reviewer), "select public.admin_yield_batch_review($1, 'approved', $2::jsonb)", [batch, rev(5)])).error).toMatch(
      /yield_review_incomplete/,
    );
    expect((await db.as(A(reviewer), "select public.admin_yield_batch_review($1, 'approved', $2::jsonb)", [batch, rev(10, false)])).error).toMatch(
      /yield_review_incomplete/,
    );
    expect((await db.as(A(bank), "select public.admin_yield_batch_review($1, 'approved', $2::jsonb)", [batch, rev(10)])).error).toBeTruthy();
    expect((await db.as(A(reviewer), "select public.admin_yield_batch_review($1, 'approved', $2::jsonb)", [batch, rev(10)])).error).toBeUndefined();
  });

  it("RLS: học sinh, khách, quản trị không đọc thẳng kho câu", async () => {
    for (const who of [{ id: student }, "anon" as const, A(bank)]) {
      const r = await db.as(who, "select count(*) from public.yield_items");
      expect(r.error).toMatch(/permission denied/);
    }
  });
});

describe("041 – lượt xếp hạng", () => {
  it("chỉ service_role mở lượt; câu lần lượt; đáp án + mã băm dựng lại phải trùng kho; đúng thì có điểm", async () => {
    const start = `select public.yield_session_start($1, $2, null, 5, $3, $4) as r`;
    expect((await db.as({ id: student }, start, [student, DEVICE, RULESET_VERSION, YIELD_QUESTION_VERSION])).error).toBeTruthy();
    const s = await db.as<{ r: { session_id: string; ticket: string; total: number } }>("service", start, [
      student,
      DEVICE,
      RULESET_VERSION,
      YIELD_QUESTION_VERSION,
    ]);
    expect(s.error).toBeUndefined();
    const { session_id, ticket, total } = s.rows![0].r;
    expect(total).toBe(5);
    // câu 2 trước câu 1 → từ chối
    await db.as("service", "select public.yield_session_item($1, $2, 0)", [session_id, ticket]);
    expect((await db.as("service", "select public.yield_session_item($1, $2, 1)", [session_id, ticket])).error).toMatch(/yield_out_of_order/);
    const it0 = await db.as<{ r: { seed: number; answer: number; digest: string } }>("service", "select public.yield_session_item($1, $2, 0) as r", [
      session_id,
      ticket,
    ]);
    const { seed, answer, digest } = it0.rows![0].r;
    // dựng lại từ hạt giống đúng như Edge Function
    const q = generateYieldQuestion(Number(seed))!;
    expect(yieldBankItem(q).digest).toBe(digest);
    expect(q.answer).toBe(answer);
    const ans = (choice: number, a = answer, d = digest) =>
      db.as<{ r: { is_correct: boolean; points: number } }>("service", "select public.yield_session_answer($1, $2, 0, $3, $4, $5) as r", [
        session_id,
        ticket,
        choice,
        a,
        d,
      ]);
    expect((await ans(answer, answer, "0".repeat(32))).error).toMatch(/yield_integrity/);
    expect((await ans(answer, (answer + 1) % 2)).error).toMatch(/yield_integrity/);
    const ok = await ans(answer);
    expect(ok.rows![0].r.is_correct).toBe(true);
    expect(ok.rows![0].r.points).toBeGreaterThanOrEqual(500);
    expect((await ans(answer)).error).toMatch(/yield_already_answered/);
    const ev = await db.su<{ source: string; points: number }>("select source, points from public.quick_score_events where user_id = $1", [student]);
    expect(ev.some((e) => e.source === "yield" && e.points >= 500)).toBe(true);
    // vé sai → không cho
    expect((await db.as("service", "select public.yield_session_item($1, $2, 1)", [session_id, "0".repeat(64)])).error).toMatch(/not allowed/);
  });

  it("chọn sai mang mã hiểu sai → thẻ ôn tập Leitner hộp 1", async () => {
    const s = await db.as<{ r: { session_id: string; ticket: string } }>("service", "select public.yield_session_start($1, $2, null, 5, $3, $4) as r", [
      student,
      "33333333-3333-4333-8333-333333333333",
      RULESET_VERSION,
      YIELD_QUESTION_VERSION,
    ]);
    const { session_id, ticket } = s.rows![0].r;
    for (let k = 0; k < 5; k++) {
      const it = await db.as<{ r: { seed: number; answer: number; digest: string } }>("service", "select public.yield_session_item($1, $2, $3) as r", [
        session_id,
        ticket,
        k,
      ]);
      const { seed, answer, digest } = it.rows![0].r;
      const q = generateYieldQuestion(Number(seed))!;
      const wrong = q.options.findIndex((o) => o.misconception && o.misconception !== "nhieu-thuong");
      const choice = wrong >= 0 ? wrong : (answer + 1) % q.options.length;
      await db.as("service", "select public.yield_session_answer($1, $2, $3, $4, $5, $6)", [session_id, ticket, k, choice, answer, digest]);
    }
    const cards = await db.su<{ code: string; box: number }>("select code, box from public.scen_reviews where user_id = $1", [student]);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.every((c) => /^HS_[A-Z_]+$/.test(c.code) && c.box === 1)).toBe(true);
  });
});
