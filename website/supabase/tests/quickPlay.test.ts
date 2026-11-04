// GĐ-C (Chơi nhanh, migration 023): chơi một mình + phòng mã 6 số. Nghiệm thu: script tạo phòng hàng loạt bị chặn;
// 16 thiết bị cùng 1 IP vào được bình thường. Kèm: không lộ đáp án trước khi đóng câu, vé, mời ra, khoá phòng, vào lại,
// điểm theo giây ở máy chủ, chỉ lưu điểm cho tài khoản được lưu điểm, dọn phòng.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const IP = { "cf-connecting-ip": "203.0.113.7" }; // cả trường chung 1 IP
const U: Record<string, string> = {};

async function call(who: Who | "anon", sql: string, params: unknown[] = [], ip = IP): Promise<Json> {
  const r = await db.as(who as Who, sql, params, { headers: ip });
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
async function fail(who: Who | "anon", sql: string, params: unknown[] = [], ip = IP): Promise<string> {
  return (await db.as(who as Who, sql, params, { headers: ip })).error ?? "";
}
/** Dời mốc giờ của câu về quá khứ (giả lập thời gian trôi). */
const shiftSolo = (item: string, sec: number) =>
  db.su(
    "update public.quick_items set read_at = read_at - make_interval(secs => $2), revealed_at = revealed_at - make_interval(secs => $2), deadline_at = deadline_at - make_interval(secs => $2) where id = $1",
    [item, sec],
  );
const shiftRound = (round: string, sec: number) =>
  db.su(
    "update public.quick_rounds set read_at = read_at - make_interval(secs => $2), revealed_at = revealed_at - make_interval(secs => $2), deadline_at = deadline_at - make_interval(secs => $2) where id = $1",
    [round, sec],
  );
const createRoom = (device: string, ip = "203.0.113.7", extra: Json = {}) =>
  call("service", "select public.quick_room_create($1::jsonb)", [JSON.stringify({ mode: "sign", count: 5, device_id: device, ip, ...extra })]);

beforeAll(async () => {
  db = await TestDb.create();
  await db.su("set session_replication_role = replica");
  try {
    const opts = JSON.stringify([
      { id: "a", text: "Sai" },
      { id: "b", text: "Đúng" },
    ]);
    const basis = '{"type":"law","document":"Văn bản","article":"Điều 1","excerpt":"Trích","checked_date":"2026-10-18","reviewer":"Cô"}';
    for (const [part, kind, n] of [
      [1, "sign_full", 12],
      [2, "situation", 12],
      [4, "safety_image", 12],
    ] as const) {
      for (let k = 1; k <= n; k++) {
        await db.su(
          `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, read_sec, answer_sec)
           values ($1, $2, $3, $4, '{"choice":"b"}', 'Giải thích BÍ MẬT', $5, 'approved', 2, 10)`,
          [part, kind, `P${part} câu ${k}`, opts, basis],
        );
      }
    }
    // Phần 3 chỉ có 2 câu → chế độ "Sắp xếp xe" chưa mở
    for (let k = 1; k <= 2; k++) {
      await db.su(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status)
         values (3, 'priority_order', $1, '[{"id":"x","text":"Xe 1"},{"id":"y","text":"Xe 2"}]', '{"order":["x","y"]}', 'GT', $2, 'approved')`,
        [`P3 câu ${k}`, basis],
      );
    }
  } finally {
    await db.su("set session_replication_role = origin");
  }
}, 120_000);

describe("danh mục chế độ", () => {
  it("chế độ đủ câu thì mở; Sắp xếp xe máy tự sinh luôn mở; không cần đăng nhập", async () => {
    const c = await call("anon", "select public.quick_catalog()");
    const m = Object.fromEntries(c.modes.map((x: Json) => [x.mode, x.enabled]));
    expect(m).toEqual({ sign: true, knowledge: true, situation: true, priority: true, mixed: true, match: true, yield: true, scene3d: true });
    // 045: "Sắp xếp xe" máy tự sinh câu → luôn mở dù kho đề chỉ có 2 câu
    expect((await call("anon", "select public.quick_solo_start('priority', 5, $1)", [randomUUID()])).total).toBe(5);
  });
});

describe("chơi một mình", () => {
  it("không đăng nhập: chơi trọn 5 câu; vé bắt buộc; đáp án chỉ hiện sau khi trả lời; điểm theo giây ở máy chủ; không lưu điểm", async () => {
    const dev = randomUUID();
    const s = await call("anon", "select public.quick_solo_start('sign', 5, $1)", [dev]);
    expect(s.total).toBe(5);
    expect(await fail("anon", "select public.quick_solo_state($1, 'sai-ve')", [s.session_id])).toMatch(/not allowed/);
    let st = await call("anon", "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
    const r1 = st.round;
    expect(r1).toMatchObject({ phase: "reading", position: 1 });
    expect(r1.options).toBeUndefined();
    expect(JSON.stringify(st)).not.toMatch(/BÍ MẬT|"answer"/);
    // Trả lời trước khi hiện lựa chọn → chưa nhận
    expect(
      (await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [s.session_id, s.ticket, r1.item_id, randomUUID(), '{"choice":"b"}']))
        .error,
    ).toBe("not_open");
    await shiftSolo(r1.item_id, 2 + 3); // đọc đề 2 giây + trả lời sau 3 giây
    st = await call("anon", "select public.quick_solo_state($1, $2)", [s.session_id, s.ticket]);
    expect(st.round.phase).toBe("answering");
    expect(st.round.options.map((o: Json) => o.id)).toEqual(["a", "b"]);
    expect(JSON.stringify(st)).not.toMatch(/BÍ MẬT|"answer"/);
    const idem = randomUUID();
    const a = await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [s.session_id, s.ticket, r1.item_id, idem, '{"choice":"b"}']);
    expect(a.state.round).toMatchObject({
      phase: "closed",
      answer: { choice: "b" },
      explanation: "Giải thích BÍ MẬT",
      result: { answered: true, is_correct: true },
    });
    const pts = a.state.round.result.points;
    expect(pts).toBeGreaterThan(0);
    expect(pts).toBeLessThan(1000); // trả lời sau 3 giây → ít hơn điểm tối đa
    // Gửi lại (mất mạng) → không ghi trùng, điểm không đổi
    expect(
      (await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [s.session_id, s.ticket, r1.item_id, idem, '{"choice":"a"}'])).status,
    ).toBe("duplicate");
    // 4 câu còn lại: 1 câu để hết giờ
    for (let k = 2; k <= 5; k++) {
      st = await call("anon", "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
      expect(st.round.position).toBe(k);
      await shiftSolo(st.round.item_id, k === 3 ? 2 + 10 + 2 : 2 + 1);
      if (k === 3) {
        const late = await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [
          s.session_id,
          s.ticket,
          st.round.item_id,
          randomUUID(),
          '{"choice":"b"}',
        ]);
        expect(late.error).toBe("too_late");
      } else {
        await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [
          s.session_id,
          s.ticket,
          st.round.item_id,
          randomUUID(),
          '{"choice":"a"}',
        ]);
      }
    }
    st = await call("anon", "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
    expect(st.session).toMatchObject({ finished: true, done: 5, correct: 1, score: pts });
    expect(st.summary).toHaveLength(5);
    expect(st.saved).toEqual({ logged_in: false, can_save: false });
    expect((await db.su<Json>("select count(*)::int n from public.quick_score_events"))[0].n).toBe(0);
  });

  it("tài khoản được lưu điểm → lưu từng câu (quick_score_events); chưa đủ điều kiện → không lưu", async () => {
    const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ('ok@vidu.vn') returning id");
    U.ok = u.id;
    await db.su("insert into public.profiles (id, display_name, birth_year, province_id, avatar_id) values ($1, 'Người lớn', 1990, 1, 'o-to')", [U.ok]);
    const [v] = await db.su<{ id: string }>("insert into auth.users (email) values ('chua@vidu.vn') returning id");
    U.no = v.id; // chưa có hồ sơ
    for (const [k, expected] of [
      ["ok", 1],
      ["no", 0],
    ] as const) {
      const s = await call({ id: U[k] }, "select public.quick_solo_start('knowledge', 5, $1)", [randomUUID()]);
      const st = await call({ id: U[k] }, "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
      await shiftSolo(st.round.item_id, 3);
      await call({ id: U[k] }, "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [
        s.session_id,
        s.ticket,
        st.round.item_id,
        randomUUID(),
        '{"choice":"b"}',
      ]);
      const [n] = await db.su<Json>("select count(*)::int n from public.quick_score_events where user_id = $1", [U[k]]);
      expect([k, n.n]).toEqual([k, expected]);
    }
  });

  it("giới hạn theo thiết bị (cấu hình được)", async () => {
    await db.su("update public.app_settings set value = '2' where key = 'quick_solo_per_device_hour'");
    const dev = randomUUID();
    await call("anon", "select public.quick_solo_start('sign', 5, $1)", [dev]);
    await call("anon", "select public.quick_solo_start('sign', 5, $1)", [dev]);
    expect(await fail("anon", "select public.quick_solo_start('sign', 5, $1)", [dev])).toMatch(/quick_rate_limited/);
    await call("anon", "select public.quick_solo_start('sign', 5, $1)", [randomUUID()]); // máy khác cùng IP vẫn chơi được
    await db.su("update public.app_settings set value = '60' where key = 'quick_solo_per_device_hour'");
  });
});

describe("phòng mã 6 số – chống phá (nghiệm thu)", () => {
  it("client không tạo phòng thẳng được (phải qua Edge Function quick-room)", async () => {
    expect(await fail("anon", "select public.quick_room_create('{}'::jsonb)")).toMatch(/permission denied/);
    expect(await fail({ id: U.ok }, "select public.quick_room_create('{}'::jsonb)")).toMatch(/permission denied/);
  });

  it("script tạo phòng hàng loạt bị chặn: 1 thiết bị tối đa 3 phòng mở; nhiều thiết bị giả cùng IP → chặn ở ngưỡng rộng", async () => {
    const dev = randomUUID();
    for (let k = 0; k < 3; k++) expect((await createRoom(dev)).code).toMatch(/^\d{6}$/);
    expect(
      await fail("service", "select public.quick_room_create($1::jsonb)", [JSON.stringify({ mode: "sign", count: 5, device_id: dev, ip: "203.0.113.7" })]),
    ).toMatch(/quick_room_limit/);
    // Bot đổi mã thiết bị liên tục từ 1 IP: tới ngưỡng IP / giờ thì chặn
    await db.su("update public.app_settings set value = '6' where key = 'quick_rooms_per_ip_hour'");
    const bot = "198.51.100.9";
    let blocked = 0;
    for (let k = 0; k < 10; k++) {
      const e = await fail("service", "select public.quick_room_create($1::jsonb)", [
        JSON.stringify({ mode: "sign", count: 5, device_id: randomUUID(), ip: bot }),
      ]);
      if (/quick_rate_limited/.test(e)) blocked++;
    }
    expect(blocked).toBe(4);
    await db.su("update public.app_settings set value = '40' where key = 'quick_rooms_per_ip_hour'");
  });

  it("16 thiết bị cùng 1 IP vào phòng bình thường; biệt danh trùng / không hợp lệ bị từ chối", async () => {
    const r = await createRoom(randomUUID(), "192.0.2.1");
    for (let k = 1; k <= 16; k++) {
      const j = await call("anon", "select public.quick_room_join($1, $2, $3)", [r.code, `Bạn ${k}`, randomUUID()]);
      expect(j.ok, `máy ${k}`).toBe(true);
    }
    expect((await call("anon", "select public.quick_room_join($1, 'bạn 3', $2)", [r.code, randomUUID()])).error).toBe("nickname_taken");
    expect((await call("anon", "select public.quick_room_join($1, '<b>x</b>', $2)", [r.code, randomUUID()])).error).toBe("nickname_invalid");
    expect((await call("anon", "select public.quick_room_join('000000', 'Ai đó', $1)", [randomUUID()])).error).toBe("not_found");
    const host = await call("anon", "select public.quick_room_host_state($1, $2)", [r.room_id, r.host_ticket]);
    expect(host.players).toHaveLength(16);
  });
});

describe("phòng mã 6 số – trận đấu", () => {
  let R: Json;
  const P: Record<string, Json> = {};
  it("phòng chờ: mời ra (máy đó không vào lại được), khoá phòng (người mới không vào; người cũ vào lại được)", async () => {
    R = await createRoom(randomUUID(), "192.0.2.2");
    for (const k of ["an", "binh", "chi"]) {
      const dev = randomUUID();
      P[k] = { dev, ...(await call(k === "an" ? { id: U.ok } : "anon", "select public.quick_room_join($1, $2, $3)", [R.code, `Bạn ${k}`, dev])) };
    }
    const lobby = await call("anon", "select public.quick_room_player_state($1, $2)", [R.room_id, P.an.ticket]);
    expect(lobby.lobby).toEqual(["Bạn an", "Bạn binh", "Bạn chi"]);
    expect(await fail("anon", "select public.quick_room_kick($1, $2, $3)", [R.room_id, P.an.ticket, P.chi.player_id])).toMatch(/not allowed/); // người chơi không mời ra được
    await call("anon", "select public.quick_room_kick($1, $2, $3)", [R.room_id, R.host_ticket, P.chi.player_id]);
    expect(await fail("anon", "select public.quick_room_player_state($1, $2)", [R.room_id, P.chi.ticket])).toMatch(/quick_kicked/);
    expect((await call("anon", "select public.quick_room_join($1, 'Tên khác', $2)", [R.code, P.chi.dev])).error).toBe("kicked");
    await call("anon", "select public.quick_room_lock($1, $2, true)", [R.room_id, R.host_ticket]);
    expect((await call("anon", "select public.quick_room_join($1, 'Người mới', $2)", [R.code, randomUUID()])).error).toBe("locked");
    const back = await call("anon", "select public.quick_room_join($1, 'gì cũng được', $2)", [R.code, P.binh.dev]);
    expect(back).toMatchObject({ ok: true, rejoined: true, nickname: "Bạn binh" });
    P.binh.ticket = back.ticket; // vé cũ hết hiệu lực
  });

  it("bắt đầu → tự khoá; đếm ngược chưa có đề; lựa chọn khi tới giờ; không lộ đáp án; mọi người trả lời → đóng sớm → đáp án + thống kê", async () => {
    await call("anon", "select public.quick_room_lock($1, $2, false)", [R.room_id, R.host_ticket]);
    await call("anon", "select public.quick_room_start($1, $2)", [R.room_id, R.host_ticket]);
    let h = await call("anon", "select public.quick_room_host_state($1, $2)", [R.room_id, R.host_ticket]);
    expect(h.room).toMatchObject({ status: "running", locked: true, current_idx: 1 });
    expect(h.round.prompt).toBeUndefined(); // đang đếm ngược 3 giây
    const rid = h.round.round_id;
    await shiftRound(rid, 3 + 2 + 2);
    h = await call("anon", "select public.quick_room_host_state($1, $2)", [R.room_id, R.host_ticket]);
    expect(h.round).toMatchObject({ phase: "answering", prompt: expect.stringMatching(/^P1 câu/) });
    expect(JSON.stringify(h)).not.toMatch(/BÍ MẬT|"answer"|ticket/);
    const p = await call("anon", "select public.quick_room_player_state($1, $2)", [R.room_id, P.binh.ticket]);
    expect(JSON.stringify(p)).not.toMatch(/BÍ MẬT|"answer"|player_id/);
    expect(await fail("anon", "select public.quick_room_next($1, $2)", [R.room_id, R.host_ticket])).toMatch(/quick_round_open/);
    await call({ id: U.ok }, 'select public.quick_room_answer($1, $2, $3, $4, \'{"choice":"b"}\'::jsonb)', [R.room_id, P.an.ticket, rid, randomUUID()]);
    expect(await fail("anon", 'select public.quick_room_answer($1, $2, $3, $4, \'{"choice":"b"}\'::jsonb)', [R.room_id, "ve-gia", rid, randomUUID()])).toMatch(
      /not allowed/,
    );
    await call("anon", 'select public.quick_room_answer($1, $2, $3, $4, \'{"choice":"a"}\'::jsonb)', [R.room_id, P.binh.ticket, rid, randomUUID()]);
    h = await call("anon", "select public.quick_room_host_state($1, $2)", [R.room_id, R.host_ticket]);
    expect(h.round).toMatchObject({ phase: "closed", answer: { choice: "b" } });
    expect(h.stats).toMatchObject({ answered: 2, correct: 1, choices: { a: 1, b: 1 } });
    const pb = await call("anon", "select public.quick_room_player_state($1, $2)", [R.room_id, P.binh.ticket]);
    expect(pb.round.result).toMatchObject({ answered: true, is_correct: false, points: 0 });
    expect(pb.ranking.map((x: Json) => x.nickname)).toEqual(["Bạn an", "Bạn binh"]);
  });

  it("chơi hết câu → kết thúc, bục; người đăng nhập đủ điều kiện thấy 'Đã lưu X điểm'", async () => {
    for (let k = 2; k <= 5; k++) {
      const n = await call("anon", "select public.quick_room_next($1, $2)", [R.room_id, R.host_ticket]);
      expect(n).toMatchObject({ finished: false, idx: k });
      await call("anon", "select public.quick_room_close($1, $2)", [R.room_id, R.host_ticket]);
    }
    expect(await call("anon", "select public.quick_room_next($1, $2)", [R.room_id, R.host_ticket])).toEqual({ finished: true });
    const a = await call({ id: U.ok }, "select public.quick_room_player_state($1, $2)", [R.room_id, P.an.ticket]);
    expect(a.room.status).toBe("finished");
    expect(a.me.rank).toBe(1);
    expect(a.saved.logged_in).toBe(true);
    expect(a.saved.points).toBeGreaterThan(0);
    const b = await call("anon", "select public.quick_room_player_state($1, $2)", [R.room_id, P.binh.ticket]);
    expect(b.saved).toEqual({ logged_in: false, can_save: false });
  });
});

describe("chủ phòng chơi trên chính máy tạo phòng (như 'Join on this device')", () => {
  it("cùng mã máy với chủ phòng vẫn vào chơi được, trả lời được, vé chủ phòng không đổi", async () => {
    const dev = randomUUID();
    const r = await createRoom(dev, "192.0.2.9");
    const j = await call("anon", "select public.quick_room_join($1, 'Cô chủ phòng', $2)", [r.code, dev]);
    expect(j).toMatchObject({ ok: true, rejoined: false });
    const other = await call("anon", "select public.quick_room_join($1, 'Bạn khác', $2)", [r.code, randomUUID()]);
    await call("anon", "select public.quick_room_start($1, $2)", [r.room_id, r.host_ticket]);
    const rid = (await call("anon", "select public.quick_room_host_state($1, $2)", [r.room_id, r.host_ticket])).round.round_id;
    await shiftRound(rid, 3 + 2 + 1);
    expect(
      (await call("anon", 'select public.quick_room_answer($1, $2, $3, $4, \'{"choice":"b"}\'::jsonb)', [r.room_id, j.ticket, rid, randomUUID()])).ok,
    ).toBe(true);
    expect(
      (await call("anon", 'select public.quick_room_answer($1, $2, $3, $4, \'{"choice":"b"}\'::jsonb)', [r.room_id, other.ticket, rid, randomUUID()])).ok,
    ).toBe(true);
    const h = await call("anon", "select public.quick_room_host_state($1, $2)", [r.room_id, r.host_ticket]);
    expect(h.stats).toMatchObject({ answered: 2, correct: 2 });
  });
});

describe("dọn dẹp + quyền", () => {
  it("phòng không ai vào trong 30 phút tự xoá; phòng chơi xong quá 3 giờ tự xoá", async () => {
    const empty = await createRoom(randomUUID(), "192.0.2.3");
    await db.su("update public.quick_rooms set created_at = now() - interval '31 minutes' where id = $1", [empty.room_id]);
    await db.su("update public.quick_rooms set finished_at = now() - interval '4 hours' where status = 'finished'");
    await db.su("select public.quick_cleanup()");
    expect(await db.su("select id from public.quick_rooms where id = $1", [empty.room_id])).toEqual([]);
    expect(await db.su("select id from public.quick_rooms where status = 'finished'")).toEqual([]);
    expect((await db.su<Json>("select count(*)::int n from public.quick_score_events"))[0].n).toBeGreaterThan(0); // điểm đã lưu vẫn còn
    const [job] = await db.su<Json>("select schedule from cron.job where jobname = 'quick-cleanup'");
    expect(job.schedule).toBe("*/10 * * * *");
  });

  it("client không đọc / ghi bảng nào; chỉ mở đúng các hàm chơi", async () => {
    for (const t of ["quick_sessions", "quick_rooms", "quick_items", "quick_players", "quick_rounds", "quick_answers", "quick_score_events"]) {
      const [r] = await db.su<Json>("select has_table_privilege('anon', $1, 'select') a, has_table_privilege('authenticated', $1, 'select') b", [
        `public.${t}`,
      ]);
      expect([t, r.a, r.b]).toEqual([t, false, false]);
    }
    const fns = await db.su<{ f: string }>(`select p.proname f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'quick\\_%' and has_function_privilege('anon', p.oid, 'execute') order by 1`);
    expect(fns.map((x) => x.f)).toEqual([
      "quick_catalog",
      "quick_media_ids",
      "quick_room_answer",
      "quick_room_close",
      "quick_room_host_state",
      "quick_room_join",
      "quick_room_kick",
      "quick_room_lock",
      "quick_room_next",
      "quick_room_ping",
      "quick_room_player_state",
      "quick_room_start",
      "quick_solo_answer",
      "quick_solo_next",
      "quick_solo_start",
      "quick_solo_state",
    ]);
  });
});
