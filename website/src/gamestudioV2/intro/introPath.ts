/**
 * Đường bay camera của màn mở đầu (thuần TS, kiểm thử được): Trái Đất → Việt Nam → TP. Hồ Chí Minh → phố đi bộ Nguyễn Huệ.
 *
 * Một "khung nhìn" 2D gồm tâm (kinh/vĩ độ), nửa cạnh ngắn của khung hình tính bằng mét mặt đất (`half`) và hướng phía trên
 * màn hình (`bearing`, rad, theo chiều kim đồng hồ từ hướng Bắc). Cùng một phép chiếu cho quả địa cầu (chiếu trực giao) và bản
 * đồ phố (mặt phẳng tiếp tuyến) nên chuyển từ địa cầu xuống phố liền mạch. Khung cuối khớp camera 3D nhìn thẳng xuống
 * (phía trên màn hình = hướng −Z của cảnh, phải = +X) để cảnh 3D tiếp quản không giật.
 */
export const R_EARTH = 6_371_000;
/** Hệ số đổi độ → mét quanh trường (giống scripts/journey/overview.py). */
export const KY = 110_574;
export const kx = (lat0: number) => 111_320 * Math.cos((lat0 * Math.PI) / 180);

export interface GeoCenter {
  lat: number;
  lon: number;
}

export interface IntroView {
  lon: number;
  lat: number;
  /** nửa cạnh ngắn của khung hình, mét mặt đất */
  half: number;
  /** hướng phía trên màn hình, rad, chiều kim đồng hồ từ Bắc */
  bearing: number;
}

export interface MapFrameLike {
  originFromSchool: [number, number];
  axisEastNorth: [number, number];
}

/** Thời lượng phần bay 2D (giây); sau đó cảnh 3D bay xuống nhân vật (~3 s) → tổng ~15 s theo storyboard GDD V8.4. */
export const INTRO_2D_SECONDS = 12;
/** Thời lượng camera 3D bay từ trên cao xuống sảnh (giây). */
export const FLY_SECONDS = 2.8;

/** Các chặng theo storyboard (để hiện nhãn chặng). */
export const INTRO_STAGES = [
  { from: 0, label: "Trái Đất" },
  { from: 3, label: "Việt Nam" },
  { from: 6, label: "TP. Hồ Chí Minh" },
  { from: 9, label: "Phố đi bộ Nguyễn Huệ" },
] as const;

/** Lời dẫn (chủ dự án duyệt nội dung). */
export const INTRO_CAPTIONS = [
  { from: 0.8, to: 5.6, text: "Từ những con đường quen thuộc, mỗi hành trình đến trường đều bắt đầu bằng một lựa chọn an toàn." },
  { from: 6.2, to: 10.2, text: "Giao thông học đường – Thoát Điểm Mù." },
  { from: 10.6, to: 99, text: "Hành trình của bạn bắt đầu từ đây." },
] as const;

export const stageAt = (t: number) => [...INTRO_STAGES].reverse().find((s) => t >= s.from)!.label;
export const captionAt = (t: number) => INTRO_CAPTIONS.find((c) => t >= c.from && t < c.to)?.text ?? null;

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Đông/bắc (m, từ trường) ↔ kinh/vĩ độ quanh tâm trường. */
export function enToGeo(c: GeoCenter, e: number, n: number): GeoCenter {
  return { lon: c.lon + e / kx(c.lat), lat: c.lat + n / KY };
}
export function geoToEn(c: GeoCenter, g: GeoCenter): [number, number] {
  return [(g.lon - c.lon) * kx(c.lat), (g.lat - c.lat) * KY];
}

/** Toạ độ cảnh (x, z) → đông/bắc từ trường (cùng phép đổi với city/farCity.ts localToJourney). */
export function localToEn(f: MapFrameLike, x: number, z: number): [number, number] {
  const [cx, cy] = f.originFromSchool;
  const L = Math.hypot(f.axisEastNorth[0], f.axisEastNorth[1]) || 1;
  const dx = f.axisEastNorth[0] / L;
  const dy = f.axisEastNorth[1] / L;
  return [cx - x * dy + z * dx, cy + x * dx + z * dy];
}

