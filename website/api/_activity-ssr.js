// Dựng HTML cho trang Hoạt động (bài viết, video, album, lưới /hoat-dong) + sitemap – phần THUẦN (không gọi mạng) để test
// được. api/hoat-dong.js lấy dữ liệu từ Supabase rồi gọi các hàm ở đây.
// Mục đích: máy tìm kiếm, Zalo / Facebook (không chạy JavaScript) đọc được tiêu đề, mô tả, ẢNH CHIA SẺ và nội dung ngay khi
// bài vừa đăng – không phải chờ build lại web. Tệp bắt đầu bằng "_" nên Vercel không coi là một hàm riêng.
// SECURITY: mọi chữ từ database đều được thoát ký tự HTML; liên kết kiểm lại theo danh sách tên miền (khớp src/activity/doc.ts);
// không bao giờ chèn chuỗi HTML từ dữ liệu.

export const SITE = "https://giaothonghocduong.com";
const BRAND = "Giao Thông Học Đường";
/** Khớp LINK_DOMAINS ở src/activity/doc.ts (test kiểm hai danh sách giống nhau). */
export const LINK_DOMAINS = ["giaothonghocduong.com", "vbpl.vn", "chinhphu.vn", "baochinhphu.vn", "csgt.vn", "moet.gov.vn", "bocongan.gov.vn"];
const WIDTHS = { sm: 480, md: 1024, lg: 1920 };

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function hrefOk(href) {
  if (typeof href !== "string") return false;
  if (/^\/(?!\/)[A-Za-z0-9/_.#?=&%-]*$/.test(href)) return true;
  const m = /^https:\/\/([A-Za-z0-9.-]+)(?:[/?#]|$)/.exec(href);
  if (!m || /[\s<>"]/.test(href)) return false;
  const host = m[1].toLowerCase();
  return LINK_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}

const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…`);
export const viDate = (iso) => (iso ? new Date(iso).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "");

export function mediaUrl(supabaseUrl, key) {
  return `${String(supabaseUrl).replace(/\/+$/, "")}/storage/v1/object/public/activity-public/${key}`;
}

/** Ảnh chia sẻ: bản lg (≤ 1920 px) + kích thước thật của bản đó. */
export function shareImage(supabaseUrl, m) {
  const key = m?.keys?.lg ?? m?.keys?.md;
  if (!key) return null;
  const max = m.keys.lg ? WIDTHS.lg : WIDTHS.md;
  let w = m.width ?? null;
  let h = m.height ?? null;
  if (w && h) {
    const k = Math.min(1, max / Math.max(w, h));
    w = Math.max(1, Math.round(w * k));
    h = Math.max(1, Math.round(h * k));
  }
  return { url: mediaUrl(supabaseUrl, key), width: w, height: h, alt: m.alt ?? "" };
}

function img(supabaseUrl, m, sizes) {
  const src = m?.keys?.md ?? m?.keys?.lg ?? m?.keys?.sm;
  if (!src) return "";
  const set = ["sm", "md", "lg"]
    .filter((v) => m.keys[v])
    .map((v) => `${mediaUrl(supabaseUrl, m.keys[v])} ${WIDTHS[v]}w`)
    .join(", ");
  const wh = m.width && m.height ? ` width="${Number(m.width)}" height="${Number(m.height)}"` : "";
  return `<img src="${esc(mediaUrl(supabaseUrl, src))}" srcset="${esc(set)}" sizes="${esc(sizes)}"${wh} alt="${esc(m.alt ?? "")}" loading="lazy" style="max-width:100%;height:auto">`;
}

function credit(m) {
  if (m?.source !== "sample" || !m.credit_author) return "";
  const src = m.credit_source && /^https:\/\//.test(m.credit_source) ? ` · <a href="${esc(m.credit_source)}" rel="noopener noreferrer">nguồn</a>` : "";
  return `<small>Ảnh minh hoạ: ${esc(m.credit_author)}${m.credit_license ? ` · ${esc(m.credit_license)}` : ""}${src}</small>`;
}

function marks(text, list) {
  let out = esc(text);
  for (const mk of list ?? []) {
    if (mk.type === "bold") out = `<strong>${out}</strong>`;
    else if (mk.type === "italic") out = `<em>${out}</em>`;
    else if (mk.type === "underline") out = `<u>${out}</u>`;
    else if (mk.type === "strike") out = `<s>${out}</s>`;
    else if (mk.type === "link" && hrefOk(mk.attrs?.href)) {
      const ext = !mk.attrs.href.startsWith("/");
      out = `<a href="${esc(mk.attrs.href)}"${ext ? ' rel="noopener noreferrer"' : ""}>${out}</a>`;
    }
  }
  return out;
}

/** Nội dung khối → HTML tĩnh (chỉ các khối trong danh sách; khối lạ bỏ qua). */
export function docHtml(blocks, ctx) {
  const { supabaseUrl, media = {}, albums = {}, quizzes = {} } = ctx;
  const node = (n, depth = 0) => {
    if (!n || typeof n !== "object" || depth > 12) return "";
    const kids = () => (Array.isArray(n.content) ? n.content.map((c) => node(c, depth + 1)).join("") : "");
    switch (n.type) {
      case "text":
        return marks(n.text, n.marks);
      case "paragraph":
        return `<p>${kids()}</p>`;
      case "heading": {
        const l = [2, 3, 4].includes(Number(n.attrs?.level)) ? Number(n.attrs.level) : 2;
        return `<h${l}>${kids()}</h${l}>`;
      }
      case "bulletList":
        return `<ul>${kids()}</ul>`;
      case "orderedList":
        return `<ol>${kids()}</ol>`;
      case "listItem":
        return `<li>${kids()}</li>`;
      case "blockquote":
        return `<blockquote>${kids()}</blockquote>`;
      case "horizontalRule":
        return "<hr>";
      case "hardBreak":
        return "<br>";
      case "activityImage": {
        const m = media[String(n.attrs?.mediaId)];
        if (!m) return "";
        const cap = typeof n.attrs?.caption === "string" ? esc(n.attrs.caption) : "";
        return `<figure>${img(supabaseUrl, m, "(min-width: 768px) 720px, 100vw")}${cap || credit(m) ? `<figcaption>${cap} ${credit(m)}</figcaption>` : ""}</figure>`;
      }
      case "activityVideo": {
        const id = String(n.attrs?.embedId ?? "");
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return "";
        const cap = typeof n.attrs?.caption === "string" ? esc(n.attrs.caption) : "Video";
        return `<p><a href="https://www.youtube.com/watch?v=${id}" rel="noopener noreferrer">▶ ${cap} (xem trên YouTube)</a></p>`;
      }
      case "activityCta": {
        const href = String(n.attrs?.href ?? "");
        if (!/^\/(?!\/)/.test(href) || !hrefOk(href)) return "";
        return `<p><a href="${esc(href)}"><strong>${esc(n.attrs?.label ?? "Xem thêm")} →</strong></a></p>`;
      }
      case "activityQuiz": {
        const q = quizzes[String(n.attrs?.questionId)];
        if (!q) return "";
        return `<section><p><strong>Câu hỏi nhanh:</strong> ${esc(q.prompt)}</p><ol type="a">${(q.options ?? []).map((o) => `<li>${esc(o.text)}</li>`).join("")}</ol></section>`;
      }
      case "activityAlbum": {
        const a = albums[String(n.attrs?.albumId)];
        if (!a) return "";
        return `<p><a href="/hoat-dong/album/${esc(a.slug)}">Album: ${esc(a.title)} (${Number(a.count) || 0} ảnh)</a></p>`;
      }
      default:
        return "";
    }
  };
  return (Array.isArray(blocks) ? blocks : []).map((b) => node(b)).join("");
}

const kindLabel = { album: "Album", post: "Bài viết", video: "Video", submission: "Học sinh gửi" };
export function cardPath(c) {
  if (c.kind === "album") return `/hoat-dong/album/${c.slug}`;
  if (c.kind === "video") return `/hoat-dong/video/${c.slug}`;
  if (c.kind === "post") return `/hoat-dong/bai-viet/${c.slug}`;
  return null;
}
function cardsHtml(cards) {
  if (!cards?.length) return "";
  return `<ul>${cards
    .map((c) => {
      const p = cardPath(c);
      const t = `[${kindLabel[c.kind] ?? ""}] ${esc(c.title)}`;
      return `<li>${p ? `<a href="${esc(p)}">${t}</a>` : t} – ${esc(viDate(c.published_at))}${c.summary ? `. ${esc(c.summary)}` : ""}</li>`;
    })
    .join("")}</ul>`;
}

const postPath = (p) => `/hoat-dong/${p.format === "video" ? "video" : "bai-viet"}/${p.slug}`;

/** Trang bài viết / video. */
export function postPage(p, supabaseUrl) {
  const path = postPath(p);
  const title = `${p.seo_title ?? p.title} | ${BRAND}`;
  const description = cut(p.seo_description ?? p.summary ?? `${p.title} – Hoạt động của ${BRAND}.`, 170);
  const pick = [p.share_image_id, p.thumb_id, p.cover_id].map((id) => id && p.media?.[id]).find(Boolean) ?? Object.values(p.media ?? {})[0];
  const image = shareImage(supabaseUrl, pick);
  const isVideo = p.format === "video";
  const jsonLd = isVideo
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: p.title,
        description,
        uploadDate: p.published_at,
        ...(image ? { thumbnailUrl: image.url } : {}),
        ...(p.video_seconds ? { duration: `PT${Math.floor(p.video_seconds / 60)}M${p.video_seconds % 60}S` } : {}),
        ...(p.video_id ? { embedUrl: `https://www.youtube-nocookie.com/embed/${p.video_id}` } : {}),
        publisher: { "@type": "Organization", name: BRAND, url: SITE },
      }
    : {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: p.title,
        description,
        datePublished: p.published_at,
        dateModified: p.updated_at ?? p.published_at,
        mainEntityOfPage: SITE + path,
        ...(image ? { image: [image.url] } : {}),
        ...(p.author ? { author: { "@type": "Person", name: p.author } } : {}),
        publisher: { "@type": "Organization", name: BRAND, url: SITE },
        inLanguage: "vi",
      };
  const meta = [p.author ? `Tác giả: ${esc(p.author)}` : "", esc(viDate(p.published_at)), p.reading_min && !isVideo ? `${Number(p.reading_min)} phút đọc` : ""]
    .filter(Boolean)
    .join(" · ");
  const body =
    `<main class="seo-static"><p><a href="/hoat-dong">Hoạt động</a> › ${isVideo ? "Video" : "Bài viết"}</p><article>` +
    `<h1>${esc(p.title)}</h1><p>${meta}</p>${p.summary ? `<p><em>${esc(p.summary)}</em></p>` : ""}` +
    docHtml(p.blocks, { supabaseUrl, media: p.media, albums: p.albums, quizzes: p.quizzes }) +
    `</article>${p.related?.length ? `<h2>Bài liên quan</h2>${cardsHtml(p.related)}` : ""}</main>`;
  return { path, title, description, image, type: isVideo ? "video.other" : "article", jsonLd, body, data: { kind: "post", key: p.slug, value: p } };
}

/** Trang album. */
export function albumPage(a, supabaseUrl) {
  const path = `/hoat-dong/album/${a.slug}`;
  const title = `${a.title} – Album ảnh | ${BRAND}`;
  const description = cut(a.summary ?? `${a.items.length} ảnh – ${a.title}. Hoạt động của ${BRAND}.`, 170);
  const image = shareImage(supabaseUrl, a.cover ?? a.items[0]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: a.title,
    description,
    url: SITE + path,
    datePublished: a.published_at,
    ...(a.event_date ? { temporalCoverage: a.event_date } : {}),
    image: a.items.slice(0, 50).map((m) => ({
      "@type": "ImageObject",
      contentUrl: mediaUrl(supabaseUrl, m.keys.lg ?? m.keys.md),
      description: m.alt ?? undefined,
      ...(m.source === "sample" && m.credit_author ? { creditText: m.credit_author, license: m.credit_source } : {}),
    })),
    publisher: { "@type": "Organization", name: BRAND, url: SITE },
  };
  const body =
    `<main class="seo-static"><p><a href="/hoat-dong">Hoạt động</a> › Album</p><h1>${esc(a.title)}</h1>` +
    `<p>${esc(viDate(a.event_date ?? a.published_at))} · ${a.items.length} ảnh${a.school ? ` · ${esc(a.school)}` : ""}</p>` +
    (a.summary ? `<p>${esc(a.summary)}</p>` : "") +
    a.items
      .map(
        (m) =>
          `<figure>${img(supabaseUrl, m, "(min-width: 768px) 420px, 100vw")}${m.item_caption || m.caption || credit(m) ? `<figcaption>${esc(m.item_caption ?? m.caption ?? "")} ${credit(m)}</figcaption>` : ""}</figure>`,
      )
      .join("") +
    `${a.related?.length ? `<h2>Album khác</h2>${cardsHtml(a.related)}` : ""}</main>`;
  return { path, title, description, image, type: "website", jsonLd, body, data: { kind: "album", key: a.slug, value: a } };
}

/** Lưới /hoat-dong (trang đầu, không lọc). */
export function feedPage(feed, supabaseUrl) {
  const path = "/hoat-dong";
  const title = `Hoạt động – album ảnh, bài viết, video | ${BRAND}`;
  const description = `Album ảnh, bài viết và video các buổi trải nghiệm an toàn giao thông, thi đấu, gian hàng của ${BRAND} cùng bài học sinh gửi.`;
  const first = feed.items.find((c) => c.image)?.image;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: SITE + path,
    hasPart: feed.items.filter(cardPath).map((c) => ({ "@type": c.kind === "album" ? "ImageGallery" : "Article", name: c.title, url: SITE + cardPath(c) })),
  };
  const body = `<main class="seo-static"><h1>Hoạt động</h1><p>${esc(description)}</p>${cardsHtml(feed.items) || "<p>Chưa có hoạt động nào được đăng.</p>"}</main>`;
  return {
    path,
    title,
    description,
    image: first ? shareImage(supabaseUrl, first) : null,
    type: "website",
    jsonLd,
    body,
    data: { kind: "feed", key: "all", value: feed },
  };
}

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  return re.test(html) ? html.replace(re, `$1${esc(value)}$2`) : html.replace("</head>", `<meta ${attr}="${key}" content="${esc(value)}" />\n</head>`);
}
const dropMeta = (html, attr, key) => html.replace(new RegExp(`\\s*<meta ${attr}="${key}" content="[^"]*"\\s*/?>`), "");

const STYLE = `<style>.seo-static{max-width:860px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.6;color:#1F2A44}.seo-static a{color:#1F2A44}.seo-static img{border-radius:12px}.seo-static blockquote{border-left:4px solid #FFC20E;margin:8px 0;padding-left:12px;font-style:italic}</style>`;

/** Ghép trang vào khung app.html (cùng cách scripts/prerender.mjs làm cho trang tĩnh). */
export function render(template, pg) {
  const url = SITE + pg.path;
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(pg.title)}</title>`);
  html = setMeta(html, "name", "description", pg.description);
  html = setMeta(html, "property", "og:type", pg.type);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", pg.title);
  html = setMeta(html, "property", "og:description", pg.description);
  html = setMeta(html, "name", "twitter:title", pg.title);
  html = setMeta(html, "name", "twitter:description", pg.description);
  if (pg.image) {
    html = setMeta(html, "property", "og:image", pg.image.url);
    html = setMeta(html, "property", "og:image:secure_url", pg.image.url);
    html = setMeta(html, "property", "og:image:type", "image/webp");
    html = setMeta(html, "property", "og:image:alt", pg.image.alt || pg.title);
    html = setMeta(html, "name", "twitter:image", pg.image.url);
    html = html.replace(/<link rel="image_src" href="[^"]*"/, `<link rel="image_src" href="${esc(pg.image.url)}"`);
    if (pg.image.width && pg.image.height) {
      html = setMeta(html, "property", "og:image:width", String(pg.image.width));
      html = setMeta(html, "property", "og:image:height", String(pg.image.height));
    } else {
      html = dropMeta(dropMeta(html, "property", "og:image:width"), "property", "og:image:height");
    }
  }
  const ld = `<script type="application/ld+json">${JSON.stringify(pg.jsonLd).replace(/</g, "\\u003c")}</script>`;
  html = html.replace("</head>", `<link rel="canonical" href="${esc(url)}" />${ld}${STYLE}</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${pg.body}</div>`);
  if (pg.data) {
    // dữ liệu trang cho ứng dụng đọc lại (khỏi gọi máy chủ lần nữa) – JSON, "<" được thoát nên không thoát khỏi thẻ script
    const json = JSON.stringify(pg.data.value)
      .replace(/</g, "\\u003c")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
    html = html.replace(
      "</body>",
      `<script type="application/json" id="activity-ssr" data-kind="${esc(pg.data.kind)}" data-key="${esc(pg.data.key)}">${json}</script></body>`,
    );
  }
  return html;
}

/** sitemap-hoat-dong.xml */
export function sitemapXml(rows) {
  const urls = [{ path: "/hoat-dong", lastmod: rows[0]?.lastmod ?? new Date().toISOString() }, ...rows];
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${esc(SITE + u.path)}</loc><lastmod>${esc(String(u.lastmod).slice(0, 10))}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`
  );
}
