import { describe, expect, it } from "vitest";
import { CommandRecorder, NEUTRAL, type ControlCommand, expandRuns, pack, quantize, unpack } from "./commands";
import { type AssistLevel, CONTROL, EXAM_COURSE, PHYSICS, STEP_DT } from "./config";
import { DRILLS, type DrillId, buildCourse, buildExamCourse, distToLines, lineClearance, onBumps, sectionAt, wheelOnLine } from "./course";
import { PI, fatan2, fcos, fsin, wrapAngle } from "./fmath";
import { detectBinding, GamepadAdapter, snapOf, type PadLike } from "./gamepad";
import { HoldAdapter, KEY_COMBOS, actionOfCode, comboMissing, looksLikeImeKey, toggleSignal } from "./keyboard";
import { frontWheel, integrateMotion, maxLeanAt, predictPath, turnRadius } from "./physics";
import { OneHandMonitor, SaSession } from "./session";
import { tiltAngle, tiltToSteer } from "./touch";
import { PROCEDURE, StartCheck } from "./procedure";

const both = (c: Partial<ControlCommand>): ControlCommand => ({ ...NEUTRAL, leftGrip: true, rightGrip: true, engine: true, ...c });
/** Nổ máy cho bộ phím / nút (chỉ nổ được khi xe đứng yên, ở số N) rồi vào số 1 */
const startEngine = (h: HoldAdapter) => {
  h.press("engine", "KeyN");
  h.release("KeyN");
  h.sample(STEP_DT, 0);
  h.press("shiftUp", "KeyX");
  h.release("KeyX");
};
const run = (s: SaSession, c: ControlCommand, sec: number) => {
  for (let i = 0; i < Math.round(sec / STEP_DT); i++) s.step(c);
};
const course = buildExamCourse();

/** Người lái tự động bám lộ trình chuẩn (pure pursuit → độ nghiêng cần có → lệnh lái). */
function autopilot(s: SaSession, maxSec = 300) {
  const route = s.course.route;
  const visited: number[] = [];
  for (let i = 0; i < maxSec / STEP_DT && s.finishedAt === null; i++) {
    const b = s.bike;
    const idx = s.tracker.idx;
    let k = idx;
    while (k < route.length - 1 && Math.hypot(route[k].x - b.x, route[k].y - b.y) < 1.8) k++;
    const tgt = route[k];
    const ld = Math.max(0.6, Math.hypot(tgt.x - b.x, tgt.y - b.y));
    const alpha = wrapAngle(fatan2(tgt.x - b.x, tgt.y - b.y) - b.heading);
    const curvature = (2 * Math.sin(alpha)) / ld;
    const lean = curvature / PHYSICS.turnGain;
    const sec = sectionAt(s.course, b.x, b.y)?.id ?? null;
    if (sec && visited[visited.length - 1] !== sec) visited.push(sec);
    const vt = sec === 1 || sec === 3 || s.course.drill !== "ca-bai" ? 2.0 : 2.6;
    s.step(both({ steer: Math.max(-1, Math.min(1, lean / maxLeanAt(Math.max(b.v, 0.5)))), throttle: vt / PHYSICS.maxSpeed }));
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
    const c = both({ steer: 0.33, throttle: 0.4, signal: "left", look: "right", horn: true });
    expect(quantize(quantize(c))).toEqual(quantize(c));
    expect(unpack(pack(c)).signal).toBe("left");
    expect(unpack(pack(c)).engine).toBe(true);
    expect(unpack(pack({ ...c, engine: false })).engine).toBe(false);
    const r = new CommandRecorder();
    for (let i = 0; i < 100; i++) r.push(c);
    for (let i = 0; i < 5; i++) r.push(NEUTRAL);
    expect(r.runs.length).toBe(2);
    expect(r.steps).toBe(105);
    expect([...expandRuns(r.runs)].length).toBe(105);
  });
});

