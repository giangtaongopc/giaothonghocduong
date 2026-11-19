// /minh-bach – TÍNH MINH BẠCH (người dùng 23/10): đây là sản phẩm giáo dục – nói "áp dụng luật" nhưng vẫn có thể sai.
// Trang gom MỌI nguồn (có link), trạng thái đối chiếu, các điều luật đang trích + nơi dùng, phần nào chỉ là số liệu minh
// hoạ / luật chơi của trò chơi, cách máy tự kiểm tra và cách báo sai sót. Dữ liệu đọc thẳng từ nội dung đang chạy
// (không chép tay) – thêm nguồn / điều luật ở nội dung thì trang tự cập nhật.
import { Link } from "react-router";
import { CircleCheck, Mail, ShieldCheck, TriangleAlert } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { Sources } from "@/components/Sources";
import { LAW36, type LawKey } from "@/content/law36";
import { GENERAL_LAWS, TOPIC_SOURCES, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { LESSONS } from "@/content/lessons";
import { RULES_SOURCE } from "@/content/goldenRules";
import { FEEDBACK } from "@/content/feedback";
import { DIEU27_ARTICLE, DIEU27_DOCUMENT, DIEU27_TITLE } from "@/content/dieu27";
import sahinhFaults from "@/content/sahinhFaults.json";
import type { Source } from "@/content/types";

const CONTACT = "lienhe@giaothonghocduong.com";

/** Điều luật đang trích → những nơi dùng trên web. */
function lawUses(): { key: LawKey; where: string[] }[] {
  const uses = new Map<LawKey, Set<string>>();
  const add = (k: LawKey, w: string) => uses.set(k, (uses.get(k) ?? new Set()).add(w));
  for (const c of Object.values(VEHICLE_CONTENT)) for (const l of c.laws) add(l.key, `Điểm mù – ${c.name}`);
  for (const l of GENERAL_LAWS) add(l.key, "Điểm mù – phần “Luật nói gì?” chung");
  return (Object.keys(LAW36) as LawKey[]).map((key) => ({ key, where: [...(uses.get(key) ?? [])] }));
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
  const laws = lawUses();
  const drive = driveCitations();
  const sahinhCount = (sahinhFaults as { items: unknown[] }).items.length;
  const allSources = dedupe([...TOPIC_SOURCES, ...LESSONS.flatMap((l) => l.sources), RULES_SOURCE, SAHINH_SOURCE]);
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
              <strong>{Object.keys(LAW36).length} đoạn trích Luật 36/2024/QH15</strong> trên trang Điểm mù, {drive.length} trích dẫn trong lời giải thích lỗi của chế độ Lái xe và {DIEU27_ARTICLE} ({DIEU27_TITLE}) của phần thi đấu:
              máy tự so <strong>từng chữ</strong> với tệp luật nhóm dự án có, và kiểm đúng <strong>điều, khoản, điểm</strong> (lần rà lại gần nhất 23/10/2026).
            </li>
            <li>
              Câu tóm tắt dễ hiểu đặt cạnh mỗi đoạn trích là do nhóm dự án viết – có thể chưa sát nghĩa. Khi đọc, hãy dựa vào <strong>đoạn nguyên văn</strong>.
            </li>
            <li>
              <strong>{allSources.length - checked}/{allSources.length} nguồn</strong> đang <strong>chờ thầy cô đối chiếu với văn bản gốc</strong> (đánh dấu
              <TriangleAlert className="mx-1 inline size-4 align-[-2px]" aria-hidden />
              bên dưới).
            </li>
            <li>Hình 3D, kích thước xe, vùng mù và mọi con số của trò chơi là <strong>minh hoạ</strong> – xem mục “Không phải quy định” bên dưới.</li>
          </ul>
        </section>

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="dieu-luat">
          <h2 id="dieu-luat" className="text-xl">
            Các điều luật đang trích – Luật 36/2024/QH15
          </h2>
          <p className="text-muted">Mỗi dòng: điều, khoản (điểm) – câu đầu của đoạn nguyên văn – nơi dùng trên web.</p>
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
                  <p className="mt-1 text-sm">{where.length ? where.join(" · ") : "Chưa dùng trên trang nào"}</p>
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
          <p className="inline-flex items-center gap-2 text-sm font-bold text-safe-ink">
            <CircleCheck className="size-4" aria-hidden /> Nguyên văn khớp tệp luật (máy kiểm mỗi lần cập nhật web)
          </p>
          <p className="inline-flex items-center gap-2 text-sm font-bold text-muted">
            <TriangleAlert className="size-4" aria-hidden /> Tệp luật do nhóm dự án cung cấp – chờ thầy cô đối chiếu với văn bản đăng trên Công báo
          </p>
        </section>

        <Sources sources={allSources} title="Tất cả nguồn nội dung" />

        <section className="card grid min-w-0 gap-3 p-4 break-words sm:p-6" aria-labelledby="khong-phai">
          <h2 id="khong-phai" className="text-xl">
            Không phải quy định – chỉ là minh hoạ hoặc luật chơi
          </h2>
          <ul className="grid list-disc gap-2 pl-5">
            <li>
              <strong>Hình dạng vùng mù</strong> của từng loại xe là ước lượng minh hoạ theo chiều cao cabin, vị trí gương, thân xe – xe thật khác nhau theo đời xe và cách chỉnh gương. Ở các màn chơi, chỗ tài xế
              thấy / không thấy được <strong>tính bằng hình học</strong> của cabin và gương trong trò chơi, không vẽ tay.
            </li>
            <li>
              <strong>Kích thước xe</strong> (xe tải hạng trung ~8,6 m, container 16 m, xe trộn bê tông, xe bồn, xe buýt, xe khách…) là thông số ước lượng theo xe phổ biến, không trích quy chuẩn.
            </li>
            <li>
              <strong>Điểm số, sao, chứng nhận</strong>, mức trừ điểm của màn chơi và chế độ Lái xe (vd. chạy song song sát hông xe lớn) là <strong>luật chơi</strong> do nhóm dự án đặt, không phải mức phạt
              của pháp luật. Web không nêu mức xử phạt.
            </li>
            <li>
              <strong>Sa hình A1</strong>: sân được phóng to so với tỉ lệ thật cho dễ chơi; bảng lỗi ({sahinhCount} mục) theo Thông tư 108/2026/TT-BCA nhưng chưa đối chiếu nguyên văn; điểm do trình duyệt chấm.
              Đây là thi <strong>mô phỏng</strong>, không thay cho sát hạch thật.
            </li>
            <li>Khuyến cáo an toàn (vd. “đừng lách lên bên phải xe lớn”, “đi sau xe tải thì lùi xa và lệch sang một bên”) là kỹ năng an toàn – trang ghi rõ khi một câu là lời khuyên chứ không phải câu chữ của luật.</li>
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
