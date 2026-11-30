// Web Worker: dựng bộ mô hình xe kiểu đồ chơi (buildToyOnly – gộp lưới, gộp đỉnh, vài giây trên điện thoại) ở luồng nền,
// gửi về các mảng đỉnh (chuyển quyền sở hữu, không sao chép). Luồng chính ghép lại thành BufferGeometry (toyLibrary.ts).

import type * as THREE from "three";
import { buildToyOnly } from "./toyTraffic";

export interface GeoArrays {
  position: Float32Array;
  normal: Float32Array;
  color: Float32Array;
  index: Uint32Array | Uint16Array | null;
}
export type ToyArrays = Record<string, { paint: GeoArrays; fixed: GeoArrays; glass: GeoArrays | null }>;

function arrays(g: THREE.BufferGeometry, transfer: ArrayBuffer[]): GeoArrays {
  const a = (k: string) => {
    const arr = (g.getAttribute(k).array as Float32Array).slice();
    transfer.push(arr.buffer);
    return arr;
  };
  const idx = g.index ? (g.index.array as Uint32Array | Uint16Array).slice() : null;
  if (idx) transfer.push(idx.buffer as ArrayBuffer);
  return { position: a("position"), normal: a("normal"), color: a("color"), index: idx };
}

self.onmessage = () => {
  try {
    const lib = buildToyOnly();
    const transfer: ArrayBuffer[] = [];
    const out: ToyArrays = {};
    for (const [k, p] of Object.entries(lib)) {
      out[k] = { paint: arrays(p.paint, transfer), fixed: arrays(p.fixed, transfer), glass: p.glass ? arrays(p.glass, transfer) : null };
    }
    (self as unknown as Worker).postMessage({ ok: true, lib: out }, transfer);
  } catch (e) {
    (self as unknown as Worker).postMessage({ ok: false, error: String(e) });
  }
};
