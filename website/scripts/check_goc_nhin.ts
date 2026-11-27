// Kiểm tra thiết kế các tình huống động của màn "Góc nhìn đa tình huống" (chạy: npm run check:goc-nhin).
// Thay cho unit test khi Vitest trên máy chưa chạy được – các phép thử giống hệt nhau, lỗi thì thoát mã 1.
//  1. Tái lập: chạy lại cùng bước bấm "đi" ra đúng cùng kết quả.
//  2. Đèn đỏ: người chấp hành đèn dừng trước vạch, không vượt khi còn đỏ.
//  3. Người "khuất" lúc đứng chờ thật sự không thể thấy từ ghế lái; người "thấy được" thì thấy (phép tính tầm nhìn chung).
//  4. Bấm đi ngay khi được phép → va chạm; chờ người đi đường đi qua → an toàn.
//  6. Chế độ Nhiều xe: bài học giữ nguyên, xe nền dừng đèn đỏ, không chồng lên xe lớn.
//  5. Mỗi tình huống dùng đúng loại xe lớn (xe buýt, container, xe bồn, xe trộn bê tông, xe giường nằm…).
import { strict as assert } from "node:assert";
import {
  SCENARIOS_IT_XE,
  RE_PHAI,
  LUI_XE,
  XE_BUYT,
  CONTAINER_VAO_CUA,
  XE_BON_CHUYEN_LAN,
  CONG_TRUONG,
  KHOI_HANH,
  BAN_DEM,
} from "../src/game/levels/goc-nhin-da-tinh-huong/scenarios";
import { createRun, lightOn, replayTo, runWithGoAt, stepRun, trafficFootprint, type Run } from "../src/game/levels/goc-nhin-da-tinh-huong/sim";
import { withTraffic } from "../src/game/levels/goc-nhin-da-tinh-huong/traffic";
import { truckTouches } from "../src/game/logic/truck";
import { ACTIVE } from "../src/game/logic/heavy";
import { actorSight } from "../src/game/levels/goc-nhin-da-tinh-huong/sight";
import { poseOf } from "../src/game/levels/ghe-tai-xe/logic";

let fails = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
  } catch (e) {
    fails++;
    console.log(`  ✗ ${name}\n    ${(e as Error).message}`);
  }
}

function runUntil(sc: typeof RE_PHAI, sec: number): Run {
  const r = createRun(sc);
  while (r.t < sec && !r.outcome) stepRun(r);
  return r;
}

/** Giây đầu tiên đèn xanh. */
function firstGreen(sc: typeof RE_PHAI): number {
  for (let t = 0; t < 200; t += 0.05) if (lightOn(sc.light, sc.axis, t).state === "green") return t;
  return -1;
}

for (const sc of SCENARIOS_IT_XE) {
  console.log(`\n${sc.title}`);
  check("tái lập: cùng bước bấm đi → cùng kết quả", () => {
    const a = runWithGoAt(sc, sc.requireGreen ? firstGreen(sc) + 0.5 : 3);
    const b = replayTo(sc, a.goStep, a.step);
    assert.equal(b.outcome, a.outcome);
    assert.deepEqual(b.actors, a.actors);
  });
}

