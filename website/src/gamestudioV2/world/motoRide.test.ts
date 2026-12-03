import { describe, expect, it } from "vitest";
import { createGestures, holdSignal, signalArmDirection, stepGestures } from "../character/riderGestures";
import {
  MOTO,
  RIDE_HEADING,
  RIDE_PROFILES,
  rearViewText,
  checkMirror,
  createMotoRide,
  inDestination,
  rearView,
  rideStartActor,
  sideForZoneChange,
  stepMoto,
  stepMotoRide,
  zoneOf,
  type MotoRideState,
} from "./motoRide";
import { RIDE, laneU, rideBounds, xFromU, OUTWARD, SLICE } from "./slice";
import { createStreetTraffic, routeLightAt, stepStreetTraffic, type StreetVehicle } from "./streetTraffic";
import type { V2Actor } from "../walkSim";

/** Lái tới hoành độ u (giữ hướng −Z), mỗi bước 0,05 s; trả về sự kiện. */
function steerTo(s: MotoRideState, a: V2Actor, u: number, vehicles: StreetVehicle[] = [], light: "red" | "green" = "green", seconds = 6) {
  const ev = [];
  for (let t = 0; t < seconds; t += 0.05) {
    const prev = { x: a.x, z: a.z };
    const du = u - laneU(a.x);
    // lệch hướng nhẹ về phía u mục tiêu rồi trả lái
    const want = RIDE_HEADING - Math.max(-0.35, Math.min(0.35, du * 0.5)) * OUTWARD;
    a.heading = want;
    stepMoto(a, { forward: 0.6, turn: 0 }, 0.05);
    ev.push(...stepMotoRide(s, prev, a, vehicles, 0.05, light));
    if (Math.abs(du) < 0.05) break;
  }
  a.heading = RIDE_HEADING;
  return ev;
}

/** Chạy thẳng theo làn trong `seconds` giây. */
function cruise(s: MotoRideState, a: V2Actor, seconds: number) {
  const ev = [];
  for (let t = 0; t < seconds; t += 0.05) {
    const prev = { x: a.x, z: a.z };
    stepMoto(a, { forward: 0.5, turn: 0 }, 0.05);
    ev.push(...stepMotoRide(s, prev, a, [], 0.05, "green"));
  }
  return ev;
}

