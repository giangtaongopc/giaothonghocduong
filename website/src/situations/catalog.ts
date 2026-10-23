// Danh mục mọi tình huống trên đường (theo chặng). Thêm chặng mới: thêm tệp trong data/ và nối vào đây.
import { VONG_XOAY } from "./data/vongXoay";
import { STAGES, type Situation, type StageId } from "./types";

export const SITUATIONS: readonly Situation[] = [...VONG_XOAY];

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