console.log(`\n${RE_PHAI.title} – chi tiết`);
const g = firstGreen(RE_PHAI);
check(`đèn xanh lúc ${g.toFixed(1)} s; trước đó mọi người dừng trước chỗ dừng`, () => {
  const r = runUntil(RE_PHAI, g - 0.1);
  RE_PHAI.actors.forEach((a, i) => {
    assert.ok(r.actors[i].v < 0.05, `${a.id} chưa dừng hẳn (v = ${r.actors[i].v.toFixed(2)})`);
    assert.ok(r.actors[i].s <= (a.stopS ?? Infinity) + 0.06, `${a.id} vượt chỗ dừng`);
  });
});
check("lúc chờ đèn: bạn đi xe đạp KHÔNG THỂ thấy (cả khi lệch 15 cm), xe máy thấy được trong gương", () => {
  const r = runUntil(RE_PHAI, g - 0.1);
  const pose = poseOf(r.truck);
  const bike = r.actors[0];
  const moto = r.actors[1];
  for (const [dx, dy] of [
    [0, 0],
    [0.15, 0],
    [-0.15, 0],
    [0, 0.15],
    [0, -0.15],
  ]) {
    const sb = actorSight("xe-dap", bike.x + dx, bike.y + dy, bike.theta, pose);
    assert.equal(sb.best, null, `xe đạp thấy được qua ${sb.best} tại (${(bike.x + dx).toFixed(2)}, ${(bike.y + dy).toFixed(2)})`);
  }
  const sm = actorSight("xe-may", moto.x, moto.y, moto.theta, pose);
  assert.ok(sm.best === "right" || sm.best === "convex", `xe máy: ${sm.best}`);
});
check("lúc bạn đi xe đạp đang chạy lên từ phía sau: thấy được trong gương", () => {
  let seen = false;
  const r = createRun(RE_PHAI);
  while (r.t < g - 1 && !seen) {
    for (let k = 0; k < 15; k++) stepRun(r);
    const b = r.actors[0];
    if (actorSight("xe-dap", b.x, b.y, b.theta, poseOf(r.truck)).best) seen = true;
  }
  assert.ok(seen);
});
check("rẽ ngay khi đèn xanh → va chạm", () => {
  const r = runWithGoAt(RE_PHAI, g + 0.2);
  assert.equal(r.outcome, "hit", `kết quả: ${r.outcome}`);
});
check("chờ mọi người đi qua (đèn xanh + 7 s) → an toàn", () => {
  const r = runWithGoAt(RE_PHAI, g + 7);
  assert.ok(r.outcome === "safe", `kết quả: ${r.outcome} ${r.near.join(",")}`);
});
check("không rẽ suốt đèn xanh → hết lượt (chờ quá lâu)", () => {
  assert.equal(runWithGoAt(RE_PHAI, null).outcome, "timeout");
});

console.log(`\n${LUI_XE.title} – chi tiết`);
check("em nhỏ lúc cúi nhặt đồ sau đuôi xe: KHÔNG THỂ thấy", () => {
  const def = LUI_XE.actors[0];
  const r = createRun(LUI_XE);
  while (!(r.actors[0].dwellLeft > 0) && r.t < 30) stepRun(r);
  assert.ok(r.actors[0].dwellLeft > 0, "em nhỏ không dừng");
  const k = r.actors[0];
  const s = actorSight(def.kind, k.x, k.y, k.theta, poseOf(r.truck));
  assert.equal(s.best, null, `thấy được qua ${s.best}`);
});
check("xe máy: dừng trước vạch khi đèn đỏ, thấy được lúc chạy qua bên trái", () => {
  const r = createRun(LUI_XE);
  let seen = false;
  while (r.t < 20) {
    for (let k = 0; k < 10; k++) stepRun(r);
    const m = r.actors[1];
    if (actorSight("xe-may", m.x, m.y, m.theta, poseOf(r.truck)).best) seen = true;
  }
  assert.ok(seen, "không lúc nào thấy xe máy");
  const m = r.actors[1];
  assert.ok(m.v < 0.05 && m.y < -11.3, `xe máy không dừng trước vạch (y = ${m.y.toFixed(2)}, v = ${m.v.toFixed(2)})`);
});
check("lùi sớm (giây 2) → va chạm em nhỏ", () => {
  const r = runWithGoAt(LUI_XE, 2);
  assert.equal(r.outcome, "hit", `kết quả: ${r.outcome}`);
  assert.equal(r.hit?.id, "em-nho");
});
check("chờ em nhỏ về lề rồi lùi (giây 18) → an toàn", () => {
  const r = runWithGoAt(LUI_XE, 18);
  assert.equal(r.outcome, "safe", `kết quả: ${r.outcome} ${r.near.join(",")}`);
});

