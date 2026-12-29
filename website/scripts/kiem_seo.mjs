import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const exists = (name) => existsSync(fileURLToPath(new URL("../" + name, import.meta.url)));
const site = "https://giaothonghocduong.com";
const langs = { vi: "vi", en: "en", zh: "zh-Hans", ja: "ja", ko: "ko" };
const errors = [];
const fail = (url, message) => errors.push(url + " — " + message);
const pathFor = (lang, path) => (lang === "vi" ? path : "/" + lang + (path === "/" ? "" : path));
const htmlFile = (path) => (path === "/" ? "/index.html" : path + "/index.html");
const untrail = (path) => path.replace(/\/+$/, "") || "/";
function split(path) {
  const match = /^\/(en|zh|ja|ko)(?=\/|$)/.exec(path);
  return match ? [match[1], path.slice(match[0].length) || "/"] : ["vi", path];
}
const decode = (str) =>
  str.replace(
    /&(amp|quot|apos|lt|gt|#\d+|#x[0-9a-f]+);/gi,
    (original, key) =>
      ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" })[key] ??
      (key.startsWith("#") ? String.fromCodePoint(key[1].toLowerCase() === "x" ? parseInt(key.slice(2), 16) : Number(key.slice(1))) : original),
  );
const attributes = (tag) =>
  Object.fromEntries([...tag.matchAll(/([-\w:]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, key, d, s]) => [key.toLowerCase(), decode(d ?? s)]));
const tags = (html, name) => [...html.matchAll(new RegExp("<" + name + "\\b(?:\"[^\"]*\"|'[^']*'|[^'\">])*>", "gi"))].map(([tag]) => attributes(tag));

const robotsRules = read("dist/robots.txt")
  .split(/\r?\n/)
  .map((line) => line.replace(/#.*/, "").trim())
  .filter(Boolean);
const robots = [];
let agents = [];
let rulesStarted = false;
for (const rule of robotsRules) {
  const [, name, value] = /^(user-agent|allow|disallow):\s*(.*)$/i.exec(rule) ?? [];
  if (!name) continue;
  if (name.toLowerCase() === "user-agent") {
    if (rulesStarted) agents = [];
    agents.push(value.toLowerCase());
    rulesStarted = false;
  } else {
    rulesStarted = true;
    if (!value) continue;
    const pattern = value.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    robots.push({ agents: [...agents], rule: new RegExp("^" + pattern), size: value.replace(/[*$]/g, "").length, allow: name.toLowerCase() === "allow" });
  }
}
function blocked(path) {
  return [...new Set(robots.flatMap((rule) => rule.agents))].some((agent) => {
    const own = robots.filter((r) => r.agents.includes(agent));
    return (
      (own.length ? own : robots.filter((r) => r.agents.includes("*")))
        .filter((r) => r.rule.test(path))
        .sort((a, b) => b.size - a.size || Number(b.allow) - Number(a.allow))[0]?.allow === false
    );
  });
}

const sitemap = read("dist/sitemap.xml");
const rewrites = new Map(JSON.parse(read("vercel.json")).rewrites.map(({ source, destination }) => [source, destination]));
const pages = new Map();
const titles = new Map();
const descriptions = new Map();
const types = new Map();
const dfsLists = new Map();
const requiredTypes = new Set(["Organization", "WebSite", "BreadcrumbList", "ListItem", "FAQPage", "Question", "Answer", "LearningResource"]);
let longTitles = 0;
let longDescriptions = 0;
let viLongTitles = 0;
let viLongDescriptions = 0;

function unique(value, values, url, label) {
  const key = value.trim().normalize("NFC").replace(/\s+/g, " ").toLowerCase();
  if (!key) fail(url, label + " trống");
  else if (values.has(key)) fail(url, label + " trùng " + values.get(key));
  else values.set(key, url);
}

function hreflangMap(links, url) {
  const result = new Map();
  for (const link of links) {
    if (result.has(link.hreflang)) fail(url, "hreflang lặp " + link.hreflang);
    result.set(link.hreflang, link.href);
  }
  return result;
}

function crawlLd(value, path) {
  if (!value || typeof value !== "object") return;
  if (value["@type"] !== undefined) {
    const list = Array.isArray(value["@type"]) ? value["@type"] : [value["@type"]];
    for (const type of list) {
      if (!requiredTypes.has(type)) fail(path, "JSON-LD có loại ngoài danh sách: " + type);
      types.set(type, (types.get(type) ?? 0) + 1);
    }
  }
  for (const child of Object.values(value)) crawlLd(child, path);
}

for (const [, entry] of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const loc = decode(/<loc>([^<]+)<\/loc>/.exec(entry)?.[1] ?? "");
  let address;
  try {
    address = new URL(loc);
  } catch {
    fail(loc, "địa chỉ sitemap không hợp lệ");
    continue;
  }
  const path = untrail(address.pathname);
  if (loc !== site + path || address.search || address.hash) fail(loc, "địa chỉ sitemap phải là URL chuẩn và không có tham số");
  if (pages.has(path)) {
    fail(path, "lặp URL trong sitemap");
    continue;
  }
  const file = htmlFile(path);
  const [lang, localPath] = split(path);
  const xmlAlt = hreflangMap(tags(entry, "xhtml:link"), path);
  const page = { lang, localPath, xmlAlt, alt: new Map(), links: [], ids: new Set() };
  pages.set(path, page);
  if (!exists("dist" + file)) {
    fail(path, "thiếu tệp " + file);
    continue;
  }
  if (path !== "/" && rewrites.get(path) !== file) fail(path, "thiếu rewrite chính xác tới " + file);
  if (blocked(path)) fail(path, "sitemap khai báo URL bị robots.txt chặn");

  const html = read("dist" + file);
  const head = /<head>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? "";
  const title = decode(/<title>([^<]*)<\/title>/i.exec(head)?.[1] ?? "");
  const meta = tags(head, "meta");
  const description = meta.find((m) => m.name === "description")?.content ?? "";
  unique(title, titles, path, "tiêu đề");
  unique(description, descriptions, path, "mô tả");
  if ([...title].length > 65) {
    longTitles++;
    if (lang === "vi") viLongTitles++;
  }
  if ([...description].length > 160) {
    longDescriptions++;
    if (lang === "vi") viLongDescriptions++;
  }
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1.length !== 1 || !h1[0][1].replace(/<[^>]+>/g, "").trim()) fail(path, "cần đúng một h1 có nội dung");
  if (tags(html, "html")[0]?.lang !== langs[lang]) fail(path, "thuộc tính html lang không đúng");
  const links = tags(head, "link");
  const canon = links.filter((link) => link.rel === "canonical");
  if (canon.length !== 1 || canon[0].href !== loc) fail(path, "canonical khác URL trong sitemap");
  page.alt = hreflangMap(
    links.filter((link) => link.rel === "alternate" && link.hreflang),
    path,
  );
  if (meta.some((m) => /^(robots|googlebot|bingbot)$/i.test(m.name ?? "") && /\b(?:noindex|none)\b/i.test(m.content ?? ""))) fail(path, "có noindex");
  const scripts = [...head.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(([, attr]) => attributes(attr).type === "application/ld+json");
  if (!scripts.length) fail(path, "thiếu JSON-LD");
  for (const [, , contents] of scripts) {
    try {
      const json = JSON.parse(contents);
      if ((Array.isArray(json) ? json : [json]).some((node) => node?.["@context"] !== "https://schema.org")) fail(path, "JSON-LD thiếu context schema.org");
      crawlLd(json, path);
    } catch {
      fail(path, "JSON-LD không đọc được");
    }
  }
  page.links = tags(html, "a");
  page.ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/gi)].map(([, id]) => decode(id)));
}

