// Trang "Con đường đến trường": chọn tuyến (thành phố / đồng bằng, sông nước / miền núi), đi lần lượt qua các trạm – mỗi trạm
// là một loại đường: nhận diện, cách đi an toàn, ghép biển báo vào cảnh 2D.
import { learningMeta } from "@/seo/contentMeta";
import { useContentMeta } from "@/seo/useContentMeta";
import { Link, useSearchParams } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { Container, Notice, PageHeader } from "@/components/ui";
import { RouteScene } from "@/route/RouteScene";
import { readDone } from "@/route/progress";
import { stationArt, useLearn } from "@/learn/store";
import { useTx } from "@/i18n/tx";

export default function RouteHome() {
  // tuyến lấy từ đường dẫn (?tuyen=…) để menu trỏ thẳng tới từng tuyến
  const tx = useTx("duongDen");
  useContentMeta((seo) => learningMeta("/duong-den-truong", seo));
  const [params, setParams] = useSearchParams();
  const { stations: STATIONS, routes: ROUTES } = useLearn();
  const route = ROUTES.find((r) => r.id === params.get("tuyen"))?.id ?? ROUTES[0]?.id;
  const setRoute = (id: string) => setParams({ tuyen: id }, { replace: true });
  const done = readDone();
  const current = ROUTES.find((r) => r.id === route) ?? ROUTES[0];
  const stations = (current?.stations ?? []).map((id) => STATIONS.find((s) => s.id === id)).filter((s) => s !== undefined);

  return (
    <>
      <PageHeader
        eyebrow={tx("Ghép biển báo · {n} loại đường", { n: STATIONS.length })}
        title={tx("Con đường đến trường")}
        intro={tx("Mỗi trạm là một đoạn đường em hay đi qua: nhận ra đó là loại đường gì, biết cách đi an toàn, rồi ghép đúng biển báo vào cảnh.")}
      />
      <Container className="grid grid-cols-1 gap-8 py-6">
        <section aria-labelledby="chon-tuyen">
          <h2 id="chon-tuyen" className="mb-3 text-2xl">
            {tx("Chọn tuyến giống đường em đi học")}
          </h2>
          <div className="hang-truot" role="tablist">
            {ROUTES.map((r) => (
              <button
                key={r.id}
                role="tab"
                aria-selected={r.id === route}
                onClick={() => setRoute(r.id)}
                className={`min-h-11 rounded-full border-2 px-4 py-2 font-bold ${r.id === route ? "border-ink bg-primary text-ink" : "border-line bg-white text-muted"}`}
              >
                {r.emoji} {tx(r.name)}
              </button>
            ))}
          </div>
          <ol className="relative mt-5 grid gap-3 border-l-4 border-dashed border-primary pl-5 md:grid-cols-2 md:border-l-0 md:pl-0">
            {stations.map((s, i) => (
              <li key={s.id}>
                <Link
                  to={`/duong-den-truong/${s.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-card transition hover:-translate-y-0.5 hover:shadow-pop"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-2xl" aria-hidden>
                    {s.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase text-muted">{tx("Trạm {n}", { n: i + 1 })}</span>
                    <span className="block font-bold">{tx(s.name)}</span>
                    <span className="block text-sm text-muted">{tx(s.short)}</span>
                  </span>
                  {done.has(s.id) && <CheckCircle2 className="size-6 shrink-0 text-safe" aria-label={tx("Đã hoàn thành")} />}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-3 rounded-2xl bg-safe-soft p-3 font-bold text-safe-ink">🎒 {tx("Tới trường an toàn!")}</li>
          </ol>
        </section>

        <section aria-labelledby="tat-ca">
          <h2 id="tat-ca" className="mb-3 text-2xl">
            {tx("Tất cả {n} loại đường", { n: STATIONS.length })}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STATIONS.map((s) => (
              <Link key={s.id} to={`/duong-den-truong/${s.id}`} className="group block">
                <RouteScene art={stationArt(s)} label={tx("Cảnh minh hoạ: {ten}", { ten: tx(s.name) })} />
                <p className="mt-2 font-bold group-hover:underline">
                  {s.emoji} {s.no}. {tx(s.name)} {done.has(s.id) && <CheckCircle2 className="inline size-4 text-safe" aria-label={tx("Đã hoàn thành")} />}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <Notice title={tx("Nguồn và giới hạn")}>
          {tx(
            "Tên, ý nghĩa biển báo theo QCVN 41:2024/BGTVT; cách đi an toàn trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ 2024, Luật Đường bộ 2024 (Điều 8 đã sửa đổi năm 2025) và Luật Đường sắt 2025. Cảnh vẽ là minh hoạ, không theo tỉ lệ thật. Nội dung đang chờ thầy cô đối chiếu.",
          )}
        </Notice>
      </Container>
    </>
  );
}
