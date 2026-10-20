// Chế độ lái xe góc nhìn thứ nhất – màn chọn vai ("Một con đường – hai vai"). Bản thử nghiệm: chưa có trên
// menu; mỗi lượt có chấm điểm + phát lại (GĐ5) nhưng chưa lưu điểm lên máy chủ.

import type { ReactNode } from "react";
import { ArrowBigLeft, ArrowBigRight, Bike, Bot, ChevronsLeft, ChevronsRight, Gauge, Play, RotateCw, Smartphone, Truck } from "lucide-react";
import { Container, LinkButton, PageHeader } from "@/components/ui";
import { DriveModeTabs } from "./DriveModes";

function Key({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex min-w-9 items-center justify-center rounded-lg border-2 border-ink/20 border-b-4 bg-white px-2 py-0.5 font-mono font-bold">{children}</kbd>;
}

function Pad({ children, className, label }: { children: ReactNode; className: string; label: string }) {
  return (
    <figure className="flex flex-col items-center gap-1.5">
      <span className={`flex items-center justify-center rounded-full font-extrabold shadow ${className}`} aria-hidden>
        {children}
      </span>
      <figcaption className="text-center text-sm font-bold">{label}</figcaption>
    </figure>
  );
}

export default function DriveRoles() {
  return (
    <>
      <PageHeader
        eyebrow="Lái xe góc nhìn thứ nhất · Bản thử nghiệm"
        title="Một con đường – hai vai"
        intro="Cùng một ngã tư đông xe: chọn ngồi trên xe máy để học cách tránh vùng mù của xe lớn, hoặc ngồi ghế tài xế container để tận mắt thấy tài xế không nhìn thấy những ai."
      >
        <DriveModeTabs current="roles" />
      </PageHeader>
      <Container className="grid gap-8 py-8 md:py-12">
        <section aria-label="Chọn vai" className="grid gap-5 md:grid-cols-2">
          <article className="card flex flex-col p-6">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary md:mx-0">
              <Bike className="size-8" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl">Vai xe máy</h2>
            <p className="mt-2 text-muted">Nhìn qua kính mũ bảo hiểm, có tay lái, đồng hồ tốc độ và hai gương chiếu hậu thật sự phản chiếu dòng xe phía sau.</p>
            <ul className="mt-4 grid gap-1.5 font-bold">
              <li>🪞 Nhìn gương, bật xi nhan rồi mới chuyển làn</li>
              <li>🚛 Không chạy song song bên hông container</li>
              <li>↪️ Giữ khoảng cách khi xe lớn bật xi nhan rẽ</li>
            </ul>
            <div className="mt-6 flex-1" />
            <LinkButton to="/choi/lai-xe/xe-may" size="lg">
              <Play className="size-5" aria-hidden /> Lái xe máy
            </LinkButton>
          </article>
          <article className="card flex flex-col p-6">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary md:mx-0">
              <Truck className="size-8" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl">Vai tài xế container</h2>
            <p className="mt-2 text-muted">Ngồi trên cabin cao, có cột kính che góc, ba gương và thùng rơ-moóc cắt vào phía trong khi rẽ. Có chế độ tự lái cho bạn nhỏ.</p>
            <ul className="mt-4 grid gap-1.5 font-bold">
              <li>🚛 Xe máy sát đầu xe khuất dưới táp-lô</li>
              <li>🪞 Bên phải xa tài xế: gần như chỉ thấy qua gương</li>
              <li>↪️ Rẽ phải: đuôi rơ-moóc cắt vào phía trong cua</li>
            </ul>
            <div className="mt-6 flex-1" />
            <div className="grid gap-2 sm:grid-cols-2">
              <LinkButton to="/choi/lai-xe/container?tu-lai=1" size="lg">
                <Bot className="size-5" aria-hidden /> Tự lái (bạn nhỏ)
              </LinkButton>
              <LinkButton to="/choi/lai-xe/container" size="lg" variant="secondary">
                <Play className="size-5" aria-hidden /> Tự điều khiển
              </LinkButton>
            </div>
          </article>
        </section>

        <section className="card p-6" aria-labelledby="dieu-khien">
          <h2 id="dieu-khien" className="text-2xl">
            Điều khiển (vai xe máy và container giống nhau)
          </h2>
          <div className="mt-5 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 text-lg">
                <Smartphone className="size-5" aria-hidden /> Điện thoại
              </h3>
              <div className="mt-4 grid grid-cols-3 items-end gap-3 sm:grid-cols-6">
                <Pad className="size-16 bg-danger-ink text-sm text-white" label="Giữ để phanh">
                  PHANH
                </Pad>
                <Pad className="size-12 bg-white text-ink ring-2 ring-line" label="Xi nhan trái">
                  <ArrowBigLeft className="size-6" />
                </Pad>
                <Pad className="size-14 bg-ink text-white" label="Sang làn trái">
                  <ChevronsLeft className="size-7" />
                </Pad>
                <Pad className="size-14 bg-ink text-white" label="Sang làn phải">
                  <ChevronsRight className="size-7" />
                </Pad>
                <Pad className="size-12 bg-white text-ink ring-2 ring-line" label="Xi nhan phải">
                  <ArrowBigRight className="size-6" />
                </Pad>
                <Pad className="size-16 bg-safe-ink text-white" label="Giữ để chạy">
                  <Gauge className="size-6" />
                </Pad>
              </div>
              <p className="mt-4 flex items-start gap-2 text-muted">
                <RotateCw className="mt-0.5 size-5 shrink-0" aria-hidden /> Xoay ngang điện thoại để nhìn rộng hơn – không bắt buộc.
              </p>
            </div>
            <div>
              <h3 className="text-lg">Máy tính</h3>
              <ul className="mt-4 grid gap-3">
                <li className="flex flex-wrap items-center gap-2">
                  <Key>W</Key> / <Key>↑</Key> ga · <Key>S</Key> / <Key>↓</Key> phanh
                </li>
                <li className="flex flex-wrap items-center gap-2">
                  <Key>A</Key> / <Key>←</Key> và <Key>D</Key> / <Key>→</Key> lượn sang làn bên cạnh
                </li>
                <li className="flex flex-wrap items-center gap-2">
                  <Key>Q</Key> / <Key>E</Key> bật, tắt xi nhan · <Key>Esc</Key> tạm dừng
                </li>
              </ul>
            </div>
          </div>
          <p className="mt-6 rounded-2xl bg-primary-soft p-4">
            Mỗi lần bấm chuyển làn, xe tự lượn mượt sang làn bên cạnh (xe máy: một trong 2 làn xe máy, khoảng 1 giây; container: làn ô tô, khoảng 4–5 giây). Nhớ bật xi nhan trước khi chuyển làn.
            Tới ngã tư, qua vạch dừng lúc đang bật xi nhan phải thì xe rẽ phải, không bật thì đi thẳng. Chế độ tự lái của container chỉ cần
            bấm nút <b>CÓ XE!</b> (máy tính: phím Space) mỗi khi thấy xe máy sát xe.
          </p>
        </section>
      </Container>
    </>
  );
}
