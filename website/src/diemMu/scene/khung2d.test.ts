import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hienXe, poseOf } from "./engine";
import { khung2D } from "./khung2d";
import type { Scene, Vocab } from "./types";

const DIR = "src/data/diem-mu/scenes/";
const vocab = JSON.parse(readFileSync(DIR + "vocab.json", "utf8")) as Vocab;
const canh = readdirSync(DIR)
  .filter((f) => /^BM\d+\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(DIR + f, "utf8")) as Scene);
// điện thoại dọc nhỏ, điện thoại ngang, máy tính 16:9
const KHUNG = [
  { ten: "điện thoại dọc", tiLe: 1.1, le: { tren: 0.1, duoi: 0.18 } },
  { ten: "điện thoại ngang", tiLe: 3.6, le: { tren: 0.1, duoi: 0.28 } },
  { ten: "máy tính", tiLe: 16 / 9, le: { tren: 0, duoi: 0 } },
];

describe("khung nhìn 2D (mọi tình huống có mô phỏng)", () => {
  it("đủ cảnh để kiểm", () => expect(canh.length).toBeGreaterThanOrEqual(37));
  for (const sc of canh)
    for (const { ten, tiLe, le } of KHUNG)
      it(`${sc.id} – ${ten}: Bạn luôn trong phần nhìn thấy, va chạm thấy cả hai xe, khung không nhảy`, () => {
        const ban = sc.actors.find((a) => a.role === "player") ?? sc.actors[0];
        for (const v of ["wrong", "right"] as const) {
          const V = sc.variants[v];
          let truoc: ReturnType<typeof khung2D> | null = null;
          for (let t = 0; t <= V.duration; t += 0.1) {
            const k = khung2D(sc, vocab, v, t, tiLe, le);
            const trong = (x: number, y: number) => x >= k.x && x <= k.x + k.w && -y >= k.y + k.h * le.tren && -y <= k.y + k.h * (1 - le.duoi);
            const dangTheo = sc.camera?.theo && t < sc.camera.theo.den + 0.75;
            const p = poseOf(sc, v, ban, t);
            if (!dangTheo && hienXe(sc, v, ban, t)) expect(trong(p.x, p.y), `${v} t=${t.toFixed(1)}`).toBe(true);
            expect(k.w, `${v} t=${t.toFixed(1)} khung quá rộng`).toBeLessThan(80 * Math.max(1.5, tiLe));
            if (truoc && !sc.camera?.theo) {
              const lech = Math.hypot(k.x + k.w / 2 - truoc.x - truoc.w / 2, k.y + k.h / 2 - truoc.y - truoc.h / 2);
              expect(lech, `${v} t=${t.toFixed(1)} khung nhảy`).toBeLessThan(6);
            }
            truoc = k;
          }
          const e = V.events.find((x) => x.type === "collision");
          if (e?.x === undefined || e.y === undefined) continue;
          for (const t of [e.t - 1, e.t]) {
            const k = khung2D(sc, vocab, v, Math.max(0, t), tiLe, le);
            for (const id of [e.a, e.b]) {
              const a = sc.actors.find((x) => x.id === id);
              if (!a) continue;
              const q = poseOf(sc, v, a, Math.max(0, t));
              expect(q.x >= k.x && q.x <= k.x + k.w && -q.y >= k.y && -q.y <= k.y + k.h, `${v} ${id} lúc va chạm`).toBe(true);
            }
          }
        }
      });
});
