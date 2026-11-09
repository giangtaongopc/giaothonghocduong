// PHÂN HỆ HOẠT ĐỘNG GĐ3 – migration 057: hàm đọc công khai (lưới, bài viết, video, album, banner, sitemap, câu hỏi nhanh).
// Khách chỉ thấy nội dung ĐÃ ĐĂNG, ảnh công khai, biệt danh – không email / bản gốc / đáp án.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
let school = "";
let admin: Who;
let quizId = "";
let otherQuiz = "";
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

async function call(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who, sql: string, params: unknown[] = []) => (await db.as(who, sql, params)).error ?? "";
const P = (t: string) => ({ type: "paragraph", content: [{ type: "text", text: t }] });
const feed = (f: object = {}) => call("anon", "select public.activity_public_feed($1::jsonb)", [JSON.stringify(f)]);

async function media(opts: { people?: boolean; status?: string } = {}) {
  const [m] = await db.su<{ id: string }>(
    `insert into public.activity_media (kind, source, status, school_id, mime, width, height, blurhash, alt, keys, original_key, exif_stripped, has_people)
     values ('image', 'staff', $3, $1, 'image/webp', 1600, 900, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj', 'Cổng trường giờ tan học',
             '{"sm":"activity/pub/2026/a-sm.webp","md":"activity/pub/2026/a-md.webp","lg":"activity/pub/2026/a-lg.webp"}',
             'activity/orig/2026/00000000-0000-4000-8000-000000000001.webp', true, $2) returning id`,
    [school, opts.people ?? false, opts.status ?? "ready"],
  );
  return m.id;
}
async function post(p: object, publish = true) {
  const r = await call(admin, "select public.activity_post_save($1::jsonb)", [JSON.stringify(p)]);
  if (publish) await call(admin, "select public.activity_post_status($1, 'publish')", [r.id]);
  return r as { id: string; slug: string };
}

beforeAll(async () => {
  db = await TestDb.create();
  [{ id: school }] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THCS Công Khai', 'HD-GD3-1') returning id");
  const a = await db.user("qt-gd3@vidu.vn", "admin", "Ban biên tập");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{activity}')", [a]);
  admin = { id: a, aal: "aal2" };
  const q = await db.su<{ id: string }>(
    `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status)
     values (2, 'situation', 'Xe tải đang rẽ phải, em đứng ở đâu?', '[{"id":"a","text":"Sát bánh sau"},{"id":"b","text":"Phía sau, cách xa"}]',
             '{"choice":"b"}', 'Đứng xa phía sau để tài xế thấy em.', '{"doc":"36/2024/QH15"}', 'draft'),
            (2, 'situation', 'Câu khác không nhúng', '[{"id":"a","text":"A"},{"id":"b","text":"B"}]', '{"choice":"a"}', null, '{"doc":"x"}', 'draft')
     returning id`,
  );
  // duyệt thẳng (bỏ qua bước kiểm căn cứ + hình – đã có test riêng ở contestBasis)
  await db.pg.exec("set session_replication_role = replica; update public.contest_questions set status = 'approved'; set session_replication_role = origin;");
  quizId = q[0].id;
  otherQuiz = q[1].id;
}, 180_000);

