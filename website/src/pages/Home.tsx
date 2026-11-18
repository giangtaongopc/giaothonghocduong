import { Link } from "react-router";
import { ArrowRight, Award, Bike, BookOpen, EyeOff, Gamepad2, Trophy, Truck, Zap } from "lucide-react";
import { Mascot, SpeechBubble } from "@/components/Mascot";
import { Container, HazardBar, LinkButton, SectionHeading } from "@/components/ui";
import { BlindSpotExplorer } from "@/components/BlindSpotExplorer";
import { SITE } from "@/lib/site";
import { BannerSlot } from "@/activity/ui/BannerCarousel";
import { Music } from "@/components/fx/Music";

const WHY = [
  {
    icon: Bike,
    title: "Xe đạp điện",
    text: "Nhiều bạn tự đi xe đạp điện đến trường – đi chung đường với xe tải, xe buýt, xe container.",
  },
  {
    icon: Zap,
    title: "Xe máy điện, xe gắn máy",
    text: "Xe nhanh và nặng hơn nên cần đủ tuổi theo quy định, đủ kỹ năng và đi đúng luật.",
  },
  {
    icon: Truck,
    title: "Xe lớn có điểm mù",
    text: "Có những vùng quanh xe lớn mà tài xế không thể nhìn thấy, kể cả khi đã nhìn gương.",
  },
];

const STEPS = [
  { icon: BookOpen, title: "Học kiến thức", text: "Bài học ngắn, thẻ lật và câu hỏi nhanh để tự kiểm tra." },
  { icon: Gamepad2, title: "Chơi tình huống", text: "Ngồi ghế tài xế, đứng giữa ngã tư – tự trải nghiệm điểm mù." },
  { icon: Award, title: "Nhận chứng nhận", text: "Hoàn thành các màn chơi để nhận chứng nhận hàng tuần." },
];

const JOURNEY = [
  { n: 1, to: "/", title: "Giới thiệu", text: "Vì sao an toàn giao thông quan trọng với bạn." },
  { n: 2, to: "/kien-thuc", title: "Khám phá kiến thức", text: "Biển báo, mũ bảo hiểm, đi đúng làn, qua giao lộ." },
  { n: 3, to: "/chuyen-de/diem-mu", title: "Điểm mù & trò chơi", text: "6 loại xe lớn trong 3D và 3 màn chơi tình huống." },
  { n: 4, to: "/xep-hang", title: "Thành tích", text: "Bảng xếp hạng tuần và chứng nhận của bạn." },
];

