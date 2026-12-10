// /tinh-huong – TÌNH HUỐNG TRÊN ĐƯỜNG ĐẾN TRƯỜNG (cuộc thi "Học đường – Học từ đường"): danh mục theo chặng của tuyến
// đường đến trường. Thầy cô chọn tình huống hợp với khu vực quanh trường (vd. gần trường có vòng xoay) → in thẻ mã QR
// → học sinh quét ở lớp / ở nhà. KHÔNG quét, không dùng điện thoại khi đang đi trên đường.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { CircleCheck, Play, Printer, QrCode, Shuffle, Smartphone } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { mySituationResults, type SitMine } from "@/lib/situationApi";
import { Button, Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { stagesOf, useSituations } from "@/situations/content";
import { STAGES, type StageId } from "@/situations/types";
import { randomVariantSeed } from "@/situations/variants";
import { useTx } from "@/i18n/tx";

export default function SituationsHome() {
  const tx = useTx("tinhHuong");
  const groups = stagesOf(useSituations().list);
  const ready = new Set(groups.map((g) => g.id));
  const coming = (Object.keys(STAGES) as StageId[]).filter((id) => !ready.has(id));
  // đã đăng nhập: đánh dấu tình huống em đã làm (đã từng chọn đúng / đã làm nhưng chưa chọn đúng)
  const { user } = useAuth();
  const [mine, setMine] = useState<Map<string, SitMine>>(new Map());
  useEffect(() => {
    if (!user) return setMine(new Map());
    void mySituationResults().then((rows) => setMine(new Map((rows ?? []).map((r) => [r.situation_id, r]))));
  }, [user]);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const navigate = useNavigate();
  // Tình huống ngẫu nhiên: chọn một tình huống + một biến thể máy sinh (hàng nghìn cảnh khác nhau, cùng bài học)
  const all = groups.flatMap((g) => g.items);
  const random = () => {
    if (all.length === 0) return;
    const seed = randomVariantSeed();
    navigate(`/tinh-huong/${all[seed % all.length].id}?bt=${seed}`);
  };
  const done = groups.reduce((n, g) => n + g.items.filter((s) => mine.get(s.id)?.ever_safe).length, 0);
  return (
    <>
      <PageHeader
        eyebrow={tx("Học đường – Học từ đường")}
        title={tx("Tình huống trên đường đến trường")}
        intro={tx(
          "Mỗi tình huống 3D dài khoảng một phút: xem – dừng đúng lúc nguy hiểm – chọn cách xử lý – thấy ngay hậu quả. Thầy cô in mã QR các tình huống hợp với khu vực quanh trường mình (có vòng xoay, ngã tư, cổng trường…) để học sinh quét ở lớp hoặc ở nhà.",
        )}
      />
      <Container className="grid gap-6 py-8">
        <Notice tone="warn" title={tx("Không dùng điện thoại khi đang đi trên đường")}>
          <span className="inline-flex items-start gap-2">
            <Smartphone className="mt-0.5 size-5 shrink-0" aria-hidden />
            {tx("Quét mã và xem tình huống ở lớp, ở nhà hoặc khi đã dừng xe an toàn. Cầm điện thoại khi lái xe rất dễ gây tai nạn.")}
          </span>
        </Notice>
        <section className="card flex flex-wrap items-center justify-between gap-3 p-5" aria-label={tx("Tình huống ngẫu nhiên")}>
          <div>
            <h2 className="text-xl">{tx("Tình huống ngẫu nhiên")}</h2>
            <p className="text-muted">
              {tx(
                "Máy dựng lại một tình huống với xe, tốc độ, vị trí, màu sắc khác – hàng nghìn cảnh không trùng, cùng bài học. Mỗi cảnh đều được mô phỏng kiểm chứng: chọn đúng thì an toàn, chọn sai thì nguy hiểm.",
              )}
            </p>
          </div>
          <Button onClick={random}>
            <Shuffle className="size-5" aria-hidden /> {tx("Chơi cảnh ngẫu nhiên")}
          </Button>
        </section>
        <section className="card flex flex-wrap items-center justify-between gap-3 p-5" aria-label={tx("Xe nào đi trước?")}>
          <div>
            <h2 className="text-xl">{tx("Xe nào đi trước?")}</h2>
            <p className="text-muted">
              {tx(
                "Ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên – máy sinh nút giao mới và giải theo Luật 36/2024 + QCVN 41:2024, có lời giải từng bước kèm căn cứ.",
              )}
            </p>
          </div>
          <LinkButton to="/nhuong-duong">
            <Play className="size-5" aria-hidden /> {tx("Luyện nhường đường")}
          </LinkButton>
        </section>
        {user && mine.size > 0 && (
          <p className="rounded-2xl bg-safe-soft px-4 py-3 font-bold text-safe-ink">
            {tx("Em đã xử lý đúng {n}/{tong} tình huống. Làm lại những tình huống chưa có dấu ✓ nhé!", { n: done, tong: total })}
          </p>
        )}
        {groups.map((g) => (
          <section key={g.id} className="card grid gap-4 p-5" aria-labelledby={`chang-${g.id}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id={`chang-${g.id}`} className="text-2xl">
                  {tx(g.name)}
                </h2>
                <p className="text-muted">{tx(g.place)}</p>
              </div>
              <LinkButton to={`/tinh-huong/in?chang=${g.id}`} variant="secondary">
                <Printer className="size-5" aria-hidden /> {tx("In mã QR cả chặng ({n})", { n: g.items.length })}
              </LinkButton>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((s) => (
                <li key={s.id} className="flex flex-col gap-2 rounded-2xl border-2 border-line bg-white p-4">
                  <p className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-muted">
                    {tx("Tình huống {n}", { n: s.no })}
                    {mine.get(s.id)?.ever_safe ? (
                      <span className="inline-flex items-center gap-1 normal-case text-safe-ink">
                        <CircleCheck className="size-4" aria-hidden /> {tx("Đã xử lý đúng")}
                      </span>
                    ) : mine.has(s.id) ? (
                      <span className="normal-case text-danger-ink">{tx("Chưa chọn đúng")}</span>
                    ) : null}
                  </p>
                  <h3 className="text-lg">{tx(s.title)}</h3>
                  <p className="text-sm text-muted">{tx(s.brief)}</p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <LinkButton to={`/tinh-huong/${s.id}`}>
                      <Play className="size-4" aria-hidden /> {tx("Vào tình huống")}
                    </LinkButton>
                    <Link
                      to={`/tinh-huong/in?id=${s.id}`}
                      className="inline-flex min-h-11 items-center gap-1 rounded-2xl px-2 font-bold underline underline-offset-4"
                    >
                      <QrCode className="size-4" aria-hidden /> {tx("Mã QR")}
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {coming.length > 0 && (
          <section className="card p-5" aria-label={tx("Sắp có")}>
            <h2 className="text-xl">{tx("Các chặng sắp có")}</h2>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {coming.map((id) => (
                <li key={id} className="text-muted">
                  {tx(STAGES[id].name)} – {tx(STAGES[id].place)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}
