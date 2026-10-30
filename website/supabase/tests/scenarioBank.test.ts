// THUẬT TOÁN A – migration 038 (mẫu tình huống có duyệt, kho câu sinh sẵn, xếp hạng chấm ở Edge Function):
// 1) Mẫu chỉ duyệt được khi kiểm định khớp nội dung + đạt ngưỡng và MỌI mã căn cứ đã đối chiếu (nghiệm thu GĐ1 nối tiếp).
// 2) Mẫu đã duyệt bị khoá nội dung; lô câu phải sinh từ đúng nội dung mẫu; lô chỉ bật khi đã xem đủ câu ngẫu nhiên.
// 3) Lượt xếp hạng: chỉ service_role; câu lần lượt; đáp án dựng lại phải trùng kho; giờ tính ở máy chủ; Elo khớp learning.ts.
// 4) RLS: học sinh / khách không đọc được kho câu, đáp án, hạt giống.
// Mẫu, hạt giống ở đây lấy từ mẫu thật trong mã nguồn; căn cứ là dữ liệu THỬ.
import { beforeAll, describe, expect, it } from "vitest";
import { eloUpdate } from "../functions/_shared/algo/learning";
import { sampleVariant, templateHash, ENGINE_VERSION, type ScenTemplate } from "../functions/_shared/algo/scenario";
import { TEMPLATES } from "../functions/_shared/algo/templates/index";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let student: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
const T: ScenTemplate = TEMPLATES[0];
const DEVICE = "11111111-1111-4111-8111-111111111111";

const meta = (t: ScenTemplate) => ({
  id: t.id,
  version: t.version,
  content_hash: templateHash(t),
  engine: ENGINE_VERSION,
  title: t.title,
  basis_type: t.basisType,
  provisions: t.provisions,
  texts: [t.question, t.lesson, ...t.options.flatMap((o) => [o.text, o.explain])],
  misconceptions: t.options.flatMap((o) => (o.misconception ? [o.misconception] : [])),
});
const report = (t: ScenTemplate, over: Record<string, unknown> = {}) => ({
  contentHash: templateHash(t),
  engine: ENGINE_VERSION,
  seeds: 1000,
  successRate: 1,
  pass: true,
  ...over,
});
function bankItems(t: ScenTemplate, seeds: number[]) {
  return seeds.map((seed) => {
    const r = sampleVariant(t, seed);
    if (!r.ok) throw new Error(r.detail);
    const v = r.variant;
    return {
      seed,
      hash: v.hash,
      answer: v.answer,
      options: v.options.map((o) => o.id),
      misconceptions: v.options.map((o) => t.options.find((x) => x.id === o.id)?.misconception ?? ""),
      difficulty: v.difficulty,
      terrain: String(v.layers["dia-hinh"]),
      explain: [],
    };
  });
}
const call = async <R>(who: Parameters<TestDb["as"]>[0], sql: string, params: unknown[] = []) => db.as<{ r: R }>(who, sql, params);

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.user("qt-mau@vidu.vn", "admin", "Quản trị mẫu");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{contest_bank,contest_review,legal}')", [admin]);
  student = await db.user("hs-mau@vidu.vn", "student", "Học sinh thử");
  // Căn cứ THỬ cho mã của mẫu: lúc đầu CHƯA đối chiếu
  await db.su("insert into public.legal_documents (code, title, status, effective_from) values ('VB-THU', 'Văn bản thử', 'in_force', '2025-01-01')");
  for (const c of T.provisions)
    await db.su("insert into public.legal_provisions (code, version, doc_code, excerpt, kind) values ($1, 1, 'VB-THU', 'Nguyên văn thử', 'law')", [c]);
}, 120_000);

