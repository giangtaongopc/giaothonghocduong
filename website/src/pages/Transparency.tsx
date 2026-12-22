// /minh-bach – TÍNH MINH BẠCH (người dùng 23/10): đây là sản phẩm giáo dục – nói "áp dụng luật" nhưng vẫn có thể sai.
// Trang gom MỌI nguồn (có link), trạng thái đối chiếu, các điều luật đang trích + nơi dùng, phần nào chỉ là số liệu minh
// hoạ / luật chơi của trò chơi, cách máy tự kiểm tra và cách báo sai sót. Dữ liệu đọc thẳng từ nội dung đang chạy
// (không chép tay) – thêm nguồn / điều luật ở nội dung thì trang tự cập nhật.
import { Link } from "react-router";
import { CircleCheck, Mail, ShieldCheck, TriangleAlert } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { useT } from "@/i18n";
import { Rich } from "@/i18n/Rich";
import { Sources } from "@/components/Sources";
import { LAW36, type LawKey } from "@/content/law36";
import { OTHER_LAWS, type OtherLawKey } from "@/content/otherLaws";
import { LEGAL_SOURCES } from "@/content/legalSources";
import lawUsage from "@/content/lawUsage.json";
import { TOPIC_SOURCES } from "@/content/vehicleBlindSpots";
import { LESSONS } from "@/content/lessons";
import { RULES_SOURCE } from "@/content/goldenRules";
import { FEEDBACK } from "@/content/feedback";
import { DIEU27_ARTICLE, DIEU27_DOCUMENT, DIEU27_TITLE } from "@/content/dieu27";
import sahinhFaults from "@/content/sahinhFaults.json";
import type { Source } from "@/content/types";
import { duongDanLuat, LUAT36 } from "@/vanBanLuat/neo";

const CONTACT = "lienhe@giaothonghocduong.com";

type Use = { label: string; to: string };
const USAGE = lawUsage as { law36: Record<string, Use[]>; other: Record<string, Use[]> };

/** Số điều để sắp xếp: "Điều 12" → 12. */
const artNo = (a: string) => Number(a.match(/\d+/)?.[0] ?? 0);

/** Điều luật đang trích → những nơi dùng trên web (lawUsage.json do scripts/gen_law_usage.mjs quét mã nguồn mỗi lần build). */
function lawUses(): { key: LawKey; where: Use[] }[] {
  return (Object.keys(LAW36) as LawKey[])
    .map((key) => ({ key, where: USAGE.law36[key] ?? [] }))
    .sort((a, b) => artNo(LAW36[a.key].article) - artNo(LAW36[b.key].article) || LAW36[a.key].clause.localeCompare(LAW36[b.key].clause, "vi"));
}

/** Luật khác (Đường bộ, Đường sắt, Đường thủy) gom theo tên văn bản. */
function otherLaws(): { law: string; items: { key: OtherLawKey; where: Use[] }[] }[] {
  const by = new Map<string, { key: OtherLawKey; where: Use[] }[]>();
  for (const key of Object.keys(OTHER_LAWS) as OtherLawKey[]) {
    const l = OTHER_LAWS[key];
    by.set(l.law, [...(by.get(l.law) ?? []), { key, where: USAGE.other[key] ?? [] }]);
  }
  return [...by].map(([law, items]) => ({ law, items }));
}

function Where({ where }: { where: Use[] }) {
  return (
    <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
      {where.map((w) => (
        <Link key={w.label} to={w.to} className="font-bold text-info underline underline-offset-4">
          {w.label}
        </Link>
      ))}
    </p>
  );
}

/** Trích dẫn luật trong lời giải thích lỗi của chế độ Lái xe (feedback.json). */
function driveCitations(): { code: string; title: string; ref: string }[] {
  const out: { code: string; title: string; ref: string }[] = [];
  for (const it of Object.values(FEEDBACK)) {
    if (it?.basis?.type !== "law") continue;
    out.push({ code: it.code, title: it.title ?? it.code, ref: [it.basis.article, it.basis.clause].filter(Boolean).join(", ") });
  }
  return out;
}

