// Màn "Ngồi ghế tài xế": thiết kế từng tình huống phải khớp phép tính tầm nhìn (cùng cabin + gương với chế độ lái xe),
// chạm vào ảnh xe trên màn hình (qua kính / trong gương) phải trúng đúng xe, điểm và lỗi tính đúng.

import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_HEAVY, LEVEL_HEAVY_IDS, setHeavy } from "../../logic/heavy";
import { fullCanvasFov, TRUCK_CABIN } from "../../drive/truckCabin";
import { tractorFrame, TRACTOR_RECT, TRAILER_RECT, trailerFrame, TRUCK } from "../../logic/truck";
import { pointInRect, toLocal } from "../../logic/geometry";
import { viewLayout } from "../layout";
import { LEVEL, POINTS_PER_BIKE } from "./config";
import {
  bikeScreenBox,
  bikeSight,
  blindCells,
  cabinRig,
  CHANNELS,
  clampLook,
  defaultFov,
  hFov,
  initialState,
  LOOK_LIMITS,
  mistakesOf,
  pickBike,
  preparedRounds,
  presetLook,
  reducer,
  REF_HFOV,
  RIDER_TOP,
  riderPoints,
  scoreOf,
  WIDE_CABIN,
  type GameState,
  type Look,
  type PreparedRound,
} from "./logic";

const rounds = preparedRounds();
const RAD = Math.PI / 180;

/** Camera chính đặt y như ghế tài xế trong cảnh 3D (DriverSeat.tsx + setViewOffset của bố cục màn). */
function cabCamera(p: PreparedRound, look: Look, width: number, height: number, sheet: number) {
  const L = viewLayout(width, height, sheet);
  const cam = new THREE.PerspectiveCamera(fullCanvasFov(look.fov, L.visibleY), width / height, 0.05, 400);
  if (L.offset.x !== 0 || L.offset.y !== 0) cam.setViewOffset(width, height, -L.offset.x * width, L.offset.y * height, width, height);
  cam.updateProjectionMatrix();
  const rig = cabinRig(p.pose);
  cam.position.set(...TRUCK_CABIN.eye).applyMatrix4(rig.group);
  cam.quaternion.copy(rig.quat).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(look.pitch * RAD, -look.yaw * RAD, 0, "YXZ")));
  cam.updateMatrixWorld(true);
  return { cam, rig, L, aspect: (width * L.visibleX) / (height * L.visibleY) };
}

