// Bản 2D (SVG) của màn "Đặt đúng vị trí": dùng khi máy không có WebGL, máy yếu,
// hoặc khi thầy cô chiếu lên màn hình lớn cho cả lớp biểu quyết.

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { rectCorners, toWorld, type Vec2 } from "../../logic/geometry";
import { BLIND_ZONE_PARTS } from "../../logic/blindZone";
import { TRACTOR_RECT, TRAILER_RECT, tractorFrame, trailerFrame, type TruckState } from "../../logic/truck";
import { CROSSWALK, LANE, QUADRANTS, quadrantPolygon, ROAD_EXTENT, ROAD_HALF, SIDEWALK, STOP_LINE, STOP_LINE_WIDTH, TRAFFIC_LIGHT_NB } from "../../logic/world";
import { frameFor, playbackAt, tracesFor, type Phase, type PreparedScenario } from "./logic";

interface Props {
  prepared: PreparedScenario;
  phase: Phase;
  selected: string | null;
  onSelect: (slotId: string) => void;
  onPlaybackDone: (hit: boolean) => void;
  skipRef: RefObject<boolean>;
}

const pts = (list: Vec2[]) => list.map((p) => `${p.x.toFixed(2)},${(-p.y).toFixed(2)}`).join(" ");

export function DungViTriBoard({ prepared, phase, selected, onSelect, onPlaybackDone, skipRef }: Props) {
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
  const blinkLeft = scenario.signal === "left" || scenario.signal === "reverse";
  const blinkRight = scenario.signal === "right" || scenario.signal === "reverse";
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
      aria-label={`Sơ đồ ngã tư nhìn từ trên xuống: ${scenario.title}`}
    >
      {/* Nền: đường, vỉa hè, đất */}
      <rect x={-ROAD_EXTENT} y={-ROAD_EXTENT} width={ROAD_EXTENT * 2} height={ROAD_EXTENT * 2} fill="#4A5160" />
      {QUADRANTS.map(([sx, sy]) => (
        <g key={`${sx}${sy}`}>
          <polygon points={pts(quadrantPolygon(sx, sy, 0))} fill="#D6D1C4" />
          <polygon points={pts(quadrantPolygon(sx, sy, SIDEWALK))} fill="#CFE3B0" />
        </g>
      ))}
      {/* Vạch kẻ */}
      <g stroke="#FFC20E" strokeWidth="0.12">
        {[-0.15, 0.15].map((o) => (
          <g key={o}>
            <line x1={o} y1={STOP_LINE} x2={o} y2={ROAD_EXTENT} />
            <line x1={o} y1={-STOP_LINE} x2={o} y2={-ROAD_EXTENT} />
            <line x1={STOP_LINE} y1={o} x2={ROAD_EXTENT} y2={o} />
            <line x1={-STOP_LINE} y1={o} x2={-ROAD_EXTENT} y2={o} />
          </g>
        ))}
      </g>
      <g stroke="#F5F5F0" strokeWidth="0.15" strokeDasharray="3 3">
        {[-LANE, LANE].map((o) => (
          <g key={o}>
            <line x1={o} y1={STOP_LINE} x2={o} y2={ROAD_EXTENT} />
            <line x1={o} y1={-STOP_LINE} x2={o} y2={-ROAD_EXTENT} />
            <line x1={STOP_LINE} y1={o} x2={ROAD_EXTENT} y2={o} />
            <line x1={-STOP_LINE} y1={o} x2={-ROAD_EXTENT} y2={o} />
          </g>
        ))}
      </g>
      <g fill="#F5F5F0">
        <rect x={0} y={STOP_LINE - STOP_LINE_WIDTH / 2} width={ROAD_HALF} height={STOP_LINE_WIDTH} />
        {Array.from({ length: 14 }, (_, k) => (
          <rect key={k} x={-ROAD_HALF + 0.25 + k} y={CROSSWALK.far} width={0.5} height={CROSSWALK.near - CROSSWALK.far} />
        ))}
      </g>
      {lightColor && <circle cx={TRAFFIC_LIGHT_NB.x} cy={-TRAFFIC_LIGHT_NB.y} r={0.9} fill={lightColor} stroke="#1F2A44" strokeWidth="0.3" />}

      {/* Vùng mù */}
      {showZones &&
        BLIND_ZONE_PARTS.map((p, i) => (
          <polygon
            key={i}
            points={pts(p.polygon.map((q) => toWorld(q, p.body === "tractor" ? tf : rf)))}
            fill="#E5383B"
            fillOpacity={0.45}
            stroke="#FF8F90"
            strokeWidth={0.12}
          />
        ))}

      {/* Vệt quét khi rẽ */}
      {traces && (
        <>
          <polyline points={pts(traces.front)} fill="none" stroke="#FFC20E" strokeWidth={0.35} strokeLinecap="round" />
          <polyline points={pts(traces.rear)} fill="none" stroke="#E5383B" strokeWidth={0.35} strokeLinecap="round" />
        </>
      )}

      {/* Xe container */}
      <polygon points={pts(rectCorners(TRAILER_RECT).map((c) => toWorld(c, rf)))} fill="#2D6CDF" stroke="#1F2A44" strokeWidth={0.15} />
      <polygon points={pts(rectCorners(TRACTOR_RECT).map((c) => toWorld(c, tf)))} fill="#2B3448" stroke="#1F2A44" strokeWidth={0.15} />
      <polygon
        points={pts([
          { u: -1.25, v: 0 },
          { u: 1.25, v: 0 },
          { u: 1.25, v: -2.4 },
          { u: -1.25, v: -2.4 },
        ].map((c) => toWorld(c, tf)))}
        fill="#FFC20E"
        stroke="#1F2A44"
        strokeWidth={0.15}
      />
      {blinkLeft && <circle className="motion-safe:animate-blink" cx={toWorld({ u: -1.25, v: 0 }, tf).x} cy={-toWorld({ u: -1.25, v: 0 }, tf).y} r={0.4} fill="#FF9F1C" />}
      {blinkRight && <circle className="motion-safe:animate-blink" cx={toWorld({ u: 1.25, v: 0 }, tf).x} cy={-toWorld({ u: 1.25, v: 0 }, tf).y} r={0.4} fill="#FF9F1C" />}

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
            aria-label={`Vị trí ${i + 1}: ${slot.label}`}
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