describe("mô hình chuyển động v2: rẽ theo độ nghiêng, ga theo nấc", () => {
  const fresh = () => ({ x: 0, y: 0, heading: 0, v: 0, lean: 0, leanRate: 0 });

  it("giữ lái cố định → chạy vòng tròn đúng bán kính 1 / (hệ số rẽ × nghiêng)", () => {
    const b = fresh();
    const cmd = both({ steer: 0.6, throttle: 2 / PHYSICS.maxSpeed });
    for (let i = 0; i < 600; i++) {
      const { nx, ny } = integrateMotion(b, cmd, STEP_DT);
      b.x = nx;
      b.y = ny;
    }
    const R = turnRadius(b.lean);
    // bán kính đo từ quỹ đạo: tốc độ / tốc độ quay
    expect(b.v / (PHYSICS.turnGain * b.lean * b.v)).toBeCloseTo(R, 5);
    expect(R).toBeGreaterThan(2);
    expect(R).toBeLessThan(6);
  });

  it("độ nghiêng tới mục tiêu không vọt lố / lắc (giảm chấn), nghiêng tối đa giảm khi chạy nhanh", () => {
    const b = { ...fresh(), v: 2 };
    const cmd = both({ steer: 1, throttle: 2 / PHYSICS.maxSpeed });
    let peak = 0;
    for (let i = 0; i < 240; i++) {
      integrateMotion(b, cmd, STEP_DT);
      peak = Math.max(peak, b.lean);
    }
    expect(peak).toBeLessThanOrEqual(maxLeanAt(2) * 1.02);
    expect(maxLeanAt(4.5)).toBeLessThan(maxLeanAt(1) * 0.6);
  });

  it("lệnh ga giữ nguyên thì xe đạt đúng tốc độ tương ứng; phanh dừng hẳn", () => {
    const s = new SaSession(course, "keyboard");
    run(s, both({ throttle: 0.4 }), 6);
    expect(s.bike.v).toBeCloseTo(0.4 * PHYSICS.maxSpeed, 1);
    run(s, both({ throttle: 0, frontBrake: 1, rearBrake: 1 }), 3);
    expect(s.bike.v).toBe(0);
  });

  it("đường dự đoán khớp đường xe đi thật với cùng lệnh", () => {
    const s = new SaSession(course, "keyboard");
    run(s, both({ throttle: 0.4 }), 3);
    const cmd = quantize(both({ throttle: 0.4, steer: 0.5 }));
    const pts = predictPath(s.bike, cmd, 1.5, 0.1, STEP_DT);
    run(s, cmd, 1.5);
    const end = pts[pts.length - 1];
    expect(Math.hypot(end.x - s.bike.x, end.y - s.bike.y)).toBeLessThan(0.05);
  });

  it("cùng chuỗi lệnh → cùng kết quả tới từng bit (phát lại được)", () => {
    const a = new SaSession(course, "keyboard");
    autopilot(a, 40);
    const b = new SaSession(course, "keyboard");
    for (const c of expandRuns(a.recorder.runs)) b.step(c);
    expect(b.bike).toEqual(a.bike);
    expect(b.stats).toEqual(a.stats);
  });
});

describe("thăng bằng + 3 mức hỗ trợ", () => {
  const crawl = (assist: AssistLevel) => {
    const s = new SaSession(course, "keyboard", { assist });
    run(s, both({ throttle: 0.3 }), 3);
    run(s, both({ throttle: 0.06, steer: 1 }), 6);
    return s.stats;
  };
  it("bò chậm mà lái gắt: Thi thật chạm chân; Làm quen tự giữ thăng bằng; Luyện tập ít hơn Thi thật", () => {
    const thi = crawl("thi");
    const luyen = crawl("luyen");
    const quen = crawl("quen");
    expect(thi.footDowns + thi.falls).toBeGreaterThan(0);
    expect(luyen.footDowns + luyen.falls).toBeLessThanOrEqual(thi.footDowns + thi.falls);
    expect(quen.footDowns + quen.falls).toBe(0);
  });

  it("rồ ga từ chỗ đứng yên không bị chống chân; dừng hẳn giữa sân thì phải chống chân", () => {
    const s = new SaSession(course, "keyboard");
    run(s, both({ throttle: 0.5 }), 4);
    expect(s.stats.footDowns + s.stats.falls).toBe(0);
    run(s, both({ frontBrake: 1, rearBrake: 1 }), 3);
    expect(s.events.some((e) => e.kind === "footDown" && e.reason === "stop")).toBe(true);
    expect(s.stats.score).toBe(95); // chống chân trừ điểm
  });

  it("phanh dừng rồi lên ga đi tiếp ngay (< 1 giây) thì không tính chống chân", () => {
    const s = new SaSession(buildCourse("thang"), "keyboard");
    run(s, both({ throttle: 0.5 }), 3);
    for (let i = 0; i < 300 && s.bike.v > 0; i++) s.step(both({ frontBrake: 1, rearBrake: 1 }));
    expect(s.bike.v).toBe(0);
    run(s, both({}), 0.5);
    run(s, both({ throttle: 0.5 }), 2);
    expect(s.stats.footDowns).toBe(0);
    expect(s.stats.score).toBe(100);
  });

  it("Làm quen: ga tự động – không cần bấm ga xe vẫn chạy", () => {
    const s = new SaSession(course, "touch", { assist: "quen" });
    run(s, both({}), 4);
    expect(s.bike.v).toBeGreaterThan(1.5);
    expect(s.stats.assist).toBe("quen");
  });
});

