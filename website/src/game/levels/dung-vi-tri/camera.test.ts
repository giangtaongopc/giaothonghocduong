import { describe, expect, it } from "vitest";
import { toLocal, toWorld } from "../../logic/geometry";
import { TRUCK } from "../../logic/truck";
import { buildingObstacles, firstHit, obstacles, sightBlocked, TRAFFIC_LIGHT, treeSpots } from "../../logic/scenery";
import { TRAFFIC_LIGHT_NB } from "../../logic/world";
import { focusPoints, focusPose, keepCameraOut, overviewPose, poseSeesAll, quickAzimuth, slotRelation, TRUCK_TOP } from "./camera";
import { frameFor, preparedScenarios } from "./logic";

const prepared = preparedScenarios();
const flat = (p: [number, number, number]) => ({ x: p[0], y: -p[2] });

/** Máy tính và điện thoại dọc. */
const SCREENS = [
  { name: "máy tính", w: 1366, h: 768 },
  { name: "điện thoại", w: 390, h: 844 },
];

describe("góc nhìn gần vị trí đã chọn", () => {
  for (const p of prepared) {
    for (const slot of p.scenario.slots) {
      it.each(SCREENS)(`${p.scenario.id} – ${slot.id} ($name): camera đứng phía ngoài xe đạp điện, không bị cây / nhà / cột đèn che`, ({ w, h }) => {
        const pose = focusPose(p, slot.id, w, h);
        const cam = flat(pose.position);
        const tgt = flat(pose.target);
        const bike = toWorld(slot.at, p.scenario.front);
        const body = toWorld(slotRelation(slot.at).closest, p.scenario.front);
        // Xa vừa phải, chếch xuống (không nằm sát mặt đường, không nhìn thẳng từ trên xuống)
        const horiz = Math.hypot(cam.x - tgt.x, cam.y - tgt.y);
        expect(horiz).toBeGreaterThanOrEqual(5);
        expect(horiz).toBeLessThanOrEqual(24);
        const elev = Math.atan2(pose.position[1] - pose.target[1], horiz);
        expect(elev).toBeGreaterThan(0.4);
        expect(elev).toBeLessThan(0.8);
        // Xe đạp điện nằm giữa camera và thân xe container: camera ở phía bên kia xe đạp điện
        expect((cam.x - bike.x) * (bike.x - body.x) + (cam.y - bike.y) * (bike.y - body.y)).toBeGreaterThan(0);
        // Camera không nằm trong thân xe, tầm nhìn không bị tán cây / nhà che
        const l = toLocal(cam, p.scenario.front);
        expect(Math.abs(l.u) < TRUCK.halfWidth + 0.5 && l.v < 0.5 && l.v > -TRUCK.length - 0.5).toBe(false);
        // Thấy tâm xoay, đầu bạn ngồi trên xe đạp điện và thân xe container gần bạn nhất
        expect(poseSeesAll(pose, focusPoints(p, slot.id))).toBe(true);
      });
    }
  }

  it("điện thoại dọc: camera lùi xa hơn máy tính để vẫn thấy cả xe đạp điện lẫn đầu xe", () => {
    const p = prepared[0];
    const d = (w: number, h: number) => {
      const pose = focusPose(p, "truoc-mui", w, h);
      return Math.hypot(...([0, 1, 2] as const).map((i) => pose.position[i] - pose.target[i]));
    };
    expect(d(390, 844)).toBeGreaterThan(1.6 * d(1366, 768));
  });

  it("rẽ phải: ô sát trước mũi xe nhìn từ phía trước, ô bên hông nhìn ngang hông, ô phía sau nhìn từ phía sau", () => {
    const p = prepared.find((x) => x.scenario.id === "re-phai")!;
    const local = (id: string) => toLocal(flat(focusPose(p, id, 1366, 768).position), p.scenario.front);
    const at = (id: string) => p.scenario.slots.find((s) => s.id === id)!.at;
    expect(local("truoc-mui").v).toBeGreaterThan(at("truoc-mui").v + 4);
    if (p.scenario.slots.some((s) => s.id === "cho-noi")) expect(local("cho-noi").u).toBeGreaterThan(at("cho-noi").u + 4);
    expect(local("phia-sau").v).toBeLessThan(at("phia-sau").v - 4);
  });

  it("phía của ô so với xe", () => {
    expect(slotRelation({ u: 0.3, v: 1.3 }).side).toBe("front");
    expect(slotRelation({ u: 2.2, v: -0.8 }).side).toBe("right");
    expect(slotRelation({ u: -2.0, v: -7 }).side).toBe("left");
    expect(slotRelation({ u: 3.5, v: -21 }).side).toBe("rear");
  });
});

