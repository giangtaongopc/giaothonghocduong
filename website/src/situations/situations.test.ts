// Tình huống trên đường: hậu quả từng lựa chọn được TÍNH lại từ khoảng cách thân xe khi phát lại – phải khớp với điều
// tình huống khai báo (hình 3D khớp bài học). Kèm kiểm tra dữ liệu: mã không trùng, căn cứ luật có nguyên văn.
import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { SITUATIONS, situationById } from "./catalog";
import { actorsFor, gapBetween, movingPose, replay, SAFE_GAP } from "./sim";
import { PathBuilder, distanceAt, poseAt, speedAt } from "./timeline";
import { CAR_LANE, MOTO_LANE, entryGeometry, route } from "./roundabout";

describe("lõi đường đi + tốc độ", () => {
  it("đi thẳng rồi rẽ trái 90°: độ dài và hướng đúng", () => {
    const p = new PathBuilder(0, 0, 0).straight(10).arc(5, 90).build();
    expect(p.length).toBeCloseTo(10 + (Math.PI * 5) / 2, 1);
    const end = poseAt(p, p.length);
    expect(end.x).toBeCloseTo(15, 1);
    expect(end.y).toBeCloseTo(5, 1);
    expect(end.h).toBeCloseTo(Math.PI / 2, 1);
  });

  it("quãng đường = tích phân tốc độ (tăng đều, giữ, phanh)", () => {
    const sp = [
      [0, 0],
      [2, 4],
      [4, 4],
      [6, 0],
    ] as const;
    expect(distanceAt(sp, 2)).toBeCloseTo(4);
    expect(distanceAt(sp, 4)).toBeCloseTo(12);
    expect(distanceAt(sp, 6)).toBeCloseTo(16);
    expect(distanceAt(sp, 10)).toBeCloseTo(16);
    expect(speedAt(sp, 5)).toBeCloseTo(2);
  });

  it("vòng xoay: xe chạy NGƯỢC chiều kim đồng hồ, nhập tiếp tuyến đúng bán kính làn", () => {
    for (const lane of [MOTO_LANE, CAR_LANE]) {
      const g = entryGeometry(lane);
      expect(g.turn).toBeGreaterThan(20);
      expect(g.turn).toBeLessThan(90);
      const p = route("nam", "bac", lane, 20, 20);
      // giữa đường đi: đang ở trên vòng, cách tâm đúng bán kính làn, hướng = góc vị trí + 90° (ngược chiều kim đồng hồ)
      const mid = poseAt(p, p.length / 2);
      expect(Math.hypot(mid.x, mid.y)).toBeCloseTo(lane.ringR, 0);
      const tangent = Math.atan2(mid.y, mid.x) + Math.PI / 2;
      expect(Math.abs(Math.atan2(Math.sin(mid.h - tangent), Math.cos(mid.h - tangent)))).toBeLessThan(0.15);
      // ra khỏi vòng: đi về hướng Bắc, ở bên phải tim đường
      const end = poseAt(p, p.length);
      expect(end.h).toBeCloseTo(Math.PI / 2, 1);
      expect(end.x).toBeCloseTo(lane.offset, 0);
    }
  });
});

describe("dữ liệu tình huống", () => {
  it("mã không trùng; tìm được theo mã; xe gây nguy hiểm có trong cảnh; đúng 3 lựa chọn", () => {
    const ids = SITUATIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SITUATIONS) {
      expect(situationById(s.id)).toBe(s);
      expect(s.actors.filter((a) => a.kind === "me")).toHaveLength(1);
      expect(s.actors.some((a) => a.id === s.hazard)).toBe(true);
      expect(s.choices).toHaveLength(3);
      expect(s.decisionAt).toBeGreaterThan(1);
      expect(s.decisionAt).toBeLessThan(s.duration);
    }
  });

  it("căn cứ luật: khoá có trong law36.ts (nguyên văn đã kiểm với tệp luật)", () => {
    for (const s of SITUATIONS) for (const l of s.basis.laws ?? []) expect(LAW36[l.key], `${s.id}: ${l.key}`).toBeDefined();
    for (const s of SITUATIONS) expect(s.basis.laws?.length || s.basis.skill, s.id).toBeTruthy();
  });
});

describe("hậu quả từng lựa chọn khớp hình học khi phát lại", () => {
  it("trước lúc dừng chọn, mọi lựa chọn chạy y hệt nhau (vị trí mọi xe trùng nhau)", () => {
    for (const s of SITUATIONS) {
      const base = actorsFor(s, null);
      for (const c of s.choices) {
        const alt = actorsFor(s, c);
        for (const t of [0, s.decisionAt / 2, s.decisionAt]) {
          for (let i = 0; i < base.length; i++) {
            const p = movingPose(base[i], t);
            const q = movingPose(alt[i], t);
            expect(Math.hypot(p.x - q.x, p.y - q.y), `${s.id} ${c.id} ${base[i].a.id} t=${t}`).toBeLessThan(1e-6);
          }
        }
      }
    }
  });

  it("chọn cách an toàn thì xe em không chạm vào bất kỳ xe / người nào khác trong cảnh", () => {
    for (const s of SITUATIONS) {
      const c = s.choices.find((x) => x.outcome === "safe")!;
      const list = actorsFor(s, c);
      const me = list.find((x) => x.a.kind === "me")!;
      for (const o of list) {
        if (o === me) continue;
        for (let t = o.a.from ?? 0; t <= s.duration; t += 0.05) {
          const g = gapBetween("me", movingPose(me, t), o.a.kind, movingPose(o, t));
          expect(g, `${s.id}: ${o.a.id} lúc ${t.toFixed(2)} s`).toBeGreaterThan(0.3);
        }
      }
    }
  }, 60_000);

  for (const s of SITUATIONS) {
    it(`${s.id}: đúng một cách an toàn (hở ≥ ${SAFE_GAP} m), các cách khác va chạm / suýt va chạm như khai báo`, () => {
      const safe = s.choices.filter((c) => c.outcome === "safe");
      expect(safe).toHaveLength(1);
      for (const c of s.choices) {
        const r = replay(s, c);
        expect(r.outcome, `${c.id}: hở nhỏ nhất ${r.minGap.toFixed(2)} m lúc ${r.minAt.toFixed(1)} s`).toBe(c.outcome);
        if (c.outcome === "safe") expect(r.minGap, c.id).toBeGreaterThanOrEqual(SAFE_GAP);
        // va chạm / suýt va chạm phải xảy ra SAU lúc chọn một chút – học sinh kịp thấy xe chuyển động
        if (c.outcome !== "safe") expect(r.minAt - s.decisionAt, `${c.id}: lúc nguy hiểm nhất`).toBeGreaterThan(0.5);
        if (r.crashAt !== null) expect(r.crashAt - s.decisionAt, `${c.id}: lúc va chạm`).toBeGreaterThan(0.5);
      }
    });
  }
});
