// Màn mở đầu "nhìn từ vệ tinh" của Hành trình đến trường: kết nối vệ tinh → bản đồ toàn thành phố hiện dần → giới thiệu
// (vòng 10 km, trường đích, nhiệm vụ) → tâm ngắm dò tìm và khoá vào NHÀ EM (ngẫu nhiên) → lao xuống điểm xuất phát.
// Vẽ bằng Canvas 2D từ dữ liệu sẵn có (graph.json đường phố + overview.json mặt nước / cây xanh) – bản đồ tự vẽ, không
// dùng ảnh vệ tinh thật. Sau khi xong, khung hình cuối giữ lại làm nền cho màn chọn cách đi.

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/webgl";
import type { RoadGraph } from "../route";
import type { HomeSpot, JourneyWorld } from "../session";

interface Overview {
  radius: number;
  water: { o: [number, number][]; h?: [number, number][][] }[];
  green: { o: [number, number][]; h?: [number, number][][] }[];
}

const MAJOR = new Set(["motorway", "trunk", "primary", "secondary", "motorway_link", "trunk_link", "primary_link", "secondary_link"]);
const MID = new Set(["tertiary", "tertiary_link", "unclassified"]);

/** Các mốc thời gian (giây). short: bỏ phần giới thiệu (lượt chơi lại). */
function timeline(short: boolean) {
  const o = short ? -6.2 : 0;
  return {
    fadeIn: 0,
    fit: short ? 0.8 : 2.4,
    info: [2.6, 3.9, 5.2].map((t) => t + o),
    scan: 6.6 + o,
    lock: 8.8 + o,
    dive: 9.6 + o,
    done: 12.0 + o,
  };
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, t)));

/** Vẽ sẵn cả vùng vào ảnh tĩnh (dùng khi nhìn xa). */
function renderBase(g: RoadGraph, ov: Overview, size: number, R: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d")!;
  const k = size / (2 * R);
  const tx = (v: number) => size / 2 + v * k;
  const ty = (v: number) => size / 2 - v * k;
  x.fillStyle = "#EDE6D6";
  x.beginPath();
  x.arc(size / 2, size / 2, R * k, 0, Math.PI * 2);
  x.fill();
  // chỉ vẽ trong vòng bản đồ (đường ra ngoài vòng bị cắt gọn)
  x.save();
  x.clip();
  const polys = (list: Overview["water"], color: string) => {
    x.fillStyle = color;
    for (const p of list) {
      x.beginPath();
      for (const ring of [p.o, ...(p.h ?? [])]) ring.forEach(([px, py], i) => (i ? x.lineTo(tx(px), ty(py)) : x.moveTo(tx(px), ty(py))));
      x.fill("evenodd");
    }
  };
  polys(ov.green, "#B5D69B");
  polys(ov.water, "#7CCFE0");
  const roads = (filter: (c: string) => boolean, width: number, color: string) => {
    x.strokeStyle = color;
    x.lineWidth = width;
    x.lineCap = "round";
    x.beginPath();
    for (let e = 0; e < g.eu.length; e++) {
      if (!filter(g.classes[g.ecls[e]])) continue;
      const u = g.eu[e];
      const v = g.ev[e];
      x.moveTo(tx(g.xs[u]), ty(g.ys[u]));
      for (const q of g.egeo[e] ?? []) x.lineTo(tx(q.x), ty(q.y));
      x.lineTo(tx(g.xs[v]), ty(g.ys[v]));
    }
    x.stroke();
  };
  roads((c) => !MAJOR.has(c) && !MID.has(c), Math.max(0.5, size / 4000), "rgba(255,255,255,0.85)");
  roads((c) => MID.has(c), Math.max(0.8, size / 2600), "#FFFFFF");
  roads((c) => MAJOR.has(c), Math.max(1.4, size / 1500), "#F6D27A");
  x.restore();
  return c;
}

