// Nội dung HTML tĩnh của các trang công khai – chỉ dùng lúc BUILD (scripts/prerender.mjs dựng thành SSR bundle rồi ghi
// dist/<đường dẫn>/index.html). Máy tìm kiếm và công cụ AI không chạy JavaScript vẫn đọc được chữ, tiêu đề, căn cứ luật;
// người dùng thật vẫn thấy ứng dụng React như cũ (React thay nội dung trong #root khi tải xong).
// Chỉ ghép lại nội dung đã có trong code (bài học, điểm mù, tình huống, hỏi – đáp, đoạn luật nguyên văn) – không thêm chữ mới
// về luật ở đây.
import { FAQ } from "@/content/faq";
import { PRIVACY_SECTIONS } from "@/content/privacy";
import { LAW36, type LawKey } from "@/content/law36";
import { LESSONS } from "@/content/lessons";
import { GENERAL_LAWS, storyPath, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { SITUATIONS } from "@/situations/catalog";
import { byRoute } from "@/situations/content";
import { STAGES } from "@/situations/types";
import { SCENARIOS_IT_XE } from "@/game/levels/goc-nhin-da-tinh-huong/scenarios";
import { HEAVY } from "@/game/logic/heavy";
import { DEFAULT_META, lessonMeta, situationMeta, SITE_URL, STATIC_META, vehicleMeta, type PageMeta } from "./meta";

export interface SeoPage {
  path: string;
  meta: PageMeta;
  /** HTML đặt trong <div id="root"> */
  body: string;
  /** Dữ liệu cấu trúc schema.org riêng của trang */
  jsonLd?: object;
}

const FACEBOOK = "https://www.facebook.com/giaothonghocduongofficial/";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const p = (s: string) => `<p>${esc(s)}</p>`;
const a = (href: string, label: string) => `<a href="${esc(href)}">${esc(label)}</a>`;
const ul = (items: readonly string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

/** Đoạn luật nguyên văn kèm điều, khoản. */
function lawQuote(key: LawKey, gist?: string): string {
  const l = LAW36[key];
  return `<figure>${gist ? p(gist) : ""}<figcaption>Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 – ${esc(l.article)}, ${esc(l.clause)} (nguyên văn):</figcaption><blockquote>${l.lines.map(p).join("")}</blockquote></figure>`;
}

const NAV = ul([
  a("/", "Trang chủ"),
  a("/kien-thuc", "Kiến thức"),
  a("/chuyen-de/diem-mu", "Điểm mù xe lớn 3D"),
  a("/tinh-huong", "Tình huống trên đường đến trường"),
  a("/nhuong-duong", "Xe nào đi trước?"),
  a("/sa-hinh-a1", "Sa hình A1"),
  a("/hoi-dap", "Hỏi – đáp"),
]);

function page(path: string, meta: PageMeta, main: string, jsonLd?: object): SeoPage {
  const body =
    `<div class="seo-static"><header><p><a href="/"><strong>Thoát Điểm Mù</strong></a> – giaothonghocduong.com</p><nav aria-label="Mục chính">${NAV}</nav></header>` +
    `<main>${main}</main>` +
    `<footer><p>Thoát Điểm Mù là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước. ${a(FACEBOOK, "Facebook Giao thông học đường")} · ${a("/minh-bach", "Nguồn và độ chính xác")}</p></footer></div>`;
  return { path, meta, body, jsonLd };
}

const breadcrumb = (items: readonly [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + path })),
});

