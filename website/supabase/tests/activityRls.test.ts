// PHÂN HỆ HOẠT ĐỘNG – migration 055 (GĐ1): client không đọc / ghi bảng trực tiếp; media chưa duyệt, giấy đồng ý,
// yêu cầu gỡ không lộ ra học sinh; media công khai chỉ khi nằm trong nội dung đã đăng (ảnh có người phải có đồng ý
// còn hiệu lực); rút lại đồng ý → album / ảnh tự ẩn; bình luận 1 tầng; ràng buộc ảnh sẵn sàng / ảnh minh hoạ.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
let student = "";
let teacher = "";
let otherTeacher = "";
let admin = "";
let school = "";
let otherSchool = "";
type Row = Record<string, unknown>;

const TABLES = [
  "activity_consents",
  "activity_media",
  "activity_albums",
  "activity_album_items",
  "activity_posts",
  "activity_post_revisions",
  "activity_post_media",
  "activity_banners",
  "activity_tags",
  "activity_content_tags",
  "activity_submissions",
  "activity_submission_media",
  "activity_reactions",
  "activity_comment_presets",
  "activity_comments",
  "activity_votes",
  "activity_takedowns",
  "activity_reports",
];

const READY = `{"sm":"activity/pub/2026/a-sm.webp","md":"activity/pub/2026/a-md.webp","lg":"activity/pub/2026/a-lg.webp"}`;
async function media(opts: { people?: boolean; consent?: string | null; status?: string; source?: string; school?: string | null } = {}) {
  const [m] = await db.su<{ id: string }>(
    `insert into public.activity_media (kind, source, status, uploaded_by, school_id, mime, width, height, blurhash, alt, keys, exif_stripped,
       has_people, consent_id, credit_author, credit_source, credit_license)
     values ('image', $1, $2, $3, $4, 'image/webp', 1920, 1080, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj', 'Cổng trường có vạch qua đường', $5::jsonb, true,
       $6, $7, $8, $9, $10) returning id`,
    [
      opts.source ?? "staff",
      opts.status ?? "ready",
      teacher,
      opts.school === undefined ? school : opts.school,
      READY,
      opts.people ?? false,
      opts.consent ?? null,
      opts.source === "sample" ? "Nguyễn Văn Ảnh" : null,
      opts.source === "sample" ? "https://commons.wikimedia.org/wiki/File:Vi_du.jpg" : null,
      opts.source === "sample" ? "CC BY-SA 4.0" : null,
    ],
  );
  return m.id;
}
async function album(status: string, mediaIds: string[], consent: string | null = null) {
  const [a] = await db.su<{ id: string }>(
    "insert into public.activity_albums (slug, title, school_id, status, consent_id, created_by) values ($1, 'Buổi trải nghiệm', $2, $3, $4, $5) returning id",
    [`album-${Math.random().toString(36).slice(2, 10)}`, school, status, consent, teacher],
  );
  for (const [i, m] of mediaIds.entries()) await db.su("insert into public.activity_album_items (album_id, media_id, ord) values ($1, $2, $3)", [a.id, m, i]);
  return a.id;
}
async function consent(opts: { guardian?: boolean; child?: boolean; until?: string | null } = {}) {
  const [c] = await db.su<{ id: string }>(
    `insert into public.activity_consents (school_id, event_name, purpose, method, guardian_consent, child_consent, granted_on, valid_until, created_by)
     values ($1, 'Buổi trải nghiệm điểm mù', 'Chụp và đăng ảnh hoạt động lên giaothonghocduong.com', 'paper_signed', $2, $3, coalesce(least($4::date - 30, current_date - 10), current_date - 10), $4, $5) returning id`,
    [school, opts.guardian ?? true, opts.child ?? true, opts.until ?? null, admin],
  );
  return c.id;
}
const visible = async (who: Who, id: string) => {
  const r = await db.as<Row>(who, "select id from public.activity_media_info(array[$1]::uuid[])", [id]);
  if (r.error) throw new Error(r.error);
  return (r.rows ?? []).length === 1;
};

