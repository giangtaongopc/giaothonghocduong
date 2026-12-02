import type { StartOptionId } from "./lobbyModel";

export interface PrepareState { option: StartOptionId; helmet: boolean }
export interface PrepareResult { ready: boolean; message: string }

/** Luật nhiệm vụ V2 thuần TS: xe đạp điện phải đội mũ trước khi xuất phát. */
export function checkPreparation(state: PrepareState): PrepareResult {
  if (state.option === "ebike" && !state.helmet) return { ready: false, message: "Xe đạp điện cần mũ bảo hiểm được cài đúng trước khi xuất phát." };
  return { ready: true, message: "Đã sẵn sàng. Hãy quan sát xung quanh trước khi đi." };
}
