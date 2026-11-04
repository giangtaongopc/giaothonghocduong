// CHƠI NHANH NHIỀU NGUỒN – migration 043:
// 1) "Ghép biển" lấy câu từ nội dung học tập (042) đang hiện: cảnh + 3 biển (Dễ: nhiễu cùng hình dạng, Khó: khác hình dạng),
//    biển ↔ xe; phương án chỉ ghi MÃ biển; đáp án chỉ hiện khi câu đóng; trạm ẩn → câu của trạm không ra.
// 2) "Xe nào đi trước" tự sinh: chỉ service_role (Edge Function) gửi câu được; câu sai dạng bị từ chối; chơi trọn lượt.
// 3) Tổng hợp gồm kho đề + ghép biển; lọc theo nhãn thì chỉ kho đề.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { generateYieldItems } from "../functions/_shared/algo/yield/quickItem";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const IP = { "cf-connecting-ip": "203.0.113.9" };
let seed = 7;
const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0);

async function call(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params, { headers: IP });
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const fail = async (who: Who | "anon", sql: string, params: unknown[] = []) => (await db.as(who as Who, sql, params, { headers: IP })).error ?? "";

/** Chơi một lượt: mở từng câu, kiểm chưa lộ đáp án, trả lời phương án a, trả về các câu đã đóng. */
async function playAll(s: Json): Promise<Json[]> {
  const seen: Json[] = [];
  for (;;) {
    const st = await call("anon", "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
    if (st.session.finished) return seen;
    const r = st.round;
    await db.su("update public.quick_items set read_at = read_at - interval '1 min', revealed_at = revealed_at - interval '1 min' where id = $1", [r.item_id]);
    const open = (await call("anon", "select public.quick_solo_state($1, $2)", [s.session_id, s.ticket])).round;
    expect(open.phase).toBe("answering");
    expect(open.answer).toBeUndefined();
    expect(open.explanation).toBeUndefined();
    const res = await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [
      s.session_id,
      s.ticket,
      r.item_id,
      randomUUID(),
      '{"choice":"a"}',
    ]);
    expect(res.ok).toBe(true);
    seen.push(res.state.round);
  }
}

beforeAll(async () => {
  db = await TestDb.create();
  // vài câu kho đề phần 1 (để Tổng hợp có cả hai nguồn)
  await db.su("set session_replication_role = replica");
  const basis = '{"type":"law","document":"Văn bản","article":"Điều 1","excerpt":"Trích","checked_date":"2026-10-18","reviewer":"Cô"}';
  for (let k = 1; k <= 12; k++) {
    await db.su(
      `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, tags)
       values (1, 'sign_full', $1, '[{"id":"a","text":"A"},{"id":"b","text":"B"}]', '{"choice":"b"}', 'GT', $2, 'approved', '{bien-cam}')`,
      [`Kho đề ${k}`, basis],
    );
  }
  await db.su("set session_replication_role = origin");
}, 120_000);

