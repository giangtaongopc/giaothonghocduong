// Hàm Vercel: dựng HTML cho /hoat-dong, /hoat-dong/bai-viet/:slug, /hoat-dong/video/:slug, /hoat-dong/album/:slug và
// /sitemap-hoat-dong.xml ngay lúc có người (hoặc máy tìm kiếm, Zalo, Facebook) mở trang → bài vừa đăng có ảnh chia sẻ đúng
// và nội dung đọc được khi tắt JavaScript, không phải build lại web. vercel.json chuyển các đường dẫn trên về đây
// (?r=post&slug=…).
// Dữ liệu: hàm công khai của Supabase (migration 057) bằng khoá CÔNG KHAI (VITE_SUPABASE_*, đã có sẵn trong Vercel) – không
// dùng khoá quản trị. CDN của Vercel giữ trang 5 phút (s-maxage) → đăng / gỡ bài thấy trên web sau tối đa ~5 phút.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { albumPage, feedPage, postPage, render, sitemapXml } from "./_activity-ssr.js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const ANON = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const CACHE = "public, max-age=0, s-maxage=300, stale-while-revalidate=3600";
let templateCache = null;

async function rpc(fn, args) {
  const res = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`rpc ${fn}: ${res.status}`);
  return res.json();
}

/** Khung app.html của chính bản build này (tệp kèm hàm; không có thì tải qua mạng). */
async function template(origin) {
  if (templateCache) return templateCache;
  for (const p of [join(process.cwd(), "dist", "app.html"), join(process.cwd(), "app.html")]) {
    try {
      templateCache = await readFile(p, "utf8");
      return templateCache;
    } catch {
      /* thử cách sau */
    }
  }
  const res = await fetch(new URL("/app.html", origin), { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`app.html: ${res.status}`);
  templateCache = await res.text();
  return templateCache;
}

const html = (body, status = 200, cache = CACHE) =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache } });

export async function GET(request) {
  const url = new URL(request.url);
  const r = url.searchParams.get("r") ?? "list";
  const slug = url.searchParams.get("slug") ?? "";
  let tpl = null;
  try {
    if (r === "sitemap") {
      const rows = await rpc("activity_public_sitemap", {});
      return new Response(sitemapXml(rows), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": CACHE } });
    }
    tpl = await template(url.origin);
    if (!SUPABASE_URL || !ANON) return html(tpl, 200, "no-store");
    if (r !== "list" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return html(tpl, 404, "no-store");
    if (r === "post" || r === "video") {
      const p = await rpc("activity_public_post", { p_slug: slug });
      if (!p) return html(tpl, 404, "public, max-age=0, s-maxage=60");
      // đúng loại đường dẫn: bài Video ở /video/…, bài viết ở /bai-viet/…
      if ((p.format === "video") !== (r === "video"))
        return new Response(null, {
          status: 308,
          headers: { Location: `/hoat-dong/${p.format === "video" ? "video" : "bai-viet"}/${slug}`, "Cache-Control": CACHE },
        });
      return html(render(tpl, postPage(p, SUPABASE_URL)));
    }
    if (r === "album") {
      const a = await rpc("activity_public_album", { p_slug: slug });
      if (!a) return html(tpl, 404, "public, max-age=0, s-maxage=60");
      return html(render(tpl, albumPage(a, SUPABASE_URL)));
    }
    const feed = await rpc("activity_public_feed", { p_filter: { kind: "post", limit: 10 } });
    return html(render(tpl, feedPage(feed, SUPABASE_URL)));
  } catch (e) {
    console.error("hoat-dong ssr:", e instanceof Error ? e.message : e);
    // lỗi máy chủ dữ liệu: vẫn trả khung ứng dụng (trang tự tải nội dung bằng JavaScript), không giữ ở CDN
    if (tpl) return html(tpl, 200, "no-store");
    return new Response(
      r === "sitemap" ? "" : "<!doctype html><meta charset=utf-8><title>Giao Thông Học Đường</title><p>Máy chủ đang bận – tải lại trang sau ít giây.</p>",
      {
        status: 503,
        headers: { "Content-Type": r === "sitemap" ? "application/xml" : "text/html; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "10" },
      },
    );
  }
}
