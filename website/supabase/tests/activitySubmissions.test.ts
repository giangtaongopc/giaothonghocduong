// PHÂN HỆ HOẠT ĐỘNG GĐ5 – migration 062: học sinh gửi bài "Điểm nguy hiểm quanh trường", tải ảnh nguồn học sinh, trang công
// khai /diem-nguy-hiem, yêu cầu gỡ ảnh (chỉ service role), huy hiệu "Phóng viên nhí".
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
const U: Record<string, string> = {};
const W: Record<string, Who> = {};
let province = 0;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

async function call(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who, sql: string, params: unknown[] = []) => (await db.as(who, sql, params)).error ?? "";
const thisYear = new Date().getFullYear();

async function person(k: string, birth: number, role = "student") {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ($1) returning id", [`${k}@vidu.vn`]);
  await db.su("insert into public.profiles (id, display_name, birth_year, province_id, avatar_id, role) values ($1, $2, $3, $4, 'o-to', $5)", [
    u.id,
    `Bạn ${k}`,
    birth,
    province,
    role,
  ]);
  U[k] = u.id;
  W[k] = { id: u.id };
}

/** Ảnh học sinh đã tải xong (giả lập Edge Function: begin → set key → finish). */
async function studentImage(who: string) {
  const id = await call(W[who], "select public.activity_media_begin($1::jsonb)", [
    JSON.stringify({ source: "student", alt: "Ngã tư trước cổng trường", faces_blurred: true }),
  ]);
  await db.su(
    `update public.activity_media set keys = '{"sm":"activity/pub/2026/h-sm.webp","md":"activity/pub/2026/h-md.webp","lg":"activity/pub/2026/h-lg.webp"}',
       width = 1600, height = 900, mime = 'image/webp', original_key = 'activity/orig/2026/' || id || '.webp' where id = $1`,
    [id],
  );
  await call(W[who], "select public.activity_media_finish($1, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj')", [id]);
  return id as string;
}
const submit = (who: string, media: string[], extra: object = {}) =>
  call(W[who], "select public.activity_submission_create($1::jsonb)", [
    JSON.stringify({
      title: "Ngã tư cổng trường",
      description: "Xe máy đỗ lấn vạch giờ tan học, chúng em phải đi xuống lòng đường.",
      province_id: province,
      media_ids: media,
      ...extra,
    }),
  ]);

beforeAll(async () => {
  db = await TestDb.create();
  [{ id: province }] = await db.su<{ id: number }>("select id from public.provinces order by id limit 1");
  await person("hs", thisYear - 18);
  await person("nho", thisYear - 12); // chưa có phụ huynh đồng ý
  await person("gv", thisYear - 35, "teacher");
  const admin = await db.user("qt-gd5@vidu.vn", "admin", "Quản trị GĐ5");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{activity}')", [admin]);
  W.admin = { id: admin, aal: "aal2" };
}, 180_000);

