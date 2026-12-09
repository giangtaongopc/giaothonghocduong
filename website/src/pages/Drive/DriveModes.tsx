// Nút điều hướng chung của chế độ lái xe (bản thử nghiệm): mỗi nút ghi rõ đây là loại demo nào.
// Dùng ở trang Chơi (khu Thử nghiệm), trang chọn vai và trang demo nhìn từ trên cao.

import { Link } from "react-router";
import { ArrowLeft, Bike, Eye, Lock, Play, Truck, type LucideIcon } from "lucide-react";
import { useTx } from "@/i18n/tx";

export type DriveModeId = "xe-may" | "container" | "demo";

export interface DriveMode {
  id: DriveModeId;
  to: string;
  title: string;
  /** Loại demo – ghi ngay dưới tên nút. */
  kind: string;
  desc: string;
  cta: string;
  icon: LucideIcon;
  ready: boolean;
}

export const DRIVE_MODES: DriveMode[] = [
  {
    id: "xe-may",
    to: "/choi/lai-xe/xe-may",
    title: "Lái xe hai bánh",
    kind: "Xe đạp, xe đạp điện, xe máy điện, xe gắn máy",
    desc: "Chọn 1 trong 4 xe, mỗi xe một tốc độ và tay lái riêng. Tập nhìn gương hoặc ngoái lại, báo rẽ, chuyển làn và qua ngã tư có đèn.",
    cta: "Chọn xe và lái",
    icon: Bike,
    ready: true,
  },
  {
    id: "container",
    to: "/choi/lai-xe/container",
    title: "Lái xe tải",
    kind: "Góc nhìn tài xế xe lớn",
    desc: "Cabin cao, cột kính che góc, 3 gương, rơ-moóc cắt vào trong khi rẽ. Có chế độ tự lái cho bạn nhỏ.",
    cta: "Lái thử xe tải",
    icon: Truck,
    ready: true,
  },
  {
    id: "demo",
    to: "/choi/lai-xe/demo",
    title: "Giao thông từ trên cao",
    kind: "Mô phỏng nhìn từ trên cao",
    desc: "Xem dòng xe tự chạy ở ngã tư: đèn tín hiệu, xe nhường nhau, ô giữ chỗ để không xe nào đâm nhau.",
    cta: "Xem mô phỏng",
    icon: Eye,
    ready: true,
  },
];

/** Hàng nút ngang (đầu trang): Về trang Chơi + các loại demo, trang hiện tại được tô đậm. */
export function DriveModeTabs({ current }: { current?: DriveModeId | "roles" }) {
  const tx = useTx("choi");
  return (
    <nav aria-label={tx("Các bản thử nghiệm lái xe")} className="mt-5 flex flex-wrap items-stretch gap-2">
      <Link
        to={current === "roles" ? "/choi" : "/choi/lai-xe"}
        className="inline-flex min-h-14 items-center gap-2 rounded-2xl border-2 border-ink/15 bg-white px-4 font-bold text-ink hover:bg-cream"
      >
        <ArrowLeft className="size-5" aria-hidden />
        {current === "roles" ? tx("Về trang Chơi") : tx("Chọn vai")}
      </Link>
      {DRIVE_MODES.map((m) => {
        const Icon = m.icon;
        const active = m.id === current;
        const body = (
          <>
            <Icon className="size-6 shrink-0" aria-hidden />
            <span className="flex flex-col text-left leading-tight">
              <span className="font-extrabold">{tx(m.title)}</span>
              <span className={`text-xs font-bold ${active ? "text-white/80" : "text-muted"}`}>{m.ready ? tx(m.kind) : tx("Sắp có")}</span>
            </span>
            {!m.ready && <Lock className="size-4 shrink-0" aria-hidden />}
          </>
        );
        const cls = "inline-flex min-h-14 items-center gap-2.5 rounded-2xl border-2 px-4 py-1.5";
        if (!m.ready) {
          return (
            <span key={m.id} className={`${cls} cursor-not-allowed border-dashed border-ink/25 bg-cream text-muted`} aria-disabled="true">
              {body}
            </span>
          );
        }
        return (
          <Link
            key={m.id}
            to={m.to}
            aria-current={active ? "page" : undefined}
            className={`${cls} ${active ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink hover:border-ink hover:bg-primary-soft"}`}
          >
            {body}
          </Link>
        );
      })}
    </nav>
  );
}

/** Thẻ lớn cho từng loại demo, mỗi thẻ một nút bấm rõ ràng (khu Thử nghiệm ở trang Chơi). */
export function DriveModeCards() {
  const tx = useTx("choi");
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {DRIVE_MODES.map((m) => {
        const Icon = m.icon;
        return (
          <li key={m.id} className={`card flex flex-col p-5 ${m.ready ? "" : "bg-cream/70"}`}>
            <span className={`mx-auto flex size-12 items-center justify-center rounded-2xl md:mx-0 ${m.ready ? "bg-primary" : "bg-white"}`}>
              <Icon className="size-7" aria-hidden />
            </span>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">{tx(m.kind)}</p>
            <h3 className="text-xl">{tx(m.title)}</h3>
            <p className="mt-1 flex-1 text-[15px] text-muted">{tx(m.desc)}</p>
            {m.ready ? (
              <Link
                to={m.to}
                className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 font-bold shadow-[0_3px_0_#B88A00] hover:bg-primary-dark"
              >
                <Play className="size-5" aria-hidden /> {tx(m.cta)}
              </Link>
            ) : (
              <span className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-dashed border-ink/30 font-bold text-muted">
                <Lock className="size-5" aria-hidden /> {tx("Sắp có")}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