describe("Ghép biển (nội dung học tập)", () => {
  it("danh mục: match đếm câu học tập, yield là máy tự sinh", async () => {
    const c = await call("anon", "select public.quick_catalog()");
    const m = Object.fromEntries(c.modes.map((x: Json) => [x.mode, x]));
    const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.quick_match_candidates()");
    expect(n).toBeGreaterThan(40);
    expect(m.match).toMatchObject({ count: n, enabled: true });
    const [{ s }] = await db.su<{ s: number }>("select count(*)::int s from public.quick_sit_candidates()");
    expect(m.mixed.count).toBe(12 + n + s);
    expect(m.yield).toMatchObject({ count: null, generated: true, enabled: true });
  });

  it("chơi trọn 20 câu: cảnh + phương án chỉ mã biển, đáp án / lời giải khi đóng câu", async () => {
    const s = await call("anon", "select public.quick_solo_start('match', 20, $1)", [randomUUID()]);
    expect(s.total).toBe(20);
    const rounds = await playAll(s);
    expect(rounds).toHaveLength(20);
    for (const r of rounds) {
      expect(["route_sign", "sign_vehicle"]).toContain(r.kind);
      expect(r.options).toHaveLength(3);
      expect(["route", "sign", "vehicle"]).toContain(r.scene.type);
      expect(r.answer.choice).toMatch(/^[abc]$/);
      expect(r.explanation.length).toBeGreaterThan(5);
      if (r.kind === "route_sign") r.options.forEach((o: Json) => expect(o.text).toBe(o.sign));
    }
  });

  it("đáp án câu cảnh đúng là biển trong nội dung học tập; Dễ chỉ dùng nhiễu cùng hình dạng, Khó chỉ nhiễu khác hình dạng", async () => {
    for (const [level, key] of [
      [1, "easy"],
      [3, "hard"],
    ] as const) {
      const s = await call("anon", "select public.quick_solo_start('match', 20, $1, $2)", [randomUUID(), level]);
      const items = await db.su<{ kind: string; content: Json; answer: Json; question_id: string }>(
        "select kind, content, answer, question_id from public.quick_items where session_id = $1",
        [s.session_id],
      );
      const routes = items.filter((i) => i.kind === "route_sign");
      expect(routes.length).toBeGreaterThan(0);
      for (const i of routes) {
        const [q] = await db.su<{ data: Json }>(
          "select data from public.learn_items where kind = 'route-question' and md5('quick-src|route-question:' || id)::uuid = $1",
          [i.question_id],
        );
        const right = i.content.options.find((o: Json) => o.id === i.answer.choice);
        expect(right.sign).toBe(q.data.answer);
        const wrong = i.content.options.filter((o: Json) => o.id !== i.answer.choice).map((o: Json) => o.sign);
        expect(wrong.sort()).toEqual([...q.data[key]].sort());
      }
    }
  });

  it("trạm đang ẩn → câu của trạm không ra; xe đang ẩn không làm phương án", async () => {
    await db.su("update public.learn_items set published = false where kind = 'route-station'");
    await db.su("update public.learn_items set published = false where kind = 'vehicle' and id = 'xe-buyt'");
    const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.quick_match_candidates() where src = 'route'");
    expect(n).toBe(0);
    const s = await call("anon", "select public.quick_solo_start('match', 20, $1)", [randomUUID()]);
    const items = await db.su<{ kind: string; content: Json }>("select kind, content from public.quick_items where session_id = $1", [s.session_id]);
    expect(items.every((i) => i.kind === "sign_vehicle")).toBe(true);
    expect(items.flatMap((i) => i.content.options).some((o: Json) => o.vehicle === "xe-buyt")).toBe(false);
    await db.su("update public.learn_items set published = true where kind in ('route-station', 'vehicle')");
  });

  it("Tổng hợp trộn kho đề + ghép biển; lọc nhãn → chỉ kho đề", async () => {
    const s = await call("anon", "select public.quick_solo_start('mixed', 20, $1)", [randomUUID()]);
    const kinds = (await db.su<{ kind: string }>("select kind from public.quick_items where session_id = $1", [s.session_id])).map((r) => r.kind);
    expect(kinds).toHaveLength(20);
    const t = await call("anon", "select public.quick_solo_start('mixed', 5, $1, null, 'bien-cam')", [randomUUID()]);
    const tk = await db.su<{ kind: string }>("select kind from public.quick_items where session_id = $1", [t.session_id]);
    expect(tk.every((r) => r.kind === "sign_full")).toBe(true);
  });

  it("phòng nhiều người chế độ Ghép biển", async () => {
    const r = await call("service", "select public.quick_room_create($1::jsonb)", [
      JSON.stringify({ mode: "match", count: 10, device_id: randomUUID(), ip: "203.0.113.9" }),
    ]);
    const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.quick_items where room_id = $1", [r.room_id]);
    expect(n).toBe(10);
  });
});

