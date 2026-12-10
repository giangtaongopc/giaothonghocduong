// /tinh-huong/in?chang=vong-xoay | ?id=… – IN THẺ MÃ QR cho thầy cô: mỗi thẻ một tình huống (QR, tên, câu hỏi, nhắc
// "không dùng điện thoại khi đang lái xe"). Khổ A4, 6 thẻ / trang; nút In dùng hộp thoại in của trình duyệt.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, Printer } from "lucide-react";
import QRCode from "qrcode";
import { SITE } from "@/lib/site";
import { useSituations } from "@/situations/content";
import { STAGES, type Situation, type StageId } from "@/situations/types";
import { useTx } from "@/i18n/tx";

/** Đường dẫn ngắn trong mã QR (/th/:id → trang tình huống). */
export const qrUrl = (s: Situation) => `${window.location.origin}/th/${s.id}`;

function Card({ s }: { s: Situation }) {
  const tx = useTx("tinhHuong");
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    void QRCode.toDataURL(qrUrl(s), { margin: 1, width: 320, color: { dark: "#1F2A44", light: "#FFFFFF" } }).then(setQr);
  }, [s]);
  return (
    <article className="flex break-inside-avoid flex-col gap-2 rounded-2xl border-2 border-ink bg-white p-4 print:rounded-none">
      <p className="text-xs font-bold uppercase tracking-wide">
        {SITE.name} · {tx(STAGES[s.stage].name)} · {tx("Tình huống {n}", { n: s.no })}
      </p>
      <div className="flex gap-3">
        {qr ? <img src={qr} alt={tx("Mã QR: {ten}", { ten: tx(s.title) })} className="size-32 shrink-0" /> : <div className="size-32 shrink-0 bg-cream" />}
        <div className="min-w-0">
          <h2 className="text-lg leading-tight">{tx(s.title)}</h2>
          <p className="mt-1 text-sm">{tx(s.question)}</p>
        </div>
      </div>
      <p className="mt-auto rounded-lg bg-[#FFF4D6] px-2 py-1 text-xs font-bold">📵 {tx("Quét ở lớp hoặc ở nhà – KHÔNG dùng điện thoại khi đang lái xe.")}</p>
      <p className="text-[10px] text-muted">{qrUrl(s).replace(/^https?:\/\//, "")}</p>
    </article>
  );
}

export default function SituationsPrint() {
  const tx = useTx("tinhHuong");
  const [params] = useSearchParams();
  const stage = params.get("chang") as StageId | null;
  const all = useSituations().list;
  const one = all.find((s) => s.id === params.get("id"));
  const list = one ? [one] : stage ? all.filter((s) => s.stage === stage) : all;
  const title = one ? tx(one.title) : stage && STAGES[stage] ? tx("Chặng {ten}", { ten: tx(STAGES[stage].name) }) : tx("Tất cả tình huống");
  return (
    <div className="min-h-dvh bg-cream p-4 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-4xl flex-wrap items-center justify-between gap-2 print:hidden">
        <Link to="/tinh-huong" className="inline-flex min-h-11 items-center gap-2 font-bold">
          <ArrowLeft className="size-4" aria-hidden /> {tx("Tình huống")}
        </Link>
        <h1 className="text-xl">{tx("In mã QR – {ten}", { ten: title })}</h1>
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-primary px-4 font-extrabold">
          <Printer className="size-5" aria-hidden /> {tx("In ({n} thẻ)", { n: list.length })}
        </button>
      </div>
      <p className="mx-auto mb-4 max-w-4xl text-sm text-muted print:hidden">
        {tx("Dán ở lớp, bảng tin, nhà xe (chỗ học sinh đã dừng xe) – không dán ở nơi học sinh phải dừng giữa đường để quét.")}
      </p>
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
        {list.map((s) => (
          <Card key={s.id} s={s} />
        ))}
      </div>
    </div>
  );
}
