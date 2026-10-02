// Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32). Thuần TypeScript, tất định:
// cùng seed → cùng dãy số trên mọi lần chạy. Dùng chung cho cảnh 3D (cây, nhà) và mô phỏng giao thông.
// KHÔNG dùng Math.random() trong logic game – kết quả phải lặp lại được (test, phát lại, kiểm tra phía server).

export class Rng {
  private s: number;

  constructor(seed: number) {
    this.s = seed >>> 0;
  }

  /** Số thực trong [0, 1). */
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Số thực trong [min, max). */
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  /** Số nguyên trong [0, n). */
  int(n: number): number {
    return Math.floor(this.next() * n);
  }

  pick<T>(items: readonly T[]): T {
    return items[this.int(items.length)];
  }

  /** Chọn theo trọng số. Duyệt theo đúng thứ tự mảng để kết quả tất định. */
  weighted<T>(items: readonly (readonly [T, number])[]): T {
    let total = 0;
    for (const [, w] of items) total += Math.max(0, w);
    let r = this.next() * total;
    for (const [value, w] of items) {
      r -= Math.max(0, w);
      if (r < 0) return value;
    }
    return items[items.length - 1][0];
  }
}

/** Dạng hàm (giữ tương thích với code cũ): mỗi lần gọi trả một số trong [0, 1). */
export function seeded(seed: number): () => number {
  const r = new Rng(seed);
  return () => r.next();
}
