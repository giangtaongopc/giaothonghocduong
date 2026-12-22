// Dữ liệu cho câu "Sắp xếp xe" TỰ SINH của Chơi nhanh (hàm quick_dieu27 – migration 045, thay ở 084) – lấy từ bản trích NGUYÊN VĂN Luật 36 Điều 27
// (src/content/dieu27.ts, sinh từ tệp .docx + test so từng chữ). Không viết tay nội dung luật: mọi chuỗi ở đây là đoạn
// nguyên văn hoặc phần cắt bỏ đuôi "có đèn nhấp nháy …" của chính đoạn đó.
// scripts/gen_quick_priority.ts ghi JSON này vào migration 084; test supabase/tests/quickPriority.test.ts so khớp.
import { DIEU27_ARTICLE, DIEU27_CLAUSES, DIEU27_DOCUMENT, PRIORITY_LEVELS, PRIORITY_SIGNALS } from "@/content/dieu27";

const clause = (no: number) => {
  const c = DIEU27_CLAUSES.find((x) => x.no === no);
  if (!c) throw new Error(`Thiếu khoản ${no} Điều 27`);
  return c;
};

/** Nguyên văn một khoản kèm các điểm (xuống dòng) – trích đoạn hiện khi đóng câu. */
function excerpt(no: number): string {
  const c = clause(no);
  return [`${no}. ${c.text}`, ...c.points.map((p) => `${p.letter}) ${p.text}`)].join("\n");
}

export function priorityData() {
  const k3 = clause(3);
  const lights = PRIORITY_SIGNALS.map((s) => {
    const p = k3.points.find((x) => x.letter === s.point);
    const tail = ` có đèn nhấp nháy ${s.color}`;
    const body = p?.text.replace(/[;.]$/, "");
    if (!body?.endsWith(tail)) throw new Error(`Điểm ${s.point} khoản 3 không kết thúc bằng "${tail}"`);
    return { point: s.point, vehicles: body.slice(0, -tail.length), color: `Đèn nhấp nháy ${s.color}` };
  });
  return {
    document: DIEU27_DOCUMENT,
    article: DIEU27_ARTICLE,
    levels: PRIORITY_LEVELS.flatMap((l) => l.groups.map((g) => ({ level: l.level, point: l.point, text: g }))),
    lights,
    excerpt2: excerpt(2),
    excerpt3: excerpt(3),
  };
}

export function priorityDataSql(): string {
  const json = JSON.stringify(priorityData());
  if (json.includes("$p27$")) throw new Error("Nội dung chứa $p27$");
  return `create or replace function public.quick_dieu27()
returns jsonb language sql immutable set search_path = '' as $f$
  select $p27$${json}$p27$::jsonb
$f$;
`;
}
