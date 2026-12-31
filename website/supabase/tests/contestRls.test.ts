// CHẾ ĐỘ THI ĐẤU – nghiệm thu Giai đoạn 1 (đặc tả mục 15, test SQL/RLS):
//   học sinh KHÔNG đọc được đáp án trước khi câu đóng, KHÔNG đọc kho đề, KHÔNG đọc dữ liệu đội khác,
//   KHÔNG tự ghi điểm. Kèm: kênh realtime, nhật ký điều hành, kết quả chốt bất biến, dọn phòng hết hạn.
// Chạy migration thật (001 → mới nhất) trên PGlite, gọi như client qua API (role authenticated + JWT).
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, readMigration, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
const DEV: Record<string, string> = {};
const SEAT: Record<string, string> = {};
let R1 = ""; // phòng "đủ thiết bị" (per_student)
let R2 = ""; // phòng "ít thiết bị" (per_team)
let RED = "";
let BLUE = "";
const ITEM: Record<string, string> = {};

// Chuỗi "bí mật" gắn vào đáp án / giải thích / căn cứ / hình nguyên biển: dò xem có lọt ra máy học sinh không
const SECRET = { answer: "DAP-AN-BI-MAT", explain: "GIAI-THICH-BI-MAT", excerpt: "TRICH-DOAN-BI-MAT", full: "contest/signs/nguyen-bien-bi-mat.svg" };

const TABLES = [
  "contest_tags", "contest_media", "contest_signs", "contest_questions", "contest_revisions", "contest_sets",
  "contest_set_items", "contest_rooms", "contest_teams", "contest_seats", "contest_team_members", "contest_room_items",
  "contest_rounds", "contest_answers", "contest_pauses", "contest_events", "contest_results", "contest_viewer_tokens",
  "contest_attempt_log",
  // 017 – phòng thi: tài khoản bị mời ra khỏi phòng, bỏ qua người vắng
  "contest_room_bans", "contest_skips",
];

const me = (k: string, aal: "aal1" | "aal2" = "aal1"): Who => ({ id: U[k], aal });

async function call<T>(who: Who, sql: string, params: unknown[] = []): Promise<T> {
  const r = await db.as<{ v: T }>(who, sql, params);
  if (r.error) throw new Error(r.error);
  return r.rows![0].v;
}

type Json = any;

const state = (k: string, room = R1, device = DEV[k]): Promise<Json> =>
  call<Json>(me(k), "select public.contest_my_state($1, $2) as v", [room, device]);

/** Lượt câu hỏi mới, mốc thời gian tính theo giây so với lúc này (giờ server). */
async function round(item: string, seat: string | null, read: number, reveal: number, deadline: number, extra = ""): Promise<string> {
  const [r] = await db.su<{ id: string }>(
    `insert into public.contest_rounds (room_id, item_id, seat_id, read_at, revealed_at, deadline_at ${extra ? ", piece_order" : ""})
     select i.room_id, i.id, $2, now() + make_interval(secs => $3), now() + make_interval(secs => $4), now() + make_interval(secs => $5)
            ${extra ? `, ${extra}` : ""}
     from public.contest_room_items i where i.id = $1 returning id`,
    [item, seat, read, reveal, deadline],
  );
  return r.id;
}

async function answer(roundId: string, seat: string, correct: boolean, points: number | null): Promise<void> {
  await db.su(
    `insert into public.contest_answers (room_id, round_id, item_id, seat_id, idem_key, response, received_at, elapsed_ms, is_correct, points)
     select r.room_id, r.id, r.item_id, $2, gen_random_uuid(), '{"choice":"c"}', now(), 4200, $3, $4
     from public.contest_rounds r where r.id = $1`,
    [roundId, seat, correct, points],
  );
}

const leaks = (v: unknown) => {
  const s = JSON.stringify(v);
  return [SECRET.answer, SECRET.explain, SECRET.excerpt, SECRET.full].filter((x) => s.includes(x));
};

async function item(room: string, part: number, pos: number, kind: string, extra: Record<string, unknown> = {}): Promise<string> {
  const content = {
    prompt: `Đề câu ${part}.${pos}`,
    media: { kind: "image", storage: "bundle", path: `contest/p${part}/cau-${pos}.webp` },
    options: ["a", "b", "c", "d"].map((id) => ({ id, text: `Lựa chọn ${id}` })),
    ...extra,
  };
  const [r] = await db.su<{ id: string }>(
    `insert into public.contest_room_items (room_id, part, position, kind, scoring, content, answer, explanation, basis,
                                            read_sec, answer_sec, max_points, piece_sec)
     values ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9::jsonb, 5, 60, 100, $10) returning id`,
    [
      room, part, pos, kind, kind.startsWith("priority") ? "rank" : "speed", JSON.stringify(content),
      JSON.stringify({ choice: "c", note: SECRET.answer }), SECRET.explain,
      JSON.stringify({ type: "law", document: "Văn bản thử", article: "Điều 1", excerpt: SECRET.excerpt, reviewer: "Cô thử" }),
      kind === "sign_puzzle" ? 10 : null,
    ],
  );
  return r.id;
}

