import { lazy, Suspense, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Award,
  BatteryCharging,
  Bike,
  BookOpen,
  CarFront,
  FileText,
  HardHat,
  LockKeyhole,
  Play,
  Scale,
  ScanEye,
  School,
  Swords,
  Trophy,
  Truck,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Mascot, SpeechBubble } from "@/components/Mascot";
import { Container, HazardBar, LinkButton, SectionHeading } from "@/components/ui";
import { BlindSpotExplorer } from "@/components/BlindSpotExplorer";
import { SITE } from "@/lib/site";
import { BannerSlot } from "@/activity/ui/BannerCarousel";
import { Music } from "@/components/fx/Music";
import { useT } from "@/i18n";
import { Rich } from "@/i18n/Rich";
import type { VariantId } from "@/diemMu/scene/types";

// Trình phát 3D chỉ tải khi người xem bấm "Xem mô phỏng 3D" – trang chủ không kéo Three.js
const ScenePlayer = lazy(() => import("@/pages/DiemMu/Sim/ScenePlayer").then((m) => ({ default: m.ScenePlayer })));
/** Số tình huống ĐÃ có mô phỏng: đếm tệp cảnh lúc build (glob lười, không tải nội dung) → thêm nhóm mới thì số tự đổi. */
const SO_MO_PHONG = Object.keys(import.meta.glob("../data/diem-mu/scenes/BM*.json")).length;
const anh = (ten: string) => `/images/trang-chu/${ten}.webp`;

// Câu chữ ở src/i18n/vi.ts (mục "home.") – dịch theo ngôn ngữ đang chọn
const WHY = [
  { icon: Bike, key: "home.why1" },
  { icon: Zap, key: "home.why2" },
  { icon: Truck, key: "home.why3" },
] as const;

/** Tình huống phát thử ngay trên trang chủ + 3 tình huống nên xem (đều đã có mô phỏng). */
const TINH_HUONG_MO_DAU = "BM043";
const NEN_XEM = [
  { id: "BM012", key: "home.esc.c1" },
  { id: "BM018", key: "home.esc.c2" },
  { id: "BM011", key: "home.esc.c3" },
] as const;

const TRAI_NGHIEM = [
  { to: "/mo-phong-tinh-huong-giao-thong", img: "mo-phong", title: "nav.builder", text: "home.try.builder" },
  { to: "/choi", img: "goc-nhin-tai-xe", title: "nav.driverView", text: "home.try.driver" },
  { to: "/goc-nhin-da-tinh-huong", img: "da-tinh-huong", title: "nav.multiView", text: "home.try.multi" },
  { to: "/sa-hinh-a1", img: "sa-hinh", title: "nav.sahinh", text: "home.try.sahinh" },
] as const;

const KIEN_THUC = [
  { to: "/kien-thuc", icon: BookOpen, img: "bai-hoc.webp", title: "nav.basics", text: "home.know.basics" },
  { to: "/chuyen-de/nhan-biet-xe", icon: CarFront, img: "nhan-biet-xe.webp", title: "nav.vehicles", text: "home.know.vehicles" },
  { to: "/chuyen-de/cau-tao-xe", icon: Bike, img: "cau-tao-xe.webp", title: "nav.anatomy", text: "home.know.anatomy" },
  { to: "/chuyen-de/kiem-tra-xe", icon: Wrench, img: "kiem-tra-xe.webp", title: "nav.check", text: "home.know.check" },
  { to: "/chuyen-de/sac-pin-an-toan", icon: BatteryCharging, img: "sac-pin.webp", title: "nav.charging", text: "home.know.charging" },
  { to: "/chuyen-de/mu-bao-hiem", icon: HardHat, img: "mu-bao-hiem.webp", title: "nav.helmet", text: "home.know.helmet" },
] as const;

const CHOI = [
  { to: "/choi-nhanh", icon: Zap, img: "choi-nhanh.svg", title: "nav.quick", text: "home.play.quick" },
  { to: "/duong-den-truong", icon: School, img: "con-duong.webp", title: "nav.road", text: "home.play.road" },
  { to: "/thi", icon: Swords, img: "thi-dau.svg", title: "nav.contest", text: "home.play.contest" },
  { to: "/huy-hieu", icon: Award, img: "huy-hieu.svg", title: "nav.badges", text: "home.play.badges" },
] as const;