describe("đoạn chạy xe gắn máy – làn xe phía Tây Nguyễn Huệ", () => {
  it("bố cục: xuất phát sát lề ngoài, trong khung chạy; điểm dừng sau vạch dừng thứ hai; vạch dừng ứng với lối qua đường thật z ≈ 115,7", () => {
    const a = rideStartActor();
    const b = rideBounds();
    expect(a.x).toBeGreaterThanOrEqual(b.x0);
    expect(a.x).toBeLessThanOrEqual(b.x1);
    expect(zoneOf(laneU(a.x))).toBe(0);
    expect(RIDE.destination.z).toBeLessThan(RIDE.stopLineZ - 10);
    expect(RIDE.stopLineZ).toBeGreaterThan(115.7 + 2);
    expect(RIDE.start.z).toBeLessThan(SLICE.crosswalk.from.z - SLICE.crosswalk.width / 2);
  });

  it("trái / phải khớp hệ toạ độ three.js: chạy −Z mà vào phía phố đi bộ là sang TRÁI (cùng phía tay trái báo hiệu)", () => {
    expect(sideForZoneChange(0, 1)).toBe("left");
    expect(sideForZoneChange(2, 1)).toBe("right");
    const left = signalArmDirection(RIDE_HEADING, "left");
    // tay trái chỉ về phía u giảm (vào trong)
    expect(laneU(SLICE.westLanes[1] + left[0]) - laneU(SLICE.westLanes[1])).toBeLessThan(-0.9);
  });

  it("xe máy tăng tốc mượt, không lùi, không vượt tốc độ tối đa", () => {
    const a = rideStartActor();
    stepMoto(a, { forward: -1, turn: 0 }, 0.1);
    expect(a.speed).toBe(0);
    for (let i = 0; i < 100; i++) stepMoto(a, { forward: 1, turn: 0 }, 0.1);
    expect(a.speed).toBeCloseTo(MOTO.maxSpeed, 6);
    expect(a.z).toBeLessThan(RIDE.start.z);
  });

  it("tay lái tự trả: thả phím rẽ thì hướng xe dần về dọc làn; lệch lớn (quay đầu) thì không kéo về", () => {
    const a = { ...rideStartActor(), speed: 5, heading: RIDE_HEADING + 0.3 };
    for (let i = 0; i < 40; i++) stepMoto(a, { forward: 0.7, turn: 0 }, 0.05);
    expect(Math.abs(a.heading - RIDE_HEADING)).toBeLessThan(0.05);
    const b = { ...rideStartActor(), z: 150, speed: 3, heading: RIDE_HEADING + 1.5 };
    stepMoto(b, { forward: 0.5, turn: 0 }, 0.05);
    expect(b.heading).toBeCloseTo(RIDE_HEADING + 1.5, 6);
  });

  it("vào làn đúng cách (nhìn gương, xi nhan trái, đường thông) – không lỗi; nhắc tắt xi nhan", () => {
    const s = createMotoRide();
    const a = rideStartActor();
    expect(checkMirror(s, a, []).vehicle).toBeNull();
    s.blinker = "left";
    const ev = steerTo(s, a, 3.3);
    expect(s.faults).toEqual([]);
    expect(s.stage).toBe("ride");
    expect(s.zone).toBe(1);
    const more = cruise(s, a, 5);
    expect([...ev, ...more].some((e) => e.kind === "hint" && /tắt xi nhan/.test(e.text))).toBe(true);
  });

  it("vào làn không xi nhan, không nhìn gương – ghi hai lỗi, có trích điều luật", () => {
    const s = createMotoRide();
    const a = rideStartActor();
    const ev = steerTo(s, a, 3.3);
    expect(s.faults).toEqual(["merge_no_signal", "merge_no_mirror"]);
    expect(ev.find((e) => e.fault === "merge_no_signal")!.text).toMatch(/Điều 15 khoản 2/);
  });

  it("gương thấy xe đang tới sát phía sau → vào làn lúc đó là không an toàn", () => {
    const s = createMotoRide();
    const a = rideStartActor();
    const car: StreetVehicle = { id: 1, kind: "car", lane: 0, x: SLICE.westLanes[0], z: a.z + 9, speed: 8, cruise: 8, length: 4.4, color: 0 };
    const r = rearView(a, [car], "left");
    expect(r.vehicle).toBe(car);
    expect(r.danger).toBe(true);
    checkMirror(s, a, [car]);
    s.blinker = "left";
    steerTo(s, a, 3.3, [car]);
    expect(s.faults).toContain("merge_unsafe");
  });

  it("chuyển làn không xi nhan → lỗi Điều 13 khoản 2; có xi nhan → không lỗi", () => {
    const s = createMotoRide();
    const a = rideStartActor();
    checkMirror(s, a, []);
    s.blinker = "left";
    steerTo(s, a, 3.3);
    s.blinker = null;
    steerTo(s, a, 0);
    expect(s.faults).toEqual(["lane_no_signal"]);
    s.blinker = "right";
    steerTo(s, a, 3.3);
    expect(s.faults).toEqual(["lane_no_signal"]);
  });

  it("qua vạch dừng khi đèn đỏ → lỗi; đèn xanh → không", () => {
    for (const light of ["red", "green"] as const) {
      const s = createMotoRide();
      s.zone = 1;
      s.stage = "ride";
      const a: V2Actor = { x: SLICE.westLanes[0], z: RIDE.stopLineZ + 1, heading: RIDE_HEADING, speed: 5 };
      const prev = { x: a.x, z: a.z };
      a.z = RIDE.stopLineZ - 0.5;
      stepMotoRide(s, prev, a, [], 0.05, light);
      expect(s.faults.includes("red_light")).toBe(light === "red");
    }
  });

  it("quay đầu chạy ngược chiều → lỗi Điều 15 khoản 4", () => {
    const s = createMotoRide();
    const a: V2Actor = { x: SLICE.westLanes[1], z: 150, heading: 0, speed: 4 };
    s.zone = zoneOf(laneU(a.x));
    s.stage = "ride";
    for (let i = 0; i < 30; i++) stepMotoRide(s, { x: a.x, z: a.z }, a, [], 0.05, "green");
    expect(s.faults).toEqual(["wrong_way"]);
  });

  it("tấp vào lề tại điểm dừng: cần xi nhan phải; dừng hẳn trong vòng vàng thì hoàn thành", () => {
    const s = createMotoRide();
    s.zone = 1;
    s.stage = "pullover";
    s.mirrorAt = 0;
    const a: V2Actor = { x: xFromU(3.3), z: RIDE.destination.z + 1.5, heading: RIDE_HEADING, speed: 2 };
    s.blinker = "right";
    steerTo(s, a, RIDE.destination.u, [], "green", 3);
    expect(s.zone).toBe(0);
    expect(s.faults).toEqual([]);
    a.speed = 0;
    a.x = xFromU(RIDE.destination.u);
    a.z = RIDE.destination.z;
    expect(inDestination(a)).toBe(true);
    const ev = stepMotoRide(s, { x: a.x, z: a.z }, a, [], 0.05, "green");
    expect(s.stage).toBe("done");
    expect(ev.some((e) => e.kind === "done")).toBe(true);
  });

  it("dừng trong vòng vàng nhưng còn xa lề → nhắc nhích sát lề; dừng sát lề (chưa qua vạch trễ) không xi nhan → lỗi, vẫn hoàn thành", () => {
    const s = createMotoRide();
    s.zone = 1;
    s.stage = "pullover";
    const a: V2Actor = { x: xFromU(2.6), z: RIDE.destination.z, heading: RIDE_HEADING, speed: 0 };
    const ev = stepMotoRide(s, { x: a.x, z: a.z }, a, [], 0.05, "green");
    expect(s.stage).toBe("pullover");
    expect(ev.some((e) => /sát lề/.test(e.text))).toBe(true);
    a.x = xFromU(3.8);
    stepMotoRide(s, { x: a.x, z: a.z }, a, [], 0.05, "green");
    expect(s.zone).toBe(1);
    expect(s.stage).toBe("done");
    expect(s.faults).toEqual(["pullover_no_signal"]);
  });

  it("dòng xe đi sau xe người chơi trên cùng làn và dừng ở vạch dừng thứ hai khi đèn đỏ", () => {
    const sim = createStreetTraffic(7);
    const player = { x: SLICE.westLanes[0], z: 150, halfW: 0.45, length: 1.9 };
    for (let i = 0; i < 1200; i++) {
      stepStreetTraffic(sim, 0.05, [player]);
      for (const v of sim.vehicles) {
        if (Math.abs(v.x - player.x) < 0.9 && v.z > player.z) expect(v.z - v.length / 2).toBeGreaterThanOrEqual(player.z + player.length / 2 - 0.01);
        // xe đứng chờ đèn đỏ ở vạch thứ hai không lấn qua vạch
        if (routeLightAt(sim.time) === "red" && v.speed === 0 && v.z - v.length / 2 > RIDE.stopLineZ - 3 && v.z < RIDE.stopLineZ + 20)
          expect(v.z - v.length / 2).toBeGreaterThanOrEqual(RIDE.stopLineZ - 0.6);
      }
    }
    // có xe xếp hàng sau người chơi
    expect(sim.vehicles.some((v) => Math.abs(v.x - player.x) < 0.9 && v.z > player.z && v.z < player.z + 12)).toBe(true);
  });
});

