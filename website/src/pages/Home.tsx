import { Link } from "react-router";
import { ArrowRight, Award, Bike, BookOpen, EyeOff, Gamepad2, Trophy, Truck, Zap } from "lucide-react";
import { Mascot, SpeechBubble } from "@/components/Mascot";
import { Container, HazardBar, LinkButton, SectionHeading } from "@/components/ui";
import { BlindSpotExplorer } from "@/components/BlindSpotExplorer";
import { SITE } from "@/lib/site";
import { BannerSlot } from "@/activity/ui/BannerCarousel";
import { Music } from "@/components/fx/Music";
import { useT } from "@/i18n";
import { Rich } from "@/i18n/Rich";

// Câu chữ ở src/i18n/vi.ts (mục "home.") – dịch theo ngôn ngữ đang chọn
const WHY = [
  { icon: Bike, key: "home.why1" },
  { icon: Zap, key: "home.why2" },
  { icon: Truck, key: "home.why3" },
] as const;

const STEPS = [
  { icon: BookOpen, key: "home.step1" },
  { icon: Gamepad2, key: "home.step2" },
  { icon: Award, key: "home.step3" },
] as const;

const JOURNEY = [
  { n: 1, to: "/", key: "home.journey1" },
  { n: 2, to: "/kien-thuc", key: "home.journey2" },
  { n: 3, to: "/chuyen-de/diem-mu", key: "home.journey3" },
  { n: 4, to: "/xep-hang", key: "home.journey4" },
] as const;

