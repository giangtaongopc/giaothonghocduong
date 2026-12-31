// Nội dung HTML tĩnh của các trang công khai – chỉ dùng lúc BUILD (scripts/prerender.mjs dựng thành SSR bundle rồi ghi
// dist/<đường dẫn>/index.html). Máy tìm kiếm và công cụ AI không chạy JavaScript vẫn đọc được chữ, tiêu đề, căn cứ luật;
// người dùng thật vẫn thấy ứng dụng React như cũ (React thay nội dung trong #root khi tải xong).
// Chỉ ghép lại nội dung đã có trong code (bài học, điểm mù, tình huống, hỏi – đáp, đoạn luật nguyên văn) – không thêm chữ mới
// về luật ở đây.
// GĐ4 – đa ngôn ngữ: seoPages(lang) dựng cùng các trang cho từng thứ tiếng (đường dẫn /en/…, /zh/…, /ja/…, /ko/…), dịch bằng
// từ điển theo câu đã có (src/seo/seoTx.ts); câu chỉ có ở trang SEO nằm trong khu vực `seo`. Trích luật: bản dịch tham khảo
// kèm nguyên văn tiếng Việt.
import { FAQ } from "@/content/faq";
import { LAW36, type LawKey } from "@/content/law36";
import { LESSONS } from "@/content/lessons";
import { GENERAL_LAWS, storyPath, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { SITUATIONS } from "@/situations/catalog";
import { byRoute } from "@/situations/content";
import { STAGES } from "@/situations/types";
import { SCENARIOS_IT_XE } from "@/game/levels/goc-nhin-da-tinh-huong/scenarios";
import { HEAVY } from "@/game/logic/heavy";
import { langPath, LANGS, type Lang } from "@/i18n";
import { lawRef, type Tx } from "@/i18n/tx";
import { cacBuoc, soNhom, tenVai, THAM_DINH_NOTE } from "@/diemMu/data";
import { metaNhom, metaTinhHuong, metaTrangChinh, nhomMo, tinhHuongMo } from "@/diemMu/timKiem";
import { TEN_TRANG, metaDanhMuc, metaVanBan, VAN_BAN } from "@/vanBanLuat/danhMuc";
import { doanDangTrich } from "@/vanBanLuat/dangTrich";
import luat36Json from "@/vanBanLuat/data/luat-36-2024.json";
import duongBoJson from "@/vanBanLuat/data/luat-duong-bo-35-2024.json";
import duongSatJson from "@/vanBanLuat/data/luat-duong-sat-95-2025.json";
import duongThuyJson from "@/vanBanLuat/data/luat-duong-thuy-noi-dia.json";
import nd168Json from "@/vanBanLuat/data/nghi-dinh-168-2024.json";
import qcvn41Json from "@/vanBanLuat/data/qcvn-41-2024.json";
import tt38Json from "@/vanBanLuat/data/thong-tu-38-2024.json";
import { nhanDieu } from "@/vanBanLuat/neo";
import type { OBang, VanBan } from "@/vanBanLuat/types";
import { DEFAULT_META, lessonMeta, situationMeta, SITE_URL, STATIC_META, trMeta, vehicleMeta, type PageMeta } from "./meta";
import { seoPack, seoTx } from "./seoTx";
import { LEARNING_INTRO, learningMeta, stationMeta, type LearningPath } from "./contentMeta";
import { STATIONS } from "@/route/stations";
import { LEVELS } from "@/game/levels";
import { SA_DISCLAIMER } from "@/pages/SaHinh/saHinhText";
import { HELMET_TYPES, HELMET_STD } from "@/content/helmet";
import { CHECK_ITEMS, CHECK_VEHICLES } from "@/checkup/checkup";
import { HAZARDS } from "@/charging/charging";
import { GROUPS, ROAD_VEHICLES } from "@/content/roadVehicles";
import { BICYCLE_PARTS_FOR_SEED, EXPLODE_VEHICLES } from "@/explode/seedParts";

export interface SeoPage {
  /** Đường dẫn tiếng Việt (không tiền tố thứ tiếng) – dùng ghép hreflang giữa các bản */
  path: string;
  /** Thứ tiếng của bản này; đường dẫn thật = langPath(path, lang) */
  lang: Lang;
  meta: PageMeta;
  /** HTML đặt trong <div id="root"> */
  body: string;
  /** Dữ liệu cấu trúc schema.org riêng của trang */
  jsonLd?: object;
  /** Trang chỉ có tiếng Việt (nội dung chưa dịch): không ghép hreflang với bản /en, /zh… */
  chiTiengViet?: boolean;
}

const FACEBOOK = "https://www.facebook.com/giaothonghocduongofficial/";

// Thứ tiếng đang dựng (đặt trong seoPages) – các hàm dựng trang bên dưới dùng chung
let L: Lang = "vi";
let tx: Tx = seoTx("vi");
const ref = (s: string) => lawRef(s, tx);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const p = (s: string) => `<p>${esc(s)}</p>`;
/** Liên kết; đường dẫn trong web tự thêm tiền tố thứ tiếng (/en/…). */
const a = (href: string, label: string) => `<a href="${esc(href.startsWith("/") ? langPath(href, L) : href)}">${esc(label)}</a>`;
const ul = (items: readonly string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

/** Đoạn luật nguyên văn kèm điều, khoản. */
function lawQuote(key: LawKey, gist?: string): string {
  const l = LAW36[key];
  const law = `${tx("Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15")} – ${ref(l.article)}, ${ref(l.clause)}`;
  const original = `<blockquote lang="vi">${l.lines.map(p).join("")}</blockquote>`;
  if (L === "vi") return `<figure>${gist ? p(gist) : ""}<figcaption>${esc(law)} (nguyên văn):</figcaption>${original}</figure>`;
  // thứ tiếng khác: bản dịch tham khảo trước, nguyên văn tiếng Việt (căn cứ pháp lý) sau
  return (
    `<figure>${gist ? p(tx(gist)) : ""}<figcaption>${esc(law)} – ${esc(tx("bản dịch tham khảo"))}:</figcaption><blockquote>${l.lines.map((x) => p(tx(x))).join("")}</blockquote>` +
    `<p>${esc(tx("Nguyên văn tiếng Việt:"))}</p>${original}</figure>`
  );
}

const nav = () =>
  ul([
    a("/", tx("Trang chủ")),
    a("/kien-thuc", tx("Kiến thức")),
    a("/chuyen-de/diem-mu", tx("Điểm mù xe lớn 3D")),
    a("/thoat-diem-mu", tx("Thoát Điểm Mù")),
    ...(L === "vi" ? [a("/van-ban-luat", TEN_TRANG)] : []),
    a("/tinh-huong", tx("Tình huống trên đường đến trường")),
    a("/nhuong-duong", tx("Xe nào đi trước?")),
    a("/sa-hinh-a1", tx("Sa hình A1")),
    a("/hoi-dap", tx("Hỏi – đáp")),
    a("/duong-den-truong", tx("Con đường đến trường")),
    a("/choi", tx("Góc nhìn tài xế")),
    a("/xep-hang", tx("Bảng xếp hạng")),
    a("/quyen-rieng-tu", tx("Chính sách dữ liệu")),
    a("/tra-cuu", tx("Tra cứu chứng nhận")),
    a("/nguon", tx("Nguồn tài liệu và tài nguyên")),
  ]);

/** Liên kết sang các bản thứ tiếng khác của cùng trang (người đọc và bot đều thấy). */
const otherLangs = (path: string) =>
  `<p>${LANGS.filter((l) => l.code !== L)
    .map((l) => `<a href="${esc(langPath(path, l.code))}" hreflang="${l.html}" lang="${l.html}">${esc(l.label)}</a>`)
    .join(" · ")}</p>`;

function page(path: string, meta: PageMeta, main: string, jsonLd?: object, chiTiengViet = false): SeoPage {
  const body =
    `<div class="seo-static"><header><p>${a("/", "").replace("></a>", "><strong>Giao Thông Học Đường</strong></a>")} – giaothonghocduong.com</p><nav aria-label="${esc(tx("Mục chính"))}">${nav()}</nav>${chiTiengViet ? "" : otherLangs(path)}</header>` +
    `<main>${main}</main>` +
    `<footer><p>${esc(tx("Giao Thông Học Đường là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước."))} ${a(FACEBOOK, tx("Facebook Giao thông học đường"))} · ${a("/minh-bach", tx("Nguồn và độ chính xác"))}</p></footer></div>`;
  const resourceType = path.startsWith("/kien-thuc/")
    ? "Bài học"
    : path.startsWith("/chuyen-de/")
      ? "Chuyên đề"
      : path.startsWith("/tinh-huong/") || /^\/thoat-diem-mu\/BM\d+$/.test(path)
        ? "Tình huống"
        : path.startsWith("/duong-den-truong/") || practiceTitle(path)
          ? "Luyện tập"
          : undefined;
  const resource = resourceType && {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: meta.title.replace(/ \| Giao Thông Học Đường$/, ""),
    description: meta.description,
    learningResourceType: tx(resourceType),
    inLanguage: LANGS.find((l) => l.code === L)!.html,
    url: SITE_URL + langPath(path, L),
  };
  return { path, lang: L, meta, body, jsonLd: resource ? (jsonLd ? [jsonLd, resource] : resource) : jsonLd, chiTiengViet };
}

const breadcrumb = (items: readonly [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name: tx(name), item: SITE_URL + langPath(path, L) })),
});