describe("đoạn chạy xe đạp / xe đạp điện (xe thô sơ) trên làn phía Tây", () => {
  it("vào làn bên phải trong cùng có ngoái nhìn sau + giơ tay trái → không lỗi; lời nhắc nói về tay báo rẽ", () => {
    const s = createMotoRide("bike");
    const a = rideStartActor();
    checkMirror(s, a, []);
    s.blinker = "left";
    const ev = steerTo(s, a, 2.6);
    expect(s.faults).toEqual([]);
    expect(s.stage).toBe("ride");
    expect(ev.map((e) => e.text).join(" ")).toMatch(/Hạ tay/);
  });

  it("chưa giơ tay + chưa ngoái nhìn → lỗi dẫn Điều 15 khoản 2, lời lỗi nói về tín hiệu bằng tay (không nói xi nhan)", () => {
    const s = createMotoRide("ebike");
    const a = rideStartActor();
    const ev = steerTo(s, a, 2.6);
    expect(s.faults).toContain("merge_no_signal");
    expect(s.faults).toContain("merge_no_mirror");
    const txt = ev
      .filter((e) => e.kind === "fault")
      .map((e) => e.text)
      .join(" ");
    expect(txt).toMatch(/bằng tay/);
    expect(txt).toMatch(/Điều 15 khoản 2/);
    expect(txt).not.toMatch(/xi nhan/);
  });

  it("xe thô sơ vào làn giữa → lỗi phải đi làn bên phải trong cùng (Điều 13 khoản 3), dù có báo rẽ", () => {
    const s = createMotoRide("bike");
    const a = rideStartActor();
    checkMirror(s, a, []);
    s.blinker = "left";
    steerTo(s, a, 2.6);
    expect(s.faults).toEqual([]);
    steerTo(s, a, 0);
    expect(s.faults).toContain("primitive_lane");
    expect(s.faults).not.toContain("lane_no_signal");
  });

  it("xe gắn máy đổi sang làn giữa có xi nhan thì không lỗi (quy định làn bên phải chỉ áp cho xe thô sơ)", () => {
    const s = createMotoRide("moto");
    const a = rideStartActor();
    checkMirror(s, a, []);
    s.blinker = "left";
    steerTo(s, a, 2.6);
    steerTo(s, a, 0);
    expect(s.faults).not.toContain("primitive_lane");
  });

  it("xe đạp chạy chậm hơn xe đạp điện, xe đạp điện chậm hơn xe gắn máy (nhịp gameplay)", () => {
    const top = (v: "bike" | "ebike" | "moto") => {
      const a = rideStartActor();
      for (let i = 0; i < 200; i++) stepMoto(a, { forward: 1, turn: 0 }, 0.05, rideBounds(), RIDE_PROFILES[v]);
      return a.speed;
    };
    expect(top("bike")).toBeLessThan(top("ebike"));
    expect(top("ebike")).toBeLessThan(top("moto"));
    expect(top("moto")).toBeCloseTo(MOTO.maxSpeed, 5);
  });

  it("ngoái nhìn sau: lời mô tả không nói 'gương'", () => {
    expect(rearViewText(rearView(rideStartActor(), [], "left"), "bike")).toMatch(/^Ngoái nhìn sau/);
    expect(rearViewText(rearView(rideStartActor(), [], "left"), "moto")).toMatch(/^Gương/);
  });
});

describe("tay báo rẽ giữ liên tục khi chuyển hướng (xe thô sơ)", () => {
  it("holdSignal giữ tay quá 3 giây, hạ khi bỏ", () => {
    const g = createGestures();
    for (let t = 0; t < 6; t += 0.05) {
      holdSignal(g, "left");
      stepGestures(g, 0.05, true);
    }
    expect(g.signal).toBe("left");
    expect(g.signalWeight).toBe(1);
    holdSignal(g, null);
    for (let t = 0; t < 1; t += 0.05) stepGestures(g, 0.05, true);
    expect(g.signal).toBeNull();
    expect(g.signalWeight).toBe(0);
  });
});
