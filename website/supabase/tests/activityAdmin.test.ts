// PHÂN HỆ HOẠT ĐỘNG GĐ2 – migration 056: danh mục, soạn bài (kiểm khối nội dung, lịch sử sửa, khôi phục, hẹn giờ), album,
// banner, giấy đồng ý, hàng chờ duyệt, nhật ký. Quản trị = quyền "activity" + 2 lớp; giáo viên chỉ trường mình, không tự đăng.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
let school = "";
let otherSchool = "";
const W: Record<string, Who> = {};
let teacherId = "";
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

async function call(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who, sql: string, params: unknown[] = []) => (await db.as(who, sql, params)).error ?? "";
const save = (who: Who, p: object) => call(who, "select public.activity_post_save($1::jsonb)", [JSON.stringify(p)]);
const P = (t: string) => ({ type: "paragraph", content: [{ type: "text", text: t }] });

async function readyMedia(opts: { people?: boolean; consent?: string | null; school?: string | null; uploader?: string } = {}) {
  const [m] = await db.su<{ id: string }>(
    `insert into public.activity_media (kind, source, status, uploaded_by, school_id, mime, width, height, blurhash, alt, keys, exif_stripped, has_people, consent_id)
     values ('image', 'staff', 'ready', $1, $2, 'image/webp', 1920, 1080, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj', 'Học sinh xếp hàng qua đường',
             '{"sm":"activity/pub/2026/x-sm.webp","md":"activity/pub/2026/x-md.webp","lg":"activity/pub/2026/x-lg.webp"}', true, $3, $4) returning id`,
    [opts.uploader ?? teacherId, opts.school === undefined ? school : opts.school, opts.people ?? false, opts.consent ?? null],
  );
  return m.id;
}

beforeAll(async () => {
  db = await TestDb.create();
  [{ id: school }] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THCS Soạn Bài', 'HD-GD2-1') returning id");
  [{ id: otherSchool }] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THCS Khác', 'HD-GD2-2') returning id");
  const admin = await db.user("qt-gd2@vidu.vn", "admin", "Quản trị GĐ2");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{activity}')", [admin]);
  teacherId = await db.user("gv-gd2@vidu.vn", "teacher", "Cô Soạn Bài");
  const other = await db.user("gv2-gd2@vidu.vn", "teacher", "Thầy Trường Khác");
  const student = await db.user("hs-gd2@vidu.vn", "student", "Học Sinh GĐ2");
  await db.su("update public.profiles set school_id = $1 where id in ($2, $3)", [school, teacherId, student]);
  await db.su("update public.profiles set school_id = $1 where id = $2", [otherSchool, other]);
  W.admin = { id: admin, aal: "aal2" };
  W.admin1 = { id: admin };
  W.teacher = { id: teacherId };
  W.other = { id: other };
  W.student = { id: student };
}, 180_000);

describe("danh mục (thêm / sửa / xoá – chỉ quản trị 2 lớp)", () => {
  it("quản trị thêm, sửa, xoá; bài trong danh mục bị xoá về chưa phân loại", async () => {
    const id = await call(W.admin, 'select public.activity_category_save(\'{"slug":"su-kien","name":"Sự kiện"}\'::jsonb)');
    await call(W.admin, "select public.activity_category_save($1::jsonb)", [JSON.stringify({ id, slug: "su-kien", name: "Sự kiện lớn" })]);
    const post = await save(W.admin, { title: "Bài có danh mục", slug: "bai-co-danh-muc", blocks: [P("Xin chào")], category_id: id });
    await call(W.admin, "select public.activity_category_delete($1)", [id]);
    const [r] = await db.su<{ c: string | null }>("select category_id c from public.activity_posts where id = $1", [post.id]);
    expect(r.c).toBeNull();
  });
  it("giáo viên, học sinh, quản trị chưa 2 lớp không sửa được danh mục", async () => {
    for (const w of [W.teacher, W.student, W.admin1]) {
      expect(await err(w, 'select public.activity_category_save(\'{"slug":"x-y","name":"Không được"}\'::jsonb)')).toMatch(/not admin|mfa_required/);
    }
  });
  it("trùng đường dẫn → báo slug_taken", async () => {
    expect(await err(W.admin, 'select public.activity_category_save(\'{"slug":"tin-hoat-dong","name":"Trùng"}\'::jsonb)')).toMatch(/slug_taken/);
  });
});

