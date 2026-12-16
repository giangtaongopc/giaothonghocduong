// Tải dữ liệu mô phỏng theo từng tình huống (mỗi tình huống một tệp JSON, tải lười để không kéo hết vào trang).
import type { Scene, Vocab } from "./types";

const scenes = import.meta.glob<{ default: Scene }>("../../data/diem-mu/scenes/BM*.json");
const keyOf = (id: string) => `../../data/diem-mu/scenes/${id.toUpperCase()}.json`;

export const coMoPhong = (id: string) => keyOf(id) in scenes;

const cache = new Map<string, Promise<Scene>>();
export function loadScene(id: string): Promise<Scene> {
  const k = keyOf(id);
  const f = scenes[k];
  if (!f) return Promise.reject(new Error("Chưa có mô phỏng cho " + id));
  let p = cache.get(k);
  if (!p) {
    p = f().then((m) => m.default);
    cache.set(k, p);
  }
  return p;
}

let vocab: Promise<Vocab> | null = null;
export function loadVocab(): Promise<Vocab> {
  return (vocab ??= import("../../data/diem-mu/scenes/vocab.json").then((m) => m.default as unknown as Vocab));
}