describe("duyệt mẫu", () => {
  it("đăng ký → kiểm định → căn cứ chưa đối chiếu thì KHÔNG duyệt được → đối chiếu xong thì duyệt được", async () => {
    expect((await call(A2(), "select public.admin_scen_template_register($1::jsonb) as r", [JSON.stringify(meta(T))])).error).toBeUndefined();
    let r = await call(A2(), "select public.admin_scen_template_status($1, $2, 'approved') as r", [T.id, T.version]);
    expect(r.error).toMatch(/validation_missing/);
    // báo cáo của nội dung khác → từ chối
    r = await call(A2(), "select public.admin_scen_template_validation($1, $2, $3::jsonb) as r", [
      T.id,
      T.version,
      JSON.stringify(report(T, { contentHash: "0".repeat(32) })),
    ]);
    expect(r.error).toMatch(/scen_report_mismatch/);
    // kiểm định chưa đạt ngưỡng
    await call(A2(), "select public.admin_scen_template_validation($1, $2, $3::jsonb) as r", [
      T.id,
      T.version,
      JSON.stringify(report(T, { successRate: 0.95, pass: false })),
    ]);
    r = await call(A2(), "select public.admin_scen_template_status($1, $2, 'approved') as r", [T.id, T.version]);
    expect(r.error).toMatch(/validation_failed/);
    await call(A2(), "select public.admin_scen_template_validation($1, $2, $3::jsonb) as r", [T.id, T.version, JSON.stringify(report(T))]);
    r = await call(A2(), "select public.admin_scen_template_status($1, $2, 'approved') as r", [T.id, T.version]);
    expect(r.error).toMatch(/provision_unverified/);
    await db.su("update public.legal_provisions set review_status = 'verified', checked_on = '2026-10-30', checked_by = 'Cô Thử'");
    r = await call(A2(), "select public.admin_scen_template_status($1, $2, 'approved') as r", [T.id, T.version]);
    expect(r.error).toBeUndefined();
    const pub = await db.as<{ r: { id: string }[] }>("anon", "select public.scen_public_templates() as r");
    expect(pub.rows![0].r.map((x) => x.id)).toEqual([T.id]);
  });

  it("mẫu đã duyệt bị khoá nội dung (sửa phải tăng phiên bản)", async () => {
    const r = await call(A2(), "select public.admin_scen_template_register($1::jsonb) as r", [JSON.stringify({ ...meta(T), content_hash: "a".repeat(32) })]);
    expect(r.error).toMatch(/scen_template_locked/);
  });

  it("chỉ quản trị có quyền + 2 lớp", async () => {
    expect((await call({ id: admin, aal: "aal1" }, "select public.admin_scen_overview() as r")).error).toBeTruthy();
    expect((await call({ id: student, aal: "aal2" }, "select public.admin_scen_overview() as r")).error).toBeTruthy();
    expect((await call(A2(), "select public.admin_scen_overview() as r")).error).toBeUndefined();
  });
});

let batch: string;
describe("kho câu sinh sẵn", () => {
  it("nhập lô: đúng nội dung mẫu; trùng hạt giống bỏ qua; dữ liệu sai từ chối", async () => {
    const items = bankItems(T, [11, 12, 13, 14, 15, 16]);
    const bad = await call(A2(), "select public.admin_scen_batch_import($1::jsonb) as r", [
      JSON.stringify({ template: T.id, version: T.version, contentHash: "b".repeat(32), engine: ENGINE_VERSION, items }),
    ]);
    expect(bad.error).toMatch(/scen_report_mismatch/);
    const badItem = await call(A2(), "select public.admin_scen_batch_import($1::jsonb) as r", [
      JSON.stringify({ template: T.id, version: T.version, contentHash: templateHash(T), engine: ENGINE_VERSION, items: [{ ...items[0], answer: 9 }] }),
    ]);
    expect(badItem.error).toMatch(/scen_invalid_item/);
    const ok = await call<{ batch_id: string; inserted: number; skipped: number }>(A2(), "select public.admin_scen_batch_import($1::jsonb) as r", [
      JSON.stringify({ template: T.id, version: T.version, contentHash: templateHash(T), engine: ENGINE_VERSION, items: [...items, items[0]] }),
    ]);
    expect(ok.rows![0].r).toMatchObject({ inserted: 6, skipped: 1 });
    batch = ok.rows![0].r.batch_id;
  });

  it("duyệt lô phải xem đủ câu ngẫu nhiên, mọi câu đạt", async () => {
    await db.su("update public.app_settings set value = '3' where key = 'scen_review_sample'");
    const s = await call<{ id: string }[]>(A2(), "select public.admin_scen_batch_sample($1, 3) as r", [batch]);
    const ids = s.rows![0].r.map((x) => x.id);
    expect(ids).toHaveLength(3);
    let r = await call(A2(), "select public.admin_scen_batch_review($1, 'approved', $2::jsonb) as r", [
      batch,
      JSON.stringify(ids.slice(0, 2).map((id) => ({ id, ok: true }))),
    ]);
    expect(r.error).toMatch(/scen_review_incomplete/);
    r = await call(A2(), "select public.admin_scen_batch_review($1, 'approved', $2::jsonb) as r", [
      batch,
      JSON.stringify(ids.map((id, k) => ({ id, ok: k > 0 }))),
    ]);
    expect(r.error).toMatch(/scen_review_incomplete/);
    r = await call(A2(), "select public.admin_scen_batch_review($1, 'approved', $2::jsonb) as r", [batch, JSON.stringify(ids.map((id) => ({ id, ok: true })))]);
    expect(r.error).toBeUndefined();
  });
});

