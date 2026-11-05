// Tên các chủ đề huy hiệu lấy từ CODE (chặng tình huống, bài Sa hình, loại câu tự sinh) → hàm SQL badge_code_names() của
// migration 049. Chủ đề lấy từ database (thẻ kho đề, màn chơi) không cần ở đây. Sửa tên trong code → npm run badge:topics.
import { DRILLS } from "@/game/sahinh/course";
import { STAGES } from "@/situations/types";

/** Loại câu máy tự sinh của Chơi nhanh gom thành chủ đề (kind trong quick_answer_log – migration 047). */
export const KIND_TOPICS = {
  "ghep-bien": { name: "Ghép biển", kinds: ["route_sign", "sign_vehicle"] },
  "xe-nao-di-truoc": { name: "Xe nào đi trước", kinds: ["yield_scene"] },
  "sap-xep-xe": { name: "Sắp xếp xe ưu tiên", kinds: ["priority_order", "priority_choice", "priority_match"] },
} as const;

export function codeTopicNames() {
  return {
    stage: Object.fromEntries(Object.entries(STAGES).map(([id, s]) => [id, s.name])),
    drill: Object.fromEntries(DRILLS.map((d) => [d.id, d.name])),
    kind: Object.fromEntries(Object.entries(KIND_TOPICS).map(([id, k]) => [id, { name: k.name, kinds: k.kinds }])),
  };
}

export function codeTopicNamesSql(): string {
  return `create or replace function public.badge_code_names() returns jsonb language sql immutable set search_path = '' as $f$ select $n$${JSON.stringify(codeTopicNames())}$n$::jsonb $f$;`;
}