/** Hướng (bearing) của trục −Z cảnh trên mặt đất – phía trên màn hình ở khung cuối (camera nhìn xuống, up = −Z). */
export function bearingOfMinusZ(f: MapFrameLike): number {
  const L = Math.hypot(f.axisEastNorth[0], f.axisEastNorth[1]) || 1;
  return Math.atan2(-f.axisEastNorth[0] / L, -f.axisEastNorth[1] / L);
}

interface Key extends IntroView {
  t: number;
}

/** Khung chính của đường bay; `end` = điểm sảnh (kinh/vĩ độ) + hướng khung cuối. */
export function introKeys(school: GeoCenter, end: GeoCenter & { bearing: number }): Key[] {
  return [
    { t: 0, lon: 93, lat: 9, half: 9_400_000, bearing: 0 },
    { t: 3, lon: 103, lat: 13, half: 6_200_000, bearing: 0 },
    { t: 6, lon: 108.6, lat: 13.6, half: 1_000_000, bearing: 0 },
    { t: 9, lon: school.lon, lat: school.lat, half: 7_000, bearing: 0 },
    { t: INTRO_2D_SECONDS, lon: end.lon, lat: end.lat, half: 70, bearing: end.bearing },
  ];
}

/**
 * Khung nhìn ở thời điểm t. Thu phóng nội suy theo log; tâm hội tụ theo tỉ lệ thu phóng (điểm đích luôn nằm trong khung khi
 * lao xuống, không quét ngang rồi mới thấy).
 */
export function viewAt(keys: readonly Key[], t: number): IntroView {
  if (t <= keys[0].t) return keys[0];
  const last = keys[keys.length - 1];
  if (t >= last.t) return last;
  let i = 0;
  while (t > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const s = smooth((t - a.t) / (b.t - a.t));
  const half = Math.exp(Math.log(a.half) + (Math.log(b.half) - Math.log(a.half)) * s);
  // tỉ lệ còn lại của quãng thu phóng (theo mét, không theo log): 1 → 0
  const w = a.half === b.half ? 1 - s : (half - b.half) / (a.half - b.half);
  return {
    half,
    lon: b.lon + (a.lon - b.lon) * w,
    lat: b.lat + (a.lat - b.lat) * w,
    bearing: a.bearing + wrapAngle(b.bearing - a.bearing) * s,
  };
}

/** Phép chiếu điểm đông/bắc (m, so với tâm khung) ra màn hình. */
export function projectEn(v: IntroView, e: number, n: number, cx: number, cy: number, mpp: number): [number, number] {
  const sb = Math.sin(v.bearing);
  const cb = Math.cos(v.bearing);
  // phải màn hình = (cos b, −sin b), trên màn hình = (sin b, cos b)
  return [cx + (e * cb - n * sb) / mpp, cy - (e * sb + n * cb) / mpp];
}

/** Véc-tơ đơn vị của điểm kinh/vĩ độ (độ). */
export function unitVec(lon: number, lat: number): [number, number, number] {
  const l = (lon * Math.PI) / 180;
  const p = (lat * Math.PI) / 180;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
}

/** Cơ sở đông / bắc / lên tại tâm khung nhìn (chiếu trực giao quả địa cầu). */
export function globeBasis(v: IntroView) {
  const l = (v.lon * Math.PI) / 180;
  const p = (v.lat * Math.PI) / 180;
  return {
    e: [-Math.sin(l), Math.cos(l), 0] as const,
    n: [-Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p)] as const,
    u: [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)] as const,
  };
}

/** Chiếu véc-tơ đơn vị lên địa cầu: trả về (đông, bắc) mét trên mặt phẳng chiếu + độ sâu (>0 = mặt trước). Mặt sau kẹp ra mép. */
export function projectGlobe(b: ReturnType<typeof globeBasis>, p: readonly [number, number, number]): [number, number, number] {
  let x = (p[0] * b.e[0] + p[1] * b.e[1] + p[2] * b.e[2]) * R_EARTH;
  let y = (p[0] * b.n[0] + p[1] * b.n[1] + p[2] * b.n[2]) * R_EARTH;
  const d = p[0] * b.u[0] + p[1] * b.u[1] + p[2] * b.u[2];
  if (d < 0) {
    const L = Math.hypot(x, y) || 1;
    x = (x / L) * R_EARTH;
    y = (y / L) * R_EARTH;
  }
  return [x, y, d];
}