describe("góc nhìn toàn cảnh", () => {
  it("nhìn từ phía Nam xuống tâm khung (xe + các ô + vạch dừng), chếch khoảng 60°", () => {
    for (const p of prepared) {
      const pose = overviewPose(p, 1366, 768);
      const fr = frameFor(p);
      expect(pose.target).toEqual([fr.cx, 0, -fr.cy]);
      const [dx, dy, dz] = [0, 1, 2].map((i) => pose.position[i] - pose.target[i]);
      expect(dz).toBeGreaterThan(0); // camera ở phía Nam (z = −y)
      const elev = (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI;
      expect(elev).toBeGreaterThan(55);
      expect(elev).toBeLessThan(65);
    }
  });
});

describe("kiểm tra vật che tầm nhìn", () => {
  const trees = treeSpots();
  const boxes = obstacles();

  it("tia đi xuyên tán cây bị che; tia bay cao hơn thì không", () => {
    const t = trees[0];
    const crown = 0.15 + 3.0 * t.s;
    expect(sightBlocked({ x: t.x - 6, y: t.y, h: crown }, { x: t.x + 6, y: t.y, h: crown }, trees, [])).toBe(true);
    expect(sightBlocked({ x: t.x - 6, y: t.y, h: 30 }, { x: t.x + 6, y: t.y, h: 30 }, trees, [])).toBe(false);
  });

  it("hộp đèn tín hiệu treo trên đường che được camera", () => {
    const { headX, head } = TRAFFIC_LIGHT;
    const y = TRAFFIC_LIGHT_NB.y;
    expect(sightBlocked({ x: headX, y: y + 6, h: head.centerHeight }, { x: headX, y: y - 6, h: head.centerHeight }, [], boxes)).toBe(true);
    expect(sightBlocked({ x: headX, y: y + 6, h: 1 }, { x: headX, y: y - 6, h: 1 }, [], boxes)).toBe(false);
  });

  it("tia đi xuyên nhà bị che; tia dọc tim đường thì không", () => {
    const b = boxes[0];
    expect(sightBlocked({ x: b.x - b.w, y: b.y, h: 2 }, { x: b.x + b.w, y: b.y, h: 2 }, [], boxes)).toBe(true);
    expect(sightBlocked({ x: 0, y: -40, h: 5 }, { x: 0, y: 40, h: 5 }, trees, boxes)).toBe(false);
  });
});

describe("xoay tự do nhưng camera không chui vào vật thể", () => {
  const p = prepared.find((x) => x.scenario.id === "re-phai")!;
  const front = p.scenario.front;
  const at = (u: number, v: number, h: number) => ({ ...toWorld({ u, v }, front), h });

  it("hạ camera sát đất ngay trong thùng xe → nâng lên trên nóc xe (hình 1 người dùng gửi)", () => {
    const cam = at(0.5, -8, 2);
    const fixed = keepCameraOut(cam, at(1.9, -0.8, 1.1), p.start);
    expect(fixed).not.toBeNull();
    expect(fixed!.h).toBeGreaterThan(TRUCK_TOP);
    expect(fixed!.x).toBeCloseTo(cam.x);
    expect(fixed!.y).toBeCloseTo(cam.y);
  });

  it("kéo ra xa tới sau toà nhà → camera dừng trước toà nhà, không còn bị nhà che (hình 2)", () => {
    const b = buildingObstacles()[0];
    // Tâm xoay ngoài đường, camera ở hẳn phía sau toà nhà (theo hướng từ tâm nhìn ra)
    const target = { x: b.x, y: b.y - Math.sign(b.y) * (b.d / 2 + 6), h: 1.1 };
    const cam = { x: b.x, y: b.y + Math.sign(b.y) * (b.d / 2 + 4), h: 3 };
    expect(firstHit(target, cam, [], [b], 0.4)).not.toBeNull();
    const fixed = keepCameraOut(cam, target, p.start)!;
    expect(fixed).not.toBeNull();
    expect(sightBlocked(fixed, target, [], [b], 0)).toBe(false);
    expect(Math.abs(fixed.y - target.y)).toBeLessThan(Math.abs(cam.y - target.y));
  });

  it("camera ở chỗ thoáng thì giữ nguyên; góc nhìn của mọi ô (sau khi tự dời nếu cần) không bị nhà che", () => {
    expect(keepCameraOut(at(8, 6, 6), at(1.9, -0.8, 1.1), p.start)).toBeNull();
    for (const q of prepared) {
      for (const slot of q.scenario.slots) {
        for (const [w, h] of [
          [1366, 768],
          [390, 844],
        ]) {
          const pose = focusPose(q, slot.id, w, h);
          const cam = { x: pose.position[0], y: -pose.position[2], h: pose.position[1] };
          const tgt = { x: pose.target[0], y: -pose.target[2], h: pose.target[1] };
          // vị trí ô do phép tính vùng mù quyết định (GĐ5) → góc mặc định có thể phải dời; dời rồi thì phải thoáng
          const fixed = keepCameraOut(cam, tgt, q.start) ?? cam;
          expect(sightBlocked(fixed, tgt, [], buildingObstacles(), 0), `${q.scenario.id} ${slot.id} ${w}`).toBe(false);
        }
      }
    }
  });
});

describe("góc nhìn nhanh", () => {
  // Vị trí camera (three.js) khi đứng cách tâm 10 m theo góc phương vị a (công thức của camera-controls)
  const camAt = (a: number) => ({ x: 10 * Math.sin(a), z: 10 * Math.cos(a) });

  it("xe hướng Bắc: trước = camera phía Bắc (z âm), sau = phía Nam, hông phải = phía Đông", () => {
    const N = Math.PI / 2;
    expect(camAt(quickAzimuth(N, "front")).z).toBeCloseTo(-10);
    expect(camAt(quickAzimuth(N, "rear")).z).toBeCloseTo(10);
    expect(camAt(quickAzimuth(N, "right")).x).toBeCloseTo(10);
  });

  it("xe hướng Đông: trước = camera phía Đông, hông phải = phía Nam", () => {
    expect(camAt(quickAzimuth(0, "front")).x).toBeCloseTo(10);
    expect(camAt(quickAzimuth(0, "right")).z).toBeCloseTo(10);
  });
});
