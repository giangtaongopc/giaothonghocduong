import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chuSuKien, gonDinh, hienXe, mocSuKien, observerZones, poseOf, quyDaoConLai, sampleTrack, thoiDiemVaCham, toWorld, trongVungKhuat } from "./engine";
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