function home(): SeoPage {
  const vehicles = Object.values(VEHICLE_CONTENT);
  return page(
    "/",
    DEFAULT_META,
    `<h1>Thoát Điểm Mù – Đi học an toàn</h1>` +
      p(
        "Thoát Điểm Mù (giaothonghocduong.com) là website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn: học bài ngắn trước, rồi luyện bằng cảnh 3D, tình huống trên đường đến trường và trò chơi. Chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.",
      ) +
      `<h2>Học</h2>` +
      ul(LESSONS.map((l) => `${a(`/kien-thuc/${l.slug}`, l.title)}: ${esc(l.summary)}`)) +
      `<h2>Điểm mù 6 loại xe lớn (3D)</h2>` +
      ul(vehicles.map((v) => `${a(storyPath(v.id), v.name)}: ${esc(v.highlight)}`)) +
      `<h2>Luyện tập</h2>` +
      ul([
        `${a("/tinh-huong", "Tình huống trên đường đến trường")}: ${esc(STATIC_META["/tinh-huong"].description)}`,
        `${a("/nhuong-duong", "Xe nào đi trước?")}: ${esc(STATIC_META["/nhuong-duong"].description)}`,
        `${a("/tu-dung-nga-tu", "Tự dựng ngã tư")}: ${esc(STATIC_META["/tu-dung-nga-tu"].description)}`,
        `${a("/sa-hinh-a1", "Sa hình A1")}: ${esc(STATIC_META["/sa-hinh-a1"].description)}`,
        `${a("/choi-nhanh", "Chơi nhanh cả lớp")}: ${esc(STATIC_META["/choi-nhanh"].description)}`,
      ]) +
      `<h2>Câu hỏi thường gặp</h2>` +
      ul(FAQ.map((f) => a(`/hoi-dap#${f.id}`, f.q))),
  );
}