describe("bài viết công khai", () => {
  it("khách đọc bài đã đăng: tác giả là biệt danh, ảnh không có bản gốc, câu hỏi không có đáp án", async () => {
    const img = await media();
    await post({
      title: "Buổi trải nghiệm điểm mù",
      slug: "buoi-trai-nghiem",
      summary: "Học sinh ngồi ghế lái xe tải",
      cover_id: img,
      blocks: [
        P("Nội dung bài"),
        { type: "activityImage", attrs: { mediaId: img, caption: "Cổng trường" } },
        { type: "activityQuiz", attrs: { questionId: quizId } },
      ],
    });
    const p = await call("anon", "select public.activity_public_post('buoi-trai-nghiem')");
    expect(p.author).toBe("Ban biên tập");
    expect(p.format).toBe("article");
    expect(Object.keys(p.media)).toContain(img);
    const s = JSON.stringify(p);
    expect(s).not.toMatch(/orig|qt-gd3@|"choice"|Sát bánh sau.*"correct"/);
    expect(p.quizzes[quizId].options).toHaveLength(2);
    expect(p.quizzes[quizId].answer).toBeUndefined();
  });
  it("bài nháp không đọc được; không có trường khi chưa bật hiện tên trường", async () => {
    await post({ title: "Bản nháp bí mật", slug: "ban-nhap-bi-mat", blocks: [P("x")] }, false);
    expect(await call("anon", "select public.activity_public_post('ban-nhap-bi-mat')")).toBeNull();
    const p = await call("anon", "select public.activity_public_post('buoi-trai-nghiem')");
    expect(p.school).toBeUndefined();
  });
  it("câu hỏi nhanh: kiểm đáp án ở máy chủ, chỉ với câu đang nhúng trong bài đã đăng", async () => {
    const ok = await call("anon", "select public.activity_quiz_check('buoi-trai-nghiem', $1, 'b')", [quizId]);
    expect(ok).toMatchObject({ correct: true, answer: "b" });
    const no = await call("anon", "select public.activity_quiz_check('buoi-trai-nghiem', $1, 'a')", [quizId]);
    expect(no.correct).toBe(false);
    expect(await err("anon", "select public.activity_quiz_check('buoi-trai-nghiem', $1, 'a')", [otherQuiz])).toMatch(/not_found/);
    expect(await err("anon", "select public.activity_quiz_check('ban-nhap-bi-mat', $1, 'a')", [quizId])).toMatch(/not_found/);
    expect(await err("anon", "select public.activity_quiz_check('buoi-trai-nghiem', $1, '<x>')", [quizId])).toMatch(/bad_choice/);
  });
  it("bài Video: phải có khối video; mã video + thời lượng lấy ra thẻ", async () => {
    expect(
      await err(admin, "select public.activity_post_save($1::jsonb)", [JSON.stringify({ title: "Video thiếu", format: "video", blocks: [P("x")] })]),
    ).toMatch(/video_missing/);
    await post({
      title: "Video thi đấu vòng 1",
      slug: "video-thi-dau",
      format: "video",
      video_seconds: 95,
      blocks: [{ type: "activityVideo", attrs: { embedId: "dQw4w9WgXcQ" } }, P("Mô tả video")],
    });
    const p = await call("anon", "select public.activity_public_post('video-thi-dau')");
    expect(p).toMatchObject({ format: "video", video_id: "dQw4w9WgXcQ", video_seconds: 95 });
    const f = await feed({ kind: "video" });
    expect(f.items.map((i: Json) => i.slug)).toEqual(["video-thi-dau"]);
    expect(f.items[0]).toMatchObject({ kind: "video", video_seconds: 95 });
  });
});

describe("album công khai", () => {
  it("chỉ ảnh công khai; ảnh bị ẩn không hiện; số ảnh đúng", async () => {
    const m1 = await media();
    const m2 = await media();
    const a = await call(admin, "select public.activity_album_save($1::jsonb)", [
      JSON.stringify({
        title: "Gian hàng an toàn giao thông",
        slug: "gian-hang",
        school_id: school,
        show_school: true,
        items: [{ media_id: m1, caption: "Bàn trưng bày" }, { media_id: m2 }],
      }),
    ]);
    await call(admin, "select public.activity_album_status($1, 'publish')", [a.id]);
    let al = await call("anon", "select public.activity_public_album('gian-hang')");
    expect(al.items).toHaveLength(2);
    expect(al.items[0].item_caption).toBe("Bàn trưng bày");
    expect(al.school).toBe("THCS Công Khai");
    await db.su("update public.activity_media set status = 'hidden' where id = $1", [m2]);
    al = await call("anon", "select public.activity_public_album('gian-hang')");
    expect(al.items).toHaveLength(1);
    const f = await feed({ kind: "album" });
    expect(f.items[0]).toMatchObject({ kind: "album", count: 1, school: "THCS Công Khai" });
    expect(f.items[0].thumbs).toHaveLength(1);
  });
});

