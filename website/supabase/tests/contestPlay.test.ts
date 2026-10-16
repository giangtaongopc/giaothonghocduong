// CHẾ ĐỘ THI ĐẤU – Giai đoạn 5: lõi câu hỏi thời gian thực (migration 018).
// Nghiệm thu (đặc tả mục 15): vào lại, idempotency, tạm dừng; kèm ân hạn 1,5 giây + chặn quá hạn, sửa giờ máy không ảnh
// hưởng (giờ do server tính), một máy một chỗ, 40–30–20–10, cho làm lại câu, cộng giờ, chấm SQL khớp TypeScript.
// "Thời gian trôi" trong test = dời các mốc của lượt về quá khứ (không chờ thật). Dữ liệu THỬ.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";
import { isCorrect, speedPoints } from "../../src/contest/scoring";
import type { ContestAnswer, ContestKind, ContestResponse } from "../../src/contest/types";

let db: TestDb;
const U: Record<string, string> = {};
const S: Record<string, string> = {};
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const as = (k: string): Who => ({ id: U[k] });

async function rpc<T = Json>(who: Who, sql: string, params: unknown[] = []): Promise<{ rows: T[]; error?: string }> {
  const r = await db.as<T>(who, sql, params);
  return { rows: r.rows ?? [], error: r.error };
}
async function one(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await rpc(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values(r.rows[0] as object)[0];
}
const state = (k: string, room: string, d: string) => one(as(k), "select public.contest_my_state($1, $2)", [room, d]);
const answer = (k: string, round: string, d: string, idem: string, resp: Json) =>
  one(as(k), "select public.contest_answer($1, $2, $3, $4::jsonb)", [round, d, idem, JSON.stringify(resp)]);
/** "Thời gian trôi" p_seconds giây cho một lượt (dời mọi mốc về quá khứ). */
const elapse = (round: string, sec: number) =>
  db.su("update public.contest_rounds set read_at = read_at - make_interval(secs => $2), revealed_at = revealed_at - make_interval(secs => $2), deadline_at = deadline_at - make_interval(secs => $2) where id = $1", [round, sec]);

async function student(key: string, code: string, nick: string) {
  U[key] = await db.user(`${key}@hocsinh.invalid`, "student", nick);
  await db.su("update public.profiles set school_id = $2, login_code = $3, class_name = '12A1' where id = $1", [U[key], S.school, code]);
}

/** Phòng đã bắt đầu (bỏ qua người vắng, mốc bắt đầu đã qua). seats: { key học sinh: [đội 1-based, chỗ] } */
async function runningRoom(mode: "per_student" | "per_team", teams: Json[], seats: [string, number, number][]) {
  const r = await one(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode, title: "Trận thử", teams })]);
  const dev: Record<string, string> = {};
  for (const [k, team, slot] of seats) {
    const code = r.seat_codes.find((c: Json) => c.team_idx === team && c.slot === slot);
    dev[k] = randomUUID();
    const j = await one(as(k), "select public.contest_join($1, $2, $3)", [r.code, code.code, dev[k]]);
    if (!j.ok) throw new Error(JSON.stringify(j));
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [r.room_id, code.seat_id]);
    if (mode === "per_team") {
      const st = await state(k, r.room_id, dev[k]);
      const m = st.roster.find((x: Json) => x.is_me) ?? st.roster[0];
      await one(as(k), "select public.contest_choose_member($1, $2, $3)", [r.room_id, dev[k], m.id]);
    }
    await one(as(k), "select public.contest_ready($1, $2, true)", [r.room_id, dev[k]]);
  }
  await rpc(as("teacher"), "select public.contest_skip_absent($1, 'Vắng thử')", [r.room_id]);
  await one(as("teacher"), "select public.contest_start($1)", [r.room_id]);
  await db.su("update public.contest_rooms set start_at = now() - interval '1 second' where id = $1", [r.room_id]);
  return { room: r.room_id as string, dev };
}

