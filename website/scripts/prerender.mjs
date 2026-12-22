// Bước sau `vite build`: xuất sẵn HTML cho các trang công khai để máy tìm kiếm và công cụ AI (không chạy JavaScript)
// đọc được nội dung. Nội dung lấy từ src/seo/pages.ts (dựng thành SSR bundle tạm ở dist-ssr/).
//   node scripts/prerender.mjs               → ghi dist/<trang>/index.html, dist/app.html, dist/sitemap.xml, dist/llms.txt
//   node scripts/prerender.mjs --sync-vercel → cập nhật danh sách rewrites trong vercel.json theo các trang (chạy khi thêm trang)
// GĐ4 đa ngôn ngữ: mỗi trang xuất thêm 4 bản /en/…, /zh/…, /ja/…, /ko/… (dịch bằng từ điển theo câu), gắn hreflang qua lại
// giữa 5 bản + x-default = bản tiếng Việt; sitemap.xml liệt kê đủ 5 bản kèm đường dẫn thay thế.
// Vercel: mỗi trang xuất sẵn có rewrite riêng tới tệp của nó; mọi đường dẫn khác → /app.html (khung SPA trống, không có
// canonical) để trang ứng dụng không bị gắn nhầm nội dung, canonical của trang chủ.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const SSR = join(ROOT, "dist-ssr");
const SITE = "https://giaothonghocduong.com";
const syncVercel = process.argv.includes("--sync-vercel");

await build({
  root: ROOT,
  configFile: join(ROOT, "vite.config.ts"),
  logLevel: "warn",
  build: { ssr: "src/seo/pages.ts", outDir: SSR, emptyOutDir: true, copyPublicDir: false },
});
const mod = await import(pathToFileURL(join(SSR, "pages.js")).href);
const LANGS = ["vi", "en", "zh", "ja", "ko"];
const HTML_LANG = { vi: "vi", en: "en", zh: "zh-Hans", ja: "ja", ko: "ko" };
const OG_LOCALE = { vi: "vi_VN", en: "en_GB", zh: "zh_CN", ja: "ja_JP", ko: "ko_KR" };
const LOADING = { vi: "Đang tải…", en: "Loading…", zh: "加载中…", ja: "読み込み中…", ko: "불러오는 중…" };
// Chữ dùng chung trong khung index.html (tên website, ảnh chia sẻ, JSON-LD, <noscript>) – bản dịch cho các trang /en, /zh, /ja, /ko.
// Khẩu hiệu và câu nhắc JavaScript lấy đúng bản đã có trong từ điển seo (src/i18n/dict/<tiếng>/seo.ts).
const SITE_VI = {
  siteName: "Giao Thông Học Đường – Đi học an toàn",
  orgName: "Giao Thông Học Đường",
  imageAlt: "An toàn giao thông học đường – Ý thức hôm nay, tương lai ngày mai.",
  webDesc: "Website vừa học vừa chơi giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn và trò chơi 3D.",
  noscript: "Trang web cần bật JavaScript để hoạt động.",
};
const SITE_TEXT = {
  en: {
    siteName: "Giao Thông Học Đường – Travel to school safely",
    orgName: "Giao Thông Học Đường – School Road Safety",
    imageAlt: "School road safety – Awareness today, a future tomorrow.",
    webDesc: "A learn-and-play website that helps students understand traffic law and the blind spots of large vehicles through short lessons and 3D games.",
    noscript: "This page is an app that runs in the browser – please open it in a browser with JavaScript enabled.",
  },
  zh: {
    siteName: "Giao Thông Học Đường – 安全上学",
    orgName: "Giao Thông Học Đường – 校园交通安全",
    imageAlt: "校园交通安全——今日的意识，明日的未来。",
    webDesc: "边学边玩的网站，通过简短课程和3D游戏帮助学生了解交通法规和大型车辆的盲区。",
    noscript: "本页面是在浏览器中运行的应用——请使用已启用 JavaScript 的浏览器打开。",
  },
  ja: {
    siteName: "Giao Thông Học Đường – 安全に通学しよう",
    orgName: "Giao Thông Học Đường – 学校の交通安全",
    imageAlt: "学校の交通安全 – 今日の意識が、明日の未来をつくる。",
    webDesc: "短いレッスンと3Dゲームで、交通ルールと大型車の死角を学べる、遊びながら学ぶウェブサイト。",
    noscript: "このページはブラウザで動くアプリです – JavaScript を有効にしたブラウザで開いてください。",
  },
  ko: {
    siteName: "Giao Thông Học Đường – 안전하게 등교하기",
    orgName: "Giao Thông Học Đường – 학교 교통안전",
    imageAlt: "학교 교통안전 – 오늘의 의식, 내일의 미래.",
    webDesc: "짧은 수업과 3D 게임으로 교통 법규와 대형 차량의 사각지대를 배우는, 놀면서 배우는 웹사이트.",
    noscript: "이 페이지는 브라우저에서 실행되는 앱이에요 – JavaScript를 켠 브라우저로 열어 주세요.",
  },
};
const byLang = Object.fromEntries(LANGS.map((l) => [l, mod.seoPages(l)]));
const pages = byLang.vi;
rmSync(SSR, { recursive: true, force: true });

