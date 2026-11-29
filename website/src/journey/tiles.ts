// Dữ liệu bản đồ 10 km chia ô (scripts/journey/osm_tiles.py): giải mã ô, ghép các ô quanh một tâm thành "cửa sổ" OsmData
// rồi DỜI GỐC toạ độ về tâm cửa sổ – mọi module dựng mạng làn / vỉa hè / nhà giữ nguyên giả định "gốc = tâm".
// Thuần TypeScript (không React / Three). Dữ liệu © OpenStreetMap contributors (ODbL).

import type { OsmArea, OsmBuilding, OsmData, OsmNode, OsmRoad, XY } from "./osm";

export interface TileIndex {
  source: string;
  name: string;
  center: { lat: number; lon: number };
  /** Bán kính vùng dữ liệu (m). */
  radius: number;
  /** Cạnh ô (m). */
  tile: number;
  /** Đơn vị toạ độ trong tệp ô (m). */
  unit: number;
  tiles: [number, number][];
}

/** Ô thô như trong tệp: q = toạ độ mã hoá chênh lệch, n = id nút mã hoá chênh lệch. */
type RawRec = { id: number; q?: number[]; n?: number[]; p?: [number, number]; h?: number[][]; [k: string]: unknown };
export interface RawTile {
  r?: RawRec[];
  b?: RawRec[];
  p?: RawRec[];
  a?: RawRec[];
  n?: RawRec[];
}

/** Ô đã giải mã – toạ độ mét so với tâm vùng (trường). */
export interface Tile {
  roads: OsmRoad[];
  buildings: OsmBuilding[];
  parts: OsmBuilding[];
  areas: OsmArea[];
  nodes: OsmNode[];
}

function points(q: number[], unit: number): XY[] {
  const out: XY[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i + 1 < q.length; i += 2) {
    x += q[i];
    y += q[i + 1];
    out.push([x * unit, y * unit]);
  }
  return out;
}

function undelta(n: number[]): number[] {
  const out: number[] = [];
  let v = 0;
  for (const d of n) out.push((v += d));
  return out;
}

function strip(r: RawRec): Record<string, unknown> {
  const { q: _q, n: _n, p: _p, h: _h, src: _src, ...rest } = r;
  return rest;
}

export function decodeTile(raw: RawTile, unit: number): Tile {
  return {
    roads: (raw.r ?? []).map((r) => ({ ...(strip(r) as Omit<OsmRoad, "nodes" | "pts">), nodes: undelta(r.n ?? []), pts: points(r.q ?? [], unit) })),
    buildings: (raw.b ?? []).map((r) => ({ ...(strip(r) as Omit<OsmBuilding, "pts">), pts: points(r.q ?? [], unit) })),
    parts: (raw.p ?? []).map((r) => ({ ...(strip(r) as Omit<OsmBuilding, "pts">), pts: points(r.q ?? [], unit) })),
    areas: (raw.a ?? []).map((r) => ({
      ...(strip(r) as Omit<OsmArea, "pts">),
      pts: points(r.q ?? [], unit),
      ...(r.h ? { holes: r.h.map((h) => points(h, unit)) } : {}),
    })),
    nodes: (raw.n ?? []).map((r) => ({ ...(strip(r) as Omit<OsmNode, "p">), p: [(r.p?.[0] ?? 0) * unit, (r.p?.[1] ?? 0) * unit] as XY })),
  };
}

export const tileKey = (i: number, j: number) => `${i}_${j}`;

/** Các ô chạm hình vuông bao vòng tròn (cx, cy, r). */
export function tilesAround(index: TileIndex, cx: number, cy: number, r: number): string[] {
  const have = new Set(index.tiles.map(([i, j]) => tileKey(i, j)));
  const T = index.tile;
  const out: string[] = [];
  for (let i = Math.floor((cx - r) / T); i <= Math.floor((cx + r) / T); i++)
    for (let j = Math.floor((cy - r) / T); j <= Math.floor((cy + r) / T); j++) {
      // bỏ ô có góc gần nhất vẫn ngoài vòng tròn
      const nx = Math.max(i * T, Math.min(cx, (i + 1) * T));
      const ny = Math.max(j * T, Math.min(cy, (j + 1) * T));
      if (Math.hypot(nx - cx, ny - cy) > r) continue;
      const k = tileKey(i, j);
      if (have.has(k)) out.push(k);
    }
  return out;
}

