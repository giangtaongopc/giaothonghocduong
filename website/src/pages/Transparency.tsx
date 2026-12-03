// /minh-bach – TÍNH MINH BẠCH (người dùng 23/10): đây là sản phẩm giáo dục – nói "áp dụng luật" nhưng vẫn có thể sai.
// Trang gom MỌI nguồn (có link), trạng thái đối chiếu, các điều luật đang trích + nơi dùng, phần nào chỉ là số liệu minh
// hoạ / luật chơi của trò chơi, cách máy tự kiểm tra và cách báo sai sót. Dữ liệu đọc thẳng từ nội dung đang chạy
// (không chép tay) – thêm nguồn / điều luật ở nội dung thì trang tự cập nhật.
import { Link } from "react-router";
import { CircleCheck, Mail, ShieldCheck, TriangleAlert } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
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
  const law36Note = `Hiệu lực từ 01/01/2025. Đang trích ${laws.length} đoạn thuộc các Điều ${articles.join(", ")} – lấy nguyên văn từ tệp luật nhóm dự án cung cấp; máy tự so từng chữ, đúng điều, khoản, điểm.`;
  const allSources = dedupe([...TOPIC_SOURCES, ...LESSONS.flatMap((l) => l.sources), RULES_SOURCE, SAHINH_SOURCE, ...LEGAL_SOURCES]).map((s) =>
    s.name.includes("36/2024/QH15") ? { ...s, note: law36Note } : s,
  );
  const checked = allSources.filter((s) => s.checked).length;

  return (
    <>
      <PageHeader
        eyebrow="Tính minh bạch"
        title="Nội dung này lấy từ đâu – và có thể sai ở đâu"
        intro="Thoát Điểm Mù là sản phẩm giáo dục do học sinh và thầy cô thực hiện, không phải trang của cơ quan nhà nước. Chúng tôi cố gắng dẫn đúng luật, nhưng vẫn có thể sai – vì vậy mọi nguồn, mọi đoạn trích và mọi chỗ chưa kiểm chứng đều được ghi rõ ở đây."
      />
      <Container className="grid max-w-3xl grid-cols-1 gap-6 py-10">
        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="tom-tat">
          <h2 id="tom-tat" className="flex items-center gap-2 text-xl">
            <ShieldCheck className="size-6" aria-hidden /> Tóm tắt
          </h2>
          <ul className="grid gap-2">
            <li>
              <strong>{laws.length} đoạn trích Luật 36/2024/QH15</strong> đang dùng ở {areas.size} phần của web,{" "}
              <strong>{otherCount} đoạn trích luật khác</strong> (Luật Đường bộ, Luật Đường sắt, Luật Giao thông đường thủy nội địa), {drive.length} trích dẫn
              trong lời giải thích lỗi của chế độ Lái xe và {DIEU27_ARTICLE} ({DIEU27_TITLE}) của phần thi đấu: máy tự so <strong>từng chữ</strong> với tệp luật
              nhóm dự án có, và kiểm đúng <strong>điều, khoản, điểm</strong>. Danh sách “nơi dùng” bên dưới được máy quét lại mỗi lần cập nhật web (cập nhật
              trang 26/11/2026).
            </li>
            <li>
              Câu tóm tắt dễ hiểu đặt cạnh mỗi đoạn trích là do nhóm dự án viết – có thể chưa sát nghĩa. Khi đọc, hãy dựa vào <strong>đoạn nguyên văn</strong>.
            </li>
            <li>
              <strong>
                {allSources.length - checked}/{allSources.length} nguồn
              </strong>{" "}
              đang <strong>chờ thầy cô đối chiếu với văn bản gốc</strong> (đánh dấu
              <TriangleAlert className="mx-1 inline size-4 align-[-2px]" aria-hidden />
              bên dưới).
            </li>
            <li>
              Hình 3D, kích thước xe, vùng mù và mọi con số của trò chơi là <strong>minh hoạ</strong> – xem mục “Không phải quy định” bên dưới.
            </li>
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="dieu-luat">
          <h2 id="dieu-luat" className="text-xl">
            Các điều luật đang trích – Luật 36/2024/QH15
          </h2>
          <p className="text-muted">Mỗi dòng: điều, khoản (điểm) – câu đầu của đoạn nguyên văn – nơi dùng trên web (bấm để mở).</p>
          <ul className="grid gap-3">
            {laws.map(({ key, where }) => {
              const l = LAW36[key];
              const text = l.lines[l.lines.length - 1];
              return (
                <li key={key} className="rounded-xl border border-line p-3">
                  <p className="font-bold">
                    {l.article}, {l.clause}
                  </p>
                  <p className="text-sm italic text-muted">“{text.length > 180 ? `${text.slice(0, 180)}…` : text}”</p>
                  <Where where={where} />
                </li>
              );
            })}
            {drive.map((d) => (
              <li key={d.code} className="rounded-xl border border-line p-3">
                <p className="font-bold">{d.ref}</p>
                <p className="mt-1 text-sm">Chế độ Lái xe – lời giải thích lỗi “{d.title}”</p>
              </li>
            ))}
            <li className="rounded-xl border border-line p-3">
              <p className="font-bold">
                {DIEU27_ARTICLE} – {DIEU27_TITLE}
              </p>
              <p className="mt-1 text-sm">Chế độ Thi đấu – câu hỏi thứ tự và chức năng xe ưu tiên ({DIEU27_DOCUMENT})</p>
            </li>
          </ul>
          {unused.length > 0 && (
            <p className="text-sm text-muted">
              Đã chép sẵn nhưng chưa đặt vào trang nào ({unused.length} đoạn):{" "}
              {unused.map(({ key }) => `${LAW36[key].article}, ${LAW36[key].clause}`).join("; ")}.
            </p>
          )}
          <p className="inline-flex items-center gap-2 text-sm font-bold text-safe-ink">
            <CircleCheck className="size-4" aria-hidden /> Nguyên văn khớp tệp luật (máy kiểm mỗi lần cập nhật web)
          </p>
          <p className="inline-flex items-center gap-2 text-sm font-bold text-muted">
            <TriangleAlert className="size-4" aria-hidden /> Tệp luật do nhóm dự án cung cấp – chờ thầy cô đối chiếu với văn bản đăng trên Công báo
          </p>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="luat-khac">
          <h2 id="luat-khac" className="text-xl">
            Các luật khác đang trích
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
                      <p className="font-bold">
                        {l.article}, {l.clause}
                      </p>
                      <p className="text-sm italic text-muted">“{text.length > 180 ? `${text.slice(0, 180)}…` : text}”</p>
                      <Where where={where} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p className="inline-flex items-center gap-2 text-sm font-bold text-muted">
            <TriangleAlert className="size-4" aria-hidden /> Nguyên văn khớp tệp luật nhóm dự án cung cấp – chờ thầy cô đối chiếu với văn bản đăng trên Công báo
          </p>
        </section>

        <Sources sources={allSources} title="Tất cả nguồn nội dung" />

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="khong-phai">
          <h2 id="khong-phai" className="text-xl">
            Không phải quy định – chỉ là minh hoạ hoặc luật chơi
          </h2>
          <ul className="grid list-disc gap-2 pl-5">
            <li>
              <strong>Hình dạng vùng mù</strong> của từng loại xe là ước lượng minh hoạ theo chiều cao cabin, vị trí gương, thân xe – xe thật khác nhau theo đời
              xe và cách chỉnh gương. Ở các màn chơi, chỗ tài xế thấy / không thấy được <strong>tính bằng hình học</strong> của cabin và gương trong trò chơi,
              không vẽ tay.
            </li>
            <li>
              <strong>Kích thước xe</strong> (xe tải hạng trung ~8,6 m, container 16 m, xe trộn bê tông, xe bồn, xe buýt, xe khách…) là thông số ước lượng theo
              xe phổ biến, không trích quy chuẩn.
            </li>
            <li>
              <strong>Điểm số, sao, chứng nhận</strong>, mức trừ điểm của màn chơi và chế độ Lái xe (vd. chạy song song sát hông xe lớn) là{" "}
              <strong>luật chơi</strong> do nhóm dự án đặt, không phải mức phạt của pháp luật. Web không nêu mức xử phạt.
            </li>
            <li>
              <strong>Sa hình A1</strong>: sân được phóng to so với tỉ lệ thật cho dễ chơi; bảng lỗi ({sahinhCount} mục) theo Thông tư 108/2026/TT-BCA nhưng
              chưa đối chiếu nguyên văn; điểm do trình duyệt chấm. Đây là thi <strong>mô phỏng</strong>, không thay cho sát hạch thật.
            </li>
            <li>
              Khuyến cáo an toàn (vd. “đừng lách lên bên phải xe lớn”, “đi sau xe tải thì lùi xa và lệch sang một bên”) là kỹ năng an toàn – trang ghi rõ khi
              một câu là lời khuyên chứ không phải câu chữ của luật.
            </li>
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="nguon-ban-do">
          <h2 id="nguon-ban-do" className="text-xl">
            Nguồn bản đồ và dữ liệu Game 3D (phố đi bộ Nguyễn Huệ)
          </h2>
          <ul className="grid list-disc gap-2 pl-5">
            <li>
              <strong>Đường phố, mặt bằng nhà, ranh giới tỉnh/thành, biên giới Việt Nam, lối qua đường, đường một chiều</strong>: © OpenStreetMap contributors,
              giấy phép ODbL (
              <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                openstreetmap.org/copyright
              </a>
              ); một phần mặt bằng nhà vùng xa: Overture Maps Foundation (ODbL).
            </li>
            <li>
              <strong>Đất liền, đảo nhỏ (Hoàng Sa, Trường Sa), biên giới các nước</strong> ở phần mở đầu: Natural Earth (public domain), theo góc nhìn Việt Nam,
              bỏ các đoạn đang tranh chấp. Phần mở đầu tự vẽ, không dùng ảnh vệ tinh.
            </li>
            <li>
              <strong>Minh họa, không phải số đo</strong>: hình dáng công trình, độ cao nhà, cây xanh, vị trí cột biển báo, pha đèn tín hiệu trong game.
            </li>
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="bao-sai">
          <h2 id="bao-sai" className="flex items-center gap-2 text-xl">
            <Mail className="size-6" aria-hidden /> Thấy sai? Báo cho chúng tôi
          </h2>
          <p>
            Gửi thư tới{" "}
            <a className="font-bold break-all underline underline-offset-4" href={`mailto:${CONTACT}?subject=${encodeURIComponent("Báo sai sót nội dung")}`}>
              {CONTACT}
            </a>{" "}
            – ghi trang (đường dẫn), câu bị sai và văn bản / nguồn đúng. Thầy cô đối chiếu xong, nguồn được đánh dấu “Đã đối chiếu” kèm ngày.
          </p>
          <p className="text-muted">
            Nguồn của hình 3D, phông chữ, thư viện:{" "}
            <Link to="/nguon" className="font-bold underline underline-offset-4">
              Nguồn tài liệu & tài nguyên
            </Link>
            .
          </p>
        </section>
      </Container>
    </>
  );
}
