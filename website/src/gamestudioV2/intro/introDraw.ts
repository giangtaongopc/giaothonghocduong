/**
 * Vẽ màn mở đầu bằng Canvas 2D (nhẹ: không tạo thêm ngữ cảnh WebGL cạnh tranh với cảnh game đang tải ngầm).
 * Tất cả hình là dữ liệu tự sinh: đất liền Natural Earth (public domain), phố từ OpenStreetMap (ODbL) – không ảnh vệ tinh.
 */
import {
  R_EARTH,
  clipRingToCap,
  enToGeo,
  geoToEn,
  globeBasis,
  localToEn,
  projectEn,
  projectGlobe,
  unitVec,
  type GeoCenter,
  type IntroView,
  type MapFrameLike,
} from "./introPath";

type P = [number, number];

export interface IntroMapJson {
  center: GeoCenter;
  /** align "left": chữ bắt đầu ngay tại điểm neo (nhãn đặt ngoài bờ biển, chạy ra biển); alts: chỗ thử tiếp khi bị nhãn khác che */
  labels: { text: string; lon: number; lat: number; level: number; align?: "left"; alts?: [number, number][] }[];
  land: P[][][];
  islands?: { hs: P[]; ts: P[] };
  /** ranh giới đất liền: kinh/vĩ độ × scale, mảng phẳng chênh lệch. intl: các nước (Natural Earth, góc nhìn VN); vn: biên giới VN (OSM); prov: 34 tỉnh/thành (OSM) */
  borders?: { scale: number; intl: number[][]; vn: number[][]; prov: number[][] };
  city: { radius: number; major: number[][]; mid: number[][]; water: number[][][]; green: number[][][] };
}

interface NhFeature {
  pts: P[];
  holes?: P[][];
  kind?: string;
  highway?: string;
  name?: string;
}
export interface NguyenHueJson {
  frame: MapFrameLike;
  roads: NhFeature[];
  buildings: NhFeature[];
  areas: NhFeature[];
}

/** Dữ liệu đã giải mã sẵn để vẽ nhanh mỗi khung hình. */
export interface IntroData {
  school: GeoCenter;
  land: Float32Array[][] | null;
  /** các đảo Hoàng Sa + Trường Sa (véc-tơ đơn vị) – vẽ chấm kích thước tối thiểu */
  islands: [number, number, number][];
  labels: IntroMapJson["labels"];
  /** ranh giới quốc gia + tỉnh/thành (véc-tơ đơn vị nối tiếp x,y,z) */
  borders: { intl: Float32Array[]; prov: Float32Array[] } | null;
  city: { major: Float32Array[]; mid: Float32Array[]; water: Float32Array[][]; green: Float32Array[][] } | null;
  detail: { roads: { w: number; c: string; pts: Float32Array }[]; buildings: Float32Array[][]; parks: Float32Array[][]; plazas: Float32Array[][] } | null;
  /** sảnh (đông/bắc m) */
  lobby: P;
  /** hướng phía trên màn hình ở khung cuối (−Z cảnh) */
  bearing: number;
  /** bán kính vùng dữ liệu thành phố (m) */
  cityRadius: number;
}

const decodeFlat = (f: number[]): Float32Array => {
  const out = new Float32Array(f.length);
  let x = 0;
  let y = 0;
  for (let i = 0; i < f.length; i += 2) {
    x = i ? x + f[i] : f[i];
    y = i ? y + f[i + 1] : f[i + 1];
    out[i] = x;
    out[i + 1] = y;
  }
  return out;
};

const onCellLine = (v: number) => Math.abs(v / 10 - Math.round(v / 10)) < 1e-7;
/**
 * Cạnh nằm trên mép ô 10° (đất liền chia ô ở build_intro_map.ts): chèn điểm mỗi 1°. Hai ô kề nhau có thể chia cùng một mép
 * thành số đoạn khác nhau (chỗ bờ biển cắt mép) – dây cung thẳng trong không gian 3D lệch nhau thành khe mảnh khi phóng to.
 * Chia dày cả hai bên thì khe nhỏ hơn một điểm ảnh, không cần tô viền (viền làm lộ cạnh "cầu nối" dày 0).
 */
