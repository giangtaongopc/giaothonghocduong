import { lazy, Suspense, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { ArrowDown, ArrowRight, ArrowUp, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Gamepad2, Lightbulb, Scale } from "lucide-react";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { VehicleDiagram } from "@/game/components/VehicleDiagram";
import { VehicleIcon } from "@/game/components/VehicleIcon";
import { BIG_VEHICLE_IDS, isBigVehicleId, type BigVehicleId } from "@/game/logic/bigVehicles";
import type { ZoneId } from "@/game/logic/blindZone";
import { GOLDEN_RULES, RULES_SOURCE } from "@/content/goldenRules";
import { LAW36 } from "@/content/law36";
import { orTx, setDocumentMeta, vehicleMeta } from "@/seo/meta";
import { GENERAL_LAWS, storyPath, TOPIC_SOURCES, VEHICLE_CONTENT, type LawPoint, type VehicleContent } from "@/content/vehicleBlindSpots";
import { FlipCard } from "@/components/FlipCard";
import { FrontZoneExplainer } from "@/components/FrontZoneExplainer";
import { Sources } from "@/components/Sources";
import { Container, HazardBar, LinkButton, SectionHeading, Spinner } from "@/components/ui";
import { prefersReducedMotion } from "@/lib/webgl";
import { isQuay } from "@/lib/quay";
import { StoryScene } from "./StoryScene";
import { storySteps } from "./storySteps";
import { lawRef, localize, useTx, type Tx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

const BlindSpotLab = lazy(() => import("./BlindSpotLab"));
const BlindSpotEasy = lazy(() => import("./BlindSpotEasy"));

type LabMode = "de-hieu" | "chi-tiet";

interface StepText {
  eyebrow: string;
  title: string;
  body: string;
  /** Vùng tô đỏ trên sơ đồ 2D (chế độ dự phòng). */
  zone: ZoneId | "all" | null;
  legend?: VehicleContent["special"]["legend"];
  /** Khung viền đỏ (bước đang nói về một vùng mù). */
  danger: boolean;
}

const ZONE_ORDER: ZoneId[] = ["FRONT", "RIGHT", "LEFT", "REAR"];

function storyTexts(c: VehicleContent, tx: Tx): StepText[] {
  return [
    { eyebrow: tx("Bắt đầu"), title: c.introTitle, body: c.intro, zone: null, danger: false },
    ...ZONE_ORDER.map((z, i) => ({
      eyebrow: tx("Vùng mù {n}/4", { n: i + 1 }),
      title: c.zones[z].title,
      body: `${c.zones[z].text} ${c.zones[z].tip}`,
      zone: z,
      danger: true,
    })),
    { eyebrow: c.special.eyebrow, title: c.special.title, body: c.special.text, zone: c.special.zone, legend: c.special.legend, danger: false },
    {
      eyebrow: tx("Tổng kết"),
      title: tx("Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn"),
      body: c.summary,
      zone: "all",
      danger: false,
    },
  ];
}

function StepCard({
  text,
  className = "",
  action,
  collapsed = false,
  id,
}: {
  text: StepText;
  className?: string;
  action?: ReactNode;
  collapsed?: boolean;
  id?: string;
}) {
  return (
    <article
      id={id}
      className={`relative w-full max-w-md border-2 bg-white/95 shadow-[var(--shadow-pop)] backdrop-blur ${
        text.danger ? "border-danger/50" : "border-line"
      } ${collapsed ? "max-h-12 rounded-full p-0" : "rounded-[var(--radius-card)] p-4 sm:p-5 md:p-6"} ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          aria-hidden={collapsed}
          className={`text-xs font-bold uppercase tracking-wide text-muted transition-opacity sm:text-sm ${collapsed ? "opacity-0" : ""}`}
        >
          {text.eyebrow}
        </p>
        {action}
      </div>
      <div aria-hidden={collapsed} className={`transition-opacity ${collapsed ? "pointer-events-none opacity-0" : ""}`}>
        <h2 className="mt-1 text-xl sm:text-2xl">{text.title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed sm:text-[17px]">{text.body}</p>
        {text.legend && (
          <ul className="mt-2 flex flex-wrap gap-3 text-sm font-bold sm:mt-3">
            {text.legend.map((l) => (
              <li key={l.label} className="inline-flex items-center gap-2">
                <span className={`h-1.5 w-6 rounded ${l.color === "primary" ? "bg-primary" : "bg-danger"}`} aria-hidden /> {l.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export default function BlindSpot() {
  const { xe } = useParams();
  if (xe !== undefined && !isBigVehicleId(xe)) return <Navigate to="/chuyen-de/diem-mu" replace />;
  return <BlindSpotPage id={isBigVehicleId(xe) ? xe : "container"} />;
}

function BlindSpotPage({ id }: { id: BigVehicleId }) {
  const tx = useTx("diemMu");
  const seo = useTx("seo");
  // nội dung theo ngôn ngữ đang chọn (câu chưa dịch giữ tiếng Việt); tiêu đề trang dịch qua từ điển seo + diemMu
  const content = useMemo(() => localize(VEHICLE_CONTENT[id], tx), [id, tx]);
  const texts = useMemo(() => storyTexts(content, tx), [content, tx]);
  const stepCount = storySteps(id).length;
  const [step, setStep] = useState(0);
  const [labMode, setLabMode] = useState<LabMode>("de-hieu");
  const [detailsCollapsed, setDetailsCollapsed] = useState(false);
  const [shown, setShown] = useState(id);
  const [reduced] = useState(prefersReducedMotion);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const story = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setDocumentMeta(vehicleMeta(VEHICLE_CONTENT[id], orTx(seo, tx)));
  }, [id, seo, tx]);

  // Đổi xe → bắt đầu lại từ bước đầu
  if (shown !== id) {
    setShown(id);
    setStep(0);
  }

  // ?quay=1: cảnh 3D phủ khung quay, không cuộn được → câu chuyện tự chuyển bước mỗi 6 giây (hết thì quay lại đầu)
  const [quay] = useState(() => isQuay());
  useEffect(() => {
    if (!quay) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % stepCount), 6000);
    return () => window.clearInterval(t);
  }, [quay, stepCount]);

  useEffect(() => {
    if (quay) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [id, quay]);

  /** Chọn xe: đổi đường dẫn (không cuộn lên đầu trang) rồi cuộn tới đầu câu chuyện 3D. */
  const choose = (e: MouseEvent, next: BigVehicleId) => {
    e.preventDefault();
    if (next !== id) navigate(storyPath(next), { preventScrollReset: true });
    requestAnimationFrame(() => story.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }));
  };

  const goToStep = (next: number) => {
    if (next < 0 || next >= stepCount) return;
    const target = refs.current[next];
    if (!target) return;
    const headerHeight = document.querySelector("header.no-print")?.getBoundingClientRect().height ?? 64;
    const top = window.scrollY + target.getBoundingClientRect().top - headerHeight;
    setStep(next);
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
  };

  const fallback = (
    <div className="flex h-full items-start justify-center bg-[#E3F0F8] pt-6 md:items-center md:justify-end md:pr-[12%] md:pt-0">
      <VehicleDiagram vehicle={id} highlight={texts[step].zone} className="h-[45%] w-auto md:h-[80%]" />
    </div>
  );

  return (
    <>
      <header className="bg-cream">
        <HazardBar />
        <Container className="py-8 md:py-12">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">{tx("Phần 3 · Chuyên đề")}</p>
          <h1 className="text-3xl md:text-5xl">{tx("Điểm mù là gì?")}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            {tx(
              "Điểm mù là vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Chọn một loại xe, rồi cuộn xuống để camera bay quanh xe và lần lượt bật từng vùng mù.",
            )}
          </p>
          <nav aria-label={tx("Chọn loại xe")} className="mt-6">
            <ul className="grid grid-cols-3 gap-2 lg:grid-cols-6">
              {BIG_VEHICLE_IDS.map((vid) => {
                const on = vid === id;
                return (
                  <li key={vid}>
                    <Link
                      to={storyPath(vid)}
                      onClick={(e) => choose(e, vid)}
                      aria-current={on ? "page" : undefined}
                      className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-1.5 py-2 text-center transition-colors ${
                        on ? "border-ink bg-primary" : "border-line bg-white hover:border-primary"
                      }`}
                    >
                      <VehicleIcon id={vid} className="h-7 w-auto" />
                      <span className="text-sm font-bold leading-tight">{tx(VEHICLE_CONTENT[vid].short)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <p className="mt-5 inline-flex items-center gap-2 font-bold">
            <ChevronDown className="size-5 motion-safe:animate-bounce" aria-hidden /> {tx("Cuộn hoặc dùng mũi tên để xem {xe}", { xe: content.phrase })}
          </p>
        </Container>
      </header>

      <section ref={story} className="relative scroll-mt-16" aria-label={tx("Câu chuyện điểm mù – {xe}", { xe: content.name })}>
        <div className="sticky top-16 z-20 h-[calc(100svh-4rem)] overflow-hidden xl:z-0">
          <SafeCanvas className="h-full w-full" fallback={fallback} label={tx("Mô hình 3D {xe} và các vùng mù", { xe: content.phrase })}>
            <StoryScene vehicle={id} step={step} reducedMotion={reduced} />
          </SafeCanvas>
          <ol className="absolute right-3 top-1/2 hidden -translate-y-1/2 flex-col gap-2 xl:flex" aria-hidden>
            {Array.from({ length: stepCount }, (_, i) => (
              <li key={i} className={`size-3 rounded-full border-2 border-ink ${i === step ? "bg-primary" : "bg-white/70"}`} />
            ))}
          </ol>
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-sm font-bold shadow xl:hidden" role="status" aria-live="polite">
            {step + 1}/{stepCount}
          </div>
          <div id="blind-spot-step-description" className="absolute inset-x-3 bottom-3 z-10 flex flex-col items-end gap-2 xl:hidden">
            {detailsCollapsed ? (
              <button
                type="button"
                onClick={() => setDetailsCollapsed(false)}
                aria-label={tx("Mở phần mô tả tình huống")}
                aria-controls="blind-spot-step-description"
                aria-expanded={false}
                title={tx("Mở phần mô tả tình huống")}
                className="inline-flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-card)] hover:bg-cream focus-visible:outline-info"
              >
                <ChevronLeft className="size-6" aria-hidden />
              </button>
            ) : (
              <StepCard
                text={texts[step]}
                className="max-h-[62svh] overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
                action={
                  <button
                    type="button"
                    onClick={() => setDetailsCollapsed(true)}
                    aria-label={tx("Thu gọn phần mô tả tình huống")}
                    aria-controls="blind-spot-step-description"
                    aria-expanded
                    title={tx("Thu gọn phần mô tả tình huống")}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-cream text-ink hover:bg-primary focus-visible:outline-info"
                  >
                    <ChevronRight className="size-5" aria-hidden />
                  </button>
                }
              />
            )}
            <nav aria-label={tx("Điều hướng các bước điểm mù")} className="flex w-full items-center justify-between gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                disabled={step === 0}
                aria-label={tx("Xem bước trước")}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-white px-2.5 text-sm font-bold text-ink shadow-[var(--shadow-card)] disabled:opacity-50 sm:gap-2 sm:px-4 sm:text-base"
              >
                <ArrowUp className="size-5" aria-hidden /> {tx("Trước")}
              </button>
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-sm font-bold text-ink shadow-[var(--shadow-card)] sm:px-3" aria-hidden>
                {step + 1}/{stepCount}
              </span>
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                disabled={step === stepCount - 1}
                aria-label={tx("Xem bước tiếp theo")}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-primary px-2.5 text-sm font-bold text-ink shadow-[var(--shadow-card)] disabled:opacity-50 sm:gap-2 sm:px-4 sm:text-base"
              >
                {tx("Tiếp")} <ArrowDown className="size-5" aria-hidden />
              </button>
            </nav>
          </div>
        </div>

        <div key={id} className="relative -mt-[calc(100svh-4rem)] xl:z-30">
          {texts.map((t, i) => (
            <div
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-step={i}
              className={`min-h-[85svh] scroll-mt-16 px-4 xl:flex xl:items-center xl:px-8 ${i === 0 ? "pt-[30svh] xl:pt-0" : ""}`}
            >
              <div className="hidden w-full xl:flex">
                <StepCard text={t} />
              </div>
            </div>
          ))}
          <div className="h-[20svh]" aria-hidden />
        </div>
      </section>

      <section className="bg-cream py-14 md:py-20" aria-labelledby="so-sanh">
        <Container>
          <SectionHeading
            eyebrow={tx("So sánh")}
            title={tx("6 loại xe lớn – 6 kiểu vùng mù")}
            intro={tx(
              "Cả 6 sơ đồ vẽ cùng một tỉ lệ, mũi xe ở cùng một chỗ: xe càng dài, vùng mù hai bên càng dài; cabin càng cao, vùng mù phía trước càng dài.",
            )}
          />
          <h2 id="so-sanh" className="sr-only">
            {tx("So sánh vùng mù 6 loại xe")}
          </h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {BIG_VEHICLE_IDS.map((vid) => {
              const c = VEHICLE_CONTENT[vid];
              const on = vid === id;
              return (
                <li key={vid}>
                  <Link
                    to={storyPath(vid)}
                    onClick={(e) => choose(e, vid)}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-full flex-col rounded-[var(--radius-card)] border-2 bg-white p-3 shadow-[var(--shadow-card)] transition-colors ${
                      on ? "border-ink" : "border-transparent hover:border-primary"
                    }`}
                  >
                    <VehicleDiagram vehicle={vid} labels={false} scaleBar className="mx-auto h-56 w-auto" />
                    <span className="mt-3 font-extrabold leading-tight">{tx(c.name)}</span>
                    <span className="mt-1 flex-1 text-sm text-muted">{tx(c.highlight)}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold">
                      {on ? tx("Đang xem") : tx("Xem câu chuyện 3D")} <ArrowRight className="size-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="thi-nghiem">
        <Container>
          <SectionHeading
            eyebrow={tx("Thí nghiệm")}
            title={tx("Vùng mù của {xe} thay đổi thế nào?", { xe: content.phrase })}
            intro={
              labMode === "de-hieu"
                ? tx("Vùng đỏ trên mặt đường là chỗ tài xế không thể thấy bạn. Kéo để xoay xe, bấm “Xem khi xe rẽ phải” để thấy thân xe quét qua đâu.")
                : tx(
                    "Đổi người đứng quanh xe và bộ gương của xe: vùng đỏ là chỗ tài xế không thể thấy, tính bằng cách dò từng tia nhìn qua kính và qua từng gương.",
                  )
            }
          />
          <div role="group" aria-label={tx("Chế độ xem")} className="mb-5 inline-flex rounded-full border-2 border-ink bg-white p-1">
            {(
              [
                ["de-hieu", tx("Dễ hiểu")],
                ["chi-tiet", tx("Chi tiết")],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                aria-pressed={labMode === m}
                onClick={() => setLabMode(m)}
                className={`min-h-11 rounded-full px-5 text-sm font-extrabold ${labMode === m ? "bg-ink text-white" : "text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <h2 id="thi-nghiem" className="sr-only">
            {tx("Thí nghiệm vùng mù {xe}", { xe: content.phrase })}
          </h2>
          <Suspense
            fallback={
              <div className="grid h-[420px] place-items-center">
                <Spinner label={tx("Đang tải thí nghiệm…")} />
              </div>
            }
          >
            {labMode === "de-hieu" ? <BlindSpotEasy id={id} /> : <BlindSpotLab id={id} />}
          </Suspense>
        </Container>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="vi-sao">
        <Container>
          <SectionHeading
            eyebrow={tx("Thử tính")}
            title={tx("Vì sao cabin càng cao, vùng mù phía trước càng dài?")}
            intro={tx("Chọn một loại xe và kéo thanh chiều cao: bạn đứng gần hơn khoảng cách màu đỏ là tài xế không nhìn thấy bạn qua kính chắn gió.")}
          />
          <h2 id="vi-sao" className="sr-only">
            {tx("Vì sao cabin càng cao, vùng mù phía trước càng dài")}
          </h2>
          <FrontZoneExplainer />
        </Container>
      </section>

      <section className="bg-cream py-14 md:py-20" aria-labelledby="luat">
        <Container>
          <SectionHeading
            eyebrow={tx("Căn cứ pháp lý")}
            title={tx("Luật nói gì?")}
            intro={tx(
              "Luật Trật tự, an toàn giao thông đường bộ 2024 không dùng chữ “điểm mù”. Nhưng nhiều quy định giúp tránh tai nạn vì điểm mù: tài xế phải quan sát trước khi rẽ, khi lùi; gặp xe chở hàng nguy hiểm phải giảm tốc độ; xe đạp điện đi đúng làn… Dưới đây là nguyên văn các quy định liên quan.",
            )}
          />
          <h2 id="luat" className="sr-only">
            {tx("Luật nói gì về điểm mù")}
          </h2>
          {content.facts && content.facts.length > 0 && (
            <ul className="mb-8 grid gap-3">
              {content.facts.map((f) => (
                <li key={f.text} className="flex gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)]">
                  <Lightbulb className="mt-0.5 size-6 shrink-0 text-primary-dark" aria-hidden />
                  <p className="text-[17px] leading-relaxed">
                    {f.text} <span className="text-sm font-bold text-muted">({f.source})</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mb-3 text-xl">{tx("Với {xe}", { xe: content.phrase })}</h3>
          <LawList points={content.laws} />
          <h3 className="mb-3 mt-8 text-xl">{tx("Với mọi xe lớn")}</h3>
          <LawList points={localize(GENERAL_LAWS, tx)} />
          <p className="mt-6 text-sm text-muted">
            {tx(
              "Trích nguyên văn từ Luật số 36/2024/QH15 (hiệu lực từ 01/01/2025). Trang này không nêu mức phạt. Nội dung đang chờ thầy cô đối chiếu văn bản gốc.",
            )}
          </p>
        </Container>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="rules">
        <Container>
          <SectionHeading
            eyebrow={tx("Ghi nhớ")}
            title={tx("{n} nguyên tắc vàng tránh điểm mù", { n: GOLDEN_RULES.length })}
            intro={tx("Đọc tiêu đề, đoán xem vì sao – rồi lật thẻ để kiểm tra.")}
          />
          <h2 id="rules" className="sr-only">
            {tx("{n} nguyên tắc vàng", { n: GOLDEN_RULES.length })}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GOLDEN_RULES.map((r, i) => (
              <FlipCard key={r.title} index={i + 1} front={tx(r.title)} back={tx(r.detail)} tone="safe" />
            ))}
          </div>
          <div className="mt-6">
            <Sources sources={[...TOPIC_SOURCES, RULES_SOURCE].map((s) => ({ ...s, name: tx(s.name), note: s.note && tx(s.note) }))} title={tx("Nguồn")} />
            <p className="text-sm text-muted">
              <Rich
                text={tx(
                  "Đây là sản phẩm giáo dục – có thể còn sai sót. Xem mọi nguồn, phần nào chưa kiểm chứng và cách báo sai ở trang <l>Tính minh bạch</l>.",
                )}
                tags={{
                  l: (c) => (
                    <Link to="/minh-bach" className="font-bold underline underline-offset-4">
                      {c}
                    </Link>
                  ),
                }}
              />
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-6">
        <Container>
          <div className="overflow-hidden rounded-[var(--radius-card)] bg-ink text-white">
            <HazardBar />
            <div className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:p-10">
              <Gamepad2 className="size-14 shrink-0 text-primary" aria-hidden />
              <div className="flex-1">
                <h2 className="text-2xl md:text-3xl">{tx("Đến lượt bạn thử!")}</h2>
                <p className="mt-2 text-white/80">
                  {tx("Góc nhìn tài xế – 3 trạm trên đường từ nhà đến trường: ngồi ghế tài xế, đặt đúng vị trí và đến trường an toàn.")}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <LinkButton to="/choi" size="lg">
                  {tx("Chọn màn chơi")} <ArrowRight className="size-5" aria-hidden />
                </LinkButton>
                <LinkButton to="/kien-thuc/diem-mu-xe-lon" size="lg" variant="secondary">
                  <BookOpen className="size-5" aria-hidden /> {tx("Ôn bài")}
                </LinkButton>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

function LawList({ points }: { points: readonly LawPoint[] }) {
  const tx = useTx("diemMu");
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {points.map((p) => {
        const law = LAW36[p.key];
        return (
          <li key={p.key} className="rounded-[var(--radius-card)] border-2 border-line bg-white p-5">
            <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted">
              <Scale className="size-4" aria-hidden /> {lawRef(law.article, tx)}, {lawRef(law.clause, tx)}
            </p>
            <p className="mt-2 text-lg font-bold leading-snug">{p.gist}</p>
            <blockquote lang="vi" className="mt-3 grid gap-1 border-l-4 border-primary pl-3 text-[15px] italic text-muted">
              {law.lines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </blockquote>
          </li>
        );
      })}
    </ul>
  );
}
