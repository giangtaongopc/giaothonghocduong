// Âm thanh & hiệu ứng (migration 066): ai cũng đọc được bản ĐANG DÙNG; chỉ quản trị có quyền "sound" + đăng nhập 2 lớp
// mới đổi; dữ liệu sai dạng bị từ chối; null = về mặc định; tệp tải lên phải có thật trong kho + khai nguồn, đang dùng
// thì không xoá được; chỉ người có quyền mới tải tệp vào kho site-audio; danh sách mã trong SQL khớp code.
import { beforeAll, describe, expect, it } from "vitest";
import { BUILTIN_SOUNDS, MUSIC_SLOTS, SOUND_EVENTS, SYNTH_PRESETS } from "../../src/fx/catalog";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let other: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
const pub = async () => ((await db.as("anon", "select public.fx_public() as p")).rows?.[0] as { p: Record<string, unknown> }).p;
const UUID1 = "11111111-2222-4333-8444-555555555555";
const UUID2 = "66666666-7777-4888-9999-aaaaaaaaaaaa";

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('am@vidu.vn') returning id");
  const [b] = await db.su<{ id: string }>("insert into auth.users (email) values ('khac@vidu.vn') returning id");
  admin = a.id;
  other = b.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị âm thanh', 'admin'), ($2, 'Quản trị khác', 'admin')", [admin, other]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{sound}'), ($2, '{skins}')", [admin, other]);
}, 120_000);

describe("âm thanh – danh mục khớp code", () => {
  it("mã sự kiện, nơi phát nhạc, tiếng tổng hợp, tệp đi kèm", async () => {
    const [r] = await db.su<{ s: string[]; m: string[]; y: string[]; b: string[] }>(
      "select public.fx_sound_ids() s, public.fx_music_ids() m, public.fx_synth_ids() y, public.fx_builtin_ids() b",
    );
    expect([...r.s].sort()).toEqual(SOUND_EVENTS.map((e) => e.id).sort());
    expect([...r.m].sort()).toEqual(MUSIC_SLOTS.map((e) => e.id).sort());
    expect([...r.y].sort()).toEqual(SYNTH_PRESETS.map((e) => e.id).sort());
    expect([...r.b].sort()).toEqual(BUILTIN_SOUNDS.map((e) => e.id).sort());
  });

  it("quyền mới 'sound' có trong danh sách quyền", async () => {
    const [r] = await db.su<{ l: string[] }>("select public.admin_perm_list() l");
    expect(r.l).toContain("sound");
  });
});

describe("âm thanh – quyền", () => {
  it("khách / thiếu quyền / chưa 2 lớp không đổi được; không đọc thẳng bảng", async () => {
    const q = "select public.admin_fx_save_sound('ui.correct', 'synth:bell', 0.5, true)";
    expect((await db.as("anon", q)).error).toBeTruthy();
    expect((await db.as({ id: other, aal: "aal2" }, q)).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, q)).error).toMatch(/mfa_required/);
    expect((await db.as("anon", "select public.admin_fx()")).error).toBeTruthy();
    for (const t of ["fx_sounds", "fx_music", "fx_settings", "fx_assets"]) {
      expect((await db.as("anon", `select * from public.${t}`)).error, t).toBeTruthy();
      expect((await db.as(A2(), `select * from public.${t}`)).error, t).toBeTruthy();
    }
  });

  it("chỉ người có quyền + 2 lớp được tải tệp vào kho site-audio, đúng dạng tên", async () => {
    const ins = (name: string) => `insert into storage.objects (bucket_id, name) values ('site-audio', '${name}')`;
    expect((await db.as({ id: other, aal: "aal2" }, ins(`audio/${UUID2}.mp3`))).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, ins(`audio/${UUID2}.mp3`))).error).toBeTruthy();
    expect((await db.as(A2(), ins("audio/la.html"))).error).toBeTruthy();
    expect((await db.as(A2(), ins(`khac/${UUID2}.mp3`))).error).toBeTruthy();
    expect((await db.as(A2(), ins(`audio/${UUID1}.mp3`))).error).toBeFalsy();
  });
});

