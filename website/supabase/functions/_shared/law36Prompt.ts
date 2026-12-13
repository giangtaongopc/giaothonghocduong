// Danh mục Luật 36 (law36Rules.json, sinh bằng scripts/law36_rules.ts) → văn bản gửi AI, mỗi đoạn gắn mã [D14_K3].
// TypeScript thuần – dùng chung cho Edge Function situation-ai (Deno) và test (Vitest).
export interface RuleUnit {
  article: string;
  clause: string;
  title: string;
  lines: string[];
  amended?: string;
}

const DIEM = /^([a-zđ])\) /;

export function promptText(units: Record<string, RuleUnit>): string {
  const out: string[] = [];
  let art = "";
  for (const [id, u] of Object.entries(units)) {
    if (u.article !== art) out.push(`${(art = u.article)}. ${u.title}`);
    if (/điểm/.test(u.clause)) out.push(`  [${id}] ${u.lines.slice(1).join(" ")}`);
    else if (u.clause === "đoạn mở đầu") out.push(`[${id}] ${u.lines.join(" ")}`);
    else {
      // khoản: câu dẫn + đoạn nối tiếp trước điểm đầu tiên; các điểm in riêng phía dưới
      const lead: string[] = [];
      for (const l of u.lines) {
        if (DIEM.test(l)) break;
        lead.push(l);
      }
      out.push(`[${id}] ${u.clause.replace("khoản ", "")}. ${lead.join(" ")}`);
    }
  }
  return out.join("\n");
}

/** Mã hợp lệ (có trong danh mục). */
export const isRuleId = (units: Record<string, RuleUnit>, id: unknown): id is string => typeof id === "string" && Object.hasOwn(units, id);