function home(): SeoPage {
  const vehicles = Object.values(VEHICLE_CONTENT);
  const desc = (path: string) => esc(tx(STATIC_META[path].description));
  return page(
    "/",
    trMeta(DEFAULT_META, tx),
    `<h1>${esc(tx("Giao Thông Học Đường – Đi học an toàn"))}</h1>` +
      p(
        tx(
          "Giao Thông Học Đường (giaothonghocduong.com) là website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn: học bài ngắn trước, rồi luyện bằng cảnh 3D, tình huống trên đường đến trường và trò chơi. Chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.",
        ),
      ) +
      `<h2>${esc(tx("Học"))}</h2>` +
      ul(LESSONS.map((l) => `${a(`/kien-thuc/${l.slug}`, tx(l.title))}: ${esc(tx(l.summary))}`)) +
      relatedLearning(topicPaths) +
      `<h2>${esc(tx("Điểm mù 6 loại xe lớn (3D)"))}</h2>` +
      ul(vehicles.map((v) => `${a(storyPath(v.id), tx(v.name))}: ${esc(tx(v.highlight))}`)) +
      `<h2>${esc(tx("Luyện tập"))}</h2>` +
      ul([
        `${a("/tinh-huong", tx("Tình huống trên đường đến trường"))}: ${desc("/tinh-huong")}`,
        `${a("/nhuong-duong", tx("Xe nào đi trước?"))}: ${desc("/nhuong-duong")}`,
        `${a("/mo-phong-tinh-huong-giao-thong", tx("Mô phỏng tình huống giao thông"))}: ${desc("/mo-phong-tinh-huong-giao-thong")}`,
        `${a("/sa-hinh-a1", tx("Sa hình A1"))}: ${desc("/sa-hinh-a1")}`,
        `${a("/choi-nhanh", tx("Chơi nhanh cả lớp"))}: ${desc("/choi-nhanh")}`,
        `${a("/tinh-huong-bien-doi", tx("Tình huống biến đổi – mỗi lần chơi một cảnh mới"))}: ${desc("/tinh-huong-bien-doi")}`,
        `${a("/goc-nhin-da-tinh-huong", tx("Góc nhìn đa tình huống"))}: ${desc("/goc-nhin-da-tinh-huong")}`,
      ]) +
      `<h2>${esc(tx("Câu hỏi thường gặp"))}</h2>` +
      ul(FAQ.map((f) => a(`/hoi-dap#${f.id}`, tx(f.q)))),
  );
}

