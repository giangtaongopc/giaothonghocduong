// Tải dữ liệu mô phỏng theo từng tình huống (mỗi tình huống một tệp JSON, tải lười để không kéo hết vào trang).
import type { Scene, Vocab } from "./types";

const scenes = import.meta.glob<{ default: Scene }>("../../data/diem-mu/scenes/BM*.json");
const keyOf = (id: string) => `../../data/diem-mu/scenes/${id.toUpperCase()}.json`;

export const coMoPhong = (id: string) => keyOf(id) in scenes;

/**
 * Chữ hiển thị trong mô phỏng: người đi bộ băng qua đường gọi chung là "người qua đường" (không gắn "học sinh" – tình huống
 * áp dụng cho mọi người đi bộ; chủ dự án yêu cầu 17/12). Dữ liệu sinh giữ nguyên, chỉ đổi lúc tải.
 */
export function chuanHoaChu(scene: Scene): Scene {
  const thay = (x: string) =>
    x
      .replace(/học sinh đi bộ/g, "người qua đường")
      .replace(/Học sinh đi bộ/g, "Người qua đường")
      .replace(/Học sinh/g, "Người qua đường")
      // "em" (chỉ người đi bộ) → "người đó"; giữ nguyên "trẻ em"
      .replace(/(^|[\s(])(?<![Tt]rẻ\s)em(?=[\s,.;)]|$)/g, "$1người đó");
  return JSON.parse(JSON.stringify(scene), (_k, v) => (typeof v === "string" ? thay(v) : v)) as Scene;
}

const cache = new Map<string, Promise<Scene>>();
export function loadScene(id: string): Promise<Scene> {
  const k = keyOf(id);
  const f = scenes[k];
  if (!f) return Promise.reject(new Error("Chưa có mô phỏng cho " + id));
  let p = cache.get(k);
  if (!p) {
    p = f().then((m) => chuanHoaChu(m.default));
    cache.set(k, p);
  }
  return p;
}

let vocab: Promise<Vocab> | null = null;
export function loadVocab(): Promise<Vocab> {
  return (vocab ??= import("../../data/diem-mu/scenes/vocab.json").then((m) => m.default as unknown as Vocab));
}
