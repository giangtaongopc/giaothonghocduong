// Căn cứ của một ý trong chế độ "Con đường đến trường": bấm để xem NGUYÊN VĂN (Luật 36, Luật Đường bộ, Luật Đường sắt, Luật GT đường thủy nội địa,
// ý nghĩa biển QCVN 41). Thứ tiếng khác: bản dịch tham khảo kèm nguyên văn tiếng Việt (MT-015).
import { Scale } from "lucide-react";
import { LAW36 } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { signInfo } from "@/signs/anySign";
import { QuoteLines } from "@/i18n/RefQuote";
import { lawRef, useTx, type Area } from "@/i18n/tx";
import type { BasisRef } from "./stations";

export function BasisBlock({ basis }: { basis: readonly BasisRef[] }) {
  const tx = useTx("duongDen");
  const tl = useTx("luat36");
  const tb = useTx("bienBao");
  const resolve = (b: BasisRef): { key: string; label: string; lines: readonly string[]; area: Area } => {
    if ("law36" in b) {
      const l = LAW36[b.law36];
      return {
        key: b.law36,
        label: tl("Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}", { ref: `${lawRef(l.article, tl)}, ${lawRef(l.clause, tl)}` }),
        lines: l.lines,
        area: "luat36",
      };
    }
    if ("other" in b) {
      const l = OTHER_LAWS[b.other];
      return { key: b.other, label: `${tx(l.law)} – ${lawRef(l.article, tx)}, ${lawRef(l.clause, tx)}`, lines: l.lines, area: "duongDen" };
    }
    const s = signInfo(b.sign);
    const vars = { nguon: s.source, so: b.sign, ten: tb(s.name) };
    return {
      key: b.sign,
      label: s.source.startsWith("QCVN 39") ? tx("{nguon} – báo hiệu số {so} “{ten}”", vars) : tx("{nguon} – biển số {so} “{ten}”", vars),
      lines: [s.meaning?.join(" ") ?? s.name],
      area: "bienBao",
    };
  };
  return (
    <div className="mt-1 grid gap-1">
      {basis.map((b) => {
        const r = resolve(b);
        return (
          <details key={r.key} className="text-sm">
            <summary className="cursor-pointer font-semibold text-info">
              <Scale className="mr-1 inline size-4" aria-hidden />
              {r.label}
            </summary>
            <QuoteLines area={r.area} lines={r.lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />
          </details>
        );
      })}
    </div>
  );
}
