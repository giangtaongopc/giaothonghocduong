// T0 – NỀN TẢNG NGẪU NHIÊN TẤT ĐỊNH cho Thuật toán A (mẫu tình huống) và E (máy suy luận nhường đường).
// Đặc tả: Doc/prompt-kho-can-cu-thuat-toan-A-E.md, prompt 2 mục T0.
//
//  - Băm chuỗi → 128 bit: cyrb128. Bộ sinh số: sfc32 (Small Fast Counting, 4 × 32 bit – qua PractRand).
//  - Tách luồng: rngFor(hạt giống, "ten-luong") = sfc32 khởi tạo từ cyrb128(hạt giống + "|" + tên luồng) → thêm lớp
//    lựa chọn mới hoặc thêm phương án ở một lớp KHÔNG làm lệch kết quả các lớp khác của cùng hạt giống.
//  - Chỉ dùng phép toán số nguyên 32 bit và + − × ÷ √ của IEEE 754 (làm tròn chuẩn) → cùng hạt giống ra cùng dãy số
//    trên mọi trình duyệt, Deno, Node. Hàm ln / cos của Box–Muller cũng tự tính bằng chuỗi lũy thừa (Math.log, Math.cos
//    không bắt buộc cho kết quả giống hệt nhau giữa các trình duyệt).
//  - CẤM gọi bộ sinh ngẫu nhiên có sẵn của JavaScript trong toàn bộ A và E (test algoNoRandom quét mã nguồn).
// TypeScript thuần, import có đuôi .ts → chạy được ở trình duyệt, Edge Function (Deno) và script Node.

