// CHẾ ĐỘ THI ĐẤU – Giai đoạn 7: xếp hạng + xử lý bằng điểm, câu hỏi phụ, đủ thiết bị tự kết thúc, chốt kết quả không sửa
// được, báo cáo (Excel), máy chiếu (câu chung + bảng điểm) – migration 020. Dữ liệu THỬ.
import { createHash, randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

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
const answer = (k: string, round: string, d: string, resp: Json) =>
  one(as(k), "select public.contest_answer($1, $2, $3, $4::jsonb)", [round, d, randomUUID(), JSON.stringify(resp)]);
const elapse = (round: string, sec: number) =>
  db.su("update public.contest_rounds set read_at = read_at - make_interval(secs => $2), revealed_at = revealed_at - make_interval(secs => $2), deadline_at = deadline_at - make_interval(secs => $2) where id = $1", [round, sec]);
const standings = async (room: string) => (await one(as("teacher"), "select public.contest_room_standings($1)", [room])).standings as Json[];

async function student(key: string, code: string, nick: string) {
  U[key] = await db.user(`${key}@hocsinh.invalid`, "student", nick);
  await db.su("update public.profiles set school_id = $2, login_code = $3, class_name = '12A1' where id = $1", [U[key], S.school, code]);
}

async function runningRoom(mode: "per_student" | "per_team", teams: Json[], seats: [string, number, number][]) {
  const r = await one(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode, title: "Trận chung kết", teams })]);
  const dev: Record<string, string> = {};
  for (const [k, team, slot] of seats) {
    const code = r.seat_codes.find((c: Json) => c.team_idx === team && c.slot === slot);
    dev[k] = randomUUID();
    await one(as(k), "select public.contest_join($1, $2, $3)", [r.code, code.code, dev[k]]);
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [r.room_id, code.seat_id]);
    if (mode === "per_team") {
      const st = await state(k, r.room_id, dev[k]);
      await one(as(k), "select public.contest_choose_member($1, $2, $3)", [r.room_id, dev[k], st.roster.find((x: Json) => x.is_me).id]);
    }
    await one(as(k), "select public.contest_ready($1, $2, true)", [r.room_id, dev[k]]);
  }
  await rpc(as("teacher"), "select public.contest_skip_absent($1, 'Vắng thử')", [r.room_id]);
  await one(as("teacher"), "select public.contest_start($1)", [r.room_id]);
  await db.su("update public.contest_rooms set start_at = now() - interval '1 second' where id = $1", [r.room_id]);
  return { room: r.room_id as string, code: r.code as string, dev };
}

