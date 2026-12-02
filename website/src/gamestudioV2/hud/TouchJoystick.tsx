import { useEffect, useRef, useState, type MutableRefObject } from "react";
import type { V2Input } from "../walkSim";

/** Có màn hình cảm ứng (điện thoại / máy tính bảng) – không dựa vào bề rộng màn hình để điện thoại xoay ngang vẫn có điều khiển. */
export function useTouchDevice(): boolean {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(pointer: coarse)");
    const update = () => setTouch(!!mq?.matches || (navigator.maxTouchPoints ?? 0) > 0);
    update();
    mq?.addEventListener?.("change", update);
    return () => mq?.removeEventListener?.("change", update);
  }, []);
  return touch;
}

const R = 54;

/**
 * Joystick ảo (V8.8 HUD): kéo lên = đi tới, kéo xuống = lùi, kéo ngang = quay. Ghi thẳng vào input ref (không render lại mỗi khung hình).
 * Vùng chạm ≥ 44 px, có nhãn trợ năng.
 */
export function TouchJoystick({ input }: { input: MutableRefObject<V2Input> }) {
  const knob = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);
  const set = (dx: number, dy: number) => {
    const l = Math.hypot(dx, dy);
    const k = l > R ? R / l : 1;
    const x = dx * k;
    const y = dy * k;
    if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`;
    const dead = (v: number) => (Math.abs(v) < 0.18 ? 0 : v);
    input.current = { forward: dead(-y / R), turn: dead(-x / R) };
  };
  const release = () => {
    active.current = null;
    set(0, 0);
  };
  useEffect(
    () => () => {
      input.current = { forward: 0, turn: 0 };
    },
    [input],
  );
  return (
    <div
      ref={base}
      role="application"
      aria-label="Cần điều khiển: kéo lên để đi tới, kéo sang hai bên để quay"
      className="pointer-events-auto fixed bottom-6 right-6 z-20 grid h-36 w-36 touch-none select-none place-items-center rounded-full border-2 border-white/70 bg-slate-950/45 shadow-2xl backdrop-blur"
      onPointerDown={(e) => {
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        const r = e.currentTarget.getBoundingClientRect();
        set(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      }}
      onPointerMove={(e) => {
        if (active.current !== e.pointerId) return;
        const r = e.currentTarget.getBoundingClientRect();
        set(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <span className="pointer-events-none absolute top-2 text-xs font-bold text-white/80">▲</span>
      <div ref={knob} className="pointer-events-none h-16 w-16 rounded-full border-2 border-white bg-amber-300/95 shadow-lg" />
    </div>
  );
}
