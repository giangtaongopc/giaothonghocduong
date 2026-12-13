// Migration 081: giới hạn lượt "AI đọc tình huống" – chỉ service_role gọi, mỗi máy 20 lượt/giờ, toàn hệ thống theo ngày.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb } from "./harness";

let db: TestDb;
const K1 = "a".repeat(64);
const K2 = "b".repeat(64);
const take = async (key: string, perHour?: number, perDay?: number) => {
  const r = await db.as<{ r: { ok: boolean; reason?: string } }>(
    "service",
    "select public.ai_situation_take($1, coalesce($2::int, 20), coalesce($3::int, 1500)) r",
    [key, perHour ?? null, perDay ?? null],
  );
  if (r.error) throw new Error(r.error);
  return r.rows![0].r;
};

beforeAll(async () => {
  db = await TestDb.create();
}, 120_000);

describe("081 ai_situation_take", () => {
  it("client (anon, người dùng) không gọi được hàm, không đọc được bảng", async () => {
    expect((await db.as("anon", "select public.ai_situation_take($1)", [K1])).error).toMatch(/permission denied/);
    const u = await db.user("hs@vidu.vn", "student", "Học sinh");
    expect((await db.as({ id: u }, "select public.ai_situation_take($1)", [K1])).error).toMatch(/permission denied/);
    expect((await db.as("anon", "select count(*) from public.ai_situation_calls")).error).toMatch(/permission denied/);
    expect((await db.as({ id: u }, "select count(*) from public.ai_situation_calls")).error).toMatch(/permission denied/);
  });

  it("mỗi máy tối đa theo giờ, máy khác vẫn được", async () => {
    for (let i = 0; i < 3; i++) expect(await take(K1, 3)).toEqual({ ok: true });
    expect(await take(K1, 3)).toEqual({ ok: false, reason: "per_key" });
    expect(await take(K2, 3)).toEqual({ ok: true });
  });

  it("trần toàn hệ thống theo ngày", async () => {
    // đã có 4 lượt (3 + 1)
    expect(await take("c".repeat(64), 20, 5)).toEqual({ ok: true });
    expect(await take("d".repeat(64), 20, 5)).toEqual({ ok: false, reason: "global" });
  });

  it("khoá sai dạng bị từ chối; dòng cũ hơn 2 ngày tự xoá", async () => {
    await expect(take("not-a-hash")).rejects.toThrow(/ai_invalid_key/);
    await db.su("insert into public.ai_situation_calls (key_hash, created_at) values ($1, now() - interval '3 days')", ["e".repeat(64)]);
    await take("f".repeat(64));
    const [r] = await db.su<{ n: number }>("select count(*)::int n from public.ai_situation_calls where key_hash = $1", ["e".repeat(64)]);
    expect(r.n).toBe(0);
  });
});
