// Bộ mô hình dòng xe kiểu đồ chơi dùng chung cho cả phiên chơi: phần nặng (xe đồ chơi + người) dựng trong Web Worker
// (toyWorker.ts) ngay từ lúc màn tải – luồng chính không đứng hình; xe container / rơ-moóc (mô hình chuẩn của web) dựng ở
// luồng chính. Trình duyệt không chạy được Worker / Worker lỗi → dựng ở luồng chính như trước.

import * as THREE from "three";
import { createModel } from "@/game/drive/vehicleModels";
import { buildToyOnly, type ToyKey, type ToyPair } from "./toyTraffic";
import type { GeoArrays, ToyArrays } from "./toyWorker";

type Lib = Record<ToyKey, ToyPair>;

let ready: Lib | null = null;
let pending: Promise<Lib> | null = null;

/** Xe lớn (container / rơ-moóc) giữ mô hình chuẩn của web – kích thước gắn với vùng mù. */
function heavyModels(): Lib {
  const out: Lib = {};
  for (const k of ["container", "trailer"] as const) {
    const p = createModel(k);
    out[k] = { paint: p.paint, fixed: p.fixed, glass: null };
  }
  return out;
}

function geometry(a: GeoArrays): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(a.position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(a.normal, 3));
  g.setAttribute("color", new THREE.BufferAttribute(a.color, 3));
  if (a.index) g.setIndex(new THREE.BufferAttribute(a.index, 1));
  g.computeBoundingSphere();
  return g;
}

function fromArrays(arr: ToyArrays): Lib {
  const out: Lib = {};
  for (const [k, p] of Object.entries(arr)) out[k] = { paint: geometry(p.paint), fixed: geometry(p.fixed), glass: p.glass ? geometry(p.glass) : null };
  return out;
}

function inWorker(): Promise<Lib> {
  return new Promise((resolve, reject) => {
    let w: Worker;
    try {
      w = new Worker(new URL("./toyWorker.ts", import.meta.url), { type: "module" });
    } catch (e) {
      reject(e);
      return;
    }
    w.onmessage = (ev: MessageEvent<{ ok: boolean; lib?: ToyArrays; error?: string }>) => {
      w.terminate();
      if (ev.data.ok && ev.data.lib) resolve(fromArrays(ev.data.lib));
      else reject(new Error(ev.data.error ?? "toyWorker"));
    };
    w.onerror = (e) => {
      w.terminate();
      reject(e);
    };
    w.postMessage(null);
  });
}

/** Bắt đầu dựng (gọi sớm, vd. lúc màn tải); gọi lại trả cùng một lời hứa. */
export function preloadToyTraffic(): Promise<Lib> {
  if (!pending) {
    pending = (typeof Worker !== "undefined" ? inWorker() : Promise.reject(new Error("no worker")))
      .catch(() => buildToyOnly())
      .then((toys) => (ready = { ...toys, ...heavyModels() }));
  }
  return pending;
}

/** Bộ mô hình đã sẵn sàng (sau preloadToyTraffic); chưa có thì dựng ngay ở luồng chính (chậm, chỉ khi chưa tải trước). */
export function toyTrafficNow(): Lib {
  if (!ready) {
    ready = { ...buildToyOnly(), ...heavyModels() };
    pending = Promise.resolve(ready);
  }
  return ready;
}

/** Cả bộ, dựng ngay ở luồng chính (trang xem thử). */
export function buildToyTraffic(): Lib {
  return { ...buildToyOnly(), ...heavyModels() };
}
