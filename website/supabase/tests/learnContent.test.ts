// NỘI DUNG HỌC TẬP – migration 042:
// 1) dữ liệu gốc trong migration khớp code (quên chạy npm run learn:seed → test đỏ); mọi mục gốc qua được bộ kiểm learn_check;
// 2) ai cũng đọc learn_catalog (chỉ mục đang hiện); chỉ quản trị có quyền contest_bank + 2 lớp được thêm / sửa / xoá;
// 3) kiểm dữ liệu: mã biển / luật / cảnh phải có trong danh mục, đáp án không trùng phương án nhiễu, xe bị cấm và không bị cấm không trùng…;
// 4) xoá mục có sẵn = ẩn; khôi phục bản gốc; lịch sử + quay về; mục đang được dùng không xoá được.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { codeItems } from "@/learn/codeContent";
import { seedSql } from "@/learn/seedSql";
import { MIGRATIONS_DIR, TestDb } from "./harness";

let db: TestDb;
let admin: string;
let plain: string;
let teacher: string;
let student: string;
const A = () => ({ id: admin, aal: "aal2" as const });
const items = codeItems();

const save = (who: Parameters<TestDb["as"]>[0], kind: string, id: string, parent: string | null, data: unknown, isNew = true, ord = 50) =>
  db.as<{ r: unknown }>(who, "select public.admin_learn_save($1, $2, $3, $4, $5::jsonb, $6) as r", [kind, id, parent, ord, JSON.stringify(data), isNew]);
const catalog = async () =>
  (await db.as<{ r: { kind: string; id: string; data: Record<string, unknown> }[] }>("anon", "select public.learn_catalog() as r")).rows![0].r;
const question = (over: Record<string, unknown> = {}) => ({
  art: { backdrop: "pho", road: "thang" },
  prompt: "Biển nào báo gần trường học?",
  answer: "W.225",
  easy: ["P.102", "R.302a"],
  hard: ["W.224", "W.208"],
  why: "Biển báo phía trước là khu vực có trường học.",
  ...over,
});

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.user("qt-hoc@vidu.vn", "admin", "Quản trị nội dung");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{contest_bank}')", [admin]);
  plain = await db.user("qt-thuong@vidu.vn", "admin", "QT không kho đề");
  teacher = await db.user("gv-hoc@vidu.vn", "teacher", "Giáo viên");
  student = await db.user("hs-hoc@vidu.vn", "student", "Học sinh");
}, 120_000);

