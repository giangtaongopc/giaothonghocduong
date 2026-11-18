import { Scale } from "lucide-react";
import { LAW36 } from "@/content/law36";
import { VEHICLE_STD, vehicleStdLabel, type PartBasis } from "@/content/vehicleParts";

/** Căn cứ của một bộ phận xe: đoạn Luật 36 hoặc văn bản kỹ thuật (Nghị định 151, 168, QCVN 68) – trích nguyên văn. */
export function PartBasisQuote({ b }: { b: PartBasis }) {
  const { label, lines } =
    "law36" in b
      ? { label: `Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – ${LAW36[b.law36].article}, ${LAW36[b.law36].clause}`, lines: LAW36[b.law36].lines }
      : { label: vehicleStdLabel(b.std), lines: VEHICLE_STD[b.std].lines };
  return (
    <div className="text-sm">
      <p className="font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        {label}
      </p>
      <blockquote className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted">
        {lines.map((l) => (
          <span key={l}>“{l}”</span>
        ))}
      </blockquote>
    </div>
  );
}
