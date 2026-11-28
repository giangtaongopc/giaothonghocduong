// Dữ liệu OSM đã trích cho game "My journey to school" (scripts/journey/osm_extract.py).
// Toạ độ mét cục bộ: x hướng Đông, y hướng Bắc, gốc = tâm bản đồ (trường). Dữ liệu © OpenStreetMap contributors (ODbL).

export type XY = [number, number];

export interface OsmRoad {
  id: number;
  nodes: number[];
  pts: XY[];
  highway: string;
  name?: string;
  oneway?: string;
  lanes?: string;
  lanes_forward?: string;
  lanes_backward?: string;
  junction?: string;
  footway?: string;
  crossing?: string;
  service?: string;
  bridge?: string;
  tunnel?: string;
  layer?: string;
  area?: string;
}

export interface OsmBuilding {
  id: number;
  pts: XY[];
  building?: string;
  building_levels?: string;
  height?: string;
  name?: string;
  amenity?: string;
}

export interface OsmArea {
  id: number;
  pts: XY[];
  kind: string;
  name?: string;
}

export interface OsmNode {
  id: number;
  kind: string;
  p: XY;
  crossing?: string;
  name?: string;
}

export interface OsmData {
  source: string;
  name: string;
  center: { lat: number; lon: number };
  radius: number;
  roads: OsmRoad[];
  buildings: OsmBuilding[];
  areas: OsmArea[];
  nodes: OsmNode[];
}

/** Ghi nguồn bắt buộc khi hiển thị dữ liệu OSM (giấy phép ODbL). */
export const OSM_ATTRIBUTION = "© OpenStreetMap contributors";