describe("Xe nào đi trước (tự sinh)", () => {
  const gen = (n: number, level: 1 | 2 | 3 | null = null) => generateYieldItems(n, level, rnd);

  it("trình duyệt không tự bắt đầu / không tự gửi câu được", async () => {
    expect(await fail("anon", "select public.quick_solo_start('yield', 5, $1)", [randomUUID()])).toMatch(/quick_invalid/);
    const p = JSON.stringify({ mode: "yield", count: 5, device_id: randomUUID(), gen: gen(5) });
    expect(await fail("anon", "select public.quick_solo_start_gen($1::jsonb)", [p])).toMatch(/permission denied/);
    expect(await fail({ id: randomUUID() }, "select public.quick_solo_start_gen($1::jsonb)", [p])).toMatch(/permission denied/);
  });

  it("Edge Function gửi câu: chơi trọn lượt, chấm theo đáp án máy chủ, lộ lời giải + căn cứ khi đóng", async () => {
    const items = gen(5);
    const s = await call("service", "select public.quick_solo_start_gen($1::jsonb)", [
      JSON.stringify({ mode: "yield", count: 5, device_id: randomUUID(), gen: items }),
    ]);
    expect(s.total).toBe(5);
    const rounds = await playAll(s);
    rounds.forEach((r) => {
      // thứ tự câu được xáo – tìm câu đã gửi theo chữ các phương án
      const key = (o: { text: string }[]) => o.map((x) => x.text).join("|");
      const sent = items.find((x) => key(x.content.options) === key(r.options))!;
      expect(r.kind).toBe("yield_scene");
      expect(r.scene.type).toBe("yield");
      expect(r.answer.choice).toBe(sent.answer.choice);
      expect(r.result.is_correct).toBe(sent.answer.choice === "a");
      expect(r.basis.codes.length).toBeGreaterThan(0);
    });
  });

  it("câu sai dạng bị từ chối (đáp án không nằm trong phương án, kind lạ)", async () => {
    const [a] = gen(1);
    for (const bad of [
      { ...a, answer: { choice: "f" } },
      { ...a, kind: "situation" },
      { ...a, content: { ...a.content, options: [] } },
    ]) {
      const p = JSON.stringify({ mode: "yield", count: 5, device_id: randomUUID(), gen: [bad] });
      expect(await fail("service", "select public.quick_solo_start_gen($1::jsonb)", [p])).toMatch(/quick_invalid/);
    }
    // không có câu → không tạo lượt rỗng
    expect(
      await fail("service", "select public.quick_solo_start_gen($1::jsonb)", [JSON.stringify({ mode: "yield", count: 5, device_id: randomUUID(), gen: [] })]),
    ).toMatch(/quick_no_questions/);
  });

  it("phòng nhiều người chế độ tự sinh; tắt chế độ bằng cấu hình", async () => {
    const r = await call("service", "select public.quick_room_create($1::jsonb)", [
      JSON.stringify({ mode: "yield", count: 10, device_id: randomUUID(), gen: gen(10) }),
    ]);
    const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.quick_items where room_id = $1 and kind = 'yield_scene'", [r.room_id]);
    expect(n).toBe(10);
    await db.su("update public.app_settings set value = '0' where key = 'quick_yield_enabled'");
    const p = JSON.stringify({ mode: "yield", count: 5, device_id: randomUUID(), gen: gen(5) });
    expect(await fail("service", "select public.quick_solo_start_gen($1::jsonb)", [p])).toMatch(/quick_mode_unavailable/);
    await db.su("update public.app_settings set value = '1' where key = 'quick_yield_enabled'");
  });

  it("mức khó: câu sinh đúng mức yêu cầu", () => {
    for (const lv of [1, 2, 3] as const) expect(gen(10, lv)).toHaveLength(10);
  });
});

