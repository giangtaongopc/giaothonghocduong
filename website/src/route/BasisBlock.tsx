// Căn cứ của một ý trong chế độ "Con đường đến trường": bấm để xem NGUYÊN VĂN (Luật 36, Luật Đường bộ, Luật Đường sắt, Luật GT đường thủy nội địa,
// ý nghĩa biển QCVN 41).
import { Scale } from "lucide-react";
import { LAW36 } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { signInfo } from "@/signs/anySign";
import type { BasisRef } from "./stations";

function resolve(b: BasisRef): { label: string; text: string } {
  if ("law36" in b) {
    const l = LAW36[b.law36];
    return { label: `Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – ${l.article}, ${l.clause}`, text: l.lines.join(" ") };
  }
  if ("other" in b) {
    const l = OTHER_LAWS[b.other];
    return { label: `${l.law} – ${l.article}, ${l.clause}`, text: l.lines.join(" ") };
  }
  const s = signInfo(b.sign);
  return { label: `${s.source} – ${s.source.startsWith("QCVN 39") ? "báo hiệu" : "biển"} số ${b.sign} "${s.name}"`, text: s.meaning?.join(" ") ?? s.name };
}

export function BasisBlock({ basis }: { basis: readonly BasisRef[] }) {
  return (
    <div className="mt-1 grid gap-1">
      {basis.map((b) => {
        const r = resolve(b);
        return (
          <details key={r.label} className="text-sm">
            <summary className="cursor-pointer font-semibold text-info">
              <Scale className="mr-1 inline size-4" aria-hidden />
              {r.label}
            </summary>
            <blockquote className="mt-1 border-l-4 border-primary pl-2 italic text-muted">“{r.text}”</blockquote>
          </details>
        );
      })}
    </div>
  );
}
