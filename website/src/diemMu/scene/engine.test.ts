import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  chuSuKien,
  dangLui,
  ghiNhan,
  khongVachDiBo,
  gonDinh,
  hienXe,
  mocSuKien,
  observerZones,
  poseOf,
  quyDaoConLai,
  sampleTrack,
  thoiDiemVaCham,
  toWorld,
  trongVungKhuat,
} from "./engine";
import type { Scene, Vocab } from "./types";

const D = resolve(__dirname, "../../data/diem-mu/scenes");
const scene = JSON.parse(readFileSync(resolve(D, "BM001.json"), "utf8")) as Scene;
const vocab = JSON.parse(readFileSync(resolve(D, "vocab.json"), "utf8")) as Vocab;

describe("động cơ phát lại", () => {
  it("nội suy tuyến tính, giữ mốc ở hai đầu", () => {
    const tr: [number, number, number, number, number][] = [
      [0, 0, 0, 0, 10],
      [0.25, 2, 0, 0, 10],
    ];
    expect(sampleTrack(tr, 0.125).x).toBeCloseTo(1);
    expect(sampleTrack(tr, -5).x).toBe(0);
    expect(sampleTrack(tr, 99).x).toBe(2);
  });
  it("hướng nội suy theo đường ngắn nhất", () => {
    const tr: [number, number, number, number, number][] = [
      [0, 0, 0, Math.PI - 0.1, 0],
      [0.25, 0, 0, -Math.PI + 0.1, 0],
    ];
    expect(Math.abs(Math.cos(sampleTrack(tr, 0.125).h) + 1)).toBeLessThan(1e-9);
  });
  it("đổi toạ độ thân xe → thế giới (x trước, y trái)", () => {
    const [x, y] = toWorld({ x: 10, y: 5, h: Math.PI / 2, v: 0 }, [2, 1]);
    expect(x).toBeCloseTo(9);
    expect(y).toBeCloseTo(7);
  });
  it("BM001: kịch bản sai có va chạm, kịch bản đúng thì không; hai xe đúng chỗ va chạm", () => {
    const w = scene.variants.wrong;
    const tc = thoiDiemVaCham(w)!;
    expect(tc).toBeGreaterThan(0);
    expect(thoiDiemVaCham(scene.variants.right)).toBeNull();
    const p = poseOf(
      scene,
      "wrong",
      scene.actors.find((a) => a.id === "p")!,
      tc,
    );
    const h = poseOf(
      scene,
      "wrong",
      scene.actors.find((a) => a.id === "h")!,
      tc,
    );
    expect(Math.hypot(p.x - h.x, p.y - h.y)).toBeLessThan(5);
    expect(
      chuSuKien(
        scene,
        w.events.find((e) => e.type === "collision")!,
      ),
    ).toContain("Va chạm");
  });
  it("vùng khuất của người quan sát lấy theo loại xe và theo kịch bản", () => {
    const o = observerZones(scene, vocab, "wrong", 1)!;
    expect(o.actor.id).toBe("p");
    expect(o.zones.length).toBe(vocab.vehicles.xe_may.zones.length);
    expect(Array.isArray(trongVungKhuat(scene, vocab, "wrong", 5.5))).toBe(true);
  });
  it("gọn đỉnh thẳng hàng nhưng giữ góc", () => {
    expect(
      gonDinh([
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
        [3, 1],
      ]),
    ).toEqual([
      [0, 0],
      [3, 0],
      [3, 1],
    ]);
    expect(gonDinh(scene.ground[0].poly).length).toBeLessThan(10);
  });
});

describe("mũi tên quỹ đạo mất cùng xe (nhóm 1)", () => {
  const load = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  it("xe ra khỏi khung cảnh thì ẩn và không còn vệt", () => {
    const s = load("BM001");
    const h = s.actors.find((a) => a.id === "h")!;
    const T = s.variants.right.duration;
    expect(hienXe(s, "right", h, T)).toBe(false);
    expect(quyDaoConLai(s, "right", h, T)).toEqual([]);
  });
  it("đi hết đường (đứng yên trong cảnh) thì hết vệt; lúc đầu có vệt", () => {
    for (const id of ["BM001", "BM002", "BM003", "BM004", "BM005"]) {
      const s = load(id);
      const p = s.actors.find((a) => a.role === "player")!;
      for (const v of ["wrong", "right"] as const) {
        expect(quyDaoConLai(s, v, p, s.variants[v].duration + 1)).toEqual([]);
      }
    }
  });
  it("sau va chạm không còn vệt của bất kỳ xe nào", () => {
    for (const id of ["BM001", "BM002", "BM003", "BM004", "BM005"]) {
      const s = load(id);
      const tc = thoiDiemVaCham(s.variants.wrong)!;
      expect(tc).not.toBeNull();
      for (const a of s.actors) expect(quyDaoConLai(s, "wrong", a, tc + 0.01)).toEqual([]);
    }
  });
  it("vệt không vượt ra ngoài khung cảnh", () => {
    const s = load("BM005");
    const [x0, y0, x1, y1] = s.bounds;
    for (const a of s.actors)
      for (let t = 0; t < s.variants.right.duration; t += 0.5)
        for (const [x, y] of quyDaoConLai(s, "right", a, t)) expect(x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 1).toBe(true);
  });
  it("mốc sự kiện gộp sự kiện cùng lúc, có câu tiếng Việt", () => {
    const m = mocSuKien(load("BM002"), "wrong");
    expect(m.some((x) => x.loai === "collision")).toBe(true);
    expect(m.every((x) => x.chu.every((c) => c.length > 3))).toBe(true);
  });
});