describe("âm thanh – lưu, về mặc định, từ chối dữ liệu sai", () => {
  it("bản đầu tiên rỗng (mọi thứ dùng mặc định trong code)", async () => {
    expect(await pub()).toEqual({ sounds: {}, music: {}, settings: null, assets: {}, credits: [] });
  });

  it("lưu tiếng sự kiện + cài đặt → hiện ở fx_public; null → về mặc định; có nhật ký", async () => {
    expect((await db.as(A2(), "select public.admin_fx_save_sound('alert.crash', 'synth:brake', 0.5, false)")).error).toBeFalsy();
    const s = { countdown: 5, crashText: "Cẩn thận!", vibrate: false };
    expect((await db.as(A2(), "select public.admin_fx_save_settings($1::jsonb)", [JSON.stringify(s)])).error).toBeFalsy();
    const p = await pub();
    expect(p.sounds).toEqual({ "alert.crash": { src: "synth:brake", vol: 0.5, on: false } });
    expect(p.settings).toEqual(s);
    expect((await db.as(A2(), "select public.admin_fx_save_sound('alert.crash', null)")).error).toBeFalsy();
    expect((await db.as(A2(), "select public.admin_fx_save_settings(null)")).error).toBeFalsy();
    const q = await pub();
    expect(q.sounds).toEqual({});
    expect(q.settings).toBeNull();
    const logs = await db.su<{ action: string }>("select action from public.admin_actions where action like 'fx.%' order by id");
    expect(logs.map((l) => l.action)).toEqual(["fx.sound", "fx.settings", "fx.sound", "fx.settings"]);
  });

  it("GĐ4 (067): lưu được tiếng lặp của đường phố", async () => {
    expect((await db.as(A2(), "select public.admin_fx_save_sound('road.engine_truck', 'synth:engine-truck', 0.4, true)")).error).toBeFalsy();
    expect((await db.as(A2(), "select public.admin_fx_save_sound('road.ambience', 'synth:amb-city', 0.2, false)")).error).toBeFalsy();
    expect((await pub()).sounds).toMatchObject({ "road.engine_truck": { src: "synth:engine-truck", vol: 0.4, on: true } });
    expect((await db.as(A2(), "select public.admin_fx_save_sound('road.engine_truck', null)")).error).toBeFalsy();
    expect((await db.as(A2(), "select public.admin_fx_save_sound('road.ambience', null)")).error).toBeFalsy();
  });

  it("GĐ5 (068): lưu được cài đặt lời đọc; tốc độ ngoài 0,6–1,4 bị từ chối", async () => {
    const ok = { voice: false, voiceRate: 1.2 };
    expect((await db.as(A2(), "select public.admin_fx_save_settings($1::jsonb)", [JSON.stringify(ok)])).error).toBeFalsy();
    expect((await pub()).settings).toEqual(ok);
    for (const s of [{ voice: "co" }, { voiceRate: 0.5 }, { voiceRate: 1.5 }, { voiceRate: "1" }]) {
      expect((await db.as(A2(), "select public.admin_fx_save_settings($1::jsonb)", [JSON.stringify(s)])).error, JSON.stringify(s)).toBeTruthy();
    }
    expect((await db.as(A2(), "select public.admin_fx_save_settings(null)")).error).toBeFalsy();
  });

  it("từ chối nguồn / mã / âm lượng / cài đặt sai", async () => {
    const bad = [
      "select public.admin_fx_save_sound('ui.khong-co', 'synth:tick', 0.5, true)",
      "select public.admin_fx_save_sound('ui.tick', 'synth:khong-co', 0.5, true)",
      "select public.admin_fx_save_sound('ui.tick', 'file:khong-co', 0.5, true)",
      "select public.admin_fx_save_sound('ui.tick', 'https://la.vn/a.mp3', 0.5, true)",
      `select public.admin_fx_save_sound('ui.tick', 'asset:${UUID2}', 0.5, true)`,
      "select public.admin_fx_save_sound('ui.tick', 'asset:abc', 0.5, true)",
      "select public.admin_fx_save_sound('ui.tick', 'synth:tick', 1.5, true)",
      "select public.admin_fx_save_music('san-khau', 'synth:tick', 0.5, true, true)",
    ];
    for (const q of bad) expect((await db.as(A2(), q)).error, q).toBeTruthy();
    for (const s of [
      { hack: true },
      { countdown: 9 },
      { countdown: 2.5 },
      { alertMs: 100 },
      { alertMs: 1000.5 },
      { master: 2 },
      { vibrate: "co" },
      { crashText: "" },
      { crashText: "A".repeat(41) },
      [1, 2],
    ]) {
      expect((await db.as(A2(), "select public.admin_fx_save_settings($1::jsonb)", [JSON.stringify(s)])).error, JSON.stringify(s)).toBeTruthy();
    }
  });
});