beforeAll(async () => {
  db = await TestDb.create();
  [{ id: school }] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THCS Thử Nghiệm', 'HD-TEST-1') returning id");
  [{ id: otherSchool }] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THCS Bên Cạnh', 'HD-TEST-2') returning id");
  student = await db.user("hs-hd@vidu.vn", "student", "Học Sinh Hoạt Động");
  teacher = await db.user("gv-hd@vidu.vn", "teacher", "Cô Hoạt Động");
  otherTeacher = await db.user("gv2-hd@vidu.vn", "teacher", "Thầy Trường Khác");
  admin = await db.user("qt-hd@vidu.vn", "admin", "Quản trị hoạt động");
  await db.su("update public.profiles set school_id = $1 where id in ($2, $3)", [school, teacher, student]);
  await db.su("update public.profiles set school_id = $1 where id = $2", [otherSchool, otherTeacher]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{activity}')", [admin]);
}, 180_000);

describe("bảng không cho client đọc / ghi trực tiếp", () => {
  it.each(TABLES)("%s: anon và học sinh đều bị chặn", async (t) => {
    for (const who of ["anon", { id: student }] as Who[]) {
      expect((await db.as(who, `select * from public.${t} limit 1`)).error).toMatch(/permission denied/);
    }
    expect((await db.as({ id: student }, `delete from public.${t}`)).error).toMatch(/permission denied/);
  });
  it("Edge Function (service role) đọc ghi được", async () => {
    expect((await db.as("service", "select count(*) from public.activity_media")).error).toBeUndefined();
  });
});

describe("media chưa duyệt / chưa đăng không lộ", () => {
  it("media đang xử lý: học sinh, khách không thấy; người tải lên và quản trị thấy", async () => {
    const m = await media({ status: "processing" });
    expect(await visible({ id: student }, m)).toBe(false);
    expect(await visible("anon", m)).toBe(false);
    expect(await visible({ id: teacher }, m)).toBe(true);
    expect(await visible({ id: admin, aal: "aal2" }, m)).toBe(true);
    // quản trị chưa đăng nhập 2 lớp → như người thường
    expect(await visible({ id: admin }, m)).toBe(false);
  });
  it("giáo viên trường khác không thấy media chưa đăng của trường này", async () => {
    const m = await media();
    expect(await visible({ id: otherTeacher }, m)).toBe(false);
  });
  it("ảnh sẵn sàng nhưng album còn nháp / chờ duyệt → chưa công khai; đăng rồi → công khai", async () => {
    const m = await media();
    const a = await album("pending", [m]);
    expect(await visible("anon", m)).toBe(false);
    await db.su("update public.activity_albums set status = 'published', published_at = now() where id = $1", [a]);
    expect(await visible("anon", m)).toBe(true);
    expect(await visible({ id: student }, m)).toBe(true);
  });
  it("ảnh có học sinh: đăng album nhưng thiếu / hết hạn / thiếu một bên đồng ý → KHÔNG công khai", async () => {
    const noConsent = await media({ people: true });
    const childOnly = await media({ people: true, consent: await consent({ guardian: false }) });
    const expired = await media({ people: true, consent: await consent({ until: "2020-01-01" }) });
    await album("published", [noConsent, childOnly, expired]);
    for (const m of [noConsent, childOnly, expired]) expect(await visible("anon", m)).toBe(false);
    const ok = await media({ people: true, consent: await consent() });
    await album("published", [ok]);
    expect(await visible("anon", ok)).toBe(true);
  });
  it("ảnh minh hoạ (nguồn mạng) công khai được khi đã ghi đủ tác giả, trang gốc, giấy phép", async () => {
    const m = await media({ source: "sample", school: null });
    expect(await visible("anon", m)).toBe(true);
    const info = await db.as<Row>("anon", "select credit_author, credit_license, alt from public.activity_media_info(array[$1]::uuid[])", [m]);
    expect(info.rows?.[0]).toMatchObject({ credit_author: "Nguyễn Văn Ảnh", credit_license: "CC BY-SA 4.0", alt: "Cổng trường có vạch qua đường" });
  });
  it("hàm công khai không trả khoá bản gốc riêng tư, người tải lên, trường", async () => {
    const r = await db.as<Row>("anon", "select * from public.activity_media_info(array[gen_random_uuid()])");
    expect(r.error).toBeUndefined();
    const cols = await db.su<{ c: string }>("select unnest(proargnames) c from pg_proc where proname = 'activity_media_info'");
    const names = cols.map((x) => x.c);
    for (const bad of ["original_key", "uploaded_by", "school_id", "consent_id", "sha256"]) expect(names).not.toContain(bad);
  });
});

describe("giấy đồng ý và yêu cầu gỡ chỉ quản trị (đăng nhập 2 lớp) xem", () => {
  it("học sinh, giáo viên, quản trị chưa 2 lớp bị chặn; quản trị 2 lớp xem được", async () => {
    await consent();
    await db.su(
      "insert into public.activity_takedowns (content_type, requester_name, requester_email, reason) values ('album', 'Phụ huynh A', 'ph@vidu.vn', 'Xin gỡ ảnh có con tôi trong album.')",
    );
    for (const fn of ["activity_admin_consents()", "activity_admin_takedowns()"]) {
      for (const who of [{ id: student }, { id: teacher }, { id: admin }, "anon"] as Who[]) {
        expect((await db.as(who, `select * from public.${fn}`)).error).toMatch(/not admin|mfa_required|permission denied/);
      }
      const ok = await db.as<Row>({ id: admin, aal: "aal2" }, `select * from public.${fn}`);
      expect(ok.error).toBeUndefined();
      expect((ok.rows ?? []).length).toBeGreaterThan(0);
    }
  });
});

describe("rút lại đồng ý → tự ẩn", () => {
  it("album đã đăng và ảnh gắn với giấy đó ẩn ngay, có nhật ký", async () => {
    const c = await consent();
    const m = await media({ people: true, consent: c });
    const a = await album("published", [m], c);
    expect(await visible("anon", m)).toBe(true);
    await db.su("update public.activity_consents set revoked_at = now(), revoked_reason = 'Phụ huynh rút lại đồng ý' where id = $1", [c]);
    const [st] = await db.su<{ a: string; m: string }>(
      "select (select status from public.activity_albums where id = $1) a, (select status from public.activity_media where id = $2) m",
      [a, m],
    );
    expect(st).toEqual({ a: "archived", m: "hidden" });
    expect(await visible("anon", m)).toBe(false);
    const log = await db.su("select 1 from public.admin_actions where action = 'activity.consent.revoke' and target_id = $1", [c]);
    expect(log.length).toBe(1);
  });
});

describe("ràng buộc dữ liệu", () => {
  it("ảnh không thể 'sẵn sàng' khi thiếu mô tả (alt), blurhash, đủ 3 cỡ hoặc chưa làm sạch EXIF", async () => {
    const bad = ["alt = null", "blurhash = null", `keys = '{"sm":"a","md":"b"}'::jsonb`, "exif_stripped = false"];
    for (const b of bad) {
      const m = await media({ status: "processing" });
      await expect(
        db
          .su(`update public.activity_media set ${b} where id = $1`, [m])
          .then(() => db.su("update public.activity_media set status = 'ready' where id = $1", [m])),
      ).rejects.toThrow(/activity_media_ready_image/);
    }
  });
  it("ảnh minh hoạ thiếu tên tác giả / trang gốc / giấy phép bị từ chối", async () => {
    await expect(db.su("insert into public.activity_media (kind, source, status) values ('image', 'sample', 'processing')")).rejects.toThrow(
      /activity_media_sample_credit/,
    );
  });
  it("mô tả ảnh quá ngắn hoặc có thẻ HTML bị từ chối", async () => {
    await expect(db.su("insert into public.activity_media (kind, source, alt) values ('image', 'staff', 'ngắn')")).rejects.toThrow();
    await expect(db.su("insert into public.activity_media (kind, source, alt) values ('image', 'staff', '<script>alert(1)</script>')")).rejects.toThrow();
  });
  it("video nhúng chỉ nhận mã YouTube hợp lệ", async () => {
    await expect(
      db.su("insert into public.activity_media (kind, source, embed_provider, embed_id) values ('embed', 'staff', 'youtube', 'dQw4w9WgXcQ')"),
    ).resolves.toBeDefined();
    await expect(
      db.su("insert into public.activity_media (kind, source, embed_provider, embed_id) values ('embed', 'staff', 'vimeo', '123')"),
    ).rejects.toThrow();
    await expect(
      db.su("insert into public.activity_media (kind, source, embed_provider, embed_id) values ('embed', 'staff', 'youtube', '\"><iframe')"),
    ).rejects.toThrow();
  });
  it("bình luận chỉ 1 tầng trả lời", async () => {
    const post = (
      await db.su<{ id: string }>("insert into public.activity_posts (slug, title, status) values ('bai-thu', 'Bài thử', 'published') returning id")
    )[0].id;
    const c1 = (
      await db.su<{ id: string }>(
        "insert into public.activity_comments (content_type, content_id, user_id, mode, preset_id, status) values ('post', $1, $2, 'preset', 'hay-qua', 'visible') returning id",
        [post, student],
      )
    )[0].id;
    const c2 = (
      await db.su<{ id: string }>(
        "insert into public.activity_comments (content_type, content_id, user_id, mode, preset_id, parent_id) values ('post', $1, $2, 'preset', 'cam-on', $3) returning id",
        [post, teacher, c1],
      )
    )[0].id;
    await expect(
      db.su(
        "insert into public.activity_comments (content_type, content_id, user_id, mode, preset_id, parent_id) values ('post', $1, $2, 'preset', 'co-len', $3)",
        [post, student, c2],
      ),
    ).rejects.toThrow(/comment_depth/);
  });
  it("biểu cảm và phiếu bình chọn: mỗi người một lần", async () => {
    const id = (await db.su<{ id: string }>("select gen_random_uuid() id"))[0].id;
    await db.su("insert into public.activity_reactions (user_id, content_type, content_id, kind) values ($1, 'post', $2, 'like')", [student, id]);
    await expect(
      db.su("insert into public.activity_reactions (user_id, content_type, content_id, kind) values ($1, 'post', $2, 'clap')", [student, id]),
    ).rejects.toThrow();
    await db.su("insert into public.activity_votes (category, month, user_id, content_type, content_id) values ('best_photo', '2026-11-01', $1, 'media', $2)", [
      student,
      id,
    ]);
    await expect(
      db.su(
        "insert into public.activity_votes (category, month, user_id, content_type, content_id) values ('best_photo', '2026-11-01', $1, 'media', gen_random_uuid())",
        [student],
      ),
    ).rejects.toThrow();
  });
  it("bài gửi của học sinh không có cột toạ độ", async () => {
    const cols = await db.su<{ c: string }>("select column_name c from information_schema.columns where table_name = 'activity_submissions'");
    const names = cols.map((x) => x.c);
    for (const bad of ["lat", "lng", "latitude", "longitude", "location", "geo"]) expect(names).not.toContain(bad);
  });
});

describe("con số công khai", () => {
  it("khách gọi được, chỉ trả số tổng, loại tài khoản thử nghiệm / quản trị / giáo viên", async () => {
    const before = await db.as<{ n: Row }>("anon", "select public.activity_public_numbers() n");
    expect(before.error).toBeUndefined();
    const n0 = before.rows![0].n as { students: number };
    await db.su("update public.profiles set is_test = true where id = $1", [student]);
    const after = (await db.as<{ n: Row }>("anon", "select public.activity_public_numbers() n")).rows![0].n as {
      students: number;
      schools: number;
      plays: number;
    };
    expect(after.students).toBe(n0.students - 1);
    expect(Object.keys(after).sort()).toEqual(["plays", "schools", "students"]);
  });
});

describe("quyền con 'activity'", () => {
  it("có trong danh sách quyền quản trị", async () => {
    const [r] = await db.su<{ ok: boolean }>("select 'activity' = any (public.admin_perm_list()) ok");
    expect(r.ok).toBe(true);
  });
});

describe("luồng tải ảnh: begin → set_key (chỉ Edge Function) → finish", () => {
  const key = (id: string, v: string) => `activity/pub/2026/${id}-${v}.webp`;
  it("học sinh không bắt đầu tải được; giáo viên được; ảnh minh hoạ chỉ quản trị", async () => {
    expect((await db.as({ id: student }, 'select public.activity_media_begin(\'{"alt":"Cổng trường buổi sáng"}\'::jsonb)')).error).toMatch(/not_allowed/);
    expect((await db.as({ id: teacher }, 'select public.activity_media_begin(\'{"source":"sample","alt":"Cổng trường buổi sáng"}\'::jsonb)')).error).toMatch(
      /not_allowed/,
    );
    const r = await db.as<{ id: string }>({ id: teacher }, 'select public.activity_media_begin(\'{"alt":"Cổng trường buổi sáng"}\'::jsonb) id');
    expect(r.error).toBeUndefined();
  });
  it("giáo viên không gắn được giấy đồng ý của trường khác", async () => {
    const [{ id: c }] = await db.su<{ id: string }>(
      "insert into public.activity_consents (school_id, event_name, purpose, method, guardian_consent, child_consent, granted_on) values ($1, 'Sự kiện khác', 'Chụp và đăng ảnh hoạt động trường khác', 'online', true, true, current_date) returning id",
      [otherSchool],
    );
    const r = await db.as({ id: teacher }, "select public.activity_media_begin(jsonb_build_object('alt', 'Cổng trường buổi sáng', 'consent_id', $1::text))", [
      c,
    ]);
    expect(r.error).toMatch(/consent_not_found/);
  });
  it("client không tự ghi khoá R2 (bỏ qua bước làm sạch); hoàn tất khi thiếu cỡ ảnh bị chặn", async () => {
    const id = (await db.as<{ id: string }>({ id: teacher }, 'select public.activity_media_begin(\'{"alt":"Cổng trường buổi sáng"}\'::jsonb) id')).rows![0].id;
    const sk = `select public.activity_media_set_key($1, 'lg', $2, 1000, 1920, 1080, 'image/webp')`;
    expect((await db.as({ id: teacher }, sk, [id, key(id, "lg")])).error).toMatch(/permission denied/);
    expect((await db.as({ id: admin, aal: "aal2" }, sk, [id, key(id, "lg")])).error).toMatch(/permission denied/);
    await db.as("service", sk, [id, key(id, "lg")]);
    expect((await db.as({ id: teacher }, "select public.activity_media_finish($1, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj')", [id])).error).toMatch(
      /activity_media_ready_image/,
    );
    for (const v of ["sm", "md"]) await db.as("service", `select public.activity_media_set_key($1, '${v}', $2, 100, 480, 270, 'image/webp')`, [id, key(id, v)]);
    expect((await db.as({ id: student }, "select public.activity_media_finish($1, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj')", [id])).error).toMatch(/not_allowed/);
    expect((await db.as({ id: teacher }, "select public.activity_media_finish($1, 'LEHV6nWB2yk8pyo0adR*.7kCMdnj')", [id])).error).toBeUndefined();
    const [m] = await db.su<{ status: string; exif_stripped: boolean; width: number }>(
      "select status, exif_stripped, width from public.activity_media where id = $1",
      [id],
    );
    expect(m).toEqual({ status: "ready", exif_stripped: true, width: 1920 });
    // xong rồi thì không ghi thêm tệp được nữa
    expect((await db.as("service", sk, [id, key(id, "lg")])).error).toMatch(/not_processing/);
  });
  it("khoá R2 sai mẫu (chèn đường dẫn) bị từ chối", async () => {
    const id = (await db.as<{ id: string }>({ id: teacher }, 'select public.activity_media_begin(\'{"alt":"Cổng trường buổi sáng"}\'::jsonb) id')).rows![0].id;
    const r = await db.as("service", "select public.activity_media_set_key($1, 'lg', 'activity/pub/2026/../../x.webp', 1, 1, 1, 'image/webp')", [id]);
    expect(r.error).toMatch(/bad_key/);
  });
});

describe("kho ảnh Supabase Storage", () => {
  it("activity-public công khai, chỉ webp ≤ 2 MB; activity-private riêng tư; không policy nào cho client", async () => {
    const b = await db.su<{ id: string; public: boolean; file_size_limit: number; allowed_mime_types: string[] }>(
      "select id, public, file_size_limit, allowed_mime_types from storage.buckets where id like 'activity-%' order by id",
    );
    expect(b).toEqual([
      { id: "activity-private", public: false, file_size_limit: 2097152, allowed_mime_types: ["image/webp", "image/jpeg", "image/png"] },
      { id: "activity-public", public: true, file_size_limit: 2097152, allowed_mime_types: ["image/webp"] },
    ]);
    const pol = await db.su("select 1 from pg_policies where schemaname = 'storage' and (qual like '%activity-%' or with_check like '%activity-%')");
    expect(pol.length).toBe(0);
  });
});
