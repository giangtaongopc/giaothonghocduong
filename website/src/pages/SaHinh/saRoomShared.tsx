// Phòng thi thử Sa hình: trạng thái từng thí sinh + bảng kết quả (dùng chung màn giám khảo và điện thoại thí sinh).
import { FAULTS, type FaultCode } from "@/game/sahinh/faults";
import type { SaRoomPlayer } from "@/lib/saRoomApi";
import type { Tx } from "@/i18n/tx";

export const mmss = (sec: number) => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.floor(Math.max(0, sec) % 60)).padStart(2, "0")}`;
export const failTitle = (r: string | undefined, tx: Tx) => (!r ? "" : tx(r === "DUOI_80_DIEM" ? "Dưới 80 điểm" : (FAULTS[r as FaultCode]?.title ?? r)));

export type PlayerPhase = "lobby" | "waiting" | "riding" | "passed" | "failed" | "unfinished";

/** Trạng thái theo giờ máy chủ: chờ lượt → đang thi → đạt / không đạt (chưa xong bài: "chưa về đích") */
export function playerPhase(p: SaRoomPlayer, now: number): PlayerPhase {
  if (!p.start_at) return "lobby";
  if (p.submitted) return p.passed ? "passed" : p.completed || p.fail_reason ? "failed" : "unfinished";
  return now < Date.parse(p.start_at) ? "waiting" : "riding";
}

export function phaseLabel(p: SaRoomPlayer, now: number, tx: Tx): { text: string; cls: string } {
  const ph = playerPhase(p, now);
  switch (ph) {
    case "lobby":
      return { text: tx("Đã vào phòng"), cls: "bg-white/10" };
    case "waiting":
      return { text: tx("Chờ · {t}", { t: mmss((Date.parse(p.start_at!) - now) / 1000) }), cls: "bg-white/10" };
    case "riding":
      return { text: tx("Đang thi"), cls: "bg-[#1D4ED8]" };
    case "passed":
      return { text: tx("ĐẠT · {n}", { n: p.score ?? "" }), cls: "bg-[#15803D]" };
    case "failed":
      return { text: tx("KHÔNG ĐẠT · {n}", { n: p.score ?? "" }), cls: "bg-[#B91C1C]" };
    default:
      return { text: tx("Chưa về đích · {n}", { n: p.score ?? "" }), cls: "bg-[#B45309]" };
  }
}
