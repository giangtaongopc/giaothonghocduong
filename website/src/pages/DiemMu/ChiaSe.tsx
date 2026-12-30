// Nút "Chia sẻ" của trang tình huống Thoát Điểm Mù: hộp mã QR dẫn tới đúng trang này,
// kèm sao chép đường dẫn, chia sẻ qua ứng dụng của máy (nếu có) và tải ảnh QR để in/dán.
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router";
import QRCode from "qrcode";
import { Check, Copy, Download, QrCode, Share2, X } from "lucide-react";
import { currentLang, langPath } from "@/i18n";
import { SITE_URL } from "@/seo/meta";
import { useDich } from "./shared";

export function ChiaSe({ ten, ma }: { ten: string; ma: string }) {
  const { tx } = useDich();
  const [mo, setMo] = useState(false);
  const dong = useCallback(() => setMo(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setMo(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 shrink-0 border-ink bg-white px-4 font-bold whitespace-nowrap max-sm:px-2.5 text-ink hover:bg-primary"
        aria-haspopup="dialog"
      >
        <QrCode className="size-5" aria-hidden /> <span className="max-sm:sr-only">{tx("Chia sẻ")}</span>
      </button>
      {mo && <HopChiaSe ten={ten} ma={ma} dong={dong} />}
    </>
  );
}

function HopChiaSe({ ten, ma, dong }: { ten: string; ma: string; dong: () => void }) {
  const { tx } = useDich();
  const { pathname } = useLocation();
  // luôn dùng tên miền chính để mã QR in ra vẫn mở được (kể cả khi đang xem bản thử)
  const url = SITE_URL + langPath(pathname, currentLang());
  const [qr, setQr] = useState<string | null>(null);
  const [daChep, setDaChep] = useState(false);
  const coShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    let huy = false;
    void QRCode.toDataURL(url, { margin: 2, width: 512, color: { dark: "#1F2A44", light: "#FFFFFF" } }).then((d) => {
      if (!huy) setQr(d);
    });
    return () => {
      huy = true;
    };
  }, [url]);

  useEffect(() => {
    const of = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && dong();
    window.addEventListener("keydown", k);
    return () => {
      document.body.style.overflow = of;
      window.removeEventListener("keydown", k);
    };
  }, [dong]);

  const chep = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setDaChep(true);
      setTimeout(() => setDaChep(false), 2500);
    } catch {
      window.prompt(tx("Sao chép đường dẫn:"), url);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/70 p-4" onClick={dong} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chia-se-tieu-de"
        className="w-full max-w-sm rounded-[var(--radius-card)] bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="chia-se-tieu-de" className="text-xl">
              {tx("Chia sẻ tình huống")}
            </h2>
            <p className="text-[15px] text-muted">
              {ma} · {ten}
            </p>
          </div>
          <button
            type="button"
            onClick={dong}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-cream"
            aria-label={tx("Đóng")}
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mx-auto mt-3 aspect-square w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-line bg-white">
          {qr ? (
            <img src={qr} alt={tx("Mã QR mở tình huống {ma}", { ma })} className="size-full" />
          ) : (
            <p className="p-6 text-center text-muted">{tx("Đang tạo mã QR…")}</p>
          )}
        </div>
        <p className="mt-2 text-center text-[15px] text-muted">{tx("Quét bằng camera điện thoại để mở đúng tình huống này.")}</p>
        <p className="mt-2 rounded-xl bg-cream px-3 py-2 text-sm break-all">{url}</p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => void chep()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 font-bold text-ink"
          >
            {daChep ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />}
            {daChep ? tx("Đã sao chép") : tx("Sao chép đường dẫn")}
          </button>
          {qr && (
            <a
              href={qr}
              download={`QR-${ma}.png`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-ink px-4 font-bold text-ink"
            >
              <Download className="size-5" aria-hidden /> {tx("Tải ảnh QR")}
            </a>
          )}
          {coShare && (
            <button
              type="button"
              onClick={() => void navigator.share({ title: tx("{ten} – Thoát Điểm Mù", { ten }), url }).catch(() => {})}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-ink px-4 font-bold text-ink sm:col-span-2"
            >
              <Share2 className="size-5" aria-hidden /> {tx("Gửi qua ứng dụng khác")}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