describe("thiết kế từng tình huống khớp phép tính tầm nhìn", () => {
  it("xe 'không thể thấy' đúng như thiết kế, mọi xe còn lại tài xế thấy được", () => {
    for (const p of rounds) {
      expect(p.hidden, p.round.id).toEqual(p.round.expectHidden);
      for (const id of p.visible) expect(p.sights[id].best, `${p.round.id}/${id}`).not.toBeNull();
    }
  });

  it("cả màn có đúng 20 xe thấy được: tìm đủ = 100 điểm", () => {
    const n = rounds.reduce((s, p) => s + p.visible.length, 0);
    expect(n * POINTS_PER_BIKE).toBe(LEVEL.maxScore);
  });

  it("chờ đèn đỏ: mỗi cách nhìn (kính, gương trái, gương phải, gương cầu lồi) có đúng một xe – phải nhìn đủ cả 4", () => {
    const p = rounds.find((r) => r.round.id === "cho-den")!;
    const best = p.visible.map((id) => p.sights[id].best).sort();
    expect(best).toEqual([...CHANNELS].sort());
  });

  it("đang rẽ phải: xe máy trong cua chỉ còn hiện trong gương cầu lồi (gương phải chỉ thấy thành thân xe)", () => {
    const p = rounds.find((r) => r.round.id === "dang-re")!;
    expect(p.sights["trong-cua"].best).toBe("convex");
    // Lúc thùng xe còn thẳng hàng (chờ đèn), xe máy cạnh thùng xe vẫn hiện trong gương phải
    const waiting = rounds.find((r) => r.round.id === "cho-den")!;
    expect(waiting.sights["lan-xe-may"].channels).toContain("right");
  });

  it("lùi xe: hai xe bên trái chỉ thấy trong gương trái; ngay sau đuôi và ngay sau cửa tài xế không thấy", () => {
    const p = rounds.find((r) => r.round.id === "lui-xe")!;
    for (const id of ["sau-trai", "ben-trai-thung"]) expect(p.sights[id].best, id).toBe("left");
  });

  it("màn hình rộng hay hẹp, nhìn quanh tới đâu cũng thấy đúng như phép tính (khung rộng 130° cho cùng kết quả)", () => {
    expect(hFov(WIDE_CABIN.fov, WIDE_CABIN.refAspect)).toBeCloseTo(130, 0);
    for (const p of rounds) {
      for (const b of p.round.bikes) {
        const wide = bikeSight(b, p.pose, WIDE_CABIN);
        expect(wide.channels, `${p.round.id}/${b.id}`).toEqual(p.sights[b.id].channels);
      }
    }
  });

  it("xe 'không thể thấy' khuất hẳn kể cả khi nhích sang hai bên / lùi về sau 15 cm (không lộ chút nào trên màn hình)", () => {
    for (const p of rounds) {
      for (const id of p.hidden) {
        const b = p.round.bikes.find((x) => x.id === id)!;
        const back = { x: -Math.cos(b.theta), y: -Math.sin(b.theta) };
        const side = { x: Math.sin(b.theta), y: -Math.cos(b.theta) };
        for (const [dx, dy] of [
          [side.x, side.y],
          [-side.x, -side.y],
          [back.x, back.y],
        ]) {
          const moved = { x: b.x + dx * 0.15, y: b.y + dy * 0.15, theta: b.theta };
          expect(bikeSight(moved, p.pose).best, `${p.round.id}/${id}`).toBeNull();
        }
      }
    }
  });

  it("xe máy không chồng lên thân xe container", () => {
    for (const p of rounds) {
      for (const b of p.round.bikes) {
        for (const pt of riderPoints(b.x, b.y, b.theta)) {
          const inTractor = pointInRect(toLocal(pt, tractorFrame(p.state)), TRACTOR_RECT, 0.05);
          const inTrailer = pointInRect(toLocal(pt, trailerFrame(p.state)), TRAILER_RECT, 0.05);
          expect(inTractor || inTrailer, `${p.round.id}/${b.id}`).toBe(false);
        }
      }
    }
  });

  it("điểm mẫu khớp mô hình xe đạp điện chi tiết: dài 1,72 m, đỉnh mũ = bảng thông số", () => {
    const pts = riderPoints(0, 0, Math.PI / 2);
    expect(Math.max(...pts.map((q) => q.z))).toBe(RIDER_TOP);
    expect(Math.max(...pts.map((q) => q.y))).toBeCloseTo(0.86, 2);
    expect(Math.min(...pts.map((q) => q.y))).toBeCloseTo(-0.86, 2);
  });
});

describe("hướng nhìn trong cabin", () => {
  const ASPECTS = [0.62, 0.74, 1.16, 1.78, 2.4];

  it("nhìn thẳng: rộng như tài xế (≈ 94°) nhưng không rộng hơn", () => {
    expect(REF_HFOV).toBeGreaterThan(90);
    expect(REF_HFOV).toBeLessThan(97);
    for (const a of ASPECTS) expect(hFov(defaultFov(a), a)).toBeLessThanOrEqual(REF_HFOV + 1e-6);
  });

  it("kéo / phóng to tới đâu, khung hình vẫn nằm trong giới hạn nhìn quanh", () => {
    for (const a of ASPECTS) {
      for (const yaw of [-200, -60, 0, 60, 200]) {
        for (const pitch of [-90, 0, 90]) {
          for (const fov of [1, 30, 200]) {
            const l = clampLook({ yaw, pitch, fov }, a);
            const hh = hFov(l.fov, a) / 2;
            expect(l.yaw - hh).toBeGreaterThanOrEqual(LOOK_LIMITS.left - 1e-6);
            expect(l.yaw + hh).toBeLessThanOrEqual(LOOK_LIMITS.right + 1e-6);
            expect(l.pitch - l.fov / 2).toBeGreaterThanOrEqual(LOOK_LIMITS.down - 1e-6);
            expect(l.pitch + l.fov / 2).toBeLessThanOrEqual(LOOK_LIMITS.up + 1e-6);
          }
        }
      }
    }
  });

  it("nút gương trái / gương phải nhìn đúng vào gương, gương chiếm phần lớn khung hình", () => {
    const p = rounds[0];
    for (const [w, h, sheet] of [
      [1415, 913, 0.34],
      [390, 844, 0.34],
    ] as const) {
      for (const id of ["left", "right"] as const) {
        const L = viewLayout(w, h, sheet);
        const aspect = (w * L.visibleX) / (h * L.visibleY);
        const { cam, rig } = cabCamera(p, presetLook(id, aspect), w, h, sheet);
        const m = rig.mirrors.find((x) => x.id === id)!;
        const c = new THREE.Vector3().setFromMatrixPosition(m.quad).project(cam);
        // Tâm gương nằm gần tâm phần màn hình còn trống
        const sx = ((c.x + 1) / 2) * w;
        const sy = ((1 - c.y) / 2) * h;
        const cx = (w * L.visibleX) / 2;
        const cy = 64 + (h * L.visibleY) / 2;
        expect(Math.abs(sx - cx), `${w}x${h} ${id}`).toBeLessThan(0.2 * w * L.visibleX);
        expect(Math.abs(sy - cy), `${w}x${h} ${id}`).toBeLessThan(0.25 * h * L.visibleY);
      }
    }
  });
});