function knowledgeList(): SeoPage {
  return page(
    "/kien-thuc",
    STATIC_META["/kien-thuc"],
    `<h1>Khám phá kiến thức giao thông</h1>` +
      p(STATIC_META["/kien-thuc"].description) +
      ul(LESSONS.map((l) => `${a(`/kien-thuc/${l.slug}`, `Bài ${l.order}: ${l.title}`)} – ${esc(l.summary)}`)),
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
      `<article><h1>Bài ${l.order}: ${esc(l.title)}</h1>` +
      p(l.intro) +
      `<h2>Điều cần nhớ</h2>` +
      ul(l.points.map(esc)) +
      `<h2>Thẻ ghi nhớ</h2>` +
      `<dl>${l.cards.map((c) => `<dt>${esc(c.front)}</dt><dd>${esc(c.back)}</dd>`).join("")}</dl>` +
      `<h2>Câu hỏi ôn tập</h2>` +
      `<ol>${l.quiz.map((q) => `<li>${p(q.q)}${ul(q.options.map(esc))}<p>Đáp án: ${esc(q.options[q.answer])}. ${esc(q.explain)}</p></li>`).join("")}</ol>` +
      `<h2>Nguồn</h2>` +
      ul(l.sources.map((s) => esc(s.name + (s.note ? ` – ${s.note}` : "")))) +
      `</article>`;
    return page(
      path,
      lessonMeta(l),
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
      `<article><h1>Điểm mù của ${esc(v.phrase)}</h1>` +
      p(v.intro) +
      p(v.highlight) +
      `<h2>Các vùng điểm mù</h2>` +
      ul(zones.map((z) => `<strong>${esc(z.title)}</strong>: ${esc(z.text)} ${esc(z.tip)}`)) +
      `<h2>${esc(v.special.title)}</h2>` +
      p(v.special.text) +
      `<h2>Ba điều cần nhớ</h2>` +
      ul(v.tips.map(esc)) +
      p(v.summary) +
      (v.facts?.length ? `<h2>Thông tin thêm</h2>` + ul(v.facts.map((f) => `${esc(f.text)} (Nguồn: ${esc(f.source)})`)) : "") +
      `<h2>Luật nói gì?</h2>` +
      [...v.laws, ...GENERAL_LAWS].map((l) => lawQuote(l.key, l.gist)).join("") +
      `<h2>Xem điểm mù các loại xe khác</h2>` +
      ul(Object.values(VEHICLE_CONTENT).map((o) => a(storyPath(o.id), o.name))) +
      `</article>`;
    return page(
      path,
      vehicleMeta(v),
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
  const byStage = Object.entries(STAGES).map(([id, st]) => {
    const list = situations().filter((s) => s.stage === id);
    return list.length ? `<h2>${esc(st.name)}</h2>${p(st.place)}${ul(list.map((s) => `${a(`/tinh-huong/${s.id}`, s.title)} – ${esc(s.brief)}`))}` : "";
  });
  return page(
    "/tinh-huong",
    STATIC_META["/tinh-huong"],
    `<h1>Tình huống trên đường đến trường</h1>` + p(STATIC_META["/tinh-huong"].description) + byStage.join(""),
  );
}

const OUTCOME = { safe: "An toàn", near: "Suýt va chạm", crash: "Va chạm" } as const;

function situationPages(): SeoPage[] {
  return situations().map((s) => {
    const path = `/tinh-huong/${s.id}`;
    const main =
      `<article><h1>${esc(s.title)}</h1>` +
      p(`${STAGES[s.stage].name} · ${s.brief}`) +
      `<h2>${esc(s.question)}</h2>` +
      `<ol>${s.choices.map((c) => `<li><strong>${esc(c.text)}</strong> – ${OUTCOME[c.outcome]}. ${esc(c.explain)}</li>`).join("")}</ol>` +
      `<h2>Bài học</h2>` +
      p(s.lesson) +
      (s.basis.skill ? p(`Kỹ năng an toàn (không phải câu chữ của luật): ${s.basis.skill}`) : "") +
      (s.basis.laws?.length ? `<h2>Căn cứ</h2>` + s.basis.laws.map((l) => lawQuote(l.key, l.gist)).join("") : "") +
      p("Trên web, tình huống chạy bằng cảnh 3D: xem, dừng đúng lúc nguy hiểm, chọn cách xử lý rồi thấy hậu quả.") +
      `</article>`;
    return page(
      path,
      situationMeta(s),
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
  const meta = STATIC_META["/hoi-dap"];
  const main =
    `<h1>Hỏi – đáp an toàn giao thông</h1>` +
    p(meta.description) +
    FAQ.map(
      (f) =>
        `<section id="${f.id}"><h2>${esc(f.q)}</h2>${f.a.map(p).join("")}` +
        (f.advice ? p("(Lời khuyên an toàn – không phải câu chữ của luật.)") : "") +
        (f.laws ?? []).map((k) => lawQuote(k)).join("") +
        (f.links?.length ? ul(f.links.map((l) => a(l.to, l.label))) : "") +
        `</section>`,
    ).join("");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: [...f.a, ...(f.laws ?? []).map((k) => `Căn cứ: Luật 36/2024/QH15, ${LAW36[k].article}, ${LAW36[k].clause}.`)].join(" "),
      },
    })),
  };
  return page("/hoi-dap", meta, main, jsonLd);
}

/** Trang ứng dụng (trò chơi, công cụ): chỉ tiêu đề + mô tả + liên kết. */
const APP_PAGES = [
  "/nhuong-duong",
  "/tu-dung-nga-tu",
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
    const m = STATIC_META[path];
    return page(
      path,
      m,
      `<h1>${esc(m.title.replace(/ \| Thoát Điểm Mù$/, ""))}</h1>` +
        p(m.description) +
        p("Trang này là ứng dụng chạy trên trình duyệt – hãy mở bằng trình duyệt có bật JavaScript để sử dụng."),
    );
  });
}

