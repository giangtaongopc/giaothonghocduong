import { describe, expect, it } from "vitest";
import { CommandRecorder, NEUTRAL, type ControlCommand, expandRuns, pack, quantize, unpack } from "./commands";
import { CONTROL, PHYSICS, STEP_DT } from "./config";
import { buildLabCourse, distToLines, onBumps, wheelOnLine } from "./course";
import { PI, fatan2, fcos, fsin, wrapAngle } from "./fmath";
import { GamepadAdapter } from "./gamepad";
import { KEYMAP, KEY_COMBOS, KeyboardAdapter, comboMissing, looksLikeImeKey } from "./keyboard";
import { maxSteerAt } from "./physics";
import { OneHandMonitor, SaSession } from "./session";
import { TouchAdapter, classifyThumb, nextSignal, tiltAngle, tiltToSteer } from "./touch";

const both = (c: Partial<ControlCommand>): ControlCommand => ({ ...NEUTRAL, leftGrip: true, rightGrip: true, ...c });
const run = (s: SaSession, c: ControlCommand, sec: number) => {
  for (let i = 0; i < Math.round(sec / STEP_DT); i++) s.step(c);
};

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

describe("vật lý + thăng bằng (tất định)", () => {
  it("cùng chuỗi lệnh → cùng kết quả tới từng bit (phát lại được)", () => {
    const course = buildLabCourse();
    const a = new SaSession(course, "keyboard");
    const script: [ControlCommand, number][] = [
      [both({ throttle: 0.6 }), 3],
      [both({ throttle: 0.4, steer: 0.5 }), 2],
      [both({ throttle: 0.3, steer: -0.7, signal: "left" }), 2],
      [both({ frontBrake: 0.5, rearBrake: 0.5 }), 2],
    ];
    for (const [c, s] of script) run(a, c, s);
    const b = new SaSession(course, "keyboard");
    for (const c of expandRuns(a.recorder.runs)) b.step(c);
    expect(b.bike).toEqual(a.bike);
    expect(b.stats).toEqual(a.stats);
  });

  it("chạy đều trên đường thẳng không mất thăng bằng; góc lái tối đa giảm khi chạy nhanh", () => {
    const s = new SaSession(buildLabCourse(), "keyboard");
    run(s, both({ throttle: 0.5 }), 3);
    expect(s.bike.v).toBeGreaterThan(PHYSICS.stableSpeed);
    expect(s.stats.footDowns + s.stats.falls).toBe(0);
    expect(s.bike.y).toBeGreaterThan(s.course.start.y + 3);
    expect(maxSteerAt(6)).toBeLessThan(maxSteerAt(1));
  });

  it("bò chậm mà đánh lái gắt → chống chân; đang chạy mà dừng hẳn ngoài ô xuất phát → chống chân", () => {
    const s = new SaSession(buildLabCourse(), "keyboard");
    run(s, both({ throttle: 0.35 }), 1.2);
    run(s, both({ throttle: 0.08, steer: 1 }), 4);
    expect(s.stats.footDowns).toBeGreaterThan(0);

    const t = new SaSession(buildLabCourse(), "keyboard");
    run(t, both({ throttle: 0.6 }), 3);
    run(t, both({ frontBrake: 1, rearBrake: 1 }), 3);
    expect(t.bike.v).toBe(0);
    expect(t.events.some((e) => e.kind === "footDown" && e.reason === "stop")).toBe(true);
  });

  it("vạch kẻ: bánh xe đè vạch được phát hiện, một lần chạm liên tục chỉ tính một lần", () => {
    const course = buildLabCourse();
    expect(wheelOnLine(course, 0.5, 5)).toBe(true);
    expect(wheelOnLine(course, 0, 5)).toBe(false);
    expect(onBumps(course, -6, 4)).toBe(true);
    // chỗ hai vòng số 8 giao nhau không có vạch
    expect(distToLines(course, 0, 21)).toBeGreaterThan(0.3);
    const s = new SaSession(course, "keyboard");
    s.bike.x = 0.48; // chạy dọc ngay trên vạch phải của làn thẳng
    s.bike.y = 0.5;
    run(s, both({ throttle: 0.5 }), 3);
    expect(s.stats.lineTouches).toBeGreaterThanOrEqual(1);
    expect(s.stats.lineTouches).toBeLessThanOrEqual(2); // bánh trước + bánh sau
  });
});

describe("lỗi lái một tay (mục 2.4)", () => {
  it("nhả một tay > 0,5 s cảnh báo, > 1,5 s ghi lỗi; dừng hẳn thì được thả tay", () => {
    const m = new OneHandMonitor();
    const seq: (string | null)[] = [];
    for (let i = 0; i < 120; i++) seq.push(m.update(false, true, STEP_DT));
    expect(seq.indexOf("warn")).toBe(Math.floor(CONTROL.oneHandWarnSec / STEP_DT));
    expect(seq.filter((x) => x === "fault").length).toBe(1);
    expect(m.update(true, true, STEP_DT)).toBe("clear");
    for (let i = 0; i < 200; i++) expect(m.update(false, false, STEP_DT)).toBeNull();
  });

  it("trong lượt chạy: nhả tay phải khi đang chạy → đúng 1 cảnh báo + 1 lỗi", () => {
    const s = new SaSession(buildLabCourse(), "touch");
    run(s, both({ throttle: 0.5 }), 2);
    run(s, { ...both({ throttle: 0 }), rightGrip: false }, 1.7);
    expect(s.stats.oneHandWarnings).toBe(1);
    expect(s.stats.oneHandFaults).toBe(1);
  });

  it("còi, xi nhan, ngoái đầu không cần buông tay nắm: không có lỗi một tay", () => {
    const s = new SaSession(buildLabCourse(), "keyboard");
    run(s, both({ throttle: 0.5 }), 1);
    run(s, both({ throttle: 0.5, horn: true, signal: "left" }), 1);
    run(s, both({ throttle: 0.5, signal: "left", look: "left" }), 0.5);
    expect(s.stats.horns).toBe(1);
    expect(s.stats.signals).toBe(1);
    expect(s.stats.looks).toBe(1);
    expect(s.stats.oneHandWarnings).toBe(0);
  });
});