/** Đường dẫn thật của một trang theo thứ tiếng: ("/kien-thuc", "en") → "/en/kien-thuc"; ("/", "en") → "/en". */
const urlPath = (path, lang) => (lang === "vi" ? path : `/${lang}${path === "/" ? "" : path}`);
const langsOf = (pg) => (pg.chiTiengViet ? ["vi"] : LANGS);
const fileOf = (p) => (p === "/" ? "/index.html" : `${p}/index.html`);
const all = LANGS.flatMap((l) => byLang[l].map((pg) => ({ ...pg, url: urlPath(pg.path, l) })));
const vercelPath = join(ROOT, "vercel.json");
const vercel = JSON.parse(readFileSync(vercelPath, "utf8"));
// Mọi đường dẫn khác → khung SPA, TRỪ /.well-known/: tệp không có phải trả 404 thật. Nếu trả trang HTML, các trình kiểm tra
// (Lighthouse đọc /.well-known/ai-catalog.json) tưởng có tệp kê khai rồi báo lỗi "JSON không hợp lệ".
const CATCH_ALL = "/((?!\\.well-known/).*)";
// Trang Hoạt động: nội dung đổi liên tục (đăng bài lúc nào cũng được) → không xuất sẵn lúc build mà do hàm Vercel
// api/hoat-dong.js dựng HTML khi có người mở (có ảnh chia sẻ Zalo / Facebook đúng bài, cache CDN 5 phút).
const DYNAMIC = [
  { source: "/hoat-dong", destination: "/api/hoat-dong?r=list" },
  { source: "/hoat-dong/bai-viet/:slug", destination: "/api/hoat-dong?r=post&slug=:slug" },
  { source: "/hoat-dong/video/:slug", destination: "/api/hoat-dong?r=video&slug=:slug" },
  { source: "/hoat-dong/album/:slug", destination: "/api/hoat-dong?r=album&slug=:slug" },
  { source: "/sitemap-hoat-dong.xml", destination: "/api/hoat-dong?r=sitemap" },
];
const wanted = [...all.filter((p) => p.url !== "/").map((p) => ({ source: p.url, destination: fileOf(p.url) })), ...DYNAMIC];

if (syncVercel) {
  vercel.rewrites = [...wanted, { source: CATCH_ALL, destination: "/app.html" }];
  writeFileSync(vercelPath, JSON.stringify(vercel, null, 2) + "\n");
  console.log(`vercel.json: ${wanted.length} rewrites + catch-all /app.html`);
  process.exit(0);
}

// vercel.json phải khớp danh sách trang – lệch thì dừng build (tránh trang xuất sẵn không ai trỏ tới, hoặc trỏ tới tệp không có)
const have = new Map((vercel.rewrites ?? []).map((r) => [r.source, r.destination]));
const missing = wanted.filter((w) => have.get(w.source) !== w.destination).map((w) => w.source);
const last = vercel.rewrites?.at(-1);
if (missing.length || last?.source !== CATCH_ALL || last?.destination !== "/app.html") {
  console.error(
    `prerender: vercel.json chưa khớp (${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "…" : ""}). Chạy: node scripts/prerender.mjs --sync-vercel`,
  );
  process.exit(1);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const template = readFileSync(join(DIST, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) throw new Error('prerender: dist/index.html không có <div id="root"></div> (đã xuất sẵn rồi?)');
// Màn hình chờ lúc tải lần đầu: bản chữ SEO luôn ẩn trên màn hình (vẫn nằm trong HTML – bot không chạy JS đọc mã HTML,
// không đọc CSS) và thay bằng logo + "Đang tải…" tới khi React dựng xong giao diện (createRoot thay toàn bộ #root);
// trang không có bản SEO (app.html) cũng hiện màn hình chờ thay cho trang trắng. Trình duyệt TẮT JavaScript thì
// <noscript> hiện lại bản chữ. Không dùng <script> viết thẳng trong HTML vì CSP chỉ cho script-src 'self'.
const SPLASH =
  `<style>.seo-static{display:none}` +
  `#root:empty,#root:has(>.seo-static){min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#FFFDF5}` +
  `#root:empty::before,#root:has(>.seo-static)::before{content:"";width:96px;height:96px;border-radius:50%;background:#fff url(/icon-192.png) center/cover;box-shadow:0 6px 20px rgba(31,42,68,.18);animation:gthd-pulse 1.2s ease-in-out infinite}` +
  `#root:empty::after,#root:has(>.seo-static)::after{content:"Đang tải…";font:600 16px system-ui,sans-serif;color:#1F2A44}` +
  `@keyframes gthd-pulse{50%{transform:scale(.9);opacity:.75}}@media (prefers-reduced-motion:reduce){#root::before{animation:none}}</style>` +
  `<noscript><style>.seo-static{display:block}#root:has(>.seo-static){display:block;min-height:0}#root::before,#root::after{content:none!important}</style></noscript>`;
const templateSplash = template.replace("</head>", `${SPLASH}</head>`);
writeFileSync(join(DIST, "app.html"), templateSplash);
if (!templateSplash.includes('<html lang="vi">')) throw new Error('prerender: dist/index.html không có <html lang="vi">');

const STYLE = `<style>.seo-static{max-width:860px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.6;color:#1F2A44}.seo-static a{color:#1F2A44}.seo-static blockquote{border-left:4px solid #FFC20E;margin:8px 0;padding-left:12px;font-style:italic}</style>`;

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`prerender: thiếu thẻ meta ${key} trong index.html`);
  return html.replace(re, `$1${esc(value)}$2`);
}

