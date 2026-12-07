// Chọn một loại xe lớn → xem sơ đồ vùng mù (cùng tỉ lệ cho cả 6 xe) và điều cần nhớ.
// Dùng ở trang chủ (nền tối) và bài học "Điểm mù của xe lớn" (nền sáng). Nút chọn theo mẫu tablist (phím mũi tên).

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { BIG_VEHICLE_IDS, type BigVehicleId } from "@/game/logic/bigVehicles";
import { VehicleDiagram } from "@/game/components/VehicleDiagram";
import { VehicleIcon } from "@/game/components/VehicleIcon";
import { CSGT_HCM_QUOTE, CSGT_HCM_SOURCE, storyPath, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { LinkButton } from "./ui";
import { localize, useTx } from "@/i18n/tx";

interface Props {
  theme?: "dark" | "light";
  vehicleIds?: readonly BigVehicleId[];
  initialVehicle?: BigVehicleId;
  /** Có nút "Xem … 3D" dẫn sang trang chuyên đề không. */
  showLink?: boolean;
}

export function VehiclePickerTabs({
  value,
  onChange,
  theme,
  idPrefix,
  vehicleIds = BIG_VEHICLE_IDS,
}: {
  value: BigVehicleId;
  onChange: (id: BigVehicleId) => void;
  theme: "dark" | "light";
  idPrefix: string;
  vehicleIds?: readonly BigVehicleId[];
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tx = useTx("diemMu");
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = vehicleIds.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(vehicleIds[next]);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label={tx("Chọn loại xe")} className="grid grid-cols-3 gap-2 lg:grid-cols-6">
      {vehicleIds.map((id, i) => {
        const on = id === value;
        const tone = on
          ? "border-primary bg-primary text-ink"
          : theme === "dark"
            ? "border-white/15 bg-white/5 text-white hover:bg-white/15"
            : "border-line bg-white text-ink hover:border-primary";
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${id}`}
            aria-selected={on}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(id)}
            onKeyDown={(e) => onKey(e, i)}
            className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-1.5 py-2 text-center transition-colors ${tone}`}
          >
            <span className={`rounded-lg px-1 py-0.5 ${on ? "" : theme === "dark" ? "bg-white/90" : ""}`}>
              <VehicleIcon id={id} className="h-7 w-auto" />
            </span>
            <span className="text-sm font-bold leading-tight">{tx(VEHICLE_CONTENT[id].short)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function BlindSpotExplorer({ theme = "light", showLink = true, vehicleIds = BIG_VEHICLE_IDS, initialVehicle = "container" }: Props) {
  const [id, setId] = useState<BigVehicleId>(initialVehicle);
  const tx = useTx("diemMu");
  const c = localize(VEHICLE_CONTENT[id], tx);
  const dark = theme === "dark";
  const prefix = dark ? "home-xe" : "bai-xe";

  return (
    <div>
      <VehiclePickerTabs value={id} onChange={setId} theme={theme} idPrefix={prefix} vehicleIds={vehicleIds} />
      <div
        role="tabpanel"
        id={`${prefix}-panel`}
        aria-labelledby={`${prefix}-tab-${id}`}
        className="mt-8 grid items-center gap-8 md:grid-cols-[1fr_260px] md:gap-12"
      >
        <div>
          <h3 className="text-2xl md:text-3xl">{c.name}</h3>
          <p className={`mt-3 text-lg ${dark ? "text-white/85" : "text-muted"}`}>{c.highlight}</p>
          <ul className="mt-4 grid gap-2">
            {c.tips.map((t) => (
              <li key={t} className="flex items-start gap-2 text-[17px] font-medium">
                <CircleCheck className={`mt-0.5 size-5 shrink-0 ${dark ? "text-primary" : "text-safe-ink"}`} aria-hidden /> {t}
              </li>
            ))}
          </ul>
          {/* Trích NGUYÊN VĂN khuyến cáo của Phòng CSGT Công an TP.HCM (kho căn cứ VB-11, tr. 4) */}
          <figure className={`mt-5 rounded-2xl border p-4 ${dark ? "border-white/20 bg-white/5" : "border-line bg-cream"}`}>
            <blockquote className="text-lg font-bold">“…{CSGT_HCM_QUOTE}”</blockquote>
            <figcaption className={`mt-2 text-sm ${dark ? "text-white/70" : "text-muted"}`}>
              {tx("Phòng CSGT Công an TP.HCM")} –{" "}
              <a href={CSGT_HCM_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {tx("khuyến cáo về điểm mù xe tải, xe container")}
              </a>
            </figcaption>
          </figure>
          {showLink && (
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton to={storyPath(id)} size="lg">
                {tx("Xem {xe} 3D", { xe: c.phrase })} <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
            </div>
          )}
        </div>
        <figure className="mx-auto w-full max-w-[260px]">
          <VehicleDiagram vehicle={id} className="h-auto w-full drop-shadow-xl" />
          <figcaption className={`mt-3 text-center text-sm ${dark ? "text-white/70" : "text-muted"}`}>
            {tx("Vùng đỏ: vùng mù (minh hoạ). Cả 6 loại xe vẽ cùng một tỉ lệ.")}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
