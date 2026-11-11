// CHẨN ĐOÁN TỪNG ĐIỂM (sửa lỗi mô hình vùng mù – Việc 1): vì sao tài xế thấy / không thấy một người đứng tại (u, v).
// In lý do chi tiết cho từng điểm đặc trưng × từng điểm mắt: tia trực tiếp ra khỏi cabin qua đâu (kính / vách / bậu cửa /
// táp-lô / cột A / nóc…), có bị vật che nào chắn; mỗi gương: có điểm phản xạ không, đường mắt → gương có ra qua kính không,
// đường gương → người có bị chắn không. Dùng ĐÚNG các hàm của trace.ts / query.ts (không tính riêng).

import { add, blocked, mul, rayBox, sub, type Scene, type V3 } from "./scene";
import { mirrorReflectPoint, seesViaMirror } from "./query";
import { directSees, featureSamples, meets, meetsIndirect, personHeights } from "./trace";
import { MIRROR_SETUPS, type MirrorClass, type MirrorSetup, type PersonId } from "./specs";

const f2 = (x: number) => x.toFixed(2);

/** Tia mắt → P ra khỏi cabin ở đâu và vì sao bị chặn (nếu bị). */
export function explainDirect(sc: Scene, e: V3, P: V3): string {
  const D = sub(P, e);
  const L = Math.hypot(...D);
  const d: V3 = [D[0] / L, D[1] / L, D[2] / L];
  const h = Math.hypot(d[0], d[1]);
  const yaw = h > 1e-9 ? (Math.acos(Math.max(-1, Math.min(1, d[1] / h))) * 180) / Math.PI : 0;
  if ((yaw * Math.PI) / 180 > sc.maxYaw) return `quá góc quay đầu (lệch ${yaw.toFixed(0)}° > ${((sc.maxYaw * 180) / Math.PI).toFixed(0)}°)`;
  const hit = rayBox(e, d, sc.cab);
  if (!hit) return "mắt ngoài cabin?";
  const t = hit[1];
  const p = add(e, mul(d, t));
  const c = sc.cab;
  const eps = 1e-6;
  let face = "";
  if (Math.abs(p[1] - c.max[1]) < eps) face = "mặt trước";
  else if (Math.abs(p[1] - c.min[1]) < eps) return `ra vách sau cabin (v=${f2(p[1])})`;
  else if (Math.abs(p[0] - c.max[0]) < eps) face = "cửa phải";
  else if (Math.abs(p[0] - c.min[0]) < eps) face = "cửa trái";
  else if (Math.abs(p[2] - c.max[2]) < eps) return "ra nóc cabin";
  else if (Math.abs(p[2] - c.min[2]) < eps) return "ra sàn cabin";
  const w = sc.windows.find((x) => Math.abs(p[x.axis] - x.at) < eps);
  if (!w) return `${face}: không có ô kính`;
  const a = w.axis === 0 ? p[1] : p[0];
  if (p[2] < w.z[0]) return `${face}: dưới ${w.axis === 1 ? "mép táp-lô" : "bậu cửa"} (cắt ở z=${f2(p[2])} < ${f2(w.z[0])})`;
  if (p[2] > w.z[1]) return `${face}: trên mép trên kính (z=${f2(p[2])} > ${f2(w.z[1])})`;
  if (a < w.a[0] || a > w.a[1])
    return w.axis === 1 ? `mặt trước: trúng cột A (u=${f2(a)})` : `${face}: ngoài khung kính (v=${f2(a)}, kính từ ${f2(w.a[0])} tới ${f2(w.a[1])})`;
  // ra qua kính – có bị vật che ngoài chắn?
  for (const b of sc.occluders) {
    if (b === sc.cab) continue;
    const hb = rayBox(e, d, b);
    if (hb && hb[1] > t + 1e-6 && hb[0] < L - 1e-6) return `ra qua ${w.name} (z=${f2(p[2])}) nhưng bị ${b.name} chắn`;
  }
  return `THẤY qua ${w.name} (cắt ở z=${f2(p[2])})`;
}

/** Gương m có cho mắt e thấy P không, vì sao. */
export function explainMirror(sc: Scene, id: string, e: V3, P: V3): string {
  const m = sc.mirrors.find((x) => x.id === id)!;
  const pt = mirrorReflectPoint(m, e, P);
  if (!pt) return "ảnh không rơi vào mặt gương (ngoài phạm vi gương)";
  if (seesViaMirror(sc, m, e, P)) return "THẤY";
  const R = sub(P, pt);
  const L = Math.hypot(...R);
  const r: V3 = [R[0] / L, R[1] / L, R[2] / L];
  for (const b of sc.occluders) {
    if (blocked({ ...sc, occluders: [b] }, pt, r, 1e-6, L - 1e-6)) return `đường gương → người bị ${b.name} chắn`;
  }
  return "đường mắt → gương không ra qua ô kính / quá góc quay đầu";
}

export interface PointReport {
  label: string;
  P: [number, number];
  person: PersonId;
  seen: boolean;
  via: string[];
  lines: string[];
}

/** Đánh giá một người (mọi điểm đặc trưng, mọi điểm mắt) theo đúng tiêu chí của bản đồ + giải thích. */
export function diagnosePoint(sc: Scene, label: string, u: number, v: number, person: PersonId, setup: MirrorSetup): PointReport {
  const heights = personHeights(person);
  const cls = MIRROR_SETUPS[setup].classes as readonly MirrorClass[];
  const mirrors = sc.mirrors.filter((m) => cls.includes(m.cls));
  let direct = 0;
  let all = 0;
  const via = new Set<string>();
  const lines: string[] = [];
  heights.forEach((z, k) => {
    const P: V3 = [u, v, z];
    // cùng dải độ cao như bản đồ (trace.ts featureSamples – đỉnh đầu chỉ tính xuống dưới)
    const samples: V3[] = featureSamples(k, z).map((zz) => [u, v, zz]);
    const dSeen = samples.some((q) => sc.eyes.some((e) => directSees(sc, e, q)));
    if (dSeen) {
      direct |= 1 << k;
      all |= 1 << k;
      via.add("trực tiếp");
    }
    const mSeen = mirrors.filter((m) => samples.some((q) => sc.eyes.some((e) => seesViaMirror(sc, m, e, q)))).map((m) => m.id);
    if (mSeen.length) {
      all |= 1 << k;
      mSeen.forEach((x) => via.add(x));
    }
    lines.push(`  z=${f2(z)}${k === 0 ? " (đỉnh)" : ""}: trực tiếp ${dSeen ? "THẤY" : "không"} – tâm mắt: ${explainDirect(sc, sc.eyeCenter, P)}`);
    for (const m of mirrors) lines.push(`      gương ${m.id}: ${mSeen.includes(m.id) ? "THẤY" : explainMirror(sc, m.id, sc.eyeCenter, P)}`);
  });
  const seen = meets(direct, heights.length, "macDinh") || meetsIndirect(all, heights.length, "macDinh");
  return { label, P: [u, v], person, seen, via: [...via], lines };
}
