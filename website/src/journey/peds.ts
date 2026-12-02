// Người đi bộ tự đi trên vỉa hè / vạch qua đường của mạng đi bộ OSM. Thuần TypeScript, có hạt giống.
// Qua đường: nút có đèn → chờ trục đèn của nhánh đó đỏ (đủ thời gian đi hết vạch); không đèn → chờ không có xe tới gần.

import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";
import { walkPoint, type WalkEdge, type WalkNet } from "./walknet";

export interface Ped {
  id: number;
  edge: number;
  s: number;
  dir: 1 | -1;
  speed: number;
  waiting: boolean;
  x: number;
  y: number;
  h: number;
  // Codex — bắt đầu: trạng thái hình ảnh của tick trước, chỉ phục vụ nội suy khi vẽ.
  prev: { x: number; y: number; h: number; phase: number };
  // Codex — kết thúc.
  /** Pha bước chân (để vẽ chân đung đưa). */
  phase: number;
  variant: number;
  /** Đang ở trên vạch qua đường (lòng đường) – xe phải dừng nếu thấy. */
  onRoad: boolean;
}

export type CrossCheck = (e: WalkEdge, from: Vec2, speed: number) => boolean;

export class PedSim {
  readonly peds: Ped[] = [];
  private readonly rng: Rng;

  constructor(
    private readonly walk: WalkNet,
    seed: number,
    count: number,
  ) {
    this.rng = new Rng(seed);
    const pool = walk.edges.filter((e) => !e.crossing && e.length > 4);
    for (let i = 0; i < count && pool.length; i++) {
      const e = this.rng.pick(pool);
      const p: Ped = {
        id: i,
        edge: e.id,
        s: this.rng.range(0, e.length),
        dir: this.rng.next() < 0.5 ? 1 : -1,
        speed: this.rng.range(1.0, 1.45),
        waiting: false,
        x: 0,
        y: 0,
        h: 0,
        prev: { x: 0, y: 0, h: 0, phase: 0 },
        phase: this.rng.range(0, 6.28),
        variant: this.rng.int(1 << 16),
        onRoad: false,
      };
      this.place(p);
      // Codex — bắt đầu: tick đầu tiên không được nội suy từ gốc tọa độ.
      p.prev = { x: p.x, y: p.y, h: p.h, phase: p.phase };
      // Codex — kết thúc.
      this.peds.push(p);
    }
  }

  private place(p: Ped): void {
    const e = this.walk.edges[p.edge];
    const { p: q, h } = walkPoint(e, p.s);
    p.x = q.x;
    p.y = q.y;
    p.h = p.dir > 0 ? h : h + Math.PI;
    p.onRoad = e.crossing && !p.waiting;
  }

  step(dt: number, canCross: CrossCheck): void {
    for (const p of this.peds) {
      // Codex — bắt đầu: lưu tick trước trước mọi nhánh chờ/đổi vạch.
      p.prev.x = p.x;
      p.prev.y = p.y;
      p.prev.h = p.h;
      p.prev.phase = p.phase;
      // Codex — kết thúc.
      let e = this.walk.edges[p.edge];
      if (p.waiting) {
        // đang đứng ở đầu vạch qua đường: thử lại
        const node = p.dir > 0 ? e.a : e.b;
        if (canCross(e, this.walk.nodes.get(node)!, p.speed)) p.waiting = false;
        else continue;
      }
      p.s += p.dir * p.speed * dt;
      p.phase += ((p.speed * dt) / 1.1) * Math.PI * 2;
      const over = p.dir > 0 ? p.s - e.length : -p.s;
      if (over > 0) {
        const node = p.dir > 0 ? e.b : e.a;
        const nextIds = (this.walk.adj.get(node) ?? []).filter((id) => id !== e.id);
        const choices = nextIds.length ? nextIds : [e.id];
        const next = this.walk.edges[this.rng.weighted(choices.map((id) => [id, this.walk.edges[id].crossing ? 0.7 : 1] as const))];
        p.edge = next.id;
        p.dir = next.a === node ? 1 : -1;
        p.s = p.dir > 0 ? 0 : next.length;
        e = next;
        if (next.crossing && !canCross(next, this.walk.nodes.get(node)!, p.speed)) p.waiting = true;
        else p.s += p.dir * Math.min(over, 0.5);
      }
      this.place(p);
    }
  }
}