describe("042 – dữ liệu gốc", () => {
  it("phần seed trong migration khớp code (sửa code → npm run learn:seed)", () => {
    const sql = readFileSync(`${MIGRATIONS_DIR}042_learn_content.sql`, "utf8").replace(/\r\n/g, "\n");
    const a = sql.indexOf("-- SEED:BEGIN\n") + "-- SEED:BEGIN\n".length;
    expect(sql.slice(a, sql.indexOf("-- SEED:END"))).toBe(seedSql());
  });

  it("đủ mục từng loại, tất cả đang hiện, là mục có sẵn", async () => {
    const rows = await db.su<{ kind: string; n: number; pub: number; bi: number }>(
      "select kind, count(*)::int n, count(*) filter (where published)::int pub, count(*) filter (where builtin)::int bi from public.learn_items group by kind",
    );
    const want: Record<string, number> = {};
    items.forEach((i) => (want[i.kind] = (want[i.kind] ?? 0) + 1));
    expect(Object.fromEntries(rows.map((r) => [r.kind, r.n]))).toEqual(want);
    rows.forEach((r) => expect([r.pub, r.bi]).toEqual([r.n, r.n]));
  });

  it("mọi mục gốc qua được bộ kiểm (learn_check) và không đổi khi làm sạch", async () => {
    const bad: string[] = [];
    for (const it of items) {
      try {
        const [r] = await db.su<{ v: unknown }>("select public.learn_check($1, $2, $3, $4::jsonb) as v", [it.kind, it.id, it.parent, JSON.stringify(it.data)]);
        expect(r.v).toEqual(it.data);
      } catch (e) {
        bad.push(`${it.kind}/${it.id}: ${(e as Error).message}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("chạy lại phần seed không ghi đè chữ đã sửa, chỉ cập nhật bản gốc", async () => {
    await db.su("update public.learn_items set data = jsonb_set(data, '{name}', '\"Đã sửa\"') where kind = 'route-line' and id = $1", [
      items.find((i) => i.kind === "route-line")!.id,
    ]);
    for (const stmt of seedSql().split(";\n\n")) await db.su(stmt);
    const [r] = await db.su<{ name: string; edited: boolean }>(
      "select data->>'name' as name, seed is distinct from data as edited from public.learn_items where kind = 'route-line' and id = $1",
      [items.find((i) => i.kind === "route-line")!.id],
    );
    expect(r).toEqual({ name: "Đã sửa", edited: true });
  });
});

describe("064 – chạy lại dữ liệu gốc khi code đổi", () => {
  const sql064 = () => readFileSync(`${MIGRATIONS_DIR}064_learn_reseed.sql`, "utf8").replace(/\r\n/g, "\n");
  const st = () => items.find((i) => i.kind === "route-station" && i.id === "ben-pha")!;

  it("phần seed trong 064 khớp code (sửa code → npm run learn:seed)", () => {
    const sql = sql064();
    const a = sql.indexOf("-- SEED:BEGIN\n") + "-- SEED:BEGIN\n".length;
    expect(sql.slice(a, sql.indexOf("-- SEED:END"))).toBe(seedSql());
  });

  it("mục chưa sửa theo bản gốc mới, mục mới được thêm, mục đã sửa giữ nguyên", async () => {
    // Giả lập DB chạy 042 bản cũ: trạm 13 có bản gốc cũ (chưa sửa), thiếu một câu hỏi mới; một trạm khác quản trị đã sửa tay
    const old = { ...st().data, safe: [], pending: "Còn chờ văn bản" };
    await db.su("update public.learn_items set data = $1::jsonb, seed = $1::jsonb where kind = 'route-station' and id = 'ben-pha'", [JSON.stringify(old)]);
    await db.su("delete from public.learn_items where kind = 'route-question' and id = 'ben-pha.cau-dan-hep'");
    const other = items.find((i) => i.kind === "route-station" && i.id !== "ben-pha")!;
    await db.su("update public.learn_items set data = jsonb_set(data, '{name}', '\"Tên quản trị sửa\"') where kind = 'route-station' and id = $1", [other.id]);

    const body = sql064();
    const seed = body.slice(body.indexOf("-- SEED:BEGIN\n") + "-- SEED:BEGIN\n".length, body.indexOf("-- SEED:END"));
    for (const stmt of seed.split(";\n\n")) await db.su(stmt);

    const get = async (kind: string, id: string) =>
      (
        await db.su<{ data: Record<string, unknown>; edited: boolean }>(
          "select data, seed is distinct from data as edited from public.learn_items where kind = $1 and id = $2",
          [kind, id],
        )
      )[0];
    expect((await get("route-station", "ben-pha")).data).toEqual(st().data);
    expect((await get("route-question", "ben-pha.cau-dan-hep"))?.data).toEqual(
      items.find((i) => i.kind === "route-question" && i.id === "ben-pha.cau-dan-hep")!.data,
    );
    const o = await get("route-station", other.id);
    expect([o.data.name, o.edited]).toEqual(["Tên quản trị sửa", true]);
  });
});

describe("042 – quyền", () => {
  it("khách đọc learn_catalog, không đọc thẳng bảng", async () => {
    expect((await catalog()).length).toBeGreaterThan(100);
    expect((await db.as("anon", "select * from public.learn_items limit 1")).error).toMatch(/permission denied/);
    expect((await db.as({ id: student }, "select * from public.learn_history limit 1")).error).toMatch(/permission denied/);
  });

  it("chỉ quản trị kho đề + 2 lớp được sửa", async () => {
    const st = items.find((i) => i.kind === "route-station")!;
    for (const who of [
      { id: admin },
      { id: plain, aal: "aal2" as const },
      { id: teacher, aal: "aal2" as const },
      { id: student, aal: "aal2" as const },
      "anon" as const,
    ]) {
      expect((await save(who, "route-question", "thu-quyen", st.id, question())).error).toBeDefined();
      expect((await db.as(who, "select public.admin_learn_items('vehicle')")).error).toBeDefined();
    }
    expect((await db.as(A(), "select jsonb_array_length(public.admin_learn_refs()) as n")).error).toBeUndefined();
  });
});

describe("042 – thêm / sửa / kiểm dữ liệu", () => {
  const st = () => items.find((i) => i.kind === "route-station")!.id;

  it("thêm câu ghép biển hợp lệ → hiện ở catalog", async () => {
    const r = await save(A(), "route-question", `${st()}.moi-1`, st(), question());
    expect(r.error).toBeUndefined();
    expect((await catalog()).some((x) => x.id === `${st()}.moi-1`)).toBe(true);
    expect((await save(A(), "route-question", `${st()}.moi-1`, st(), question())).error).toMatch(/learn_exists/);
  });

  it.each([
    ["đáp án nằm trong phương án nhiễu", question({ easy: ["W.225", "P.102"] }), /answer_in_options/],
    ["mã biển không có", question({ answer: "X.999" }), /answer/],
    ["thiếu phương án Khó", question({ hard: ["W.224"] }), /hard/],
    ["trùng phương án", question({ easy: ["P.102", "P.102"] }), /easy_dup/],
    ["kiểu cảnh lạ", question({ art: { backdrop: "mat-trang", road: "thang" } }), /art/],
    ["câu hỏi quá ngắn", question({ prompt: "Hỏi" }), /prompt/],
  ])("từ chối: %s", async (_n, data, err) => {
    expect((await save(A(), "route-question", `${st()}.sai`, st(), data)).error).toMatch(err);
  });

  it("câu phải thuộc một trạm có thật", async () => {
    expect((await save(A(), "route-question", "khong-tram.q", "khong-tram", question())).error).toMatch(/parent/);
  });

  it("căn cứ chỉ nhận mã luật / biển có trong danh mục", async () => {
    const s = items.find((i) => i.kind === "route-station")!;
    const data = { ...s.data, safe: [{ text: "Đi chậm qua cổng trường.", basis: [{ law36: "D99_TU_VIET" }] }] };
    expect((await save(A(), "route-station", s.id, null, data, false, s.ord)).error).toMatch(/basis/);
    const ok = { ...s.data, safe: [{ text: "Đi chậm qua cổng trường.", basis: [{ sign: "W.225" }] }] };
    expect((await save(A(), "route-station", s.id, null, ok, false, s.ord)).error).toBeUndefined();
  });

  it("quy tắc biển – xe: xe bị cấm và không bị cấm không trùng, xe phải có", async () => {
    const r = items.find((i) => i.kind === "sign-rule")!;
    const d = r.data as { yes: string[]; no: string[] };
    expect((await save(A(), "sign-rule", r.id, null, { ...d, no: [...d.no, d.yes[0]] }, false)).error).toMatch(/yes_no_overlap|vehicles_dup/);
    expect((await save(A(), "sign-rule", r.id, null, { ...d, yes: ["xe-bay"] }, false)).error).toMatch(/vehicles/);
  });

  it("thêm loại xe mới (dùng lại mẫu hình có sẵn) rồi dùng trong quy tắc biển – xe", async () => {
    const v = items.find((i) => i.kind === "vehicle" && (i.data as { group: string }).group === "o-to")!;
    expect((await save(A(), "vehicle", "xe-moi-1", null, { ...v.data, name: "Xe thử" })).error).toBeUndefined();
    expect((await save(A(), "vehicle", "xe-moi-2", null, { ...v.data, model: "may-bay" })).error).toMatch(/model/);
    const r = items.find((i) => i.kind === "sign-rule")!;
    const d = r.data as { ban: boolean; yes: string[]; no: string[] };
    expect((await save(A(), "sign-rule", r.id, null, { ...d, no: [...d.no, "xe-moi-1"] }, false)).error).toBeUndefined();
    // đang được dùng → không xoá được
    expect((await db.as(A(), "select public.admin_learn_delete('vehicle', 'xe-moi-1')")).error).toMatch(/learn_in_use/);
  });

  it("bộ phận bóc tách: chỉ sửa chữ, không thêm", async () => {
    const p = items.find((i) => i.kind === "explode-part")!;
    expect((await save(A(), "explode-part", p.id, p.parent, { name: "Tên mới", note: "Ghi chú mới cho bộ phận." }, false)).error).toBeUndefined();
    expect((await save(A(), "explode-part", "xe-dap:canh", "xe-dap", { name: "Cánh", note: "Không có." })).error).toMatch(/learn_fixed/);
  });

  it("nhãn mũ: mục nhãn trong danh mục, màu dạng #rrggbb", async () => {
    const h = items.find((i) => i.kind === "helmet-label")!;
    expect((await save(A(), "helmet-label", "mu-thu", null, { ...h.data, color: "đỏ" })).error).toMatch(/color/);
    expect((await save(A(), "helmet-label", "mu-thu", null, { ...h.data, items: ["z"] })).error).toMatch(/items/);
  });
});

describe("042 – ẩn / xoá / khôi phục / lịch sử / sắp xếp", () => {
  it("xoá mục có sẵn = ẩn (cả câu của trạm biến khỏi catalog); khôi phục bản gốc", async () => {
    const s = items.find((i) => i.kind === "route-station")!;
    const r = await db.as<{ r: string }>(A(), "select public.admin_learn_delete('route-station', $1) as r", [s.id]);
    expect(r.rows![0].r).toBe("hidden");
    const c = await catalog();
    expect(c.some((x) => x.id === s.id)).toBe(false);
    expect(c.some((x) => x.kind === "route-question" && x.id.startsWith(`${s.id}.`))).toBe(false);
    expect((await db.as(A(), "select public.admin_learn_restore('route-station', $1)", [s.id])).error).toBeUndefined();
    const [row] = await db.su<{ data: unknown; published: boolean }>(
      "select data, published from public.learn_items where kind = 'route-station' and id = $1",
      [s.id],
    );
    expect(row).toEqual({ data: s.data, published: true });
  });

  it("mục thêm mới xoá hẳn; trạm mới có câu thì không xoá được", async () => {
    const s = items.find((i) => i.kind === "route-station")!;
    expect((await save(A(), "route-station", "tram-moi", null, { ...s.data, no: 50 })).error).toBeUndefined();
    expect((await save(A(), "route-question", "tram-moi.q1", "tram-moi", question())).error).toBeUndefined();
    expect((await db.as(A(), "select public.admin_learn_delete('route-station', 'tram-moi')")).error).toMatch(/learn_in_use/);
    expect((await db.as<{ r: string }>(A(), "select public.admin_learn_delete('route-question', 'tram-moi.q1') as r")).rows![0].r).toBe("deleted");
    expect((await db.as<{ r: string }>(A(), "select public.admin_learn_delete('route-station', 'tram-moi') as r")).rows![0].r).toBe("deleted");
  });

  it("lịch sử ghi từng lần sửa, quay về bản cũ được", async () => {
    const v = items.find((i) => i.kind === "vehicle")!;
    await save(A(), "vehicle", v.id, null, { ...v.data, name: "Tên lần 1" }, false, v.ord);
    await save(A(), "vehicle", v.id, null, { ...v.data, name: "Tên lần 2" }, false, v.ord);
    const h = (
      await db.as<{ r: { hid: number; action: string; data: { name: string }; by_name: string }[] }>(
        A(),
        "select public.admin_learn_history('vehicle', $1) as r",
        [v.id],
      )
    ).rows![0].r;
    expect(h.map((x) => x.data.name).slice(0, 2)).toEqual(["Tên lần 2", "Tên lần 1"]);
    expect(h[0].by_name).toBe("Quản trị nội dung");
    expect((await db.as(A(), "select public.admin_learn_revert($1)", [h[1].hid])).error).toBeUndefined();
    const [row] = await db.su<{ name: string }>("select data->>'name' name from public.learn_items where kind = 'vehicle' and id = $1", [v.id]);
    expect(row.name).toBe("Tên lần 1");
    const list = (await db.as<{ r: { id: string; edited: boolean; updated_by_name: string }[] }>(A(), "select public.admin_learn_items('vehicle') as r"))
      .rows![0].r;
    expect(list.find((x) => x.id === v.id)).toMatchObject({ edited: true, updated_by_name: "Quản trị nội dung" });
  });

  it("sắp lại thứ tự tuyến đường", async () => {
    const ids = items
      .filter((i) => i.kind === "route-line")
      .map((i) => i.id)
      .reverse();
    expect((await db.as(A(), "select public.admin_learn_reorder('route-line', null, $1::text[])", [ids])).error).toBeUndefined();
    const rows = await db.su<{ id: string }>("select id from public.learn_items where kind = 'route-line' order by ord");
    expect(rows.map((r) => r.id)).toEqual(ids);
    expect((await db.as(A(), "select public.admin_learn_reorder('route-line', null, array['khong-co'])")).error).toMatch(/learn_not_found/);
  });
});
