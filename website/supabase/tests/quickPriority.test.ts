// "SẮP XẾP XE" TỰ SINH – migration 045:
// 1) dữ liệu Điều 27 trong migration khớp bản trích nguyên văn (quên npm run quick:priority → test đỏ);
// 2) thẻ "Sắp xếp xe" mở dù kho đề chỉ có vài câu; câu xếp thứ tự / chọn xe đi trước / ghép đèn đúng theo khoản 2, 3;
// 3) chấm đúng: xếp đúng thứ tự được điểm, xếp sai 0 điểm; ghép đèn đúng hết mới đúng.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { priorityData, priorityDataSql } from "@/quick/priorityData";
import { MIGRATIONS_DIR, TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const IP = { "cf-connecting-ip": "203.0.113.11" };
const data = priorityData();
const levelOf = new Map(data.levels.map((l) => [l.text, l.level]));

async function call(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params, { headers: IP });
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}

beforeAll(async () => {
  db = await TestDb.create();
}, 120_000);

describe("045 – Sắp xếp xe tự sinh", () => {
  it("dữ liệu Điều 27 trong migration khớp bản trích nguyên văn (sửa → npm run quick:priority)", () => {
    const sql = readFileSync(`${MIGRATIONS_DIR}045_quick_priority.sql`, "utf8").replace(/\r\n/g, "\n");
    const a = sql.indexOf("-- P27:BEGIN\n") + "-- P27:BEGIN\n".length;
    expect(sql.slice(a, sql.indexOf("-- P27:END"))).toBe(priorityDataSql());
    expect(data.levels).toHaveLength(7);
    expect(data.lights.map((l) => l.color)).toEqual(["Đèn nhấp nháy màu đỏ", "Đèn nhấp nháy màu xanh và đỏ", "Đèn nhấp nháy màu xanh"]);
  });

  it("thẻ mở dù kho đề không có câu phần 3; là chế độ máy tự sinh", async () => {
    const c = await call("anon", "select public.quick_catalog()");
    expect(c.modes.find((x: Json) => x.mode === "priority")).toMatchObject({ enabled: true, generated: true, count: null });
  });

  it("20 câu: đáp án đúng theo khoản 2 / khoản 3, có trích đoạn nguyên văn", async () => {
    const s = await call("anon", "select public.quick_solo_start('priority', 20, $1)", [randomUUID()]);
    expect(s.total).toBe(20);
    const items = await db.su<{ kind: string; content: Json; answer: Json; basis: Json }>(
      "select kind, content, answer, basis from public.quick_items where session_id = $1",
      [s.session_id],
    );
    expect(items.filter((i) => i.kind === "priority_match").length).toBeLessThanOrEqual(1);
    for (const i of items) {
      const opts = i.content.options as { id: string; text: string; side?: string }[];
      if (i.kind === "priority_order") {
        expect(opts.length).toBeGreaterThanOrEqual(3);
        for (const o of opts) expect(i.answer.levels[o.id]).toBe(levelOf.get(o.text));
        expect(new Set(opts.map((o) => levelOf.get(o.text))).size).toBe(opts.length);
        expect(i.basis.excerpt).toBe(data.excerpt2);
      } else if (i.kind === "priority_choice") {
        const best = Math.min(...opts.map((o) => levelOf.get(o.text)!));
        expect(levelOf.get(opts.find((o) => o.id === i.answer.choice)!.text)).toBe(best);
      } else {
        expect(i.kind).toBe("priority_match");
        for (const [l, r] of Object.entries(i.answer.pairs as Record<string, string>)) {
          const left = opts.find((o) => o.id === l)!.text;
          const right = opts.find((o) => o.id === r)!.text;
          expect(data.lights.find((x) => x.vehicles === left)!.color).toBe(right);
        }
        expect(i.basis.excerpt).toBe(data.excerpt3);
      }
    }
  });

  it("chấm: xếp đúng được điểm, xếp ngược 0 điểm", async () => {
    const s = await call("anon", "select public.quick_solo_start('priority', 20, $1)", [randomUUID()]);
    let right = 0;
    let wrong = 0;
    for (;;) {
      const st = await call("anon", "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
      if (st.session.finished) break;
      const [it] = await db.su<{ id: string; kind: string; answer: Json; content: Json }>(
        "select id, kind, answer, content from public.quick_items where id = $1",
        [st.round.item_id],
      );
      await db.su(
        "update public.quick_items set read_at = read_at - make_interval(secs => read_sec + 1), revealed_at = revealed_at - make_interval(secs => read_sec + 1) where id = $1",
        [it.id],
      );
      let resp: Json;
      const good = (right + wrong) % 2 === 0;
      if (it.kind === "priority_order") {
        const ids = Object.keys(it.answer.levels).sort((a, b) => it.answer.levels[a] - it.answer.levels[b]);
        resp = { order: good ? ids : [...ids].reverse() };
      } else if (it.kind === "priority_match") {
        resp = { pairs: it.answer.pairs };
      } else if (it.kind === "priority_choice") {
        resp = { choice: good ? it.answer.choice : it.content.options.find((o: Json) => o.id !== it.answer.choice).id };
      } else continue;
      const r = await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [
        s.session_id,
        s.ticket,
        it.id,
        randomUUID(),
        JSON.stringify(resp),
      ]);
      const res = r.state.round.result;
      const expectOk = it.kind === "priority_match" || good;
      expect(res.is_correct).toBe(expectOk);
      expect(res.points > 0).toBe(expectOk);
      if (expectOk) right++;
      else wrong++;
    }
    expect(right).toBeGreaterThan(0);
    expect(wrong).toBeGreaterThan(0);
  });
});