/** /goc-nhin-da-tinh-huong: màn chơi, nhưng xuất sẵn nội dung 8 tình huống (bài học, lời khuyên, căn cứ luật) cho máy tìm kiếm. */
function gocNhinPage(): SeoPage {
  const path = "/goc-nhin-da-tinh-huong";
  const meta = STATIC_META[path];
  const law = (k: LawKey) => `Luật 36/2024/QH15 – ${LAW36[k].article}, ${LAW36[k].clause}`;
  const items = SCENARIOS_IT_XE.map(
    (sc) =>
      `<h3>${esc(sc.title)}</h3>` +
      p(`Xe lớn: ${HEAVY[sc.heavy].name}${sc.night ? " · ban đêm" : ""}. ${sc.blurb}`) +
      p(`Bài học: ${sc.takeaway}`) +
      p(`Lời khuyên an toàn: ${sc.advice}`) +
      p(`Căn cứ: ${sc.laws.map(law).join("; ")}.`),
  );
  const main =
    `<h1>Góc nhìn đa tình huống – điểm mù xe lớn</h1>` +
    p(meta.description) +
    p(
      "Người chơi tự chọn tình huống, không cần theo thứ tự. Mỗi tình huống: đèn tín hiệu đổi màu thật, người đi đường và xe cộ chạy thật; theo dõi kính chắn gió và gương chiếu hậu, chạm vào người mình thấy, tự quyết định lúc nào cho xe đi – rồi xem lại từ trên cao, kèm căn cứ luật trích nguyên văn.",
    ) +
    p(
      "Hai chế độ: Ít xe (chỉ người, xe thuộc tình huống) và Nhiều xe (thêm dòng ô tô, xe máy, xe buýt… dừng đèn đỏ, xếp hàng). Khi xem lại có thể ngồi vào xe khác – xe máy, xe đạp điện, ô tô, xe buýt – để thấy gương chiếu hậu của chính xe đó.",
    ) +
    `<h2>Khởi động – Ngồi ghế tài xế</h2>` +
    p("5 tình huống xe tải đứng yên: nhìn kính và cả 3 gương, chạm vào mọi xe máy thấy được, rồi xem từ trên cao xe nào tài xế không thể thấy.") +
    `<h2>${SCENARIOS_IT_XE.length} tình huống động</h2>` +
    items.join("") +
    p(
      "Vị trí người đi đường bị khuất được tính bằng cùng phép tính tầm nhìn từ ghế lái (cabin, gương) với các trang Điểm mù xe lớn; tốc độ, thời gian đèn là thông số trò chơi, không phải số liệu quy định.",
    ) +
    `<p>${a("/choi", "Góc nhìn tài xế")} · ${a("/chuyen-de/diem-mu", "Điểm mù xe lớn 3D")} · ${a("/minh-bach", "Nguồn và độ chính xác")}</p>`;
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

function privacyPage(): SeoPage {
  const path = "/quyen-rieng-tu";
  const m = STATIC_META[path];
  const sections = PRIVACY_SECTIONS.map(
    (s) => `<section${s.id ? ` id="${esc(s.id)}"` : ""}><h2>${esc(s.title)}</h2><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`,
  ).join("");
  return page(path, m, `<h1>Chính sách dữ liệu</h1>` + sections + p("Xem thêm Điều khoản sử dụng tại /dieu-khoan."));
}

export function seoPages(): SeoPage[] {
  return [
    home(),
    knowledgeList(),
    ...lessonPages(),
    ...vehiclePages(),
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
  const line = (pg: SeoPage) => `- [${pg.meta.title.replace(/ \| Thoát Điểm Mù$/, "")}](${SITE_URL}${pg.path}): ${pg.meta.description}`;
  const group = (pred: (pg: SeoPage) => boolean) => pages.filter(pred).map(line).join("\n");
  return `# Thoát Điểm Mù (giaothonghocduong.com)

> Website miễn phí giúp học sinh Việt Nam hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, cảnh 3D, tình huống trên đường đến trường và trò chơi. Dự án của học sinh, không phải trang của cơ quan nhà nước. Nội dung luật trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15, ghi rõ điều, khoản. Facebook: ${FACEBOOK}

## Hỏi – đáp
${group((pg) => pg.path === "/hoi-dap")}

## Bài học
${group((pg) => pg.path.startsWith("/kien-thuc"))}

## Điểm mù xe lớn
${group((pg) => pg.path.startsWith("/chuyen-de/diem-mu"))}

## Tình huống trên đường đến trường
${group((pg) => pg.path.startsWith("/tinh-huong/") || pg.path === "/tinh-huong")}

## Công cụ luyện tập
${group((pg) => (APP_PAGES as readonly string[]).includes(pg.path) || pg.path === "/goc-nhin-da-tinh-huong")}
`;
}
