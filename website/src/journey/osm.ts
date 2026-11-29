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
  /** Khối 3D của nhà (tháp, khối nhô) – Simple 3D Buildings. */
  building_part?: string;
  building_levels?: string;
  building_min_level?: string;
  height?: string;
  min_height?: string;
  building_colour?: string;
  building_material?: string;
  roof_colour?: string;
  roof_shape?: string;
  name?: string;
  amenity?: string;
  shop?: string;
  tourism?: string;
  historic?: string;
}

export interface OsmArea {
  id: number;
  pts: XY[];
  /** Các lỗ trong vùng (vd. cù lao giữa sông) – vùng từ lớp base của Overture (overture_base.py). */
  holes?: XY[][];
  /**
   * OSM: school, kindergarten, marketplace, parking, park, pitch, playground, grass, recreation_ground, retail, commercial;
   * lớp base Overture: water, park, grass, cemetery, residential, civic, commercial, industrial, farm, wood.
   */
  kind: string;
  name?: string;
}

export interface OsmNode {
  id: number;
  kind: string;
  p: XY;
  crossing?: string;
  name?: string;
  /** Cửa ra vào (entrance=yes/main/service…). */
  entrance?: string;
  /** Trạm xe buýt: có mái che / ghế ngồi (shelter=yes, bench=yes). */
  shelter?: string;
  bench?: string;
}

export interface OsmData {
  source: string;
  name: string;
  center: { lat: number; lon: number };
  radius: number;
  roads: OsmRoad[];
  buildings: OsmBuilding[];
  /** Khối 3D (building:part) – có thể không có ở dữ liệu cũ. */
  parts?: OsmBuilding[];
  areas: OsmArea[];
  nodes: OsmNode[];
}

/** Ghi nguồn bắt buộc khi hiển thị dữ liệu OSM (giấy phép ODbL). */
export const OSM_ATTRIBUTION = "© OpenStreetMap contributors";
/** Nguồn nhà bổ sung (chỗ OSM chưa vẽ): Overture Maps – lớp buildings theo ODbL, gồm Google Open Buildings, Microsoft ML Buildings. */
export const MAP_ATTRIBUTION = "© OpenStreetMap contributors · Overture Maps Foundation";