const topicPaths = [
  "/chuyen-de/mu-bao-hiem",
  "/chuyen-de/nhan-biet-xe",
  "/chuyen-de/cau-tao-xe",
  "/chuyen-de/kiem-tra-xe",
  "/chuyen-de/sac-pin-an-toan",
] as const;

const relatedLearning = (paths: readonly LearningPath[]) => ul(paths.map((path) => a(path, tx(LEARNING_INTRO[path][0]))));

function topicPages(): SeoPage[] {
  const parts = BICYCLE_PARTS_FOR_SEED();
  const sections: Record<(typeof topicPaths)[number], string> = {
    "/chuyen-de/mu-bao-hiem":
      `<h2>${esc(tx("Ai phải đội mũ bảo hiểm?"))}</h2>` +
      lawQuote("D33_K2") +
      `<h2>${esc(tx("Mũ có mấy loại, gồm những bộ phận gì?"))}</h2>` +
      ul(HELMET_TYPES.map((h) => esc(tx(h.name)))) +
      `<h2>${esc(tx("Mũ thật hay “mũ thời trang”? Soi nhãn và dấu CR"))}</h2>` +
      ul(HELMET_STD.QCVN2_2_3_1.lines.map((line) => esc(tx(line)))),
    "/chuyen-de/nhan-biet-xe": GROUPS.map(
      (group) =>
        `<h2>${esc(tx(group.name))}</h2>` +
        ul(
          ROAD_VEHICLES.filter((v) => v.group === group.id).map(
            (v) => `<strong>${esc(tx(v.name))}</strong> · ${esc(v.recognize.map((line) => tx(line)).join(" "))}`,
          ),
        ),
    ).join(""),
    "/chuyen-de/cau-tao-xe":
      Object.entries(EXPLODE_VEHICLES)
        .map(
          ([id, name]) =>
            `<h2>${esc(tx(name))}</h2>` +
            ul(parts.filter((part) => part.vehicle === id).map((part) => `<strong>${esc(tx(part.name))}</strong> · ${esc(tx(part.note))}`)),
        )
        .join("") + relatedLearning(["/chuyen-de/mu-bao-hiem", "/chuyen-de/kiem-tra-xe"]),
    "/chuyen-de/kiem-tra-xe": CHECK_VEHICLES.map((v) => `<h2>${esc(tx(v.name))}</h2>` + ul(CHECK_ITEMS[v.id].map((item) => esc(tx(item.how))))).join(""),
    "/chuyen-de/sac-pin-an-toan": `<h2>${esc(tx("Ghi nhớ khi sạc xe điện"))}</h2>` + ul(HAZARDS.map((h) => esc(tx(h.why)))),
  };
  return topicPaths.map((path) => {
    const [heading, intro] = LEARNING_INTRO[path];
    const meta = learningMeta(path, tx);
    return page(
      path,
      meta,
      `<h1>${esc(tx(heading))}</h1>` + p(tx(intro, { n: ROAD_VEHICLES.length })) + sections[path] + `<p>${a("/kien-thuc", tx("Kiến thức"))}</p>`,
      breadcrumb([
        ["Trang chủ", "/"],
        ["Kiến thức", "/kien-thuc"],
        [heading, path],
      ]),
    );
  });
}

function schoolRoadPages(): SeoPage[] {
  const root = "/duong-den-truong";
  const [heading, intro] = LEARNING_INTRO[root];
  const meta = learningMeta(root, tx);
  const hazard = "/diem-nguy-hiem";
  const [hazardName, hazardIntro] = LEARNING_INTRO[hazard];
  return [
    page(
      root,
      meta,
      `<h1>${esc(tx(heading))}</h1>` +
        p(tx(intro)) +
        ul(STATIONS.map((s) => `${a(`${root}/${s.id}`, tx(s.name))} · ${esc(tx(s.short))}`)) +
        relatedLearning([hazard]),
      breadcrumb([
        ["Trang chủ", "/"],
        [heading, root],
      ]),
    ),
    ...STATIONS.map((s, i) => {
      const next = STATIONS[i + 1];
      const path = `${root}/${s.id}`;
      return page(
        path,
        stationMeta(s, tx),
        `<h1>${esc(s.emoji + " " + tx(s.name))}</h1>` +
          p(tx(s.short)) +
          `<h2>${esc(tx("Đây là đường gì?"))}</h2>` +
          ul(s.recognize.map((tip) => esc(tx(tip.text)))) +
          `<h2>${esc(tx("Đi qua đoạn đường này thế nào cho an toàn?"))}</h2>` +
          ul(s.safe.map((tip) => esc(tx(tip.text)))) +
          (s.pending ? p(tx(s.pending)) : "") +
          (s.questions.length ? `<h2>${esc(tx("Ghép biển"))}</h2>` + ul(s.questions.map((q) => esc(tx(q.prompt)))) : "") +
          ul([a(root, tx("Bản đồ các trạm")), ...(next ? [a(`${root}/${next.id}`, tx(next.name))] : [])]),
        breadcrumb([
          ["Trang chủ", "/"],
          [heading, root],
          [s.name, path],
        ]),
      );
    }),
    page(
      hazard,
      learningMeta(hazard, tx),
      `<h1>${esc(tx(hazardName))}</h1>` + p(tx(hazardIntro)) + relatedLearning([root]),
      breadcrumb([
        ["Trang chủ", "/"],
        [hazardName, hazard],
      ]),
    ),
  ];
}

