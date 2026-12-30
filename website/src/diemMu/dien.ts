// Bộ điền chữ mặc định (tiếng Việt, test, script): chỉ thay {…}, không tra từ điển. Trang web truyền `tx` của thứ tiếng đang chọn.
import type { Tx } from "@/i18n/tx";

export const dien: Tx = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);
