import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Mascot } from "./Mascot";
import { SITE } from "@/lib/site";

interface Props {
  name: string;
  school: string | null;
  className: string | null;
  weekStart: string;
  totalScore: number;
  issuedAt: string;
  verifyCode: string;
  sample?: boolean;
}

function fmt(date: string) {
  const d = new Date(date);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
}

/** Chứng nhận khổ A4 ngang. Do DỰ ÁN cấp – không dùng quốc huy, con dấu hay logo cơ quan nhà nước. */
export function CertificateView({ name, school, className, weekStart, totalScore, issuedAt, verifyCode, sample }: Props) {
  const [qr, setQr] = useState<string | null>(null);
  const url = `${window.location.origin}/verify/${verifyCode}`;

  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 240, color: { dark: "#1F2A44", light: "#FFFFFF" } })
      .then(setQr)
      .catch(() => setQr(null));
  }, [url]);

  const weekEnd = new Date(new Date(weekStart).getTime() + 6 * 86400000).toISOString();

  return (
    <div className="print-area relative mx-auto aspect-[297/210] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-[var(--shadow-pop)]">
      <div className="hazard-stripe absolute inset-0" aria-hidden />
      <div className="absolute inset-[3%] flex flex-col rounded-lg bg-white p-[4%]">
        {sample && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12vw] font-extrabold text-ink/5 md:text-[120px]" aria-hidden>
            MẪU
          </span>
        )}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[clamp(10px,1.6vw,14px)] font-bold uppercase tracking-[0.2em] text-muted">{SITE.name}</p>
            <h2 className="text-[clamp(20px,4.4vw,44px)] leading-tight">CHỨNG NHẬN</h2>
            <p className="text-[clamp(11px,1.9vw,18px)] font-bold">Hoàn thành thử thách An toàn giao thông – Điểm mù xe lớn</p>
          </div>
          <Mascot mood="happy" className="h-[clamp(48px,12vw,120px)] w-auto shrink-0" />
        </div>
        <div className="mt-[3%] flex-1">
          <p className="text-[clamp(11px,1.7vw,16px)] text-muted">Chứng nhận bạn</p>
          <p className="text-[clamp(20px,4vw,40px)] font-extrabold text-ink">{name}</p>
          <p className="text-[clamp(11px,1.7vw,16px)]">
            {[className && `Lớp ${className}`, school].filter(Boolean).join(" · ") || " "}
          </p>
          <p className="mt-[2%] max-w-[70%] text-[clamp(11px,1.7vw,16px)]">
            đã hoàn thành các màn chơi về điểm mù xe lớn với từ 80% số điểm trở lên trong tuần{" "}
            <strong>
              {fmt(weekStart)} – {fmt(weekEnd)}
            </strong>
            , tổng điểm <strong>{totalScore}</strong>.
          </p>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="text-[clamp(9px,1.4vw,13px)] text-muted">
            <p>Ngày cấp: {fmt(issuedAt)}</p>
            <p>
              Mã tra cứu: <span className="font-mono font-bold text-ink">{verifyCode}</span>
            </p>
            <p>Quét mã QR hoặc vào {window.location.host}/tra-cuu để kiểm tra.</p>
            <p className="mt-1">Chứng nhận do dự án {SITE.name} cấp, dùng cho mục đích khuyến khích học tập.</p>
          </div>
          {qr && <img src={qr} alt={`Mã QR tra cứu chứng nhận ${verifyCode}`} className="h-[clamp(64px,14vw,140px)] w-auto rounded" />}
        </div>
      </div>
    </div>
  );
}
