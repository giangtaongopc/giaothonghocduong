// Bản 2D (SVG) của màn "Đặt đúng vị trí": dùng khi máy không có WebGL, máy yếu,
// hoặc khi thầy cô chiếu lên màn hình lớn cho cả lớp biểu quyết.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { toWorld } from "../../logic/geometry";
import { BLIND_ZONE_PARTS } from "../../logic/blindZone";
import { tractorFrame, trailerFrame, type TruckState } from "../../logic/truck";
import { RoadBase2D, svgPoints as pts, Truck2D } from "../../components/Road2D";
import { frameFor, playbackAt, tracesFor, type Phase, type PreparedScenario } from "./logic";
import { useLevelText } from "../levelText";

interface Props {
  prepared: PreparedScenario;
  phase: Phase;
  selected: string | null;
  onSelect: (slotId: string) => void;
  onPlaybackDone: (hit: boolean) => void;
  skipRef: RefObject<boolean>;
}

export function DungViTriBoard({ prepared, phase, selected, onSelect, onPlaybackDone, skipRef }: Props) {
  const lt = useLevelText();
  const tx = lt.tx;
  const [truck, setTruck] = useState<TruckState>(prepared.start);
  const fired = useRef(false);
  const scenario = prepared.scenario;

  useEffect(() => {
    if (phase === "choose") setTruck(prepared.start);
    if (phase === "feedback") setTruck(playbackAt(prepared, selected, Infinity).state);
    if (phase !== "animating") return;
    fired.current = false;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const tick = (now: number) => {
      t += skipRef.current ? 1000 : Math.min((now - last) / 1000, 0.1);
      last = now;
      const f = playbackAt(prepared, selected, t);
      setTruck(f.state);
      if (f.done) {
        if (!fired.current) {
          fired.current = true;
          onPlaybackDone(f.hit);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, prepared, selected, onPlaybackDone, skipRef]);

  const fr = useMemo(() => frameFor(prepared, 4), [prepared]);
  const traces = useMemo(() => (phase === "feedback" ? tracesFor(prepared, selected) : null), [phase, prepared, selected]);
  const tf = tractorFrame(truck);
  const rf = trailerFrame(truck);
  const showZones = phase !== "choose";
  const lightColor = !scenario.trafficLight ? null : phase === "choose" ? "#E5383B" : "#2BA84A";
  const hitSelected = phase === "feedback" && selected ? prepared.evaluations[selected].contactIndex >= 0 : false;

  function key(e: KeyboardEvent, id: string) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  }

  return (
    <svg
      viewBox={`${fr.minX} ${-fr.maxY} ${fr.maxX - fr.minX} ${fr.maxY - fr.minY}`}
      className="h-full w-full"
      role="group"
      aria-label={tx("Sơ đồ ngã tư nhìn từ trên xuống: {ten}", { ten: lt.heavy(scenario.title) })}
    >
      {/* Nền: đường, vỉa hè, đất, vạch kẻ, đèn */}
      <RoadBase2D light={lightColor} />

      {/* Vùng mù */}
      {/* một đường nhiều vòng, tô chẵn-lẻ: lỗ thủng (chỗ thấy được lọt trong vùng mù) tự để trống */}
      {showZones && (
        <path
          d={BLIND_ZONE_PARTS.map((p) => `M${pts(p.polygon.map((q) => toWorld(q, p.body === "tractor" ? tf : rf)))}Z`).join("")}
          fillRule="evenodd"
          fill="#E5383B"
          fillOpacity={0.45}
          stroke="#FF8F90"
          strokeWidth={0.12}
        />
      )}

      {/* Vệt quét khi rẽ */}
      {traces && (
        <>
          <polyline points={pts(traces.front)} fill="none" stroke="#FFC20E" strokeWidth={0.35} strokeLinecap="round" />
          <polyline points={pts(traces.rear)} fill="none" stroke="#E5383B" strokeWidth={0.35} strokeLinecap="round" />
        </>
      )}

      {/* Xe container */}
      <Truck2D state={truck} signal={scenario.signal} />

      {/* Các vị trí để chọn */}
      {scenario.slots.map((slot, i) => {
        const w = prepared.slotWorld[slot.id];
        const ev = prepared.evaluations[slot.id];
        const isSel = slot.id === selected;
        let fill = isSel ? "#FFC20E" : "#FFFFFF";
        if (phase === "feedback") fill = ev.safe ? "#1B7A35" : "#B42318";
        const text = phase === "feedback" ? "#FFFFFF" : "#1F2A44";
        return (
          <g
            key={slot.id}
            role="button"
            tabIndex={phase === "choose" ? 0 : -1}
            aria-label={tx("Vị trí {n}: {ten}", { n: i + 1, ten: lt.heavy(slot.label) })}
            aria-pressed={isSel}
            onClick={() => phase === "choose" && onSelect(slot.id)}
            onKeyDown={(e) => phase === "choose" && key(e, slot.id)}
            style={{ cursor: phase === "choose" ? "pointer" : "default" }}
          >
            {isSel ? (
              <>
                <circle cx={w.x} cy={-w.y} r={1.25} fill="none" stroke={fill} strokeWidth={0.35} />
                <circle cx={w.x} cy={-w.y - 2.3} r={0.85} fill={fill} stroke="#1F2A44" strokeWidth={0.18} />
                <text x={w.x} y={-w.y - 2.3 + 0.32} textAnchor="middle" fontSize="1.0" fontWeight="800" fill={text}>
                  {i + 1}
                </text>
              </>
            ) : (
              <>
                <circle cx={w.x} cy={-w.y} r={1.25} fill={fill} stroke="#1F2A44" strokeWidth={0.22} />
                <text x={w.x} y={-w.y + 0.45} textAnchor="middle" fontSize="1.3" fontWeight="800" fill={text}>
                  {i + 1}
                </text>
              </>
            )}
          </g>
        );
      })}

      {/* Xe đạp điện của bạn */}
      {selected && (
        <g
          transform={`translate(${prepared.slotWorld[selected].x} ${-prepared.slotWorld[selected].y}) rotate(${hitSelected ? 25 : 0})`}
          aria-hidden
          pointerEvents="none"
        >
          <rect x={-0.35} y={-0.85} width={0.7} height={1.7} rx={0.3} fill="#21A0C9" stroke="#1F2A44" strokeWidth={0.12} />
          <circle cx={0} cy={-0.15} r={0.32} fill="#FFC20E" stroke="#1F2A44" strokeWidth={0.1} />
        </g>
      )}
    </svg>
  );
}
