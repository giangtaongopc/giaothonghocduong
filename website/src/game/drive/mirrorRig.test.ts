// GĐ3 – Nghiệm thu gương chiếu hậu: hiển thị đúng chiều (đã lật ngang), xe phía sau tiến lại thì to dần,
// và điểm mù xuất hiện tự nhiên từ góc nhìn giới hạn của gương (không vẽ tay).
// Toạ độ khung xe: đầu xe hướng −Z, +X bên phải, phía sau xe là +Z.

import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { MOTORBIKE_COCKPIT } from "./cockpit";
import { apparentWidth, makeMirrorCamera, mirrorFrame, mirrorImagePoint, reflect } from "./mirrorRig";

const { eye, mirrors } = MOTORBIKE_COCKPIT;
const [leftSpec, rightSpec] = mirrors;
const left = makeMirrorCamera(leftSpec, eye);
const right = makeMirrorCamera(rightSpec, eye);
const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

describe("gương chiếu hậu xe máy", () => {
  it("đặt gương đúng định luật phản xạ: tia mắt → gương phản xạ thành hướng nhìn của camera gương", () => {
    for (const m of mirrors) {
      const f = mirrorFrame(m, eye);
      const i = P(m.center[0] - eye[0], m.center[1] - eye[1], m.center[2] - eye[2]).normalize();
      const r = reflect(i, f.normal);
      const look = P(...m.look).normalize();
      expect(r.distanceTo(look)).toBeLessThan(1e-9);
      // Mặt gương quay về phía người lái (pháp tuyến hướng về sau và vào giữa)
      expect(f.normal.z).toBeGreaterThan(0.9);
      expect(Math.sign(f.normal.x)).toBe(-Math.sign(m.center[0]));
      // Góc nhìn và tầm xa giới hạn như gương thật
      expect(m.fov).toBeLessThanOrEqual(35);
      expect(m.far).toBeGreaterThanOrEqual(60);
      expect(m.far).toBeLessThanOrEqual(80);
    }
  });

  it("gương trái hiển thị đúng chiều: xe càng lệch trái thì hiện càng về mép trái gương (đã lật ngang)", () => {
    const near = mirrorImagePoint(left, P(-3.5, 1, 25));
    const far = mirrorImagePoint(left, P(-7, 1, 25));
    expect(near && far).toBeTruthy();
    expect(far!.x).toBeLessThan(near!.x);
    expect(far!.x).toBeLessThan(0);
    // Nếu KHÔNG lật, thứ tự bị đảo ngược – chứng tỏ bước lật là cần thiết
    const nearRaw = mirrorImagePoint(left, P(-3.5, 1, 25), false);
    const farRaw = mirrorImagePoint(left, P(-7, 1, 25), false);
    expect(farRaw!.x).toBeGreaterThan(nearRaw!.x);
  });

  it("gương phải hiển thị đúng chiều: xe càng lệch phải thì hiện càng về mép phải gương", () => {
    const near = mirrorImagePoint(right, P(3.5, 1, 25));
    const far = mirrorImagePoint(right, P(7, 1, 25));
    expect(near && far).toBeTruthy();
    expect(far!.x).toBeGreaterThan(near!.x);
    expect(far!.x).toBeGreaterThan(0);
  });

  it("không lật dọc: vật cao hơn hiện cao hơn trong gương", () => {
    const low = mirrorImagePoint(left, P(-4, 0.2, 20));
    const high = mirrorImagePoint(left, P(-4, 2.5, 20));
    expect(high!.y).toBeGreaterThan(low!.y);
  });

  it("xe phía sau tiến lại gần thì thấy to dần", () => {
    // Ô tô (rộng 1,8 m) chạy ở làn bên trái, từ 60 m phía sau tiến dần tới 12 m (gần hơn thì thân xe tràn ra ngoài mép gương)
    let prev = 0;
    for (let z = 60; z >= 12; z -= 2) {
      const w = apparentWidth(left, P(-3.6, 1, z), 1.8);
      expect(w, `cách ${z} m`).toBeGreaterThan(prev);
      prev = w;
    }
    // Từ 40 m tới 12 m: to lên gấp nhiều lần
    expect(apparentWidth(left, P(-3.6, 1, 12), 1.8)).toBeGreaterThan(3 * apparentWidth(left, P(-3.6, 1, 40), 1.8));
  });

  it("ngoài 70 m gương không vẽ (tầm xa camera gương)", () => {
    expect(mirrorImagePoint(left, P(-1, 1, 75))).toBeNull();
  });

  it("điểm mù tự xuất hiện: xe sát bên hông không hiện trong gương nào", () => {
    // Xe máy chạy song song ở làn con bên trái, ngang hông người lái
    for (const z of [0.5, 1, 1.5, 2]) {
      expect(mirrorImagePoint(left, P(-1.7, 1, z)), `z=${z}`).toBeNull();
      expect(mirrorImagePoint(right, P(-1.7, 1, z)), `z=${z}`).toBeNull();
    }
    // Lùi ra xa phía sau thì lại thấy trong gương trái
    expect(mirrorImagePoint(left, P(-1.7, 1, 20))).not.toBeNull();
  });
});