function knowledgeList(): SeoPage {
  const meta = trMeta(STATIC_META["/kien-thuc"], tx);
  return page(
    "/kien-thuc",
    meta,
    `<h1>${esc(tx("Khám phá kiến thức giao thông"))}</h1>` +
      p(meta.description) +
      ul(LESSONS.map((l) => `${a(`/kien-thuc/${l.slug}`, tx("Bài {n}: {x}", { n: l.order, x: tx(l.title) }))} – ${esc(tx(l.summary))}`)) +
      relatedLearning(topicPaths),
    breadcrumb([
      ["Trang chủ", "/"],
      ["Kiến thức", "/kien-thuc"],
    ]),
  );
}

function lessonPages(): SeoPage[] {
  return LESSONS.map((l) => {
    const path = `/kien-thuc/${l.slug}`;
    const main =
      `<article><h1>${esc(tx("Bài {n}: {x}", { n: l.order, x: tx(l.title) }))}</h1>` +
      p(tx(l.intro)) +
      `<h2>${esc(tx("Điều cần nhớ"))}</h2>` +
      ul(l.points.map((x) => esc(tx(x)))) +
      `<h2>${esc(tx("Thẻ ghi nhớ"))}</h2>` +
      `<dl>${l.cards.map((c) => `<dt>${esc(tx(c.front))}</dt><dd>${esc(tx(c.back))}</dd>`).join("")}</dl>` +
      `<h2>${esc(tx("Câu hỏi ôn tập"))}</h2>` +
      `<ol>${l.quiz
        .map(
          (q) =>
            `<li>${p(tx(q.q))}${ul(q.options.map((o) => esc(tx(o))))}<p>${esc(tx("Đáp án: {x}.", { x: tx(q.options[q.answer]) }))} ${esc(tx(q.explain))}</p></li>`,
        )
        .join("")}</ol>` +
      `<h2>${esc(tx("Nguồn"))}</h2>` +
      ul(l.sources.map((s) => esc(s.name + (s.note ? ` – ${tx(s.note)}` : "")))) +
      `</article>`;
    return page(
      path,
      lessonMeta(l, tx),
      main,
      breadcrumb([
        ["Trang chủ", "/"],
        ["Kiến thức", "/kien-thuc"],
        [l.title, path],
      ]),
    );
  });
}

function vehiclePages(): SeoPage[] {
  return Object.values(VEHICLE_CONTENT).map((v) => {
    const path = storyPath(v.id);
    const zones = Object.values(v.zones);
    const main =
      `<article><h1>${esc(tx("Điểm mù của {xe}", { xe: tx(v.phrase) }))}</h1>` +
      p(tx(v.intro)) +
      p(tx(v.highlight)) +
      `<h2>${esc(tx("Các vùng điểm mù"))}</h2>` +
      ul(zones.map((z) => `<strong>${esc(tx(z.title))}</strong>: ${esc(tx(z.text))} ${esc(tx(z.tip))}`)) +
      `<h2>${esc(tx(v.special.title))}</h2>` +
      p(tx(v.special.text)) +
      `<h2>${esc(tx("Ba điều cần nhớ"))}</h2>` +
      ul(v.tips.map((x) => esc(tx(x)))) +
      p(tx(v.summary)) +
      (v.facts?.length
        ? `<h2>${esc(tx("Thông tin thêm"))}</h2>` + ul(v.facts.map((f) => `${esc(tx(f.text))} (${esc(tx("Nguồn: {x}", { x: f.source }))})`))
        : "") +
      `<h2>${esc(tx("Luật nói gì?"))}</h2>` +
      [...v.laws, ...GENERAL_LAWS].map((l) => lawQuote(l.key, l.gist)).join("") +
      `<h2>${esc(tx("Xem điểm mù các loại xe khác"))}</h2>` +
      ul(Object.values(VEHICLE_CONTENT).map((o) => a(storyPath(o.id), tx(o.name)))) +
      `</article>`;
    return page(
      path,
      vehicleMeta(v, tx),
      main,
      breadcrumb([
        ["Trang chủ", "/"],
        ["Điểm mù xe lớn", "/chuyen-de/diem-mu"],
        [v.name, path],
      ]),
    );
  });
}

const situations = () => [...SITUATIONS].sort(byRoute);

function situationList(): SeoPage {
  const meta = trMeta(STATIC_META["/tinh-huong"], tx);
  const byStage = Object.entries(STAGES).map(([id, st]) => {
    const list = situations().filter((s) => s.stage === id);
    return list.length
      ? `<h2>${esc(tx(st.name))}</h2>${p(tx(st.place))}${ul(list.map((s) => `${a(`/tinh-huong/${s.id}`, tx(s.title))} – ${esc(tx(s.brief))}`))}`
      : "";
  });
  return page("/tinh-huong", meta, `<h1>${esc(tx("Tình huống trên đường đến trường"))}</h1>` + p(meta.description) + byStage.join(""));
}

