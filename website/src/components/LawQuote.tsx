import { Scale } from "lucide-react";
import { LAW36, type LawKey } from "@/content/law36";
import { QuoteLines } from "@/i18n/RefQuote";
import { lawRef, useTx } from "@/i18n/tx";

/** Trích nguyên văn một điều, khoản Luật 36/2024/QH15 (bấm để mở). Thứ tiếng khác: bản dịch tham khảo (từ điển "luat36") + nguyên văn. */
export function LawQuote({ k, open = false }: { k: LawKey; open?: boolean }) {
  const l = LAW36[k];
  const tx = useTx("luat36");
  return (
    <details className="text-sm" open={open}>
      <summary className="cursor-pointer py-2 font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        {tx("Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}", { ref: `${lawRef(l.article, tx)}, ${lawRef(l.clause, tx)}` })}
      </summary>
      <QuoteLines area="luat36" lines={l.lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />
    </details>
  );
}
