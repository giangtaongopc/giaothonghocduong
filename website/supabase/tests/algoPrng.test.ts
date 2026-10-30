// T0 – bộ sinh số có hạt giống (supabase/functions/_shared/algo/prng.ts): đúng thuật toán sfc32 (so với bản tính bằng
// BigInt), tất định, tách luồng, phân bố cơ bản (1e6 lần chọn lệch < 1%), ln / cos tự tính, bảng mã chuẩn giữa các môi
// trường chạy (golden.json – Deno và Chrome so cùng bảng: scripts/algo_golden.ts, scripts/algo-check.html).
import { describe, expect, it } from "vitest";
import { compareGolden } from "../functions/_shared/algo/golden";
import golden from "../functions/_shared/algo/golden.json";
import { AliasTable, cyrb128, detCos2Pi, detLn, detSin2Pi, hashHex, Rng, rngFor, sequenceDigest } from "../functions/_shared/algo/prng";

/** sfc32 tính bằng BigInt (độc lập với phép toán 32 bit của JS) – để đối chiếu. */
function sfc32Ref(seed: readonly [number, number, number, number], n: number, warmup = 12): number[] {
  const M = 0xffffffffn;
  let [a, b, c, d] = seed.map((x) => BigInt(x >>> 0));
  const next = () => {
    const t = (a + b + d) & M;
    d = (d + 1n) & M;
    a = (b ^ (b >> 9n)) & M;
    b = (c + (c << 3n)) & M;
    c = ((c << 21n) | (c >> 11n)) & M;
    c = (c + t) & M;
    return Number(t);
  };
  for (let i = 0; i < warmup; i++) next();
  return Array.from({ length: n }, next);
}

describe("bộ sinh số sfc32 + cyrb128", () => {
  it("khớp bản tham chiếu BigInt (1.000 số)", () => {
    const st = cyrb128("2026|kiem-tra");
    const r = new Rng(st);
    expect(Array.from({ length: 1000 }, () => r.u32())).toEqual(sfc32Ref(st, 1000));
  });

  it("cùng hạt giống → cùng dãy; khác luồng → khác dãy", () => {
    expect(sequenceDigest(42, "a", 5000)).toBe(sequenceDigest(42, "a", 5000));
    expect(sequenceDigest(42, "a", 5000)).not.toBe(sequenceDigest(42, "b", 5000));
    expect(sequenceDigest(42, "a", 5000)).not.toBe(sequenceDigest(43, "a", 5000));
    expect(hashHex("x")).toMatch(/^[0-9a-f]{32}$/);
  });

  it("tách luồng: rút thêm số ở luồng này không làm lệch luồng khác", () => {
    const a1 = rngFor(9, "dia-hinh");
    const b1 = rngFor(9, "moi-truong");
    const first = [a1.u32(), b1.u32(), b1.u32()];
    const a2 = rngFor(9, "dia-hinh");
    for (let i = 0; i < 50; i++) a2.u32();
    const b2 = rngFor(9, "moi-truong");
    expect([first[0], b2.u32(), b2.u32()]).toEqual(first);
  });

  it("hạt giống số phải là số nguyên 32 bit không dấu", () => {
    expect(() => rngFor(-1, "x")).toThrow();
    expect(() => rngFor(2 ** 32, "x")).toThrow();
    expect(() => rngFor(1.5, "x")).toThrow();
  });
});

describe("hàm lấy mẫu – phân bố cơ bản (1e6 lần, lệch < 1%)", () => {
  it("int(10) đều", () => {
    const r = rngFor(1, "deu");
    const n = new Array<number>(10).fill(0);
    for (let i = 0; i < 1e6; i++) n[r.int(10)]++;
    for (const c of n) expect(Math.abs(c - 1e5) / 1e5).toBeLessThan(0.01);
  });

  it("chọn theo trọng số (tìm nhị phân): đúng tỉ lệ, trọng số 0 không bao giờ ra", () => {
    const r = rngFor(2, "trong-so");
    const w = [1, 2, 0, 3];
    const n = [0, 0, 0, 0];
    for (let i = 0; i < 1e6; i++) n[r.weightedIndex(w)]++;
    expect(n[2]).toBe(0);
    for (const i of [0, 1, 3]) expect(Math.abs(n[i] / 1e6 - w[i] / 6) / (w[i] / 6)).toBeLessThan(0.01);
  });

  it("bảng alias (> 64 phần tử): kiểm định khi bình phương đạt", () => {
    const w = Array.from({ length: 100 }, (_, i) => 1 + (i % 7));
    const total = w.reduce((a, b) => a + b, 0);
    const table = new AliasTable(w);
    const r = rngFor(3, "alias");
    const n = new Array<number>(100).fill(0);
    for (let i = 0; i < 1e6; i++) n[table.sample(r)]++;
    let chi = 0;
    for (let i = 0; i < 100; i++) {
      const e = (1e6 * w[i]) / total;
      chi += ((n[i] - e) * (n[i] - e)) / e;
    }
    // df = 99, mức 0,001 → 148,2
    expect(chi).toBeLessThan(148.2);
    // weightedIndex tự dùng bảng alias khi > 64 phần tử
    expect(rngFor(4, "x").weightedIndex(w)).toBeGreaterThanOrEqual(0);
  });

  it("Fisher–Yates: hoán vị đúng, phần tử đầu đều", () => {
    const r = rngFor(5, "xao");
    const first = new Array<number>(5).fill(0);
    for (let i = 0; i < 2e5; i++) {
      const p = r.shuffle([0, 1, 2, 3, 4]);
      first[p[0]]++;
      if (i < 100) expect([...p].sort()).toEqual([0, 1, 2, 3, 4]);
    }
    for (const c of first) expect(Math.abs(c - 4e4) / 4e4).toBeLessThan(0.02);
  });

  it("chuẩn N(0,1) và chuẩn cắt cụt", () => {
    const r = rngFor(6, "chuan");
    let s = 0;
    let s2 = 0;
    const N = 2e5;
    for (let i = 0; i < N; i++) {
      const z = r.normal();
      s += z;
      s2 += z * z;
    }
    expect(Math.abs(s / N)).toBeLessThan(0.01);
    expect(Math.abs(s2 / N - 1)).toBeLessThan(0.01);
    for (let i = 0; i < 1000; i++) {
      const x = r.truncNormal(25, 4, 18, 32);
      expect(x).toBeGreaterThanOrEqual(18);
      expect(x).toBeLessThanOrEqual(32);
    }
  });

  it("ln, cos, sin tự tính sai số < 1e-12", () => {
    for (const x of [1e-9, 0.001, 0.25, 0.5, 0.9999, 1, 3, 1e6])
      expect(Math.abs(detLn(x) - Math.log(x))).toBeLessThan(1e-12 * Math.max(1, Math.abs(Math.log(x))));
    for (let i = 0; i < 1000; i++) {
      const u = i / 1000;
      expect(Math.abs(detCos2Pi(u) - Math.cos(2 * Math.PI * u))).toBeLessThan(1e-12);
      expect(Math.abs(detSin2Pi(u) - Math.sin(2 * Math.PI * u))).toBeLessThan(1e-12);
    }
  });
});

describe("bảng mã chuẩn giữa các môi trường chạy", () => {
  it("Node khớp golden.json (Deno, Chrome so cùng bảng)", () => {
    expect(compareGolden(golden as Record<string, string>)).toEqual([]);
  });
});
