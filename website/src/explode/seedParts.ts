// Tên + ghi chú các bộ phận xe bóc tách 3D (trang Cấu tạo xe) dạng dữ liệu – không kéo theo mô hình 3D (dùng cho seed
// migration 042 và trang quản trị). Hình 3D, vị trí, căn cứ của bộ phận vẫn nằm trong code.
import { CITY_BIKE_EXPLODE, SPORT_BIKE_EXPLODE } from "./bicycleParts";
import { EBIKE_SCOOTER_EXPLODE } from "./ebikeScooterParts";
import { E_SCOOTER_EXPLODE } from "./eScooterParts";
import { MOPED_EXPLODE } from "./mopedParts";

export const EXPLODE_VEHICLES = {
  "xe-dap": "Xe đạp",
  "xe-dap-the-thao": "Xe đạp thể thao",
  "xe-dap-dien": "Xe đạp điện",
  "xe-may-dien": "Xe máy điện",
  "xe-may": "Xe gắn máy",
} as const;
export type ExplodeVehicle = keyof typeof EXPLODE_VEHICLES;

export interface PartText {
  /** "<xe>:<bộ phận>" */
  id: string;
  vehicle: ExplodeVehicle;
  part: string;
  name: string;
  note: string;
}

export function BICYCLE_PARTS_FOR_SEED(): PartText[] {
  const of = (vehicle: ExplodeVehicle, list: readonly { id: string; name: string; note: string }[]) =>
    list.map((p) => ({ id: `${vehicle}:${p.id}`, vehicle, part: p.id, name: p.name, note: p.note }));
  return [
    ...of("xe-dap", CITY_BIKE_EXPLODE),
    ...of("xe-dap-the-thao", SPORT_BIKE_EXPLODE),
    ...of("xe-dap-dien", EBIKE_SCOOTER_EXPLODE),
    ...of("xe-may-dien", E_SCOOTER_EXPLODE),
    ...of("xe-may", MOPED_EXPLODE),
  ];
}
