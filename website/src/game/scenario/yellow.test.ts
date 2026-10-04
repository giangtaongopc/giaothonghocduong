// Đèn vàng (Luật TTATGTĐB 36/2024/QH15, Điều 11 khoản 4 điểm b): "phải dừng lại trước vạch dừng; trường hợp đang đi
// trên vạch dừng hoặc đã đi qua vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp". Trò chơi chỉ bắt lỗi khi lúc đèn
// chuyển vàng người chơi còn dừng được bằng phanh êm (cùng ngưỡng xe máy tính dùng để quyết định dừng).

import { describe, expect, it } from "vitest";
import { buildNetwork } from "../traffic/network";
import { makeIntersection } from "../traffic/maps/intersection";
import { DT, TrafficSim } from "../traffic/sim";
import { MOTORBIKE_PLAYER } from "../traffic/player";
import { DriveRun, yellowStoppable } from "./run";
import { DRIVE_ARM } from "./worlds";

const net = buildNetwork(makeIntersection({ armLength: DRIVE_ARM }));
/** Đèn Bắc–Nam: xanh 0–25 s, vàng 25–28 s, đỏ sau đó (offset 0). */
const YELLOW_AT = 25;
const LEAD = 5;

/** Xe máy người chơi giữ ga tối đa, cách vạch dừng `dist` mét đúng lúc đèn chuyển vàng; trả về các mã lỗi. */
function rideThrough(dist: number): string[] {
  const sim = new TrafficSim(net, { seed: 1, targetCount: 0 });
  const vmax = MOTORBIKE_PLAYER.maxSpeed;
  const lane = net.byId.get("Bv3");
  if (!lane) throw new Error("thiếu làn");
  const player = sim.addPlayer({ laneId: "Bv3", s: lane.length - dist - vmax * LEAD, u: 0.85, v: vmax });
  if (!player) throw new Error("không đặt được xe");
  // Bắt đầu 5 s trước khi đèn chuyển vàng
  sim.tick = Math.round((YELLOW_AT - LEAD) / DT);
  const run = new DriveRun({ net, sim, player }, { role: "motorbike" });
  run.install();
  run.begin();
  sim.onBeforeStep = () => {
    player.cmd.throttle = 1;
    player.cmd.brake = 0;
  };
  for (let i = 0; i < Math.round(12 / DT) && run.phase !== "finished"; i++) {
    sim.step();
    if (player.vehicle.lane.junction !== null) break;
  }
  expect(player.vehicle.lane.junction, `dist ${dist}`).not.toBeNull();
  return run.events.map((e) => e.code);
}

describe("đèn vàng", () => {
  it("ngưỡng dừng êm giống xe máy tính", () => {
    // 40 km/h, phanh êm 3 m/s² cần ~20,6 m
    expect(yellowStoppable(26, 11.1, 3)).toBe(true);
    expect(yellowStoppable(12, 11.1, 3)).toBe(false);
    expect(yellowStoppable(0.3, 5, 3)).toBe(false);
  });

  it("đèn chuyển vàng khi còn cách vạch 26 m (đủ phanh êm) mà vẫn giữ ga qua vạch → lỗi đèn vàng", () => {
    const codes = rideThrough(26);
    expect(codes).toContain("YELLOW_LIGHT");
    expect(codes).not.toContain("RED_LIGHT");
  });

  it("đèn chuyển vàng khi chỉ còn 12 m (không dừng êm được) → được đi tiếp, không lỗi", () => {
    const codes = rideThrough(12);
    expect(codes).not.toContain("YELLOW_LIGHT");
    expect(codes).not.toContain("RED_LIGHT");
  });

  it("còn 40 m mà vẫn lao tới, qua vạch lúc đã đỏ → lỗi đèn đỏ", () => {
    const codes = rideThrough(40);
    expect(codes).toContain("RED_LIGHT");
    expect(codes).not.toContain("YELLOW_LIGHT");
  });
});