describe("nội dung bài viết: chỉ nhận khối / định dạng trong danh sách", () => {
  const bad: [string, object[]][] = [
    ["thẻ HTML lạ", [{ type: "htmlBlock", attrs: { html: "<script>alert(1)</script>" } }]],
    [
      "liên kết javascript:",
      [{ type: "paragraph", content: [{ type: "text", text: "bấm", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }],
    ],
    [
      "liên kết tới trang ngoài danh sách",
      [{ type: "paragraph", content: [{ type: "text", text: "bấm", marks: [{ type: "link", attrs: { href: "https://lua-dao.example/x" } }] }] }],
    ],
    ["định dạng lạ", [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "textStyle", attrs: { color: "red" } }] }] }]],
    ["tiêu đề cấp 1", [{ type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "To quá" }] }]],
    ["ảnh không có trong thư viện", [{ type: "activityImage", attrs: { mediaId: "00000000-0000-0000-0000-000000000000" } }]],
    ["video không phải mã YouTube", [{ type: "activityVideo", attrs: { embedId: "<iframe>" } }]],
    ["nút dẫn ra trang ngoài", [{ type: "activityCta", attrs: { label: "Bấm đây", href: "https://lua-dao.example" } }]],
    ["câu hỏi chưa duyệt", [{ type: "activityQuiz", attrs: { questionId: "00000000-0000-0000-0000-000000000000" } }]],
  ];
  it.each(bad)("từ chối: %s", async (_name, blocks) => {
    expect(await err(W.admin, "select public.activity_post_save($1::jsonb)", [JSON.stringify({ title: "Bài thử", blocks })])).toMatch(/doc_invalid/);
  });
  it("nhận đủ định dạng thường dùng + liên kết nội bộ / tên miền cho phép; tính phút đọc", async () => {
    const img = await readyMedia();
    const blocks = [
      { type: "heading", attrs: { level: 2, textAlign: "center" }, content: [{ type: "text", text: "Tiêu đề phụ" }] },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Đậm", marks: [{ type: "bold" }] },
          { type: "text", text: " nghiêng gạch chân", marks: [{ type: "italic" }, { type: "underline" }] },
          { type: "text", text: " luật", marks: [{ type: "link", attrs: { href: "https://vbpl.vn/van-ban" } }] },
          { type: "text", text: " bài học", marks: [{ type: "link", attrs: { href: "/kien-thuc/mu-bao-hiem" } }] },
        ],
      },
      { type: "bulletList", content: [{ type: "listItem", content: [P("Ý một")] }] },
      { type: "blockquote", content: [P("Trích dẫn")] },
      { type: "horizontalRule" },
      { type: "activityImage", attrs: { mediaId: img, caption: "Buổi trải nghiệm", size: "wide" } },
      { type: "activityVideo", attrs: { embedId: "dQw4w9WgXcQ" } },
      { type: "activityCta", attrs: { label: "Học bài mũ bảo hiểm", href: "/kien-thuc/mu-bao-hiem" } },
    ];
    const r = await save(W.admin, { title: "Bài đủ định dạng", slug: "bai-du-dinh-dang", blocks });
    const [row] = await db.su<{ reading_min: number; n: number }>(
      "select reading_min, (select count(*)::int from public.activity_post_media where post_id = $1) n from public.activity_posts where id = $1",
      [r.id],
    );
    expect(row).toEqual({ reading_min: 1, n: 1 });
  });
});