/** Độ cao camera 3D (m) cho khung nhìn thẳng xuống khớp tỉ lệ khung 2D: nửa chiều cao khung hình = H · tan(fov/2). */
export function handoffHeight(metersPerPx: number, canvasHeightPx: number, fovDeg: number): number {
  return ((canvasHeightPx / 2) * metersPerPx) / Math.tan(((fovDeg / 2) * Math.PI) / 180);
}

/**
 * Cắt một vòng đa giác trên mặt cầu (mảng phẳng x,y,z) theo chỏm cầu quanh tâm `u` (giữ điểm có u·p ≥ cosMax) – Sutherland–
 * Hodgman với mặt phẳng. Đoạn nối dọc mép chỏm là dây cung nằm NGOÀI khung hình (chọn chỏm rộng hơn khung nhìn), nên khi phóng
 * to đất liền không bị lật màu như cách kẹp điểm mặt sau ra mép quả cầu.
 */
export function clipRingToCap(ring: ArrayLike<number>, u: readonly [number, number, number], cosMax: number): number[] {
  const n = ring.length / 3;
  const out: number[] = [];
  const dist = (i: number) => ring[i * 3] * u[0] + ring[i * 3 + 1] * u[1] + ring[i * 3 + 2] * u[2] - cosMax;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const da = dist(i);
    const db = dist(j);
    if (da >= 0) out.push(ring[i * 3], ring[i * 3 + 1], ring[i * 3 + 2]);
    if (da >= 0 !== db >= 0) {
      const k = da / (da - db);
      out.push(
        ring[i * 3] + (ring[j * 3] - ring[i * 3]) * k,
        ring[i * 3 + 1] + (ring[j * 3 + 1] - ring[i * 3 + 1]) * k,
        ring[i * 3 + 2] + (ring[j * 3 + 2] - ring[i * 3 + 2]) * k,
      );
    }
  }
  // không đỉnh / cạnh nào trong chỏm: hoặc vòng ở hẳn ngoài, hoặc chỏm nằm TRỌN trong vòng (phóng to giữa lục địa) → tô cả chỏm
  if (!out.length && n >= 3 && ringContains(ring, u)) {
    const k = Math.sqrt(Math.max(0, 1 - cosMax * cosMax));
    const a = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    // hai trục vuông góc với u
    let e1 = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]];
    const L = Math.hypot(e1[0], e1[1], e1[2]);
    e1 = e1.map((v) => v / L);
    const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2;
      for (let c = 0; c < 3; c++) out.push(u[c] * cosMax + (e1[c] * Math.cos(t) + e2[c] * Math.sin(t)) * k);
    }
  }
  return out;
}

/** Điểm u có nằm trong vòng (trên mặt cầu) không – chiếu gnomonic quanh u rồi đếm giao tia; bỏ qua vòng vượt nửa cầu. */
function ringContains(ring: ArrayLike<number>, u: readonly [number, number, number]): boolean {
  const n = ring.length / 3;
  const a = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let e1 = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]];
  const L = Math.hypot(e1[0], e1[1], e1[2]);
  e1 = e1.map((v) => v / L);
  const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = [ring[i * 3], ring[i * 3 + 1], ring[i * 3 + 2]];
    const d = p[0] * u[0] + p[1] * u[1] + p[2] * u[2];
    if (d <= 0.05) return false;
    xs.push((p[0] * e1[0] + p[1] * e1[1] + p[2] * e1[2]) / d);
    ys.push((p[0] * e2[0] + p[1] * e2[1] + p[2] * e2[2]) / d);
  }
  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    if (ys[i] > 0 !== ys[j] > 0 && 0 < ((xs[j] - xs[i]) * (0 - ys[i])) / (ys[j] - ys[i]) + xs[i]) inside = !inside;
  }
  return inside;
}