const OUTCOME = { safe: "An toàn", near: "Suýt va chạm", crash: "Va chạm" } as const;

function situationPages(): SeoPage[] {
  return situations().map((s) => {
    const path = `/tinh-huong/${s.id}`;
    const main =
      `<article><h1>${esc(tx(s.title))}</h1>` +
      p(`${tx(STAGES[s.stage].name)} · ${tx(s.brief)}`) +
      `<h2>${esc(tx(s.question))}</h2>` +
      `<ol>${s.choices.map((c) => `<li><strong>${esc(tx(c.text))}</strong> – ${esc(tx(OUTCOME[c.outcome]))}. ${esc(tx(c.explain))}</li>`).join("")}</ol>` +
      `<h2>${esc(tx("Bài học"))}</h2>` +
      p(tx(s.lesson)) +
      (s.basis.skill ? p(tx("Kỹ năng an toàn (không phải câu chữ của luật): {x}", { x: tx(s.basis.skill) })) : "") +
      (s.basis.laws?.length ? `<h2>${esc(tx("Căn cứ"))}</h2>` + s.basis.laws.map((l) => lawQuote(l.key, l.gist)).join("") : "") +
      p(tx("Trên web, tình huống chạy bằng cảnh 3D: xem, dừng đúng lúc nguy hiểm, chọn cách xử lý rồi thấy hậu quả.")) +
      `</article>`;
    return page(
      path,
      situationMeta(s, tx),
      main,
      breadcrumb([
        ["Trang chủ", "/"],
        ["Tình huống", "/tinh-huong"],
        [s.title, path],
      ]),
    );
  });
}

function faqPage(): SeoPage {
  const meta = trMeta(STATIC_META["/hoi-dap"], tx);
  const main =
    `<h1>${esc(tx("Hỏi – đáp an toàn giao thông"))}</h1>` +
    p(meta.description) +
    FAQ.map(
      (f) =>
        `<section id="${f.id}"><h2>${esc(tx(f.q))}</h2>${f.a.map((x) => p(tx(x))).join("")}` +
        (f.advice ? p(tx("(Lời khuyên an toàn – không phải câu chữ của luật.)")) : "") +
        (f.laws ?? []).map((k) => lawQuote(k)).join("") +
        (f.links?.length ? ul(f.links.map((l) => a(l.to, tx(l.label)))) : "") +
        `</section>`,
    ).join("");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: LANGS.find((l) => l.code === L)!.html,
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: tx(f.q),
      acceptedAnswer: {
        "@type": "Answer",
        text: [
          ...f.a.map((x) => tx(x)),
          ...(f.laws ?? []).map((k) => tx("Căn cứ: Luật 36/2024/QH15, {dieu}, {khoan}.", { dieu: ref(LAW36[k].article), khoan: ref(LAW36[k].clause) })),
        ].join(" "),
      },
    })),
  };
  return page("/hoi-dap", meta, main, jsonLd);
}

const PRACTICE_TITLES: Partial<Record<string, string>> = {
  "/sa-hinh-a1": "Chạy thử sân sa hình xe máy",
  "/mo-phong-tinh-huong-giao-thong": "Mô phỏng tình huống giao thông",
  "/nhuong-duong": "Xe nào đi trước?",
  "/choi": "Góc nhìn tài xế",
};
const practiceTitle = (path: string) => PRACTICE_TITLES[path];