beforeAll(async () => {
  db = await TestDb.create();
  const [sc] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THPT Thử', 'JOIN-PLAY') returning id");
  S.school = sc.id;
  U.teacher = await db.user("t@x.vn", "teacher", "Cô Một");
  await db.su("update public.profiles set school_id = $2 where id = $1", [U.teacher, S.school]);
  for (let i = 1; i <= 12; i++) await student(`s${i}`, `CT-LM-12A1-${String(i).padStart(2, "0")}`, `Bạn số ${i}`);

  await db.su("set session_replication_role = replica");
  try {
    const q = (part: number, kind: string, pos: number, extra: Json) =>
      db.su(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, answer_sec, max_points, min_points, read_sec)
         values ($1, $2, $3, $4, $5, 'Giải thích', '{"type":"law","document":"Văn bản","article":"Điều 1","excerpt":"Trích","checked_date":"2026-10-16","reviewer":"Cô"}', 'approved', 60, 100, $6, 5)`,
        [part, kind, `Câu ${part}.${pos}`, JSON.stringify(extra.options), JSON.stringify(extra.answer), extra.min ?? 0],
      );
    const choice = { options: [{ id: "a", text: "A" }, { id: "b", text: "B" }, { id: "c", text: "C" }], answer: { choice: "b" } };
    await q(1, "sign_full", 1, choice);
    await q(1, "sign_full", 2, { ...choice, min: 20 });
    await q(2, "situation", 1, choice);
    await q(3, "priority_order", 1, { options: [{ id: "x", text: "X" }, { id: "y", text: "Y" }, { id: "z", text: "Z" }], answer: { levels: { x: 1, y: 2, z: 3 } } });
    await q(4, "safety_image", 1, choice);
  } finally {
    await db.su("set session_replication_role = origin");
  }
  const [set] = await db.su<{ id: string }>("insert into public.contest_sets (owner_id, title, status) values ($1, 'Bộ đề', 'ready') returning id", [U.teacher]);
  await db.su(
    "insert into public.contest_set_items (set_id, part, position, question_id) select $1, q.part, row_number() over (partition by q.part order by q.prompt), q.id from public.contest_questions q",
    [set.id],
  );
  S.set = set.id;
}, 120_000);

// ---------------------------------------------------------------------------------------------------------------
describe("luồng một câu (đủ thiết bị)", () => {
  let R: { room: string; dev: Record<string, string> };
  beforeAll(async () => {
    R = await runningRoom("per_student", [{ name: "Đội Đỏ" }, { name: "Đội Xanh" }], [["s1", 1, 1], ["s2", 2, 1]]);
  });

  it("đọc đề: chưa có lựa chọn, chưa trả lời được; trả lời: tính giờ từ lúc hiện đáp án (giờ server)", async () => {
    const st = await one(as("s1"), "select public.contest_next($1, $2)", [R.room, R.dev.s1]);
    expect(st.round).toMatchObject({ phase: "reading", position: 1, part: 1 });
    expect(st.round.options).toBeUndefined();
    expect(st.round).not.toHaveProperty("answer");
    expect(await answer("s1", st.round.round_id, R.dev.s1, randomUUID(), { choice: "b" })).toMatchObject({ ok: false, error: "not_open" });
    // Gọi "câu tiếp" khi câu đang mở → vẫn câu đó (không bỏ qua được)
    expect((await one(as("s1"), "select public.contest_next($1, $2)", [R.room, R.dev.s1])).round.round_id).toBe(st.round.round_id);
    await elapse(st.round.round_id, 5 + 3); // hết 5 giây đọc đề + 3 giây trả lời
    const st2 = await state("s1", R.room, R.dev.s1);
    expect(st2.round.phase).toBe("answering");
    expect(st2.round.options.map((o: Json) => o.id)).toEqual(["a", "b", "c"]);
    expect(st2.round).not.toHaveProperty("answer");
  });

  it("IDEMPOTENCY – gửi cùng câu trả lời 5 lần → 1 dòng, điểm không đổi; khoá khác cũng không ghi thêm", async () => {
    const r = (await state("s1", R.room, R.dev.s1)).round;
    const idem = randomUUID();
    const res = [];
    for (let i = 0; i < 5; i++) res.push(await answer("s1", r.round_id, R.dev.s1, idem, { choice: "b" }));
    expect(res.map((x) => x.status)).toEqual(["saved", "duplicate", "duplicate", "duplicate", "duplicate"]);
    expect(new Set(res.map((x) => x.received_at)).size).toBe(1);
    // Đổi ý gửi đáp án khác (khoá khác) → vẫn câu trả lời cũ
    expect(await answer("s1", r.round_id, R.dev.s1, randomUUID(), { choice: "a" })).toMatchObject({ ok: true, status: "duplicate" });
    const rows = await db.su<Json>("select response, points, elapsed_ms, is_correct from public.contest_answers where round_id = $1", [r.round_id]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ response: { choice: "b" }, is_correct: true });
    // ~3 giây / 60 giây → 100 × 57/60 ≈ 95
    expect(rows[0].points).toBeGreaterThanOrEqual(94);
    expect(rows[0].points).toBeLessThanOrEqual(96);
    // Đã trả lời → câu đóng VỚI MÌNH: thấy đáp án + điểm
    const st = await state("s1", R.room, R.dev.s1);
    expect(st.round).toMatchObject({ phase: "closed", answer: { choice: "b" }, result: { answered: true, is_correct: true, points: rows[0].points } });
    expect(st.score.me).toBe(rows[0].points);
  });

  it("sửa giờ trên máy không ảnh hưởng: client không gửi được thời gian / điểm; chỉ lựa chọn hợp lệ", async () => {
    const st = await one(as("s2"), "select public.contest_next($1, $2)", [R.room, R.dev.s2]);
    await elapse(st.round.round_id, 5 + 30);
    for (const bad of [{ choice: "b", elapsed_ms: 1 }, { choice: "b", points: 100 }, { choice: "z" }, { order: ["a"] }, {}]) {
      expect(await answer("s2", st.round.round_id, R.dev.s2, randomUUID(), bad), JSON.stringify(bad)).toMatchObject({ ok: false, error: "invalid" });
    }
    const ok = await answer("s2", st.round.round_id, R.dev.s2, randomUUID(), { choice: "b" });
    expect(ok.elapsed_ms).toBeGreaterThanOrEqual(30000);
    expect(ok.elapsed_ms).toBeLessThan(31000);
  });

  it("ân hạn 1,5 giây: trả lời sau hết giờ 1 giây vẫn nhận (tính như hết giờ = điểm sàn); quá 1,5 giây → từ chối", async () => {
    // s1 câu 2 (điểm sàn 20)
    const st = await one(as("s1"), "select public.contest_next($1, $2)", [R.room, R.dev.s1]);
    expect(st.round.position).toBe(2);
    await elapse(st.round.round_id, 5 + 60 + 1);
    const late = await answer("s1", st.round.round_id, R.dev.s1, randomUUID(), { choice: "b" });
    expect(late).toMatchObject({ ok: true, status: "saved", elapsed_ms: 60000 });
    const [row] = await db.su<Json>("select points from public.contest_answers where round_id = $1", [st.round.round_id]);
    expect(row.points).toBe(20);
    // s2 câu 2: quá ân hạn
    const st2 = await one(as("s2"), "select public.contest_next($1, $2)", [R.room, R.dev.s2]);
    await elapse(st2.round.round_id, 5 + 60 + 2);
    expect(await answer("s2", st2.round.round_id, R.dev.s2, randomUUID(), { choice: "b" })).toMatchObject({ ok: false, error: "too_late" });
    const closed = await state("s2", R.room, R.dev.s2);
    expect(closed.round).toMatchObject({ phase: "closed", result: { answered: false, points: 0 } });
  });

  it("VÀO LẠI – tải lại trang / mất mạng giữa câu: đúng câu, đúng thời gian còn lại, đúng số mảnh biển đã mở", async () => {
    // Biến câu 1 thành câu 4 mảnh (mở thêm 1 mảnh mỗi 10 giây) cho lượt mới
    const [item] = await db.su<Json>("select id from public.contest_room_items where room_id = $1 and part = 1 and position = 1", [R.room]);
    await db.su(
      `update public.contest_room_items set kind = 'sign_puzzle', piece_sec = 10, content = content || $2::jsonb where id = $1`,
      [item.id, JSON.stringify({ tiles: [1, 2, 3, 4].map((n) => ({ id: randomUUID(), kind: "image", storage: "r2", path: `media/m${n}.webp` })), full_image: { id: randomUUID(), kind: "image", storage: "r2", path: "media/full.webp" }, key_tile: 3 })],
    );
    const [seat] = await db.su<Json>("select id from public.contest_seats where room_id = $1 and user_id = $2", [R.room, U.s2]);
    // Lượt cũ của câu này (đã đóng) được huỷ như khi giáo viên cho làm lại – mỗi câu chỉ một lượt đang có hiệu lực
    await db.su("update public.contest_rounds set voided_at = now() where item_id = $1 and seat_id = $2 and voided_at is null", [item.id, seat.id]);
    await db.su("delete from public.contest_answers where item_id = $1 and seat_id = $2", [item.id, seat.id]);
    const [rd] = await db.su<Json>("select public.contest_round_open($1, $2, 2::smallint, now()) id", [item.id, seat.id]);
    // "rớt mạng" 25 giây sau khi hiện đáp án
    await elapse(rd.id, 5 + 25);
    for (let i = 0; i < 2; i++) {
      const st = await state("s2", R.room, R.dev.s2);
      expect(st.round).toMatchObject({ round_id: rd.id, phase: "answering", pieces_open: 3 });
      expect(st.round.tiles).toHaveLength(3);
      expect(st.round).not.toHaveProperty("full_image");
      const left = Date.parse(st.round.deadline_at) - Date.parse(st.room_now);
      expect(left).toBeGreaterThan(34000);
      expect(left).toBeLessThanOrEqual(35000);
    }
    // Đổi máy (máy khác cùng tài khoản) → không thấy câu, không trả lời được
    const other = randomUUID();
    expect(await state("s2", R.room, other)).toMatchObject({ access: "other_device" });
    expect((await rpc(as("s2"), "select public.contest_answer($1, $2, $3, '{\"choice\":\"b\"}'::jsonb)", [rd.id, other, randomUUID()])).error).toMatch(/not allowed/);
    // Mảnh chưa mở không có trong danh sách media xin đường dẫn
    const ids: string[] = await one(as("s2"), "select public.contest_round_media_ids($1, $2)", [rd.id, R.dev.s2]);
    expect(ids).toHaveLength(3);
  });

  it("học sinh không gọi được hàm điều hành; không trả lời hộ người khác", async () => {
    for (const sql of ["select public.contest_team_next($1)", "select public.contest_room_play($1)", "select public.contest_room_finish($1)"]) {
      expect((await rpc(as("s1"), sql, [R.room])).error).toMatch(/not staff/);
    }
    const r2 = (await state("s2", R.room, R.dev.s2)).round;
    expect((await rpc(as("s1"), "select public.contest_answer($1, $2, $3, '{\"choice\":\"b\"}'::jsonb)", [r2.round_id, R.dev.s1, randomUUID()])).error).toMatch(/not allowed/);
    expect((await rpc(as("s1"), "select * from public.contest_answers")).error).toMatch(/permission denied/);
  });

  it("cho làm lại câu (bắt buộc lý do): huỷ lượt + câu trả lời cũ, lượt mới; cộng thêm giờ", async () => {
    const r1 = (await state("s1", R.room, R.dev.s1)).round;
    expect((await rpc(as("teacher"), "select public.contest_round_retry($1, $2, '')", [R.room, r1.round_id])).error).toMatch(/contest_reason_required/);
    const nr = await one(as("teacher"), "select public.contest_round_retry($1, $2, 'Mất điện')", [R.room, r1.round_id]);
    const st = await state("s1", R.room, R.dev.s1);
    expect(st.round).toMatchObject({ round_id: nr, attempt: 2, phase: "reading" });
    expect(await db.su("select 1 from public.contest_answers where round_id = $1", [r1.round_id])).toHaveLength(0);
    const before = Date.parse(st.round.deadline_at);
    await one(as("teacher"), "select public.contest_round_extend($1, $2, 15, 'Câu dài')", [R.room, nr]);
    expect(Date.parse((await state("s1", R.room, R.dev.s1)).round.deadline_at) - before).toBe(15000);
    const ev = await db.su<Json>("select action, reason from public.contest_events where room_id = $1 and action in ('play.retry', 'play.extend') order by id", [R.room]);
    expect(ev).toEqual([{ action: "play.retry", reason: "Mất điện" }, { action: "play.extend", reason: "Câu dài" }]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("phòng ít thiết bị: câu chung, tạm dừng, sang phần", () => {
  let R: { room: string; dev: Record<string, string> };
  beforeAll(async () => {
    R = await runningRoom("per_team", [{ name: "Đội Cam", members: [U.s5, U.s6] }, { name: "Đội Tím", members: [U.s7, U.s8] }], [["s5", 1, 1], ["s7", 2, 1]]);
  });

  it("giáo viên giao câu chung; đội trả lời hết → câu đóng sớm; chưa đóng thì không sang câu tiếp", async () => {
    const r = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    expect((await rpc(as("teacher"), "select public.contest_team_next($1)", [R.room])).error).toMatch(/contest_round_open/);
    await elapse(r.round, 5 + 4);
    await answer("s5", r.round, R.dev.s5, randomUUID(), { choice: "b" });
    const mid = await state("s5", R.room, R.dev.s5);
    expect(mid.round.phase).toBe("answering"); // đội Tím chưa trả lời → chưa thấy đáp án
    expect(mid.round).not.toHaveProperty("answer");
    await answer("s7", r.round, R.dev.s7, randomUUID(), { choice: "a" });
    const done = await state("s5", R.room, R.dev.s5);
    expect(done.round).toMatchObject({ phase: "closed", result: { is_correct: true } });
  });

  it("TẠM DỪNG – không nhận trả lời khi dừng; tiếp tục → deadline lùi đúng bằng khoảng dừng", async () => {
    const r = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    await elapse(r.round, 5 + 10); // còn 50 giây
    expect((await state("s5", R.room, R.dev.s5)).round.phase).toBe("answering");
    expect((await rpc(as("teacher"), "select public.contest_pause($1, '')", [R.room])).error).toMatch(/contest_reason_required/);
    await one(as("teacher"), "select public.contest_pause($1, 'Mất điện phòng máy')", [R.room]);
    expect(await answer("s5", r.round, R.dev.s5, randomUUID(), { choice: "b" })).toMatchObject({ ok: false, error: "paused" });
    expect((await state("s5", R.room, R.dev.s5)).round.paused).toBe(true);
    // Dừng 30 giây: dời mốc bắt đầu dừng VÀ các mốc của lượt (đều là "quá khứ" so với lúc tiếp tục) về trước 30 giây
    await db.su("update public.contest_pauses set started_at = started_at - interval '30 seconds' where room_id = $1 and ended_at is null", [R.room]);
    await elapse(r.round, 30);
    const before2 = await state("s5", R.room, R.dev.s5);
    // Trong lúc dừng đồng hồ phòng đứng yên → câu không tự hết giờ
    expect((await state("s5", R.room, R.dev.s5)).round.phase).toBe("answering");
    const d = await one(as("teacher"), "select extract(epoch from public.contest_resume($1))::int", [R.room]);
    expect(d).toBeGreaterThanOrEqual(30);
    const after = await state("s5", R.room, R.dev.s5);
    const shift = Date.parse(after.round.deadline_at) - Date.parse(before2.round.deadline_at);
    expect(Math.round(shift / 1000)).toBe(d);
    const left = Date.parse(after.round.deadline_at) - Date.parse(after.room_now);
    expect(Math.round(left / 1000)).toBe(50); // còn đúng 50 giây như lúc dừng
    expect(await answer("s5", r.round, R.dev.s5, randomUUID(), { choice: "b" })).toMatchObject({ ok: true, status: "saved" });
  });

  it("hết câu của phần → cổng sẵn sàng phần sau (đổi người); mở phần khi đủ điều kiện", async () => {
    await one(as("teacher"), "select public.contest_round_close($1, $2)", [R.room, (await one(as("teacher"), "select public.contest_room_play($1)", [R.room])).round.round_id]);
    const g = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    expect(g).toEqual({ gate: 2 });
    const st = await state("s5", R.room, R.dev.s5);
    expect(st.room).toMatchObject({ current_part: 2, part_state: "gate" });
    expect(st.me.ready).toBe(false);
    expect((await rpc(as("teacher"), "select public.contest_part_start($1)", [R.room])).error).toMatch(/contest_gate_not_ready/);
    // Bạn đã thi phần 1 không chọn lại được cho phần 2
    const p1 = st.roster.find((m: Json) => m.part === 1);
    expect((await rpc(as("s5"), "select public.contest_choose_member($1, $2, $3)", [R.room, R.dev.s5, p1.id])).error).toMatch(/contest_member_used/);
    const other = st.roster.find((m: Json) => m.part === null);
    await one(as("s5"), "select public.contest_choose_member($1, $2, $3)", [R.room, R.dev.s5, other.id]);
    await one(as("s5"), "select public.contest_ready($1, $2, true)", [R.room, R.dev.s5]);
    await one(as("teacher"), "select public.contest_skip_absent($1, 'Đội Tím chưa đổi người')", [R.room]);
    await one(as("teacher"), "select public.contest_part_start($1)", [R.room]);
    expect((await state("s5", R.room, R.dev.s5)).room.part_state).toBe("play");
    // Đội bị bỏ qua phần này không trả lời được
    await db.su("update public.contest_rooms set start_at = now() - interval '1 second' where id = $1", [R.room]);
    const r = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    await elapse(r.round, 6);
    expect(await answer("s7", r.round, R.dev.s7, randomUUID(), { choice: "b" })).toMatchObject({ ok: false, error: "skipped" });
    const ans = await answer("s5", r.round, R.dev.s5, randomUUID(), { choice: "b" });
    expect(ans.status).toBe("saved");
    // Điểm phần 2 ghi cho bạn được chọn phần 2
    const [row] = await db.su<Json>("select m.nickname from public.contest_answers a join public.contest_team_members m on m.id = a.member_id where a.round_id = $1", [r.round]);
    expect(row.nickname).toBe(other.nickname);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("xếp hạng 40–30–20–10 (Phần 3)", () => {
  it("đúng hoàn toàn mới có điểm; nhanh hơn hạng cao hơn; chốt khi mọi người cùng câu đã xong", async () => {
    const teams = ["Một", "Hai", "Ba", "Bốn"].map((n) => ({ name: `Đội ${n}` }));
    const R = await runningRoom("per_student", teams, [["s9", 1, 3], ["s10", 2, 3], ["s11", 3, 3], ["s12", 4, 3]]);
    const rounds: Record<string, string> = {};
    for (const k of ["s9", "s10", "s11", "s12"]) rounds[k] = (await one(as(k), "select public.contest_next($1, $2)", [R.room, R.dev[k]])).round.round_id;
    // s10 nhanh nhất, s9 nhì, s12 sai, s11 ba
    const plan: [string, number, string[]][] = [["s10", 10, ["x", "y", "z"]], ["s9", 20, ["x", "y", "z"]], ["s12", 25, ["z", "y", "x"]], ["s11", 40, ["x", "y", "z"]]];
    for (const [k, sec, order] of plan.slice(0, 3)) {
      await elapse(rounds[k], 5 + sec);
      await answer(k, rounds[k], R.dev[k], randomUUID(), { order });
    }
    // Chưa đủ người → chưa chốt hạng (điểm "chờ xếp hạng")
    expect((await state("s10", R.room, R.dev.s10)).round.result).toMatchObject({ answered: true, points: null });
    await elapse(rounds.s11, 5 + 40);
    await answer("s11", rounds.s11, R.dev.s11, randomUUID(), { order: ["x", "y", "z"] });
    const res = await db.su<Json>(
      "select p.login_code, a.rank, a.points from public.contest_answers a join public.contest_seats s on s.id = a.seat_id join public.profiles p on p.id = s.user_id where a.room_id = $1 order by p.login_code",
      [R.room],
    );
    expect(res.map((x) => [x.login_code.slice(-2), x.rank, x.points])).toEqual([["09", 2, 75], ["10", 1, 100], ["11", 3, 50], ["12", null, 0]]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("chấm SQL khớp TypeScript (src/contest/scoring.ts)", () => {
  it("isCorrect + speedPoints cho mọi dạng câu", async () => {
    const cases: [ContestKind, ContestAnswer, ContestResponse][] = [
      ["sign_full", { choice: "b" }, { choice: "b" }],
      ["sign_full", { choice: "b" }, { choice: "a" }],
      ["priority_order", { levels: { x: 1, y: 2, z: 2, w: 3 } }, { order: ["x", "z", "y", "w"] }],
      ["priority_order", { levels: { x: 1, y: 2, z: 2, w: 3 } }, { order: ["x", "y", "w", "z"] }],
      ["priority_order", { levels: { x: 1, y: 2 } }, { order: ["x"] }],
      ["priority_order", { levels: { x: 1, y: 2 } }, { order: ["x", "x"] }],
      ["priority_match", { pairs: { a: "1", b: "2" } }, { pairs: { a: "1", b: "2" } }],
      ["priority_match", { pairs: { a: "1", b: "2" } }, { pairs: { a: "2", b: "1" } }],
      ["priority_match", { pairs: { a: "1", b: "2" } }, { pairs: { a: "1" } }],
    ];
    for (const [kind, ans, resp] of cases) {
      const [r] = await db.su<{ ok: boolean }>("select public.contest_is_correct($1, $2::jsonb, $3::jsonb) ok", [kind, JSON.stringify(ans), JSON.stringify(resp)]);
      expect(r.ok, JSON.stringify([kind, ans, resp])).toBe(isCorrect(kind, ans, resp));
    }
    for (const [ok, max, min, sec, el] of [[true, 100, 0, 60, 0], [true, 100, 0, 60, 3000], [true, 100, 20, 60, 59000], [true, 100, 20, 60, 90000], [false, 100, 20, 60, 1000], [true, 250, 10, 15, 7777]] as const) {
      const [r] = await db.su<{ p: number }>("select public.contest_speed_points($1, $2, $3, $4, $5) p", [ok, max, min, sec, el]);
      expect(r.p).toBe(speedPoints(ok, max, min, sec, el));
    }
  });
});