for (const [source, destination] of rewrites) {
  if (destination === htmlFile(source) && !pages.has(source)) fail(source, "rewrite tĩnh còn tồn tại nhưng URL không có trong sitemap");
}

const exclusions = {
  "/may-chieu": "Màn chiếu theo phiên thi.",
  "/admin": "Khu vực quản trị, kể cả các tuyến con.",
  "/xem-mau-xe": "Công cụ thử mô hình của nhóm phát triển.",
  "/choi-nhanh/mot-minh/:id": "Màn theo bộ câu hỏi được chọn trong phiên.",
  "/choi-nhanh/vao": "Màn nhập mã.",
  "/vao/:ma": "Liên kết mời vào phòng.",
  "/choi-nhanh/p/:id": "Phiên người chơi.",
  "/choi-nhanh/phong/:id": "Phiên chủ phòng.",
  "/choi/:levelId": "Màn tương tác, giới thiệu các bài ở /choi.",
  "/choi/lai-xe": "Màn lựa chọn vai, có đường vào từ /choi.",
  "/choi/lai-xe/xe-may": "Phiên lái tương tác.",
  "/choi/lai-xe/container": "Phiên lái tương tác.",
  "/choi/lai-xe/demo": "Công cụ demo.",
  "/sa-hinh-a1/thu": "Màn điều khiển theo thiết bị, giới thiệu ở /sa-hinh-a1.",
  "/sa-hinh-a1/giam-khao": "Công cụ giám khảo.",
  "/sa-hinh-a1/phong": "Vào phòng thi thử.",
  "/sa-hinh-a1/vao/:ma": "Liên kết mời vào phòng.",
  "/sa-hinh-a1/phong/:id/giam-khao": "Phiên tổ chức thi.",
  "/sa-hinh-a1/p/:id": "Phiên người thi.",
  "/sa-hinh-a1/kiem-tra-ban-phim": "Công cụ kiểm thiết bị.",
  "/huy-hieu": "Thành tích cá nhân từ dữ liệu tài khoản.",
  "/hoat-dong": "Danh sách HTML do API Vercel dựng trực tiếp.",
  "/hoat-dong/album/:slug": "Album xuất bản từ database, HTML qua API.",
  "/hoat-dong/bai-viet/:slug": "Bài xuất bản từ database, HTML qua API.",
  "/hoat-dong/video/:slug": "Video xuất bản từ database, HTML qua API.",
  "/hoat-dong/yeu-cau-go": "Biểu mẫu quyền riêng tư.",
  "/diem-nguy-hiem/gui-bai": "Biểu mẫu gửi bài học sinh.",
  "/chung-nhan": "Chứng nhận của tài khoản.",
  "/verify/:code": "Kết quả tra cứu theo mã.",
  "/giao-vien": "Công cụ thầy cô, kể cả các tuyến con.",
  "/khao-sat": "Vào đợt khảo sát.",
  "/khao-sat/:ma": "Khảo sát theo mã.",
  "/thi": "Vào phiên thi.",
  "/thi/phong/:id": "Phòng thi học sinh.",
  "/dang-nhap": "Tài khoản.",
  "/dangnhap": "Địa chỉ cũ chuyển hướng.",
  "/ho-so": "Hồ sơ tài khoản.",
  "/doi-mat-khau": "Màn tài khoản.",
  "/dat-lai-mat-khau": "Màn tài khoản.",
  "/phu-huynh": "Xác nhận theo lời mời.",
  "/tinh-huong/in": "Bản in, dùng trang nội dung chính để lập chỉ mục.",
  "/th/:id": "Liên kết chia sẻ rút gọn, chuyển hướng.",
  "/tu-dung-nga-tu": "Địa chỉ cũ chuyển hướng.",
  "/*": "Màn không tìm thấy có noindex.",
};