function densifyCellEdges(ring: P[]): P[] {
  const out: P[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    out.push(a);
    const alongLon = a[0] === b[0] && onCellLine(a[0]);
    const alongLat = a[1] === b[1] && onCellLine(a[1]);
    if (!alongLon && !alongLat) continue;
    const n = Math.ceil(Math.abs(alongLon ? b[1] - a[1] : b[0] - a[0]));
    for (let k = 1; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

const decodeDegLine = (f: number[], scale: number): Float32Array => {
  const d = decodeFlat(f);
  const out = new Float32Array((d.length / 2) * 3);
  for (let i = 0; i < d.length / 2; i++) out.set(unitVec(d[i * 2] / scale, d[i * 2 + 1] / scale), i * 3);
  return out;
};

export function prepareIntroMap(json: IntroMapJson): Pick<IntroData, "land" | "islands" | "labels" | "borders" | "city" | "cityRadius"> {
  const b = json.borders;
  const land = json.land.map((poly) =>
    poly.map((ring) => {
      const pts = densifyCellEdges(ring);
      const a = new Float32Array(pts.length * 3);
      pts.forEach(([lon, lat], i) => a.set(unitVec(lon, lat), i * 3));
      return a;
    }),
  );
  return {
    land,
    labels: json.labels,
    islands: [...(json.islands?.hs ?? []), ...(json.islands?.ts ?? [])].map(([lon, lat]) => unitVec(lon, lat)),
    borders: b ? { intl: [...b.intl, ...b.vn].map((l) => decodeDegLine(l, b.scale)), prov: b.prov.map((l) => decodeDegLine(l, b.scale)) } : null,
    cityRadius: json.city.radius,
    city: {
      major: json.city.major.map(decodeFlat),
      mid: json.city.mid.map(decodeFlat),
      water: json.city.water.map((p) => p.map(decodeFlat)),
      green: json.city.green.map((p) => p.map(decodeFlat)),
    },
  };
}

const ROAD_W: Record<string, [number, string]> = {
  primary: [15, "#F6D27A"],
  secondary: [12, "#FFFFFF"],
  tertiary: [10, "#FFFFFF"],
  tertiary_link: [8, "#FFFFFF"],
  residential: [7, "#FFFFFF"],
  unclassified: [7, "#FFFFFF"],
  service: [5, "#F7F4EE"],
  pedestrian: [6, "#F1E7D2"],
  footway: [2.5, "#F1E7D2"],
  living_street: [5, "#FFFFFF"],
};

export function prepareDetail(json: NguyenHueJson): IntroData["detail"] {
  const toEn = (pts: P[]) => {
    const a = new Float32Array(pts.length * 2);
    pts.forEach(([x, z], i) => a.set(localToEn(json.frame, x, z), i * 2));
    return a;
  };
  const roads = json.roads
    .filter((r) => r.highway && ROAD_W[r.highway])
    .map((r) => ({ w: ROAD_W[r.highway!][0], c: ROAD_W[r.highway!][1], pts: toEn(r.pts) }))
    .sort((a, b) => a.w - b.w);
  const parks = json.areas.filter((a) => /park|garden|grass|green/.test(String(a.kind))).map((a) => [toEn(a.pts), ...(a.holes ?? []).map(toEn)]);
  const plazas = json.areas.filter((a) => /pedestrian|plaza|square/.test(String(a.kind))).map((a) => [toEn(a.pts), ...(a.holes ?? []).map(toEn)]);
  const buildings = json.buildings.map((b) => [toEn(b.pts), ...(b.holes ?? []).map(toEn)]);
  return { roads, parks, plazas, buildings };
}

/* ------------------------------------------------------------------ sao */
const STARS = (() => {
  let s = 20261203;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: 220 }, () => [r(), r(), r() * 1.3 + 0.3, r()] as const);
})();

let scratch = new Float32Array(4096);
/** Chiếu trực giao không kẹp (dùng sau khi đã cắt chỏm cầu). */
const planar = (b: ReturnType<typeof globeBasis>, p: readonly [number, number, number]): [number, number, number] => [
  (p[0] * b.e[0] + p[1] * b.e[1] + p[2] * b.e[2]) * R_EARTH,
  (p[0] * b.n[0] + p[1] * b.n[1] + p[2] * b.n[2]) * R_EARTH,
  p[0] * b.u[0] + p[1] * b.u[1] + p[2] * b.u[2],
];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** 1 khi half ≥ hi, 0 khi half ≤ lo (nội suy theo log). */
const band = (half: number, lo: number, hi: number) => clamp01((Math.log(half) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)));