describe("dữ liệu thật do trình soạn TipTap xuất ra", () => {
  it("máy chủ nhận đúng định dạng TipTap (textAlign null, đoạn rỗng, danh sách số có start / type)", async () => {
    const blocks = [
      { type: "heading", attrs: { textAlign: null, level: 2 }, content: [{ type: "text", text: "Buổi trải nghiệm điểm mù" }] },
      {
        type: "bulletList",
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                attrs: { textAlign: "center" },
                content: [
                  { type: "text", text: "Sáng nay các bạn " },
                  { type: "text", marks: [{ type: "bold" }], text: "ngồi thử ghế tài xế" },
                ],
              },
            ],
          },
        ],
      },
      { type: "orderedList", attrs: { start: 1, type: null }, content: [{ type: "listItem", content: [{ type: "paragraph", attrs: { textAlign: null } }] }] },
      { type: "activityVideo", attrs: { embedId: "dQw4w9WgXcQ", caption: "Video buổi học" } },
      { type: "activityCta", attrs: { label: "Học bài điểm mù", href: "/kien-thuc/diem-mu-xe-lon" } },
      { type: "paragraph", attrs: { textAlign: null } },
    ];
    const r = await save(W.admin, { title: "Bài từ trình soạn", blocks });
    expect(r.version).toBe(1);
  });
});

describe("soạn bài: lịch sử sửa, khôi phục, xung đột, quyền", () => {
  it("mỗi lần lưu một bản; khôi phục bản cũ thành bản mới", async () => {
    const r1 = await save(W.admin, { title: "Bài lịch sử", slug: "bai-lich-su", blocks: [P("Bản một")] });
    const r2 = await save(W.admin, { id: r1.id, version: r1.version, title: "Bài lịch sử (sửa)", blocks: [P("Bản hai")], note: "Sửa lỗi chính tả" });
    expect(r2.version).toBe(2);
    const got = await call(W.admin, "select public.activity_post_get($1)", [r1.id]);
    expect(got.revisions.map((x: Json) => x.version)).toEqual([2, 1]);
    expect(got.revisions[0].note).toBe("Sửa lỗi chính tả");
    const r3 = await call(W.admin, "select public.activity_post_restore($1, 1)", [r1.id]);
    expect(r3.version).toBe(3);
    const [p] = await db.su<{ title: string; t: string }>("select title, blocks #>> '{0,content,0,text}' t from public.activity_posts where id = $1", [r1.id]);
    expect(p).toEqual({ title: "Bài lịch sử", t: "Bản một" });
  });
  it("hai người cùng sửa: bản đang mở cũ → post_conflict", async () => {
    const r1 = await save(W.admin, { title: "Bài xung đột", blocks: [P("A")] });
    await save(W.admin, { id: r1.id, version: 1, title: "Bài xung đột", blocks: [P("B")] });
    expect(
      await err(W.admin, "select public.activity_post_save($1::jsonb)", [JSON.stringify({ id: r1.id, version: 1, title: "Bài xung đột", blocks: [P("C")] })]),
    ).toMatch(/post_conflict/);
  });
  it("giáo viên: bài gắn trường mình, không tự đăng được, gửi duyệt được; giáo viên trường khác không mở được", async () => {
    const r = await save(W.teacher, { title: "Bài của cô", blocks: [P("Nội dung")], school_id: otherSchool });
    const [row] = await db.su<{ school_id: string }>("select school_id from public.activity_posts where id = $1", [r.id]);
    expect(row.school_id).toBe(school); // không gắn được trường khác
    expect(await err(W.teacher, "select public.activity_post_status($1, 'publish')", [r.id])).toMatch(/not_allowed/);
    expect(await call(W.teacher, "select public.activity_post_status($1, 'submit')", [r.id])).toBe("pending");
    expect(await err(W.other, "select public.activity_post_get($1)", [r.id])).toMatch(/not_allowed/);
    expect(await err(W.student, "select public.activity_post_list()")).toMatch(/not_allowed/);
    const q = await call(W.teacher, "select public.activity_queue()");
    expect(q.posts.some((x: Json) => x.id === r.id)).toBe(true);
    expect(q.takedowns).toEqual([]); // giáo viên không thấy yêu cầu gỡ (có email người yêu cầu)
    // quản trị trả lại có lý do → về nháp kèm lý do
    expect(await err(W.admin, "select public.activity_post_status($1, 'reject')", [r.id])).toMatch(/reason_required/);
    expect(await call(W.admin, "select public.activity_post_status($1, 'reject', 'Thiếu ảnh minh hoạ')", [r.id])).toBe("draft");
  });
  it("giáo viên không dùng được ảnh của trường khác", async () => {
    const foreign = await readyMedia({ school: otherSchool, uploader: (W.other as { id: string }).id });
    const blocks = [{ type: "activityImage", attrs: { mediaId: foreign } }];
    expect(await err(W.teacher, "select public.activity_post_save($1::jsonb)", [JSON.stringify({ title: "Mượn ảnh", blocks })])).toMatch(/doc_invalid:image/);
    expect(
      await err(W.teacher, "select public.activity_post_save($1::jsonb)", [JSON.stringify({ title: "Mượn ảnh bìa", blocks: [P("x")], cover_id: foreign })]),
    ).toMatch(/doc_invalid:image/);
  });
});