describe("lưới /hoat-dong", () => {
  it("lọc loại, trường, tháng, ô tìm (ký tự % coi như chữ), tải dần theo con trỏ", async () => {
    const all = await feed();
    expect(all.items.map((i: Json) => i.kind).sort()).toEqual(["album", "post", "video"]);
    expect(all.items.find((i: Json) => i.slug === "ban-nhap-bi-mat")).toBeUndefined();
    expect((await feed({ q: "điểm mù" })).items.map((i: Json) => i.slug)).toEqual(["buoi-trai-nghiem"]);
    expect((await feed({ q: "100%" })).items).toHaveLength(0);
    expect((await feed({ school })).items.map((i: Json) => i.slug)).toEqual(["gian-hang"]);
    expect((await feed({ month: "1999-01" })).items).toHaveLength(0);
    const month = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7);
    expect((await feed({ month })).items).toHaveLength(3);
    const p1 = await feed({ limit: 2 });
    expect(p1.items).toHaveLength(2);
    expect(p1.next).toBeTruthy();
    const p2 = await feed({ limit: 2, ...p1.next });
    expect(p2.items).toHaveLength(1);
    expect(p2.next ?? null).toBeNull();
    const ids = [...p1.items, ...p2.items].map((i: Json) => i.id);
    expect(new Set(ids).size).toBe(3);
    expect(await err("anon", "select public.activity_public_feed($1::jsonb)", [JSON.stringify({ kind: "x" })])).toMatch(/bad_filter/);
    expect(await err("anon", "select public.activity_public_feed($1::jsonb)", [JSON.stringify({ month: "2026-13" })])).toMatch(/bad_filter/);
  });
  it("bộ lọc chỉ liệt kê trường có nội dung bật hiện tên", async () => {
    const f = await call("anon", "select public.activity_public_filters()");
    expect(f.schools).toEqual([{ id: school, name: "THCS Công Khai" }]);
    expect(f.months.length).toBe(1);
  });
  it("sitemap có bài, video, album; không có bản nháp", async () => {
    const r = await db.as<{ path: string }>("anon", "select path from public.activity_public_sitemap()");
    const paths = r.rows!.map((x) => x.path).sort();
    expect(paths).toEqual(["/hoat-dong/album/gian-hang", "/hoat-dong/bai-viet/buoi-trai-nghiem", "/hoat-dong/video/video-thi-dau"]);
  });
  it("khách không gọi trực tiếp được hàm nội bộ", async () => {
    expect(await err("anon", "select public.activity_pub_items()")).toMatch(/permission denied/);
    expect(await err("anon", "select public.activity_pub_media(gen_random_uuid())")).toMatch(/permission denied/);
  });
});

describe("banner", () => {
  it("chỉ banner đã đăng, đang trong lịch, đúng vị trí, có ảnh", async () => {
    const img = await media();
    const base = { title: "Bình chọn sản phẩm", image_desktop_id: img, placement: "home", status: "published", cta_label: "Xem", cta_href: "/hoat-dong" };
    await call(admin, "select public.activity_banner_save($1::jsonb)", [JSON.stringify({ ...base, priority: 5 })]);
    await call(admin, "select public.activity_banner_save($1::jsonb)", [
      JSON.stringify({ ...base, title: "Sắp tới", starts_at: new Date(Date.now() + 86400e3).toISOString() }),
    ]);
    await call(admin, "select public.activity_banner_save($1::jsonb)", [JSON.stringify({ ...base, title: "Bản nháp", status: "draft" })]);
    await call(admin, "select public.activity_banner_save($1::jsonb)", [JSON.stringify({ ...base, title: "Trang hoạt động", placement: "activity" })]);
    const home = await call("anon", "select public.activity_public_banners('home')");
    expect(home.map((b: Json) => b.title)).toEqual(["Bình chọn sản phẩm"]);
    expect(home[0].desktop.keys.md).toMatch(/a-md\.webp$/);
    expect(JSON.stringify(home)).not.toMatch(/orig/);
  });
});

describe("dạng blog (058): lọc danh mục, nhãn; cột phải", () => {
  it("lọc theo danh mục / nhãn; bộ lọc trả danh mục có bài kèm số bài + nhãn đang dùng", async () => {
    const [cat] = await db.su<{ id: string }>("select id from public.activity_categories where slug = 'tin-hoat-dong'");
    await post({ title: "Tin có danh mục", slug: "tin-co-danh-muc", category_id: cat.id, tags: ["diem-mu"], blocks: [P("x")] });
    expect((await feed({ category: "tin-hoat-dong" })).items.map((i: Json) => i.slug)).toEqual(["tin-co-danh-muc"]);
    expect((await feed({ tag: "diem-mu" })).items.map((i: Json) => i.slug)).toEqual(["tin-co-danh-muc"]);
    expect((await feed({ category: "khong-co" })).items).toHaveLength(0);
    const f = await call("anon", "select public.activity_public_filters()");
    expect(f.categories).toEqual([{ slug: "tin-hoat-dong", name: "Tin hoạt động", count: 1 }]);
    expect(f.tags[0]).toMatchObject({ slug: "diem-mu", count: 1 });
  });
});

describe("ảnh đại diện (060)", () => {
  it("bài đã đăng chỉ có ảnh đại diện: thẻ trong lưới có ảnh", async () => {
    const thumb = await media();
    await post({ title: "Bài chỉ có ảnh đại diện", slug: "chi-co-anh-dai-dien", thumb_id: thumb, blocks: [P("x")] });
    const f = await feed({ q: "chỉ có ảnh đại diện" });
    expect(f.items[0].image?.id).toBe(thumb);
  });
});
