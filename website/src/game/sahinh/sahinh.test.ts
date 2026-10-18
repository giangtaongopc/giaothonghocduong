import { describe, expect, it } from "vitest";
import { CommandRecorder, NEUTRAL, type ControlCommand, expandRuns, pack, quantize, unpack } from "./commands";
import { CONTROL, EXAM_COURSE, PHYSICS, STEP_DT } from "./config";
import { buildExamCourse, distToLines, onBumps, sectionAt, wheelOnLine } from "./course";
import { PI, fatan2, fcos, fsin, wrapAngle } from "./fmath";
import { GamepadAdapter } from "./gamepad";
import { HoldAdapter, KEY_COMBOS, actionOfCode, comboMissing, looksLikeImeKey, toggleSignal } from "./keyboard";
import { maxSteerAt } from "./physics";
import { OneHandMonitor, SaSession } from "./session";
import { tiltAngle, tiltToSteer } from "./touch";

const both = (c: Partial<ControlCommand>): ControlCommand => ({ ...NEUTRAL, leftGrip: true, rightGrip: true, ...c });
const run = (s: SaSession, c: ControlCommand, sec: number) => {
  for (let i = 0; i < Math.round(sec / STEP_DT); i++) s.step(c);
};
const course = buildExamCourse();

/** Người lái tự động bám lộ trình gợi ý (pure pursuit) – để kiểm tra sân chạy được từ đầu tới đích. */
function autopilot(s: SaSession, maxSec = 300) {
  const route = s.course.route;
  let idx = 0;
  const visited: number[] = [];
  for (let i = 0; i < maxSec / STEP_DT && s.finishedAt === null; i++) {
    const b = s.bike;
    let best = idx;
    let bd = Infinity;
    for (let j = idx; j < Math.min(route.length, idx + 25); j++) {
      const d = Math.hypot(route[j].x - b.x, route[j].y - b.y);
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    idx = best;
    let k = idx;
    while (k < route.length - 1 && Math.hypot(route[k].x - b.x, route[k].y - b.y) < 1.6) k++;
    const tgt = route[k];
    const err = wrapAngle(fatan2(tgt.x - b.x, tgt.y - b.y) - b.heading);
    const sec = sectionAt(s.course, b.x, b.y)?.id ?? null;
    if (sec && visited[visited.length - 1] !== sec) visited.push(sec);
    const vt = sec === 1 || sec === 3 ? 1.9 : 2.6;
    s.step(both({ steer: Math.max(-1, Math.min(1, (2.2 * err) / Math.max(0.15, maxSteerAt(b.v)))), throttle: b.v < vt ? 0.5 : 0.05, frontBrake: b.v > vt + 0.4 ? 0.3 : 0 }));
  }
  return visited;
}

describe("toán tất định (fmath)", () => {
  it("sin / cos / atan2 khớp Math tới 1e-9 trên toàn dải góc", () => {
    for (let a = -20; a <= 20; a += 0.0137) {
      expect(Math.abs(fsin(a) - Math.sin(a))).toBeLessThan(1e-9);
      expect(Math.abs(fcos(a) - Math.cos(a))).toBeLessThan(1e-9);
    }
    for (let y = -3; y <= 3; y += 0.37) for (let x = -3; x <= 3; x += 0.41) expect(Math.abs(fatan2(y, x) - Math.atan2(y, x))).toBeLessThan(1e-9);
    expect(wrapAngle(3 * PI)).toBeCloseTo(PI);
  });
});

describe("lệnh điều khiển chung", () => {
  it("lượng tử hoá ổn định, nén chuỗi lệnh và giải nén đúng từng bước", () => {
    const c = both({ steer: 0.33, throttle: 0.5, signal: "left", look: "right", horn: true });
    expect(quantize(quantize(c))).toEqual(quantize(c));
    expect(unpack(pack(c)).signal).toBe("left");
    const r = new CommandRecorder();
    for (let i = 0; i < 100; i++) r.push(c);
    for (let i = 0; i < 5; i++) r.push(NEUTRAL);
    expect(r.runs.length).toBe(2);
    expect(r.steps).toBe(105);
    expect([...expandRuns(r.runs)].length).toBe(105);
  });
});

describe("sân sa hình: 4 bài đúng thứ tự (sơ đồ người dùng gửi 19/10)", () => {
  it("người lái tự động đi theo mũi tên: qua bài 1 → 2 → 3 → 4 rồi về đích", () => {
    const s = new SaSession(course, "keyboard");
    const visited = autopilot(s);
    expect(s.finishedAt).not.toBeNull();
    expect(visited).toEqual([1, 2, 3, 4]);
    expect(s.stats.falls).toBe(0);
  });

  it("có vạch giới hạn, vạch cản xen kẽ, cửa vào / ra hình số 8 không có vạch, đường gồ ghề", () => {
    const f = EXAM_COURSE.figure8;
    const r1 = f.radius + f.width / 2;
    const at = (cy: number, deg: number) => ({ x: f.x + r1 * Math.cos((deg * Math.PI) / 180), y: cy + r1 * Math.sin((deg * Math.PI) / 180) });
    const entry = at(f.yTop, f.entryDeg);
    const exit = at(f.yBottom, f.exitDeg);
    expect(distToLines(course, entry.x, entry.y)).toBeGreaterThan(0.3);
    expect(distToLines(course, exit.x, exit.y)).toBeGreaterThan(0.3);
    expect(wheelOnLine(course, f.x + r1, f.yTop)).toBe(true); // mép ngoài vòng trên (phía đông) có vạch
    expect(course.obstacles.length).toBe(EXAM_COURSE.slalom.bars.length);
    const st = EXAM_COURSE.straight;
    expect(wheelOnLine(course, 0, st.y + st.width / 2)).toBe(true);
    expect(wheelOnLine(course, 0, st.y)).toBe(false);
    expect(onBumps(course, 0, EXAM_COURSE.bumps.y)).toBe(true);
    expect(course.bumpStrips.length).toBeGreaterThan(10);
  });
});

describe("vật lý + thăng bằng (tất định)", () => {
  it("cùng chuỗi lệnh → cùng kết quả tới từng bit (phát lại được)", () => {
    const a = new SaSession(course, "keyboard");
    autopilot(a, 40);
    const b = new SaSession(course, "keyboard");
    for (const c of expandRuns(a.recorder.runs)) b.step(c);
    expect(b.bike).toEqual(a.bike);
    expect(b.stats).toEqual(a.stats);
  });

  it("rồ ga từ chỗ đứng yên không bị chống chân; góc lái tối đa giảm khi chạy nhanh", () => {
    const s = new SaSession(course, "keyboard");
    run(s, both({ throttle: 0.5 }), 3);
    expect(s.bike.v).toBeGreaterThan(PHYSICS.stableSpeed);
    expect(s.stats.footDowns + s.stats.falls).toBe(0);
    expect(maxSteerAt(6)).toBeLessThan(maxSteerAt(1));
  });

  it("bò chậm mà đánh lái gắt → chống chân; đang chạy mà dừng hẳn giữa sân → chống chân", () => {
    const s = new SaSession(course, "keyboard");
    run(s, both({ throttle: 0.35 }), 2);
    run(s, both({ throttle: 0.05, steer: 1 }), 5);
    expect(s.stats.footDowns).toBeGreaterThan(0);

    const t = new SaSession(course, "keyboard");
    run(t, both({ throttle: 0.6 }), 2.5);
    run(t, both({ frontBrake: 1, rearBrake: 1 }), 3);
    expect(t.bike.v).toBe(0);
    expect(t.events.some((e) => e.kind === "footDown" && e.reason === "stop")).toBe(true);
  });
});

describe("lỗi lái một tay (còn dùng cho tay nắm sau này) + còi, xi nhan, ngoái đầu", () => {
  it("nhả một tay > 0,5 s cảnh báo, > 1,5 s ghi lỗi; dừng hẳn thì được thả tay", () => {
    const m = new OneHandMonitor();
    const seq: (string | null)[] = [];
    for (let i = 0; i < 120; i++) seq.push(m.update(false, true, STEP_DT));
    expect(seq.indexOf("warn")).toBe(Math.floor(CONTROL.oneHandWarnSec / STEP_DT));
    expect(seq.filter((x) => x === "fault").length).toBe(1);
    expect(m.update(true, true, STEP_DT)).toBe("clear");
    for (let i = 0; i < 200; i++) expect(m.update(false, false, STEP_DT)).toBeNull();
  });

  it("bàn phím / nút bấm coi như hai tay luôn nắm: không bao giờ có lỗi một tay", () => {
    const s = new SaSession(course, "keyboard");
    const h = new HoldAdapter();
    h.press("throttle", "ArrowUp");
    for (let i = 0; i < 180; i++) s.step(h.sample(STEP_DT, s.bike.v));
    h.press("signalLeft", "KeyQ");
    h.press("horn", "Space");
    for (let i = 0; i < 60; i++) s.step(h.sample(STEP_DT, s.bike.v));
    expect(s.stats.horns).toBe(1);
    expect(s.stats.signals).toBe(1);
    expect(s.stats.oneHandWarnings).toBe(0);
  });
});

describe("bàn phím kiểu game đua xe", () => {
  it("↑ ga tăng dần, thả là nhả; ← → lái có quán tính; Q bật / bấm lại tắt xi nhan", () => {
    const h = new HoldAdapter();
    h.press(actionOfCode("ArrowUp")!, "ArrowUp");
    h.press(actionOfCode("ArrowRight")!, "ArrowRight");
    const first = h.sample(STEP_DT, 2);
    expect(first.throttle).toBeLessThan(0.05);
    expect(first.steer).toBeLessThan(0.1);
    let c = first;
    for (let i = 0; i < 120; i++) c = h.sample(STEP_DT, 2);
    expect(c.throttle).toBe(1);
    expect(c.steer).toBe(1);
    h.release("ArrowUp");
    expect(h.sample(STEP_DT, 2).throttle).toBe(0);
    h.press("signalLeft", "KeyQ");
    h.release("KeyQ");
    expect(h.sample(STEP_DT, 2).signal).toBe("left");
    h.press("signalLeft", "KeyQ");
    expect(h.sample(STEP_DT, 2).signal).toBe("off");
    expect(toggleSignal("left", "right")).toBe("right");
    expect(actionOfCode("KeyW")).toBe("throttle");
  });

  it("đang đứng yên: ← → là ngoái đầu quan sát (không lái); đang chạy thì là lái", () => {
    const h = new HoldAdapter();
    h.press("steerLeft", "ArrowLeft");
    const still = h.sample(STEP_DT, 0);
    expect(still.look).toBe("left");
    expect(still.steer).toBe(0);
    const moving = h.sample(STEP_DT, 2);
    expect(moving.look).toBeNull();
    expect(moving.steer).toBeLessThan(0);
  });

  it("kiểm tra tổ hợp: báo phím chưa nhận được; nhận ra bộ gõ tiếng Việt", () => {
    expect(comboMissing(KEY_COMBOS[2], new Set(["ArrowUp", "ArrowLeft"]))).toEqual(["Space"]);
    expect(looksLikeImeKey({ code: "", key: "ư" })).toBe(true);
    expect(looksLikeImeKey({ code: "KeyW", key: "w" })).toBe(false);
  });
});

describe("nghiêng để lái (tuỳ chọn trên điện thoại)", () => {
  it("cầm ngang dựng đứng = thẳng; xoay như vặn tay lái sang phải = lái phải; có vùng chết", () => {
    const zero = tiltAngle(0, -89.9, 90)!;
    expect(Math.abs(zero)).toBeLessThan(0.01);
    const right = tiltAngle(15, -89.9, 90)!;
    expect(right).toBeGreaterThan(0.2);
    expect(tiltToSteer(right, zero)).toBeGreaterThan(0.4);
    expect(tiltToSteer(tiltAngle(-15, -89.9, 90)!, zero)).toBeLessThan(-0.4);
    expect(tiltToSteer(zero + (1 * PI) / 180, zero)).toBe(0);
    expect(tiltToSteer(zero + (60 * PI) / 180, zero)).toBe(1);
    expect(tiltAngle(0, 0, 90)).toBeNull();
  });
});

describe("tay cầm game", () => {
  it("coi như hai tay luôn nắm; cò phải ga; mũi tên trái bật xi nhan trái", () => {
    const g = new GamepadAdapter();
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    buttons[7] = { pressed: true, value: 0.8 };
    buttons[14] = { pressed: true, value: 1 };
    const c = g.sample({ axes: [0.5, 0, 0, 0], buttons });
    expect(c).toMatchObject({ leftGrip: true, rightGrip: true, throttle: 0.8, signal: "left" });
    expect(c.steer).toBeGreaterThan(0.4);
  });
});