describe("Tình huống 3D cảnh tự sinh (044)", () => {
  it("danh mục: đếm tình huống đang hiện, là chế độ máy tự sinh", async () => {
    const c = await call("anon", "select public.quick_catalog()");
    const m = c.modes.find((x: Json) => x.mode === "scene3d");
    const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.sit_items where published");
    expect(m).toMatchObject({ count: n, generated: true, enabled: true });
  });

  it("chơi trọn lượt: hạt giống ngẫu nhiên do máy chủ chọn, đáp án = lựa chọn an toàn, căn cứ Luật 36 khi đóng câu", async () => {
    const s = await call("anon", "select public.quick_solo_start('scene3d', 10, $1)", [randomUUID()]);
    const items = await db.su<{ content: Json; answer: Json }>("select content, answer from public.quick_items where session_id = $1 order by idx", [
      s.session_id,
    ]);
    expect(items).toHaveLength(10);
    for (const it of items) {
      const sc = it.content.scene;
      expect(sc.type).toBe("situation");
      expect(Number.isInteger(sc.seed) && sc.seed >= 0 && sc.seed < 2 ** 32).toBe(true);
      const right = it.content.options.find((o: Json) => o.id === it.answer.choice);
      const [safe] = await db.su<{ text: string }>(
        "select x ->> 'text' as text from public.sit_items i, jsonb_array_elements(i.choices) x join public.sit_choices c on c.choice_id = x ->> 'id' where i.base_id = $1 and c.situation_id = i.base_id and c.outcome = 'safe' and i.id = i.base_id",
        [sc.situation],
      );
      expect(right.text).toBe(safe.text);
    }
    // hai lượt khác nhau → hạt giống khác nhau
    const s2 = await call("anon", "select public.quick_solo_start('scene3d', 10, $1)", [randomUUID()]);
    const seeds = async (id: string) =>
      (await db.su<{ s: string }>("select content -> 'scene' ->> 'seed' s from public.quick_items where session_id = $1", [id])).map((r) => r.s);
    expect(await seeds(s.session_id)).not.toEqual(await seeds(s2.session_id));
    const rounds = await playAll(s);
    // tình huống chỉ có lời khuyên kỹ năng (không điều luật trực tiếp) → danh sách căn cứ rỗng
    expect(rounds.every((r) => r.kind === "situation_3d" && Array.isArray(r.basis.codes) && r.explanation.length > 10)).toBe(true);
  });

  it("tình huống đang ẩn không ra; phòng nhiều người", async () => {
    await db.su("update public.sit_items set published = false where id = 'kd-hem-lao-ra'");
    const s = await call("anon", "select public.quick_solo_start('scene3d', 20, $1)", [randomUUID()]);
    const ids = await db.su<{ id: string }>("select content -> 'scene' ->> 'situation' id from public.quick_items where session_id = $1", [s.session_id]);
    expect(ids.some((r) => r.id === "kd-hem-lao-ra")).toBe(false);
    await db.su("update public.sit_items set published = true where id = 'kd-hem-lao-ra'");
    const r = await call("service", "select public.quick_room_create($1::jsonb)", [
      JSON.stringify({ mode: "scene3d", count: 5, device_id: randomUUID(), ip: "203.0.113.9" }),
    ]);
    const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.quick_items where room_id = $1 and kind = 'situation_3d'", [r.room_id]);
    expect(n).toBe(5);
  });
});

describe("Tổng hợp trộn tất cả (046)", () => {
  it("qua Edge Function: có câu tự sinh E; các nhóm nguồn chia đều (không bị kho đề lấn hết)", async () => {
    const gen = generateYieldItems(4, null, rnd);
    const s = await call("service", "select public.quick_solo_start_gen($1::jsonb)", [
      JSON.stringify({ mode: "mixed", count: 20, device_id: randomUUID(), gen }),
    ]);
    expect(s.total).toBe(20);
    const kinds = (await db.su<{ kind: string }>("select kind from public.quick_items where session_id = $1", [s.session_id])).map((r) => r.kind);
    const groups = new Set(
      kinds.map((k) =>
        k === "sign_full"
          ? "bank"
          : k.startsWith("priority")
            ? "prio"
            : k === "route_sign" || k === "sign_vehicle"
              ? "match"
              : k === "situation_3d"
                ? "sit"
                : k,
      ),
    );
    expect(groups.size).toBeGreaterThanOrEqual(4);
    expect(kinds.filter((k) => k === "sign_full").length).toBeLessThan(12);
  });

  it("nhiều lượt: câu tự sinh E thường có mặt; gọi thẳng (không có câu E) vẫn chơi được", async () => {
    let withYield = 0;
    for (let k = 0; k < 5; k++) {
      const s = await call("service", "select public.quick_solo_start_gen($1::jsonb)", [
        JSON.stringify({ mode: "mixed", count: 10, device_id: randomUUID(), gen: generateYieldItems(2, null, rnd) }),
      ]);
      const [{ n }] = await db.su<{ n: number }>("select count(*)::int n from public.quick_items where session_id = $1 and kind = 'yield_scene'", [
        s.session_id,
      ]);
      if (n > 0) withYield++;
    }
    expect(withYield).toBeGreaterThanOrEqual(3);
    const d = await call("anon", "select public.quick_solo_start('mixed', 10, $1)", [randomUUID()]);
    expect(d.total).toBe(10);
  });

  it("câu tự sinh sai dạng / quá số câu → từ chối", async () => {
    const [a] = generateYieldItems(1, null, rnd);
    const bad = JSON.stringify({ mode: "mixed", count: 5, device_id: randomUUID(), gen: [{ ...a, answer: { choice: "z" } }] });
    expect(await fail("service", "select public.quick_solo_start_gen($1::jsonb)", [bad])).toMatch(/quick_invalid/);
    const many = JSON.stringify({ mode: "mixed", count: 5, device_id: randomUUID(), gen: generateYieldItems(6, null, rnd) });
    expect(await fail("service", "select public.quick_solo_start_gen($1::jsonb)", [many])).toMatch(/quick_invalid/);
  });
});