export default function Home() {
  const { t } = useT();
  return (
    <>
      {/* nhạc nền trang chủ: chỉ phát khi học sinh đã bật tiếng và quản trị đã chọn bài */}
      <Music slot="home" />
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream">
        <HazardBar />
        <Container className="grid items-center gap-8 py-10 md:grid-cols-[1.15fr_1fr] md:py-16">
          <div>
            <p className="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-sm font-bold uppercase tracking-wide">{t("home.badge")}</p>
            <h1 className="text-[clamp(2.1rem,6vw,3.6rem)] leading-[1.18]">
              {t("home.h1a")}{" "}
              <span className="relative whitespace-nowrap">
                {t("home.h1mark")}
                <svg viewBox="0 0 200 12" className="absolute -bottom-1.5 left-0 h-2.5 w-full" aria-hidden preserveAspectRatio="none">
                  <path d="M2 9 Q100 -2 198 7" stroke="#FFC20E" strokeWidth="6" fill="none" strokeLinecap="round" />
                </svg>
              </span>{" "}
              {t("home.h1b")}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              <Rich text={t("home.lead", { name: SITE.name })} tags={{ b: (c) => <strong className="text-ink">{c}</strong> }} />
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton to="/choi-nhanh" size="lg">
                <Zap className="size-5" aria-hidden /> {t("home.ctaQuick")}
              </LinkButton>
              <LinkButton to="/kien-thuc" size="lg" variant="secondary">
                {t("home.ctaKnowledge")} <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
              <LinkButton to="/chuyen-de/diem-mu" size="lg" variant="secondary">
                <EyeOff className="size-5" aria-hidden /> {t("home.ctaBlind")}
              </LinkButton>
            </div>
          </div>
          <div className="relative mx-auto flex w-full max-w-sm flex-col items-center">
            <SpeechBubble className="mb-2 self-start md:-ml-6">
              <p className="font-bold">{t("home.hello", { mascot: SITE.mascot })}</p>
              <p className="text-[15px] text-muted">{t("home.helloText")}</p>
            </SpeechBubble>
            <Mascot mood="happy" wave className="h-64 w-auto motion-safe:animate-float md:h-80" />
          </div>
        </Container>
        <RoadStrip />
      </section>

      {/* Banner thông báo (quản trị đặt ở Hoạt động → Banner, vị trí "Trang chủ"); chưa có thì không hiện gì */}
      <BannerSlot
        placement="home"
        wrap={(node) => (
          <section className="pt-10 md:pt-14" aria-label={t("home.bannerAria")}>
            <Container>{node}</Container>
          </section>
        )}
      />

      {/* Vì sao */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionHeading eyebrow={t("home.why.eyebrow")} title={t("home.why.title")} intro={t("home.why.intro")} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <article key={w.key} className="card hazard-top overflow-hidden p-6">
                <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary md:mx-0">
                  <w.icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl">{t(`${w.key}.title`)}</h3>
                <p className="mt-2 text-muted">{t(`${w.key}.text`)}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* Bạn có biết – điểm mù của 6 loại xe lớn */}
      <section className="bg-ink py-14 text-white md:py-20">
        <Container>
          <div className="mb-8 max-w-3xl">
            <p className="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-sm font-bold uppercase tracking-wide text-ink">{t("home.dyk.badge")}</p>
            <h2 className="text-3xl md:text-4xl">{t("home.dyk.title")}</h2>
            <p className="mt-4 text-lg text-white/85">
              <Rich text={t("home.dyk.text")} tags={{ b: (c) => <strong className="text-primary">{c}</strong> }} />
            </p>
          </div>
          <BlindSpotExplorer
            theme="dark"
            initialVehicle="xe-tai"
            vehicleIds={["xe-tai", "container", "xe-tron-be-tong", "xe-bon-xang-dau", "xe-buyt", "xe-giuong-nam"]}
          />
        </Container>
      </section>

      {/* Website giúp gì */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionHeading eyebrow={t("home.help.eyebrow")} title={t("home.help.title")} center />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.key} className="card-soft relative p-6 pt-8">
                <span className="absolute -top-4 left-6 inline-flex size-9 items-center justify-center rounded-full bg-ink font-extrabold text-white">
                  {i + 1}
                </span>
                <s.icon className="mx-auto mb-3 block size-8 md:mx-0" aria-hidden />
                <h3 className="text-xl">{t(`${s.key}.title`)}</h3>
                <p className="mt-2 text-muted">{t(`${s.key}.text`)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Hành trình */}
      <section className="bg-cream py-14 md:py-20">
        <Container>
          <SectionHeading eyebrow={t("home.journey.eyebrow")} title={t("home.journey.title")} intro={t("home.journey.intro")} />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map((j) => (
              <li key={j.n}>
                <Link
                  to={j.to}
                  className="group flex h-full flex-col rounded-[var(--radius-card)] border-2 border-transparent bg-white p-5 shadow-[var(--shadow-card)] transition-colors hover:border-primary"
                >
                  <span className="text-sm font-bold text-muted">{t("home.journey.part", { n: j.n })}</span>
                  <span className="mt-1 text-lg font-extrabold">{t(`${j.key}.title`)}</span>
                  <span className="mt-2 flex-1 text-muted">{t(`${j.key}.text`)}</span>
                  <ArrowRight className="mt-3 size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-14 md:py-20">
        <Container>
          <div className="card hazard-top flex flex-col items-center gap-5 overflow-hidden p-8 text-center lg:flex-row lg:text-left">
            <Mascot mood="smile" className="h-36 w-auto shrink-0" />
            <div className="flex-1">
              <h2 className="text-2xl lg:text-3xl">{t("home.cta.title")}</h2>
              <p className="mt-2 text-lg text-muted">{t("home.cta.text")}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton to="/kien-thuc" size="lg">
                {t("home.cta.go")} <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
              <LinkButton to="/xep-hang" size="lg" variant="secondary">
                <Trophy className="size-5" aria-hidden /> {t("home.cta.board")}
              </LinkButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

/** Dải đường trang trí ở chân hero. */
function RoadStrip() {
  return (
    <div aria-hidden className="relative hidden h-14 bg-[#4A5160] md:block">
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fff_0_36px,transparent_36px_64px)] opacity-90" />
    </div>
  );
}