beforeAll(async () => {
  db = await TestDb.create();
  const [sc] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THPT Kết quả', 'JOIN-RES') returning id");
  S.school = sc.id;
  U.teacher = await db.user("t@x.vn", "teacher", "Cô Một");
  U.teacher2 = await db.user("t2@x.vn", "teacher", "Thầy Hai");
  await db.su("update public.profiles set school_id = $2 where id in ($1, $3)", [U.teacher, S.school, U.teacher2]);
  for (let i = 1; i <= 8; i++) await student(`s${i}`, `CT-KQ-12A1-${String(i).padStart(2, "0")}`, `Bạn ${i}`);
  await db.su("insert into public.student_names (user_id, full_name) values ($1, 'Nguyễn Văn Một')", [U.s1]);

  await db.su("set session_replication_role = replica");
  try {
    const choice = { options: [{ id: "a", text: "Sai" }, { id: "b", text: "Đúng" }], answer: { choice: "b" } };
    let n = 0;
    for (const [part, kind] of [[1, "sign_full"], [2, "situation"], [3, "sign_full"], [4, "safety_image"], [4, "safety_image"]] as const) {
      n++;
      // Phần 3 dùng câu chọn cho gọn (dạng xếp hạng đã thử ở contestPlay.test.ts) – chỉ ràng buộc phần ↔ dạng ở bảng câu
      await db.su(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status)
         values ($1, $2, $3, $4, $5, 'Giải thích', '{"type":"law","document":"Văn bản","article":"Điều 1","excerpt":"Trích","checked_date":"2026-10-17","reviewer":"Cô"}', 'approved')`,
        [part === 3 ? 4 : part, part === 3 ? "safety_image" : kind, `Câu ${n}`, JSON.stringify(choice.options), JSON.stringify(choice.answer)],
      );
    }
  } finally {
    await db.su("set session_replication_role = origin");
  }
  const qs = await db.su<Json>("select id, prompt from public.contest_questions order by prompt");
  const [set] = await db.su<{ id: string }>("insert into public.contest_sets (owner_id, title, status) values ($1, 'Bộ đề chung kết', 'ready') returning id", [U.teacher]);
  // P1: câu 1 · P2: câu 2 · P3: (dùng câu 3 như câu chọn – ghi thẳng part 3 không qua kiểm tra dạng) · P4: câu 4 · câu phụ: câu 5
  await db.su("set session_replication_role = replica");
  try {
    for (const [part, q] of [[1, 0], [2, 1], [3, 2], [4, 3], [0, 4]] as const) {
      await db.su("insert into public.contest_set_items (set_id, part, position, question_id) values ($1, $2, 1, $3)", [set.id, part, qs[q].id]);
    }
  } finally {
    await db.su("set session_replication_role = origin");
  }
  S.set = set.id;
}, 120_000);

// ---------------------------------------------------------------------------------------------------------------
describe("xếp hạng + xử lý bằng điểm (4.5)", () => {
  let R: { room: string; dev: Record<string, string> };
  it("bằng tổng điểm → đội có TỔNG THỜI GIAN câu đúng ít hơn xếp trên", async () => {
    R = await runningRoom("per_team", [{ name: "Đội Cam", members: [U.s1] }, { name: "Đội Tím", members: [U.s2] }], [["s1", 1, 1], ["s2", 2, 1]]);
    const r = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    await elapse(r.round, 5 + 5);
    await answer("s1", r.round, R.dev.s1, { choice: "b" });
    await answer("s2", r.round, R.dev.s2, { choice: "b" });
    await one(as("teacher"), "select public.contest_room_finish($1)", [R.room]);
    // Ép cùng điểm, khác thời gian
    await db.su("update public.contest_answers a set points = 90, elapsed_ms = case when s.team_id = t.id then 9000 else 3000 end from public.contest_seats s, public.contest_teams t where a.seat_id = s.id and t.room_id = a.room_id and t.idx = 1 and a.room_id = $1", [R.room]);
    const st = await standings(R.room);
    expect(st.map((x) => [x.name, x.points, x.rank, x.tied])).toEqual([["Đội Tím", 90, 1, false], ["Đội Cam", 90, 2, false]]);
  });

  it("bằng cả điểm lẫn thời gian → hạng bằng nhau → câu hỏi phụ (chỉ đội bằng điểm; ai đúng nhanh nhất thắng; không cộng điểm)", async () => {
    await db.su("update public.contest_answers set elapsed_ms = 5000 where room_id = $1", [R.room]);
    expect((await standings(R.room)).map((x) => [x.rank, x.tied])).toEqual([[1, true], [1, true]]);
    // Chưa kết thúc → không có câu phụ; học sinh không gọi được
    expect((await rpc(as("s1"), "select public.contest_tiebreak_start($1)", [R.room])).error).toMatch(/not staff/);
    const rid = await one(as("teacher"), "select public.contest_tiebreak_start($1)", [R.room]);
    // "Câu tiếp" của phòng ít thiết bị không dùng trong câu hỏi phụ (không kéo phòng về cổng Phần 1)
    expect((await rpc(as("teacher"), "select public.contest_team_next($1)", [R.room])).error).toMatch(/contest_tiebreak_running/);
    const st1 = await state("s1", R.room, R.dev.s1);
    expect(st1.room).toMatchObject({ status: "running", current_part: 0 });
    expect(st1.me.skipped).toBe(false);
    await elapse(rid, 3 + 5 + 4); // chờ 3 giây + đọc đề 5 giây + 4 giây
    expect((await answer("s2", rid, R.dev.s2, { choice: "b" })).ok).toBe(true);
    await elapse(rid, 2);
    await answer("s1", rid, R.dev.s1, { choice: "b" });
    const final = await standings(R.room);
    expect(final.map((x) => [x.name, x.points, x.rank, x.tied, x.tb_wins])).toEqual([["Đội Tím", 90, 1, false, 1], ["Đội Cam", 90, 2, false, 0]]);
    const [p] = await db.su<Json>("select sum(points)::int s from public.contest_answers a join public.contest_room_items i on i.id = a.item_id where a.room_id = $1 and i.part = 0", [R.room]);
    expect(p.s).toBe(0);
    // Hết câu phụ → không mở thêm được
    await one(as("teacher"), "select public.contest_room_finish($1)", [R.room]);
    expect((await rpc(as("teacher"), "select public.contest_tiebreak_start($1)", [R.room])).error).toMatch(/contest_no_tie/);
  });

  it("CHỐT KẾT QUẢ: bản không sửa / xoá được + mã băm; câu trả lời khoá; bản chốt không có mã HS / họ tên", async () => {
    expect((await rpc(as("teacher2"), "select public.contest_results_finalize($1)", [R.room])).error).toMatch(/contest_room_not_found/);
    const fin = await one(as("teacher"), "select public.contest_results_finalize($1)", [R.room]);
    const [row] = await db.su<Json>("select data, data_sha256 from public.contest_results where room_id = $1", [R.room]);
    expect(fin.sha256).toBe(row.data_sha256);
    expect(row.data_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(row.data)).not.toMatch(/CT-KQ|login_code":"C|Nguyễn Văn Một/);
    expect(row.data.standings[0]).toMatchObject({ name: "Đội Tím", rank: 1 });
    expect((await rpc(as("teacher"), "select public.contest_results_finalize($1)", [R.room])).error).toMatch(/contest_room_finalized/);
    await expect(db.su("update public.contest_results set data_sha256 = repeat('0', 64) where room_id = $1", [R.room])).rejects.toThrow(/contest_results_immutable/);
    await expect(db.su("delete from public.contest_results where room_id = $1", [R.room])).rejects.toThrow(/contest_results_immutable/);
    await expect(db.su("update public.contest_answers set points = 999 where room_id = $1", [R.room])).rejects.toThrow(/contest_room_finalized/);
    // Mã băm khớp dữ liệu (tính lại bằng Postgres – cùng cách chuẩn hoá jsonb)
    const [h] = await db.su<Json>("select encode(sha256(convert_to(data::text, 'UTF8')), 'hex') h from public.contest_results where room_id = $1", [R.room]);
    expect(h.h).toBe(row.data_sha256);
    expect(createHash("sha256").update("x").digest("hex")).toHaveLength(64);
  });

  it("báo cáo (Excel) cho giáo viên chủ phòng: từng người kèm mã HS + họ tên, từng câu, câu sai nhiều; học sinh / giáo viên khác không xem được", async () => {
    const rep = await one(as("teacher"), "select public.contest_room_report($1)", [R.room]);
    expect(rep.finalized.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(rep.people.find((p: Json) => p.login_code === "CT-KQ-12A1-01")).toMatchObject({ full_name: "Nguyễn Văn Một", team: "Đội Cam" });
    expect(rep.items.map((i: Json) => i.part)).toEqual([0, 1, 2, 3, 4]);
    expect(rep.answers.length).toBeGreaterThan(0);
    expect((await rpc(as("s1"), "select public.contest_room_report($1)", [R.room])).error).toMatch(/not staff/);
    expect((await rpc(as("teacher2"), "select public.contest_room_report($1)", [R.room])).error).toMatch(/contest_room_not_found/);
    // Học sinh xem bảng xếp hạng của phòng (không thông tin cá nhân)
    const my = await one(as("s1"), "select public.contest_my_standings($1, $2)", [R.room, R.dev.s1]);
    expect(my).toMatchObject({ finalized: true });
    expect(JSON.stringify(my)).not.toMatch(/CT-KQ|Nguyễn/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("đủ thiết bị tự kết thúc + máy chiếu", () => {
  it("mọi bạn xong phần mình → trận tự kết thúc", async () => {
    const R = await runningRoom("per_student", [{ name: "Đội Một" }, { name: "Đội Hai" }], [["s3", 1, 1], ["s4", 2, 1]]);
    for (const k of ["s3", "s4"]) {
      const st = await one(as(k), "select public.contest_next($1, $2)", [R.room, R.dev[k]]);
      await elapse(st.round.round_id, 5 + 2);
      await answer(k, st.round.round_id, R.dev[k], { choice: "b" });
      const after = await one(as(k), "select public.contest_next($1, $2)", [R.room, R.dev[k]]);
      expect(after.me.finished).toBe(true);
    }
    expect((await state("s3", R.room, R.dev.s3)).room.status).toBe("finished");
    const ev = await db.su<Json>("select target from public.contest_events where room_id = $1 and action = 'room.finish'", [R.room]);
    expect(ev).toEqual([{ target: { by: "auto" } }]);
  });

  it("máy chiếu: câu chung đang chạy – đề; lựa chọn chỉ sau khi hiện đáp án; đáp án đúng chỉ khi đã đóng; có bảng xếp hạng", async () => {
    const R = await runningRoom("per_team", [{ name: "Đội Đỏ", members: [U.s5] }, { name: "Đội Xanh", members: [U.s6] }], [["s5", 1, 1], ["s6", 2, 1]]);
    const token = await one(as("teacher"), "select public.contest_viewer_create($1, 2)", [R.room]);
    const view = () => one("anon", "select public.contest_viewer_state($1)", [token]);
    const r = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    const v1 = await view();
    expect(v1.round).toMatchObject({ part: 1, position: 1, prompt: "Câu 1", closed: false, options: null, correct: null });
    await elapse(r.round, 5 + 1);
    const v2 = await view();
    expect(v2.round.options.map((o: Json) => o.id)).toEqual(["a", "b"]);
    expect(v2.round.correct).toBeNull();
    await answer("s5", r.round, R.dev.s5, { choice: "b" });
    await answer("s6", r.round, R.dev.s6, { choice: "a" });
    const v3 = await view();
    expect(v3.round).toMatchObject({ closed: true, correct: "b", answered: 2, active: 2 });
    expect(v3.standings[0]).toMatchObject({ name: "Đội Đỏ", rank: 1 });
    expect(JSON.stringify(v3)).not.toMatch(/CT-KQ|login_code|full_name|explanation/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// GĐ8 (migration 021): bớt tin realtime – không báo cả phòng cho từng câu trả lời
describe("tin realtime khi trả lời (021)", () => {
  const msgs = async (room: string, after: string) =>
    (await db.su<Json>("select payload ->> 'what' w from realtime.messages where topic = $1 and inserted_at > $2::timestamp order by inserted_at", [`contest:${room}`, after])).map((x) => x.w);
  const mark = async () => (await db.su<Json>("select clock_timestamp()::timestamp::text t"))[0].t as string;

  it("ít thiết bị: đội đầu trả lời → không phát tin; đội cuối trả lời (câu đóng sớm) → đúng một tin 'round'", async () => {
    const R = await runningRoom("per_team", [{ name: "Đội Lam", members: [U.s7] }, { name: "Đội Lục", members: [U.s8] }], [["s7", 1, 1], ["s8", 2, 1]]);
    const r = await one(as("teacher"), "select public.contest_team_next($1)", [R.room]);
    await elapse(r.round, 5 + 1);
    const t0 = await mark();
    await answer("s7", r.round, R.dev.s7, { choice: "b" });
    expect(await msgs(R.room, t0)).toEqual([]);
    await answer("s8", r.round, R.dev.s8, { choice: "a" });
    expect(await msgs(R.room, t0)).toEqual(["round"]);
  });

  it("đủ thiết bị: trả lời câu của mình → không phát tin cho cả phòng", async () => {
    const R = await runningRoom("per_student", [{ name: "Đội Ba" }, { name: "Đội Bốn" }], [["s7", 1, 1], ["s8", 2, 1]]);
    const st = await one(as("s7"), "select public.contest_next($1, $2)", [R.room, R.dev.s7]);
    await elapse(st.round.round_id, 5 + 1);
    const t0 = await mark();
    expect((await answer("s7", st.round.round_id, R.dev.s7, { choice: "b" })).ok).toBe(true);
    expect(await msgs(R.room, t0)).toEqual([]);
    const [ix] = await db.su<Json>("select count(*)::int n from pg_indexes where indexname = 'contest_answers_round_idx'");
    expect(ix.n).toBe(1);
  });
});

// Dọn phòng hết hạn với phòng THẬT (có dòng nhật ký room.create): xoá được phòng, nhật ký vẫn giữ (không khoá ngoại)
describe("dọn phòng hết hạn có nhật ký", () => {
  it("phòng chờ hết hạn → xoá; nhật ký điều hành của phòng vẫn còn và vẫn không xoá được", async () => {
    const r = await one(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode: "per_student", title: "Phòng hết hạn", teams: [{ name: "Đội A" }, { name: "Đội B" }] })]);
    await db.su("update public.contest_rooms set expires_at = now() - interval '1 hour' where id = $1", [r.room_id]);
    await db.su("select public.contest_cleanup()");
    expect(await db.su<Json>("select id from public.contest_rooms where id = $1", [r.room_id])).toEqual([]);
    expect((await db.su<Json>("select action from public.contest_events where room_id = $1", [r.room_id])).map((x) => x.action)).toContain("room.create");
    await expect(db.su("delete from public.contest_events where room_id = $1", [r.room_id])).rejects.toThrow(/contest_events_append_only/);
  });
});