beforeAll(async () => {
  db = await TestDb.create();
  U.sa = await db.user("sa@x.vn", "super_admin", "Siêu quản trị");
  U.adm = await db.user("adm@x.vn", "admin", "Quản trị kho");
  U.adm2 = await db.user("adm2@x.vn", "admin", "Quản trị khác");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{contest_bank,contest_review,audit_log}'), ($2, '{overview,scores}')", [U.adm, U.adm2]);
  U.tA = await db.user("ta@x.vn", "teacher", "Cô An");
  U.tB = await db.user("tb@x.vn", "teacher", "Thầy Bình");
  for (const k of ["red1", "red2", "red3", "red4", "blue1", "bluePending", "outsider", "teamA", "teamB"]) {
    U[k] = await db.user(`${k.toLowerCase()}@hocsinh.invalid`, "student", `Bạn ${k}`);
    DEV[k] = randomUUID();
  }

  // ---- Phòng 1: đủ thiết bị, đang chạy
  [{ id: R1 }] = await db.su<{ id: string }>(
    "insert into public.contest_rooms (owner_id, title, mode, status, code, locked_at, started_at) values ($1, 'Trận thử 1', 'per_student', 'running', 'ABC234', now(), now()) returning id",
    [U.tA],
  );
  [{ id: RED }] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 1, 'Đội Đỏ', 'red') returning id", [R1]);
  [{ id: BLUE }] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 2, 'Đội Lam', 'blue') returning id", [R1]);
  const seat = async (k: string, team: string, slot: number, part: number | null, status = "approved", room = R1) => {
    const [s] = await db.su<{ id: string }>(
      `insert into public.contest_seats (room_id, team_id, slot, part, user_id, nickname, status, claimed_at, device_id)
       values ($1, $2, $3, $4, $5, $6, $7, now(), $8) returning id`,
      [room, team, slot, part, U[k], `Nick ${k}`.slice(0, 24), status, DEV[k]],
    );
    SEAT[k] = s.id;
  };
  await seat("red1", RED, 1, 1);
  await seat("red2", RED, 2, 2);
  await seat("red3", RED, 3, 3);
  await seat("red4", RED, 4, 4);
  await seat("blue1", BLUE, 1, 1);
  await seat("bluePending", BLUE, 2, 2, "pending");
  ITEM.p1 = await item(R1, 1, 1, "sign_full");
  ITEM.puzzle = await item(R1, 1, 2, "sign_puzzle", {
    media: undefined,
    tiles: [1, 2, 3, 4].map((n) => ({ kind: "image", storage: "bundle", path: `contest/tiles/manh-${n}.svg` })),
    full_image: { kind: "image", storage: "bundle", path: SECRET.full },
  });
  ITEM.p2 = await item(R1, 2, 1, "situation");
  ITEM.p3 = await item(R1, 3, 1, "priority_order", {
    options: ["x1", "x2", "x3"].map((id) => ({ id, text: `Xe ${id}` })),
  });

  // ---- Phòng 2: ít thiết bị (mỗi đội 1 máy), câu chạy đồng bộ
  [{ id: R2 }] = await db.su<{ id: string }>(
    "insert into public.contest_rooms (owner_id, title, mode, status, locked_at, started_at, current_part) values ($1, 'Trận thử 2', 'per_team', 'running', now(), now(), 1) returning id",
    [U.tA],
  );
  const [{ id: TA }] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 1, 'Đội Cam', 'orange') returning id", [R2]);
  const [{ id: TB }] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 2, 'Đội Tím', 'purple') returning id", [R2]);
  await seat("teamA", TA, 1, null, "approved", R2);
  await seat("teamB", TB, 1, null, "approved", R2);
  await db.su(
    "insert into public.contest_team_members (room_id, team_id, part, nickname) values ($1, $2, 1, 'Cam Một'), ($1, $2, 2, 'Cam Hai'), ($1, $3, 1, 'Tím Một')",
    [R2, TA, TB],
  );
  ITEM.shared = await item(R2, 1, 1, "sign_full");
  await db.su("update public.contest_rooms set current_item_id = $2 where id = $1", [R2, ITEM.shared]);
}, 120_000);