/** Thay chữ dùng chung của khung index.html bằng bản dịch; thiếu chữ gốc (ai đó sửa index.html) thì dừng build. */
function localizeSite(html, lang) {
  const t = SITE_TEXT[lang];
  const swap = (from, to) => {
    if (!html.includes(from)) throw new Error(`prerender: index.html không còn chữ "${from}" – cập nhật SITE_VI`);
    return html.split(from).join(to);
  };
  html = setMeta(html, "property", "og:site_name", t.siteName);
  html = setMeta(html, "property", "og:image:alt", t.imageAlt);
  html = swap(`"name": "${SITE_VI.orgName}"`, `"name": ${JSON.stringify(t.orgName)}`);
  html = swap(`"description": "${SITE_VI.webDesc}"`, `"description": ${JSON.stringify(t.webDesc)}`);
  html = swap(`"inLanguage": "vi"`, `"inLanguage": "${HTML_LANG[lang]}"`);
  html = swap(`<noscript>${SITE_VI.noscript}</noscript>`, `<noscript>${esc(t.noscript)}</noscript>`);
  return html;
}

// Bản tiếng Việt và 4 bản dịch của cùng trang trỏ qua lại nhau (máy tìm kiếm hiện đúng bản cho người đọc từng thứ tiếng)
// Trang chỉ có tiếng Việt (chiTiengViet): không có bản dịch để trỏ tới
const alternates = (path, langs) =>
  langs.map((l) => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${SITE}${urlPath(path, l)}" />`).join("") +
  `<link rel="alternate" hreflang="x-default" href="${SITE}${path}" />`;

for (const pg of all) {
  const url = SITE + pg.url;
  let html = templateSplash
    .replace('<html lang="vi">', `<html lang="${HTML_LANG[pg.lang]}">`)
    .replace('content:"Đang tải…"', `content:"${LOADING[pg.lang]}"`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(pg.meta.title)}</title>`);
  html = setMeta(html, "name", "description", pg.meta.description);
  html = setMeta(html, "property", "og:title", pg.meta.title);
  html = setMeta(html, "property", "og:description", pg.meta.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "name", "twitter:title", pg.meta.title);
  html = setMeta(html, "name", "twitter:description", pg.meta.description);
  if (pg.lang !== "vi") html = localizeSite(html, pg.lang);
  const ld = pg.jsonLd ? `<script type="application/ld+json">${JSON.stringify(pg.jsonLd).replace(/</g, "\\u003c")}</script>` : "";
  const locale =
    `<meta property="og:locale" content="${OG_LOCALE[pg.lang]}" />` +
    langsOf(pg)
      .filter((l) => l !== pg.lang)
      .map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`)
      .join("");
  html = html.replace("</head>", `<link rel="canonical" href="${url}" />${alternates(pg.path, langsOf(pg))}${locale}${ld}${STYLE}</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${pg.body}</div>`);
  const out = join(DIST, fileOf(pg.url));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    all
      .map(
        (p) =>
          `  <url><loc>${SITE}${p.url}</loc><lastmod>${today}</lastmod>` +
          langsOf(p)
            .map((l) => `<xhtml:link rel="alternate" hreflang="${HTML_LANG[l]}" href="${SITE}${urlPath(p.path, l)}"/>`)
            .join("") +
          `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p.path}"/></url>`,
      )
      .join("\n") +
    `\n</urlset>\n`,
);
writeFileSync(join(DIST, "llms.txt"), mod.llmsTxt(pages));
if (!existsSync(join(DIST, "app.html"))) throw new Error("prerender: thiếu dist/app.html");
console.log(
  `prerender: ${pages.length} trang tiếng Việt, ${byLang.en.length} trang có bản dịch 4 thứ tiếng (${all.length} tệp), sitemap.xml, llms.txt, app.html`,
);
