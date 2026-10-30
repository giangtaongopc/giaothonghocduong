// Danh mục mọi tình huống trên đường (theo chặng). Thêm chặng mới: thêm tệp trong data/ và nối vào đây.
import { CAU_DUONG_RAY } from "./data/cauDuongRay";
import { KHU_DAN_CU } from "./data/khuDanCu";
import { NGA_BA_KHUC_CUA } from "./data/ngaBaKhucCua";
import { NGA_TU } from "./data/ngaTu";
import { CONG_TRUONG, TIEU_HOC } from "./data/truongHoc";
import { VONG_XOAY } from "./data/vongXoay";
import { STAGES, type Situation, type StageId } from "./types";

/** Theo thứ tự tuyến đường đến trường (chặng 2 → 3 → … → 6). */
export const SITUATIONS: readonly Situation[] = [...KHU_DAN_CU, ...TIEU_HOC, ...VONG_XOAY, ...NGA_TU, ...NGA_BA_KHUC_CUA, ...CAU_DUONG_RAY, ...CONG_TRUONG];

export function situationById(id: string | undefined): Situation | undefined {
  return SITUATIONS.find((s) => s.id === id);
}

/** Các chặng đã có tình huống, theo thứ tự tuyến đường đến trường. */
export function stagesWithSituations(): { id: StageId; name: string; place: string; items: Situation[] }[] {
  return (Object.keys(STAGES) as StageId[])
    .map((id) => ({ id, ...STAGES[id], items: SITUATIONS.filter((s) => s.stage === id).sort((a, b) => a.no - b.no) }))
    .filter((g) => g.items.length > 0);
}

/** Tình huống kế tiếp (cùng chặng trước, hết chặng thì sang chặng sau). */
export function nextSituation(id: string): Situation | undefined {
  const i = SITUATIONS.findIndex((s) => s.id === id);
  return i >= 0 ? SITUATIONS[i + 1] : undefined;
}
