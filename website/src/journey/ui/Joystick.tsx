// Cần điều khiển ảo cho điện thoại / máy tính bảng: kéo lên = tiến, xuống = lùi / phanh, trái / phải = rẽ.

import { useRef, useState, type PointerEvent } from "react";
import type { PlayerInput } from "../player";

const R = 52;

export function Joystick({ input }: { input: { current: PlayerInput } }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);

  const update = (e: PointerEvent<HTMLDivElement>) => {
    const b = base.current?.getBoundingClientRect();
    if (!b) return;
    let x = e.clientX - (b.left + b.width / 2);
    let y = e.clientY - (b.top + b.height / 2);
    const d = Math.hypot(x, y);
    if (d > R) {
      x = (x / d) * R;
      y = (y / d) * R;
    }
    setKnob({ x, y });
    // vùng chết nhỏ ở giữa để đứng yên dễ
    const fx = Math.abs(x) < 8 ? 0 : x / R;
    const fy = Math.abs(y) < 8 ? 0 : -y / R;
    input.current = { ...input.current, fwd: fy, turn: fx, run: fy > 0.92 };
  };
  const end = () => {
    active.current = null;
    setKnob({ x: 0, y: 0 });
    input.current = { ...input.current, fwd: 0, turn: 0, run: false };
  };

  return (
    <div
      ref={base}
      role="application"
      aria-label="Cần điều khiển: kéo lên để đi, sang trái hoặc phải để rẽ"
      className="pointer-events-auto relative size-36 touch-none select-none rounded-full bg-ink/25 ring-2 ring-white/60 backdrop-blur-sm"
      onPointerDown={(e) => {
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => {
        if (active.current === e.pointerId) update(e);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="absolute left-1/2 top-1/2 size-16 rounded-full bg-white/90 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
