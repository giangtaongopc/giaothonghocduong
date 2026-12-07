// "Vì sao cabin càng cao, vùng mù phía trước càng dài?" – mặt cắt đầu xe nhìn ngang: tia nhìn từ mắt tài xế đi sát
// mép dưới kính chắn gió, mọi thứ thấp hơn tia này bị đầu xe che. Học sinh chọn xe + kéo chiều cao của mình để thấy
// mình bị khuất tới đâu. Tính bằng hai tam giác đồng dạng (frontHiddenDistance – cùng hàm với phần còn lại của web).

import { useId, useState } from "react";
import { BIG_VEHICLES, frontHiddenDistance, groundHiddenDistance, type BigVehicleId } from "@/game/logic/bigVehicles";
import { VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { VehiclePickerTabs } from "./BlindSpotExplorer";
import { useTx } from "@/i18n/tx";
import { num } from "@/i18n";
import { Rich } from "@/i18n/Rich";

const INK = "#1F2A44";
/** Màu thân xe trên mặt cắt (giống mô hình 3D). */
const BODY: Record<BigVehicleId, string> = {
  container: "#FFC20E",
  "xe-tai": "#F4F5F2",
  "xe-tron-be-tong": "#F4F5F2",
  "xe-bon-xang-dau": "#F4F5F2",
  "xe-buyt": "#FFC20E",
  "xe-giuong-nam": "#1E6FD9",
};

const X0 = -3.6;
const X1 = 8.4;
const TOP = 4.6;
const fmt = (n: number, d = 1) => num(n, d);

/** Một bạn học sinh cao h (m) đứng tại x – vẽ đơn giản: thân + đầu. */
function Kid({ x, h, color }: { x: number; h: number; color: string }) {
  const head = 0.13;
  return (
    <g>
      <rect x={x - 0.17} y={TOP - (h - 2 * head)} width={0.34} height={h - 2 * head} rx={0.12} fill={color} stroke={INK} strokeWidth={0.04} />
      <circle cx={x} cy={TOP - h + head} r={head} fill="#F2C49B" stroke={INK} strokeWidth={0.04} />
    </g>
  );
}

export function FrontZoneExplainer() {
  const [id, setId] = useState<BigVehicleId>("xe-tron-be-tong");
  const [h, setH] = useState(1.5);
  const sliderId = useId();
  const v = BIG_VEHICLES[id];
  const tx = useTx("diemMu");
  const phrase = tx(VEHICLE_CONTENT[id].phrase);
  const d = frontHiddenDistance(v, h);
  const ground = groundHiddenDistance(v);
  const { eye, glass } = v;
  const slope = (eye.h - glass.h) / (eye.back - glass.back);
  const lineAt = (x: number) => eye.h - slope * (x + eye.back); // độ cao tia nhìn tại x (m trước cản trước)
  const Y = (height: number) => TOP - height;
  // Mặt cắt đầu xe: mặt trước thẳng đứng tới mép kính, kính hơi ngả, nóc cabin
  const top = v.cabTop;
  const cab = `M0 ${Y(0.3)} V${Y(glass.h)} H${-glass.back} L${-glass.back - 0.14} ${Y(top - 0.12)} Q${-glass.back - 0.16} ${Y(top)} ${-glass.back - 0.45} ${Y(top)} H${X0} V${Y(0.3)} Z`;
  const hiddenEnd = Math.min(ground, X1);
  const wheelX = v.frontAxle;
  const wheelR = id === "xe-tai" || id === "xe-buyt" ? 0.42 : 0.52;

  return (
    <div className="grid gap-6">
      <VehiclePickerTabs value={id} onChange={setId} theme="light" idPrefix="cat-ngang" />
      <div id="cat-ngang-panel" role="tabpanel" aria-labelledby={`cat-ngang-tab-${id}`} className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <figure className="card-soft overflow-hidden p-3">
          <svg
            viewBox={`${X0} -0.2 ${X1 - X0} ${TOP + 0.75}`}
            className="h-auto w-full"
            role="img"
            aria-label={tx(
              "Mặt cắt đầu {xe} nhìn ngang: tia nhìn của tài xế đi sát mép dưới kính chắn gió; bạn cao {h} mét đứng gần hơn {d} mét trước mũi xe thì bị khuất",
              { xe: phrase, h: fmt(h, 2), d: fmt(d) },
            )}
          >
            <rect x={X0} y={-0.2} width={X1 - X0} height={TOP + 0.2} fill="#E3F0F8" />
            <rect x={X0} y={TOP} width={X1 - X0} height={0.55} fill="#4A5160" />
            {/* Vùng khuất: dưới tia nhìn, trước mũi xe */}
            <polygon
              points={`0,${Y(0)} 0,${Y(Math.max(0, lineAt(0)))} ${hiddenEnd},${Y(Math.max(0, lineAt(hiddenEnd)))} ${hiddenEnd},${Y(0)}`}
              fill="#E5383B"
              opacity={0.3}
            />
            {/* Đầu xe */}
            <path d={cab} fill={BODY[id]} stroke={INK} strokeWidth={0.06} strokeLinejoin="round" />
            <line
              x1={-glass.back}
              y1={Y(glass.h)}
              x2={-glass.back - 0.14}
              y2={Y(top - 0.2)}
              stroke={INK}
              strokeWidth={0.14}
              strokeLinecap="round"
              opacity={0.85}
            />
            <circle cx={wheelX} cy={Y(wheelR)} r={wheelR} fill={INK} />
            <circle cx={wheelX} cy={Y(wheelR)} r={wheelR * 0.45} fill="#C9CED8" />
            {/* Tia nhìn sát mép kính */}
            <line x1={-eye.back} y1={Y(eye.h)} x2={X1} y2={Y(lineAt(X1))} stroke={INK} strokeWidth={0.05} strokeDasharray="0.18 0.12" />
            <circle cx={-eye.back} cy={Y(eye.h)} r={0.11} fill="#fff" stroke={INK} strokeWidth={0.05} />
            <circle cx={-glass.back} cy={Y(glass.h)} r={0.07} fill="#E5383B" />
            <text x={-eye.back - 0.15} y={Y(eye.h) - 0.25} fontSize={0.26} fontWeight={700} textAnchor="end" fill={INK}>
              {tx("Mắt tài xế")}
            </text>
            {/* Bạn học sinh: một bạn bị khuất (nếu có), một bạn vừa ra khỏi vùng khuất */}
            {d >= 0.9 && <Kid x={d * 0.45} h={h} color="#E5383B" />}
            {d + 0.45 < X1 - 0.3 && <Kid x={Math.max(0.45, d + 0.45)} h={h} color="#2BA84A" />}
            {d > 0.05 && (
              <g>
                <line x1={0} x2={d} y1={TOP + 0.42} y2={TOP + 0.42} stroke="#fff" strokeWidth={0.05} />
                <line x1={0} x2={0} y1={TOP + 0.33} y2={TOP + 0.51} stroke="#fff" strokeWidth={0.05} />
                <line x1={d} x2={d} y1={TOP + 0.33} y2={TOP + 0.51} stroke="#fff" strokeWidth={0.05} />
                <text x={d / 2} y={TOP + 0.3} fontSize={0.2} fontWeight={800} textAnchor="middle" fill="#fff">
                  {fmt(d)} m
                </text>
              </g>
            )}
          </svg>
          <figcaption className="mt-2 flex flex-wrap gap-4 px-1 text-sm font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-5 rounded bg-danger/40" aria-hidden /> {tx("Vùng tài xế không thấy")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-6 border-t-2 border-dashed border-ink" aria-hidden /> {tx("Tia nhìn sát mép dưới kính chắn gió")}
            </span>
          </figcaption>
        </figure>

        <div>
          <label htmlFor={sliderId} className="block text-lg font-bold">
            {tx("Chiều cao của bạn: {h} m", { h: fmt(h, 2) })}
          </label>
          <p className="text-sm text-muted">{tx("Tính tới đỉnh đầu (đi bộ) hoặc đỉnh mũ bảo hiểm (ngồi trên xe).")}</p>
          <input
            id={sliderId}
            type="range"
            min={1}
            max={1.8}
            step={0.05}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
            aria-valuetext={tx("{h} mét", { h: fmt(h, 2) })}
            className="mt-1 h-11 w-full cursor-pointer accent-[#FFC20E]"
          />
          <div className="mt-5 rounded-[var(--radius-card)] border-2 border-line bg-white p-5" aria-live="polite">
            {d > 0.05 ? (
              <>
                <p className="text-3xl font-extrabold text-danger-ink">≈ {fmt(d)} m</p>
                <p className="mt-2 text-[17px]">
                  <Rich
                    text={tx("Đứng trước mũi {xe} gần hơn khoảng {d} m là tài xế <b>không nhìn thấy bạn</b> qua kính chắn gió.", { xe: phrase, d: fmt(d) })}
                  />
                </p>
              </>
            ) : (
              <>
                <p className="text-3xl font-extrabold text-safe-ink">{tx("Thấy được đầu bạn")}</p>
                <p className="mt-2 text-[17px]">
                  {tx("Bạn cao hơn tia nhìn sát mép kính của {xe}. Nhưng một bạn thấp hơn, hay một bạn đang cúi nhặt đồ sát đầu xe, vẫn có thể bị khuất.", {
                    xe: phrase,
                  })}
                </p>
              </>
            )}
          </div>
          <p className="mt-4 text-[17px] leading-relaxed">
            <Rich
              text={tx(
                "Mắt tài xế càng cao, tia nhìn qua mép kính càng chúc xuống xa phía trước – vùng khuất càng dài. Đây chính là <b>hai tam giác đồng dạng</b> trong môn Toán lớp 8!",
              )}
            />
          </p>
          <details className="mt-3 rounded-2xl bg-cream p-4">
            <summary className="cursor-pointer font-bold">{tx("Xem cách tính")}</summary>
            <p className="mt-2 text-[15px] leading-relaxed">
              <Rich
                text={tx(
                  "Mắt tài xế cao <b>{mat} m</b>, lùi sau mũi xe <b>{matLui} m</b>; mép dưới kính cao <b>{kinh} m</b>, lùi <b>{kinhLui} m</b>. Cứ đi về phía trước 1 m, tia nhìn hạ thấp {doc} m. Để hạ từ tầm mắt xuống ngang đầu bạn ({h} m) cần đi ({mat} − {h}) : {doc} ≈ {tuMat} m tính từ mắt, tức khoảng {tuMui} m tính từ mũi xe.",
                  {
                    mat: fmt(eye.h, 2),
                    matLui: fmt(eye.back, 2),
                    kinh: fmt(glass.h, 2),
                    kinhLui: fmt(glass.back, 2),
                    doc: fmt(slope, 2),
                    h: fmt(h, 2),
                    tuMat: fmt((eye.h - h) / slope),
                    tuMui: fmt(Math.max(0, (eye.h - h) / slope - eye.back)),
                  },
                )}
              />
            </p>
          </details>
          <p className="mt-3 text-sm text-muted">
            {tx(
              "Số đo mắt tài xế và mép kính là ước lượng minh hoạ cho từng loại xe; xe thật khác nhau theo đời xe, ghế ngồi và gương nhìn phía trước (nếu có).",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
