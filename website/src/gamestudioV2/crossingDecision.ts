import type { SafetyEvent } from "./safety";
import type { SignalState } from "./signalSim";

export type CrossingChoice = "cross_now" | "wait_for_walk";

export interface CrossingResult {
  safe: boolean;
  message: string;
}

/** Quy tắc nhiệm vụ nhỏ: chỉ qua khi đèn cho phép và không có nguy cơ gần xe. */
export function assessCrossing(choice: CrossingChoice, signal: SignalState, safety: SafetyEvent): CrossingResult {
  if (choice === "wait_for_walk" && signal.pedestrian === "wait") return { safe: false, message: "Đúng là cần chờ. Hãy quan sát đèn và chỉ qua khi biểu tượng xanh bật." };
  if (signal.pedestrian === "wait") return { safe: false, message: "Chưa được qua đường: đèn dành cho người đi bộ đang đỏ." };
  if (safety !== null) return { safe: false, message: "Dù đèn xanh, vẫn phải nhường xe đang ở quá gần và quan sát lại." };
  return { safe: true, message: "Quyết định an toàn: đèn cho phép và lối qua đường đang thông thoáng." };
}
