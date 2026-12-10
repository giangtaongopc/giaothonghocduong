// Chế độ lái xe góc nhìn thứ nhất – màn chọn vai (tx("Một con đường – hai vai")). Bản thử nghiệm: chưa có trên
// menu; mỗi lượt có chấm điểm + phát lại (GĐ5) nhưng chưa lưu điểm lên máy chủ.

import type { ReactNode } from "react";
import { ArrowBigLeft, ArrowBigRight, Bike, Bot, ChevronsLeft, ChevronsRight, Gauge, Play, RotateCw, Smartphone, Truck } from "lucide-react";
import { Container, LinkButton, PageHeader } from "@/components/ui";
import { DriveModeTabs } from "./DriveModes";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-9 items-center justify-center rounded-lg border-2 border-ink/20 border-b-4 bg-white px-2 py-0.5 font-mono font-bold">
      {children}
    </kbd>
  );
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
  const tx = useTx("laiXe");
  return (
    <>
      <PageHeader
        eyebrow={tx("Lái xe góc nhìn thứ nhất · Bản thử nghiệm")}
        title={tx("Một con đường – hai vai")}
        intro={tx(
          "Cùng một ngã tư đông xe: chọn đi xe đạp, xe đạp điện, xe máy điện hay xe gắn máy để học cách tránh vùng mù của xe lớn, hoặc ngồi ghế tài xế xe tải để tận mắt thấy tài xế không nhìn thấy những ai.",
        )}
      >
        <DriveModeTabs current="roles" />
      </PageHeader>
      <Container className="grid gap-8 py-8 md:py-12">
        <section aria-label={tx("Chọn vai")} className="grid gap-5 md:grid-cols-2">
          <article className="card flex flex-col p-6">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary md:mx-0">
              <Bike className="size-8" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl">{tx("Vai người đi xe hai bánh")}</h2>
            <p className="mt-2 text-muted">
              <Rich
                text={tx(
                  "Chọn 1 trong 4 xe: <b>xe đạp, xe đạp điện, xe máy điện, xe gắn máy</b>. Mỗi xe có tốc độ, tay lái, đồng hồ riêng; gương chiếu hậu thật sự phản chiếu dòng xe phía sau (xe đạp không có gương – phải ngoái lại nhìn).",
                )}
              />
            </p>
            <ul className="mt-4 grid gap-1.5 font-bold">
              <li>{tx("🪞 Nhìn gương (hoặc ngoái lại), báo rẽ rồi mới chuyển làn")}</li>
              <li>{tx("🚛 Không chạy song song bên hông xe tải")}</li>
              <li>{tx("↪️ Giữ khoảng cách khi xe lớn bật xi nhan rẽ")}</li>
            </ul>
            <div className="mt-6 flex-1" />
            <LinkButton to="/choi/lai-xe/xe-may" size="lg">
              <Play className="size-5" aria-hidden /> {tx("Chọn xe và lái")}
            </LinkButton>
          </article>
          <article className="card flex flex-col p-6">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary md:mx-0">
              <Truck className="size-8" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl">{tx("Vai tài xế xe tải")}</h2>
            <p className="mt-2 text-muted">
              {tx("Ngồi trên cabin cao, có cột kính che góc, ba gương và thùng rơ-moóc cắt vào phía trong khi rẽ. Có chế độ tự lái cho bạn nhỏ.")}
            </p>
            <ul className="mt-4 grid gap-1.5 font-bold">
              <li>{tx("🚛 Xe máy sát đầu xe khuất dưới táp-lô")}</li>
              <li>{tx("🪞 Bên phải xa tài xế: gần như chỉ thấy qua gương")}</li>
              <li>{tx("↪️ Rẽ phải: đuôi rơ-moóc cắt vào phía trong cua")}</li>
            </ul>
            <div className="mt-6 flex-1" />
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              <LinkButton to="/choi/lai-xe/container?tu-lai=1" size="lg">
                <Bot className="size-5" aria-hidden /> {tx("Tự lái (bạn nhỏ)")}
              </LinkButton>
              <LinkButton to="/choi/lai-xe/container" size="lg" variant="secondary">
                <Play className="size-5" aria-hidden /> {tx("Tự điều khiển")}
              </LinkButton>
            </div>
          </article>
        </section>

        <section className="card p-6" aria-labelledby="dieu-khien">
          <h2 id="dieu-khien" className="text-2xl">
            {tx("Điều khiển (vai xe hai bánh và container giống nhau)")}
          </h2>
          <div className="mt-5 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 text-lg">
                <Smartphone className="size-5" aria-hidden /> {tx("Điện thoại")}
              </h3>
              <div className="mt-4 grid grid-cols-3 items-end gap-3 sm:grid-cols-6">
                <Pad className="size-16 bg-danger-ink text-sm text-white" label={tx("Giữ để phanh")}>
                  {tx("PHANH")}
                </Pad>
                <Pad className="size-12 bg-white text-ink ring-2 ring-line" label={tx("Xi nhan trái")}>
                  <ArrowBigLeft className="size-6" />
                </Pad>
                <Pad className="size-14 bg-ink text-white" label={tx("Sang làn trái")}>
                  <ChevronsLeft className="size-7" />
                </Pad>
                <Pad className="size-14 bg-ink text-white" label={tx("Sang làn phải")}>
                  <ChevronsRight className="size-7" />
                </Pad>
                <Pad className="size-12 bg-white text-ink ring-2 ring-line" label={tx("Xi nhan phải")}>
                  <ArrowBigRight className="size-6" />
                </Pad>
                <Pad className="size-16 bg-safe-ink text-white" label={tx("Giữ để chạy")}>
                  <Gauge className="size-6" />
                </Pad>
              </div>
              <p className="mt-4 flex items-start gap-2 text-muted">
                <RotateCw className="mt-0.5 size-5 shrink-0" aria-hidden /> {tx("Xoay ngang điện thoại để nhìn rộng hơn – không bắt buộc.")}
              </p>
            </div>
            <div>
              <h3 className="text-lg">{tx("Máy tính")}</h3>
              <ul className="mt-4 grid gap-3">
                <li className="flex flex-wrap items-center gap-2">
                  <Key>W</Key> / <Key>↑</Key> {tx("ga")} · <Key>S</Key> / <Key>↓</Key> {tx("phanh")}
                </li>
                <li className="flex flex-wrap items-center gap-2">
                  <Key>A</Key> / <Key>←</Key> {tx("và")} <Key>D</Key> / <Key>→</Key> {tx("lượn sang làn bên cạnh")}
                </li>
                <li className="flex flex-wrap items-center gap-2">
                  <Key>Q</Key> / <Key>E</Key> {tx("bật, tắt xi nhan")} · <Key>Esc</Key> {tx("tạm dừng")}
                </li>
              </ul>
            </div>
          </div>
          <p className="mt-6 rounded-2xl bg-primary-soft p-4">
            <Rich
              text={tx(
                "Mỗi lần bấm chuyển làn, xe tự lượn mượt sang làn bên cạnh (xe hai bánh: một trong 2 làn con sát lề, khoảng 1 giây; container: làn ô tô, khoảng 4–5 giây). Nhớ bật xi nhan (xe đạp: giơ tay) trước khi chuyển làn; xe hai bánh giữ phím R để ngoái lại nhìn phía sau. Tới ngã tư, qua vạch dừng lúc đang bật xi nhan phải thì xe rẽ phải, không bật thì đi thẳng. Chế độ tự lái của container chỉ cần bấm nút <b>CÓ XE!</b> (máy tính: phím Space) mỗi khi thấy xe máy sát xe.",
              )}
            />
          </p>
        </section>
      </Container>
    </>
  );
}
