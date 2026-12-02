import type { StartOptionId } from "./lobbyModel";

export interface PrepareState {
  option: StartOptionId;
  helmet: boolean;
  helmetStrapped: boolean;
  tiresChecked: boolean;
  brakesChecked: boolean;
  bellOrLightsChecked: boolean;
}
export interface PrepareResult { ready: boolean; message: string }

/** Kiểm tra học tập V2 thuần TS trước chuyến đi; không thay thế kiểm định phương tiện. */
export function checkPreparation(state: PrepareState): PrepareResult {
  if (state.option === "ebike" && !state.helmet) return { ready: false, message: "Trước khi đi xe đạp điện, hãy đội mũ bảo hiểm." };
  if (state.option === "ebike" && !state.helmetStrapped) return { ready: false, message: "Hãy xác nhận đã cài quai mũ đúng quy cách trước khi xuất phát." };
  if (state.option !== "walk" && !state.tiresChecked) return { ready: false, message: "Hãy xác nhận đã kiểm tra lốp trước khi xuất phát." };
  if (state.option !== "walk" && !state.brakesChecked) return { ready: false, message: "Hãy xác nhận đã kiểm tra phanh trước khi xuất phát." };
  if (state.option === "bike" && !state.bellOrLightsChecked) return { ready: false, message: "Hãy xác nhận chuông xe đạp hoạt động trước khi xuất phát." };
  if (state.option === "ebike" && !state.bellOrLightsChecked) return { ready: false, message: "Hãy xác nhận đèn xe đạp điện hoạt động trước khi xuất phát." };
  return { ready: true, message: "Đã sẵn sàng. Hãy quan sát xung quanh trước khi đi." };
}
