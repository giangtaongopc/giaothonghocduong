// Sinh src/content/lawUsage.json: mỗi đoạn trích Luật 36 (LAW36) và luật khác (OTHER_LAWS) đang được trang nào dùng.
// Quét chữ trong mã nguồn (khóa như D22_K2 xuất hiện ở nội dung tình huống, trạm, hỏi đáp…) – chạy trong `npm run build`
// nên trang /minh-bach luôn khớp nội dung thật, không chép tay. Không ghi ngày giờ để tệp không đổi khi nội dung không đổi.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "src");
const OUT = join(SRC, "content", "lawUsage.json");

/** Thứ tự quan trọng: mẫu đầu tiên khớp được dùng. `null` = bỏ qua (định nghĩa, quản trị, SEO, test). */
const AREAS = [
  [/\.test\.tsx?$/, null],
  [/^content\/(law36|otherLaws|lawUsage)\./, null],
  [/^(learn|seo|pages\/Admin)\//, null],
  [/^lib\/legal\./, null],
  [/^(pages\/Transparency|components\/LawQuote|components\/PartBasisQuote)\./, null],
  [/^(content\/vehicleBlindSpots|pages\/Topic\/BlindSpot|game\/vision)/, ["Điểm mù xe lớn", "/chuyen-de/diem-mu"]],
  [/^(situations|pages\/Situations)\//, ["Tình huống 60 giây", "/tinh-huong"]],
  [/^(route|pages\/Route)\//, ["Con đường đến trường", "/duong-den-truong"]],
  [/^(yield|pages\/Yield)\//, ["Nhường đường – xe nào đi trước", "/nhuong-duong"]],
  [/^(content\/faq|pages\/Faq)\./, ["Hỏi đáp", "/hoi-dap"]],
  [/^eval\//, ["Khảo sát trước – sau", "/khao-sat"]],
  [/^(content\/roadVehicles|pages\/Topic\/VehicleTypes)\./, ["Nhận biết các loại xe", "/chuyen-de/nhan-biet-xe"]],
  [/^explode\//, ["Cấu tạo xe (bóc tách 3D)", "/chuyen-de/cau-tao-xe"]],
  [/^(content\/helmet|helmet\/|pages\/Topic\/Helmet)/, ["Mũ bảo hiểm", "/chuyen-de/mu-bao-hiem"]],
  [/^(checkup|pages\/Topic\/Checkup)/, ["Kiểm tra xe trước khi đi", "/chuyen-de/kiem-tra-xe"]],
  [/^(charging|pages\/Topic\/Charging)/, ["Sạc pin an toàn", "/chuyen-de/sac-pin-an-toan"]],
  [/^game\/levels\/goc-nhin-da-tinh-huong\//, ["Góc nhìn đa tình huống", "/goc-nhin-da-tinh-huong"]],
  [/^(game\/drive|pages\/Drive|components\/LaneDrill)/, ["Chế độ Lái xe", "/choi/lai-xe"]],
  [/^journey\//, ["Hành trình đến trường", "/hanh-trinh-den-truong"]],
  [/^(content\/lessons|pages\/Learn)/, ["Bài học Kiến thức", "/kien-thuc"]],
  [/^(contest|content\/dieu27)/, ["Thi đấu", "/thi"]],
  [/^(game\/sahinh|pages\/Sahinh|content\/sahinh)/, ["Sa hình A1", "/sa-hinh-a1"]],
];

const keysOf = (file) => [...readFileSync(join(SRC, file), "utf8").matchAll(/^ {2}([A-Z][A-Z0-9_]*): \{/gm)].map((m) => m[1]);
const LAW36 = keysOf("content/law36.ts");
const OTHER = keysOf("content/otherLaws.ts");

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|json)$/.test(n)) out.push(p);
  }
  return out;
}

const uses = { law36: Object.fromEntries(LAW36.map((k) => [k, new Map()])), other: Object.fromEntries(OTHER.map((k) => [k, new Map()])) };
const unknown = new Set();
for (const abs of walk(SRC)) {
  const rel = relative(SRC, abs).split(sep).join("/");
  const area = AREAS.find(([re]) => re.test(rel));
  if (area && area[1] === null) continue;
  const text = readFileSync(abs, "utf8");
  for (const [group, keys] of [
    ["law36", LAW36],
    ["other", OTHER],
  ]) {
    for (const k of keys) {
      if (!new RegExp(`(?<![A-Za-z0-9_])${k}(?![A-Za-z0-9_])`).test(text)) continue;
      if (!area) {
        unknown.add(rel);
        continue;
      }
      uses[group][k].set(area[1][0], area[1][1]);
    }
  }
}

const plain = (g) =>
  Object.fromEntries(Object.entries(g).map(([k, m]) => [k, [...m].map(([label, to]) => ({ label, to })).sort((a, b) => a.label.localeCompare(b.label, "vi"))]));
const json = `${JSON.stringify({ law36: plain(uses.law36), other: plain(uses.other) }, null, 1)}\n`;
let old = "";
try {
  old = readFileSync(OUT, "utf8");
} catch {
  /* chưa có */
}
if (old !== json) writeFileSync(OUT, json);
const unused = Object.values(uses.law36).filter((m) => m.size === 0).length;
console.log(
  `law-usage: ${LAW36.length} đoạn Luật 36 (${unused} chưa dùng), ${OTHER.length} đoạn luật khác${old === json ? " – không đổi" : " – đã ghi lawUsage.json"}`,
);
if (unknown.size) console.warn(`law-usage: tệp có trích luật nhưng chưa gán khu vực (thêm vào AREAS): ${[...unknown].join(", ")}`);