describe("cảm ứng: ngón cái trượt, không nhấc", () => {
  const R = 100;
  it("phải: xuống = ga, lên = phanh trước, chéo lên ra ngoài = ngoái phải", () => {
    expect(classifyThumb("right", 0, 100, R).throttle).toBe(1);
    expect(classifyThumb("right", 5, 50, R).throttle).toBeGreaterThan(0.3);
    expect(classifyThumb("right", 0, -100, R).frontBrake).toBe(1);
    expect(classifyThumb("right", 60, -60, R).look).toBe("right");
    expect(classifyThumb("right", 5, 5, R)).toMatchObject({ throttle: 0, frontBrake: 0 });
  });
  it("trái: lên = phanh sau, ngang = xi nhan, xuống = còi, chéo lên ra ngoài = ngoái trái", () => {
    expect(classifyThumb("left", 0, -100, R).rearBrake).toBe(1);
    expect(classifyThumb("left", -60, 5, R).swipe).toBe("left");
    expect(classifyThumb("left", 60, -5, R).swipe).toBe("right");
    expect(classifyThumb("left", 0, 60, R).horn).toBe(true);
    expect(classifyThumb("left", -60, -60, R).look).toBe("left");
    expect(nextSignal("off", "left")).toBe("left");
    expect(nextSignal("left", "right")).toBe("off");
  });
  it("tay nắm theo mép màn hình; nhấc ngón = nhả tay nắm", () => {
    const t = new TouchAdapter();
    t.resize(800, 400);
    expect(t.pointerDown(1, 50, 300)).toBe("left");
    expect(t.pointerDown(2, 400, 300)).toBeNull();
    expect(t.pointerDown(3, 760, 300)).toBe("right");
    t.pointerMove(1, 0, 300); // gạt xi nhan trái
    expect(t.sample(STEP_DT)).toMatchObject({ leftGrip: true, rightGrip: true, signal: "left" });
    t.pointerUp(3);
    expect(t.sample(STEP_DT).rightGrip).toBe(false);
  });
});

describe("nghiêng để lái", () => {
  it("cầm ngang dựng đứng = thẳng; xoay như vặn tay lái sang phải = lái phải; có vùng chết", () => {
    // màn hình ngang (xoay 90°), máy dựng đứng: beta 0, gamma −90
    const zero = tiltAngle(0, -89.9, 90)!;
    expect(Math.abs(zero)).toBeLessThan(0.01);
    const right = tiltAngle(15, -89.9, 90)!;
    expect(right).toBeGreaterThan(0.2);
    expect(tiltToSteer(right, zero)).toBeGreaterThan(0.4);
    expect(tiltToSteer(tiltAngle(-15, -89.9, 90)!, zero)).toBeLessThan(-0.4);
    expect(tiltToSteer(zero + (1 * PI) / 180, zero)).toBe(0);
    expect(tiltToSteer(zero + (60 * PI) / 180, zero)).toBe(1);
    // máy nằm phẳng: không đo được
    expect(tiltAngle(0, 0, 90)).toBeNull();
  });
});

describe("bàn phím tư thế 10 ngón", () => {
  it("F/J là hai tay nắm; giữ K ga tăng dần theo đường cong; thả là nhả ga; lái có quán tính", () => {
    const k = new KeyboardAdapter();
    k.keyDown(KEYMAP.leftGrip);
    k.keyDown(KEYMAP.rightGrip);
    k.keyDown(KEYMAP.throttle);
    k.keyDown(KEYMAP.steerRight);
    const first = k.sample(STEP_DT);
    expect(first.leftGrip && first.rightGrip).toBe(true);
    expect(first.throttle).toBeLessThan(0.05);
    expect(first.steer).toBeLessThan(0.1);
    let c = first;
    for (let i = 0; i < 120; i++) c = k.sample(STEP_DT);
    expect(c.throttle).toBe(1);
    expect(c.steer).toBe(1);
    k.keyUp(KEYMAP.throttle);
    expect(k.sample(STEP_DT).throttle).toBe(0);
    k.keyDown(KEYMAP.signalLeft);
    expect(k.sample(STEP_DT).signal).toBe("left");
    k.keyDown(KEYMAP.signalOff);
    expect(k.sample(STEP_DT).signal).toBe("off");
  });
  it("kiểm tra tổ hợp: báo phím chưa nhận được; nhận ra bộ gõ tiếng Việt", () => {
    const combo = KEY_COMBOS[1];
    const down = new Set([KEYMAP.leftGrip, KEYMAP.rightGrip, KEYMAP.throttle, KEYMAP.steerLeft]);
    expect(comboMissing(combo, down)).toEqual([KEYMAP.horn]);
    expect(looksLikeImeKey({ code: "", key: "ư" })).toBe(true);
    expect(looksLikeImeKey({ code: "KeyW", key: "w" })).toBe(false);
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