/** thứ tự ưu tiên nhãn theo cấp (nhỏ = vẽ trước, không bị ẩn): 1 quần đảo, 0 tên nước, 2 tên biển, 3 TP.HCM */
const LABEL_RANK: Record<number, number> = { 1: 0, 0: 1, 2: 2, 3: 3 };

export interface DrawOpts {
  w: number;
  h: number;
  t: number;
}

/** Vẽ một khung hình. Trả về mét/điểm ảnh của khung (dùng khi giao camera cho cảnh 3D). */
export function drawIntro(ctx: CanvasRenderingContext2D, view: IntroView, data: IntroData, o: DrawOpts): number {
  const { w, h, t } = o;
  const cx = w / 2;
  const cy = h / 2;
  const mpp = view.half / (Math.min(w, h) / 2);
  const globeA = band(view.half, 25_000, 110_000);
  const detailA = 1 - band(view.half, 420, 2_600);
  const cityA = 1 - globeA;

  // ---------------- nền vũ trụ + địa cầu
  if (globeA > 0) {
    const sky = ctx.createRadialGradient(cx, cy * 0.2, 0, cx, cy, Math.max(w, h));
    sky.addColorStop(0, "#1B2550");
    sky.addColorStop(1, "#050813");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (const [sx, sy, sz, tw] of STARS) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + tw * 9));
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(sx * w, sy * h, sz, sz);
    }
    ctx.globalAlpha = 1;
    const R = R_EARTH / mpp;
    // khí quyển phát sáng quanh quả cầu
    if (R < Math.max(w, h) * 4) {
      const glow = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.12);
      glow.addColorStop(0, "rgba(120,190,255,0.75)");
      glow.addColorStop(0.4, "rgba(90,150,255,0.25)");
      glow.addColorStop(1, "rgba(60,110,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
      ctx.fill();
    }
    // đại dương
    const ocean = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.45, R * 0.1, cx, cy, R);
    ocean.addColorStop(0, "#2E86C1");
    ocean.addColorStop(0.7, "#14507F");
    ocean.addColorStop(1, "#0B2F55");
    ctx.fillStyle = ocean;
    ctx.beginPath();
    if (R > Math.hypot(w, h)) ctx.rect(0, 0, w, h);
    else ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    // đất liền
    if (data.land) {
      const b = globeBasis(view);
      const land = ctx.createLinearGradient(0, 0, w, h);
      land.addColorStop(0, "#8DBF6A");
      land.addColorStop(1, "#4F8F45");
      ctx.fillStyle = land;
      ctx.strokeStyle = "rgba(235,248,225,0.55)";
      ctx.lineWidth = 1;
      const tmp: [number, number, number] = [0, 0, 0];
      ctx.beginPath();
      // nhìn cả quả cầu: kẹp điểm mặt sau ra mép; đã phóng to: cắt theo chỏm cầu rộng hơn khung hình (không lật màu đất/biển)
      const zoomed = R > Math.max(w, h) * 0.9;
      // cả quả cầu: cắt theo nửa cầu nhìn thấy (đất đã chia ô 10° nên dây cung sát mép, không thấy)
      const ang = zoomed ? Math.min(1.4, (2.5 * Math.hypot(w, h) * 0.5 * mpp) / R_EARTH) : Math.PI / 2 - 0.002;
      const cosMax = Math.cos(ang);
      for (const poly of data.land) {
        for (const ring of poly) {
          const src: ArrayLike<number> = clipRingToCap(ring, b.u, cosMax);
          const n = src.length / 3;
          if (n < 3) continue;
          if (scratch.length < n * 2) scratch = new Float32Array(n * 2 + 256);
          let front = false;
          for (let i = 0; i < n; i++) {
            tmp[0] = src[i * 3];
            tmp[1] = src[i * 3 + 1];
            tmp[2] = src[i * 3 + 2];
            const [e, nn, d] = planar(b, tmp);
            if (d > 0) front = true;
            const [x, y] = projectEn(view, e, nn, cx, cy, mpp);
            scratch[i * 2] = x;
            scratch[i * 2 + 1] = y;
          }
          if (!front) continue; // vòng nằm hẳn sau địa cầu
          ctx.moveTo(scratch[0], scratch[1]);
          for (let i = 1; i < n; i++) ctx.lineTo(scratch[i * 2], scratch[i * 2 + 1]);
          ctx.closePath();
        }
      }
      // các ô cắt sát nhau trong CÙNG một đường vẽ, nonzero → mép chung không thành khe. KHÔNG tô viền: viền làm lộ các cạnh
      // "cầu nối" dày 0 do cắt ô (thành đường kẻ lạ giữa vịnh Thái Lan)
      ctx.fill("nonzero");
      const outline = ctx.strokeStyle;
      // ranh giới trên đất liền: tỉnh/thành (hiện khi tiến gần Việt Nam) rồi quốc gia; điểm khuất sau địa cầu / ngoài chỏm cầu thì ngắt nét
      if (data.borders) {
        const strokeLines = (lines: Float32Array[]) => {
          ctx.beginPath();
          for (const l of lines) {
            let pen = false;
            for (let i = 0; i < l.length; i += 3) {
              tmp[0] = l[i];
              tmp[1] = l[i + 1];
              tmp[2] = l[i + 2];
              const [e, nn, d] = planar(b, tmp);
              if (d < cosMax) {
                pen = false;
                continue;
              }
              const [x, y] = projectEn(view, e, nn, cx, cy, mpp);
              if (pen) ctx.lineTo(x, y);
              else ctx.moveTo(x, y);
              pen = true;
            }
          }
        };
        ctx.lineJoin = "round";
        const provA = 1 - band(view.half, 1_200_000, 2_600_000);
        if (provA > 0.01) {
          strokeLines(data.borders.prov);
          ctx.globalAlpha = provA;
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgba(255,244,196,0.8)";
          ctx.stroke();
        }
        strokeLines(data.borders.intl);
        const bw = view.half < 3_000_000 ? 1.6 : 1.1;
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        ctx.lineWidth = bw + 2;
        ctx.strokeStyle = "rgba(30,50,25,0.45)";
        ctx.stroke();
        ctx.setLineDash([6, 3]);
        ctx.lineWidth = bw;
        ctx.strokeStyle = "rgba(255,255,255,0.92)";
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1;
      }
      // quần đảo Hoàng Sa, Trường Sa (Việt Nam): chấm luôn nhìn thấy (đảo thật nhỏ hơn một điểm ảnh khi thu nhỏ)
      const ir = Math.max(1.6, Math.min(5, 2500 / mpp));
      for (const p of data.islands) {
        const [e, nn, d] = projectGlobe(b, p);
        if (d <= 0.05) continue;
        const [x, y] = projectEn(view, e, nn, cx, cy, mpp);
        ctx.beginPath();
        ctx.arc(x, y, ir, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // nhãn: ưu tiên Hoàng Sa, Trường Sa → Việt Nam → Biển Đông → TP.HCM; nhãn chồng lên nhãn đã vẽ thì ẩn (máy hẹp, nhìn xa)
      ctx.textAlign = "center";
      const placed: [number, number, number, number][] = [];
      const order = [...data.labels].sort((a, b) => LABEL_RANK[a.level] - LABEL_RANK[b.level]);
      for (const l of order) {
        const vis =
          l.level === 0
            ? band(view.half, 220_000, 400_000) * (1 - band(view.half, 5_000_000, 7_000_000))
            : l.level === 3
              ? band(view.half, 40_000, 70_000) * (1 - band(view.half, 900_000, 1_400_000))
              : band(view.half, 160_000, 300_000) * (1 - band(view.half, 3_200_000, 4_600_000));
        if (vis <= 0.01) continue;
        ctx.font = `${l.level === 0 ? 700 : 600} ${l.level === 0 ? 22 : l.level === 2 ? 15 : 13}px system-ui, sans-serif`;
        const tw = ctx.measureText(l.text).width;
        const half = tw / 2 + 6;
        const left = l.align === "left";
        const fs = l.level === 0 ? 22 : l.level === 2 ? 15 : 13;
        // thử điểm neo chính rồi các chỗ dự phòng: chỗ đầu tiên còn trong khung và không chồng nhãn đã vẽ
        let spot: { x: number; y: number; tx: number; ty: number; box: [number, number, number, number] } | null = null;
        for (const [lon, lat] of [[l.lon, l.lat] as [number, number], ...(l.alts ?? [])]) {
          const [e, nn, d] = projectGlobe(b, unitVec(lon, lat));
          if (d <= 0) continue;
          const [x, y] = projectEn(view, e, nn, cx, cy, mpp);
          // điểm neo ra ngoài khung → bỏ (không kéo chữ vào chỗ khác, dễ hiểu nhầm vị trí)
          if (x < -w * 0.08 || x > w * 1.08 || y < -h * 0.05 || y > h * 1.05) continue;
          const ty = l.level === 1 || l.level === 3 ? y - 9 : y;
          // giữ chữ trong khung (điện thoại dọc hẹp)
          const tx = left ? Math.max(6, Math.min(w - tw - 6, x)) : Math.max(half, Math.min(w - half, x));
          const box: [number, number, number, number] = [left ? tx - 4 : tx - tw / 2 - 4, ty - fs, left ? tx + tw + 4 : tx + tw / 2 + 4, ty + 4];
          if (placed.some((p) => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) continue;
          spot = { x, y, tx, ty, box };
          break;
        }
        if (!spot) continue;
        const { x, y, tx, ty } = spot;
        placed.push(spot.box);
        ctx.globalAlpha = vis * globeA;
        if (l.level === 1 || l.level === 3) {
          ctx.fillStyle = l.level === 3 ? "#FFD34D" : "#FFFFFF";
          ctx.beginPath();
          ctx.arc(x, y, l.level === 3 ? 4 + Math.sin(t * 5) * 1.2 : 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(5,20,40,0.65)";
        ctx.textAlign = left ? "left" : "center";
        ctx.strokeText(l.text, tx, ty);
        ctx.fillStyle = l.level === 2 ? "rgba(200,230,255,0.95)" : "#FFFFFF";
        ctx.fillText(l.text, tx, ty);
        ctx.textAlign = "center";
        ctx.globalAlpha = 1;
      }
    }
    // nắng sớm trên mép quả cầu (chặng đầu)
    const sunA = 1 - band(view.half, 3_000_000, 7_000_000);
    if (sunA < 1 && R < Math.max(w, h) * 3) {
      const sx = cx + R * 0.1;
      const sy = cy - R * 0.995;
      const sun = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w, h) * 0.45);
      sun.addColorStop(0, `rgba(255,236,200,${0.9 * (1 - sunA)})`);
      sun.addColorStop(0.2, `rgba(255,170,120,${0.35 * (1 - sunA)})`);
      sun.addColorStop(1, "rgba(255,140,100,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // ---------------- bản đồ thành phố (đông/bắc từ trường)
  const [ce, cn] = geoToEn(data.school, view);
  const P = (e: number, n: number) => projectEn(view, e - ce, n - cn, cx, cy, mpp);
  const path = (a: Float32Array, close: boolean) => {
    for (let i = 0; i < a.length; i += 2) {
      const [x, y] = P(a[i], a[i + 1]);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    if (close) ctx.closePath();
  };
  if (cityA > 0.001) {
    ctx.globalAlpha = cityA;
    ctx.fillStyle = "#EDE6D6";
    ctx.fillRect(0, 0, w, h);
    if (data.city) {
      ctx.fillStyle = "#B5D69B";
      ctx.beginPath();
      for (const p of data.city.green) for (const r of p) path(r, true);
      ctx.fill("evenodd");
      ctx.fillStyle = "#7CCFE0";
      ctx.beginPath();
      for (const p of data.city.water) for (const r of p) path(r, true);
      ctx.fill("evenodd");
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(1, Math.min(9, 14 / mpp));
      ctx.beginPath();
      for (const l of data.city.mid) path(l, false);
      ctx.stroke();
      ctx.strokeStyle = "#F2C75C";
      ctx.lineWidth = Math.max(1.4, Math.min(12, 20 / mpp));
      ctx.beginPath();
      for (const l of data.city.major) path(l, false);
      ctx.stroke();
      // mép vùng dữ liệu (bán kính 10 km) mờ dần, không cắt tròn đột ngột
      const [sx, sy] = P(0, 0);
      const R = data.cityRadius / mpp;
      if (R < Math.hypot(w, h) * 1.5) {
        const fade = ctx.createRadialGradient(sx, sy, R * 0.72, sx, sy, R * 1.02);
        fade.addColorStop(0, "rgba(237,230,214,0)");
        fade.addColorStop(1, "rgba(237,230,214,1)");
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, w, h);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------------- chi tiết phố đi bộ Nguyễn Huệ
  if (detailA > 0.001 && data.detail) {
    const d = data.detail;
    ctx.globalAlpha = detailA;
    ctx.fillStyle = "#E9E2D2";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#EFE6D3";
    ctx.beginPath();
    for (const p of d.plazas) for (const r of p) path(r, true);
    ctx.fill("evenodd");
    ctx.fillStyle = "#A9D38E";
    ctx.beginPath();
    for (const p of d.parks) for (const r of p) path(r, true);
    ctx.fill("evenodd");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const r of d.roads) {
      ctx.strokeStyle = r.c;
      ctx.lineWidth = Math.max(1, r.w / mpp);
      ctx.beginPath();
      path(r.pts, false);
      ctx.stroke();
    }
    // nhà: bóng đổ nhẹ + mái
    ctx.fillStyle = "rgba(60,50,40,0.18)";
    const off = Math.min(6, 2.2 / mpp);
    ctx.save();
    ctx.translate(off, off);
    ctx.beginPath();
    for (const p of d.buildings) for (const r of p) path(r, true);
    ctx.fill("evenodd");
    ctx.restore();
    ctx.fillStyle = "#F8F3EA";
    ctx.strokeStyle = "#D9CDB8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const p of d.buildings) for (const r of p) path(r, true);
    ctx.fill("evenodd");
    ctx.stroke();
    // điểm sảnh
    const [lx, ly] = P(data.lobby[0], data.lobby[1]);
    const pulse = 1 + Math.sin(t * 4) * 0.12;
    ctx.fillStyle = "rgba(246,201,69,0.35)";
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(14, 6 / mpp) * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F6C945";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // viền tối nhẹ cho chất điện ảnh
  const vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.35, cx, cy, Math.hypot(w, h) * 0.6);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  return mpp;
}

/** Điểm sảnh (đông/bắc từ trường) từ toạ độ cảnh. */
export function lobbyEn(frame: MapFrameLike, x: number, z: number): P {
  return localToEn(frame, x, z);
}
export { enToGeo };