// ---------------------------------------------------------------------------------------------------------------
// 6 tình huống GĐ2 – cùng mẫu kiểm tra: loại xe đúng; người "khuất" lúc đó thật sự không thể thấy (người đứng yên: cả khi
// lệch 15 cm); người "thấy được" thì thấy; đi sớm → va chạm đúng người; chờ → an toàn.
// ---------------------------------------------------------------------------------------------------------------
type Sc = typeof RE_PHAI;
function sightAt(sc: Sc, id: string, t: number, dx = 0, dy = 0) {
  const r = runUntil(sc, t);
  const i = sc.actors.findIndex((a) => a.id === id);
  const a = r.actors[i];
  return actorSight(sc.actors[i].kind, a.x + dx, a.y + dy, a.theta, poseOf(r.truck)).best;
}
const JIGGLE = [
  [0, 0],
  [0.15, 0],
  [-0.15, 0],
  [0, 0.15],
  [0, -0.15],
] as const;
interface Design {
  sc: Sc;
  /** Người khuất và lúc kiểm tra (giây); still = đứng yên (thử lệch 15 cm). */
  hidden: { id: string; t: number; still?: boolean }[];
  /** Người thấy được và lúc kiểm tra. */
  visible: { id: string; t: number }[];
  /** Bấm đi lúc này (0 = ngay khi được phép) → va chạm người này. */
  early: { at: number; id: string };
  /** Bấm đi lúc này → an toàn. */
  safeAt: number;
}
const DESIGNS: Design[] = [
  {
    sc: XE_BUYT,
    hidden: [{ id: "hoc-sinh", t: 20, still: true }],
    visible: [
      { id: "hoc-sinh", t: 12 },
      { id: "xe-may", t: 5 },
    ],
    early: { at: 18, id: "hoc-sinh" },
    safeAt: 26,
  },
  { sc: CONTAINER_VAO_CUA, hidden: [], visible: [{ id: "xe-dap-dien", t: 16 }], early: { at: 0, id: "xe-dap-dien" }, safeAt: 21 },
  { sc: XE_BON_CHUYEN_LAN, hidden: [{ id: "xe-may", t: 13 }], visible: [{ id: "xe-may", t: 5 }], early: { at: 12, id: "xe-may" }, safeAt: 21 },
  {
    sc: CONG_TRUONG,
    hidden: [{ id: "em-nho", t: 17.5 }],
    visible: [
      { id: "em-nho", t: 10 },
      { id: "ban-1", t: 8 },
    ],
    early: { at: 0, id: "em-nho" },
    safeAt: 23,
  },
  {
    sc: KHOI_HANH,
    hidden: [{ id: "em-nho", t: 16, still: true }],
    visible: [
      { id: "em-nho", t: 6 },
      { id: "xe-dap-dien", t: 12 },
    ],
    early: { at: 0, id: "em-nho" },
    safeAt: 25,
  },
  {
    sc: BAN_DEM,
    hidden: [],
    visible: [
      { id: "xe-dap", t: 16 },
      { id: "di-bo", t: 20 },
    ],
    early: { at: 0, id: "di-bo" },
    safeAt: 21,
  },
];
for (const d of DESIGNS) {
  const sc = d.sc;
  console.log(`\n${sc.title} – chi tiết (${sc.heavy})`);
  check(`dùng đúng loại xe lớn: ${sc.heavy}`, () => {
    createRun(sc);
    assert.equal(ACTIVE.id, sc.heavy);
  });
  for (const h of d.hidden)
    check(`${h.id} lúc ${h.t} s: KHÔNG THỂ thấy${h.still ? " (cả khi lệch 15 cm)" : ""}`, () => {
      for (const [dx, dy] of h.still ? JIGGLE : JIGGLE.slice(0, 1)) {
        const b = sightAt(sc, h.id, h.t, dx, dy);
        assert.equal(b, null, `thấy được qua ${b} (lệch ${dx}, ${dy})`);
      }
    });
  for (const v of d.visible)
    check(`${v.id} lúc ${v.t} s: thấy được`, () => {
      assert.ok(sightAt(sc, v.id, v.t), "không thấy");
    });
  check(`đi ${d.early.at === 0 ? "ngay khi được phép" : `lúc ${d.early.at} s`} → va chạm ${d.early.id}`, () => {
    const r = runWithGoAt(sc, d.early.at);
    assert.equal(r.outcome, "hit", `kết quả: ${r.outcome}`);
    assert.equal(r.hit?.id, d.early.id);
  });
  check(`chờ, đi lúc ${d.safeAt} s → an toàn`, () => {
    const r = runWithGoAt(sc, d.safeAt);
    assert.equal(r.outcome, "safe", `kết quả: ${r.outcome} ${r.near.join(",")}`);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// GĐ3 – chế độ "Nhiều xe" (dòng xe nền traffic.ts): bài học giữ nguyên + xe nền chấp hành đèn, không chồng lên xe lớn.
// ---------------------------------------------------------------------------------------------------------------
const BUSY: { sc: Sc; early: { at: number; id: string }; safeAt: number }[] = [
  { sc: RE_PHAI, early: { at: 0, id: "xe-dap" }, safeAt: 20 },
  { sc: LUI_XE, early: { at: 2, id: "em-nho" }, safeAt: 18 },
  ...DESIGNS.map((d) => ({ sc: d.sc, early: d.early, safeAt: d.safeAt })),
];
for (const b of BUSY) {
  const sc = withTraffic(b.sc);
  console.log(`\n${b.sc.title} – chế độ Nhiều xe (${sc.traffic?.length ?? 0} xe nền)`);
  check("có dòng xe nền", () => assert.ok((sc.traffic?.length ?? 0) >= 5, `chỉ ${sc.traffic?.length} xe`));
  check("tái lập: cùng bước bấm đi → cùng kết quả (cả dòng xe nền)", () => {
    const a = runWithGoAt(sc, b.safeAt);
    const r = replayTo(sc, a.goStep, a.step);
    assert.equal(r.outcome, a.outcome);
    assert.deepEqual(r.traffic, a.traffic);
  });
  check(`đi ${b.early.at === 0 ? "ngay khi được phép" : `lúc ${b.early.at} s`} → vẫn va chạm ${b.early.id}`, () => {
    const r = runWithGoAt(sc, b.early.at);
    assert.equal(r.outcome, "hit", `kết quả: ${r.outcome}`);
    assert.equal(r.hit?.id, b.early.id);
  });
  check(`chờ, đi lúc ${b.safeAt} s → vẫn an toàn (không sượt xe nền)`, () => {
    const r = runWithGoAt(sc, b.safeAt);
    assert.equal(r.outcome, "safe", `kết quả: ${r.outcome} ${r.near.join(",")} ${r.hit?.id ?? ""}`);
  });
  check("xe nền không vượt vạch dừng khi đèn đỏ, không chồng lên xe lớn đang chờ", () => {
    const r = createRun(sc);
    const defs = sc.traffic ?? [];
    const before = r.traffic.map((t) => t.s);
    while (r.t < Math.min(sc.watchMax, 40) && !r.outcome) {
      stepRun(r);
      defs.forEach((d, i) => {
        const st = r.traffic[i];
        if (!st.on) return;
        const red = lightOn(sc.light, d.axis, r.t).state === "red";
        if (red && before[i] <= d.stopS + 0.06 && st.s > d.stopS + 0.06) assert.fail(`${d.id} vượt vạch lúc đèn đỏ (t = ${r.t.toFixed(1)})`);
        const pts = trafficFootprint(d, st);
        if (pts.some((p) => truckTouches(r.truck, p, 0))) assert.fail(`${d.id} chồng lên xe lớn (t = ${r.t.toFixed(1)})`);
        before[i] = st.s;
      });
    }
  });
}

console.log(fails ? `\n${fails} phép thử SAI` : "\nTất cả phép thử đúng");
process.exit(fails ? 1 : 0);
