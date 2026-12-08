import { describe, expect, it } from "vitest";
import {
  canUsePhone,
  createSimulation,
  FIXED_STEP,
  getAnalysis,
  getMission,
  getZones,
  roadCenterZ,
  tick,
  toTruckLocal,
  VEHICLES,
  WORLD,
  type Controls,
  type Simulation,
} from "./simulation";

const COAST: Controls = { throttle: 0, steer: 0, brake: false };
const BRAKE: Controls = { ...COAST, brake: true };
const STRAIGHT: Controls = { ...COAST, throttle: 1 };

function advance(state: Simulation, seconds: number, controls: Controls) {
  for (let i = 0; i < Math.round(seconds / FIXED_STEP); i++) state = tick(state, controls);
  return state;
}

describe("hành trình Thoát Điểm Mù", () => {
  it("tái tạo cùng tình huống và từng khung replay với cùng seed và thao tác", () => {
    const drive = (seed: number) => advance(advance(createSimulation("bicycle", seed), 4.5, STRAIGHT), 9, BRAKE);
    const first = drive(6492);
    expect(drive(6492)).toEqual(first);
    expect(drive(6493).replay[0].traffic[0].x).not.toBe(first.replay[0].traffic[0].x);
    expect(first.replay.length).toBeGreaterThan(100);
    expect(first.replay.at(-1)?.time).toBeCloseTo(first.time, 8);
  });

  it.each([["bicycle", 6.5, 292.8], ["scooter", 8.1, 291.1]] as const)(
    "%s hoàn thành bằng các nút tăng tốc, rẽ và phanh sau khi chờ xe tải",
    (vehicle, turnAt, brakeAt) => {
      let state = createSimulation(vehicle);
      for (let i = 0; i < 7200 && state.stage === "ride"; i++) {
        const frame = state.player;
        const inTurn = frame.x < 15 && frame.z < turnAt && frame.heading < Math.PI / 2 - 0.015;
        const turnToGate = frame.x >= 235 && frame.x < brakeAt;
        const gateHeading = Math.atan2(WORLD.school.x - frame.x, frame.z - WORLD.school.z);
        const steeringCorrection = turnToGate && Math.abs(gateHeading - frame.heading) > 0.016
          ? Math.sign(gateHeading - frame.heading) : 0;
        const waiting = frame.z < 27 && frame.z > 22 && state.truck.signal;
        const stoppingAtSchool = frame.x > brakeAt;
        state = tick(state, {
          throttle: waiting || stoppingAtSchool ? 0 : 1,
          steer: inTurn ? 1 : steeringCorrection,
          brake: waiting || stoppingAtSchool,
        });
      }
      const outcome = { time: state.time, player: state.player, truck: state.truck, contact: state.contact };
      expect(state.stage, JSON.stringify(outcome)).toBe("arrived");
      expect(state.contact).toBe(null);
      expect(state.safetyWaited).toBe(true);
      expect(state.redLightCrossed).toBe(false);
      expect(state.blindSeconds).toBe(0);
      expect(state.sweepSeconds).toBe(0);
      expect(state.player.x).toBeGreaterThan(292);
      expect(state.player.speed).toBeLessThanOrEqual(0.12);
      expect(state.replay.some((frame) => frame.truck.status === "turning")).toBe(true);
      expect([...new Set(state.replay.map((frame) => frame.phase))]).toEqual(["home", "blindSpot", "district", "school", "complete"]);
      expect(state.replay[0].time).toBe(0);
      expect(state.replay.at(-1)?.player).toEqual(state.player);
      expect(getAnalysis(state).title).toBe("Đã đến trường");
      expect(getMission(state).remainingDistance).toBe(0);
      expect(getMission(state).steps.every((step) => step.state === "done")).toBe(true);
    },
  );

  it("không hoàn thành khi bỏ qua mốc, chỉ chạy qua điểm đến hoặc chưa rời nhà", () => {
    const initial = createSimulation();
    expect(getMission(initial).remainingDistance).toBeGreaterThan(300);
    expect(advance(initial, 10, COAST).stage).toBe("ride");
    const passing = { ...initial, player: { ...WORLD.school, heading: Math.PI / 2, speed: 3 } };
    expect(advance(passing, 1, BRAKE).stage).toBe("ride");
    const throughRoute: Simulation = { ...passing, phase: "school" };
    expect(tick(throughRoute, STRAIGHT).stage).toBe("ride");
    expect(advance(throughRoute, 1, BRAKE).stage).toBe("arrived");
  });

  it("chỉ cho phép dùng điện thoại khi đứng yên tại điểm an toàn", () => {
    const initial = createSimulation();
    expect(canUsePhone(initial)).toBe(true);
    expect(canUsePhone(advance(initial, 0.7, STRAIGHT))).toBe(false);
    expect(canUsePhone({ ...initial, player: { ...initial.player, ...WORLD.wait } })).toBe(false);
    expect(canUsePhone({ ...initial, player: { ...initial.player, ...WORLD.phonePullout } })).toBe(true);
    expect(VEHICLES.bicycle.role).toBe("Học sinh");
    expect(VEHICLES.scooter.role).toBe("Người trưởng thành");
  });

  it("tách điểm mù di động khỏi vùng quét cố định của lần rẽ", () => {
    const initial = createSimulation();
    const first = getZones(initial.truck);
    const moved = getZones({ x: 15, z: 3.2, heading: Math.PI / 2 });
    expect(first.blind.map(({ zone }) => zone)).toEqual(["FRONT", "RIGHT", "LEFT", "REAR"]);
    expect(first.blind).not.toEqual(moved.blind);
    expect(first.sweep.cells.length).toBeGreaterThan(10);
    expect(first.sweep).toEqual(moved.sweep);
    const cell = first.blind[1].outer[0][0];
    expect(toTruckLocal(initial.truck, cell).u).toBeGreaterThanOrEqual(0);
  });

  it("khóa tình huống và thu khung cuối khi người chơi chạm xe tải", () => {
    const initial = createSimulation();
    const behindOnLane = { ...initial, player: { x: initial.truck.x, z: 21.15, heading: 0, speed: 3 } };
    const result = advance(behindOnLane, 2, STRAIGHT);
    expect(result.stage).toBe("collision");
    expect(result.contact).toBe("truck");
    expect(result.replay.at(-1)?.risk).toBe("collision");
    expect(result.replay.at(-1)?.time).toBe(result.time);
    expect(tick(result, STRAIGHT)).toBe(result);
  });

  it("ô tô dừng trước vạch khi đèn đỏ và đi qua giao lộ khi đèn xanh", () => {
    const initial = createSimulation();
    const afterNorthGreen = advance(initial, 23, COAST);
    expect(afterNorthGreen.signal).toBe("northGreen");
    expect(afterNorthGreen.traffic[0].x).toBeLessThan(WORLD.eastStopLine);
    expect(afterNorthGreen.traffic[0].speed).toBe(0);
    const afterEastGreen = advance(afterNorthGreen, 3, COAST);
    expect(afterEastGreen.signal).toBe("eastGreen");
    expect(afterEastGreen.traffic[0].x).toBeGreaterThan(afterNorthGreen.traffic[0].x);
    expect(afterEastGreen.traffic[0].speed).toBeGreaterThan(0);
    expect(afterEastGreen.traffic[0].heading).toBeGreaterThan(0);
  });

  it("dùng tim đường thực địa dọc Lý Tự Trọng và giữ ô dừng nằm trên phần đường", () => {
    expect(roadCenterZ(WORLD.dongKhoi.x)).toBeCloseTo(0, 2);
    expect(roadCenterZ(WORLD.school.x)).toBeCloseTo(-3.32, 2);
    expect(Math.abs(WORLD.school.z - roadCenterZ(WORLD.school.x))).toBeLessThan(WORLD.roadHalfWidth);
  });

  it("ghi nhận vượt đèn đỏ ngay tại vạch dừng được vẽ trước lối sang đường", () => {
    const initial = createSimulation();
    const nearLine = { ...initial, player: { x: 4, z: WORLD.northStopLine + 0.02, heading: 0, speed: 2 } };
    expect(tick(nearLine, STRAIGHT).redLightCrossed).toBe(true);
    expect(tick({ ...nearLine, player: { ...nearLine.player, z: WORLD.northStopLine + 0.2 } }, STRAIGHT).redLightCrossed).toBe(false);
  });
});