describe("đăng bài / hẹn giờ: ảnh có người phải có giấy đồng ý còn hiệu lực", () => {
  it("ảnh có người không có đồng ý → không đăng được; gắn đồng ý → đăng được", async () => {
    const img = await readyMedia({ people: true });
    const r = await save(W.admin, { title: "Bài có ảnh học sinh", blocks: [{ type: "activityImage", attrs: { mediaId: img } }], thumb_id: img });
    expect(await err(W.admin, "select public.activity_post_status($1, 'publish')", [r.id])).toMatch(/consent_required/);
    const c = await call(W.admin, "select public.activity_consent_save($1::jsonb)", [
      JSON.stringify({
        school_id: school,
        event_name: "Buổi ngoại khoá",
        purpose: "Chụp và đăng ảnh hoạt động lên giaothonghocduong.com",
        method: "paper_signed",
        guardian_consent: true,
        child_consent: true,
        granted_on: "2026-11-01",
      }),
    ]);
    await call(W.admin, "select public.activity_media_update($1, $2::jsonb)", [img, JSON.stringify({ consent_id: c })]);
    expect(await call(W.admin, "select public.activity_post_status($1, 'publish')", [r.id])).toBe("published");
    // ảnh đã đăng → công khai qua hàm đọc
    const vis = await db.as("anon", "select id from public.activity_media_info(array[$1]::uuid[])", [img]);
    expect(vis.rows?.length).toBe(1);
  });
  it("hẹn giờ: tới giờ thì tự đăng (pg_cron gọi activity_publish_due)", async () => {
    const r = await save(W.admin, { title: "Bài hẹn giờ", blocks: [P("Sắp đăng")] });
    expect(await err(W.admin, "select public.activity_post_status($1, 'schedule', null, now() - interval '1 minute')", [r.id])).toMatch(/bad_time/);
    expect(await call(W.admin, "select public.activity_post_status($1, 'schedule', null, now() + interval '1 hour')", [r.id])).toBe("scheduled");
    await db.su("update public.activity_posts set publish_at = now() - interval '1 second' where id = $1", [r.id]);
    await db.su("select public.activity_publish_due()");
    const [p] = await db.su<{ status: string }>("select status from public.activity_posts where id = $1", [r.id]);
    expect(p.status).toBe("published");
    const [job] = await db.su<{ n: number }>("select count(*)::int n from cron.job where jobname = 'activity-publish-due'");
    expect(job.n).toBe(1);
  });
});

