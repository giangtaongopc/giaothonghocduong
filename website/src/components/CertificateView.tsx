import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Mascot } from "./Mascot";
import { SITE } from "@/lib/site";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, useLang } from "@/i18n";
import { Rich } from "@/i18n/Rich";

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

function fmt(date: string, loc: string) {
  const d = new Date(date);
  return d.toLocaleDateString(loc, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
}

/** Chứng nhận khổ A4 ngang. Do DỰ ÁN cấp – không dùng quốc huy, con dấu hay logo cơ quan nhà nước. */
export function CertificateView({ name, school, className, weekStart, totalScore, issuedAt, verifyCode, sample }: Props) {
  const [qr, setQr] = useState<string | null>(null);
  const tx = useTx("chungNhan");
  const loc = DATE_LOCALE[useLang()];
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
          <span
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12vw] font-extrabold text-ink/5 md:text-[120px]"
            aria-hidden
          >
            {tx("MẪU")}
          </span>
        )}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[clamp(10px,1.6vw,14px)] font-bold uppercase tracking-[0.2em] text-muted">{SITE.name}</p>
            <h2 className="text-[clamp(20px,4.4vw,44px)] leading-tight">{tx("CHỨNG NHẬN")}</h2>
            <p className="text-[clamp(11px,1.9vw,18px)] font-bold">{tx("Hoàn thành thử thách An toàn giao thông – Điểm mù xe lớn")}</p>
          </div>
          <Mascot mood="happy" className="h-[clamp(48px,12vw,120px)] w-auto shrink-0" />
        </div>
        <div className="mt-[3%] flex-1">
          <p className="text-[clamp(11px,1.7vw,16px)] text-muted">{tx("Chứng nhận bạn")}</p>
          <p className="text-[clamp(20px,4vw,40px)] font-extrabold text-ink">{name}</p>
          <p className="text-[clamp(11px,1.7vw,16px)]">{[className && tx("Lớp {lop}", { lop: className }), school].filter(Boolean).join(" · ") || " "}</p>
          <p className="mt-[2%] max-w-[70%] text-[clamp(11px,1.7vw,16px)]">
            <Rich
              text={tx("đã hoàn thành các màn chơi về điểm mù xe lớn với từ 80% số điểm trở lên trong tuần <b>{tu} – {den}</b>, tổng điểm <b>{diem}</b>.", {
                tu: fmt(weekStart, loc),
                den: fmt(weekEnd, loc),
                diem: totalScore,
              })}
            />
          </p>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="text-[clamp(9px,1.4vw,13px)] text-muted">
            <p>{tx("Ngày cấp: {ngay}", { ngay: fmt(issuedAt, loc) })}</p>
            <p>
              {tx("Mã tra cứu:")} <span className="font-mono font-bold text-ink">{verifyCode}</span>
            </p>
            <p>{tx("Quét mã QR hoặc vào {web} để kiểm tra.", { web: `${window.location.host}/tra-cuu` })}</p>
            <p className="mt-1">{tx("Chứng nhận do dự án {ten} cấp, dùng cho mục đích khuyến khích học tập.", { ten: SITE.name })}</p>
          </div>
          {qr && <img src={qr} alt={tx("Mã QR tra cứu chứng nhận {ma}", { ma: verifyCode })} className="h-[clamp(64px,14vw,140px)] w-auto rounded" />}
        </div>
      </div>
    </div>
  );
}