const property = (object, key) => object.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText() === key)?.initializer;
const routerSource = ts.createSourceFile("router.tsx", read("src/app/router.tsx"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const router = routerSource.statements
  .filter(ts.isVariableStatement)
  .flatMap((statement) => [...statement.declarationList.declarations])
  .find((declaration) => declaration.name.getText() === "router")?.initializer;
if (!router || !ts.isCallExpression(router) || !ts.isArrayLiteralExpression(router.arguments[0])) {
  throw new Error("Không đọc được cấu hình createBrowserRouter");
}

const routes = new Set();
function inspectRoutes(array, parent = "/") {
  for (const route of array.elements) {
    if (!ts.isObjectLiteralExpression(route)) {
      fail(parent, "cấu hình route chưa kiểm được: " + route.getText());
      continue;
    }
    const key = property(route, "path");
    if (key && !ts.isStringLiteral(key)) {
      fail(parent, "route cần đường dẫn tĩnh để kiểm");
      continue;
    }
    const path = key ? (key.text.startsWith("/") ? key.text : untrail(parent) === "/" ? "/" + key.text : parent + "/" + key.text) : parent;
    if (key || property(route, "index")?.kind === ts.SyntaxKind.TrueKeyword) routes.add(path);
    const children = property(route, "children");
    if (children && ts.isArrayLiteralExpression(children)) inspectRoutes(children, path);
    else if (children) fail(path, "các route con chưa kiểm được");
  }
}
inspectRoutes(router.arguments[0]);

function matches(pattern, path) {
  if (pattern === path) return true;
  let parts = pattern.split("/");
  const actual = path.split("/");
  if (parts.at(-1)?.endsWith("?") && actual.length < parts.length) parts = parts.slice(0, -1);
  return parts.length === actual.length && parts.every((part, i) => (part.startsWith(":") ? actual[i].length > 0 : part === actual[i]));
}
const basePaths = [...pages.values()].filter((p) => p.lang === "vi").map((p) => p.localPath);
const viOnlyRoutes = ["/thoat-diem-mu", "/thoat-diem-mu/:id", "/thoat-diem-mu/nhom/:so", "/van-ban-luat", "/van-ban-luat/:slug"];
const concreteGames = new Set(["/choi/ghe-tai-xe", "/choi/dung-vi-tri", "/choi/den-truong"]);

function routeExcluded(route) {
  return Object.hasOwn(exclusions, route) || /^\/(?:admin|giao-vien)\//.test(route);
}
for (const route of routes) {
  if (routeExcluded(route)) {
    if (route.startsWith("/hoat-dong") && exclusions[route]?.includes("HTML") && !rewrites.get(route)?.startsWith("/api/hoat-dong?")) {
      fail(route, "route Hoạt động thiếu rewrite động");
    }
    continue;
  }
  const candidates = basePaths.filter((path) => matches(route, path));
  if (!candidates.length) fail(route, "route chưa có HTML hoặc lý do loại trừ");
  for (const path of candidates) {
    for (const lang of viOnlyRoutes.includes(route) ? ["vi"] : Object.keys(langs)) {
      if (!pages.has(pathFor(lang, path))) fail(pathFor(lang, path), "route thiếu bản xuất sẵn");
    }
  }
}
const stationSource = ts.createSourceFile("stations.ts", read("src/route/stations.ts"), ts.ScriptTarget.Latest, true);
const stations = stationSource.statements
  .filter(ts.isVariableStatement)
  .flatMap((statement) => [...statement.declarationList.declarations])
  .find((declaration) => declaration.name.getText() === "STATIONS")?.initializer;
if (!stations || !ts.isArrayLiteralExpression(stations)) throw new Error("Không đọc được các trạm trong stations.ts");
for (const station of stations.elements) {
  const key = ts.isObjectLiteralExpression(station) && property(station, "id");
  if (!key || !ts.isStringLiteral(key)) {
    fail("stations.ts", "trạm cần mã tĩnh để kiểm");
    continue;
  }
  const id = key.text;
  for (const lang of Object.keys(langs)) {
    const path = pathFor(lang, "/duong-den-truong/" + id);
    if (!pages.has(path)) fail(path, "trạm trong stations.ts chưa xuất sẵn");
  }
}

for (const [path, page] of pages) {
  const group = Object.entries(langs).filter(([lang]) => pages.has(pathFor(lang, page.localPath)));
  const expected = new Map(group.map(([lang, html]) => [html, site + pathFor(lang, page.localPath)]));
  expected.set("x-default", site + page.localPath);
  for (const [name, collection] of [
    ["HTML", page.alt],
    ["sitemap", page.xmlAlt],
  ]) {
    if (collection.size !== expected.size) fail(path, "sai số lượng hreflang " + name);
    for (const [lang, url] of expected) {
      if (collection.get(lang) !== url || !pages.has(new URL(url).pathname)) fail(path, "hreflang " + name + " thiếu, sai hoặc không hai chiều: " + lang);
    }
  }
  const internal = [];
  for (const link of page.links) {
    if (!link.href) continue;
    let target;
    try {
      target = new URL(link.href, site + path);
    } catch {
      fail(path, "link không hợp lệ: " + link.href);
      continue;
    }
    if (target.origin !== site) continue;
    const dest = untrail(target.pathname);
    const [lang, local] = split(dest);
    if (lang !== page.lang && (link.hreflang !== langs[lang] || local !== page.localPath)) {
      fail(path, "liên kết lẫn ngôn ngữ: " + link.href);
    }
    if (pages.has(dest)) {
      if (target.hash && !pages.get(dest).ids.has(decodeURIComponent(target.hash.slice(1)))) {
        fail(path, "liên kết tới mục không có trong HTML: " + link.href);
      }
      if (lang === page.lang) internal.push(dest);
    } else if (!(
      concreteGames.has(local) ||
      [...routes].some((route) => route !== "/*" && routeExcluded(route) && matches(route, local) && (!route.includes(":") || rewrites.has(route))) ||
      exists("dist" + dest)
    )) {
      fail(path, "liên kết nội bộ không giải được: " + link.href);
    }
  }
  dfsLists.set(path, internal);
}

for (const lang of Object.keys(langs)) {
  const reachable = new Set();
  const pending = [pathFor(lang, "/")];
  while (pending.length) {
    const path = pending.pop();
    if (reachable.has(path)) continue;
    reachable.add(path);
    pending.push(...(dfsLists.get(path) ?? []));
  }
  for (const [path, page] of pages) if (page.lang === lang && !reachable.has(path)) fail(path, "trang mồ côi trong mạng liên kết cùng ngôn ngữ");
}
if (pages.size < 376) fail("sitemap.xml", "ít hơn 376 URL");

console.log("SEO: " + pages.size + " URL, " + routes.size + " mẫu route, " + (types.get("LearningResource") ?? 0) + " LearningResource.");
console.log(
  "Cảnh báo độ dài (toàn bộ / tiếng Việt): tiêu đề >65: " +
    longTitles +
    " / " +
    viLongTitles +
    ", mô tả >160: " +
    longDescriptions +
    " / " +
    viLongDescriptions +
    ".",
);
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exitCode = 1;
} else {
  console.log("ĐẠT: 0 lỗi.");
}
