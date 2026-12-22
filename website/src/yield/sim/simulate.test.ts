import { describe, expect, it } from "vitest";
import { sampleYieldScene } from "../../../supabase/functions/_shared/algo/yield/generate.ts";
import { CHUONG6 } from "../../../supabase/functions/_shared/algo/yield/chuong6.ts";
import type { Scene } from "../../../supabase/functions/_shared/algo/yield/scene.ts";
import { buildScene, generateSituation, lightKeysAt, type Level } from "../builderModel";
import { alongPath, arrowIndex, arrowPassed, arrowVertexCount, mapProgress, writeArrow } from "./arrow";
import { geoOf, pathOf, type Pt } from "./geo";
import { bodyAt, simulate, type SimResult, type Track } from "./simulate";

type Rect = { x: number; y: number; h: number; l: number; w: number };
/** Hai hình chữ nhật xoay có chồng lên nhau không (định lý trục tách). */
function overlap(a: Rect, b: Rect, shrink = 0.05): boolean {
  const corners = (r: Rect) => {
    const c = Math.cos(r.h);
    const s = Math.sin(r.h);
    const hl = r.l / 2 - shrink;
    const hw = r.w / 2 - shrink;
    return [
      [hl, hw],
      [hl, -hw],
      [-hl, -hw],
      [-hl, hw],
    ].map(([u, v]) => ({ x: r.x + u * c - v * s, y: r.y + u * s + v * c }));
  };
  const ca = corners(a);
  const cb = corners(b);
  for (const r of [a, b])
    for (const ang of [r.h, r.h + Math.PI / 2]) {
      const ax = { x: Math.cos(ang), y: Math.sin(ang) };
      const pa = ca.map((p) => p.x * ax.x + p.y * ax.y);
      const pb = cb.map((p) => p.x * ax.x + p.y * ax.y);
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
    }
  return true;
}
const rectOf = (tr: Track, s: number): Rect => {
  const b = bodyAt(tr, s);
  return { x: b.x, y: b.y, h: b.heading, l: tr.len, w: tr.width };
};

// SIM_N=2000 để chạy rộng hơn khi sửa động cơ
const N = Number(process.env.SIM_N ?? 400);
const SEEDS = Array.from({ length: N }, (_, i) => `sim-${i}`);
/** Tình huống của trang Tự dựng ngã tư (có đèn mũi tên, người điều khiển, xe của bạn). */
const builderScene = (code: string, level: Level) => {
  const g = generateSituation(code, level);
  const k = lightKeysAt(g.cfg, g.t);
  return buildScene(g.cfg, k.lightKey, k.arrowKey);
};
const scenes: { name: string; scene: Scene }[] = [
  ...SEEDS.map((sd) => ({ name: sd, scene: sampleYieldScene(sd, { minVehicles: 2, maxVehicles: 6 }) })),
  ...CHUONG6.map((c) => ({ name: `cau-${c.so}`, scene: c.scene })),
  ...(["de", "vua", "kho"] as const).flatMap((lv) =>
    Array.from({ length: Math.round(N / 4) }, (_, i) => ({ name: `dung-${lv}-${i}`, scene: builderScene(`sim${lv}${i}`, lv) })),
  ),
];
const runs: { name: string; scene: Scene; r: SimResult }[] = scenes.map((x) => ({ ...x, r: simulate(x.scene) }));
const ran = runs.filter((x) => x.r.status !== "khong-chay");

