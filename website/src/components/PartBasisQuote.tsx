import { Scale } from "lucide-react";
import { LAW36 } from "@/content/law36";
import { XemCaDieu } from "./LawQuote";
import { VEHICLE_STD, vehicleStdLabel, type PartBasis } from "@/content/vehicleParts";
import { lawRef, useTx } from "@/i18n/tx";
import { QuoteLines } from "@/i18n/RefQuote";

/** Căn cứ của một bộ phận xe: đoạn Luật 36 hoặc văn bản kỹ thuật (Nghị định 151, 168, QCVN 68) – trích nguyên văn. */
export function PartBasisQuote({ b }: { b: PartBasis }) {
  const lx = useTx("luat36");
  const tx = useTx("cauTaoXe");
  const { label, lines, area } =
    "law36" in b
      ? {
          label: lx("Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}", {
            ref: `${lawRef(LAW36[b.law36].article, lx)}, ${lawRef(LAW36[b.law36].clause, lx)}`,
          }),
          lines: LAW36[b.law36].lines,
          area: "luat36" as const,
        }
      : { label: vehicleStdLabel(b.std, tx), lines: VEHICLE_STD[b.std].lines, area: "cauTaoXe" as const };
  return (
    <div className="text-sm">
      <p className="font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        {label}
      </p>
      <QuoteLines area={area} lines={lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />
      {"law36" in b && <XemCaDieu article={LAW36[b.law36].article} clause={LAW36[b.law36].clause} />}
    </div>
  );
}