function practiceContent(path: string): string {
  if (path === "/sa-hinh-a1") {
    const devices = [
      [
        "dien-thoai",
        "Chơi bằng điện thoại",
        "Cầm ngang. Tay trái bấm ◀ ▶ để lái, tay phải bấm GA / PHANH; nút xi nhan và còi ở trên nút lái. Có thể bật lái bằng nghiêng máy.",
      ],
      ["ban-phim", "Chơi bằng bàn phím", "Phím mũi tên (hoặc W A S D) để ga, phanh, lái; Q / E xi nhan; phím cách là còi."],
      [
        "tay-cam",
        "Chơi bằng tay cầm",
        "Cần trái lái, cò phải ga, vai phải phanh trước, cò trái phanh sau, mũi tên = xi nhan, vai trái = còi, cần phải = ngoái đầu.",
      ],
    ];
    return (
      p(
        tx(
          "Lái xe máy qua 4 bài theo đúng thứ tự: hình số 8 → đường thẳng → đường có vạch cản → đường gồ ghề. Điều khiển như game đua xe, nhìn từ sau lưng xe (3D) hoặc nhìn toàn sân. Chấm 100 điểm như bài thi (đạt từ 80) – đây là thi mô phỏng, không phải sát hạch thật. Đăng nhập để lưu kết quả.",
        ),
      ) +
      p(tx(SA_DISCLAIMER)) +
      `<h2>${esc(tx("Chọn thiết bị"))}</h2>` +
      ul(devices.map(([device, title, help]) => `${a(`/sa-hinh-a1/thu?tb=${device}`, tx(title))} · ${esc(tx(help))}`)) +
      p(tx("Hình sân mô phỏng gần đúng (chờ đối chiếu Quy chuẩn trung tâm sát hạch); lộ trình trong hình số 8 là tạm."))
    );
  }
  if (path === "/mo-phong-tinh-huong-giao-thong") {
    return (
      p(
        tx(
          "Dựng tình huống trên đường – ngã tư, gần trường học, công trường, xe ưu tiên – rồi cho xe chạy theo luật: xem xe nào đi trước, xe nào phải nhường và vì sao, kèm căn cứ Luật 36/2024 và QCVN 41:2024.",
        ),
      ) +
      ul(["Tự dựng tình huống", "Câu trong đề thi (bộ 600 câu)", "Ví dụ của luật", "Tình huống của bạn", "Đoạn đường"].map((label) => esc(tx(label)))) +
      `<p>${a("/nhuong-duong", tx("Xe nào đi trước?"))}</p>`
    );
  }
  if (path === "/nhuong-duong") {
    return (
      p(
        tx(
          "Mỗi lần là một nút giao mới do máy sinh. Máy giải theo Luật Trật tự, an toàn giao thông đường bộ 2024 và QCVN 41:2024 – chỉ đưa ra những cảnh luật xác định được đáp án.",
        ),
      ) +
      ul(["Luyện tập", "Xếp hạng"].map((label) => esc(tx(label)))) +
      ul([a("/mo-phong-tinh-huong-giao-thong", tx("Mô phỏng tình huống giao thông")), a("/minh-bach", tx("Nguồn và độ chính xác"))])
    );
  }
  if (path === "/choi") {
    return (
      p(
        tx(
          "Ngồi vào ghế tài xế xe lớn để tự thấy vùng tài xế không nhìn thấy, rồi tìm chỗ đứng, cách đi an toàn trên đường đến trường. Mỗi trạm là một bài học có tính điểm – hoàn thành các trạm với từ 80% điểm trở lên trong tuần để nhận chứng nhận.",
        ),
      ) +
      LEVELS.map(
        (level) =>
          `<h2>${esc(tx(level.title))}</h2>` +
          p(tx(level.tagline)) +
          p(tx(level.lesson)) +
          ul(level.howTo.map((line) => esc(tx(line)))) +
          `<p>${a(`/kien-thuc/${level.lessonSlug}`, tx("Bài học"))}</p>`,
      ).join("") +
      `<p>${a("/sa-hinh-a1", tx("Sa hình A1"))}</p>`
    );
  }
  return "";
}

/** Trang ứng dụng công khai. Các công cụ học có thêm hướng dẫn đọc được khi chưa chạy JavaScript. */
const APP_PAGES = [
  "/nhuong-duong",
  "/mo-phong-tinh-huong-giao-thong",
  "/sa-hinh-a1",
  "/choi",
  "/choi-nhanh",
  "/tinh-huong-bien-doi",
  "/xep-hang",
  "/tra-cuu",
  "/minh-bach",
  "/nguon",
  "/dieu-khoan",
] as const;

function appPages(): SeoPage[] {
  return APP_PAGES.map((path) => {
    const m = trMeta(STATIC_META[path], tx);
    const heading = practiceTitle(path);
    return page(
      path,
      m,
      `<h1>${esc(heading ? tx(heading) : m.title.replace(/ \| Giao Thông Học Đường$/, ""))}</h1>` +
        p(m.description) +
        practiceContent(path) +
        p(tx("Trang này là ứng dụng chạy trên trình duyệt – hãy mở bằng trình duyệt có bật JavaScript để sử dụng.")),
    );
  });
}

/** /goc-nhin-da-tinh-huong: màn chơi, nhưng xuất sẵn nội dung 8 tình huống (bài học, lời khuyên, căn cứ luật) cho máy tìm kiếm. */
function gocNhinPage(): SeoPage {
  const path = "/goc-nhin-da-tinh-huong";
  const meta = trMeta(STATIC_META[path], tx);
  const law = (k: LawKey) => `${tx("Luật 36/2024/QH15")} – ${ref(LAW36[k].article)}, ${ref(LAW36[k].clause)}`;
  const items = SCENARIOS_IT_XE.map(
    (sc) =>
      `<h3>${esc(tx(sc.title))}</h3>` +
      p(`${tx("Xe lớn: {xe}", { xe: tx(HEAVY[sc.heavy].name) })}${sc.night ? ` · ${tx("ban đêm")}` : ""}. ${tx(sc.blurb)}`) +
      p(tx("Bài học: {x}", { x: tx(sc.takeaway) })) +
      p(tx("Lời khuyên an toàn: {x}", { x: tx(sc.advice) })) +
      p(tx("Căn cứ: {x}.", { x: sc.laws.map(law).join("; ") })),
  );
  const main =
    `<h1>${esc(tx("Góc nhìn đa tình huống – điểm mù xe lớn"))}</h1>` +
    p(meta.description) +
    p(
      tx(
        "Người chơi tự chọn tình huống, không cần theo thứ tự. Mỗi tình huống: đèn tín hiệu đổi màu thật, người đi đường và xe cộ chạy thật; theo dõi kính chắn gió và gương chiếu hậu, chạm vào người mình thấy, tự quyết định lúc nào cho xe đi – rồi xem lại từ trên cao, kèm căn cứ luật trích nguyên văn.",
      ),
    ) +
    p(
      tx(
        "Hai chế độ: Ít xe (chỉ người, xe thuộc tình huống) và Nhiều xe (thêm dòng ô tô, xe máy, xe buýt… dừng đèn đỏ, xếp hàng). Khi xem lại có thể ngồi vào xe khác – xe máy, xe đạp điện, ô tô, xe buýt – để thấy gương chiếu hậu của chính xe đó.",
      ),
    ) +
    `<h2>${esc(tx("Khởi động – Ngồi ghế tài xế"))}</h2>` +
    p(tx("5 tình huống xe tải đứng yên: nhìn kính và cả 3 gương, chạm vào mọi xe máy thấy được, rồi xem từ trên cao xe nào tài xế không thể thấy.")) +
    `<h2>${esc(tx("{n} tình huống động", { n: SCENARIOS_IT_XE.length }))}</h2>` +
    items.join("") +
    p(
      tx(
        "Vị trí người đi đường bị khuất được tính bằng cùng phép tính tầm nhìn từ ghế lái (cabin, gương) với các trang Điểm mù xe lớn; tốc độ, thời gian đèn là thông số trò chơi, không phải số liệu quy định.",
      ),
    ) +
    `<p>${a("/choi", tx("Góc nhìn tài xế"))} · ${a("/chuyen-de/diem-mu", tx("Điểm mù xe lớn 3D"))} · ${a("/minh-bach", tx("Nguồn và độ chính xác"))}</p>`;
  return page(
    path,
    meta,
    main,
    breadcrumb([
      ["Trang chủ", "/"],
      ["Góc nhìn đa tình huống", path],
    ]),
  );
}

