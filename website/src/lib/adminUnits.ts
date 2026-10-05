// Nhóm dữ liệu cho ô chọn có tìm kiếm (Combobox): tỉnh theo vùng, trường theo tỉnh.
import { compareVi } from "./text";

export interface Province {
  id: number;
  name: string;
  /** Tên vùng, không có chữ "Vùng" – ví dụ "Đồng bằng sông Cửu Long". */
  region: string;
  region_order: number;
  /** Mã tỉnh 2 chữ (HN, NA…) dùng trong mã học sinh – có từ migration 008. */
  code?: string;
}

export interface Ward {
  id: number;
  province_id: number;
  name: string;
}

export interface OptionGroup<T extends string | number> {
  title: string;
  options: { id: T; label: string; hint?: string }[];
}

/** 34 tỉnh/thành chia theo 6 vùng, giữ thứ tự id (= thứ tự hiển thị đã chốt trong migration 005). */
export function groupProvinces(provinces: Province[]): OptionGroup<number>[] {
  const groups = new Map<string, OptionGroup<number>>();
  for (const p of [...provinces].sort((a, b) => a.region_order - b.region_order || a.id - b.id)) {
    let g = groups.get(p.region);
    if (!g) {
      g = { title: p.region, options: [] };
      groups.set(p.region, g);
    }
    g.options.push({ id: p.id, label: p.name });
  }
  return [...groups.values()];
}

/** Trường theo tỉnh (tỉnh theo thứ tự xuất hiện – server đã sắp theo tỉnh), trường chưa có tỉnh để cuối. */
export function groupSchoolsByProvince<S extends { id: string; name: string; province: string | null; ward?: string | null }>(
  schools: S[],
): OptionGroup<string>[] {
  const groups = new Map<string, OptionGroup<string>>();
  for (const s of schools) {
    const title = s.province ?? "Chưa có tỉnh/thành";
    let g = groups.get(title);
    if (!g) {
      g = { title, options: [] };
      groups.set(title, g);
    }
    g.options.push({ id: s.id, label: s.name, hint: s.ward ?? undefined });
  }
  const list = [...groups.values()];
  for (const g of list) g.options.sort((a, b) => compareVi(a.label, b.label));
  const unknown = list.findIndex((g) => g.title === "Chưa có tỉnh/thành");
  if (unknown >= 0) list.push(...list.splice(unknown, 1));
  return list;
}