const near = (pts: XY[], cx: number, cy: number, r: number) =>
  pts.some((p) => Math.abs(p[0] - cx) <= r && Math.abs(p[1] - cy) <= r && Math.hypot(p[0] - cx, p[1] - cy) <= r);
const shift = (pts: XY[], cx: number, cy: number): XY[] => pts.map((p) => [p[0] - cx, p[1] - cy]);

/**
 * Ghép các ô thành dữ liệu một cửa sổ bán kính r quanh (cx, cy) – toạ độ đã dời gốc về (cx, cy).
 * Đường / khu vực có ở nhiều ô → bỏ trùng theo id; chỉ giữ đối tượng có điểm nằm trong vòng tròn.
 */
export function assembleWindow(index: TileIndex, tiles: Tile[], cx: number, cy: number, r: number, name = index.name): OsmData {
  const seen = new Set<number>();
  const once = (id: number) => (seen.has(id) ? false : (seen.add(id), true));
  const out: OsmData = { source: index.source, name, center: index.center, radius: r, roads: [], buildings: [], parts: [], areas: [], nodes: [] };
  for (const t of tiles) {
    for (const w of t.roads) if (near(w.pts, cx, cy, r) && once(w.id)) out.roads.push({ ...w, pts: shift(w.pts, cx, cy) });
    for (const b of t.buildings) if (near(b.pts, cx, cy, r) && once(b.id)) out.buildings.push({ ...b, pts: shift(b.pts, cx, cy) });
    for (const b of t.parts) if (near(b.pts, cx, cy, r) && once(b.id)) out.parts!.push({ ...b, pts: shift(b.pts, cx, cy) });
    for (const a of t.areas)
      if (near(a.pts, cx, cy, r) && once(-a.id))
        out.areas.push({ ...a, pts: shift(a.pts, cx, cy), ...(a.holes ? { holes: a.holes.map((h) => shift(h, cx, cy)) } : {}) });
    for (const n of t.nodes) if (Math.hypot(n.p[0] - cx, n.p[1] - cy) <= r && once(n.id * 4 + 1)) out.nodes.push({ ...n, p: [n.p[0] - cx, n.p[1] - cy] });
  }
  return out;
}

/** Tải ô qua mạng (có bộ nhớ đệm). */
export class TileStore {
  readonly index: TileIndex;
  readonly base: string;
  private readonly cache = new Map<string, Promise<Tile>>();
  constructor(index: TileIndex, base: string) {
    this.index = index;
    this.base = base;
  }

  static async open(base: string): Promise<TileStore> {
    const res = await fetch(`${base}/index.json`);
    if (!res.ok) throw new Error(`Không tải được chỉ mục bản đồ (${res.status})`);
    return new TileStore((await res.json()) as TileIndex, base);
  }

  get(key: string): Promise<Tile> {
    let p = this.cache.get(key);
    if (!p) {
      p = fetch(`${this.base}/${key}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`Không tải được ô bản đồ ${key} (${r.status})`);
          return r.json() as Promise<RawTile>;
        })
        .then((raw) => decodeTile(raw, this.index.unit));
      p.catch(() => this.cache.delete(key));
      this.cache.set(key, p);
    }
    return p;
  }

  /** Dữ liệu cửa sổ bán kính r quanh (cx, cy), toạ độ dời gốc về tâm cửa sổ. */
  async window(cx: number, cy: number, r: number, name?: string): Promise<OsmData> {
    const keys = tilesAround(this.index, cx, cy, r);
    const tiles = await Promise.all(keys.map((k) => this.get(k)));
    return assembleWindow(this.index, tiles, cx, cy, r, name);
  }

  /** Tải trước (không chờ) các ô cho cửa sổ sắp tới. */
  prefetch(cx: number, cy: number, r: number): void {
    for (const k of tilesAround(this.index, cx, cy, r)) void this.get(k).catch(() => undefined);
  }
}