describe("chạm vào ảnh xe máy trên màn hình", () => {
  const W = 1415;
  const H = 913;
  const SHEET = 0.34;

  function center(box: { x0: number; y0: number; x1: number; y1: number }) {
    return { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
  }

  it("máy tính, nhìn thẳng: chạm vào ảnh từng xe thấy được (qua kính hoặc trong gương) là trúng đúng xe, đúng gương", () => {
    for (const p of rounds) {
      const L = viewLayout(W, H, SHEET);
      const aspect = (W * L.visibleX) / (H * L.visibleY);
      const { cam, rig } = cabCamera(p, presetLook("front", aspect), W, H, SHEET);
      for (const id of p.visible) {
        const s = p.sights[id];
        const ch = s.best!;
        const box = bikeScreenBox(s, ch, cam, rig, W, H);
        expect(box, `${p.round.id}/${id}`).not.toBeNull();
        const r = pickBike(center(box!), p, rig, cam, W, H, 22);
        expect(r.bike, `${p.round.id}/${id}`).toBe(id);
        expect(r.channel, `${p.round.id}/${id}`).toBe(ch);
      }
    }
  });

  it("phóng to vào gương: chạm vào ảnh xe trong gương vẫn trúng (ảnh gương lật ngang như gương thật)", () => {
    const p = rounds.find((r) => r.round.id === "cho-den")!;
    const L = viewLayout(W, H, SHEET);
    const aspect = (W * L.visibleX) / (H * L.visibleY);
    for (const [preset, id, ch] of [
      ["right", "lan-xe-may", "right"],
      ["right", "canh-cua-phu", "convex"],
      ["left", "nguoc-chieu", "left"],
    ] as const) {
      const { cam, rig } = cabCamera(p, presetLook(preset, aspect), W, H, SHEET);
      const box = bikeScreenBox(p.sights[id], ch, cam, rig, W, H)!;
      // Phóng to thì ảnh xe to hơn hẳn (dễ chạm)
      expect(box.y1 - box.y0, id).toBeGreaterThan(25);
      const r = pickBike(center(box), p, rig, cam, W, H, 22);
      expect(r).toEqual({ bike: id, channel: ch, mirror: ch });
    }
  });

  it("gương thật: xe ở bên ngoài (xa thân xe hơn) hiện ở phía ngoài mặt gương phải", () => {
    const p = rounds.find((r) => r.round.id === "cho-den")!;
    const rig = cabinRig(p.pose);
    const m = rig.mirrors.find((x) => x.id === "right")!;
    const L = viewLayout(W, H, SHEET);
    const { cam } = cabCamera(p, presetLook("right", (W * L.visibleX) / (H * L.visibleY)), W, H, SHEET);
    // Hai điểm cùng khoảng cách phía sau, một điểm xa thân xe hơn về bên phải
    const near = { x: 3.4, y: -30, z: 1 };
    const far = { x: 4.4, y: -30, z: 1 };
    const sx = (q: typeof near) => {
      const ndc = new THREE.Vector3(q.x, q.z, -q.y).project(m.cam);
      return new THREE.Vector3((-ndc.x * m.w) / 2, (ndc.y * m.h) / 2, 0).applyMatrix4(m.quad).project(cam).x;
    };
    expect(sx(far)).toBeGreaterThan(sx(near));
  });

  it("chạm vào chỗ xe 'không thể thấy' đang đứng (sau táp-lô) không trúng xe nào", () => {
    const p = rounds.find((r) => r.round.id === "cho-den")!;
    const L = viewLayout(W, H, SHEET);
    const { cam, rig } = cabCamera(p, presetLook("front", (W * L.visibleX) / (H * L.visibleY)), W, H, SHEET);
    const b = p.round.bikes.find((x) => x.id === "sat-mui")!;
    for (const z of [0.5, 1.2, RIDER_TOP]) {
      const s = new THREE.Vector3(b.x, z, -b.y).project(cam);
      const tap = { x: ((s.x + 1) / 2) * W, y: ((1 - s.y) / 2) * H };
      expect(pickBike(tap, p, rig, cam, W, H, 22).bike).toBeNull();
    }
  });

  it("chạm vào mặt gương không có xe: báo đúng gương (để phóng to vào gương đó)", () => {
    const p = rounds.find((r) => r.round.id === "lui-xe")!;
    const L = viewLayout(W, H, SHEET);
    const { cam, rig } = cabCamera(p, presetLook("front", (W * L.visibleX) / (H * L.visibleY)), W, H, SHEET);
    const m = rig.mirrors.find((x) => x.id === "right")!;
    const c = new THREE.Vector3().setFromMatrixPosition(m.quad).project(cam);
    const r = pickBike({ x: ((c.x + 1) / 2) * W, y: ((1 - c.y) / 2) * H }, p, rig, cam, W, H, 22);
    expect(r).toEqual({ bike: null, channel: "right", mirror: "right" });
  });
});

describe("lưới chỗ tài xế không thấy", () => {
  it("chờ đèn: có chỗ không thấy ngay trước mũi xe và ngay sau đuôi, chỗ chỉ thấy qua gương cầu lồi ở hông phải; không ô nào dưới thân xe", () => {
    const p = rounds.find((r) => r.round.id === "cho-den")!;
    const cells = blindCells(p);
    const tf = tractorFrame(p.state);
    const local = cells.map((c) => ({ ...c, l: toLocal(c, tf) }));
    expect(local.some((c) => c.vis === "hidden" && c.l.v > 0 && Math.abs(c.l.u) < 1.5)).toBe(true);
    expect(local.some((c) => c.vis === "hidden" && c.l.v < -TRUCK.length && Math.abs(c.l.u) < 1)).toBe(true);
    expect(local.some((c) => c.vis === "convex" && c.l.u > 2 && c.l.v < 0 && c.l.v > -6)).toBe(true);
    for (const c of cells) {
      expect(pointInRect(toLocal(c, tf), TRACTOR_RECT)).toBe(false);
      expect(pointInRect(toLocal(c, trailerFrame(p.state)), TRAILER_RECT)).toBe(false);
    }
  });
});

describe("máy trạng thái, điểm, lỗi", () => {
  const play = (actions: Parameters<typeof reducer>[1][]) => actions.reduce((s, a) => reducer(s, a), initialState as GameState);

  it("chỉ tính xe thấy được, đúng cách nhìn; xe không thể thấy thì không chạm được", () => {
    let s = reducer(initialState, { type: "spot", bikeId: "vach-dung", via: "left" });
    expect(s.found).toEqual({});
    s = reducer(s, { type: "spot", bikeId: "vach-dung", via: "direct" });
    expect(s.found).toEqual({ "vach-dung": "direct" });
    s = reducer(s, { type: "spot", bikeId: "sat-mui", via: "direct" });
    expect(Object.keys(s.found)).toEqual(["vach-dung"]);
    s = reducer(s, { type: "spot", bikeId: "khong-co", via: "direct" });
    expect(Object.keys(s.found)).toEqual(["vach-dung"]);
  });

  it("tìm đủ cả 3 tình huống: 100 điểm, không lỗi", () => {
    const actions: Parameters<typeof reducer>[1][] = [];
    for (const p of rounds) {
      for (const id of p.visible) actions.push({ type: "spot", bikeId: id, via: p.sights[id].best! });
      actions.push({ type: "finish", t: 30 }, { type: "next" });
    }
    const s = play(actions);
    expect(s.phase).toBe("done");
    expect(scoreOf(s.results)).toBe(100);
    expect(mistakesOf(s.results)).toEqual([]);
  });

  it("bỏ sót xe trong gương cầu lồi và gương trái: mất điểm, ghi đúng mã lỗi", () => {
    const s = play([
      { type: "spot", bikeId: "vach-dung", via: "direct" },
      { type: "spot", bikeId: "lan-xe-may", via: "right" },
      { type: "finish", t: 12.34 },
    ]);
    expect(s.phase).toBe("reveal");
    expect(s.results[0].missed).toEqual(["canh-cua-phu", "nguoc-chieu"]);
    expect(scoreOf(s.results)).toBe(2 * POINTS_PER_BIKE);
    expect(mistakesOf(s.results)).toEqual([
      { code: "MISSED_CONVEX_MIRROR", t: 12.3 },
      { code: "MISSED_LEFT_MIRROR", t: 12.3 },
    ]);
    for (const m of mistakesOf(s.results)) {
      expect(m.code).toMatch(/^[A-Z_]{2,40}$/);
      expect(LEVEL.mistakeInfo[m.code]).toBeDefined();
    }
  });

  it("bản 2D: chọn nhầm xe không thể thấy bị trừ lại; chạm lại để bỏ chọn", () => {
    let s = play([
      { type: "guess", bikeId: "vach-dung" },
      { type: "guess", bikeId: "sat-mui" },
      { type: "guess", bikeId: "sau-duoi" },
    ]);
    expect(s.wrong).toEqual(["sat-mui", "sau-duoi"]);
    s = reducer(s, { type: "unguess", bikeId: "sau-duoi" });
    s = reducer(s, { type: "finish", t: 5 });
    expect(scoreOf(s.results)).toBe(0);
    expect(mistakesOf(s.results).map((m) => m.code)).toContain("GUESSED_HIDDEN");
    expect(LEVEL.mistakeInfo.GUESSED_HIDDEN).toBeDefined();
  });

  it("mọi mã lỗi đều có lời giải thích", () => {
    for (const code of ["MISSED_WINDSHIELD", "MISSED_LEFT_MIRROR", "MISSED_RIGHT_MIRROR", "MISSED_CONVEX_MIRROR", "GUESSED_HIDDEN"]) {
      expect(LEVEL.mistakeInfo[code], code).toBeDefined();
    }
  });

  it("cấu hình: mỗi tình huống có ít nhất một xe không thể thấy, xe 'không thể thấy' có lời giải thích", () => {
    for (const r of preparedRounds().map((p) => p.round)) {
      expect(r.expectHidden.length).toBeGreaterThan(0);
      for (const b of r.bikes) expect(!!b.why, `${r.id}/${b.id}`).toBe(r.expectHidden.includes(b.id));
    }
  });
});

// GĐ5 vùng mù hình học: cùng một màn cho cả 6 loại xe – xe máy dời theo hình học từng xe, ý định thiết kế giữ nguyên.
describe("màn Ngồi ghế tài xế – cả 6 loại xe", () => {
  afterAll(() => setHeavy(DEFAULT_HEAVY));
  for (const id of LEVEL_HEAVY_IDS)
    it(`${id}: mọi xe máy đúng ý định, mỗi vòng có xe không thể thấy, tìm đủ = 100 điểm, không xe máy nào chồng lên thân xe`, () => {
      setHeavy(id);
      const list = preparedRounds();
      let visible = 0;
      for (const p of list) {
        visible += p.visible.length;
        expect(p.hidden.length, p.round.id).toBeGreaterThan(0);
        expect(p.hidden, p.round.id).toEqual(p.round.expectHidden);
        for (const b of p.round.bikes) {
          const best = p.sights[b.id].best;
          const where = `${p.round.id}/${b.id}`;
          if (b.want === "hidden") expect(best, where).toBeNull();
          else if (b.want === "seen") expect(best, where).not.toBeNull();
          else expect(best, where).toBe(b.want);
          expect(!!b.why, where).toBe(b.want === "hidden");
        }
      }
      expect(visible * POINTS_PER_BIKE).toBe(LEVEL.maxScore);
      const cho = list.find((p) => p.round.id === "cho-den")!;
      expect(cho.visible.map((b) => cho.sights[b].best).sort()).toEqual([...CHANNELS].sort());
    }, 30_000);
});
