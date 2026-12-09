import type { ReactNode } from "react";
import { Link } from "react-router";
import { Bike, Lock, Play, School, House } from "lucide-react";
import { LEVELS } from "@/game/levels";
import { Container, LinkButton, Notice, PageHeader, Stars, Badge } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { DriveModeCards } from "@/pages/Drive/DriveModes";
import { useLevelText } from "@/game/levels/levelText";

export default function PlayMap() {
  const lt = useLevelText();
  const tx = lt.tx;
  const best = useProgress((s) => s.best);
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        eyebrow={tx("Kiến thức · Điểm mù xe lớn")}
        title={tx("Góc nhìn tài xế")}
        intro={tx(
          "Ngồi vào ghế tài xế xe lớn để tự thấy vùng tài xế không nhìn thấy, rồi tìm chỗ đứng, cách đi an toàn trên đường đến trường. Mỗi trạm là một bài học có tính điểm – hoàn thành các trạm với từ 80% điểm trở lên trong tuần để nhận chứng nhận.",
        )}
      />
      <Container className="max-w-3xl py-10">
        {!isDemoMode && !user && (
          <Notice tone="warn" className="mb-8">
            {tx("Bạn có thể chơi thử ngay. Muốn lưu điểm và nhận chứng nhận?")}{" "}
            <Link to="/dang-nhap?from=/choi" className="font-bold underline underline-offset-4">
              {tx("Đăng nhập")}
            </Link>
          </Notice>
        )}

        <ol className="relative">
          {/* Con đường */}
          <div aria-hidden className="absolute bottom-0 left-[26px] top-0 w-12 -translate-x-1/2 rounded-full bg-[#4A5160]">
            <div className="absolute inset-y-4 left-1/2 w-1 -translate-x-1/2 bg-[repeating-linear-gradient(180deg,#fff_0_18px,transparent_18px_34px)]" />
          </div>

          <MapNode icon={<House className="size-6" aria-hidden />} title={tx("Nhà em")} text={tx("Đội mũ bảo hiểm, cài quai – lên đường thôi!")} />

          {LEVELS.map(lt.level).map((l) => {
            const b = best[l.id];
            const open = l.status === "open";
            return (
              <li key={l.id} className="relative mb-6 flex gap-4 pl-0">
                <span
                  className={`relative z-10 inline-flex size-[52px] shrink-0 items-center justify-center rounded-full border-4 border-white text-xl font-extrabold shadow-md ${
                    open ? "bg-primary" : "bg-line text-muted"
                  }`}
                >
                  {l.order}
                </span>
                <div className={`card flex-1 p-5 ${open ? "" : "opacity-80"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-muted">{tx("Trạm {n}", { n: l.order })}</p>
                      <h2 className="text-xl">{l.title}</h2>
                    </div>
                    {open ? b ? <Stars count={b.stars} /> : <Badge tone="info">{tx("Mới")}</Badge> : <Badge>{tx("Sắp mở")}</Badge>}
                  </div>
                  <p className="mt-1 text-muted">{l.tagline}</p>
                  <p className="mt-3 text-[15px]">
                    <strong>{tx("Bài học:")}</strong> {l.lesson}
                  </p>
                  <div className="mt-4">
                    {open ? (
                      <Link
                        to={`/choi/${l.id}`}
                        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold shadow-[0_3px_0_#B88A00] hover:bg-primary-dark"
                      >
                        <Play className="size-5" aria-hidden /> {b ? tx("Chơi lại (cao nhất {n})", { n: b.score }) : tx("Chơi")}
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cream px-6 font-bold text-muted">
                        <Lock className="size-5" aria-hidden /> {tx("Đang xây dựng")}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}

          <MapNode
            icon={<School className="size-6" aria-hidden />}
            title={tx("Trường học")}
            text={tx("Đến nơi an toàn. Hẹn gặp lại trên bảng xếp hạng!")}
            last
          />
        </ol>

        {/* Khu thử nghiệm: chế độ lái xe góc nhìn thứ nhất (có chấm điểm trong lượt, chưa lưu điểm, chưa tính vào chứng nhận) */}
        <section className="mt-14 rounded-[var(--radius-card)] border-2 border-dashed border-ink/20 bg-cream p-5 md:p-6" aria-labelledby="khu-thu-nghiem">
          <Badge tone="info">{tx("Bản thử nghiệm")}</Badge>
          <h2 id="khu-thu-nghiem" className="mt-2 text-2xl">
            {tx("Khu thử nghiệm: Lái xe góc nhìn thứ nhất")}
          </h2>
          <p className="mt-1 text-muted">
            {tx(
              "Tự lái trong dòng xe đông ở ngã tư có đèn, gặp các tình huống điểm mù; cuối lượt có điểm và đoạn phát lại khoảnh khắc nguy hiểm nhất. Đang thử nghiệm nên điểm chưa lưu lên bảng xếp hạng và chưa tính vào chứng nhận.",
            )}
          </p>
          <div className="mt-5">
            <DriveModeCards />
          </div>
          <Link to="/choi/lai-xe" className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4">
            {tx("Xem hướng dẫn điều khiển và chọn vai")}
          </Link>
        </section>

        {/* Sa hình A1 – GĐ1 bản thử điều khiển (chưa chấm theo Thông tư, chưa xếp hạng) */}
        <section className="mt-6 rounded-[var(--radius-card)] border-2 border-dashed border-ink/20 bg-cream p-5 md:p-6" aria-labelledby="sa-hinh-a1">
          <Badge tone="info">{tx("Bản thử điều khiển")}</Badge>
          <h2 id="sa-hinh-a1" className="mt-2 text-2xl">
            {tx("Sa hình A1: thử cảm giác điều khiển xe máy")}
          </h2>
          <p className="mt-1 text-muted">
            {tx(
              "Lái bằng nghiêng điện thoại (cầm ngang như ghi đông), bàn phím hoặc tay cầm game qua đường thẳng, hình số 8, đường gồ ghề. Đang thử để chọn cách điều khiển dễ dùng nhất – chưa chấm điểm theo bài thi, chưa có bảng xếp hạng.",
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <LinkButton to="/sa-hinh-a1">
              <Bike className="size-5" aria-hidden /> {tx("Vào Sa hình A1")}
            </LinkButton>
            <LinkButton to="/sa-hinh-a1/kiem-tra-ban-phim" variant="secondary">
              {tx("Kiểm tra bàn phím")}
            </LinkButton>
          </div>
        </section>
      </Container>
    </>
  );
}

function MapNode({ icon, title, text, last }: { icon: ReactNode; title: string; text: string; last?: boolean }) {
  return (
    <li className={`relative flex items-center gap-4 ${last ? "" : "mb-6"}`}>
      <span className="relative z-10 inline-flex size-[52px] shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-ink text-white shadow-md">
        {icon}
      </span>
      <div>
        <p className="font-extrabold">{title}</p>
        <p className="text-muted">{text}</p>
      </div>
    </li>
  );
}