const TIN_CAY = [
  { to: "/hoi-dap", icon: Scale, img: "dua-tren-luat.svg", title: "home.trust.law", text: "home.trust.lawText" },
  { to: "/minh-bach", icon: FileText, img: "nguon-cong-khai.svg", title: "home.trust.source", text: "home.trust.sourceText" },
  { to: "/quyen-rieng-tu", icon: LockKeyhole, img: "bao-ve-du-lieu.svg", title: "home.trust.data", text: "home.trust.dataText" },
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
              <LinkButton to="/thoat-diem-mu" size="lg">
                <ScanEye className="size-5" aria-hidden /> {t("home.ctaEscape")}
              </LinkButton>
              <LinkButton to="/choi-nhanh" size="lg" variant="secondary">
                <Zap className="size-5" aria-hidden /> {t("home.ctaQuick")}
              </LinkButton>
              <LinkButton to="/kien-thuc" size="lg" variant="secondary">
                {t("home.ctaKnowledge")} <ArrowRight className="size-5" aria-hidden />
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

      {/* Vì sao – dải ngắn */}
      <section className="py-10 md:py-12">
        <Container>
          <h2 className="mb-6 text-2xl md:text-3xl">{t("home.why.title")}</h2>
          <ul className="grid gap-5 lg:grid-cols-3">
            {WHY.map((w) => (
              <li key={w.key} className="flex gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary">
                  <w.icon className="size-6" aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg">{t(`${w.key}.title`)}</h3>
                  <p className="mt-1 text-muted">{t(`${w.key}.text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <ThoatDiemMu />

      {/* Tự trải nghiệm */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionHeading eyebrow={t("home.try.eyebrow")} title={t("home.try.title")} />
          <ul className="grid gap-5 md:grid-cols-2">
            {TRAI_NGHIEM.map((x) => (
              <li key={x.to}>
                <TheAnh to={x.to} img={x.img} title={t(x.title)} text={t(x.text)} />
              </li>
            ))}
          </ul>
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
            vehicleIds={["xe-tai", "xe-buyt", "xe-giuong-nam", "xe-bon-xang-dau", "container", "xe-tron-be-tong"]}
          />
        </Container>
      </section>

      {/* Kiến thức */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionHeading eyebrow={t("home.know.eyebrow")} title={t("home.know.title")} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {KIEN_THUC.map((x) => (
              <li key={x.to}>
                <TheNho {...x} title={t(x.title)} text={t(x.text)} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Chơi và thi đấu */}
      <section className="bg-cream py-14 md:py-20">
        <Container>
          <SectionHeading eyebrow={t("home.play.eyebrow")} title={t("home.play.title")} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CHOI.map((x) => (
              <li key={x.to}>
                <TheNho {...x} title={t(x.title)} text={t(x.text)} doc />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Vì sao tin được */}
      <section className="pt-14 md:pt-20">
        <Container>
          <SectionHeading eyebrow={t("home.trust.eyebrow")} title={t("home.trust.title")} />
          <ul className="grid gap-4 lg:grid-cols-3">
            {TIN_CAY.map((x) => (
              <li key={x.to}>
                <TheNho {...x} title={t(x.title)} text={t(x.text)} />
              </li>
            ))}
          </ul>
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

/** Khối chính: phát thử một tình huống Thoát Điểm Mù ngay trên trang chủ + 3 tình huống nên xem. */
function ThoatDiemMu() {
  const { t } = useT();
  const [mo, setMo] = useState(false);
  const [variant, setVariant] = useState<VariantId>("wrong");
  const khung = "h-[min(62vh,540px)]";
  return (
    <section className="bg-cream py-14 md:py-20" aria-labelledby="thoat-diem-mu">
      <Container>
        <div className="mb-8 max-w-3xl">
          <p className="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-sm font-bold uppercase tracking-wide">{t("home.esc.badge")}</p>
          <h2 id="thoat-diem-mu" className="text-3xl md:text-4xl">
            {t("home.esc.title")}
          </h2>
          <p className="mt-4 text-lg text-muted">
            <Rich text={t("home.esc.text")} tags={{ b: (c) => <strong className="text-ink">{c}</strong> }} />
          </p>
          <p className="mt-3 text-lg font-extrabold">{t("home.esc.count", { n: SO_MO_PHONG })}</p>
        </div>
        {mo ? (
          <Suspense fallback={<div className={`${khung} animate-pulse rounded-[var(--radius-card)] bg-line`} role="status" aria-label={t("common.loading")} />}>
            <ScenePlayer id={TINH_HUONG_MO_DAU} variant={variant} onVariant={setVariant} khung={khung} trangChu />
          </Suspense>
        ) : (
          <button
            type="button"
            onClick={() => setMo(true)}
            className={`group relative block w-full overflow-hidden rounded-[var(--radius-card)] border-2 border-ink text-left ${khung}`}
          >
            <img src={anh("bm043")} alt="" width={1200} height={675} loading="lazy" decoding="async" className="size-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/20 transition-colors group-hover:bg-ink/30">
              <span className="inline-flex min-h-14 items-center gap-2 rounded-full bg-primary px-6 text-lg font-extrabold shadow-lg">
                <Play className="size-6" aria-hidden /> {t("home.esc.play")}
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 bg-ink/85 px-4 py-3 font-bold text-white md:text-lg">{t("home.esc.demo")}</span>
          </button>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <LinkButton to="/thoat-diem-mu">
            <ScanEye className="size-5" aria-hidden /> {t("home.esc.all")}
          </LinkButton>
          <LinkButton to={`/thoat-diem-mu/${TINH_HUONG_MO_DAU}`} variant="secondary">
            {t("home.esc.open")} <ArrowRight className="size-5" aria-hidden />
          </LinkButton>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {NEN_XEM.map((x) => (
            <li key={x.id}>
              <TheAnh to={`/thoat-diem-mu/${x.id}`} img={x.id.toLowerCase()} title={t(x.key)} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

const THE =
  "group h-full rounded-[var(--radius-card)] border-2 border-line bg-white shadow-[var(--shadow-card)] transition-colors hover:border-primary focus-visible:border-primary";

/** Thẻ lớn có ảnh chụp thật từ chính phần đó trên web. */
function TheAnh({ to, img, title, text }: { to: string; img: string; title: string; text?: string }) {
  return (
    <Link to={to} className={`${THE} flex flex-col overflow-hidden`}>
      <img src={anh(img)} alt="" width={800} height={450} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
      <span className="flex flex-1 items-start justify-between gap-3 p-4">
        <span>
          <span className={`block font-extrabold leading-snug ${text ? "text-xl" : "text-lg"}`}>{title}</span>
          {text && <span className="mt-1.5 block text-muted">{text}</span>}
        </span>
        <ArrowRight className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  );
}

/**
 * Thẻ nhỏ: hình + biểu tượng + tên + một câu. Hình chụp từ chính phần đó, mục toàn chữ thì dùng hình vẽ (.svg). Điện thoại:
 * hình nằm bên trái, ẩn biểu tượng cho gọn; từ máy tính bảng: hình nằm trên. `doc`: biểu tượng nằm trên tên.
 */
function TheNho({ to, icon: Icon, img, title, text, doc = false }: { to: string; icon: LucideIcon; img: string; title: string; text: string; doc?: boolean }) {
  return (
    <Link to={to} className={`${THE} flex overflow-hidden sm:flex-col`}>
      <img
        src={`/images/trang-chu/${img}`}
        alt=""
        width={640}
        height={360}
        loading="lazy"
        decoding="async"
        className="w-32 shrink-0 self-stretch object-cover sm:aspect-video sm:w-full"
      />
      <span className={`flex flex-1 gap-3 p-4 ${doc ? "lg:flex-col lg:p-5" : ""}`}>
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-2xl bg-primary sm:flex">
          <Icon className="size-6" aria-hidden />
        </span>
        <span>
          <span className="block text-lg font-extrabold leading-snug">{title}</span>
          <span className="mt-1 block text-muted">{text}</span>
        </span>
      </span>
    </Link>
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