/** Hai hình chữ nhật (4 góc) chồng nhau – định lý trục phân tách. */
function chongNhau(A: number[][], B: number[][]): boolean {
  for (const P of [A, B])
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = P[i];
      const [x2, y2] = P[(i + 1) % 4];
      const nx = y2 - y1;
      const ny = x1 - x2;
      const a = A.map(([x, y]) => x * nx + y * ny);
      const b = B.map(([x, y]) => x * nx + y * ny);
      if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
    }
  return true;
}

describe("xe lùi (nhóm 2)", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;

  it("BM006 Đừng làm: ô tô LÙI vào ô, đuôi xe chạm xe máy đúng lúc va chạm (không chạm sớm hơn)", () => {
    const sc = doc("BM006");
    const h = sc.actors.find((a) => a.id === "h")!;
    const p = sc.actors.find((a) => a.id === "p")!;
    const vc = sc.variants.wrong.events.find((e) => e.type === "collision")!;
    expect(dangLui(sc, "wrong", h, vc.t - 0.25)).toBe(true);
    const khung = (a: typeof h, t: number, L: number, W: number) => {
      const q = poseOf(sc, "wrong", a, t);
      const c = Math.cos(q.h);
      const s2 = Math.sin(q.h);
      return [
        [L / 2, W / 2],
        [L / 2, -W / 2],
        [-L / 2, -W / 2],
        [-L / 2, W / 2],
      ].map(([x, y]) => [q.x + x * c - y * s2, q.y + x * s2 + y * c]);
    };
    const cham = (t: number) => chongNhau(khung(h, t, 4.5, 1.8), khung(p, t, 1.9, 0.7));
    expect(cham(vc.t)).toBe(true);
    for (let t = 0; t < vc.t - 0.2; t += 0.25) expect(cham(t), `t=${t}`).toBe(false);
    // xe máy chạm vào nửa SAU của ô tô
    const c = poseOf(sc, "wrong", h, vc.t);
    const m = poseOf(sc, "wrong", p, vc.t);
    expect((m.x - c.x) * Math.cos(c.h) + (m.y - c.y) * Math.sin(c.h)).toBeLessThan(0);
  });

  it("BM006: không xe nào đỗ trên lòng đường hay vỉa hè; Nên làm không va chạm", () => {
    const sc = doc("BM006");
    const trong = (x: number, y: number, kind: string) =>
      sc.ground.some(
        (g) =>
          g.kind === kind &&
          x > Math.min(...g.poly.map((q) => q[0])) &&
          x < Math.max(...g.poly.map((q) => q[0])) &&
          y > Math.min(...g.poly.map((q) => q[1])) &&
          y < Math.max(...g.poly.map((q) => q[1])),
      );
    const doXe = sc.actors.filter((a) => a.static);
    expect(doXe.length).toBeGreaterThan(10);
    for (const a of doXe) {
      expect(trong(a.static![0], a.static![1], "asphalt"), a.id).toBe(false);
      expect(trong(a.static![0], a.static![1], "sidewalk"), a.id).toBe(false);
      expect(trong(a.static![0], a.static![1], "concrete"), a.id).toBe(true);
    }
    const v = sc.variants.right;
    expect(v.events.some((e) => e.type === "collision")).toBe(false);
    const cho = v.events.find((e) => e.type === "go")!;
    const h = sc.actors.find((a) => a.id === "h")!;
    expect(dangLui(sc, "right", h, cho.t)).toBe(false); // ô tô đã vào ô xong mới đi tiếp
    expect(sc.signs.map((s) => s.code)).toEqual(["I.408"]);
  });

  it("xe đứng yên / chạy tới không bật đèn lùi; 4 cảnh lùi còn lại có lúc lùi", () => {
    const sc = doc("BM006");
    const p = sc.actors.find((a) => a.id === "p")!;
    const doXe = sc.actors.find((a) => a.role === "obstacle")!;
    for (let t = 0; t < 10; t += 0.5) {
      expect(dangLui(sc, "wrong", p, t)).toBe(false);
      expect(dangLui(sc, "wrong", doXe, t)).toBe(false);
    }
    for (const [id, ai] of [
      ["BM007", "p"],
      ["BM008", "h"],
      ["BM009", "p"],
      ["BM010", "p"],
    ] as const) {
      const s = doc(id);
      const a = s.actors.find((x) => x.id === ai)!;
      const v = s.variants.wrong;
      const coLui = Array.from({ length: Math.ceil(v.duration * 4) }, (_, i) => dangLui(s, "wrong", a, i / 4)).some(Boolean);
      expect(coLui, id).toBe(true);
    }
  });
});

describe("lưu ý không có vạch kẻ cho người đi bộ", () => {
  const doc = (id: string) => JSON.parse(readFileSync(resolve(D, `${id}.json`), "utf8")) as Scene;
  it("chỉ hiện khi có người đi bộ di chuyển (trẻ ngồi yên trong sân BM007 → không)", () => {
    expect(khongVachDiBo(doc("BM007"), vocab)).toBe(false);
    expect(khongVachDiBo(doc("BM008"), vocab)).toBe(true);
    expect(khongVachDiBo(doc("BM002"), vocab)).toBe(true);
    expect(khongVachDiBo(doc("BM006"), vocab)).toBe(false);
  });
});

describe("nhãn xe đỗ", () => {
  it("nhiều xe đỗ cùng nhãn chỉ ghi một nhãn; người chơi / xe nguy hiểm luôn có nhãn", () => {
    const sc = JSON.parse(readFileSync(resolve(D, "BM006.json"), "utf8")) as Scene;
    expect(sc.actors.filter((a) => a.role === "obstacle" && ghiNhan(sc, a))).toHaveLength(1);
    expect(sc.actors.filter((a) => a.role !== "obstacle" && a.role !== "traffic").every((a) => ghiNhan(sc, a))).toBe(true);
  });
});