// ---------------------------------------------------------------------------------------------------------------
describe("không đọc / ghi trực tiếp bảng nào (mọi truy cập qua hàm server)", () => {
  it("mọi bảng thi đấu bật RLS và anon/authenticated không có quyền nào", async () => {
    const rows = await db.su<{ t: string; rls: boolean; auth: boolean; anon: boolean; service: boolean }>(
      `select c.relname as t, c.relrowsecurity as rls,
              has_table_privilege('authenticated', c.oid, 'select,insert,update,delete,truncate,references,trigger') as auth,
              has_table_privilege('anon', c.oid, 'select,insert,update,delete,truncate,references,trigger') as anon,
              has_table_privilege('service_role', c.oid, 'select,insert,update,delete') as service
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'contest%' order by 1`,
    );
    expect(rows.map((r) => r.t).sort()).toEqual([...TABLES].sort());
    for (const r of rows) expect(r, r.t).toMatchObject({ rls: true, auth: false, anon: false, service: true });
  });

  it("học sinh, giáo viên, khách: select / insert / delete trực tiếp đều bị từ chối", async () => {
    for (const who of [me("red1"), me("tA"), "anon" as Who]) {
      for (const t of TABLES) {
        for (const sql of [`select * from public.${t} limit 1`, `insert into public.${t} default values`, `delete from public.${t}`]) {
          const r = await db.as(who, sql);
          expect(r.error, `${JSON.stringify(who)}: ${sql}`).toMatch(/permission denied/);
        }
      }
    }
  });

  it("KHÔNG tự ghi điểm: sửa điểm, đúng/sai, thời gian, trạng thái phòng / chỗ ngồi, kết quả chốt → bị chặn", async () => {
    const attempts = [
      "update public.contest_answers set points = 1000, is_correct = true",
      "update public.contest_rounds set deadline_at = now() + interval '1 hour'",
      "update public.contest_seats set status = 'approved'",
      "update public.contest_rooms set status = 'finished'",
      `insert into public.contest_answers (room_id, round_id, item_id, seat_id, idem_key, response, received_at, elapsed_ms, is_correct, points)
       values ('${R1}', gen_random_uuid(), '${ITEM.p1}', '${randomUUID()}', gen_random_uuid(), '{}', now(), 0, true, 1000)`,
      `insert into public.contest_results (room_id, data, data_sha256) values ('${R1}', '{}', '${"0".repeat(64)}')`,
    ];
    for (const sql of attempts) {
      const r = await db.as(me("red1"), sql);
      expect(r.error, sql).toMatch(/permission denied/);
    }
  });

  it("chỉ đúng các hàm được mở cho client; khách (anon) không gọi được hàm thi đấu nào", async () => {
    const rows = await db.su<{ sig: string; auth: boolean; anon: boolean }>(
      `select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig,
              has_function_privilege('authenticated', p.oid, 'execute') as auth,
              has_function_privilege('anon', p.oid, 'execute') as anon
       from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and (p.proname like 'contest%' or p.proname like 'admin_contest%'
                                       or p.proname in ('text_is_clean', 'session_is_aal2'))`,
    );
    // 017: chỉ máy chiếu (mã xem riêng) và đồng hồ server – không đăng nhập
    expect(rows.filter((r) => r.anon).map((r) => r.sig).sort()).toEqual(["contest_server_time()", "contest_viewer_state(p_token text)"]);
    expect(rows.filter((r) => r.auth).map((r) => r.sig.replace(/\(.*/, "")).sort()).toEqual(
      [
        "admin_contest_events", "contest_basis_problems", "contest_can_listen", "contest_get_round", "contest_my_state",
        "contest_nickname_ok", "contest_plain_ok", "contest_prose_ok", "contest_room_events", "text_is_clean",
        // 013 – kho nội dung: mọi hàm admin_contest_* tự kiểm tra quyền + đăng nhập 2 lớp (contestBank.test.ts)
        "contest_my_admin", "contest_require", "admin_contest_tags", "admin_contest_save_tag", "admin_contest_delete_tag",
        "admin_contest_media", "admin_contest_update_media", "admin_contest_delete_media", "admin_contest_signs",
        "admin_contest_save_sign", "admin_contest_questions", "admin_contest_save_question", "admin_contest_set_status",
        "admin_contest_revisions", "admin_contest_scan", "admin_contest_counts", "admin_contest_preview", "admin_contest_import",
        // 014 – bộ đề: mọi hàm tự kiểm tra tài khoản giáo viên / quản trị + chủ bộ đề (contestSets.test.ts)
        "contest_teacher_tags", "contest_teacher_counts", "contest_teacher_bank", "contest_teacher_preview", "contest_set_list",
        "contest_set_get", "contest_set_save", "contest_set_delete", "contest_set_copy", "contest_set_random",
        "contest_set_suggest", "contest_staff_media_ids",
        // 017 – phòng thi: giáo viên chủ phòng (contest_room_owned) / học sinh trong phòng (contest_my_seat) – contestRooms.test.ts
        "contest_room_create", "contest_room_list", "contest_room_get", "contest_seat_reissue", "contest_seat_decide",
        "contest_seat_remove", "contest_seat_rejoin_code", "contest_seat_confirm_device", "contest_seat_set_part",
        "contest_member_set_part", "contest_unblock", "contest_room_new_code", "contest_viewer_create", "contest_viewer_revoke",
        "contest_skip_absent", "contest_start", "contest_room_cancel", "contest_join", "contest_rejoin", "contest_heartbeat",
        "contest_ready", "contest_choose_member", "contest_room_media_ids", "contest_viewer_state", "contest_server_time",
        // 018 – chạy câu hỏi: học sinh (chỗ đã duyệt + đúng máy) / giáo viên chủ phòng – contestPlay.test.ts
        "contest_next", "contest_answer", "contest_round_media_ids", "contest_team_next", "contest_part_start",
        "contest_round_close", "contest_round_extend", "contest_round_retry", "contest_pause", "contest_resume",
        "contest_room_finish", "contest_room_play",
        // 019 – biển 4 mảnh từ bộ 600 (quyền kho đề + 2 lớp)
        "admin_contest_puzzle_candidates", "admin_contest_make_puzzle",
        // 020 – xếp hạng, câu hỏi phụ, chốt kết quả, báo cáo (giáo viên chủ phòng); bảng xếp hạng cho học sinh trong phòng
        "contest_tiebreak_start", "contest_my_standings", "contest_room_standings", "contest_results_finalize", "contest_room_report",
      ].sort(),
    );
    const r = await db.as("anon", "select public.contest_my_state($1, $2)", [R1, randomUUID()]);
    expect(r.error).toMatch(/permission denied/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("KHÔNG đọc kho đề", () => {
  it("học sinh và giáo viên không đọc được câu hỏi, biển báo, media, lịch sử sửa, bộ đề", async () => {
    for (const k of ["red1", "tA"]) {
      for (const t of ["contest_questions", "contest_signs", "contest_media", "contest_revisions", "contest_sets", "contest_set_items", "contest_room_items"]) {
        const r = await db.as(me(k), `select count(*) from public.${t}`);
        expect(r.error, `${k} → ${t}`).toMatch(/permission denied/);
      }
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("KHÔNG đọc được đáp án trước khi câu đóng – phòng đủ thiết bị", () => {
  it("pha đọc đề: có đề + hình, CHƯA có 4 khối đáp án, không có đáp án / giải thích / căn cứ", async () => {
    await round(ITEM.p1, SEAT.red1, -1, 10, 70);
    const s = await state("red1");
    expect(s.access).toBe("approved");
    expect(s.round).toMatchObject({ phase: "reading", prompt: "Đề câu 1.1", kind: "sign_full" });
    expect(s.round.media.path).toBe("contest/p1/cau-1.webp");
    expect(s.round.options).toBeUndefined();
    expect(s.round.answer).toBeUndefined();
    expect(leaks(s)).toEqual([]);
  });

  it("pha trả lời: có 4 khối đáp án nhưng vẫn không có đáp án đúng", async () => {
    await round(ITEM.p1, SEAT.blue1, -10, -5, 55);
    const s = await state("blue1");
    expect(s.round.phase).toBe("answering");
    expect(s.round.options).toHaveLength(4);
    expect(leaks(s)).toEqual([]);
  });

  it("hết giờ nhưng còn trong ân hạn 1,5 giây → chưa lộ đáp án; quá ân hạn → hiện đáp án, giải thích, căn cứ", async () => {
    const r1 = await round(ITEM.p2, SEAT.red2, -70, -65, -1);
    let s = await state("red2");
    expect(s.round.round_id).toBe(r1);
    expect(s.round.phase).toBe("answering");
    expect(leaks(s)).toEqual([]);
    await db.su("update public.contest_rounds set deadline_at = now() - interval '2 seconds' where id = $1", [r1]);
    s = await state("red2");
    expect(s.round.phase).toBe("closed");
    expect(s.round.answer.choice).toBe("c");
    expect(s.round.explanation).toBe(SECRET.explain);
    expect(s.round.basis.excerpt).toBe(SECRET.excerpt);
    expect(s.round.basis.reviewer).toBeUndefined();
    expect(s.round.result).toEqual({ answered: false, points: 0 });
  });

  it("người đó đã trả lời → câu đóng với người đó: thấy đúng/sai, điểm, giải thích", async () => {
    const rid = await round(ITEM.p3, SEAT.red3, -20, -15, 45);
    expect(leaks(await state("red3"))).toEqual([]);
    await answer(rid, SEAT.red3, true, null); // câu xếp hạng 40–30–20–10: điểm chốt sau
    const s = await state("red3");
    expect(s.round.phase).toBe("closed");
    expect(s.round.result).toMatchObject({ answered: true, is_correct: true, points: null });
    expect(s.round.my_answer.elapsed_ms).toBe(4200);
  });

  it("biển 4 mảnh: chỉ gửi đường dẫn mảnh ĐÃ mở theo giờ server; hình nguyên biển chỉ gửi khi câu đóng", async () => {
    const rid = await round(ITEM.puzzle, SEAT.red4, -20, -15, 45, "'{3,1,4,2}'::smallint[]");
    let s = await state("red4");
    expect(s.round).toMatchObject({ phase: "answering", pieces_open: 2, piece_sec: 10 });
    expect(s.round.tiles.map((t: Json) => t.pos)).toEqual([3, 1]);
    const text = JSON.stringify(s);
    expect(text).toContain("contest/tiles/manh-3.svg");
    expect(text).toContain("contest/tiles/manh-1.svg");
    expect(text).not.toContain("manh-4.svg");
    expect(text).not.toContain("manh-2.svg");
    expect(s.round.media).toBeUndefined();
    expect(leaks(s)).toEqual([]);
    // 35 giây sau khi hiện đáp án: đủ 4 mảnh, vẫn chưa có hình nguyên biển
    await db.su("update public.contest_rounds set revealed_at = now() - interval '35 seconds', read_at = now() - interval '40 seconds' where id = $1", [rid]);
    s = await state("red4");
    expect(s.round.pieces_open).toBe(4);
    expect(leaks(s)).toEqual([]);
    await answer(rid, SEAT.red4, false, 0);
    s = await state("red4");
    expect(s.round.full_image.path).toBe(SECRET.full);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("KHÔNG đọc được dữ liệu đội khác", () => {
  it("không xem được lượt câu hỏi của người khác (khác đội, cùng đội đều không)", async () => {
    const [{ id: rid }] = await db.su<{ id: string }>("select id from public.contest_rounds where seat_id = $1 and item_id = $2", [SEAT.red1, ITEM.p1]);
    for (const k of ["blue1", "red2", "outsider", "bluePending"]) {
      const r = await db.as(me(k), "select public.contest_get_round($1, $2)", [rid, DEV[k]]);
      expect(r.error, k).toMatch(/not allowed/);
    }
    const own = await call<Json>(me("red1"), "select public.contest_get_round($1, $2) as v", [rid, DEV.red1]);
    expect(own.round_id).toBe(rid);
  });

  it("trạng thái chỉ có đội mình: không có biệt danh, câu trả lời, điểm của đội khác", async () => {
    const s = await state("red3");
    const text = JSON.stringify(s);
    expect(s.team.name).toBe("Đội Đỏ");
    expect(text).not.toContain("Nick blue1");
    expect(text).not.toContain("Đội Lam");
    expect(text).not.toContain(SEAT.blue1);
    // Tổng điểm đội: chỉ cộng câu đã đóng của đội mình
    const [blueRound] = await db.su<{ id: string }>("select id from public.contest_rounds where seat_id = $1 limit 1", [SEAT.blue1]);
    await answer(blueRound.id, SEAT.blue1, true, 87);
    const red = await state("red1");
    expect(red.score.team).toBe(0);
    const blue = await state("blue1");
    expect(blue.score).toEqual({ me: 87, team: 87 });
  });

  it("không phải thành viên / phòng không tồn tại → cùng một câu trả lời; chờ duyệt → không thấy câu hỏi", async () => {
    expect(await state("outsider")).toMatchObject({ access: "none" });
    expect(await call<Json>(me("red1"), "select public.contest_my_state($1, $2) as v", [randomUUID(), DEV.red1])).toMatchObject({ access: "none" });
    const pending = await state("bluePending");
    expect(pending.access).toBe("pending");
    expect(pending.round).toBeUndefined();
    expect(Object.keys(pending).sort()).toEqual(["access", "me", "room", "server_now", "team"]);
  });

  it("một chỗ – một thiết bị: sai mã thiết bị → không thấy gì", async () => {
    // 017: máy khác của CÙNG tài khoản chỉ thấy tên phòng (để hiện "Chỗ của bạn đang được dùng trên thiết bị khác")
    expect(await state("red1", R1, randomUUID())).toEqual({ server_now: expect.any(String), access: "other_device", room: { id: R1, title: expect.any(String) } });
    const [r] = await db.su<{ id: string }>("select id from public.contest_rounds where seat_id = $1 limit 1", [SEAT.red1]);
    const res = await db.as(me("red1"), "select public.contest_get_round($1, $2)", [r.id, randomUUID()]);
    expect(res.error).toMatch(/not allowed/);
  });

  it("bị mời ra khỏi phòng → không còn thấy gì", async () => {
    await db.su("update public.contest_seats set status = 'removed' where id = $1", [SEAT.red4]);
    expect(await state("red4")).toMatchObject({ access: "removed" });
    expect(Object.keys(await state("red4")).sort()).toEqual(["access", "reason", "server_now"]);
    await db.su("update public.contest_seats set status = 'approved' where id = $1", [SEAT.red4]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("phòng ít thiết bị: lượt chung cả phòng", () => {
  it("đội đã trả lời vẫn KHÔNG thấy đáp án tới khi cả phòng đóng câu; mỗi đội chỉ thấy câu trả lời của mình", async () => {
    const rid = await round(ITEM.shared, null, -10, -5, 55);
    await answer(rid, SEAT.teamA, true, 91);
    const a = await state("teamA", R2);
    expect(a.round.phase).toBe("answering");
    expect(a.round.my_answer).toBeDefined();
    expect(a.round.result).toBeUndefined();
    expect(a.answered[0]).toMatchObject({ closed: false, is_correct: null, points: null });
    expect(a.score).toEqual({ me: 0, team: 0 });
    // 017: thêm mã thành viên (để máy đội chọn "Ai thi phần này?") – vẫn chỉ biệt danh, không mã HS / họ tên
    expect(a.roster.map((m: { part: number; nickname: string; is_me: boolean }) => [m.part, m.nickname, m.is_me])).toEqual([
      [1, "Cam Một", false],
      [2, "Cam Hai", false],
    ]);
    expect(leaks(a)).toEqual([]);
    const b = await state("teamB", R2);
    expect(b.round.my_answer).toBeUndefined();
    expect(JSON.stringify(b)).not.toContain("Cam Một");
    // Server đóng câu (cả phòng đã trả lời / hết giờ)
    await db.su("update public.contest_rounds set closed_at = now() where id = $1", [rid]);
    const a2 = await state("teamA", R2);
    expect(a2.round.result).toMatchObject({ answered: true, is_correct: true, points: 91 });
    expect(a2.score).toEqual({ me: 91, team: 91 });
    const b2 = await state("teamB", R2);
    expect(b2.round.result).toEqual({ answered: false, points: 0 });
  });

  it("tạm dừng cả phòng: đồng hồ đứng ở lúc dừng → quá deadline trong lúc dừng vẫn chưa đóng câu", async () => {
    const [{ id: pItem }] = await db.su<{ id: string }>(
      `insert into public.contest_room_items (room_id, part, position, kind, scoring, content, answer, explanation, basis, read_sec, answer_sec, max_points)
       values ($1, 1, 2, 'sign_full', 'speed', '{"prompt":"Câu tạm dừng"}', $2::jsonb, 'x', '{}', 5, 60, 100) returning id`,
      [R2, JSON.stringify({ choice: "a", note: SECRET.answer })],
    );
    await db.su("update public.contest_rooms set current_item_id = $2 where id = $1", [R2, pItem]);
    const rid = await round(pItem, null, -30, -25, -3);
    await db.su("insert into public.contest_pauses (room_id, started_at) values ($1, now() - interval '10 seconds')", [R2]);
    const s = await state("teamA", R2);
    expect(s.room.paused).toBe(true);
    expect(s.round).toMatchObject({ round_id: rid, phase: "answering", paused: true });
    expect(leaks(s.round)).toEqual([]);
    await db.su("update public.contest_pauses set ended_at = now() where room_id = $1 and ended_at is null", [R2]);
    expect((await state("teamA", R2)).round.phase).toBe("closed");
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("kênh realtime private contest:<room>", () => {
  const topic = () => `contest:${R1}`;
  const canReceive = async (who: Who, t = topic()) => {
    const r = await db.as<{ n: number }>(who, "select count(*)::int as n from realtime.messages where topic = realtime.topic()", [], { topic: t });
    if (r.error) throw new Error(r.error);
    return r.rows![0].n > 0;
  };

  it("chỉ giáo viên chủ phòng + chỗ ngồi đã duyệt được nghe", async () => {
    await db.su("select public.contest_notify($1, 'test')", [R1]);
    const [m] = await db.su<{ private: boolean; event: string; extension: string; payload: Json }>(
      "select private, event, extension, payload from realtime.messages where topic = $1",
      [topic()],
    );
    expect(m).toMatchObject({ private: true, event: "changed", extension: "broadcast" });
    expect(Object.keys(m.payload).sort()).toEqual(["at", "what"]); // không mang dữ liệu đề / điểm
    expect(await canReceive(me("red1"))).toBe(true);
    expect(await canReceive(me("tA"))).toBe(true);
    expect(await canReceive(me("tB"))).toBe(false);
    expect(await canReceive(me("outsider"))).toBe(false);
    expect(await canReceive(me("bluePending"))).toBe(false);
    expect(await canReceive(me("teamA"))).toBe(false); // thành viên phòng khác
    expect(await canReceive("anon")).toBe(false);
  });

  it("client chỉ được gửi presence, KHÔNG được broadcast", async () => {
    const send = (who: Who, ext: string) =>
      db.as(who, "insert into realtime.messages (topic, extension, payload, event) values (realtime.topic(), $1, '{}', 'x')", [ext], { topic: topic() });
    expect((await send(me("red1"), "presence")).error).toBeUndefined();
    expect((await send(me("red1"), "broadcast")).error).toMatch(/row-level security/);
    expect((await send(me("tA"), "broadcast")).error).toMatch(/row-level security/);
    expect((await send(me("outsider"), "presence")).error).toMatch(/row-level security/);
  });

  it("topic sai dạng / phòng chưa mở → không nghe được, không lỗi", async () => {
    expect(await canReceive(me("red1"), "contest:khong-phai-uuid")).toBe(false);
    expect(await canReceive(me("red1"), "contest:'; drop table x; --")).toBe(false);
    await db.su("update public.contest_rooms set status = 'setup' where id = $1", [R1]);
    expect(await canReceive(me("red1"))).toBe(false);
    await db.su("update public.contest_rooms set status = 'running' where id = $1", [R1]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("nhật ký điều hành & quyền quản trị", () => {
  it("giáo viên chỉ đọc nhật ký phòng của mình; quản trị cần quyền audit_log + đăng nhập 2 lớp", async () => {
    // Như một hàm server (security definer) do cô An gọi: ghi nhật ký với danh tính lấy từ JWT
    await db.su("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.tA, role: "authenticated" })]);
    await db.su("select public.contest_log($1, 'seat.approve', $2::jsonb, 'Học sinh đúng danh sách')", [R1, JSON.stringify({ seat: SEAT.red1 })]);
    await db.su("select set_config('request.jwt.claims', '', false)");

    const own = await db.as<Json>(me("tA"), "select * from public.contest_room_events($1)", [R1]);
    expect(own.rows).toHaveLength(1);
    expect(own.rows![0]).toMatchObject({ actor: "Cô An", actor_role: "teacher", action: "seat.approve", reason: "Học sinh đúng danh sách" });
    expect((await db.as(me("tB"), "select * from public.contest_room_events($1)", [R1])).error).toMatch(/not allowed/);
    expect((await db.as(me("red1"), "select * from public.contest_room_events($1)", [R1])).error).toMatch(/not allowed/);

    expect((await db.as(me("adm", "aal1"), "select * from public.admin_contest_events()")).error).toMatch(/not admin/);
    expect((await db.as(me("adm2", "aal2"), "select * from public.admin_contest_events()")).error).toMatch(/not admin/);
    expect((await db.as(me("tA", "aal2"), "select * from public.admin_contest_events()")).error).toMatch(/not admin/);
    const ok = await db.as<Json>(me("adm", "aal2"), "select * from public.admin_contest_events()");
    expect(ok.rows!.some((e) => e.room_title === "Trận thử 1")).toBe(true);
    expect((await db.as(me("sa", "aal2"), "select * from public.admin_contest_events()")).error).toBeUndefined();
    expect((await db.as(me("sa", "aal1"), "select * from public.admin_contest_events()")).error).toMatch(/not admin/);
  });

  it("nhật ký chỉ thêm: không sửa, không xoá bản ghi gần đây (kể cả quyền chủ database)", async () => {
    await expect(db.su("update public.contest_events set reason = 'sửa'")).rejects.toThrow(/contest_events_append_only/);
    await expect(db.su("delete from public.contest_events")).rejects.toThrow(/contest_events_append_only/);
  });

  it("quyền quản trị mới có trong danh sách super admin thấy", async () => {
    const perms = await call<string[]>(me("sa"), "select perms as v from public.get_my_permissions()");
    expect(perms).toEqual(expect.arrayContaining(["contest_bank", "contest_review", "audit_log", "users", "stats"]));
    expect(perms).toHaveLength(17); // + users, stats (migration 026 – GĐ-E Chơi nhanh), skins (033 – Giao diện xe), legal (037 – Kho căn cứ), activity (055 – Hoạt động), sound (066 – Âm thanh & hiệu ứng), diem_mu (082 – Thoát Điểm Mù)
    expect(perms).toContain("skins");
    expect(perms).toContain("legal");
    expect(perms).toContain("activity");
    expect(perms).toContain("sound");
    expect(perms).toContain("diem_mu");
    await expect(db.su("update public.admin_permissions set perms = '{contest_bank,khong_co}' where user_id = $1", [U.adm])).rejects.toThrow(/admin_permissions_perms_check/);
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("kết quả chốt KHÔNG sửa được", () => {
  it("chốt xong: không sửa / xoá kết quả, không thêm / sửa câu trả lời của phòng, không xoá phòng", async () => {
    const [{ id: room }] = await db.su<{ id: string }>(
      "insert into public.contest_rooms (owner_id, title, mode, status, finished_at) values ($1, 'Trận đã xong', 'per_student', 'finished', now()) returning id",
      [U.tA],
    );
    const [{ id: team }] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 1, 'Đội Một', 'green') returning id", [room]);
    const [{ id: seatId }] = await db.su<{ id: string }>(
      "insert into public.contest_seats (room_id, team_id, slot, part, status) values ($1, $2, 1, 1, 'approved') returning id",
      [room, team],
    );
    const it1 = await item(room, 1, 1, "sign_full");
    const rid = await round(it1, seatId, -70, -65, -5);
    await answer(rid, seatId, true, 50);
    await db.su("insert into public.contest_results (room_id, data, data_sha256) values ($1, '{\"teams\":[]}', $2)", [room, "a".repeat(64)]);

    await expect(db.su("update public.contest_results set data = '{}' where room_id = $1", [room])).rejects.toThrow(/contest_results_immutable/);
    await expect(db.su("delete from public.contest_results where room_id = $1", [room])).rejects.toThrow(/contest_results_immutable/);
    await expect(db.su("truncate public.contest_results")).rejects.toThrow(/contest_results_immutable/);
    await expect(db.su("update public.contest_answers set points = 100 where round_id = $1", [rid])).rejects.toThrow(/contest_room_finalized/);
    await expect(db.su("delete from public.contest_answers where round_id = $1", [rid])).rejects.toThrow(/contest_room_finalized/);
    await expect(db.su("update public.contest_rounds set deadline_at = now() where id = $1", [rid])).rejects.toThrow(/contest_room_finalized/);
    await expect(db.su("delete from public.contest_rooms where id = $1", [room])).rejects.toThrow();
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("dọn dẹp định kỳ (pg_cron)", () => {
  it("xoá phòng chưa chạy đã hết hạn, huỷ trận bỏ dở, xoá mã bí mật của trận đã xong", async () => {
    const mk = async (status: string, expiresSql: string) =>
      (
        await db.su<{ id: string }>(
          `insert into public.contest_rooms (owner_id, title, mode, status, expires_at) values ($1, 'Phòng dọn', 'per_team', $2, ${expiresSql}) returning id`,
          [U.tB, status],
        )
      )[0].id;
    const oldLobby = await mk("lobby", "now() - interval '1 hour'");
    const freshLobby = await mk("lobby", "now() + interval '1 day'");
    const stale = await mk("running", "now() - interval '7 hours'");
    const done = await mk("finished", "now() + interval '1 day'");
    const [{ id: t }] = await db.su<{ id: string }>("insert into public.contest_teams (room_id, idx, name, color) values ($1, 1, 'Đội Dọn', 'teal') returning id", [done]);
    await db.su(
      "insert into public.contest_seats (room_id, team_id, slot, token_hash, device_id, rejoin_hash, status) values ($1, $2, 1, $3, gen_random_uuid(), $3, 'approved')",
      [done, t, "b".repeat(64)],
    );
    await db.su("select public.contest_cleanup()");
    const left = await db.su<{ id: string; status: string }>("select id, status from public.contest_rooms where id = any($1::uuid[])", [[oldLobby, freshLobby, stale, done]]);
    const by = Object.fromEntries(left.map((r) => [r.id, r.status]));
    expect(by[oldLobby]).toBeUndefined();
    expect(by[freshLobby]).toBe("lobby");
    expect(by[stale]).toBe("cancelled");
    const [seatRow] = await db.su<Json>("select token_hash, device_id, rejoin_hash from public.contest_seats where room_id = $1", [done]);
    expect(seatRow).toEqual({ token_hash: null, device_id: null, rejoin_hash: null });
    const ev = await db.su<Json>("select action, actor_id from public.contest_events where room_id = $1", [stale]);
    expect(ev).toEqual([{ action: "room.expired", actor_id: null }]);
    const [job] = await db.su<Json>("select schedule, command from cron.job where jobname = 'contest-cleanup'");
    expect(job).toEqual({ schedule: "7 * * * *", command: "select public.contest_cleanup()" });
  });
});

// ---------------------------------------------------------------------------------------------------------------
describe("an toàn chung", () => {
  it("biệt danh / tên đội: chặn ký tự HTML và từ ngữ không phù hợp; hồ sơ (002) vẫn chặn như cũ", async () => {
    await expect(db.su("update public.contest_seats set nickname = '<b>x</b>' where id = $1", [SEAT.red1])).rejects.toThrow(/check constraint/);
    await expect(db.su("update public.contest_seats set nickname = 'vcl123' where id = $1", [SEAT.red1])).rejects.toThrow(/check constraint/);
    await expect(db.su("update public.contest_teams set name = 'Đội <script>' where id = $1", [RED])).rejects.toThrow(/check constraint/);
    const bad = await db.as(me("outsider"), "update public.profiles set display_name = 'đcm' where id = $1", [U.outsider]);
    expect(bad.error).toMatch(/display_name not allowed/);
    const nfd = await db.as(me("outsider"), "update public.profiles set display_name = $2 where id = $1", [U.outsider, "đe\u0301o"]);
    expect(nfd.error).toMatch(/display_name not allowed/);
    const good = await db.as(me("outsider"), "update public.profiles set display_name = 'Bạn Tốt' where id = $1", [U.outsider]);
    expect(good.error).toBeUndefined();
  });

  it("service_role (Edge Function) ghi được bảng thi đấu – ràng buộc CHECK gọi được hàm kiểm tra chữ", async () => {
    const r = await db.as("service", "insert into public.contest_media (kind, storage, path, mime, source, title) values ('image', 'r2', 'media/tu-edge.webp', 'image/webp', 'engine', 'Hình thử') returning id");
    expect(r.error).toBeUndefined();
  });

  it("chạy lại migration 012 lần nữa không lỗi, không mất dữ liệu", async () => {
    const before = await db.su<{ n: number }>("select count(*)::int as n from public.contest_rooms");
    const tags = await db.su<{ n: number }>("select count(*)::int as n from public.contest_tags");
    expect(tags[0].n).toBe(8 + 16 + 1); // 8 nhãn của 012 + 16 nhãn bộ 600 câu (016) + nhãn Ô tô (080)
    await db.pg.exec(readMigration("012_contest_foundation.sql"));
    expect(await db.su<{ n: number }>("select count(*)::int as n from public.contest_rooms")).toEqual(before);
    expect(await db.su<{ n: number }>("select count(*)::int as n from public.contest_tags")).toEqual(tags);
  });
});
