import { Scale } from "lucide-react";
import { LAW36, type LawKey } from "@/content/law36";

/** Trích nguyên văn một điều, khoản Luật 36/2024/QH15 (bấm để mở). */
export function LawQuote({ k }: { k: LawKey }) {
  const l = LAW36[k];
  return (
    <details className="text-sm">
      <summary className="cursor-pointer py-2 font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {l.article}, {l.clause}
      </summary>
      <blockquote className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted">
        {l.lines.map((x) => (
          <span key={x}>“{x}”</span>
        ))}
      </blockquote>
    </details>
  );
}
