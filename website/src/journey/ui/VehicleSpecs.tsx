// Hộp "Bảng thông số phương tiện" ở màn chọn cách đi: tốc độ tối đa, quãng phanh gấp, chiều cao người, tầm mắt camera,
// diện tích vùng mù quanh xe tải / xe buýt với đúng loại người – tất cả tra từ vehicles.ts (một nguồn với trò chơi).

import { X } from "lucide-react";
import { visionTable } from "@/game/vision/visionData";
import type { ShellEntry, ShellMode } from "../shells";
import { blindAreas, fmt, MODE_SPECS, SELF_MODES, stopDistance } from "../vehicles";

export function VehicleSpecs({ shells, onClose }: { shells: Partial<Record<ShellMode, ShellEntry>>; onClose: () => void }) {
  const truck = visionTable("xe-tai");
  const bus = visionTable("xe-buyt");
  const aTruck = truck ? blindAreas(truck) : null;
  const aBus = bus ? blindAreas(bus) : null;
  const rows: { label: string; cell: (m: (typeof SELF_MODES)[number]) => string }[] = [
    {
      label: "Tốc độ tối đa",
      cell: (m) => (m === "walk" ? `${fmt.kmh(MODE_SPECS[m].cruise)} km/h (chạy ${fmt.kmh(MODE_SPECS[m].vmax)})` : `${fmt.kmh(MODE_SPECS[m].vmax)} km/h`),
    },
    { label: "Quãng dừng / phanh gấp từ tốc độ tối đa", cell: (m) => `${fmt.dec(stopDistance(MODE_SPECS[m]))} m` },
    { label: "Chiều cao người (đỉnh đầu / mũ)", cell: (m) => `${fmt.dec(MODE_SPECS[m].height)} m` },
    { label: "Tầm mắt camera góc nhìn 1", cell: (m) => `${MODE_SPECS[m].eye.toFixed(2).replace(".", ",")} m` },
    { label: "Vùng mù quanh xe tải", cell: (m) => (aTruck ? `${Math.round(aTruck[m])} m²` : "—") },
    { label: "Vùng mù quanh xe buýt", cell: (m) => (aBus ? `${Math.round(aBus[m])} m²` : "—") },
    {
      label: "Hình 3D",
      cell: (m) => (m === "walk" ? "Nhân vật đồ chơi" : shells[m as ShellMode] ? `Tệp .glb: ${shells[m as ShellMode]!.name}` : "Xe đồ chơi tự dựng"),
    },
  ];
  return (
    <div className="absolute inset-0 z-30 flex justify-center overflow-y-auto bg-ink/50 p-4" role="dialog" aria-modal="true" aria-labelledby="journey-specs">
      <div className="my-auto w-full max-w-3xl rounded-[28px] bg-white p-5 text-ink shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id="journey-specs" className="text-2xl font-extrabold">
            Bảng thông số phương tiện
          </h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="inline-flex size-9 items-center justify-center rounded-full bg-cream">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-sm">Mỗi cách đi có tốc độ, quãng phanh, tầm nhìn riêng – và mức dễ bị tài xế xe lớn che khuất khác nhau.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="text-muted">
                <th className="py-2 pr-3" />
                {SELF_MODES.map((m) => (
                  <th key={m} scope="col" className="py-2 pr-3 font-extrabold text-ink">
                    {MODE_SPECS[m].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-line align-top">
                  <th scope="row" className="py-2 pr-3 font-bold">
                    {r.label}
                  </th>
                  {SELF_MODES.map((m) => (
                    <td key={m} className="py-2 pr-3 tabular-nums">
                      {r.cell(m)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-muted">
          <li>Tốc độ, gia tốc, phanh là thông số trò chơi cho cảm giác điều khiển, không phải số đo thật của một mẫu xe.</li>
          {SELF_MODES.filter((m) => m !== "walk").map((m) => (
            <li key={m}>
              {MODE_SPECS[m].name}: {MODE_SPECS[m].note}
            </li>
          ))}
          <li>
            Chiều cao người là số giả định của chuyên đề Điểm mù (học sinh tiểu học – THCS), chưa có số nhân trắc học trẻ em Việt Nam. Vùng mù tính bằng hình
            học từ vị trí mắt tài xế và 2 gương chính (mức tối thiểu QCVN 09:2024/BGTVT Phụ lục C): người càng thấp, vùng tài xế không thấy càng rộng.
          </li>
          <li>Hình 3D chỉ là lớp vỏ: tốc độ, va chạm và vùng mù luôn tính theo bảng này, dù xe hiện bằng mô hình nào.</li>
        </ul>
      </div>
    </div>
  );
}
