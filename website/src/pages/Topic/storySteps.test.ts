// Kịch bản câu chuyện 3D: lời trên màn hình phải khớp hình học – bạn gắn nhãn "tài xế không thấy" nằm TRONG vùng mù,
// bạn "an toàn" nằm NGOÀI mọi vùng mù của xe ở tư thế của bước đó.

import { describe, expect, it } from "vitest";
import { BIG_VEHICLE_IDS, BIG_VEHICLES, vehicleZonesAt } from "@/game/logic/bigVehicles";
import { forward, toWorld, type Pose } from "@/game/logic/geometry";
import { ZONE_IDS, type ZoneId } from "@/game/logic/blindZone";
import { VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { GATE_FRONT, GATE_REVERSE, MOVE_OFF, stepBasePose, storySteps, type StoryRider, type StoryStep } from "./storySteps";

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
