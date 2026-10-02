// GĐ1 – Đoạn đường thẳng hai chiều, mỗi chiều 3 làn (dữ liệu cấu hình, không viết cứng trong component).
//   Làn 1 (sát tim đường) và làn 2: ô tô, xe buýt, xe tải, container.
//   Làn 3 (sát lề phải): xe máy, chia 2 làn con để xe máy chạy song song.
// Tốc độ giới hạn là THÔNG SỐ TRÒ CHƠI cho khu đô thị, không phải trích dẫn quy định.

import { kmh } from "../specs";
import type { NetworkConfig, RoadLaneConfig } from "../network";
import type { VehicleType } from "../types";

export const ROAD_LENGTH = 480;
export const LANE_WIDTH = 3.5;

const FOUR_WHEELERS: VehicleType[] = ["car", "bus", "truck", "container"];

function lanes(prefix: string): RoadLaneConfig[] {
  return [
    { id: `${prefix}1`, width: LANE_WIDTH, speedLimit: kmh(50), allowed: FOUR_WHEELERS },
    { id: `${prefix}2`, width: LANE_WIDTH, speedLimit: kmh(50), allowed: FOUR_WHEELERS },
    { id: `${prefix}3`, width: LANE_WIDTH, speedLimit: kmh(40), allowed: ["motorbike"], subLanes: [-0.85, 0.85] },
  ];
}

const H = ROAD_LENGTH / 2;

export const STRAIGHT_ROAD: NetworkConfig = {
  id: "duong-thang-3-lan",
  roads: [
    {
      // Chiều đi lên phía Bắc: tim đường x = 0, các làn nằm bên phải (phía Đông)
      id: "bac",
      points: [
        { x: 0, y: -H },
        { x: 0, y: H },
      ],
      lanes: lanes("B"),
      markings: ["double-yellow", "dashed", "dashed", "solid"],
    },
    {
      // Chiều đi xuống phía Nam: tim đường x = 0, các làn nằm bên phải theo chiều đi (phía Tây)
      id: "nam",
      points: [
        { x: 0, y: H },
        { x: 0, y: -H },
      ],
      lanes: lanes("N"),
      // Vạch vàng tim đường đã vẽ ở chiều Bắc
      markings: ["none", "dashed", "dashed", "solid"],
    },
  ],
};
