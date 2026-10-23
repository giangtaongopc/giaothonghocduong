// /tinh-huong – TÌNH HUỐNG TRÊN ĐƯỜNG ĐẾN TRƯỜNG (cuộc thi "Học đường – Học từ đường"): danh mục theo chặng của tuyến
// đường đến trường. Thầy cô chọn tình huống hợp với khu vực quanh trường (vd. gần trường có vòng xoay) → in thẻ mã QR
// → học sinh quét ở lớp / ở nhà. KHÔNG quét, không dùng điện thoại khi đang đi trên đường.
import { Link } from "react-router";
import { Play, Printer, QrCode, Smartphone } from "lucide-react";
import { Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { stagesWithSituations } from "@/situations/catalog";
import { STAGES, type StageId } from "@/situations/types";

export default function SituationsHome() {
  const groups = stagesWithSituations();
  const ready = new Set(groups.map((g) => g.id));
  return (
    <>
      <PageHeader
        eyebrow="Học đường – Học từ đường"
        title="Tình huống trên đường đến trường"
        intro="Mỗi tình huống 3D dài khoảng một phút: xem – dừng đúng lúc nguy hiểm – chọn cách xử lý – thấy ngay hậu quả. Thầy cô in mã QR các tình huống hợp với khu vực quanh trường mình (có vòng xoay, ngã tư, cổng trường…) để học sinh quét ở lớp hoặc ở nhà."
      />
      <Container className="grid gap-6 py-8">
        <Notice tone="warn" title="Không dùng điện thoại khi đang đi trên đường">
          <span className="inline-flex items-start gap-2">
            <Smartphone className="mt-0.5 size-5 shrink-0" aria-hidden />
            Quét mã và xem tình huống ở lớp, ở nhà hoặc khi đã dừng xe an toàn. Cầm điện thoại khi lái xe rất dễ gây tai nạn.
          </span>
        </Notice>
        {groups.map((g) => (
          <section key={g.id} className="card grid gap-4 p-5" aria-labelledby={`chang-${g.id}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id={`chang-${g.id}`} className="text-2xl">
                  {g.name}
                </h2>
                <p className="text-muted">{g.place}</p>
              </div>
              <LinkButton to={`/tinh-huong/in?chang=${g.id}`} variant="secondary">
                <Printer className="size-5" aria-hidden /> In mã QR cả chặng ({g.items.length})
              </LinkButton>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((s) => (
                <li key={s.id} className="flex flex-col gap-2 rounded-2xl border-2 border-line bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Tình huống {s.no}</p>
                  <h3 className="text-lg">{s.title}</h3>
                  <p className="text-sm text-muted">{s.brief}</p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <LinkButton to={`/tinh-huong/${s.id}`}>
                      <Play className="size-4" aria-hidden /> Vào tình huống
                    </LinkButton>
                    <Link to={`/tinh-huong/in?id=${s.id}`} className="inline-flex min-h-11 items-center gap-1 rounded-2xl px-2 font-bold underline underline-offset-4">
                      <QrCode className="size-4" aria-hidden /> Mã QR
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <section className="card p-5" aria-label="Sắp có">
          <h2 className="text-xl">Các chặng sắp có</h2>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {(Object.keys(STAGES) as StageId[])
              .filter((id) => !ready.has(id))
              .map((id) => (
                <li key={id} className="text-muted">
                  {STAGES[id].name} – {STAGES[id].place}
                </li>
              ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