describe("sân + bài tập làm quen (đặc tả nâng cấp mục 4, 5)", () => {
  it("người lái tự động: cả bài đi đúng thứ tự 1 → 2 → 3 → 4 rồi về đích", () => {
    const s = new SaSession(course, "keyboard");
    const visited = autopilot(s);
    expect(s.finishedAt).not.toBeNull();
    expect(visited).toEqual([1, 2, 3, 4]);
    expect(s.stats.falls).toBe(0);
    expect(s.stats.completed).toBe(true);
    expect(s.stats.routeDevCm).toBeLessThan(40);
  });

  for (const d of DRILLS.filter((x) => x.id !== "ca-bai"))
    it(`bài tập "${d.name}" có xuất phát, lộ trình, đích – chạy được tới đích`, () => {
      const s = new SaSession(buildCourse(d.id as DrillId), "keyboard", { assist: "luyen" });
      autopilot(s, 120);
      expect(s.finishedAt).not.toBeNull();
      expect(s.stats.drill).toBe(d.id);
    });

  it("có vạch giới hạn, vạch cản xen kẽ, cửa vào / ra hình số 8 không có vạch, đường gồ ghề", () => {
    const f = EXAM_COURSE.figure8;
    const r1 = f.radius + f.width / 2;
    // cửa vào (góc trên phải vòng trên) / cửa ra (bên trái vòng dưới): không có vạch; chỗ thắt ở khúc eo vẫn có vạch
    expect(distToLines(course, course.gates.in.x, course.gates.in.y)).toBeGreaterThan(0.3);
    expect(distToLines(course, course.gates.out.x, course.gates.out.y)).toBeGreaterThan(0.3);
    // cửa hẹp vừa làn + hai đoạn vạch "trụ cửa" chìa ra ngoài ở hai mép
    const gi = course.gates.in;
    const ux = (gi.x - f.x) / r1;
    const uy = (gi.y - f.yTop) / r1;
    const e = (f.gateInDeg * PI) / 180 + Math.asin(f.gateWidth / 2 / r1);
    const edge = { x: f.x + (r1 + f.gateStub / 2) * Math.cos(e), y: f.yTop + (r1 + f.gateStub / 2) * Math.sin(e) };
    expect(wheelOnLine(course, edge.x, edge.y)).toBe(true);
    expect(wheelOnLine(course, gi.x + ux * (f.gateStub / 2), gi.y + uy * (f.gateStub / 2))).toBe(false); // giữa cửa: trống
    expect(course.gates.in.x).toBeGreaterThan(f.x);
    expect(course.gates.in.y).toBeGreaterThan(f.yTop);
    expect(course.gates.out.x).toBeLessThan(f.x - f.radius);
    expect(Math.abs(course.gates.out.y - f.yBottom)).toBeLessThan(f.radius);
    const waist = (f.yTop + f.yBottom) / 2;
    const cusp = Math.sqrt(r1 * r1 - ((f.yTop - f.yBottom) / 2) ** 2);
    expect(wheelOnLine(course, f.x - cusp, waist)).toBe(true);
    expect(wheelOnLine(course, f.x + cusp, waist)).toBe(true);
    expect(wheelOnLine(course, f.x + r1, f.yTop)).toBe(true);
    expect(course.obstacles.length).toBe(EXAM_COURSE.slalom.bars.length);
    const st = EXAM_COURSE.straight;
    expect(wheelOnLine(course, 0, st.y + st.width / 2)).toBe(true);
    expect(wheelOnLine(course, 0, st.y)).toBe(false);
    expect(onBumps(course, 0, EXAM_COURSE.bumps.y)).toBe(true);
  });

  it("hình số 8 theo sơ đồ: vào cửa trên phải, rẽ phải, vòng trên ngược → vòng dưới thuận (một vòng số 8) → nửa hình số 3 (thêm vòng trên), ra cửa trái vòng dưới", () => {
    const f = EXAM_COURSE.figure8;
    const waist = (f.yTop + f.yBottom) / 2;
    const seq: string[] = [];
    const r = course.route;
    for (let i = 1; i < r.length; i++) {
      const a = r[i - 1];
      const b = r[i];
      for (const [name, cy] of [
        ["trên", f.yTop],
        ["dưới", f.yBottom],
      ] as const) {
        const d = Math.hypot(b.x - f.x, b.y - cy);
        if (Math.abs(d - f.radius) > 0.05 || Math.abs(b.y - waist) < 0.3) continue;
        // tích có hướng (tâm → a) × (a → b): âm = theo chiều kim đồng hồ
        const cross = (a.x - f.x) * (b.y - a.y) - (a.y - cy) * (b.x - a.x);
        const tag = `${name} ${cross < 0 ? "thuận" : "ngược"}`;
        if (seq[seq.length - 1] !== tag) seq.push(tag);
      }
    }
    // đoạn cuối: men mép trái vòng dưới (đi xuống = ngược chiều) tới cửa ra
    expect(seq).toEqual(["trên ngược", "dưới thuận", "trên ngược", "dưới ngược"]);
    // lộ trình đi qua cửa vào trước, cửa ra sau; ra khỏi hình số 8 rồi mới tới đường thẳng
    const nearest = (g: { x: number; y: number }) => {
      let best = -1;
      let bd = Infinity;
      r.forEach((p, i) => {
        const d = Math.hypot(p.x - g.x, p.y - g.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      return { i: best, d: bd };
    };
    const gi = nearest(course.gates.in);
    const go = nearest(course.gates.out);
    expect(gi.d).toBeLessThan(0.6);
    expect(go.d).toBeLessThan(0.6);
    expect(gi.i).toBeLessThan(go.i);
    // lộ trình chuẩn không đè vạch ở bất kỳ đâu (kể cả chỗ thắt khúc eo khi men mép trái xuống cửa ra)
    for (const p of r) expect(distToLines(course, p.x, p.y)).toBeGreaterThan(course.lineHalf + course.tireHalf + 0.15);
  });

  it("chạm vạch trừ 5 điểm / lần ở mọi bài (đè liên tục, hai bánh cùng lúc chỉ tính một lần); 100 điểm cả bài, dưới 80 là trượt", () => {
    const f = EXAM_COURSE.figure8;
    const s = new SaSession(buildCourse("so8"), "keyboard");
    s.bike.x = f.x;
    s.bike.y = f.yTop + f.radius + f.width / 2; // đè vạch ngoài vòng trên
    s.bike.heading = PI / 2;
    run(s, both({}), 0.5);
    expect(s.stats.penaltyPoints).toBe(5);
    expect(s.drain().filter((e) => e.kind === "lineTouch" && e.points > 0).length).toBe(1);
    const st = EXAM_COURSE.straight;
    const t2 = new SaSession(course, "keyboard");
    t2.bike.x = 0;
    t2.bike.y = st.y + st.width / 2;
    t2.bike.heading = -PI / 2;
    run(t2, both({}), 0.5);
    expect(t2.stats.penaltyPoints).toBe(5);
    expect(t2.stats.score).toBe(95);
    // chạm thêm: 80 điểm vẫn đạt, 75 điểm là trượt
    for (let i = 0; i < 4; i++) {
      t2.bike.y = st.y;
      run(t2, both({}), 1.1);
      t2.bike.y = st.y + st.width / 2;
      run(t2, both({}), 0.2);
      if (i === 2) expect(t2.stats).toMatchObject({ score: 80, failed: false });
    }
    expect(t2.stats).toMatchObject({ score: 75, failed: true });
    expect(t2.drain().some((e) => e.kind === "fail")).toBe(true);
  });

  it("bảng lỗi: đè vạch cản ≠ đè vạch giới hạn; quá 03 phút cứ 15 giây −5; lỗi ghi mã + thời điểm + vị trí", () => {
    const sl = EXAM_COURSE.slalom;
    const s = new SaSession(course, "keyboard");
    const bar = course.obstacles[0];
    s.bike.x = bar[0].x;
    s.bike.y = (bar[0].y + bar[1].y) / 2; // giữa vạch cản đầu tiên
    s.bike.heading = PI / 2;
    run(s, both({}), 0.3);
    expect(s.faults[0]).toMatchObject({ code: "DE_VACH_CAN", points: 5 });
    expect(s.faults[0].x).toBeCloseTo(bar[0].x, 0);
    expect(sl.bars.length).toBeGreaterThan(0);
    const o = new SaSession(course, "keyboard");
    run(o, both({}), 180 + 31); // đứng yên trong ô xuất phát: không chống chân, chỉ quá giờ
    expect(o.faults.map((f) => f.code)).toEqual(["QUA_THOI_GIAN", "QUA_THOI_GIAN"]);
    expect(o.stats.score).toBe(90);
    const d = new SaSession(buildCourse("so8"), "keyboard");
    run(d, both({}), 200); // bài tập nhỏ: không tính quá giờ
    expect(d.faults.length).toBe(0);
  });

  it("báo gần vạch: xe giữa làn đường thẳng (hướng tây) cách đều hai vạch, vạch phía bắc ở bên phải", () => {
    const st = EXAM_COURSE.straight;
    const b = { x: 0, y: st.y, heading: -PI / 2 };
    const c = lineClearance(course, [frontWheel(b), b], b.heading);
    const expectGap = st.width / 2 - course.lineHalf - course.tireHalf;
    expect(c.left).toBeCloseTo(expectGap, 2);
    expect(c.right).toBeCloseTo(expectGap, 2);
    expect(c.rightAt!.y).toBeGreaterThan(st.y);
  });
});

describe("bàn phím: ga giữ / buông, lái mượt", () => {
  it("chưa nổ máy: giữ ga không có ga; nổ máy khi đứng yên; tắt máy lúc đang chạy vẫn tắt (session tính trượt)", () => {
    const h = new HoldAdapter();
    h.press("gas", "ArrowUp");
    expect(h.sample(STEP_DT, 0)).toMatchObject({ engine: false, throttle: 0 });
    h.release("ArrowUp");
    startEngine(h);
    expect(h.engine).toBe(true);
    h.press("gas", "ArrowUp");
    expect(h.sample(STEP_DT, 0).throttle).toBeGreaterThan(0);
    h.press("engine", "KeyN"); // đang chạy 3 m/s: tắt được máy
    h.release("KeyN");
    expect(h.sample(STEP_DT, 3)).toMatchObject({ engine: false, throttle: 0 });
  });

  it("luật trượt: tắt máy khi đang chạy; chạy sai đường (lệch xa lộ trình > 1,5 s)", () => {
    const s = new SaSession(buildCourse("thang"), "keyboard");
    run(s, both({ throttle: 0.5 }), 3);
    run(s, both({ throttle: 0.5, engine: false }), 0.1);
    expect(s.stats).toMatchObject({ failed: true, failReason: "TAT_MAY_KHI_CHAY" });
    const o = new SaSession(buildCourse("thang"), "keyboard", { assist: "thi" });
    run(o, both({ throttle: 0.5 }), 2);
    o.bike.y += 6; // văng xa khỏi lộ trình
    run(o, both({ throttle: 0.5 }), 1);
    expect(o.stats.failed).toBe(false);
    run(o, both({ throttle: 0.5 }), 1);
    expect(o.stats).toMatchObject({ failed: true, failReason: "SAI_TRINH_TU" });
  });

  it("máy tắt thì xe không chạy dù có lệnh ga; nổ máy mới chạy; sự kiện nổ / tắt máy", () => {
    const s = new SaSession(course, "keyboard");
    run(s, both({ throttle: 0.4, engine: false }), 3);
    expect(s.bike.v).toBe(0);
    run(s, both({ throttle: 0.4 }), 3);
    expect(s.bike.v).toBeGreaterThan(1);
    expect(s.events.some((e) => e.kind === "engine" && e.on)).toBe(true);
  });

  it("giữ ↑ ga tăng dần; BUÔNG ga xe vẫn bò đều (không tụt tốc khi ôm cua); giữ ↓ phanh dừng hẳn rồi đứng yên", () => {
    const h = new HoldAdapter();
    startEngine(h);
    const s = new SaSession(course, "keyboard", { assist: "thi" });
    h.press(actionOfCode("ArrowUp")!, "ArrowUp");
    expect(h.sample(STEP_DT, 0).throttle).toBeLessThan(0.05); // vặn ga từ từ
    for (let i = 0; i < 150; i++) s.step(h.sample(STEP_DT, s.bike.v));
    expect(h.throttle).toBe(1);
    const fast = s.bike.v;
    h.release("ArrowUp");
    for (let i = 0; i < 300; i++) s.step(h.sample(STEP_DT, s.bike.v));
    expect(h.gear).toBe(1);
    expect(h.throttle).toBeCloseTo(PHYSICS.gearIdle[1] / PHYSICS.gearMax[1]);
    expect(s.bike.v).toBeLessThanOrEqual(fast);
    expect(s.bike.v).toBeCloseTo(PHYSICS.gearIdle[1], 0); // bò đều
    h.press(actionOfCode("ArrowDown")!, "ArrowDown");
    for (let i = 0; i < 120; i++) s.step(h.sample(STEP_DT, s.bike.v));
    expect(s.bike.v).toBe(0);
    expect(h.throttle).toBe(0);
    h.release("ArrowDown");
    for (let i = 0; i < 60; i++) s.step(h.sample(STEP_DT, s.bike.v));
    expect(s.bike.v).toBe(0); // dừng hẳn rồi thì đứng yên, không tự bò
  });

  it("hỗ trợ bám đường (Làm quen / Luyện tập): lái chưa chuẩn vẫn bám làn; Thi thật thì văng ra", () => {
    const dev = (assist: AssistLevel) => {
      const s = new SaSession(buildCourse("tron"), "keyboard", { assist });
      let worst = 0;
      for (let i = 0; i < 6 / STEP_DT; i++) {
        s.step(both({ throttle: 0.45, steer: -0.3 })); // lái gần đúng (vòng ngược chiều kim đồng hồ = lái trái) nhưng chưa đủ
        worst = Math.max(worst, s.tracker.dev);
      }
      return worst;
    };
    expect(dev("luyen")).toBeLessThan(0.6);
    expect(dev("thi")).toBeGreaterThan(dev("luyen") * 2);
  });

  it("xe số: số 1–2 kéo mạnh, số 3 êm, số 4 yếu; xuất phát số nào cũng được; đang chạy số 4 mà phanh gần dừng thì CHẾT MÁY (−5), nổ lại được", () => {
    const after = (gear: number, sec: number) => {
      const s = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" });
      run(s, both({ throttle: 1, gear }), sec);
      return s;
    };
    expect(after(1, 0.8).bike.v).toBeGreaterThan(after(3, 0.8).bike.v * 1.6); // số 1 phóng nhanh hơn hẳn
    const s3 = after(3, 4); // xuất phát thẳng số 3 (như thi sa hình)
    expect(s3.faults.length).toBe(0);
    expect(s3.bike.v).toBeGreaterThan(3);
    const top = (gear: number) => {
      const s = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" });
      for (let g = 1; g <= gear; g++) run(s, both({ throttle: 1, gear: g }), g === gear ? 5 : 1.5); // lên số dần
      expect(s.stalled).toBe(false);
      return s.bike.v;
    };
    expect(top(1)).toBeCloseTo(PHYSICS.gearMax[1], 1);
    expect(top(3)).toBeGreaterThan(top(2));
    const still = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" });
    run(still, both({ throttle: 0, gear: 4 }), 5); // đứng yên ở số 4, không ga: ly hợp nhả, không chết máy
    expect(still.faults.length).toBe(0);
    const s = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" });
    run(s, both({ throttle: 1, gear: 4 }), 6); // xuất phát số 4: lên tốc chậm, không chết máy
    expect(s.faults.length).toBe(0);
    expect(s.bike.v).toBeGreaterThan(2);
    for (let i = 0; i < 600 && s.engineOn; i++) s.step(both({ gear: 4, frontBrake: 1, rearBrake: 1 })); // phanh gần dừng mà quên về số
    expect(s.faults[0].code).toBe("CHET_MAY"); // (xe trôi tới dừng hẳn sau đó thì còn tính chạm chân)
    expect(s.faults.filter((f) => f.code === "CHET_MAY").length).toBe(1);
    expect(s.stalled).toBe(true);
    expect(s.engineOn).toBe(false);
    run(s, both({ throttle: 1, gear: 4 }), 1); // còn khoá nổ – máy vẫn chết, không có ga
    expect(s.engineOn).toBe(false);
    run(s, both({ engine: false, gear: 1 }), 2); // tắt khoá (không phải lỗi tắt máy khi chạy)
    run(s, both({ throttle: 1, gear: 1 }), 2); // nổ lại số 1
    expect(s.engineOn).toBe(true);
    expect(s.bike.v).toBeGreaterThan(1);
    expect(s.stats.failed).toBe(false);
    const low = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" });
    run(low, both({ throttle: 1, gear: 2 }), 3);
    run(low, both({ throttle: 0, gear: 2, frontBrake: 1, rearBrake: 1 }), 0.6);
    run(low, both({ throttle: 0.5, gear: 2 }), 2);
    expect(low.faults.filter((f) => f.code === "CHET_MAY").length).toBe(0);
    const quen = new SaSession(buildCourse("thang"), "keyboard", { assist: "quen" });
    run(quen, both({ gear: 4 }), 5); // Làm quen: ga tự động, không mô phỏng số
    expect(quen.faults.length).toBe(0);
  });

  it("xe số: máy tắt luôn ở số N, không sang số được; nổ máy ở N rồi mới vào số 1; số N rồ ga xe không đi", () => {
    const h = new HoldAdapter();
    expect(h.gear).toBe(0);
    h.press("shiftUp", "KeyX"); // chưa nổ máy: không vào số
    h.release("KeyX");
    expect(h.sample(STEP_DT, 0).gear).toBe(0);
    h.press("engine", "KeyN");
    h.release("KeyN");
    expect(h.sample(STEP_DT, 0)).toMatchObject({ engine: true, gear: 0 });
    const s = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" });
    run(s, both({ throttle: 1, gear: 0 }), 2);
    expect(s.bike.v).toBe(0);
    h.press("shiftUp", "KeyX");
    h.release("KeyX");
    expect(h.sample(STEP_DT, 0).gear).toBe(1);
    h.press("engine", "KeyN"); // tắt máy khi đứng yên: về N
    h.release("KeyN");
    expect(h.sample(STEP_DT, 0)).toMatchObject({ engine: false, gear: 0 });
  });

  it("bàn phím X / Z tăng / giảm số (1 → 4), lệnh mang theo số", () => {
    const h = new HoldAdapter();
    startEngine(h);
    for (let i = 0; i < 5; i++) {
      h.press(actionOfCode("KeyX")!, "KeyX");
      h.release("KeyX");
    }
    expect(h.sample(STEP_DT, 2).gear).toBe(4);
    h.press(actionOfCode("KeyZ")!, "KeyZ");
    expect(h.sample(STEP_DT, 2).gear).toBe(3);
    expect(quantize(both({ gear: 3 })).gear).toBe(3);
  });

  it("nút PHANH (điện thoại): đang giữ GA mà bóp PHANH thì phanh và cắt ga", () => {
    const h = new HoldAdapter();
    startEngine(h);
    h.press("gas", "p1");
    for (let i = 0; i < 30; i++) h.sample(STEP_DT, 2);
    h.press("brake", "p2");
    let c = h.sample(STEP_DT, 2);
    for (let i = 0; i < 20; i++) c = h.sample(STEP_DT, 2);
    expect(c.throttle).toBe(0);
    expect(c.frontBrake).toBe(1);
  });

  it("← → lái tăng dần, thả ra tự trả về; đứng yên (không ga) thì ← → là ngoái đầu", () => {
    const h = new HoldAdapter();
    startEngine(h);
    h.press("gas", "ArrowUp");
    h.press("steerRight", "ArrowRight");
    const first = h.sample(STEP_DT, 2);
    expect(first.steer).toBeLessThan(0.1);
    let c = first;
    for (let i = 0; i < 60; i++) c = h.sample(STEP_DT, 2);
    expect(c.steer).toBe(1);
    h.release("ArrowRight");
    c = h.sample(STEP_DT, 2);
    expect(c.steer).toBeGreaterThan(0.9); // trả về TỪ TỪ
    for (let i = 0; i < 60; i++) c = h.sample(STEP_DT, 2);
    expect(c.steer).toBe(0);
    const g = new HoldAdapter();
    g.press("steerLeft", "ArrowLeft");
    expect(g.sample(STEP_DT, 0)).toMatchObject({ look: "left", steer: 0 });
  });

  it("Q bật / bấm lại tắt xi nhan; kiểm tra tổ hợp phím; nhận ra bộ gõ tiếng Việt", () => {
    const h = new HoldAdapter();
    h.press("signalLeft", "KeyQ");
    h.release("KeyQ");
    expect(h.sample(STEP_DT, 2).signal).toBe("left");
    h.press("signalLeft", "KeyQ");
    expect(h.sample(STEP_DT, 2).signal).toBe("off");
    expect(toggleSignal("left", "right")).toBe("right");
    expect(comboMissing(KEY_COMBOS[2], new Set(["ArrowUp", "ArrowLeft"]))).toEqual(["Space"]);
    expect(looksLikeImeKey({ code: "", key: "ư" })).toBe(true);
  });

  it("bàn phím / nút bấm coi như hai tay luôn nắm: không có lỗi một tay", () => {
    const s = new SaSession(course, "keyboard");
    const h = new HoldAdapter();
    startEngine(h);
    h.press("gas", "ArrowUp");
    h.press("gas", "KeyW");
    for (let i = 0; i < 240; i++) s.step(h.sample(STEP_DT, s.bike.v));
    expect(s.bike.v).toBeGreaterThan(1);
    expect(s.stats.oneHandWarnings).toBe(0);
  });
});

describe("lỗi lái một tay (giữ cho tay nắm sau này)", () => {
  it("nhả một tay > 0,5 s cảnh báo, > 1,5 s ghi lỗi; dừng hẳn thì được thả tay", () => {
    const m = new OneHandMonitor();
    const seq: (string | null)[] = [];
    for (let i = 0; i < 120; i++) seq.push(m.update(false, true, STEP_DT));
    expect(seq.indexOf("warn")).toBe(Math.floor(CONTROL.oneHandWarnSec / STEP_DT));
    expect(seq.filter((x) => x === "fault").length).toBe(1);
    expect(m.update(true, true, STEP_DT)).toBe("clear");
  });
});

describe("nghiêng để lái (tuỳ chọn trên điện thoại)", () => {
  it("cầm ngang dựng đứng = thẳng; xoay như vặn tay lái sang phải = lái phải; có vùng chết", () => {
    const zero = tiltAngle(0, -89.9, 90)!;
    expect(Math.abs(zero)).toBeLessThan(0.01);
    const right = tiltAngle(15, -89.9, 90)!;
    expect(tiltToSteer(right, zero)).toBeGreaterThan(0.4);
    expect(tiltToSteer(tiltAngle(-15, -89.9, 90)!, zero)).toBeLessThan(-0.4);
    expect(tiltToSteer(zero + (1 * PI) / 180, zero)).toBe(0);
    expect(tiltAngle(0, 0, 90)).toBeNull();
  });
});

describe("tay cầm game", () => {
  it("coi như hai tay luôn nắm; cò phải = tốc độ muốn giữ; mũi tên trái bật xi nhan trái", () => {
    const g = new GamepadAdapter();
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    buttons[7] = { pressed: true, value: 0.8 };
    buttons[14] = { pressed: true, value: 1 };
    const c = g.sample({ axes: [0.5, 0, 0, 0], buttons });
    expect(c).toMatchObject({ leftGrip: true, rightGrip: true, throttle: 0.8, signal: "left" });
  });
});

describe("tay cầm KHÔNG chuẩn (DirectInput): cài nút", () => {
  // tay cầm rẻ có dây: cò là trục (thả = −1, bóp hết = 1), mũi tên là "hat" ở trục 9 (thả ≈ 1,2857)
  const pad = (axes: number[], pressed: number[] = []): PadLike => ({
    axes,
    buttons: Array.from({ length: 12 }, (_, i) => ({ pressed: pressed.includes(i), value: pressed.includes(i) ? 1 : 0 })),
    mapping: "",
  });
  const REST = [0, 0, 0, -1, -1, 0, 0, 0, 0, 1.2857];
  it("nhận đúng trục lái, cò ga dạng trục, mũi tên dạng hat, nút thường; bỏ qua điều khiển đã gán", () => {
    const rest = snapOf(pad(REST));
    const steer = detectBinding(rest, snapOf(pad([1, ...REST.slice(1)])));
    expect(steer).toEqual({ k: "axis", i: 0, rest: 0, full: 1 });
    const gas = detectBinding(rest, snapOf(pad([0, 0, 0, -1, 1, 0, 0, 0, 0, 1.2857])));
    expect(gas).toEqual({ k: "axis", i: 4, rest: -1, full: 1 });
    const left = detectBinding(rest, snapOf(pad([...REST.slice(0, 9), 0.7143])));
    expect(left).toEqual({ k: "hat", i: 9, v: 0.7143 });
    expect(detectBinding(rest, snapOf(pad(REST, [5])))).toEqual({ k: "btn", i: 5 });
    expect(detectBinding(rest, snapOf(pad(REST, [5])), [{ k: "btn", i: 5 }])).toBeNull();
    expect(detectBinding(rest, snapOf(pad(REST)))).toBeNull();
  });
  it("chơi theo bảng gán: cò trục bóp nửa = ga 0,5; hat ◀ bật xi nhan trái; nút nổ máy bật / tắt", () => {
    const g = new GamepadAdapter();
    g.map = {
      steer: { k: "axis", i: 0, rest: 0, full: 1 },
      throttle: { k: "axis", i: 4, rest: -1, full: 1 },
      sigLeft: { k: "hat", i: 9, v: 0.7143 },
      engine: { k: "btn", i: 9 },
    };
    const c = g.sample(pad([-0.5, 0, 0, -1, 0, 0, 0, 0, 0, 0.7143], [9]));
    expect(c.throttle).toBeCloseTo(0.5, 2);
    expect(c.steer).toBeLessThan(0);
    expect(c.signal).toBe("left");
    expect(c.engine).toBe(true);
    // thả cò → ga 0; hat thả → giữ xi nhan
    const d = g.sample(pad(REST));
    expect(d.throttle).toBe(0);
    expect(d.signal).toBe("left");
  });
});

describe("quy trình trước xuất phát (đặc tả nâng cấp mục 6)", () => {
  const wait = (c: StartCheck, cmd: Partial<ControlCommand>, sec: number) => {
    for (let i = 0; i < Math.round(sec / STEP_DT); i++) c.observe(both(cmd), STEP_DT);
  };
  it("thứ tự nào cũng được: ngoái đầu trước khi nổ máy vẫn tính; chưa nổ máy thì chưa có hiệu lệnh; Thi thật chưa đủ bước: hiệu lệnh sau signalDelayThi giây", () => {
    const c = new StartCheck(true);
    wait(c, { engine: false, look: "left" }, 1);
    expect(c.lookedLeft).toBe(true);
    expect(c.signalDue(true)).toBe(false);
    wait(c, { engine: true }, PROCEDURE.signalDelayThi - 0.5);
    expect(c.signalDue(true)).toBe(false);
    wait(c, { engine: true }, 1);
    expect(c.signalDue(true)).toBe(true);
  });

  it("Luyện tập: hiệu lệnh ngay khi đủ bước (nổ máy, ngoái trái + phải, xi nhan trái)", () => {
    const c = new StartCheck(true);
    wait(c, { engine: true }, 2);
    expect(c.signalDue(false)).toBe(false);
    wait(c, { engine: true, look: "left" }, 0.2);
    wait(c, { engine: true, look: "right" }, 0.2);
    wait(c, { engine: true, signal: "left" }, 0.1);
    expect(c.ready).toBe(true);
    expect(c.signalDue(false)).toBe(false); // đủ bước rồi còn chờ một nhịp như giám khảo ra lệnh
    wait(c, { engine: true, signal: "left" }, PROCEDURE.readyHoldSec);
    expect(c.signalDue(false)).toBe(true);
    expect(c.result()).toEqual({ enforce: true, mirrors: true, lookedLeft: true, lookedRight: true, signalAtGo: "left" });
  });

  it("chấm lúc lăn bánh: đủ bước + tắt xi nhan → không lỗi; thiếu ngoái phải → ĐÌNH CHỈ; quên tắt xi nhan / không chỉnh gương → −5", () => {
    const go = (pre: Partial<import("./procedure").PreStart>, signal: "left" | "off" = "off") => {
      const s = new SaSession(buildCourse("thang"), "keyboard", {
        assist: "thi",
        preStart: { enforce: true, mirrors: true, lookedLeft: true, lookedRight: true, signalAtGo: "left", ...pre },
      });
      run(s, both({ throttle: 0.6, signal }), 4);
      return s;
    };
    expect(go({}).faults).toEqual([]);
    const noLook = go({ lookedRight: false });
    expect(noLook.stats).toMatchObject({ failed: true, failReason: "KHONG_NGOAI_DAU" });
    expect(go({}, "left").faults.map((f) => f.code)).toEqual(["XI_NHAN_SAI_VI_TRI"]); // không tắt xi nhan, ra khỏi ô xuất phát
    const offLate = new SaSession(buildCourse("thang"), "keyboard", {
      assist: "thi",
      preStart: { enforce: true, mirrors: true, lookedLeft: true, lookedRight: true, signalAtGo: "left" },
    });
    run(offLate, both({ throttle: 0.6, signal: "left" }), 0.8); // vừa lăn bánh còn bật xi nhan
    run(offLate, both({ throttle: 0.6 }), 3); // tắt trước khi ra khỏi ô: không lỗi
    expect(offLate.faults).toEqual([]);
    expect(go({ signalAtGo: "off" }).faults.map((f) => f.code)).toEqual(["XI_NHAN_SAI_VI_TRI"]);
    expect(go({ mirrors: false }).stats.score).toBe(95);
    // có hiệu lệnh rồi mới ngoái phải / bật xi nhan rồi tắt – trước lúc lăn bánh vẫn tính
    const late = new SaSession(buildCourse("thang"), "keyboard", {
      assist: "thi",
      preStart: { enforce: true, mirrors: true, lookedLeft: true, lookedRight: false, signalAtGo: "off" },
    });
    run(late, both({ look: "right", signal: "left" }), 0.5);
    run(late, both({ throttle: 0.6 }), 2);
    expect(late.faults).toEqual([]);
    const skipped = new SaSession(buildCourse("thang"), "keyboard", { assist: "luyen" }); // bỏ qua chuẩn bị: không chấm
    run(skipped, both({ throttle: 0.6, signal: "left" }), 2);
    expect(skipped.faults).toEqual([]);
  });
});
