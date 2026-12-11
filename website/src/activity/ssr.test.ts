// Kiểm phần dựng HTML của hàm Vercel api/hoat-dong.js: thoát ký tự, chặn liên kết lạ, thẻ chia sẻ Zalo / Facebook đúng ảnh bài,
// JSON-LD, dữ liệu trang nhúng không thoát được khỏi thẻ script.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error – tệp JS thuần của hàm Vercel (không có khai báo kiểu)
import { LINK_DOMAINS as SSR_DOMAINS, albumPage, docHtml, feedPage, hrefOk, postPage, render, sitemapXml } from "../../api/_activity-ssr.js";
import { LINK_DOMAINS } from "./doc";

const SB = "https://abc.supabase.co";
const TPL = readFileSync("index.html", "utf8");
const img = (id: string, extra: object = {}) => ({
  id,
  keys: { sm: `activity/pub/2026/${id}-sm.webp`, md: `activity/pub/2026/${id}-md.webp`, lg: `activity/pub/2026/${id}-lg.webp` },
  width: 4000,
  height: 3000,
  blurhash: null,
  alt: "Cổng trường giờ tan học",
  ...extra,
});
const post = {
  id: "p1",
  slug: "buoi-trai-nghiem",
  format: "article",
  title: 'Buổi trải nghiệm <script>alert(1)</script> "điểm mù"',
  summary: "Học sinh ngồi ghế lái",
  blocks: [
    { type: "paragraph", content: [{ type: "text", text: "Xin chào <b>", marks: [{ type: "bold" }] }] },
    { type: "paragraph", content: [{ type: "text", text: "lạ", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] },
    { type: "paragraph", content: [{ type: "text", text: "luật", marks: [{ type: "link", attrs: { href: "https://vbpl.vn/x" } }] }] },
    { type: "activityImage", attrs: { mediaId: "m1", caption: "Ảnh 1" } },
    { type: "activityVideo", attrs: { embedId: "dQw4w9WgXcQ" } },
    { type: "activityQuiz", attrs: { questionId: "q1" } },
    { type: "rawHtml", attrs: { html: "<iframe>" } },
  ],
  cover_id: "m2",
  share_image_id: "m3",
  published_at: "2026-11-09T03:00:00Z",
  updated_at: "2026-11-09T03:00:00Z",
  reading_min: 2,
  author: "Ban biên tập",
  tags: [],
  media: { m1: img("m1"), m2: img("m2"), m3: img("m3") },
  albums: {},
  quizzes: { q1: { prompt: "Đứng ở đâu?", options: [{ id: "a", text: "Sát bánh xe" }] } },
  related: [],
  comment_mode: "preset",
};

describe("dựng HTML trang Hoạt động", () => {
  it("danh sách tên miền liên kết khớp với trình soạn", () => {
    expect(SSR_DOMAINS).toEqual(LINK_DOMAINS);
    expect(hrefOk("javascript:alert(1)")).toBe(false);
    expect(hrefOk("//evil.com")).toBe(false);
    expect(hrefOk("https://evil.vbpl.vn.evil.com")).toBe(false);
    expect(hrefOk("https://vbpl.vn/a")).toBe(true);
  });

  it("thoát ký tự, bỏ liên kết lạ và khối lạ", () => {
    const h = docHtml(post.blocks, { supabaseUrl: SB, media: post.media, quizzes: post.quizzes });
    expect(h).toContain("<strong>Xin chào &lt;b&gt;</strong>");
    expect(h).not.toMatch(/javascript:|<iframe|<b>/);
    expect(h).toContain('<a href="https://vbpl.vn/x" rel="noopener noreferrer">luật</a>');
    expect(h).toContain("activity-public/activity/pub/2026/m1-md.webp");
    expect(h).toContain("youtube.com/watch?v=dQw4w9WgXcQ");
    expect(h).toContain("Câu hỏi nhanh:");
  });

  it("trang bài: thẻ chia sẻ dùng ảnh chia sẻ của bài, kích thước bản lg, JSON-LD Article, dữ liệu trang an toàn", () => {
    const html = render(TPL, postPage(post, SB));
    expect(html).toContain("<title>Buổi trải nghiệm &lt;script&gt;alert(1)&lt;/script&gt; &quot;điểm mù&quot; | Giao Thông Học Đường</title>");
    expect(html).toContain('<meta property="og:image" content="https://abc.supabase.co/storage/v1/object/public/activity-public/activity/pub/2026/m3-lg.webp"');
    expect(html).toContain('<meta property="og:image:width" content="1920"');
    expect(html).toContain('<meta property="og:image:height" content="1440"');
    expect(html).toContain('<meta property="og:type" content="article"');
    expect(html).toContain('<link rel="canonical" href="https://giaothonghocduong.com/hoat-dong/bai-viet/buoi-trai-nghiem" />');
    expect(html).toContain('"@type":"Article"');
    expect(html).not.toContain("<script>alert(1)</script>");
    const data = /<script type="application\/json" id="activity-ssr" data-kind="post" data-key="buoi-trai-nghiem">([^<]*)<\/script>/.exec(html);
    expect(data).toBeTruthy();
    expect(JSON.parse(data![1]).title).toBe(post.title);
    expect(html).toContain('<div id="root"><main class="seo-static">');
  });

  it("bài Video: đường dẫn /video/, JSON-LD VideoObject có thời lượng", () => {
    const pg = postPage({ ...post, format: "video", video_id: "dQw4w9WgXcQ", video_seconds: 95 }, SB);
    expect(pg.path).toBe("/hoat-dong/video/buoi-trai-nghiem");
    expect(pg.jsonLd).toMatchObject({ "@type": "VideoObject", duration: "PT1M35S" });
  });

  it("album: JSON-LD ImageGallery, ghi nguồn ảnh minh hoạ, ảnh chia sẻ là ảnh bìa", () => {
    const a = {
      slug: "gian-hang",
      title: "Gian hàng",
      published_at: "2026-11-09T03:00:00Z",
      items: [
        img("a1", { source: "sample", credit_author: "Nguyễn A", credit_license: "CC BY-SA 4.0", credit_source: "https://commons.wikimedia.org/x" }),
        img("a2"),
      ],
      cover: img("a9"),
      tags: [],
      related: [],
    };
    const pg = albumPage(a, SB);
    expect(pg.image.url).toMatch(/a9-lg\.webp$/);
    expect(pg.jsonLd["@type"]).toBe("ImageGallery");
    expect(pg.jsonLd.image).toHaveLength(2);
    expect(pg.body).toContain("Ảnh minh hoạ: Nguyễn A · CC BY-SA 4.0");
  });

  it("lưới + sitemap", () => {
    const pg = feedPage({ items: [{ kind: "album", id: "x", slug: "gian-hang", title: "Gian hàng", published_at: "2026-11-09T03:00:00Z" }] }, SB);
    expect(pg.body).toContain('<a href="/hoat-dong/album/gian-hang">[Album] Gian hàng</a>');
    const xml = sitemapXml([{ path: "/hoat-dong/album/gian-hang", lastmod: "2026-11-09T03:00:00Z" }]);
    expect(xml).toContain("<loc>https://giaothonghocduong.com/hoat-dong</loc>");
    expect(xml).toContain("<loc>https://giaothonghocduong.com/hoat-dong/album/gian-hang</loc><lastmod>2026-11-09</lastmod>");
  });
});
