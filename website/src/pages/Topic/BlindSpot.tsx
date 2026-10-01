import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, ChevronDown, Gamepad2 } from "lucide-react";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { BlindZoneDiagram } from "@/game/components/BlindZoneDiagram";
import { ZONE_INFO, type ZoneId } from "@/game/logic/blindZone";
import { GOLDEN_RULES, RULES_SOURCE } from "@/content/goldenRules";
import { FlipCard } from "@/components/FlipCard";
import { Sources } from "@/components/Sources";
import { Container, HazardBar, LinkButton, SectionHeading } from "@/components/ui";
import { prefersReducedMotion } from "@/lib/webgl";
import { StoryScene, STORY_STEPS } from "./StoryScene";

interface StepText {
  eyebrow: string;
  title: string;
  body: string;
  /** Vùng tô đỏ trên sơ đồ 2D (chế độ dự phòng). */
  zone: ZoneId | "all" | null;
}

const TEXTS: StepText[] = [
  {
    eyebrow: "Bắt đầu",
    title: "Đây là một xe container",
    body: "Dài khoảng 16 mét, cabin cao gần gấp đôi bạn. Tài xế ngồi bên trái, nhìn đường qua kính chắn gió và các gương chiếu hậu. Nhưng vẫn có những chỗ tài xế không thể nhìn thấy…",
    zone: null,
  },
  {
    eyebrow: "Vùng mù 1/4",
    title: ZONE_INFO.FRONT.name,
    body: `${ZONE_INFO.FRONT.explain} Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.`,
    zone: "FRONT",
  },
  {
    eyebrow: "Vùng mù 2/4",
    title: `${ZONE_INFO.RIGHT.name} – lớn nhất`,
    body: `${ZONE_INFO.RIGHT.explain} Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.`,
    zone: "RIGHT",
  },
  {
    eyebrow: "Vùng mù 3/4",
    title: ZONE_INFO.LEFT.name,
    body: `${ZONE_INFO.LEFT.explain} Không đi song song sát thân xe.`,
    zone: "LEFT",
  },
  {
    eyebrow: "Vùng mù 4/4",
    title: ZONE_INFO.REAR.name,
    body: `${ZONE_INFO.REAR.explain} Giữ khoảng cách, đừng bám đuôi – nhất là khi xe có thể lùi.`,
    zone: "REAR",
  },
  {
    eyebrow: "Khi xe rẽ",
    title: "Thùng xe cắt vào phía trong cua",
    body: "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của đuôi thùng. Đuôi thùng đi lệch vào phía trong khá nhiều – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Hãy chờ phía sau như bạn trong hình.",
    zone: "RIGHT",
  },
  {
    eyebrow: "Tổng kết",
    title: "Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn",
    body: "4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.",
    zone: "all",
  },
];

export default function BlindSpot() {
  const [step, setStep] = useState(0);
  const [reduced] = useState(prefersReducedMotion);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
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
  }, []);

  const fallback = (
    <div className="flex h-full items-start justify-center bg-[#E3F0F8] pt-6 md:items-center md:justify-end md:pr-[12%] md:pt-0">
      <BlindZoneDiagram highlight={TEXTS[step].zone} className="h-[45%] w-auto md:h-[80%]" />
    </div>
  );

  return (
    <>
      <header className="bg-cream">
        <HazardBar />
        <Container className="py-8 md:py-12">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Phần 3 · Chuyên đề</p>
          <h1 className="text-3xl md:text-5xl">Điểm mù là gì?</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Điểm mù là vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Cuộn xuống để camera bay quanh xe container và lần lượt bật từng vùng mù.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 font-bold">
            <ChevronDown className="size-5 motion-safe:animate-bounce" aria-hidden /> Cuộn để bắt đầu
          </p>
        </Container>
      </header>

      <section className="relative" aria-label="Câu chuyện điểm mù">
        <div className="sticky top-16 h-[calc(100svh-8rem)] overflow-hidden md:h-[calc(100svh-4rem)]">
          <SafeCanvas className="h-full w-full" fallback={fallback} label="Mô hình 3D xe container và các vùng mù">
            <StoryScene step={step} reducedMotion={reduced} />
          </SafeCanvas>
          <ol className="absolute right-3 top-1/2 hidden -translate-y-1/2 flex-col gap-2 md:flex" aria-hidden>
            {STORY_STEPS.map((_, i) => (
              <li key={i} className={`size-3 rounded-full border-2 border-ink ${i === step ? "bg-primary" : "bg-white/70"}`} />
            ))}
          </ol>
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-sm font-bold shadow md:hidden" aria-hidden>
            {step + 1}/{STORY_STEPS.length}
          </div>
        </div>

        <div className="relative -mt-[calc(100svh-8rem)] md:-mt-[calc(100svh-4rem)]">
          {TEXTS.map((t, i) => (
            <div
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-step={i}
              className={`flex min-h-[85svh] items-end px-4 pb-6 md:items-center md:px-8 md:pb-0 ${i === 0 ? "pt-[30svh]" : ""}`}
            >
              <article
                className={`w-full max-w-md rounded-[var(--radius-card)] border-2 bg-white/95 p-5 shadow-[var(--shadow-pop)] backdrop-blur md:p-6 ${
                  t.zone && t.zone !== "all" && i !== 5 ? "border-danger/50" : "border-line"
                }`}
              >
                <p className="text-sm font-bold uppercase tracking-wide text-muted">{t.eyebrow}</p>
                <h2 className="mt-1 text-2xl">{t.title}</h2>
                <p className="mt-2 text-[17px] leading-relaxed">{t.body}</p>
                {i === 5 && (
                  <ul className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
                    <li className="inline-flex items-center gap-2"><span className="h-1.5 w-6 rounded bg-primary" aria-hidden /> Mũi xe</li>
                    <li className="inline-flex items-center gap-2"><span className="h-1.5 w-6 rounded bg-danger" aria-hidden /> Đuôi thùng</li>
                  </ul>
                )}
              </article>
            </div>
          ))}
          <div className="h-[20svh]" aria-hidden />
        </div>
      </section>

      <section className="py-14 md:py-20" aria-labelledby="rules">
        <Container>
          <SectionHeading
            eyebrow="Ghi nhớ"
            title="10 nguyên tắc vàng tránh điểm mù"
            intro="Đọc tiêu đề, đoán xem vì sao – rồi lật thẻ để kiểm tra."
          />
          <h2 id="rules" className="sr-only">
            10 nguyên tắc vàng
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {GOLDEN_RULES.map((r, i) => (
              <FlipCard key={r.title} index={i + 1} front={r.title} back={r.detail} tone="safe" />
            ))}
          </div>
          <div className="mt-6">
            <Sources sources={[RULES_SOURCE]} title="Nguồn" />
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
                <h2 className="text-2xl md:text-3xl">Đến lượt bạn thử!</h2>
                <p className="mt-2 text-white/80">3 màn chơi trên con đường từ nhà đến trường: ngồi ghế tài xế, đặt đúng vị trí và đến trường an toàn.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <LinkButton to="/choi" size="lg">
                  Chọn màn chơi <ArrowRight className="size-5" aria-hidden />
                </LinkButton>
                <LinkButton to="/kien-thuc/diem-mu-xe-lon" size="lg" variant="secondary">
                  <BookOpen className="size-5" aria-hidden /> Ôn bài
                </LinkButton>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
