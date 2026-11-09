// PHÂN HỆ HOẠT ĐỘNG GĐ4 – migration 061: biểu cảm, bình luận (câu có sẵn / tự do theo tuổi), báo cáo, bình chọn tháng,
// cộng điểm câu hỏi nhanh. Chưa đủ điều kiện lưu điểm (học sinh nhỏ chưa có phụ huynh đồng ý) → chỉ xem.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
const W: Record<string, Who> = {};
let postId = "";
let oldPost = "";
let quizId = "";
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

async function call(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who, sql: string, params: unknown[] = []) => (await db.as(who, sql, params)).error ?? "";
const thisYear = new Date().getFullYear();

async function person(k: string, nick: string, birth: number, role = "student") {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ($1) returning id", [`${k}@vidu.vn`]);
  const [pv] = await db.su<{ id: number }>("select id from public.provinces order by id limit 1");
  await db.su("insert into public.profiles (id, display_name, birth_year, province_id, avatar_id, role) values ($1, $2, $3, $4, 'o-to', $5)", [
    u.id,
    nick,
    birth,
    pv.id,
    role,
  ]);
  U[k] = u.id;
  W[k] = { id: u.id };
}

beforeAll(async () => {
  db = await TestDb.create();
  await person("adult", "Bạn Lớn", thisYear - 18); // 18 tuổi: được viết tự do
  await person("teen", "Bạn Mười Bốn", thisYear - 14); // 14 tuổi, phụ huynh đã đồng ý: chỉ câu có sẵn
  await db.su(
    "insert into public.parent_consents (user_id, parent_email, token_hash, policy_version, status, expires_at, decided_at) values ($1, 'ph@vidu.vn', $2, '2026-10-17', 'granted', now() + interval '7 days', now())",
    [U.teen, "a".repeat(64)],
  );
  await person("kid", "Bạn Nhỏ", thisYear - 12); // 12 tuổi, CHƯA có phụ huynh đồng ý: chỉ xem
  for (const k of ["r1", "r2", "r3"]) await person(k, `Bạn ${k}`, thisYear - 20);
  const admin = await db.user("qt-gd4@vidu.vn", "admin", "Quản trị GĐ4");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{activity}')", [admin]);
  W.admin = { id: admin, aal: "aal2" };
  const q = await db.su<{ id: string }>(
    `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, max_points)
     values (2, 'situation', 'Đứng ở đâu khi xe tải rẽ?', '[{"id":"a","text":"Sát bánh"},{"id":"b","text":"Phía sau, xa"}]', '{"choice":"b"}', 'Đứng xa.', '{"doc":"x"}', 'draft', 100)
     returning id`,
  );
  quizId = q[0].id;
  await db.pg.exec("set session_replication_role = replica; update public.contest_questions set status = 'approved'; set session_replication_role = origin;");
  const save = async (p: object) => {
    const r = await call(W.admin, "select public.activity_post_save($1::jsonb)", [JSON.stringify(p)]);
    await call(W.admin, "select public.activity_post_status($1, 'publish')", [r.id]);
    return r.id as string;
  };
  postId = await save({
    title: "Bài có tương tác",
    slug: "bai-tuong-tac",
    comment_mode: "moderated",
    blocks: [
      { type: "paragraph", content: [{ type: "text", text: "x" }] },
      { type: "activityQuiz", attrs: { questionId: quizId } },
    ],
  });
  oldPost = await save({ title: "Bài tháng trước", slug: "bai-thang-truoc", blocks: [{ type: "paragraph", content: [{ type: "text", text: "y" }] }] });
  await db.su("update public.activity_posts set published_at = now() - interval '40 days' where id = $1", [oldPost]);
}, 180_000);

