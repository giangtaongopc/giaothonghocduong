// Bước sau `vite build`: xuất sẵn HTML cho các trang công khai để máy tìm kiếm và công cụ AI (không chạy JavaScript)
// đọc được nội dung. Nội dung lấy từ src/seo/pages.ts (dựng thành SSR bundle tạm ở dist-ssr/).
//   node scripts/prerender.mjs               → ghi dist/<trang>/index.html, dist/app.html, dist/sitemap.xml, dist/llms.txt
//   node scripts/prerender.mjs --sync-vercel → cập nhật danh sách rewrites trong vercel.json theo các trang (chạy khi thêm trang)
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
const pages = mod.seoPages();
rmSync(SSR, { recursive: true, force: true });

const fileOf = (path) => (path === "/" ? "/index.html" : `${path}/index.html`);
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
const wanted = [...pages.filter((p) => p.path !== "/").map((p) => ({ source: p.path, destination: fileOf(p.path) })), ...DYNAMIC];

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

const STYLE = `<style>.seo-static{max-width:860px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.6;color:#1F2A44}.seo-static a{color:#1F2A44}.seo-static blockquote{border-left:4px solid #FFC20E;margin:8px 0;padding-left:12px;font-style:italic}</style>`;

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`prerender: thiếu thẻ meta ${key} trong index.html`);
  return html.replace(re, `$1${esc(value)}$2`);
}

for (const pg of pages) {
  const url = SITE + pg.path;
  let html = templateSplash.replace(/<title>[^<]*<\/title>/, `<title>${esc(pg.meta.title)}</title>`);
  html = setMeta(html, "name", "description", pg.meta.description);
  html = setMeta(html, "property", "og:title", pg.meta.title);
  html = setMeta(html, "property", "og:description", pg.meta.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "name", "twitter:title", pg.meta.title);
  html = setMeta(html, "name", "twitter:description", pg.meta.description);
  const ld = pg.jsonLd ? `<script type="application/ld+json">${JSON.stringify(pg.jsonLd).replace(/</g, "\\u003c")}</script>` : "";
  html = html.replace("</head>", `<link rel="canonical" href="${url}" />${ld}${STYLE}</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${pg.body}</div>`);
  const out = join(DIST, fileOf(pg.path));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`,
);
writeFileSync(join(DIST, "llms.txt"), mod.llmsTxt(pages));
if (!existsSync(join(DIST, "app.html"))) throw new Error("prerender: thiếu dist/app.html");
console.log(`prerender: ${pages.length} trang, sitemap.xml, llms.txt, app.html`);
