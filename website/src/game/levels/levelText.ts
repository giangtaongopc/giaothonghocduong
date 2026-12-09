// Dịch chữ của các màn /choi ở TẦNG HIỂN THỊ (MT-015 GĐ2): cấu hình màn (tên, bài học, cách chơi, câu hỏi, lỗi) tra nguyên
// câu trong từ điển "choi"; câu tình huống có chèn tên XE LỚN ĐANG CHỌN (Màn 2 – 6 loại xe) → thay tên xe bằng {xe} / {Xe}
// rồi tra mẫu (giống yield/yieldText.ts), tên xe dịch riêng.
import { useMemo } from "react";
import { localize, useTx, type Tx } from "@/i18n/tx";
import { ACTIVE } from "../logic/heavy";
import type { LevelConfig } from "./types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Xe tải rẽ phải" (xe đang chọn: xe tải) → "{Xe} rẽ phải". */
export function heavyTemplate(s: string, name: string = ACTIVE.name): string {
  return s.split(cap(name)).join("{Xe}").split(name).join("{xe}");
}

export function makeLevelText(tx: Tx) {
  const heavy = (s: string): string => {
    const xe = tx(ACTIVE.name);
    return tx(heavyTemplate(s), { xe, Xe: cap(xe) });
  };
  return {
    tx,
    level: (c: LevelConfig): LevelConfig => localize(c, tx),
    /** Câu có thể chứa tên xe lớn đang chọn. */
    heavy,
    /** Dịch mọi chuỗi trong dữ liệu tình huống (có thể chứa tên xe đang chọn). */
    heavyObj: <T>(v: T): T => localize(v, (s) => heavy(s)),
  };
}

export function useLevelText() {
  const tx = useTx("choi");
  return useMemo(() => makeLevelText(tx), [tx]);
}