describe("lượt xếp hạng (Edge Function)", () => {
  it("học sinh / khách KHÔNG gọi được hàm phiên, KHÔNG đọc được kho câu", async () => {
    for (const who of ["anon", { id: student }] as const) {
      expect((await db.as(who, "select public.scen_session_start(null, $1, null, 5, 1)", [DEVICE])).error).toBeTruthy();
      expect((await db.as(who, "select * from public.scen_items")).error).toBeTruthy();
      expect((await db.as(who, "select * from public.scen_templates")).error).toBeTruthy();
    }
  });

  it("câu lần lượt; đáp án dựng lại phải trùng kho; Elo khớp learning.ts; không gặp lại biến thể vừa chơi", async () => {
    const st = await db.as<{ r: { session_id: string; ticket: string; total: number } }>(
      "service",
      "select public.scen_session_start($1, $2, null, 5, $3) as r",
      [student, DEVICE, ENGINE_VERSION],
    );
    expect(st.error).toBeUndefined();
    const { session_id, ticket, total } = st.rows![0].r;
    expect(total).toBe(5);
    expect((await db.as("service", "select public.scen_session_item($1, $2, 1)", [session_id, ticket])).error).toMatch(/scen_out_of_order/);
    expect((await db.as("service", "select public.scen_session_item($1, 'sai-ve', 0)", [session_id])).error).toBeTruthy();
    const it0 = (
      await db.as<{ r: { seed: number; answer: number; template: string; difficulty?: number } }>(
        "service",
        "select public.scen_session_item($1, $2, 0) as r",
        [session_id, ticket],
      )
    ).rows![0].r;
    // Edge Function dựng lại đáp án từ hạt giống
    const v = sampleVariant(T, Number(it0.seed));
    expect(v.ok && v.variant.answer).toBe(it0.answer);
    expect((await db.as("service", "select public.scen_session_answer($1, $2, 0, 0, $3)", [session_id, ticket, (it0.answer + 1) % 3])).error).toMatch(
      /scen_integrity/,
    );
    const [b0] = await db.su<{ d: number }>("select difficulty as d from public.scen_items where seed = $1", [it0.seed]);
    const res = await db.as<{ r: { is_correct: boolean; theta: number } }>("service", "select public.scen_session_answer($1, $2, 0, $3, $3) as r", [
      session_id,
      ticket,
      it0.answer,
    ]);
    expect(res.rows![0].r.is_correct).toBe(true);
    expect(res.rows![0].r.theta).toBeCloseTo(eloUpdate(0, b0.d, 1, 0, 0).theta, 5);
    expect((await db.as("service", "select public.scen_session_answer($1, $2, 0, 0, $3)", [session_id, ticket, it0.answer])).error).toMatch(
      /scen_already_answered/,
    );
    // câu 2: chọn sai có mã hiểu sai → thẻ Leitner hộp 1
    const it1 = (
      await db.as<{ r: { answer: number; misconceptions: string[] } }>("service", "select public.scen_session_item($1, $2, 1) as r", [session_id, ticket])
    ).rows![0].r;
    const wrong = it1.misconceptions.findIndex((m) => m !== "");
    const r1 = await db.as<{ r: { is_correct: boolean } }>("service", "select public.scen_session_answer($1, $2, 1, $3, $4) as r", [
      session_id,
      ticket,
      wrong,
      it1.answer,
    ]);
    expect(r1.rows![0].r.is_correct).toBe(false);
    const cards = await db.su<{ code: string; box: number }>("select code, box from public.scen_reviews where user_id = $1", [student]);
    expect(cards).toEqual([{ code: it1.misconceptions[wrong], box: 1 }]);
    // lượt mới chỉ còn 1 câu chưa gặp trong kho 6 câu (5 câu đã giao ở lượt trước)
    const st2 = await db.as<{ r: { total: number } }>("service", "select public.scen_session_start($1, $2, null, 5, $3) as r", [
      student,
      DEVICE,
      ENGINE_VERSION,
    ]);
    expect(st2.rows![0].r.total).toBe(1);
  });
});