describe("biểu cảm", () => {
  it("đổi được, mỗi người 1, chỉ hiện tổng; học sinh nhỏ chưa có phụ huynh đồng ý không bấm được", async () => {
    await call(W.adult, "select public.activity_react($1, 'like')", [postId]);
    await call(W.adult, "select public.activity_react($1, 'helmet')", [postId]);
    const r = await call(W.teen, "select public.activity_react($1, 'helmet')", [postId]);
    expect(r.counts).toEqual({ helmet: 2 });
    expect(r.mine).toBe("helmet");
    expect(await err(W.kid, "select public.activity_react($1, 'like')", [postId])).toMatch(/not_eligible/);
    expect(await err("anon", "select public.activity_react($1, 'like')", [postId])).toMatch(/permission denied/);
    expect(await err(W.adult, "select public.activity_react($1, 'angry')", [postId])).toMatch(/bad_kind/);
    const anon = await call("anon", "select public.activity_reactions_get($1)", [postId]);
    expect(anon).toEqual({ counts: { helmet: 2 }, mine: null });
    await call(W.adult, "select public.activity_react($1, null)", [postId]);
    expect((await call("anon", "select public.activity_reactions_get($1)", [postId])).counts).toEqual({ helmet: 1 });
  });
});

describe("bình luận", () => {
  it("câu có sẵn hiện ngay; dưới 16 tuổi không viết tự do; tự do vào hàng chờ, lọc từ tục / link / số điện thoại", async () => {
    await call(W.teen, "select public.activity_comment_add($1, 'se-doi-mu')", [postId]);
    expect(await err(W.teen, "select public.activity_comment_add($1, null, 'Bài viết hay lắm')", [postId])).toMatch(/free_not_allowed/);
    expect(await err(W.kid, "select public.activity_comment_add($1, 'hay-qua')", [postId])).toMatch(/not_eligible/);
    const free = await call(W.adult, "select public.activity_comment_add($1, null, 'Bài viết rất bổ ích cho lớp mình')", [postId]);
    expect(free.status).toBe("pending");
    expect(await err(W.adult, "select public.activity_comment_add($1, null, 'vcl hay')", [postId])).toMatch(/bad_words/);
    expect(await err(W.adult, "select public.activity_comment_add($1, null, 'vào web abc.com nhé')", [postId])).toMatch(/no_links/);
    expect(await err(W.adult, "select public.activity_comment_add($1, null, 'gọi mình 0912 345 678')", [postId])).toMatch(/no_contact/);
    // khách: chỉ thấy bình luận đang hiện; người viết thấy cả bình luận chờ duyệt của mình
    const anon = await call("anon", "select public.activity_comments_list($1)", [postId]);
    expect(anon.items.map((c: Json) => c.body)).toEqual(["Mình sẽ luôn đội mũ bảo hiểm."]);
    expect(JSON.stringify(anon)).not.toMatch(/@vidu\.vn|birth/);
    const mine = await call(W.adult, "select public.activity_comments_list($1)", [postId]);
    expect(mine.items.find((c: Json) => c.pending)?.body).toBe("Bài viết rất bổ ích cho lớp mình");
    expect(mine.can_free).toBe(true);
    // quản trị duyệt → hiện cho mọi người
    await call(W.admin, "select public.activity_comment_moderate($1, 'show')", [free.id]);
    expect((await call("anon", "select public.activity_comments_list($1)", [postId])).items).toHaveLength(2);
  });
  it("trả lời 1 tầng; bài chế độ 'chỉ câu có sẵn' không nhận bình luận tự do", async () => {
    const [top] = await db.su<{ id: string }>("select id from public.activity_comments where preset_id = 'se-doi-mu'");
    const rep = await call(W.adult, "select public.activity_comment_add($1, 'co-len', null, $2)", [postId, top.id]);
    expect(await err(W.adult, "select public.activity_comment_add($1, 'co-len', null, $2)", [postId, rep.id])).toMatch(/bad_parent/);
    const list = await call("anon", "select public.activity_comments_list($1)", [postId]);
    expect(list.items.find((c: Json) => c.id === top.id).replies).toHaveLength(1);
    expect(await err(W.adult, "select public.activity_comment_add($1, null, 'Tự do ở bài chỉ câu có sẵn')", [oldPost])).toMatch(/free_not_allowed/);
  });
  it("3 người báo cáo → bình luận tự ẩn; không tự báo cáo bình luận của mình", async () => {
    const c = await call(W.adult, "select public.activity_comment_add($1, 'hay-qua')", [postId]);
    expect(await err(W.adult, "select public.activity_report_comment($1, 'rude')", [c.id])).toMatch(/not_found/);
    for (const k of ["r1", "r2", "r3"]) await call(W[k], "select public.activity_report_comment($1, 'rude')", [c.id]);
    const [row] = await db.su<{ status: string }>("select status from public.activity_comments where id = $1", [c.id]);
    expect(row.status).toBe("hidden");
  });
  it("người viết xoá được bình luận của mình, người khác không", async () => {
    const c = await call(W.teen, "select public.activity_comment_add($1, 'cam-on')", [postId]);
    expect(await err(W.adult, "select public.activity_comment_delete($1)", [c.id])).toMatch(/not_found/);
    await call(W.teen, "select public.activity_comment_delete($1)", [c.id]);
  });
});