describe("Động cơ chạy – luật chạy được", { timeout: 120_000 }, () => {
  it("chạy được mọi cảnh luật xác định (không kẹt)", () => {
    const stuck = ran.filter((x) => x.r.status === "ket").map((x) => x.name);
    expect(stuck).toEqual([]);
    expect(ran.length).toBeGreaterThan(300);
  });

  it("luật không đủ xác định thì không chạy, có lý do", () => {
    for (const x of runs.filter((y) => y.r.solution.status !== "ok")) {
      expect(x.r.status).toBe("khong-chay");
      expect(x.r.reason.length).toBeGreaterThan(0);
      expect(x.r.tracks.every((t) => t.s.length === 1)).toBe(true);
    }
    const c568 = runs.find((x) => x.name === "cau-568")!;
    expect(c568.r.status).toBe("khong-chay");
  });

  it("xe luôn nằm trên mũi tên: đường chạy chứa nguyên các điểm mũi tên, theo đúng thứ tự", () => {
    for (const x of ran) {
      const g = geoOf(x.scene.kind);
      for (const v of x.scene.vehicles) {
        const tr = x.r.tracks.find((t) => t.id === v.id)!;
        const arrow = pathOf(x.scene, v, g);
        expect(tr.route.pts.slice(tr.arrowFrom, tr.arrowTo + 1)).toEqual(arrow);
      }
    }
  });

  it("mũi tên mất dần theo xe ở MỌI cảnh: chưa đi thì còn đủ, đi hết thì hết, tua lại thì hiện lại", () => {
    const area = (pts: Pt[], passed: number) => {
      const out = new Float32Array(arrowVertexCount(pts) * 3);
      writeArrow(pts, passed, out);
      const ix = arrowIndex(pts);
      let sum = 0;
      for (let i = 0; i < ix.length; i += 3) {
        const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3];
        sum += Math.abs((out[b] - out[a]) * (out[c + 2] - out[a + 2]) - (out[c] - out[a]) * (out[b + 2] - out[a + 2])) / 2;
      }
      return sum;
    };
    const bad: string[] = [];
    let gone = 0;
    for (const x of ran)
      for (const tr of x.r.tracks) {
        const pts = tr.route.pts.slice(tr.arrowFrom, tr.arrowTo + 1);
        const full = area(pts, 0);
        const at = (t: number) => area(pts, arrowPassed(tr, x.r.dt, t));
        if (Math.abs(at(0) - full) > 1e-3) bad.push(`${x.name} ${tr.id}: lúc đầu thiếu mũi tên`);
        let prev = full;
        for (let k = 1; k <= 20; k++) {
          const now = at((x.r.duration * k) / 20);
          if (now > prev + 1e-3) bad.push(`${x.name} ${tr.id}: mũi tên dài ra lại`);
          prev = now;
        }
        if (x.r.exitAt[tr.id] !== null) {
          gone++;
          if (prev > 1e-3) bad.push(`${x.name} ${tr.id}: đi hết mà mũi tên còn`);
          if (mapProgress(tr, x.r.dt, x.r.duration).along < 1) bad.push(`${x.name} ${tr.id}: bản đồ nhỏ còn mũi tên`);
        } else if (x.r.enterAt[tr.id] === null && Math.abs(prev - full) > 1e-3) bad.push(`${x.name} ${tr.id}: đứng chờ mà mất mũi tên`);
      }
    expect(bad.slice(0, 10)).toEqual([]);
    expect(gone).toBeGreaterThan(500);
    const mid = alongPath(
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
      ],
      0.75,
    );
    expect(mid.p).toEqual({ x: 10, y: 5 });
    expect(mid.rest).toEqual([
      { x: 10, y: 5 },
      { x: 10, y: 10 },
    ]);
  });

  it("không có hai xe chạm nhau ở bất kỳ khung nào", () => {
    const bad: string[] = [];
    for (const x of ran) {
      const n = Math.max(...x.r.tracks.map((t) => t.s.length));
      const T = x.r.tracks;
      for (let k = 0; k < n && bad.length < 10; k++)
        for (let i = 0; i < T.length; i++)
          for (let j = i + 1; j < T.length; j++) {
            const si = T[i].s[Math.min(k, T[i].s.length - 1)];
            const sj = T[j].s[Math.min(k, T[j].s.length - 1)];
            // xe đã chạy hết đường = đã ra khỏi cảnh (không vẽ nữa)
            if (si >= T[i].route.length - 1e-6 || sj >= T[j].route.length - 1e-6) continue;
            if (overlap(rectOf(T[i], si), rectOf(T[j], sj))) {
              bad.push(`${x.name} t=${(k * x.r.dt).toFixed(1)} ${T[i].id}-${T[j].id}`);
              i = T.length;
              k = n;
              break;
            }
          }
    }
    expect(bad).toEqual([]);
  });

  it("thứ tự đúng luật: xe phải nhường chỉ vào nút sau khi xe được đi trước đã vào", () => {
    const bad: string[] = [];
    for (const x of ran)
      for (const e of x.r.solution.edges) {
        if (e.rule === "HANG-CHO" || x.r.blocked.includes(e.go) || x.r.blocked.includes(e.yield)) continue;
        const a = x.r.enterAt[e.go];
        const b = x.r.enterAt[e.yield];
        if (a === null || b === null || !(a < b)) bad.push(`${x.name} ${e.go}→${e.yield} (${a}, ${b})`);
      }
    expect(bad).toEqual([]);
  });

  it("xe chờ tín hiệu không qua vạch; mọi xe khác đều đi hết", () => {
    for (const x of ran) {
      const waits = new Set(x.r.solution.waiting.map((w) => w.id));
      for (const v of x.scene.vehicles) {
        if (waits.has(v.id) || x.r.blocked.includes(v.id)) expect(x.r.enterAt[v.id]).toBeNull();
        else expect(x.r.exitAt[v.id]).not.toBeNull();
      }
    }
  });

  it("mỗi lần dừng đều có lý do; nhường đường / chờ tín hiệu có căn cứ luật; 'tránh' chỉ ở vạch, ghi rõ không phải luật", () => {
    const mid: string[] = [];
    let tranh = 0;
    for (const x of ran)
      for (const h of x.r.holds) {
        expect(h.text.length).toBeGreaterThan(0);
        if (h.kind === "nhuong" || h.kind === "cho-tin-hieu") expect(h.basis.length).toBeGreaterThan(0);
        if (h.kind !== "tranh") continue;
        tranh++;
        expect(h.basis).toEqual([]);
        expect(h.text).toContain("luật không bắt");
        const tr = x.r.tracks.find((t) => t.id === h.id)!;
        if (tr.s[Math.round(h.from / x.r.dt)] > tr.gate + 0.01) mid.push(`${x.name} ${h.id}←${h.by}`);
      }
    // xe dừng giữa nút vì một xe luật không bắt nhường = động cơ chạy sai → không được có
    expect(mid).toEqual([]);
    // "tránh" ở vạch: hai xe cùng lượt mà đường trên cảnh chạm nhau – hiếm (đo 13/12/2026: 32 lần / 20 cảnh / 439)
    expect(tranh).toBeLessThan(ran.length * 0.15);
  });

  it("xe chờ tín hiệu và xe phải nhường đều có quãng dừng ghi lý do", () => {
    for (const x of ran) {
      // xe đầu hàng: chờ tín hiệu; xe đứng sau trong hàng có thể dừng vì xe trước (cũng đang chờ)
      for (const w of x.r.solution.waiting) expect(x.r.holds.some((h) => h.id === w.id && (h.kind === "cho-tin-hieu" || h.kind === "hang-cho"))).toBe(true);
      // xe phải nhường đã tới sát vạch (≤ 4 m) khi xe được đi trước còn chưa vào nút → phải có quãng dừng ghi lý do
      for (const e of x.r.solution.edges) {
        if (e.rule === "HANG-CHO" || x.r.blocked.includes(e.go) || x.r.enterAt[e.yield] === null) continue;
        const tr = x.r.tracks.find((t) => t.id === e.yield)!;
        const k = Math.round(x.r.enterAt[e.go]! / x.r.dt) - 1;
        if (tr.s[Math.min(k, tr.s.length - 1)] >= tr.gate - 4) expect(x.r.holds.some((h) => h.id === e.yield)).toBe(true);
      }
    }
  });

  it("tất định: chạy lại cùng cảnh ra y hệt", () => {
    for (const x of ran.slice(0, 40)) expect(JSON.stringify(simulate(x.scene))).toBe(JSON.stringify(x.r));
  });
});

