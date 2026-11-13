// Biển báo đường bộ (QCVN 41:2024) hoặc báo hiệu đường thủy nội địa (QCVN 39:2020) – dùng chung ở chế độ "Con đường đến
// trường" (cột biển trong tranh, phương án ghép biển, căn cứ). Mã hai bộ không trùng nhau (P./W./R./I. – C1./C4.).
import { SHAPE_OF } from "./draw";
import { GROUP_NAMES, QCVN41, SIGN_SOURCE, signLabel, type Qcvn41Sign, type SignCode } from "./qcvn41";
import { QCVN39, WATER_GROUP_NAMES, WATER_SIGN_SOURCE, isWaterSign, waterSignLabel, type WaterSignCode } from "./qcvn39";

export type AnySign = SignCode | WaterSignCode;

export const isRoadSign = (v: unknown): v is SignCode => typeof v === "string" && Object.hasOwn(QCVN41, v);
export const isAnySign = (v: unknown): v is AnySign => isRoadSign(v) || isWaterSign(v);

export interface SignInfo {
  name: string;
  meaning?: readonly string[];
  /** Quy chuẩn nguồn. */
  source: string;
  /** Tên nhóm biển (để kiểm biển nhiễu mức khó: khác nhóm / cùng nhóm). */
  group: string;
  /** Hình dạng (biển đường thủy đều hình vuông). */
  shape: string;
  /** Câu đọc cho trình đọc màn hình. */
  label: string;
}

export function signInfo(code: AnySign): SignInfo {
  if (isWaterSign(code)) {
    const s = QCVN39[code];
    return {
      name: s.name,
      meaning: s.meaning,
      source: WATER_SIGN_SOURCE,
      group: WATER_GROUP_NAMES[s.group],
      shape: "water-square",
      label: waterSignLabel(code),
    };
  }
  const s: Qcvn41Sign = QCVN41[code];
  return { name: s.name, meaning: s.meaning, source: SIGN_SOURCE, group: GROUP_NAMES[s.group], shape: SHAPE_OF[code], label: signLabel(code) };
}
