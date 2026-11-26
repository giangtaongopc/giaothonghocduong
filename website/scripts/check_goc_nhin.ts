// Kiểm tra thiết kế các tình huống động của màn "Góc nhìn đa tình huống" (chạy: npm run check:goc-nhin).
// Thay cho unit test khi Vitest trên máy chưa chạy được – các phép thử giống hệt nhau, lỗi thì thoát mã 1.
//  1. Tái lập: chạy lại cùng bước bấm "đi" ra đúng cùng kết quả.
//  2. Đèn đỏ: người chấp hành đèn dừng trước vạch, không vượt khi còn đỏ.
//  3. Người "khuất" lúc đứng chờ thật sự không thể thấy từ ghế lái; người "thấy được" thì thấy (phép tính tầm nhìn chung).
//  4. Bấm đi ngay khi được phép → va chạm; chờ người đi đường đi qua → an toàn.
import { strict as assert } from "node:assert";
import { SCENARIOS_IT_XE, RE_PHAI, LUI_XE } from "../src/game/levels/goc-nhin-da-tinh-huong/scenarios";
import { createRun, lightAt, replayTo, runWithGoAt, stepRun, type Run } from "../src/game/levels/goc-nhin-da-tinh-huong/sim";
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
  for (let t = 0; t < 200; t += 0.05) if (lightAt(sc.light, t).state === "green") return t;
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

console.log(fails ? `\n${fails} phép thử SAI` : "\nTất cả phép thử đúng");
process.exit(fails ? 1 : 0);