describe("bình chọn bài viết hay nhất tháng", () => {
  it("1 phiếu / tháng, đổi được; bài tháng trước không bình chọn được; không lộ số phiếu tháng đang bình chọn", async () => {
    const st = await call(W.adult, "select public.activity_vote($1)", [postId]);
    expect(st).toMatchObject({ eligible: true, mine: postId });
    expect(JSON.stringify(st)).not.toMatch(/votes|count/);
    expect(await err(W.adult, "select public.activity_vote($1)", [oldPost])).toMatch(/not_votable/);
    expect(await err(W.kid, "select public.activity_vote($1)", [postId])).toMatch(/not_eligible/);
    expect(await call("anon", "select public.activity_vote_results($1)", [new Date().toISOString().slice(0, 10)])).toBeNull();
  });
  it("kết quả tháng đã qua: bài nhiều phiếu nhất", async () => {
    const last = await db.su<{ m: string }>("select (public.activity_vn_month() - interval '1 month')::date::text m");
    for (const k of ["r1", "r2"])
      await db.su("insert into public.activity_votes (category, month, user_id, content_type, content_id) values ('best_post', $1, $2, 'post', $3)", [
        last[0].m,
        U[k],
        oldPost,
      ]);
    const r = await call("anon", "select public.activity_vote_results()");
    expect(r.top[0]).toMatchObject({ rank: 1, votes: 2 });
    expect(r.top[0].card.slug).toBe("bai-thang-truoc");
  });
});

describe("câu hỏi nhanh có điểm", () => {
  it("đúng lần đầu trong ngày được điểm; lần sau 0 điểm; sai 0 điểm; khách chấm nhưng không lưu", async () => {
    const wrong = await call(W.adult, "select public.activity_quiz_answer('bai-tuong-tac', $1, 'a')", [quizId]);
    expect(wrong).toMatchObject({ correct: false, points: 0, saved: false });
    const first = await call(W.adult, "select public.activity_quiz_answer('bai-tuong-tac', $1, 'b')", [quizId]);
    expect(first).toMatchObject({ correct: true, points: 100, saved: true });
    const again = await call(W.adult, "select public.activity_quiz_answer('bai-tuong-tac', $1, 'b')", [quizId]);
    expect(again).toMatchObject({ correct: true, points: 0, saved: false });
    const kid = await call(W.kid, "select public.activity_quiz_answer('bai-tuong-tac', $1, 'b')", [quizId]);
    expect(kid.saved).toBe(false);
    const anon = await call("anon", "select public.activity_quiz_answer('bai-tuong-tac', $1, 'b')", [quizId]);
    expect(anon).toMatchObject({ correct: true, saved: false, signed_in: false });
    const ev = await db.su<{ n: number }>("select count(*)::int n from public.quick_score_events where source = 'activity'");
    expect(ev[0].n).toBe(1);
    expect(await err("anon", "select public.activity_quiz_answer('bai-tuong-tac', $1, 'b')", [randomUUID()])).toMatch(/not_found/);
  });
});