/** Văn bản luật: danh sách + toàn văn (văn bản chưa đủ toàn văn thì các đoạn đang trích). Chỉ bản tiếng Việt. */
function vanBanLuatPages(): SeoPage[] {
  if (L !== "vi") return [];
  const goc = "/van-ban-luat";
  const duoi = (m: PageMeta): PageMeta => ({ ...m, title: `${m.title} | Giao Thông Học Đường` });
  const toanVan = Object.fromEntries(
    ([luat36Json, duongThuyJson, qcvn41Json, duongBoJson, duongSatJson, nd168Json, tt38Json] as VanBan[]).map((v) => [v.slug, v]),
  );
  const bang = (b: OBang[][]) =>
    `<table>${b
      .map(
        (h) =>
          `<tr>${h
            .map((o) => (typeof o === "string" ? `<td>${esc(o)}</td>` : `<td colspan="${o.cot ?? 1}" rowspan="${o.hang ?? 1}">${esc(o.t)}</td>`))
            .join("")}</tr>`,
      )
      .join("")}</table>`;
  const chu = (s: string) => p(s.replace(/\[\d+\]/g, ""));
  const ds = metaDanhMuc();
  return [
    page(
      goc,
      duoi(ds),
      `<h1>${TEN_TRANG}</h1>` + p(ds.description) + ul(VAN_BAN.map((v) => `${a(`${goc}/${v.slug}`, `${v.ten} (${v.soHieu})`)}: ${esc(v.gioiThieu)}`)),
      breadcrumb([
        ["Trang chủ", "/"],
        [TEN_TRANG, goc],
      ]),
      true,
    ),
    ...VAN_BAN.map((v) => {
      const vb = toanVan[v.slug];
      const than = vb
        ? vb.chuong
            .map(
              (c) =>
                `<section><h2>${esc(`${c.so}: ${c.ten}`.replace(/\[\d+\]/g, ""))}</h2>` +
                c.dieu
                  .map(
                    (d) =>
                      `<h3 id="${d.id}">${esc(`${nhanDieu(d)}. ${d.ten}`.replace(/\[\d+\]/g, ""))}</h3>` +
                      d.doan.map((x) => (x.bang ? bang(x.bang) : chu(x.t))).join(""),
                  )
                  .join("") +
                "</section>",
            )
            .join("")
        : doanDangTrich(v.slug)
            .map((x) => `<h2>${esc(x.nhan)}</h2>` + x.lines.map(p).join(""))
            .join("");
      return page(
        `${goc}/${v.slug}`,
        duoi(metaVanBan(v)),
        `<article><h1>${esc(`${v.ten} – ${v.soHieu}`)}</h1>` +
          p(v.gioiThieu) +
          p(`${v.coQuan} ban hành. Ngày ban hành: ${v.banHanh}. Có hiệu lực từ ${v.hieuLuc}.`) +
          p(v.tinhTrang) +
          than +
          "</article>",
        breadcrumb([
          ["Trang chủ", "/"],
          [TEN_TRANG, goc],
          [v.ten, `${goc}/${v.slug}`],
        ]),
        true,
      );
    }),
  ];
}

