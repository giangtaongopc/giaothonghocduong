// SQL 059: 4 bài mẫu (bản nháp) giới thiệu các trang có thật – chạy được khi chưa / đã nạp ảnh mẫu, chạy lại không nhân đôi,
// quản trị đăng được, đăng xong khách đọc được (ảnh minh hoạ có ghi nguồn).
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb } from "./harness";

let db: TestDb;
const SQL = readFileSync("supabase/migrations/059_activity_sample_posts.sql", "utf8");
const SOURCES = [
  "https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg",
  "https://commons.wikimedia.org/wiki/File:Traffic_light_at_Pasteur%E2%80%93Dien_Bien_Phu,_HCMC,_2025.jpg",
  "https://commons.wikimedia.org/wiki/File:Don%27t_be_fooled_by_the_zebra_crossing,_Au_Co_Road,_T%C3%A2y_H%E1%BB%93_(7067710607).jpg",
  "https://commons.wikimedia.org/wiki/File:Full-Face_Helmet_9274.jpg",
];

beforeAll(async () => {
  db = await TestDb.create();
}, 180_000);

describe("bài mẫu Hoạt động (059)", () => {
  it("chưa nạp ảnh mẫu: vẫn tạo 4 bài nháp, không có khối ảnh", async () => {
    const rows = await db.su<{ slug: string; status: string; imgs: number }>(
      `select slug, status, jsonb_array_length(jsonb_path_query_array(blocks, '$.** ? (@.type == "activityImage")')) imgs from public.activity_posts order by slug`,
    );
    expect(rows.map((r) => r.slug)).toEqual(["choi-nhanh-tren-lop", "gioi-thieu-trang-hoat-dong", "goc-nhin-tai-xe-xe-lon", "thi-thu-sa-hinh-a1"]);
    expect(rows.every((r) => r.status === "draft" && Number(r.imgs) === 0)).toBe(true);
  });

  it("đã nạp ảnh mẫu: bài có ảnh bìa + ảnh trong bài; chạy lại không nhân đôi; đăng xong khách đọc được", async () => {
    await db.su("delete from public.activity_posts");
    for (const [i, src] of SOURCES.entries()) {
      await db.su(
        `insert into public.activity_media (kind, source, status, mime, width, height, blurhash, alt, keys, exif_stripped, credit_author, credit_source, credit_license)
         values ('image', 'sample', 'ready', 'image/webp', 1600, 1067, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj', 'Ảnh minh hoạ số ${i} có mô tả',
                 '{"sm":"activity/pub/2026/s${i}-sm.webp","md":"activity/pub/2026/s${i}-md.webp","lg":"activity/pub/2026/s${i}-lg.webp"}', true, 'Tác giả', $1, 'CC BY 2.0')`,
        [src],
      );
    }
    await db.pg.exec(SQL);
    await db.pg.exec(SQL);
    const rows = await db.su<{ n: number; covers: number }>("select count(*)::int n, count(cover_id)::int covers from public.activity_posts");
    expect(rows[0]).toEqual({ n: 4, covers: 4 });
    const admin = await db.user("qt-059@vidu.vn", "admin", "Ban biên tập");
    await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{activity}')", [admin]);
    const [p] = await db.su<{ id: string }>("select id from public.activity_posts where slug = 'gioi-thieu-trang-hoat-dong'");
    const r = await db.as({ id: admin, aal: "aal2" }, "select public.activity_post_status($1, 'publish')", [p.id]);
    expect(r.error).toBeFalsy();
    const pub = await db.as<{ j: { title: string; media: object; tags: { slug: string }[] } }>(
      "anon",
      "select public.activity_public_post('gioi-thieu-trang-hoat-dong') j",
    );
    expect(pub.rows![0].j.title).toBe("Giới thiệu trang Hoạt động của Thoát Điểm Mù");
    expect(Object.keys(pub.rows![0].j.media).length).toBe(1);
    expect(pub.rows![0].j.tags.map((t) => t.slug)).toEqual(["cong-truong"]);
  });
});