export default function Home() {
  return (
    <>
      {/* nhạc nền trang chủ: chỉ phát khi học sinh đã bật tiếng và quản trị đã chọn bài */}
      <Music slot="home" />
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream">
        <HazardBar />
        <Container className="grid items-center gap-8 py-10 md:grid-cols-[1.15fr_1fr] md:py-16">
          <div>
            <p className="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-sm font-bold uppercase tracking-wide">An toàn giao thông cho học sinh</p>
            <h1 className="text-[clamp(2.1rem,6vw,3.6rem)] leading-[1.18]">
              Nhìn thấy – và{" "}
              <span className="relative whitespace-nowrap">
                được nhìn thấy
                <svg viewBox="0 0 200 12" className="absolute -bottom-1.5 left-0 h-2.5 w-full" aria-hidden preserveAspectRatio="none">
                  <path d="M2 9 Q100 -2 198 7" stroke="#FFC20E" strokeWidth="6" fill="none" strokeLinecap="round" />
                </svg>
              </span>{" "}
              trên đường đến trường
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              {SITE.name} giúp bạn hiểu luật giao thông qua bài học ngắn, rồi tự trải nghiệm <strong className="text-ink">điểm mù của xe lớn</strong> qua các
              trò chơi 3D.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton to="/choi-nhanh" size="lg">
                <Zap className="size-5" aria-hidden /> Chơi nhanh
              </LinkButton>
              <LinkButton to="/kien-thuc" size="lg" variant="secondary">
                Khám phá kiến thức <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
              <LinkButton to="/chuyen-de/diem-mu" size="lg" variant="secondary">
                <EyeOff className="size-5" aria-hidden /> Điểm mù là gì?
              </LinkButton>
            </div>
          </div>
          <div className="relative mx-auto flex w-full max-w-sm flex-col items-center">
            <SpeechBubble className="mb-2 self-start md:-ml-6">
              <p className="font-bold">Chào bạn! Mình là {SITE.mascot} 👋</p>
              <p className="text-[15px] text-muted">Cùng mình tìm hiểu vì sao tài xế xe lớn có thể không nhìn thấy bạn nhé!</p>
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
          <section className="pt-10 md:pt-14" aria-label="Thông báo">
            <Container>{node}</Container>
          </section>
        )}
      />

      {/* Vì sao */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="Vì sao quan trọng?"
            title="Đường đến trường của bạn có gì?"
            intro="Mỗi ngày bạn đi cùng đường với rất nhiều loại xe. Hiểu luật và biết quan sát là cách tốt nhất để tự bảo vệ mình."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <article key={w.title} className="card hazard-top overflow-hidden p-6">
                <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary md:mx-0">
                  <w.icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl">{w.title}</h3>
                <p className="mt-2 text-muted">{w.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* Bạn có biết – điểm mù của 6 loại xe lớn */}
      <section className="bg-ink py-14 text-white md:py-20">
        <Container>
          <div className="mb-8 max-w-3xl">
            <p className="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-sm font-bold uppercase tracking-wide text-ink">Bạn có biết?</p>
            <h2 className="text-3xl md:text-4xl">Xe lớn nào cũng có điểm mù – mỗi loại một kiểu</h2>
            <p className="mt-4 text-lg text-white/85">
              Phía trước mũi xe, hai bên hông và phía sau. Ở nước ta, tài xế ngồi bên trái nên{" "}
              <strong className="text-primary">vùng mù bên phải rộng hơn bên trái</strong>. Chọn một loại xe để xem:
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
          <SectionHeading eyebrow="Website giúp gì cho bạn?" title="Học – Chơi – Nhận chứng nhận" center />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card-soft relative p-6 pt-8">
                <span className="absolute -top-4 left-6 inline-flex size-9 items-center justify-center rounded-full bg-ink font-extrabold text-white">
                  {i + 1}
                </span>
                <s.icon className="mx-auto mb-3 block size-8 md:mx-0" aria-hidden />
                <h3 className="text-xl">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Hành trình */}
      <section className="bg-cream py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="Hành trình của bạn"
            title="Đi từ tổng quan đến chuyên sâu"
            intro="Bạn không cần vội vào game ngay – học trước, chơi sau sẽ hiểu sâu hơn nhiều."
          />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY.map((j) => (
              <li key={j.n}>
                <Link
                  to={j.to}
                  className="group flex h-full flex-col rounded-[var(--radius-card)] border-2 border-transparent bg-white p-5 shadow-[var(--shadow-card)] transition-colors hover:border-primary"
                >
                  <span className="text-sm font-bold text-muted">Phần {j.n}</span>
                  <span className="mt-1 text-lg font-extrabold">{j.title}</span>
                  <span className="mt-2 flex-1 text-muted">{j.text}</span>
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
              <h2 className="text-2xl lg:text-3xl">Sẵn sàng lên đường chưa?</h2>
              <p className="mt-2 text-lg text-muted">Bắt đầu với bài học đầu tiên – chỉ mất khoảng 3 phút.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton to="/kien-thuc" size="lg">
                Khám phá ngay <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
              <LinkButton to="/xep-hang" size="lg" variant="secondary">
                <Trophy className="size-5" aria-hidden /> Bảng xếp hạng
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