/** Băm chuỗi thành 4 số 32 bit không dấu (cyrb128 của bryc – miền công cộng). */
export function cyrb128(str: string): [number, number, number, number] {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

const hex8 = (x: number) => (x >>> 0).toString(16).padStart(8, "0");

/** Mã băm 128 bit dạng 32 chữ số hex (mã biến thể, mã dãy số…). */
export function hashHex(str: string): string {
  return cyrb128(str).map(hex8).join("");
}

/** Số lượt chạy bỏ đi sau khi khởi tạo – trộn đều trạng thái (khuyến nghị của tác giả sfc32). */
const WARMUP = 12;
const TWO32 = 4294967296;

/** Hạt giống: số nguyên 32 bit không dấu (kho câu, xếp hạng) hoặc chuỗi (luồng con, mã mẫu…). */
export type Seed = number | string;

export function seedText(seed: Seed): string {
  if (typeof seed === "number") {
    if (!Number.isInteger(seed) || seed < 0 || seed >= TWO32) throw new RangeError(`Hạt giống phải là số nguyên 0…2^32−1: ${seed}`);
    return String(seed);
  }
  return seed;
}

export class Rng {
  private a: number;
  private b: number;
  private c: number;
  private d: number;
  /** Số Box–Muller còn dư (mỗi lần tính ra 2 số chuẩn). */
  private spare: number | null = null;

  constructor(state: readonly [number, number, number, number]) {
    [this.a, this.b, this.c, this.d] = state;
    for (let i = 0; i < WARMUP; i++) this.u32();
  }

  /** Số nguyên 32 bit không dấu kế tiếp (sfc32). */
  u32(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  /** Số thực đều trong [0, 1) – bội của 2^-32 (chia cho lũy thừa của 2 là phép tính đúng tuyệt đối). */
  next(): number {
    return this.u32() / TWO32;
  }

  /** Số nguyên đều trong [0, n), 1 ≤ n ≤ 2^21 (tích u32 · n < 2^53 → tính đúng tuyệt đối). */
  int(n: number): number {
    if (!Number.isInteger(n) || n < 1 || n > 2097152) throw new RangeError(`int(n): n phải là số nguyên 1…2^21: ${n}`);
    return Math.floor((this.u32() * n) / TWO32);
  }

  /** Số thực đều trong [min, max). */
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  /** Số theo phân bố chuẩn tắc N(0, 1) – Box–Muller, ln / cos tự tính (tất định trên mọi máy). */
  normal(): number {
    if (this.spare !== null) {
      const z = this.spare;
      this.spare = null;
      return z;
    }
    // u1 ∈ (0, 1]: tránh ln(0)
    const u1 = (this.u32() + 1) / TWO32;
    const u2 = this.next();
    const r = Math.sqrt(-2 * detLn(u1));
    this.spare = r * detSin2Pi(u2);
    return r * detCos2Pi(u2);
  }

  /**
   * Phân bố chuẩn cắt cụt N(mean, sd) trong [lo, hi]: lấy lại tới khi rơi vào khoảng (tối đa 64 lần, sau đó lấy đều
   * trong khoảng – chỉ xảy ra khi khoảng nằm quá xa giá trị trung bình).
   */
  truncNormal(mean: number, sd: number, lo: number, hi: number): number {
    if (!(lo <= hi)) throw new RangeError(`truncNormal: lo > hi (${lo}, ${hi})`);
    for (let i = 0; i < 64; i++) {
      const x = mean + sd * this.normal();
      if (x >= lo && x <= hi) return x;
    }
    return this.range(lo, hi);
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError("pick: danh sách rỗng");
    return items[this.int(items.length)];
  }

  /** Xáo trộn Fisher–Yates (trả về mảng mới, không sửa mảng gốc). */
  shuffle<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /** Chỉ số chọn theo trọng số (trọng số ≤ 0 không bao giờ được chọn). > 64 phần tử: bảng alias. */
  weightedIndex(weights: readonly number[]): number {
    return weights.length > ALIAS_THRESHOLD ? new AliasTable(weights).sample(this) : cumulativePick(weights, this);
  }

  /** Chọn một phần tử theo trọng số. */
  weighted<T>(items: readonly (readonly [T, number])[]): T {
    return items[this.weightedIndex(items.map((x) => x[1]))][0];
  }
}

/** Bộ sinh của một luồng con: rngFor(hạt giống, "dia-hinh"), rngFor(hạt giống, "xao-dap-an")… */
export function rngFor(seed: Seed, stream: string): Rng {
  return new Rng(cyrb128(`${seedText(seed)}|${stream}`));
}

/** Mã băm của n số 32 bit đầu tiên của một luồng – so sánh giữa các môi trường chạy (Chrome, Deno, Node…). */
export function sequenceDigest(seed: Seed, stream: string, n: number): string {
  const r = rngFor(seed, stream);
  let acc = "";
  let h = "";
  for (let i = 0; i < n; i++) {
    acc += hex8(r.u32());
    // gộp dần để chuỗi không quá dài
    if (acc.length >= 8192) {
      h = hashHex(h + acc);
      acc = "";
    }
  }
  return hashHex(h + acc);
}

// ---------------------------------------------------------------------------------------------------------------------
// Chọn theo trọng số
// ---------------------------------------------------------------------------------------------------------------------
export const ALIAS_THRESHOLD = 64;

function cleanWeights(weights: readonly number[]): number[] {
  if (weights.length === 0) throw new RangeError("Danh sách trọng số rỗng");
  const w = weights.map((x) => (Number.isFinite(x) && x > 0 ? x : 0));
  if (!w.some((x) => x > 0)) throw new RangeError("Mọi trọng số đều bằng 0");
  return w;
}

/** Tổng tích lũy + tìm nhị phân: chỉ số nhỏ nhất có tổng tích lũy > r. */
function cumulativePick(weights: readonly number[], rng: Rng): number {
  const w = cleanWeights(weights);
  const cum: number[] = [];
  let total = 0;
  for (const x of w) {
    total += x;
    cum.push(total);
  }
  const r = rng.next() * total;
  let lo = 0;
  let hi = cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (cum[mid] > r) hi = mid;
    else lo = mid + 1;
  }
  // cum[lo] > r ≥ cum[lo − 1] → w[lo] > 0: phần tử trọng số 0 không bao giờ được chọn
  return lo;
}

/** Bảng alias (Vose): mỗi lần chọn O(1) – dùng khi danh sách lớn (> 64 phần tử). */
export class AliasTable {
  private readonly prob: number[];
  private readonly alias: number[];

  constructor(weights: readonly number[]) {
    const w = cleanWeights(weights);
    const n = w.length;
    let total = 0;
    for (const x of w) total += x;
    const scaled = w.map((x) => (x * n) / total);
    this.prob = new Array<number>(n).fill(0);
    this.alias = new Array<number>(n).fill(0);
    const small: number[] = [];
    const large: number[] = [];
    for (let i = 0; i < n; i++) (scaled[i] < 1 ? small : large).push(i);
    while (small.length > 0 && large.length > 0) {
      const s = small.pop() as number;
      const l = large.pop() as number;
      this.prob[s] = scaled[s];
      this.alias[s] = l;
      scaled[l] = scaled[l] + scaled[s] - 1;
      (scaled[l] < 1 ? small : large).push(l);
    }
    for (const i of large) this.prob[i] = 1;
    // sai số làm tròn: phần tử còn lại coi như đầy
    for (const i of small) this.prob[i] = 1;
  }

  sample(rng: Rng): number {
    const i = rng.int(this.prob.length);
    return rng.next() < this.prob[i] ? i : this.alias[i];
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// ln, cos, sin tính bằng chuỗi (chỉ + − × ÷) – kết quả giống hệt nhau trên mọi máy theo chuẩn IEEE 754
// ---------------------------------------------------------------------------------------------------------------------
const LN2 = 0.6931471805599453;

/** ln(x) với x > 0 hữu hạn (sai số ~1e-16). */
export function detLn(x: number): number {
  if (!(x > 0) || !Number.isFinite(x)) throw new RangeError(`detLn: x phải > 0: ${x}`);
  // x = m · 2^e, m ∈ [1, 2): nhân / chia 2 là phép tính đúng tuyệt đối
  let m = x;
  let e = 0;
  while (m >= 2) {
    m /= 2;
    e++;
  }
  while (m < 1) {
    m *= 2;
    e--;
  }
  // ln m = 2·atanh(z), z = (m − 1)/(m + 1) ∈ [0, 1/3)
  const z = (m - 1) / (m + 1);
  const z2 = z * z;
  let term = z;
  let sum = 0;
  for (let k = 1; k <= 41; k += 2) {
    sum += term / k;
    term *= z2;
  }
  return e * LN2 + 2 * sum;
}

/** cos(x), sin(x) với |x| ≤ π/4 – Taylor tới bậc 18 / 17. */
function cosSmall(x: number): number {
  const x2 = x * x;
  let term = 1;
  let sum = 1;
  for (let k = 2; k <= 18; k += 2) {
    term *= -x2 / ((k - 1) * k);
    sum += term;
  }
  return sum;
}
function sinSmall(x: number): number {
  const x2 = x * x;
  let term = x;
  let sum = x;
  for (let k = 3; k <= 17; k += 2) {
    term *= -x2 / ((k - 1) * k);
    sum += term;
  }
  return sum;
}

const TWO_PI = 6.283185307179586;

/** cos(2π·u) với u ∈ [0, 1). */
export function detCos2Pi(u: number): number {
  // đối xứng: cos(2π(1 − u)) = cos(2πu); cos(2π(½ − u)) = −cos(2πu)
  let v = u >= 0.5 ? 1 - u : u; // [0, ½]
  let sign = 1;
  if (v > 0.25) {
    v = 0.5 - v;
    sign = -1;
  } // [0, ¼]
  // v ≤ 1/8 → góc ≤ π/4: cos trực tiếp; còn lại cos(x) = sin(π/2 − x)
  return sign * (v <= 0.125 ? cosSmall(TWO_PI * v) : sinSmall(TWO_PI * (0.25 - v)));
}

/** sin(2π·u) với u ∈ [0, 1). */
export function detSin2Pi(u: number): number {
  // sin(2πu) = cos(2π(u − ¼))
  const w = u >= 0.25 ? u - 0.25 : u + 0.75;
  return detCos2Pi(w);
}