export function IntroSatellite({
  world,
  seed,
  short,
  onHome,
  onDone,
  onError,
}: {
  world: JourneyWorld;
  seed: number;
  /** Lượt chơi lại: bỏ phần giới thiệu, vào thẳng phần chọn nhà. */
  short: boolean;
  onHome?: (h: HomeSpot) => void;
  onDone: (h: HomeSpot) => void;
  onError: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [caption, setCaption] = useState<{ title: string; lines: string[] }>({ title: "Đang kết nối vệ tinh…", lines: [] });
  const [finished, setFinished] = useState(false);
  const skip = useRef(false);

  useEffect(() => {
    let alive = true;
    let raf = 0;
    const reduce = prefersReducedMotion();
    const T = timeline(short || reduce);
    (async () => {
      const [g, ov, home] = await Promise.all([
        world.loadGraph(),
        fetch("/journey/tdn/overview.json").then((r) => r.json() as Promise<Overview>),
        world.pickStartHome(seed),
      ]);
      if (!alive) return;
      if (!home) {
        onError();
        return;
      }
      onHome?.(home);
      const R = ov.radius;
      const base = renderBase(g, ov, 2400, R);
      const gate = world.gate;
      const homeKm = (home.walkM / 1000).toFixed(1).replace(".", ",");
      // điểm dò ngẫu nhiên trước khi khoá vào nhà (theo hạt giống)
      let s = seed >>> 0 || 1;
      const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
      const hops = Array.from({ length: 6 }, () => {
        const r = Math.sqrt(0.05 + rnd() * 0.75) * R;
        const a = rnd() * Math.PI * 2;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r };
      });
      const t0 = performance.now();
      let lastCap = "";

      const draw = () => {
        if (!alive) return;
        const cv = canvas.current;
        if (!cv) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const W = cv.clientWidth;
        const H = cv.clientHeight;
        if (cv.width !== Math.round(W * dpr)) {
          cv.width = Math.round(W * dpr);
          cv.height = Math.round(H * dpr);
        }
        const x = cv.getContext("2d")!;
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
        const t = skip.current ? T.done : (performance.now() - t0) / 1000;

        // ---- camera: tâm + tỉ lệ (px / m) ----
        const fit = (Math.min(W, H) * 0.86) / (2 * R);
        let cx = 0;
        let cy = 0;
        let scale: number;
        if (t < T.fit) scale = fit * (0.35 + 0.65 * easeOutExpo(t / Math.max(0.01, T.fit)));
        else scale = fit;
        // dò tìm: tâm ngắm nhảy các điểm, rồi khoá vào nhà
        let aim = { x: gate.x, y: gate.y };
        if (t >= T.scan) {
          const k = Math.min(hops.length, Math.floor((t - T.scan) / ((T.lock - T.scan) / hops.length)));
          aim = t >= T.lock ? { x: home.x, y: home.y } : hops[k];
        }
        // lao xuống nhà
        const finalScale = Math.min(W, H) / 700;
        if (t >= T.dive) {
          const k = ease((t - T.dive) / (T.done - T.dive));
          scale = fit * Math.pow(finalScale / fit, k);
          cx = home.x * k;
          cy = home.y * k;
        }
        const sx = (v: number) => W / 2 + (v - cx) * scale;
        const sy = (v: number) => H / 2 - (v - cy) * scale;

        // ---- nền tối "không gian" + bản đồ ----
        x.fillStyle = "#0E1A2B";
        x.fillRect(0, 0, W, H);
        const alpha = ease(t / 0.9);
        x.globalAlpha = alpha;
        const bs = (2 * R * scale) / base.width;
        x.imageSmoothingEnabled = true;
        x.drawImage(base, sx(-R), sy(R), base.width * bs, base.height * bs);
        // gần: vẽ thêm đường chi tiết theo vector (chỉ phần trong khung nhìn)
        if (scale > fit * 6) {
          const a2 = Math.min(1, (scale / fit - 6) / 10);
          const vx0 = cx - W / 2 / scale;
          const vx1 = cx + W / 2 / scale;
          const vy0 = cy - H / 2 / scale;
          const vy1 = cy + H / 2 / scale;
          x.globalAlpha = alpha * a2;
          x.lineCap = "round";
          x.lineJoin = "round";
          for (const [w, col, test] of [
            [9, "#C9C2B0", () => true],
            [6.5, "#FFFFFF", () => true],
            [7, "#F6D27A", (c: string) => MAJOR.has(c)],
          ] as [number, string, (c: string) => boolean][]) {
            x.strokeStyle = col;
            x.lineWidth = Math.max(1, (w * scale) / 3);
            x.beginPath();
            for (let e = 0; e < g.eu.length; e++) {
              const u = g.eu[e];
              const v = g.ev[e];
              const ux = g.xs[u];
              const uy = g.ys[u];
              if ((ux < vx0 - 300 || ux > vx1 + 300 || uy < vy0 - 300 || uy > vy1 + 300) && (g.xs[v] < vx0 || g.xs[v] > vx1 || g.ys[v] < vy0 || g.ys[v] > vy1))
                continue;
              if (!test(g.classes[g.ecls[e]])) continue;
              x.moveTo(sx(ux), sy(uy));
              for (const q of g.egeo[e] ?? []) x.lineTo(sx(q.x), sy(q.y));
              x.lineTo(sx(g.xs[v]), sy(g.ys[v]));
            }
            x.stroke();
          }
        }
        x.globalAlpha = 1;

        // ---- vòng 10 km + trường ----
        const infoOn = t >= T.info[0];
        if (infoOn && t < T.dive + 0.6) {
          x.setLineDash([10, 8]);
          x.strokeStyle = "rgba(255,194,14,0.9)";
          x.lineWidth = 2;
          x.beginPath();
          x.arc(sx(0), sy(0), R * scale, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ease((t - T.info[0]) / 1.2));
          x.stroke();
          x.setLineDash([]);
        }
        const pulse = 0.5 + 0.5 * Math.sin(t * 5);
        if (t >= T.info[1] || t >= T.scan) {
          x.fillStyle = `rgba(255,194,14,${0.25 + 0.25 * pulse})`;
          x.beginPath();
          x.arc(sx(gate.x), sy(gate.y), 16 + 8 * pulse, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = "#FFC20E";
          x.strokeStyle = "#0E1A2B";
          x.lineWidth = 2;
          x.beginPath();
          x.arc(sx(gate.x), sy(gate.y), 7, 0, Math.PI * 2);
          x.fill();
          x.stroke();
          if (t < T.dive + 0.4) label(x, sx(gate.x), sy(gate.y) - 16, world.schoolName, "#FFC20E");
        }
        // ---- tâm ngắm dò tìm / khoá nhà ----
        if (t >= T.scan) {
          const locked = t >= T.lock;
          const ax = sx(aim.x);
          const ay = sy(aim.y);
          const r = locked ? 22 - 8 * ease((t - T.lock) / 0.4) : 26;
          x.strokeStyle = locked ? "#FF5A4E" : "#7CF0FF";
          x.lineWidth = 2.5;
          x.beginPath();
          x.arc(ax, ay, r, 0, Math.PI * 2);
          x.stroke();
          for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2;
            x.beginPath();
            x.moveTo(ax + Math.cos(a) * (r + 4), ay + Math.sin(a) * (r + 4));
            x.lineTo(ax + Math.cos(a) * (r + 14), ay + Math.sin(a) * (r + 14));
            x.stroke();
          }
          if (locked) {
            if (t < T.dive + 0.8) {
              x.setLineDash([6, 6]);
              x.strokeStyle = "rgba(255,90,78,0.8)";
              x.lineWidth = 2;
              x.beginPath();
              x.moveTo(ax, ay);
              x.lineTo(sx(gate.x), sy(gate.y));
              x.stroke();
              x.setLineDash([]);
            }
            x.fillStyle = "#FF5A4E";
            x.beginPath();
            x.arc(ax, ay, 6, 0, Math.PI * 2);
            x.fill();
            label(x, ax, ay - r - 18, `Nhà em · cách trường ${homeKm} km`, "#FF8A80");
          }
        }
        // ---- lớp "vệ tinh": lưới quét + viền tối ----
        const scanY = ((t * 0.25) % 1) * H;
        const grd = x.createLinearGradient(0, scanY - 60, 0, scanY);
        grd.addColorStop(0, "rgba(124,240,255,0)");
        grd.addColorStop(1, "rgba(124,240,255,0.10)");
        x.fillStyle = grd;
        x.fillRect(0, scanY - 60, W, 60);
        const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
        vg.addColorStop(0, "rgba(14,26,43,0)");
        vg.addColorStop(1, "rgba(14,26,43,0.75)");
        x.fillStyle = vg;
        x.fillRect(0, 0, W, H);

        // ---- chữ chú thích theo mốc ----
        let cap = { title: "Đang kết nối vệ tinh…", lines: [] as string[] };
        if (t >= T.fit) cap = { title: "Bản đồ thật · Thành phố Hồ Chí Minh", lines: [] };
        if (t >= T.info[0])
          cap = { title: "Bản đồ thật · Thành phố Hồ Chí Minh", lines: ["Vòng 10 km quanh trường – đường phố, sông, công viên lấy từ OpenStreetMap"] };
        if (t >= T.info[1]) cap = { ...cap, lines: [...cap.lines, `Điểm đến: ${world.schoolName}`] };
        if (t >= T.info[2]) cap = { ...cap, lines: [...cap.lines, "Nhiệm vụ: tới cổng trường an toàn, trước 7:00"] };
        if (t >= T.scan) cap = { title: "Đang tìm nhà của em…", lines: [] };
        if (t >= T.lock) cap = { title: "Đã tìm thấy nhà em!", lines: [`Cách trường ${homeKm} km theo đường đi bộ`] };
        if (t >= T.dive) cap = { title: "Hạ xuống điểm xuất phát…", lines: [`Cách trường ${homeKm} km theo đường đi bộ`] };
        const key = cap.title + cap.lines.join("|");
        if (key !== lastCap) {
          lastCap = key;
          setCaption(cap);
        }
        if (t >= T.done) {
          setFinished(true);
          onDone(home);
          return; // giữ khung hình cuối làm nền
        }
        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    })().catch(() => alive && onError());
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, seed, short]);

  return (
    <div className="absolute inset-0 bg-[#0E1A2B]">
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
      {!finished && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-center px-4">
            <div className="max-w-xl rounded-2xl bg-[#0E1A2B]/70 px-5 py-3 text-center text-white shadow-lg ring-1 ring-[#7CF0FF]/30" aria-live="polite">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7CF0FF]">My journey to school · Hành trình đến trường</p>
              <p className="mt-1 text-lg font-extrabold md:text-2xl">{caption.title}</p>
              {caption.lines.map((l) => (
                <p key={l} className="mt-1 text-sm md:text-base">
                  {l}
                </p>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => (skip.current = true)}
            className="absolute bottom-6 right-6 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-ink shadow"
          >
            Bỏ qua
          </button>
          <p className="pointer-events-none absolute bottom-2 left-3 text-[10px] text-white/60">Bản đồ tự vẽ · © OpenStreetMap contributors · Overture Maps</p>
        </>
      )}
    </div>
  );
}

function label(x: CanvasRenderingContext2D, px: number, py: number, text: string, color: string) {
  x.font = "bold 13px system-ui, sans-serif";
  const w = x.measureText(text).width + 16;
  x.fillStyle = "rgba(14,26,43,0.85)";
  x.beginPath();
  x.roundRect(px - w / 2, py - 20, w, 24, 12);
  x.fill();
  x.fillStyle = color;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(text, px, py - 8);
}