describe("âm thanh – tệp tải lên", () => {
  const reg = (path: string, license = "CC0 1.0", src: string | null = "https://freesound.org/x") =>
    db.as(A2(), "select public.admin_fx_register_asset($1, 'audio/mpeg', 120000, 2.5, 'Nhạc sảnh chờ', 'Tác giả A', $2, $3) as id", [path, license, src]);

  it("tệp chưa có trong kho / thiếu nguồn / giấy phép lạ bị từ chối", async () => {
    expect((await reg(`audio/${UUID2}.mp3`)).error).toMatch(/fx_asset_missing/);
    expect((await reg(`audio/${UUID1}.mp3`, "CC0 1.0", null)).error).toMatch(/fx_invalid/);
    expect((await reg(`audio/${UUID1}.mp3`, "Lấy trên mạng")).error).toMatch(/fx_invalid/);
    expect((await reg(`audio/${UUID1}.mp3`, "CC0 1.0", "javascript:alert(1)")).error).toMatch(/fx_invalid/);
  });

  it("đăng ký → dùng cho nhạc nền → hiện ở fx_public kèm ghi nguồn; đang dùng thì không xoá được", async () => {
    const r = await reg(`audio/${UUID1}.mp3`);
    expect(r.error).toBeFalsy();
    expect((r.rows?.[0] as { id: string }).id).toBe(UUID1);
    expect((await db.as(A2(), `select public.admin_fx_save_music('home', 'asset:${UUID1}', 0.4, true, true)`)).error).toBeFalsy();
    const p = await pub();
    expect(p.music).toEqual({ home: { src: `asset:${UUID1}`, vol: 0.4, loop: true, on: true } });
    expect(p.assets).toEqual({ [UUID1]: `audio/${UUID1}.mp3` });
    expect(p.credits).toEqual([{ title: "Nhạc sảnh chờ", author: "Tác giả A", license: "CC0 1.0", source_url: "https://freesound.org/x" }]);
    const all = (await db.as(A2(), "select public.admin_fx() as a")).rows?.[0] as { a: { assets: { id: string; used_by: string[] }[] } };
    expect(all.a.assets[0]).toMatchObject({ id: UUID1, used_by: ["music:home"] });
    expect((await db.as(A2(), `select public.admin_fx_delete_asset('${UUID1}')`)).error).toMatch(/fx_asset_in_use/);
    // bỏ dùng → xoá được, trả đường dẫn để xoá tệp trong kho
    expect((await db.as(A2(), "select public.admin_fx_save_music('home', null)")).error).toBeFalsy();
    const d = await db.as(A2(), `select public.admin_fx_delete_asset('${UUID1}') as path`);
    expect(d.error).toBeFalsy();
    expect((d.rows?.[0] as { path: string }).path).toBe(`audio/${UUID1}.mp3`);
    expect(await pub()).toMatchObject({ music: {}, assets: {}, credits: [] });
  });

  it("tệp tắt (không dùng) thì không lộ ra fx_public", async () => {
    expect((await reg(`audio/${UUID1}.mp3`)).error).toBeFalsy();
    expect((await db.as(A2(), `select public.admin_fx_save_sound('ui.go', 'asset:${UUID1}', 0.5, false)`)).error).toBeFalsy();
    const p = await pub();
    expect(p.assets).toEqual({});
    expect(p.sounds).toEqual({ "ui.go": { src: `asset:${UUID1}`, vol: 0.5, on: false } });
  });
});
