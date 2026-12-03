import { LAW36 } from "@/content/law36";
import type { StartOptionId } from "./lobbyModel";

/** Trích dẫn ngắn (điều/khoản + câu chữ đã đối chiếu trong content/law36.ts) – Luật Trật tự, an toàn giao thông đường bộ 2024. */
const cite = (k: keyof typeof LAW36) => `Luật TTATGTĐB 2024, ${LAW36[k].article} ${LAW36[k].clause}`;

export interface PrepareState {
  option: StartOptionId;
  helmet: boolean;
  helmetStrapped: boolean;
  tiresChecked: boolean;
  brakesChecked: boolean;
  bellOrLightsChecked: boolean;
  /** xe gắn máy: xác nhận đủ 16 tuổi */
  ageConfirmed?: boolean;
  /** xe gắn máy: đã chỉnh / kiểm tra gương chiếu hậu */
  mirrorsChecked?: boolean;
}
export interface PrepareResult {
  ready: boolean;
  message: string;
}

/** Kiểm tra học tập V2 thuần TS trước chuyến đi; không thay thế kiểm định phương tiện. */
export function checkPreparation(state: PrepareState): PrepareResult {
  if (state.option === "moto") {
    if (!state.ageConfirmed) return { ready: false, message: `Người đủ 16 tuổi trở lên mới được điều khiển xe gắn máy (${cite("D59_K1_A")}).` };
    if (!state.helmet || !state.helmetStrapped)
      return { ready: false, message: `Đi xe gắn máy phải đội mũ bảo hiểm và cài quai đúng quy cách (${cite("D33_K2")}).` };
  }
  if (state.option === "ebike" && !state.helmet) return { ready: false, message: "Trước khi đi xe đạp điện, hãy đội mũ bảo hiểm." };
  if (state.option === "ebike" && !state.helmetStrapped) return { ready: false, message: "Hãy xác nhận đã cài quai mũ đúng quy cách trước khi xuất phát." };
  if (state.option !== "walk" && !state.tiresChecked) return { ready: false, message: "Hãy xác nhận đã kiểm tra lốp trước khi xuất phát." };
  if (state.option !== "walk" && !state.brakesChecked) return { ready: false, message: "Hãy xác nhận đã kiểm tra phanh trước khi xuất phát." };
  if (state.option === "bike" && !state.bellOrLightsChecked) return { ready: false, message: "Hãy xác nhận chuông xe đạp hoạt động trước khi xuất phát." };
  if (state.option === "ebike" && !state.bellOrLightsChecked) return { ready: false, message: "Hãy xác nhận đèn xe đạp điện hoạt động trước khi xuất phát." };
  if (state.option === "moto" && !state.bellOrLightsChecked)
    return { ready: false, message: "Hãy xác nhận đèn pha, đèn phanh và xi nhan xe gắn máy hoạt động." };
  if (state.option === "moto" && !state.mirrorsChecked)
    return { ready: false, message: "Hãy chỉnh gương chiếu hậu hai bên để quan sát phía sau trước khi xuất phát." };
  return { ready: true, message: "Đã sẵn sàng. Hãy quan sát xung quanh trước khi đi." };
}
