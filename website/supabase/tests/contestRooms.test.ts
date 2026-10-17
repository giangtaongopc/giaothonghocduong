// CHẾ ĐỘ THI ĐẤU – Giai đoạn 4: phòng thi & bảo mật vào phòng (migration 017).
// Test chống vào phòng (đặc tả mục 15) + test bắt buộc B9 (yêu cầu 15/10/2026). Gọi thẳng hàm SQL như qua REST / RPC,
// kèm header IP như PostgREST. Dữ liệu THỬ (trường, học sinh, câu hỏi đều giả).
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
const S: Record<string, string> = {};
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const as = (k: string): Who => ({ id: U[k] });
const IP_SCHOOL = "113.161.10.20"; // cả trường dùng chung 1 IP (NAT)

async function rpc<T = Json>(who: Who, sql: string, params: unknown[] = [], ip = IP_SCHOOL): Promise<{ rows: T[]; error?: string }> {
  const r = await db.as<T>(who, sql, params, { headers: { "cf-connecting-ip": ip } });
  return { rows: r.rows ?? [], error: r.error };
}
async function one(who: Who, sql: string, params: unknown[] = [], ip = IP_SCHOOL): Promise<Json> {
  const r = await rpc(who, sql, params, ip);
  if (r.error) throw new Error(r.error);
  return Object.values(r.rows[0] as object)[0];
}
const join = (k: string, room: string, seat: string, device: string, ip = IP_SCHOOL) =>
  one(as(k), "select public.contest_join($1, $2, $3)", [room, seat, device], ip);
const state = (k: string, room: string, device: string) => one(as(k), "select public.contest_my_state($1, $2)", [room, device]);
const roomGet = (room: string, k = "teacher") => one(as(k), "select public.contest_room_get($1)", [room]);

/** Học sinh (tài khoản mã) của một trường. */
async function student(key: string, school: string, code: string, nick: string): Promise<void> {
  U[key] = await db.user(`${key}@hocsinh.invalid`, "student", nick);
  await db.su("update public.profiles set school_id = $2, login_code = $3, class_name = '12A1' where id = $1", [U[key], school, code]);
}

async function makeSet(owner: string): Promise<string> {
  const [set] = await db.su<{ id: string }>("insert into public.contest_sets (owner_id, title, status) values ($1, 'Bộ đề thử', 'ready') returning id", [owner]);
  await db.su(
    `insert into public.contest_set_items (set_id, part, position, question_id)
     select $1, q.part, 1, q.id from public.contest_questions q where q.prompt like 'Câu thử phần %'`,
    [set.id],
  );
  return set.id;
}

async function createRoom(mode: "per_student" | "per_team", teams: Json[], extra: Json = {}): Promise<{ room: string; code: string; seats: Json[] }> {
  const r = await one(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode, title: "Phòng thử", teams, ...extra })]);
  return { room: r.room_id, code: r.code, seats: r.seat_codes };
}