describe("album, banner, thư viện ảnh", () => {
  it("album có ảnh có người: phải gắn giấy đồng ý mới đăng được", async () => {
    const img = await readyMedia({ people: true });
    const a = await call(W.admin, "select public.activity_album_save($1::jsonb)", [
      JSON.stringify({ title: "Album ngoại khoá", school_id: school, items: [{ media_id: img, caption: "Xếp hàng" }] }),
    ]);
    expect(await err(W.admin, "select public.activity_album_status($1, 'publish')", [a.id])).toMatch(/consent_required/);
    const got = await call(W.admin, "select public.activity_album_get($1)", [a.id]);
    expect(got.items[0].caption).toBe("Xếp hàng");
  });
  it("banner: chỉ quản trị; liên kết ngoài danh sách bị chặn; đăng phải có ảnh", async () => {
    const b = { title: "Bình chọn sản phẩm", placement: "home", cta_label: "Bình chọn", cta_href: "https://lua-dao.example" };
    expect(await err(W.teacher, "select public.activity_banner_save($1::jsonb)", [JSON.stringify(b)])).toMatch(/not admin/);
    expect(await err(W.admin, "select public.activity_banner_save($1::jsonb)", [JSON.stringify(b)])).toMatch(/link_not_allowed/);
    expect(
      await err(W.admin, "select public.activity_banner_save($1::jsonb)", [JSON.stringify({ ...b, cta_href: "/hoat-dong", status: "published" })]),
    ).toMatch(/banner_image_required/);
    const img = await readyMedia();
    const id = await call(W.admin, "select public.activity_banner_save($1::jsonb)", [
      JSON.stringify({ ...b, cta_href: "/hoat-dong", status: "published", image_desktop_id: img }),
    ]);
    expect(id).toMatch(/[0-9a-f-]{36}/);
  });
  it("thư viện: giáo viên không thấy ảnh trường khác; ảnh đang dùng không xoá được", async () => {
    const mine = await readyMedia();
    const foreign = await readyMedia({ school: otherSchool, uploader: (W.other as { id: string }).id });
    const rows = (await db.as<{ id: string }>(W.teacher, "select id from public.activity_media_list()")).rows!.map((r) => r.id);
    expect(rows).toContain(mine);
    expect(rows).not.toContain(foreign);
    await save(W.admin, { title: "Dùng ảnh", blocks: [{ type: "activityImage", attrs: { mediaId: mine } }] });
    expect(await err(W.teacher, "select public.activity_media_delete($1)", [mine])).toMatch(/media_in_use/);
    const free = await readyMedia();
    const del = await call(W.teacher, "select public.activity_media_delete($1)", [free]);
    expect(del.public.length).toBe(3);
  });
});

describe("hàng chờ, yêu cầu gỡ, nhật ký", () => {
  it("yêu cầu gỡ: quản trị gỡ → album ẩn ngay; nhật ký ghi lại", async () => {
    const img = await readyMedia();
    const a = await call(W.admin, "select public.activity_album_save($1::jsonb)", [JSON.stringify({ title: "Album sẽ gỡ", items: [{ media_id: img }] })]);
    await call(W.admin, "select public.activity_album_status($1, 'publish')", [a.id]);
    const [t] = await db.su<{ id: string }>(
      "insert into public.activity_takedowns (content_type, content_id, requester_name, requester_email, reason) values ('album', $1, 'Phụ huynh B', 'b@vidu.vn', 'Ảnh có con tôi, xin gỡ giúp.') returning id",
      [a.id],
    );
    const q = await call(W.admin, "select public.activity_queue()");
    expect(q.takedowns.some((x: Json) => x.id === t.id && x.requester_email === "b@vidu.vn")).toBe(true);
    await call(W.admin, "select public.activity_takedown_handle($1, 'remove', 'Đã gỡ theo yêu cầu phụ huynh')", [t.id]);
    const [st] = await db.su<{ status: string }>("select status from public.activity_albums where id = $1", [a.id]);
    expect(st.status).toBe("archived");
    const log = (await db.as<{ action: string }>(W.admin, "select action from public.activity_log_list(50)")).rows!.map((r) => r.action);
    expect(log).toContain("activity.takedown.remove");
    expect(log).toContain("activity.album.publish");
    expect(await err(W.teacher, "select * from public.activity_log_list()")).toMatch(/not admin/);
  });
  it("bootstrap: quản trị thấy mọi giấy đồng ý; giáo viên chỉ của trường mình", async () => {
    const mgr = await call(W.admin, "select public.activity_admin_bootstrap()");
    const t = await call(W.teacher, "select public.activity_admin_bootstrap()");
    expect(mgr.is_manager).toBe(true);
    expect(t.is_manager).toBe(false);
    expect(t.consents.every((c: Json) => c.school_id === school)).toBe(true);
    expect(t.schools).toEqual([]);
    expect(mgr.categories.length).toBeGreaterThanOrEqual(3);
  });
});