/** Thoát Điểm Mù: trang chính, nhóm và tình huống đã duyệt (src/diemMu/timKiem.ts). Đủ 5 thứ tiếng (từ điển thoatDiemMu + tdm1…tdm26). */
function thoatDiemMuPages(): SeoPage[] {
  const goc = "/thoat-diem-mu";
  const duoi = (m: PageMeta): PageMeta => ({ ...m, title: `${m.title} | Giao Thông Học Đường` });
  const linkTinhHuong = (so: number) => ul(tinhHuongMo(so).map((t) => `${a(`${goc}/${t.id}`, tx(t.ten))}: ${esc(tx(t.mo_ta))}`));
  const nhom = nhomMo();
  const tenNhom = (n: (typeof nhom)[number]) => tx("Nhóm {n}: {ten}", { n: soNhom(n.so), ten: tx(n.ten) });
  const chinh = metaTrangChinh(tx);
  return [
    page(
      goc,
      duoi(chinh),
      `<h1>${esc(tx("Thoát Điểm Mù"))}</h1>` +
        p(chinh.description) +
        p(tx(THAM_DINH_NOTE)) +
        nhom.map((n) => `<section><h2>${a(`${goc}/nhom/${n.so}`, tenNhom(n))}</h2>${linkTinhHuong(n.so)}</section>`).join(""),
      breadcrumb([
        ["Trang chủ", "/"],
        ["Thoát Điểm Mù", goc],
      ]),
    ),
    ...nhom.flatMap((n) => {
      const pathNhom = `${goc}/nhom/${n.so}`;
      const nhan = tenNhom(n);
      const m = metaNhom(n, tx);
      return [
        page(
          pathNhom,
          duoi(m),
          `<h1>${esc(nhan)}</h1>` + p(m.description) + p(tx(THAM_DINH_NOTE)) + linkTinhHuong(n.so) + `<p>${a(goc, tx("Tất cả các nhóm Thoát Điểm Mù"))}</p>`,
          breadcrumb([
            ["Trang chủ", "/"],
            ["Thoát Điểm Mù", goc],
            [nhan, pathNhom],
          ]),
        ),
        ...tinhHuongMo(n.so).map((t) => {
          const path = `${goc}/${t.id}`;
          return page(
            path,
            duoi(metaTinhHuong(t, tx)),
            `<article><h1>${esc(tx(t.ten))}</h1>` +
              p(tx(t.mo_ta)) +
              p(tx("Vai của bạn: {vai}. Loại điểm mù: {loai}.", { vai: tx(tenVai(t.vai_choi)), loai: tx(t.loai_diem_mu) })) +
              p(tx(THAM_DINH_NOTE)) +
              `<h2>${esc(tx("Cái gì che ai?"))}</h2>` +
              p(tx(t.giai_thich_replay)) +
              `<h2>${esc(tx("Đừng làm"))}</h2>` +
              ul(t.hanh_dong_sai.map((x) => esc(tx(x)))) +
              `<h2>${esc(tx("Nên làm"))}</h2>` +
              ul(t.dap_an.map((x) => esc(tx(x)))) +
              `<h2>${esc(tx("Các bước xử lý"))}</h2><ol>${cacBuoc(t)
                .map((b) => `<li>${esc(tx(b.mo_ta))}</li>`)
                .join("")}</ol>` +
              `<p>${a(pathNhom, nhan)} · ${a("/chuyen-de/diem-mu", tx("Điểm mù xe lớn 3D"))}</p></article>`,
            breadcrumb([
              ["Trang chủ", "/"],
              ["Thoát Điểm Mù", goc],
              [nhan, pathNhom],
              [t.ten, path],
            ]),
          );
        }),
      ];
    }),
  ];
}

function privacyPage(): SeoPage {
  const path = "/quyen-rieng-tu";
  const m = trMeta(STATIC_META[path], tx);
  const pack = seoPack(L);
  const sections = pack.privacy
    .map((s) => `<section${s.id ? ` id="${esc(s.id)}"` : ""}><h2>${esc(s.title)}</h2><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`)
    .join("");
  return page(path, m, `<h1>${esc(pack.ui["privacy.title"])}</h1>` + sections + `<p>${a("/dieu-khoan", tx("Xem thêm Điều khoản sử dụng"))}</p>`);
}

/** Các trang xuất sẵn của một thứ tiếng (tiếng Việt: như trước GĐ4). */
export function seoPages(lang: Lang = "vi"): SeoPage[] {
  L = lang;
  tx = seoTx(lang);
  return [
    home(),
    knowledgeList(),
    ...topicPages(),
    ...schoolRoadPages(),
    ...lessonPages(),
    ...vehiclePages(),
    ...thoatDiemMuPages(),
    ...vanBanLuatPages(),
    situationList(),
    ...situationPages(),
    faqPage(),
    gocNhinPage(),
    privacyPage(),
    ...appPages(),
  ];
}

/** llms.txt – tóm tắt website cho công cụ AI (định dạng llmstxt.org). */
export function llmsTxt(pages: readonly SeoPage[]): string {
  const line = (pg: SeoPage) => `- [${pg.meta.title.replace(/ \| Giao Thông Học Đường$/, "")}](${SITE_URL}${pg.path}): ${pg.meta.description}`;
  const group = (pred: (pg: SeoPage) => boolean) => pages.filter(pred).map(line).join("\n");
  return `# Giao Thông Học Đường (giaothonghocduong.com)

> Website miễn phí giúp học sinh Việt Nam hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, cảnh 3D, tình huống trên đường đến trường và trò chơi. Dự án của học sinh, không phải trang của cơ quan nhà nước. Nội dung luật trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15, ghi rõ điều, khoản. Facebook: ${FACEBOOK}

## Hỏi – đáp
${group((pg) => pg.path === "/hoi-dap")}

## Bài học
${group((pg) => pg.path.startsWith("/kien-thuc"))}

## Điểm mù xe lớn
${group((pg) => pg.path.startsWith("/chuyen-de/diem-mu"))}

## Thoát Điểm Mù – tình huống bị che khuất
${group((pg) => pg.path.startsWith("/thoat-diem-mu"))}

## Văn bản luật
${group((pg) => pg.path.startsWith("/van-ban-luat"))}

## Tình huống trên đường đến trường
${group((pg) => pg.path.startsWith("/tinh-huong/") || pg.path === "/tinh-huong")}

## Công cụ luyện tập
${group((pg) => (APP_PAGES as readonly string[]).includes(pg.path) || pg.path === "/goc-nhin-da-tinh-huong")}

## Bản dịch (tham khảo – bản tiếng Việt là bản chính)
${LANGS.filter((l) => l.code !== "vi")
  .map((l) => `- [${l.label}](${SITE_URL}${langPath("/", l.code)}): ${SITE_URL}${langPath("/kien-thuc", l.code)} …`)
  .join("\n")}
`;
}
