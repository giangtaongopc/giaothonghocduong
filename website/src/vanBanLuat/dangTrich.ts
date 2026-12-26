// Những đoạn web đang trích của từng văn bản + điều nào đang dùng ở trang nào (đọc từ nội dung thật, không chép tay).
import { LAW36, type LawKey } from "@/content/law36";
import { OTHER_LAWS, type OtherLawKey } from "@/content/otherLaws";
import { VEHICLE_STD } from "@/content/vehicleParts";
import lawUsage from "@/content/lawUsage.json";
import { QCVN41, QCVN41_ARTICLES } from "@/signs/qcvn41";
import { LUAT36, neoDieu } from "./neo";

export interface NoiDung {
  label: string;
  to: string;
}
const DUNG = lawUsage as { law36: Record<string, NoiDung[]>; other: Record<string, NoiDung[]> };

/** neo của điều ("dieu-27") → các trang đang áp dụng điều đó. */
export function trangDungDieu(slug: string): Map<string, NoiDung[]> {
  const out = new Map<string, NoiDung[]>();
  const them = (article: string, trang: NoiDung[] | undefined) => {
    const id = neoDieu(article);
    const co = out.get(id) ?? [];
    for (const t of trang ?? []) if (!co.some((x) => x.to === t.to)) co.push(t);
    if (co.length) out.set(id, co);
  };
  if (slug === LUAT36) for (const k of Object.keys(LAW36) as LawKey[]) them(LAW36[k].article, DUNG.law36[k]);
  for (const k of Object.keys(OTHER_LAWS) as OtherLawKey[]) if (LUAT_KHAC[slug]?.includes(OTHER_LAWS[k].doc)) them(OTHER_LAWS[k].article, DUNG.other[k]);
  return out;
}

export interface DoanTrich {
  nhan: string;
  lines: readonly string[];
  /** mã biển báo để vẽ hình */
  bien?: string;
}

const LUAT_KHAC: Record<string, readonly string[]> = {
  "luat-duong-bo-35-2024": ["LUAT35", "LUAT118"],
  "luat-duong-sat-95-2025": ["LUAT95"],
  "luat-duong-thuy-noi-dia": ["LUAT_THUY"],
};
const KY_THUAT: Record<string, string> = { "nghi-dinh-151-2024": "ND151", "nghi-dinh-168-2024": "ND168" };

/** Văn bản chưa có toàn văn: các đoạn web đang trích. */
export function doanDangTrich(slug: string): DoanTrich[] {
  if (slug === "qcvn-41-2024")
    return [
      ...Object.values(QCVN41).map((b) => ({ nhan: `Biển số ${b.code}: ${b.name}`, lines: ("meaning" in b && b.meaning) || [], bien: b.code })),
      ...Object.entries(QCVN41_ARTICLES).map(([muc, x]) => ({ nhan: `Mục ${muc}`, lines: x.lines })),
    ];
  if (LUAT_KHAC[slug])
    return Object.values(OTHER_LAWS)
      .filter((x) => LUAT_KHAC[slug].includes(x.doc))
      .map((x) => ({ nhan: `${x.article}, ${x.clause}`, lines: x.lines }));
  if (KY_THUAT[slug])
    return Object.values(VEHICLE_STD)
      .filter((x) => x.doc === KY_THUAT[slug])
      .map((x) => ({ nhan: x.ref, lines: x.lines }));
  return [];
}
