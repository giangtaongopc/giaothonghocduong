// NỘI DUNG tình huống lấy từ database (migration 032 – quản trị thêm / sửa / ẩn / xoá trên trang admin) ghép với KỊCH
// BẢN 3D trong code (catalog.ts – đường đi, tốc độ, thời điểm va chạm đã được test kiểm hình học).
//   * Mỗi mục có base_id = kịch bản 3D dùng; 3 cách xử lý trùng 3 lựa chọn của kịch bản gốc (hậu quả theo kịch bản).
//   * Căn cứ luật: chỉ giữ mã có trong law36.ts (nguyên văn đã đối chiếu) – mã lạ bị bỏ qua khi hiển thị.
//   * Chưa chạy migration 032 / mất mạng: dùng nội dung trong code (29 tình huống có sẵn).
import { useEffect, useSyncExternalStore } from "react";
import { LAW36, type LawKey } from "@/content/law36";
import { supabase } from "@/lib/supabase";
import { SITUATIONS } from "./catalog";
import { STAGES, type Situation, type StageId } from "./types";

/** Một tình huống như trong database (phần chữ + mã kịch bản 3D). */
export interface SitItem {
  id: string;
  base_id: string;
  stage: StageId;
  no: number;
  title: string;
  brief: string;
  question: string;
  lesson: string;
  skill: string | null;
  laws: { key: string; gist: string }[];
  choices: { id: string; text: string; explain: string }[];
}

const STAGE_ORDER = Object.keys(STAGES) as StageId[];
export const byRoute = (a: Situation, b: Situation) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage) || a.no - b.no || a.id.localeCompare(b.id);

/** Kịch bản 3D có sẵn trong code theo mã. */
export const baseScenario = (id: string) => SITUATIONS.find((s) => s.id === id);

/** Phần chữ của một kịch bản có sẵn (để khôi phục chữ gốc / làm mẫu khi thêm mới). */
export function itemFromSituation(s: Situation): SitItem {
  return {
    id: s.id,
    base_id: s.id,
    stage: s.stage,
    no: s.no,
    title: s.title,
    brief: s.brief,
    question: s.question,
    lesson: s.lesson,
    skill: s.basis.skill ?? null,
    laws: (s.basis.laws ?? []).map((l) => ({ key: l.key, gist: l.gist })),
    choices: s.choices.map((c) => ({ id: c.id, text: c.text, explain: c.explain })),
  };
}

/** Ghép chữ trong database với kịch bản 3D; null nếu kịch bản / lựa chọn không khớp code. */
export function applyItem(item: SitItem): Situation | null {
  const base = baseScenario(item.base_id);
  if (!base || !STAGES[item.stage] || item.choices.length !== 3) return null;
  const choices = item.choices.map((ic) => {
    const bc = base.choices.find((c) => c.id === ic.id);
    return bc ? { ...bc, text: ic.text, explain: ic.explain } : null;
  });
  if (choices.some((c) => c === null)) return null;
  const laws = item.laws.filter((l): l is { key: LawKey; gist: string } => l.key in LAW36);
  return {
    ...base,
    id: item.id,
    stage: item.stage,
    no: item.no,
    title: item.title,
    brief: item.brief,
    question: item.question,
    lesson: item.lesson,
    choices: choices as unknown as Situation["choices"],
    basis: { laws, skill: item.skill ?? undefined },
  };
}

// ---- Kho tình huống dùng chung cho các trang (tải một lần, trang nào cũng đọc được) ----

interface Snapshot {
  list: readonly Situation[];
  /** Đã có câu trả lời từ máy chủ (dù thành công hay phải dùng bản trong code). */
  loaded: boolean;
}
let snap: Snapshot = { list: [...SITUATIONS].sort(byRoute), loaded: false };
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

/** Tải (hoặc tải lại sau khi quản trị sửa) danh sách tình huống đang hiện. */
export function loadSituations(force = false): Promise<void> {
  if (pending && !force) return pending;
  pending = (async () => {
    let list: Situation[] | null = null;
    if (supabase) {
      const { data, error } = await supabase.rpc("sit_catalog");
      if (!error && Array.isArray(data)) list = (data as SitItem[]).map(applyItem).filter((s): s is Situation => s !== null);
    }
    snap = { list: list ? list.sort(byRoute) : snap.list, loaded: true };
    emit();
  })();
  return pending;
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Danh sách tình huống đang hiện (theo tuyến đường); lần đầu dùng bản trong code trong lúc chờ máy chủ. */
export function useSituations(): Snapshot {
  useEffect(() => {
    void loadSituations();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => snap,
    () => snap,
  );
}

/** Các chặng có tình huống, theo thứ tự tuyến đường. */
export function stagesOf(list: readonly Situation[]): { id: StageId; name: string; place: string; items: Situation[] }[] {
  return STAGE_ORDER.map((id) => ({ id, ...STAGES[id], items: list.filter((s) => s.stage === id) })).filter((g) => g.items.length > 0);
}

/** Tình huống kế tiếp trong danh sách (hết chặng thì sang chặng sau). */
export function nextIn(list: readonly Situation[], id: string): Situation | undefined {
  const i = list.findIndex((s) => s.id === id);
  return i >= 0 ? list[i + 1] : undefined;
}
