// Kịch bản câu chuyện 3D: lời trên màn hình phải khớp hình học – bạn gắn nhãn "tài xế không thấy" nằm TRONG vùng mù,
// bạn "an toàn" nằm NGOÀI mọi vùng mù của xe ở tư thế của bước đó.

import { describe, expect, it } from "vitest";
import { BIG_VEHICLE_IDS, BIG_VEHICLES, frontHiddenDistance, vehicleZonesAt } from "@/game/logic/bigVehicles";
import { forward, toLocal, toWorld, type Pose } from "@/game/logic/geometry";
import { ZONE_IDS, type ZoneId } from "@/game/logic/blindZone";
import { BIKE_LENGTH, STOP_LINE, STOP_LINE_WIDTH } from "@/game/logic/world";
import { VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import {
  BIKE_FACE,
  FRONT_BIKE,
  frontBikeView,
  GATE_FRONT,
  GATE_REVERSE,
  MOVE_OFF,
  SQUEEZED_BIKE,
  STORY_FRONT,
  stepBasePose,
  storySteps,
  type FrontView,
  type StoryRider,
  type StoryStep,
} from "./storySteps";

const STEP_ZONE: (ZoneId | null)[] = [null, "FRONT", "RIGHT", "LEFT", "REAR", null, null];

/** Các tư thế của xe trong một bước: tư thế gốc + tư thế cuối của chuyển động (lùi, nhích lên). */
function posesOf(step: StoryStep): Pose[] {
  const base = stepBasePose(step);
  const moved = (p: Pose, d: number) => {
    const f = forward(p.theta);
    return { x: p.x + f.x * d, y: p.y + f.y * d, theta: p.theta };
  };
  if (step.scene === "reverse-gate") return [GATE_FRONT, moved(GATE_FRONT, -GATE_REVERSE)];
  if (step.scene === "move-off") return [base, moved(base, MOVE_OFF.distance)];
  return [base];
}

const worldOf = (r: StoryRider, base: Pose) => ("u" in r.at ? toWorld(r.at, base) : r.at);

describe("kịch bản câu chuyện 3D", () => {
  it("mỗi loại xe có 7 bước, khớp số đoạn chữ trên trang", () => {
    for (const id of BIG_VEHICLE_IDS) expect(storySteps(id), id).toHaveLength(7);
  });

  it("bước 2–5 bật đúng một vùng mù, bước cuối bật cả 4 vùng", () => {
    for (const id of BIG_VEHICLE_IDS) {
      const steps = storySteps(id);
      for (let i = 1; i <= 4; i++) expect(steps[i].zones, `${id} bước ${i + 1}`).toEqual([STEP_ZONE[i]]);
      expect(steps[6].zones).toBe("all");
    }
  });

  it("bạn bị khuất nằm trong vùng mù được nhắc tới; bạn an toàn nằm ngoài mọi vùng mù", () => {
    for (const id of BIG_VEHICLE_IDS) {
      const v = BIG_VEHICLES[id];
      storySteps(id).forEach((step, i) => {
        const base = stepBasePose(step);
        for (const r of step.riders ?? []) {
          const p = worldOf(r, base);
          for (const pose of posesOf(step)) {
            // Bước xe rẽ: chỉ xét tư thế đứng chờ – bạn an toàn đứng phía sau, xe càng rẽ càng đi xa bạn
            const zones = vehicleZonesAt(p, pose, v);
            const where = `${id} bước ${i + 1} (${r.label})`;
            if (r.safe) expect(zones, where).toEqual([]);
            // lộ đỉnh mũ: phép dò tia coi là thấy được (không tô đỏ) – câu chuyện gọi là "khó thấy"
            else if (r.partial) expect(zones, where).toEqual([]);
            else if (r.hiddenFrom !== "others") {
              expect(zones.length, where).toBeGreaterThan(0);
              const want = STEP_ZONE[i];
              if (want) expect(zones, where).toContain(want);
              else if (step.zones !== "all") for (const z of zones) expect(step.zones, where).toContain(z);
            }
          }
        }
      });
    }
  });

  it("xe nhỏ dừng ở vạch, xe lớn dừng phía sau: xe đạp điện không đè vạch dừng, không chồng lên thân xe lớn", () => {
    // Mép vạch dừng phía xe hướng Bắc đi tới
    const stopEdge = -STOP_LINE - STOP_LINE_WIDTH / 2;
    // Xe lớn chờ đèn chừa đủ chỗ cho một xe đạp điện trước mũi xe – không dừng sát vạch
    expect(STORY_FRONT.y).toBeLessThanOrEqual(stopEdge - BIKE_LENGTH - 0.3);
    for (const id of BIG_VEHICLE_IDS) {
      const v = BIG_VEHICLES[id];
      storySteps(id).forEach((step, i) => {
        const base = stepBasePose(step);
        for (const r of step.riders ?? []) {
          if ((r.kind ?? "bike") !== "bike") continue;
          const c = worldOf(r, base);
          const f = forward(r.heading ?? base.theta);
          const where = `${id} bước ${i + 1} (${r.label})`;
          // Đi về hướng Bắc ở nhánh phía Nam: bánh trước chưa chạm vạch dừng
          if (f.y > 0.9 && c.y < 0) expect(c.y + BIKE_LENGTH / 2, where).toBeLessThan(stopEdge);
          // Bốn góc xe đạp điện (rộng 0,7 m) nằm ngoài thân xe lớn ở mọi tư thế của bước (kể cả lúc xe nhích lên)
          for (const pose of posesOf(step)) {
            for (const [a, b] of [
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ]) {
              const along = (a * BIKE_LENGTH) / 2;
              const side = b * 0.35;
              const l = toLocal({ x: c.x + f.x * along + f.y * side, y: c.y + f.y * along - f.x * side }, pose);
              expect(Math.abs(l.u) < v.width / 2 && l.v < 0 && l.v > -v.length, where).toBe(false);
            }
          }
        }
      });
    }
  });

  it("xe lớn dừng cách xa xe đạp điện ở vạch: xe đạp điện nằm ngoài vùng mù của cả 6 xe, tài xế thấy bạn", () => {
    for (const id of BIG_VEHICLE_IDS) {
      const v = BIG_VEHICLES[id];
      // Mũi, giữa, đuôi xe đạp điện dừng ở vạch
      for (const d of [BIKE_LENGTH / 2, 0, -BIKE_LENGTH / 2]) {
        const p = toWorld({ u: FRONT_BIKE.u, v: FRONT_BIKE.v + d }, STORY_FRONT);
        expect(vehicleZonesAt(p, STORY_FRONT, v), `${id} (${d})`).toEqual([]);
      }
      expect(frontBikeView(v, FRONT_BIKE.v), id).toBe("seen");
    }
  });

  it("bước “Vùng mù phía trước”: bạn ở vạch được thấy; bạn chen sát mũi xe – lời nhãn khớp phép tính tam giác đồng dạng (phần “Thử tính”)", () => {
    // GĐ5: "khuất" = nằm trong vùng mù phía trước tô đỏ (phép dò tia); xe đầu bằng kính thấp: tài xế thấy bạn
    const want = Object.fromEntries(BIG_VEHICLE_IDS.map((id) => [id, frontBikeView(BIG_VEHICLES[id], SQUEEZED_BIKE.v)])) as Record<
      (typeof BIG_VEHICLE_IDS)[number],
      FrontView
    >;
    expect(want["xe-buyt"]).toBe("seen");
    expect(want["xe-giuong-nam"]).toBe("seen");
    expect(want["xe-tron-be-tong"]).toBe("hidden");
    for (const id of BIG_VEHICLE_IDS)
      expect(want[id] === "hidden", id).toBe(vehicleZonesAt(toWorld(SQUEEZED_BIKE, STORY_FRONT), STORY_FRONT, BIG_VEHICLES[id]).includes("FRONT"));
    for (const id of BIG_VEHICLE_IDS) {
      const v = BIG_VEHICLES[id];
      const riders = storySteps(id)[1].riders ?? [];
      expect(riders[0], id).toMatchObject({ at: FRONT_BIKE, safe: true });
      expect(frontBikeView(v, SQUEEZED_BIKE.v), id).toBe(want[id]);
      // Cabin thấp: tài xế thấy cả bạn chen sát mũi xe → không vẽ bạn đó
      if (want[id] === "seen") expect(riders, id).toHaveLength(1);
      else expect(riders[1], id).toMatchObject({ at: SQUEEZED_BIKE, safe: false });
      for (const r of riders) expect(r.kind ?? "bike", id).toBe("bike");
      // Phần "Thử tính" (bạn cao 1,5 m): cabin thấp thì thấy được đầu bạn ngay sát mũi xe
      if (want[id] === "seen") expect(frontHiddenDistance(v, BIKE_FACE), id).toBeLessThan(SQUEEZED_BIKE.v);
    }
  });

  it("mọi bước có camera cho cả màn hình ngang và dọc, camera không đặt dưới mặt đất", () => {
    for (const id of BIG_VEHICLE_IDS) {
      for (const step of storySteps(id)) {
        for (const cam of [step.camera, step.cameraPortrait]) {
          expect(cam.position[1]).toBeGreaterThan(2);
          expect(cam.position.every(Number.isFinite) && cam.target.every(Number.isFinite)).toBe(true);
        }
      }
    }
  });

  it("nội dung chữ đủ cho cả 7 bước của mọi xe", () => {
    for (const id of BIG_VEHICLE_IDS) {
      const c = VEHICLE_CONTENT[id];
      expect(c.intro.length, id).toBeGreaterThan(40);
      for (const z of ZONE_IDS) {
        expect(c.zones[z].title, `${id} ${z}`).toMatch(/^Vùng mù/);
        expect(c.zones[z].text.length, `${id} ${z}`).toBeGreaterThan(20);
        expect(c.zones[z].tip.length, `${id} ${z}`).toBeGreaterThan(10);
      }
      expect(c.special.text.length, id).toBeGreaterThan(60);
      expect(c.tips).toHaveLength(3);
      // Không đưa mức phạt tiền, không còn chữ TODO
      const all = JSON.stringify(c);
      expect(all, id).not.toMatch(/TODO|mức phạt|\d[\d.,\s]*(đồng|triệu)/i);
    }
  });
});
