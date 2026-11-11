// ĐIỂM THỬ CÓ ĐÁP ÁN (sửa lỗi mô hình vùng mù – Việc 1, người dùng giao 11/11/2026): xe container, cấu hình (a) chỉ gương
// chính. Kiểm bằng phép thử từng điểm (diagnose.ts – cùng tiêu chí bản đồ) VÀ bằng bản đồ tính sẵn (data/container.json).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildScene } from "./scene";
import { diagnosePoint } from "./diagnose";
import { VISION_VEHICLES } from "./specs";
import { CONTAINER_TEST_POINTS } from "./testPoints";
import { STATE } from "./trace";
import { VisionTable, type VisionDataFile } from "./visionData";

const spec = VISION_VEHICLES.container;
const sc = buildScene(spec);
const table = new VisionTable(JSON.parse(readFileSync(join(__dirname, "data", "container.json"), "utf8")) as VisionDataFile);

describe("container – 7 điểm thử có đáp án (cấu hình a)", () => {
  for (const t of CONTAINER_TEST_POINTS(spec))
    it(`${t.id} ${t.label}: ${t.expectSeen ? "THẤY" : "KHÔNG THẤY"}`, () => {
      const r = diagnosePoint(sc, t.label, t.u, t.v, t.person, "a");
      expect(r.seen, r.lines.join("\n")).toBe(t.expectSeen);
      // bản đồ tính sẵn nói cùng một điều
      const st = table.stateAt(t.person, t.u, t.v, "a");
      expect(st === STATE.BLIND, `bản đồ: trạng thái ${st}`).toBe(!t.expectSeen);
    });
});