describe("học sinh gửi bài", () => {
  it("chỉ học sinh được lưu điểm mới tải ảnh / gửi bài; học sinh nhỏ chưa có phụ huynh đồng ý bị chặn", async () => {
    expect(await err(W.nho, "select public.activity_media_begin($1::jsonb)", [JSON.stringify({ source: "student", alt: "Ảnh ngã tư cổng trường" })])).toMatch(
      /not_eligible/,
    );
    expect(await err(W.gv, "select public.activity_media_begin($1::jsonb)", [JSON.stringify({ source: "student", alt: "Ảnh ngã tư cổng trường" })])).toMatch(
      /not_eligible/,
    );
    const m = await studentImage("hs");
    const [row] = await db.su<{ faces_blurred: boolean; has_people: boolean; source: string }>(
      "select faces_blurred, has_people, source from public.activity_media where id = $1",
      [m],
    );
    expect(row).toEqual({ faces_blurred: true, has_people: false, source: "student" });
    const s = await submit("hs", [m]);
    expect(s.status).toBe("pending");
    // ảnh đã thuộc bài khác / ảnh của người khác → không dùng được
    expect(
      await err(W.hs, "select public.activity_submission_create($1::jsonb)", [
        JSON.stringify({ title: "Bài trùng ảnh", description: "Mô tả đủ dài cho bài gửi thứ hai.", province_id: province, media_ids: [m] }),
      ]),
    ).toMatch(/bad_media/);
  });
  it("lọc từ tục / số điện thoại; bài chờ duyệt chưa công khai, ảnh chưa công khai", async () => {
    const m = await studentImage("hs");
    expect(
      await err(W.hs, "select public.activity_submission_create($1::jsonb)", [
        JSON.stringify({ title: "Ngã ba", description: "Gọi mình 0912345678 nhé các bạn", province_id: province, media_ids: [m] }),
      ]),
    ).toMatch(/no_contact/);
    const pub = await call("anon", "select public.activity_public_submissions('{}'::jsonb)");
    expect(pub.items).toHaveLength(0);
    const info = await db.as("anon", "select public.activity_media_public($1) ok", [m]);
    expect(info.error ?? "").toMatch(/permission denied/); // hàm nội bộ – khách không gọi được
  });
  it("thầy cô duyệt → bài + ảnh công khai, có biệt danh / tỉnh, KHÔNG email; học sinh thấy trạng thái + lý do từ chối", async () => {
    const [s] = await db.su<{ id: string }>("select id from public.activity_submissions where status = 'pending' limit 1");
    await call(W.admin, "select public.activity_submission_moderate($1, 'publish')", [s.id]);
    const pub = await call("anon", "select public.activity_public_submissions('{}'::jsonb)");
    expect(pub.items).toHaveLength(1);
    expect(pub.items[0]).toMatchObject({ nickname: "Bạn hs", title: "Ngã tư cổng trường" });
    expect(pub.items[0].media).toHaveLength(1);
    expect(JSON.stringify(pub)).not.toMatch(/@vidu\.vn|orig/);
    expect(pub.provinces[0].count).toBe(1);
    const m2 = await studentImage("hs");
    const s2 = await submit("hs", [m2], { title: "Đoạn đường tối" });
    await call(W.admin, "select public.activity_submission_moderate($1, 'reject', 'Ảnh còn thấy rõ biển số xe')", [s2.id]);
    const mine = await call(W.hs, "select public.activity_my_submissions()");
    expect(mine.find((x: Json) => x.id === s2.id)).toMatchObject({ status: "rejected", reject_reason: "Ảnh còn thấy rõ biển số xe" });
    await call(W.hs, "select public.activity_submission_delete($1)", [s2.id]);
    expect(await err(W.hs, "select public.activity_submission_delete($1)", [s.id])).toMatch(/not_found/); // bài đã đăng không tự xoá
  });
  it("huy hiệu Phóng viên nhí: 1 bài được đăng → bậc 1", async () => {
    const st = await call(W.hs, "select public.badge_topics_me()");
    const rep = st.topics.find((x: Json) => x.source === "reporter");
    expect(rep).toMatchObject({ family: "Phóng viên nhí", level: 1 });
    expect(rep.certs[0]).toBe("Có bài điểm nguy hiểm quanh trường đầu tiên được đăng");
    const [v] = await db.su<{ v1: number }>("select v1 from public.badge_topic_values($1) where source = 'reporter'", [U.hs]);
    expect(v.v1).toBe(1);
  });
});

describe("yêu cầu gỡ ảnh", () => {
  it("chỉ service role tạo được; nhận ra bài từ đường dẫn; giới hạn 5 / giờ / máy", async () => {
    const p = {
      content_url: "https://giaothonghocduong.com/diem-nguy-hiem?bai=00000000-0000-4000-8000-000000000000",
      name: "Phụ huynh A",
      email: "PH@vidu.vn",
      relation: "parent",
      reason: "Ảnh có con tôi, tôi chưa đồng ý.",
    };
    expect(await err("anon", "select public.activity_takedown_create($1::jsonb, $2)", [JSON.stringify(p), "a".repeat(64)])).toMatch(/permission denied/);
    const [s] = await db.su<{ id: string }>("select id from public.activity_submissions where status = 'published' limit 1");
    const id = await call("service", "select public.activity_takedown_create($1::jsonb, $2)", [
      JSON.stringify({ ...p, content_url: `https://giaothonghocduong.com/diem-nguy-hiem?bai=${s.id}` }),
      "b".repeat(64),
    ]);
    const [t] = await db.su<{ content_type: string; content_id: string; requester_email: string }>(
      "select content_type, content_id, requester_email from public.activity_takedowns where id = $1",
      [id],
    );
    expect(t).toEqual({ content_type: "submission", content_id: s.id, requester_email: "ph@vidu.vn" });
    for (let i = 0; i < 4; i++) await call("service", "select public.activity_takedown_create($1::jsonb, $2)", [JSON.stringify(p), "b".repeat(64)]);
    expect(await err("service", "select public.activity_takedown_create($1::jsonb, $2)", [JSON.stringify(p), "b".repeat(64)])).toMatch(/rate_limited/);
    // quản trị xác nhận gỡ → bài gửi bị gỡ khỏi trang công khai
    await call(W.admin, "select public.activity_takedown_handle($1, 'remove', 'Đã gỡ theo yêu cầu của phụ huynh')", [id]);
    expect((await call("anon", "select public.activity_public_submissions('{}'::jsonb)")).items).toHaveLength(0);
  });
});
