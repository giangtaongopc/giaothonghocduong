// "Vẽ nháp" cảnh trước khi cho học sinh thấy: trên Windows, Chrome (ANGLE / Direct3D) chỉ thật sự biên dịch shader và đẩy
// hình lên GPU ở LẦN VẼ ĐẦU của mỗi khối – vẽ cả cảnh một lần là đứng hình vài giây. Ở đây chia các khối thành từng nhóm:
//  1. biên dịch shader của nhóm bằng gl.compileAsync (trình duyệt có KHR_parallel_shader_compile: GPU biên dịch ở nền, luồng
//     chính không phải chờ);
//  2. biên dịch xong mới vẽ nhóm đó vào ảnh ẩn 1 × 1 điểm ảnh bằng camera riêng chỉ thấy lớp WARM_LAYER (bật tạm cho nhóm +
//     đèn) – lúc này chỉ còn tải hình lên GPU.
// Cỡ nhóm tự co giãn để mỗi khung ~ dưới 30 ms. Xong hết thì lần vẽ thật đầu tiên không còn phải biên dịch / tải gì.

import * as THREE from "three";

const WARM_LAYER = 30;
/** Thời gian mục tiêu mỗi khung (ms). */
const TARGET_MS = 30;

export interface Warmup {
  /** Chạy một khung; trả true khi đã vẽ nháp xong mọi khối. */
  step(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): boolean;
  dispose(): void;
  readonly total: number;
}

interface Saved {
  o: THREE.Object3D;
  vis: boolean;
  cull: boolean;
  parents: THREE.Object3D[];
}

/** Bật tạm: hiện (cả các khối cha), không cắt theo khung nhìn, thuộc lớp vẽ nháp. */
function show(chunk: THREE.Object3D[]): Saved[] {
  return chunk.map((o) => {
    const s: Saved = { o, vis: o.visible, cull: o.frustumCulled, parents: [] };
    o.visible = true;
    o.frustumCulled = false;
    o.layers.enable(WARM_LAYER);
    for (let p = o.parent; p; p = p.parent)
      if (!p.visible) {
        p.visible = true;
        s.parents.push(p);
      }
    return s;
  });
}
function restore(saved: Saved[]): void {
  for (const s of saved) {
    s.o.visible = s.vis;
    s.o.frustumCulled = s.cull;
    s.o.layers.disable(WARM_LAYER);
    for (const p of s.parents) p.visible = false;
  }
}

export function createWarmup(scene: THREE.Scene): Warmup {
  const list: THREE.Object3D[] = [];
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh || (o as THREE.Line).isLine || (o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite) list.push(o);
    if ((o as THREE.Light).isLight) o.layers.enable(WARM_LAYER);
  });
  const rt = new THREE.WebGLRenderTarget(1, 1);
  const cam = new THREE.PerspectiveCamera();
  let i = 0;
  // bắt đầu từng khối một (khối đầu thường kèm nhiều shader mới), rồi tự tăng khi nhanh
  let batch = 1;
  /** Nhóm đang chờ biên dịch xong (null: chưa bắt đầu nhóm nào). */
  let pending: { chunk: THREE.Object3D[]; ready: boolean } | null = null;
  return {
    get total() {
      return list.length;
    },
    step(gl, sc, camera) {
      if (!pending) {
        if (i >= list.length) return true;
        const chunk = list.slice(i, i + batch);
        i += chunk.length;
        const job = { chunk, ready: false };
        pending = job;
        const saved = show(chunk);
        const t0 = performance.now();
        // compile duyệt khối ngay lúc gọi (đồng bộ) rồi chờ trình duyệt báo xong – trả lại trạng thái ngay sau khi gọi
        const ps = chunk.map((o) => gl.compileAsync(o, camera, sc).catch(() => undefined));
        restore(saved);
        void Promise.all(ps).then(() => (job.ready = true));
        // gửi lệnh biên dịch quá lâu (nhiều shader mới) → nhóm sau nhỏ lại
        if (performance.now() - t0 > TARGET_MS) batch = Math.max(1, Math.floor(batch / 2));
        return false;
      }
      if (!pending.ready) return false;
      cam.copy(camera as THREE.PerspectiveCamera, false);
      cam.layers.set(WARM_LAYER);
      const saved = show(pending.chunk);
      const shadowAuto = gl.shadowMap.autoUpdate;
      gl.shadowMap.autoUpdate = false;
      const prevTarget = gl.getRenderTarget();
      const t0 = performance.now();
      gl.setRenderTarget(rt);
      gl.render(sc, cam);
      gl.setRenderTarget(prevTarget);
      const ms = performance.now() - t0;
      gl.shadowMap.autoUpdate = shadowAuto;
      restore(saved);
      pending = null;
      // cỡ nhóm: nhanh thì gấp đôi, chậm thì giảm nửa
      batch = ms < TARGET_MS / 3 ? Math.min(400, batch * 2) : ms > TARGET_MS ? Math.max(1, Math.floor(batch / 2)) : batch;
      return i >= list.length;
    },
    dispose() {
      rt.dispose();
      scene.traverse((o) => (o as THREE.Light).isLight && o.layers.disable(WARM_LAYER));
    },
  };
}