const SAHINH_SOURCE: Source = {
  name: "Thông tư 108/2026/TT-BCA – Phụ lục I, mục B.III (bài sát hạch số 1 hạng A1)",
  note: "Bảng lỗi và điểm trừ của chế độ Sa hình A1 lấy theo đặc tả nhóm dự án cung cấp – CHƯA đối chiếu nguyên văn văn bản gốc. Một số quy tắc (tắt máy khi đang chạy = trượt, chưa chấm đổ xe) là luật riêng của trò chơi.",
  checked: null,
};

/** Bỏ nguồn trùng: cùng tên, hoặc cùng là Luật 36/2024/QH15 (bài học và trang Điểm mù đặt tên hơi khác nhau). */
function dedupe(list: Source[]): Source[] {
  const key = (s: Source) => (s.name.includes("36/2024/QH15") ? "luat-36-2024" : s.name);
  return [...new Map(list.reverse().map((s) => [key(s), s])).values()].reverse();
}

export default function Transparency() {
  const { t, lang } = useT();
  const all = lawUses();
  const laws = all.filter((l) => l.where.length);
  const unused = all.filter((l) => !l.where.length);
  const areas = new Set(laws.flatMap((l) => l.where.map((w) => w.label)));
  const others = otherLaws();
  const otherCount = Object.keys(OTHER_LAWS).length;
  const drive = driveCitations();
  const sahinhCount = (sahinhFaults as { items: unknown[] }).items.length;
  const articles = [...new Set(laws.map((l) => artNo(LAW36[l.key].article)))].sort((a, b) => a - b);
  // ghi chú Luật 36 lấy theo các điều đang trích thật (nguồn gốc ở trang Điểm mù chỉ kể các điều của trang đó)
  const law36Note = `Hiệu lực từ 01/01/2025. Đang trích ${laws.length} đoạn thuộc các Điều ${articles.join(", ")} – lấy nguyên văn từ bản đang áp dụng (đã gồm Luật 118/2025/QH15); máy tự so từng chữ, đúng điều, khoản, điểm.`;
  const allSources = dedupe([...TOPIC_SOURCES, ...LESSONS.flatMap((l) => l.sources), RULES_SOURCE, SAHINH_SOURCE, ...LEGAL_SOURCES]).map((s) =>
    s.name.includes("36/2024/QH15") ? { ...s, note: law36Note } : s,
  );
  const checked = allSources.filter((s) => s.checked).length;

  return (
    <>
      <PageHeader eyebrow={t("tr.eyebrow")} title={t("tr.title")} intro={t("tr.intro")} />
      <Container className="grid max-w-3xl grid-cols-1 gap-6 py-10">
        {lang !== "vi" && (
          <Notice tone="info">
            {t("common.refTranslation")} {t("tr.lawsVerbatim")}
          </Notice>
        )}
        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="tom-tat">
          <h2 id="tom-tat" className="flex items-center gap-2 text-xl">
            <ShieldCheck className="size-6" aria-hidden /> {t("tr.summary")}
          </h2>
          <ul className="grid gap-2">
            <li>
              <Rich
                text={t("tr.sum1", {
                  laws: laws.length,
                  areas: areas.size,
                  other: otherCount,
                  drive: drive.length,
                  art: DIEU27_ARTICLE,
                  artTitle: DIEU27_TITLE,
                })}
              />
            </li>
            <li>
              <Rich text={t("tr.sum2")} />
            </li>
            <li>
              <Rich
                text={t("tr.sum3", { pending: allSources.length - checked, total: allSources.length })}
                tags={{ i: () => <TriangleAlert className="mx-1 inline size-4 align-[-2px]" aria-hidden /> }}
              />
            </li>
            <li>
              <Rich text={t("tr.sum4")} />
            </li>
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="dieu-luat">
          <h2 id="dieu-luat" className="text-xl">
            {t("tr.lawsTitle")}
          </h2>
          <p className="text-muted">{t("tr.lawsHelp")}</p>
          <ul className="grid gap-3">
            {laws.map(({ key, where }) => {
              const l = LAW36[key];
              const text = l.lines[l.lines.length - 1];
              return (
                <li key={key} className="rounded-xl border border-line p-3">
                  <Link to={duongDanLuat(LUAT36, l.article, l.clause)} className="font-bold underline underline-offset-4">
                    {l.article}, {l.clause}
                  </Link>
                  <p className="text-sm italic text-muted">“{text.length > 180 ? `${text.slice(0, 180)}…` : text}”</p>
                  <Where where={where} />
                </li>
              );
            })}
            {drive.map((d) => (
              <li key={d.code} className="rounded-xl border border-line p-3">
                <p className="font-bold">{d.ref}</p>
                <p className="mt-1 text-sm">{t("tr.driveCite", { title: d.title })}</p>
              </li>
            ))}
            <li className="rounded-xl border border-line p-3">
              <p className="font-bold">
                {DIEU27_ARTICLE} – {DIEU27_TITLE}
              </p>
              <p className="mt-1 text-sm">{t("tr.dieu27", { doc: DIEU27_DOCUMENT })}</p>
            </li>
          </ul>
          {unused.length > 0 && (
            <p className="text-sm text-muted">
              {t("tr.unused", { n: unused.length })} {unused.map(({ key }) => `${LAW36[key].article}, ${LAW36[key].clause}`).join("; ")}.
            </p>
          )}
          <p className="inline-flex items-center gap-2 text-sm font-bold text-safe-ink">
            <CircleCheck className="size-4" aria-hidden /> {t("tr.verbatimOk")}
          </p>
          <p className="inline-flex items-center gap-2 text-sm font-bold text-muted">
            <TriangleAlert className="size-4" aria-hidden /> {t("tr.pendingGazette")}
          </p>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="luat-khac">
          <h2 id="luat-khac" className="text-xl">
            {t("tr.otherTitle")}
          </h2>
          {others.map(({ law, items }) => (
            <div key={law} className="grid gap-2">
              <h3 className="text-base font-extrabold">{law}</h3>
              <ul className="grid gap-3">
                {items.map(({ key, where }) => {
                  const l = OTHER_LAWS[key];
                  const text = l.lines[l.lines.length - 1];
                  return (
                    <li key={key} className="rounded-xl border border-line p-3">
                      {l.doc === "LUAT_THUY" ? (
                        <Link to={duongDanLuat("luat-duong-thuy-noi-dia", l.article, l.clause)} className="font-bold underline underline-offset-4">
                          {l.article}, {l.clause}
                        </Link>
                      ) : (
                        <p className="font-bold">
                          {l.article}, {l.clause}
                        </p>
                      )}
                      <p className="text-sm italic text-muted">“{text.length > 180 ? `${text.slice(0, 180)}…` : text}”</p>
                      <Where where={where} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="inline-flex items-center gap-2 text-sm font-bold text-muted">
            <TriangleAlert className="size-4" aria-hidden /> {t("tr.otherNote")}
          </p>
        </section>

        <Sources sources={allSources} title={t("tr.sourcesTitle")} />

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="khong-phai">
          <h2 id="khong-phai" className="text-xl">
            {t("tr.notRule.title")}
          </h2>
          <ul className="grid list-disc gap-2 pl-5">
            {(["tr.notRule1", "tr.notRule2", "tr.notRule3", "tr.notRule4", "tr.notRule5"] as const).map((k) => (
              <li key={k}>
                <Rich text={t(k, { n: sahinhCount })} />
              </li>
            ))}
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="nguon-ban-do">
          <h2 id="nguon-ban-do" className="text-xl">
            {t("tr.map.title")}
          </h2>
          <ul className="grid list-disc gap-2 pl-5">
            <li>
              <Rich
                text={t("tr.map1")}
                tags={{
                  a: (c) => (
                    <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                      {c}
                    </a>
                  ),
                }}
              />
            </li>
            <li>
              <Rich text={t("tr.map2")} />
            </li>
            <li>
              <Rich text={t("tr.map3")} />
            </li>
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="bao-sai">
          <h2 id="bao-sai" className="flex items-center gap-2 text-xl">
            <Mail className="size-6" aria-hidden /> {t("tr.report.title")}
          </h2>
          <p>
            <Rich
              text={t("tr.report", { email: CONTACT })}
              tags={{
                a: (c) => (
                  <a
                    className="font-bold break-all underline underline-offset-4"
                    href={`mailto:${CONTACT}?subject=${encodeURIComponent(t("tr.reportSubject"))}`}
                  >
                    {c}
                  </a>
                ),
              }}
            />
          </p>
          <p className="text-muted">
            <Rich
              text={t("tr.assets")}
              tags={{
                l: (c) => (
                  <Link to="/nguon" className="font-bold underline underline-offset-4">
                    {c}
                  </Link>
                ),
              }}
            />
          </p>
        </section>
      </Container>
    </>
  );
}