beforeAll(async () => {
  db = await TestDb.create();
  const [s1] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THPT Thử Một', 'JOIN-ONE') returning id");
  const [s2] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THPT Thử Hai', 'JOIN-TWO') returning id");
  S.school = s1.id;
  S.school2 = s2.id;
  U.teacher = await db.user("t1@x.vn", "teacher", "Cô Một");
  U.teacher2 = await db.user("t2@x.vn", "teacher", "Thầy Hai");
  await db.su("update public.profiles set school_id = $2 where id = $1", [U.teacher, S.school]);
  await db.su("update public.profiles set school_id = $2 where id = $1", [U.teacher2, S.school2]);
  for (let i = 1; i <= 20; i++) await student(`s${i}`, S.school, `CT-LM-12A1-${String(i).padStart(2, "0")}`, `Bạn số ${i}`);
  await student("outsider", S.school2, "CT-HA-12B1-01", "Bạn trường khác");
  U.plain = await db.user("plain@x.vn", "student", "Không mã HS"); // tài khoản thường, không phải tài khoản mã học sinh
  await db.su("update public.profiles set school_id = $2 where id = $1", [U.plain, S.school]);

  await db.su("set session_replication_role = replica");
  try {
    const q = (part: number, kind: string, extra: Json) =>
      db.su(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status)
         values ($1, $2, $3, $4, $5, 'Giải thích BÍ MẬT', '{"type":"law","document":"Văn bản thử","article":"Điều 1","excerpt":"Trích","checked_date":"2026-10-15","reviewer":"Cô"}', 'approved')`,
        [part, kind, `Câu thử phần ${part}`, JSON.stringify(extra.options), JSON.stringify(extra.answer)],
      );
    const choice = { options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], answer: { choice: "b" } };
    await q(1, "sign_full", choice);
    await q(2, "situation", choice);
    await q(3, "priority_order", { options: [{ id: "x", text: "X" }, { id: "y", text: "Y" }, { id: "z", text: "Z" }], answer: { levels: { x: 1, y: 2, z: 3 } } });
    await q(4, "safety_image", choice);
  } finally {
    await db.su("set session_replication_role = origin");
  }
  S.set = await makeSet(U.teacher);
}, 120_000);

// ---------------------------------------------------------------------------------------------------------------
describe("tạo phòng", () => {
  it("chỉ giáo viên tạo từ bộ đề SẴN SÀNG của mình; câu hỏi chép cố định vào phòng; mã chỗ 8 ký tự không gây nhầm", async () => {
    const r = await createRoom("per_student", [{ name: "Đội Đỏ" }, { name: "Đội Xanh" }]);
    expect(r.code).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    expect(r.seats).toHaveLength(8);
    for (const s of r.seats) expect(s.code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);
    expect(new Set(r.seats.map((s: Json) => s.code)).size).toBe(8);
    const items = await db.su<Json>("select part, answer from public.contest_room_items where room_id = $1 order by part", [r.room]);
    expect(items.map((i) => i.part)).toEqual([1, 2, 3, 4]);
    // Chỉ lưu bản băm (64 hex) – không lưu mã gốc
    const seats = await db.su<Json>("select token_hash from public.contest_seats where room_id = $1", [r.room]);
    for (const s of seats) expect(s.token_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(seats)).not.toContain(r.seats[0].code);
    // Học sinh / giáo viên khác không tạo, không xem được
    expect((await rpc(as("s1"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode: "per_student", teams: [{ name: "A1" }, { name: "B1" }] })])).error).toMatch(/not staff/);
    expect((await rpc(as("teacher2"), "select public.contest_room_get($1)", [r.room])).error).toMatch(/contest_room_not_found/);
    expect((await rpc(as("teacher2"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode: "per_student", teams: [{ name: "A1" }, { name: "B1" }] })])).error).toMatch(/contest_set_not_found/);
  });

  it("bộ đề nháp / chưa hợp lệ → không tạo phòng được", async () => {
    await db.su("update public.contest_sets set status = 'draft' where id = $1", [S.set]);
    expect((await rpc(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode: "per_student", teams: [{ name: "Đội A" }, { name: "Đội B" }] })])).error).toMatch(/contest_set_not_ready/);
    await db.su("update public.contest_sets set status = 'ready' where id = $1", [S.set]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("chống vào phòng (đặc tả mục 15)", () => {
  let R: { room: string; code: string; seats: Json[] };
  const dev: Record<string, string> = {};
  beforeAll(async () => {
    R = await createRoom("per_student", [{ name: "Đội Đỏ" }, { name: "Đội Xanh" }, { name: "Đội Vàng" }, { name: "Đội Lục" }]);
    for (let i = 1; i <= 20; i++) dev[`s${i}`] = randomUUID();
  });

  it("có link + mã phòng nhưng KHÔNG có mã chỗ → bị chặn; không thấy gì trong phòng", async () => {
    expect(await join("s1", R.code, "", dev.s1)).toMatchObject({ ok: false, error: "wrong_code" });
    expect(await state("s1", R.room, dev.s1)).toEqual({ server_now: expect.any(String), access: "none" });
    expect((await rpc(as("s1"), "select public.contest_ready($1, $2, true)", [R.room, dev.s1])).error).toMatch(/not allowed/);
    // Tài khoản không phải mã học sinh
    expect(await join("plain", R.code, R.seats[0].code, randomUUID())).toMatchObject({ ok: false, error: "not_student" });
  });

  it("vào đúng: tài khoản mã HS cùng trường + mã chỗ → phòng chờ; giáo viên cho vào", async () => {
    expect(await join("s1", R.code, R.seats[0].code, dev.s1)).toMatchObject({ ok: true, room_id: R.room, status: "pending" });
    expect(await state("s1", R.room, dev.s1)).toMatchObject({ access: "pending", me: { slot: 1, part: 1 } });
    const g = await roomGet(R.room);
    const seat = g.seats.find((s: Json) => s.status === "pending");
    // B1: giáo viên thấy mã HS + lớp + biệt danh + đội + chỗ để đối chiếu
    expect(seat.student).toMatchObject({ login_code: "CT-LM-12A1-01", class_name: "12A1", display_name: "Bạn số 1" });
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [R.room, seat.id]);
    expect(await state("s1", R.room, dev.s1)).toMatchObject({ access: "approved", me: { part: 1 } });
  });

  it("dùng lại mã chỗ đã có người nhận → bị chặn (mã chỉ dùng 1 lần)", async () => {
    expect(await join("s2", R.code, R.seats[0].code, dev.s2)).toMatchObject({ ok: false, error: "wrong_code" });
    // Chính chủ quét lại mã trên máy khác → phải dùng mã vào lại
    expect(await join("s1", R.code, R.seats[0].code, randomUUID())).toMatchObject({ ok: false, error: "need_rejoin" });
    // Chính chủ, cùng máy → vào lại ngay
    expect(await join("s1", R.code, R.seats[0].code, dev.s1)).toMatchObject({ ok: true });
  });

  it("B9 – học sinh trường khác có mã phòng + mã chỗ hợp lệ vẫn bị chặn", async () => {
    expect(await join("outsider", R.code, R.seats[1].code, randomUUID())).toMatchObject({ ok: false, error: "wrong_school" });
    expect(await state("outsider", R.room, randomUUID())).toMatchObject({ access: "none" });
    // Mã chỗ đó vẫn còn cho học sinh đúng trường
    expect(await join("s2", R.code, R.seats[1].code, dev.s2)).toMatchObject({ ok: true });
  });

  it("một tài khoản giữ tối đa một chỗ trong phòng", async () => {
    // s2 đã giữ chỗ 2 → mã chỗ 3 không lấy thêm được (trả về chỗ đang giữ), chỗ 3 vẫn trống
    expect(await join("s2", R.code, R.seats[2].code, dev.s2)).toMatchObject({ ok: true });
    const seats = (await roomGet(R.room)).seats;
    expect(seats.filter((s: Json) => s.student?.login_code === "CT-LM-12A1-02")).toHaveLength(1);
    expect(seats.find((s: Json) => s.id === R.seats[2].seat_id).status).toBe("open");
  });

  it("B9 – 16 tài khoản cùng 1 IP, 1 tài khoản nhập sai 5 lần: chỉ tài khoản đó bị chặn, 15 bạn còn lại vẫn vào được", async () => {
    for (let i = 0; i < 5; i++) expect(await join("s3", R.code, "SAIMA" + i, dev.s3)).toMatchObject({ ok: false, error: "wrong_code" });
    const blocked = await join("s3", R.code, R.seats[2].code, dev.s3);
    expect(blocked).toMatchObject({ ok: false, error: "rate_limited" });
    expect(blocked.wait_seconds).toBeGreaterThan(500);
    // 13 bạn còn lại cùng IP vẫn vào được 13 chỗ còn trống (s1, s2 đã có chỗ)
    const free = R.seats.slice(3); // 13 chỗ
    for (let i = 0; i < free.length; i++) {
      expect(await join(`s${i + 4}`, R.code, free[i].code, dev[`s${i + 4}`]), `s${i + 4}`).toMatchObject({ ok: true });
    }
    // Giáo viên thấy bạn bị chặn và gỡ chặn (ghi nhật ký) → vào được chỗ còn lại
    const g = await roomGet(R.room);
    expect(g.blocked.map((b: Json) => b.student.login_code)).toEqual(["CT-LM-12A1-03"]);
    await one(as("teacher"), "select public.contest_unblock($1, $2)", [R.room, U.s3]);
    expect(await join("s3", R.code, R.seats[2].code, dev.s3)).toMatchObject({ ok: true });
    const ev = await db.su<Json>("select action from public.contest_events where room_id = $1 and action = 'attempt.unblock'", [R.room]);
    expect(ev).toHaveLength(1);
  });

  it("dò mã phòng sai nhiều lần → bị giới hạn (theo tài khoản)", async () => {
    for (let i = 0; i < 5; i++) expect(await join("s17", "ZZZZZ" + i, "X", randomUUID())).toMatchObject({ error: "wrong_code" });
    expect(await join("s17", R.code, "X", randomUUID())).toMatchObject({ error: "rate_limited" });
    // Ngưỡng theo IP rất cao: IP khác dò 300 lần mới bị chặn (một tài khoản đã bị chặn từ lần thứ 6)
    const counts = await db.su<Json>("select count(*)::int n from public.contest_attempt_log where user_id = $1 and not ok", [U.s17]);
    expect(counts[0].n).toBe(5);
  });

  it("B9 – tải lại trang sau khi đã vào phòng: vào lại ngay, không cần giáo viên", async () => {
    const seat = (await roomGet(R.room)).seats.find((s: Json) => s.student?.login_code === "CT-LM-12A1-04");
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [R.room, seat.id]);
    for (let i = 0; i < 3; i++) expect(await state("s4", R.room, dev.s4)).toMatchObject({ access: "approved" });
    expect(await one(as("s4"), "select public.contest_heartbeat($1, $2)", [R.room, dev.s4])).toBeTruthy();
  });

  it("B9 – đổi sang máy khác: cần mã vào lại + giáo viên duyệt; máy cũ bị đẩy ra", async () => {
    const newDev = randomUUID();
    expect(await state("s4", R.room, newDev)).toMatchObject({ access: "other_device" });
    expect(await join("s4", R.code, "", newDev)).toMatchObject({ ok: false, error: "need_rejoin" });
    // Mã vào lại sai / chưa được cấp
    expect(await one(as("s4"), "select public.contest_rejoin($1, $2, $3)", [R.code, "ABCDEF", newDev])).toMatchObject({ ok: false, error: "wrong_code" });
    const seat = (await roomGet(R.room)).seats.find((s: Json) => s.student?.login_code === "CT-LM-12A1-04");
    const code = await one(as("teacher"), "select public.contest_seat_rejoin_code($1, $2)", [R.room, seat.id]);
    expect(code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/);
    // Tài khoản khác dùng mã vào lại của s4 → không được
    expect(await one(as("s5"), "select public.contest_rejoin($1, $2, $3)", [R.code, code, randomUUID()])).toMatchObject({ ok: false });
    expect(await one(as("s4"), "select public.contest_rejoin($1, $2, $3)", [R.code, code, newDev])).toMatchObject({ ok: true, status: "device_pending" });
    expect(await state("s4", R.room, newDev)).toMatchObject({ access: "device_pending" });
    expect(await state("s4", R.room, dev.s4)).toMatchObject({ access: "approved" }); // chưa xác nhận: máy cũ vẫn dùng
    // Mã vào lại dùng 1 lần
    expect(await one(as("s4"), "select public.contest_rejoin($1, $2, $3)", [R.code, code, randomUUID()])).toMatchObject({ ok: false, error: "wrong_code" });
    await one(as("teacher"), "select public.contest_seat_confirm_device($1, $2)", [R.room, seat.id]);
    expect(await state("s4", R.room, newDev)).toMatchObject({ access: "approved" });
    expect(await state("s4", R.room, dev.s4)).toMatchObject({ access: "other_device" });
    dev.s4 = newDev;
  });

  it("B9 – bị mời ra rồi dùng lại mã cũ: bị chặn; mã vào lại mất hiệu lực; tài khoản bị chặn khỏi phòng", async () => {
    const seat = (await roomGet(R.room)).seats.find((s: Json) => s.student?.login_code === "CT-LM-12A1-05");
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [R.room, seat.id]);
    const rejoin = await one(as("teacher"), "select public.contest_seat_rejoin_code($1, $2)", [R.room, seat.id]);
    expect((await rpc(as("teacher"), "select public.contest_seat_remove($1, $2, '')", [R.room, seat.id])).error).toMatch(/contest_reason_required/);
    await one(as("teacher"), "select public.contest_seat_remove($1, $2, 'Không đúng người')", [R.room, seat.id]);
    expect(await state("s5", R.room, dev.s5)).toMatchObject({ access: "removed" });
    const oldCode = R.seats.find((s: Json) => s.seat_id === seat.id).code;
    expect(await join("s5", R.code, oldCode, dev.s5)).toMatchObject({ ok: false, error: "banned" });
    expect(await one(as("s5"), "select public.contest_rejoin($1, $2, $3)", [R.code, rejoin, randomUUID()])).toMatchObject({ ok: false, error: "banned" });
    // Mã cũ cũng không dùng được cho người khác; cấp lại mã → chỗ mở cho bạn khác
    expect(await join("s18", R.code, oldCode, dev.s18)).toMatchObject({ ok: false, error: "wrong_code" });
    const [fresh] = await one(as("teacher"), "select public.contest_seat_reissue($1, $2)", [R.room, seat.id]);
    expect(await join("s18", R.code, fresh.code, dev.s18)).toMatchObject({ ok: true });
    expect((await roomGet(R.room)).banned.map((b: Json) => b.student.login_code)).toEqual(["CT-LM-12A1-05"]);
  });

  it("cổng sẵn sàng + bỏ qua người vắng (bắt buộc lý do) → bắt đầu", async () => {
    expect((await rpc(as("teacher"), "select public.contest_start($1)", [R.room])).error).toMatch(/contest_gate_not_ready/);
    await one(as("s1"), "select public.contest_ready($1, $2, true)", [R.room, dev.s1]);
    expect((await rpc(as("teacher"), "select public.contest_skip_absent($1, '  ')", [R.room])).error).toMatch(/contest_reason_required/);
    expect(await one(as("teacher"), "select public.contest_skip_absent($1, 'Vắng, ốm')", [R.room])).toBe(15);
    const startAt = await one(as("teacher"), "select public.contest_start($1)", [R.room]);
    expect(Date.parse(startAt)).toBeGreaterThan(Date.now());
    const st = await state("s1", R.room, dev.s1);
    expect(st.room).toMatchObject({ status: "running", locked: true });
    expect(st.me.skipped).toBe(false);
    // Người đã có chỗ vẫn vào lại được (cùng máy)
    expect(await join("s1", R.code, "", dev.s1)).toMatchObject({ ok: true });
    const ev = await db.su<Json>("select action, reason from public.contest_events where room_id = $1 and action in ('gate.skip', 'room.start') order by id", [R.room]);
    expect(ev).toEqual([{ action: "gate.skip", reason: "Vắng, ốm" }, { action: "room.start", reason: null }]);
  });

  it("vào sau khi phòng khoá → bị chặn, kể cả mã chỗ HỢP LỆ CHƯA DÙNG", async () => {
    const r = await createRoom("per_student", [{ name: "Đội Một" }, { name: "Đội Hai" }]);
    const d = randomUUID();
    await join("s6", r.code, r.seats[0].code, d);
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [r.room, r.seats[0].seat_id]);
    await one(as("s6"), "select public.contest_ready($1, $2, true)", [r.room, d]);
    // Trước khi khoá: mã chỗ 2 hợp lệ (đã thử ở phòng khác: đúng trường + đúng mã là vào được)
    await one(as("teacher"), "select public.contest_skip_absent($1, 'Chỉ thi thử 1 bạn')", [r.room]);
    await one(as("teacher"), "select public.contest_start($1)", [r.room]);
    expect(await join("s7", r.code, r.seats[1].code, randomUUID())).toMatchObject({ ok: false, error: "room_locked" });
    // Mã chỗ chưa dùng bị xoá khi khoá (không còn bản băm nào cho chỗ trống)
    const left = await db.su<Json>("select count(*)::int n from public.contest_seats where room_id = $1 and token_hash is not null", [r.room]);
    expect(left[0].n).toBe(0);
    // Giáo viên cũng không cấp lại mã chỗ sau khi khoá
    expect((await rpc(as("teacher"), "select public.contest_seat_reissue($1, $2)", [r.room, r.seats[1].seat_id])).error).toMatch(/contest_room_locked/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("nhận chỗ – không tranh chấp", () => {
  it("nhận chỗ là MỘT câu UPDATE có điều kiện: người thứ hai nhận cùng chỗ bị từ chối; một tài khoản không giữ 2 chỗ", async () => {
    const r = await createRoom("per_student", [{ name: "Đội Một" }, { name: "Đội Hai" }]);
    const hash = await db.su<Json>("select public.contest_hash('seat', $1) h", [r.seats[0].code]);
    const take = (user: string, seat: string, h: string) =>
      db.su<Json>("select public.contest_seat_take($1, $2, $3, $4, 'Bạn', false) id", [seat, h, user, randomUUID()]);
    expect((await take(U.s1, r.seats[0].seat_id, hash[0].h))[0].id).toBe(r.seats[0].seat_id);
    expect((await take(U.s2, r.seats[0].seat_id, hash[0].h))[0].id).toBeNull();
    // Cùng tài khoản nhận thêm chỗ thứ 2 → unique (phòng, tài khoản) chặn
    const h2 = await db.su<Json>("select public.contest_hash('seat', $1) h", [r.seats[1].code]);
    expect((await take(U.s1, r.seats[1].seat_id, h2[0].h))[0].id).toBeNull();
    // Học sinh không gọi thẳng hàm nhận chỗ được
    expect((await rpc(as("s3"), "select public.contest_seat_take($1, $2, $3, $4, 'x', true)", [r.seats[1].seat_id, h2[0].h, U.s3, randomUUID()])).error).toMatch(/permission denied/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("máy chiếu (B7)", () => {
  it("mã xem riêng: chỉ bảng điểm + biệt danh + tên đội; không vào phòng chờ được; không đáp án; huỷ được", async () => {
    const r = await createRoom("per_student", [{ name: "Đội Một" }, { name: "Đội Hai" }]);
    const d = randomUUID();
    await join("s20", r.code, r.seats[0].code, d);
    const token = await one(as("teacher"), "select public.contest_viewer_create($1, 6)", [r.room]);
    expect(token).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{24}$/);
    const v = await one("anon", "select public.contest_viewer_state($1)", [token]);
    expect(v).toMatchObject({ ok: true, room: { title: "Phòng thử" } });
    expect(v.teams.map((t: Json) => t.name)).toEqual(["Đội Một", "Đội Hai"]);
    const text = JSON.stringify(v);
    // "answered" (số câu đã làm) được phép; khoá "answer" (đáp án) / "correct" thì không
    for (const leak of ['"answer":', "explanation", "login_code", "full_name", "CT-LM", "BÍ MẬT", "code"]) expect(text).not.toContain(leak);
    expect(v.round).toBeNull(); // phòng đủ thiết bị: không có câu chung → không có đề / đáp án nào trên máy chiếu
    // Mã xem không dùng làm mã chỗ / mã vào lại được
    expect(await join("s19", r.code, token, randomUUID())).toMatchObject({ ok: false, error: "wrong_code" });
    expect(await one(as("s20"), "select public.contest_rejoin($1, $2, $3)", [r.code, token, randomUUID()])).toMatchObject({ ok: false });
    // Huỷ → hết xem được
    const vid = (await roomGet(r.room)).viewers[0].id;
    await one(as("teacher"), "select public.contest_viewer_revoke($1, $2)", [r.room, vid]);
    expect(await one("anon", "select public.contest_viewer_state($1)", [token])).toMatchObject({ ok: false, error: "invalid" });
    expect(await one("anon", "select public.contest_server_time()")).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("phòng ít thiết bị (B2)", () => {
  it("máy đội: chỉ thành viên đội; 'Ai thi phần này?'; mỗi bạn một phần; điểm mỗi phần ghi đúng thành viên được chọn", async () => {
    const r = await createRoom("per_team", [
      { name: "Đội Cam", members: [U.s1, U.s2, U.s3, U.s4] },
      { name: "Đội Tím", members: [U.s5, U.s6, U.s7, U.s8] },
    ]);
    // Thành viên trùng / học sinh trường khác → từ chối
    expect((await rpc(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode: "per_team", teams: [{ name: "Đội X", members: [U.s1] }, { name: "Đội Y", members: [U.s1] }] })])).error).toMatch(/contest_member_duplicate/);
    expect((await rpc(as("teacher"), "select public.contest_room_create($1::jsonb)", [JSON.stringify({ set_id: S.set, mode: "per_team", teams: [{ name: "Đội X", members: [U.outsider] }, { name: "Đội Y", members: [U.s9] }] })])).error).toMatch(/contest_member_not_in_school/);
    const cam = r.seats.find((s: Json) => s.team_idx === 1);
    // Bạn không thuộc đội Cam cầm mã máy đội Cam → từ chối
    expect(await join("s9", r.code, cam.code, randomUUID())).toMatchObject({ ok: false, error: "not_team_member" });
    const d = randomUUID();
    expect(await join("s1", r.code, cam.code, d)).toMatchObject({ ok: true });
    const g = await roomGet(r.room);
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [r.room, cam.seat_id]);
    // Chưa chọn người thi phần 1 → chưa sẵn sàng được
    expect((await rpc(as("s1"), "select public.contest_ready($1, $2, true)", [r.room, d])).error).toMatch(/contest_member_missing/);
    const camTeam = g.teams.find((t: Json) => t.idx === 1);
    const m2 = camTeam.members.find((m: Json) => m.student.login_code === "CT-LM-12A1-02");
    const m3 = camTeam.members.find((m: Json) => m.student.login_code === "CT-LM-12A1-03");
    await one(as("s1"), "select public.contest_choose_member($1, $2, $3)", [r.room, d, m2.id]);
    // Máy đội chỉ thấy biệt danh đội mình (không mã HS / họ tên)
    const st = await state("s1", r.room, d);
    expect(st.roster.find((m: Json) => m.id === m2.id)).toMatchObject({ part: 1, nickname: "Bạn số 2" });
    expect(JSON.stringify(st)).not.toMatch(/CT-LM|login_code|full_name/);
    // Giáo viên sửa: bạn 3 thi phần 2 (thấy và sửa được)
    await one(as("teacher"), "select public.contest_member_set_part($1, $2, 2::smallint)", [r.room, m3.id]);
    await one(as("s1"), "select public.contest_ready($1, $2, true)", [r.room, d]);

    // Giả lập câu trả lời (giai đoạn 5 ghi qua hàm server): phần 1 → bạn 2, phần 2 → bạn 3
    const items = await db.su<Json>("select id, part from public.contest_room_items where room_id = $1 and part in (1, 2) order by part", [r.room]);
    for (const it of items) {
      const [rd] = await db.su<Json>(
        "insert into public.contest_rounds (room_id, item_id, read_at, revealed_at, deadline_at, closed_at) values ($1, $2, now() - interval '60 s', now() - interval '50 s', now() - interval '10 s', now() - interval '5 s') returning id",
        [r.room, it.id],
      );
      await db.su(
        "insert into public.contest_answers (room_id, round_id, item_id, seat_id, idem_key, response, received_at, elapsed_ms, is_correct, points) values ($1, $2, $3, $4, gen_random_uuid(), '{}', now(), 1000, true, $5)",
        [r.room, rd.id, it.id, cam.seat_id, it.part === 1 ? 80 : 60],
      );
    }
    const g2 = await roomGet(r.room);
    const members = g2.teams.find((t: Json) => t.idx === 1).members;
    expect(members.find((m: Json) => m.id === m2.id)).toMatchObject({ part: 1, points: 80 });
    expect(members.find((m: Json) => m.id === m3.id)).toMatchObject({ part: 2, points: 60 });
    // Phần đã có câu trả lời → không đổi người được
    expect((await rpc(as("teacher"), "select public.contest_member_set_part($1, $2, 1::smallint)", [r.room, m3.id])).error).toMatch(/contest_part_started/);
    // Phần chưa chọn người → câu trả lời bị chặn (không ghi nhầm người)
    const [p4] = await db.su<Json>("select id from public.contest_room_items where room_id = $1 and part = 4", [r.room]);
    const [rd4] = await db.su<Json>("insert into public.contest_rounds (room_id, item_id, read_at, revealed_at, deadline_at) values ($1, $2, now(), now() + interval '1 s', now() + interval '60 s') returning id", [r.room, p4.id]);
    await expect(db.su("insert into public.contest_answers (room_id, round_id, item_id, seat_id, idem_key, response, received_at, elapsed_ms, is_correct, points) values ($1, $2, $3, $4, gen_random_uuid(), '{}', now(), 1, true, 1)", [r.room, rd4.id, p4.id, cam.seat_id])).rejects.toThrow(/contest_member_missing/);
  });

  it("bỏ qua người vắng ở phòng ít thiết bị = bỏ qua CẢ ĐỘI ở phần đó", async () => {
    const r = await createRoom("per_team", [{ name: "Đội Cam", members: [U.s10] }, { name: "Đội Tím", members: [U.s11] }]);
    const d = randomUUID();
    const cam = r.seats.find((s: Json) => s.team_idx === 1);
    await join("s10", r.code, cam.code, d);
    await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [r.room, cam.seat_id]);
    const m = (await state("s10", r.room, d)).roster[0];
    await one(as("s10"), "select public.contest_choose_member($1, $2, $3)", [r.room, d, m.id]);
    await one(as("s10"), "select public.contest_ready($1, $2, true)", [r.room, d]);
    expect(await one(as("teacher"), "select public.contest_skip_absent($1, 'Đội Tím vắng')", [r.room])).toBe(1);
    const skips = (await roomGet(r.room)).skips;
    expect(skips).toEqual([expect.objectContaining({ seat_id: null, part: 1, reason: "Đội Tím vắng" })]);
    expect(await one(as("teacher"), "select public.contest_start($1)", [r.room])).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("họ tên thật (B1) & RLS", () => {
  it("giáo viên của trường lưu họ tên; giáo viên trường khác không; học sinh không đọc được", async () => {
    await one(as("teacher"), "select public.set_student_full_names($1, $2::jsonb)", [S.school, JSON.stringify([{ user_id: U.s1, full_name: "Nguyễn Văn An" }])]);
    expect((await rpc(as("teacher2"), "select public.set_student_full_names($1, $2::jsonb)", [S.school, JSON.stringify([{ user_id: U.s1, full_name: "Đổi tên" }])])).error).toMatch(/not allowed/);
    expect((await rpc(as("teacher"), "select public.set_student_full_names($1, $2::jsonb)", [S.school, JSON.stringify([{ user_id: U.outsider, full_name: "Trường khác" }])])).error).toMatch(/student_not_in_school/);
    const list = await rpc<Json>(as("teacher"), "select * from public.list_school_students($1)", [S.school]);
    expect(list.rows.find((x) => x.login_code === "CT-LM-12A1-01").full_name).toBe("Nguyễn Văn An");
    expect((await rpc(as("s2"), "select * from public.list_school_students($1)", [S.school])).error).toMatch(/not allowed/);
    // Phòng chờ của giáo viên hiện họ tên thật
    const r = await createRoom("per_student", [{ name: "Đội Một" }, { name: "Đội Hai" }]);
    await join("s1", r.code, r.seats[0].code, randomUUID());
    const seat = (await roomGet(r.room)).seats.find((s: Json) => s.status === "pending");
    expect(seat.student).toMatchObject({ login_code: "CT-LM-12A1-01", full_name: "Nguyễn Văn An", class_name: "12A1" });
  });

  it("B9 – học sinh không đọc được danh sách chỗ, mã băm, họ tên của người khác qua API", async () => {
    for (const t of ["contest_seats", "student_names", "contest_room_bans", "contest_skips", "contest_attempt_log", "contest_viewer_tokens", "contest_team_members"]) {
      expect((await rpc(as("s2"), `select * from public.${t}`)).error, t).toMatch(/permission denied/);
    }
    const r = await createRoom("per_student", [{ name: "Đội Một" }, { name: "Đội Hai" }]);
    expect((await rpc(as("s2"), "select public.contest_room_get($1)", [r.room])).error).toMatch(/not staff/);
    expect((await rpc(as("s2"), "select public.contest_room_list()")).error).toMatch(/not staff/);
    const d1 = randomUUID();
    const d2 = randomUUID();
    await join("s1", r.code, r.seats[0].code, d1);
    await join("s2", r.code, r.seats[1].code, d2);
    for (const s of (await roomGet(r.room)).seats.filter((x: Json) => x.status === "pending")) {
      await one(as("teacher"), "select public.contest_seat_decide($1, $2, true)", [r.room, s.id]);
    }
    const st = await state("s2", r.room, d2);
    const text = JSON.stringify(st);
    for (const leak of ["Nguyễn Văn An", "CT-LM", "login_code", "full_name", "token", "hash", "device"]) expect(text, leak).not.toContain(leak);
    // Đồng đội chỉ thấy biệt danh
    expect(st.roster.map((x: Json) => x.nickname).sort()).toEqual(["Bạn số 1", "Bạn số 2"]);
  });
});