describe("Động cơ chạy – trường hợp riêng", () => {
  const cross = (vehicles: Scene["vehicles"]): Scene => ({
    kind: "nga-tu",
    arms: [
      { id: "dong", angle: 0 },
      { id: "bac", angle: 90 },
      { id: "tay", angle: 180 },
      { id: "nam", angle: 270 },
    ],
    vehicles,
  });

  it("xe đến từ bên phải đi trước: xe kia đứng chờ ở vạch, lý do có căn cứ luật", () => {
    // xe A từ Nam đi thẳng, xe B từ Đông đi thẳng: B ở bên phải A → A nhường
    const r = simulate(
      cross([
        { id: "a", kind: "xe-con", label: "Xe con (A)", arm: "nam", exit: "bac" },
        { id: "b", kind: "xe-tai", label: "Xe tải (B)", arm: "dong", exit: "tay" },
      ]),
    );
    expect(r.status).toBe("ok");
    expect(r.enterAt.b!).toBeLessThan(r.enterAt.a!);
    const h = r.holds.find((x) => x.id === "a" && x.kind === "nhuong")!;
    expect(h.by).toBe("b");
    expect(h.basis.length).toBeGreaterThan(0);
  });

  it("xe dài quay đầu trong nút: không cho chạy, nói rõ lý do", () => {
    const r = simulate(cross([{ id: "a", kind: "xe-khach", label: "Xe khách (A)", arm: "nam", exit: "nam" }]));
    expect(r.status).toBe("khong-chay");
    expect(r.reason[0]).toContain("quay đầu");
    expect(simulate(cross([{ id: "a", kind: "xe-con", label: "Xe con (A)", arm: "nam", exit: "nam" }])).status).toBe("ok");
  });

  it("xe ưu tiên đứng sau xe đang chờ đèn đỏ cùng làn: đứng chờ, có ghi chú phần chưa mô phỏng", () => {
    const sc: Scene = {
      ...cross([
        { id: "a", kind: "xe-con", label: "Xe con (A)", arm: "nam", exit: "bac", queue: 0 },
        { id: "b", kind: "xe-cuu-thuong", label: "Xe cứu thương (B)", arm: "nam", exit: "bac", queue: 1, emergency: "c" },
      ]),
    };
    const lit: Scene = { ...sc, arms: sc.arms.map((x) => ({ ...x, light: x.id === "nam" || x.id === "bac" ? "do" : "xanh" })) };
    const r = simulate(lit);
    expect(r.status).toBe("ok");
    expect(r.blocked).toEqual(["b"]);
    expect(r.notes[0]).toContain("chưa có bước tránh sang lề");
    expect(r.enterAt.b).toBeNull();
  });
});
