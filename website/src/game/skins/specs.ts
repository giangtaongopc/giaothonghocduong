// GIAO DIỆN XE (ngoại hình mô hình 3D) – danh mục những gì quản trị được đổi: màu từng phần, biểu ngữ / chữ, bảng màu
// ngẫu nhiên của dòng xe chạy nền. Giá trị mặc định = đúng màu / chữ đang vẽ cứng trong các mô hình (web nhìn y hệt
// khi chưa đổi gì – test skins.test.ts kiểm).
// KHÔNG có kích thước ở đây: dài, rộng, cao, vị trí ghế lái, gương quyết định vùng điểm mù, va chạm tình huống, chấm Sa
// hình (có test) – quản trị không sửa được.

export type SkinId =
  | "container"
  | "xe-tai-man-choi"
  | "xe-tai"
  | "xe-tron-be-tong"
  | "xe-bon-xang-dau"
  | "xe-buyt"
  | "xe-giuong-nam"
  | "xe-em"
  | "xe-thi-a1"
  | "trung-tam-sa-hinh"
  | "dong-xe-may"
  | "dong-o-to"
  | "dong-xe-buyt"
  | "dong-xe-tai"
  | "dong-xe-lon-dau"
  | "dong-xe-lon-thung";

export type SkinGroup = "xe-lon" | "hoc-sinh" | "sa-hinh" | "dong-xe";

export const SKIN_GROUPS: Record<SkinGroup, string> = {
  "xe-lon": "Xe lớn (trang Điểm mù, màn chơi, tình huống)",
  "hoc-sinh": "Xe của em (học sinh)",
  "sa-hinh": "Sa hình A1",
  "dong-xe": "Dòng xe chạy trên đường (chế độ lái, Đến trường, Sa hình)",
};

export interface ColorSlot {
  key: string;
  label: string;
  default: string;
}
export interface Banner {
  text: string;
  bg: string;
  fg: string;
}
export interface TextSlot {
  key: string;
  label: string;
  default: Banner;
  /** Số ký tự tối đa (chữ dài tự thu nhỏ cho vừa biển). */
  max: number;
}
/** Ô dán ảnh (logo trường, nhà tài trợ…) – ảnh đã duyệt co vừa khung w × h mét, không méo; dán cả hai bên xe. */
export interface DecalSlot {
  key: string;
  label: string;
  /** Kích thước tối đa của ảnh trên xe (m) – để người tải ảnh chọn tỉ lệ hợp. */
  w: number;
  h: number;
}
export interface SkinSpec {
  id: SkinId;
  name: string;
  group: SkinGroup;
  /** Xe / cảnh này xuất hiện ở đâu trên web. */
  where: string;
  colors: ColorSlot[];
  texts: TextSlot[];
  /** Dòng xe nền: mỗi xe lấy ngẫu nhiên một màu trong danh sách. */
  palette?: { label: string; default: string[] };
  decals?: DecalSlot[];
  /** Kiểu xe cùng khung xuất hiện trên đường (dòng xe nền): tích kiểu nào thì có kiểu đó, mỗi xe lấy ngẫu nhiên một kiểu. */
  styles?: { label: string; options: { key: string; label: string }[]; default: string[] };
}

/** Giá trị ngoại hình đang dùng của một xe (mặc định đè bởi chỉnh sửa của quản trị). */
export interface SkinValue {
  colors: Record<string, string>;
  texts: Record<string, Banner>;
  palette: string[];
  /** Ô dán → mã ảnh đã duyệt (null = không dán). */
  decals: Record<string, string | null>;
  /** Kiểu xe đang chọn (chỉ dòng xe nền có mục kiểu xe; rỗng = không áp dụng). */
  styles: string[];
}

const c = (key: string, label: string, def: string): ColorSlot => ({ key, label, default: def });

export const SKIN_SPECS: readonly SkinSpec[] = [
  {
    id: "container",
    name: "Xe container",
    group: "xe-lon",
    where: "Trang Điểm mù, các màn chơi khi chọn container, chế độ lái",
    colors: [
      c("cab", "Đầu kéo (cabin)", "#FFC20E"),
      c("cabTop", "Mui cabin", "#E0A800"),
      c("box", "Thùng container", "#2D6CDF"),
      c("boxRib", "Gân thùng (đậm hơn)", "#2459BC"),
    ],
    texts: [{ key: "banner", label: "Biểu ngữ trên thùng", default: { text: "CHÚ Ý ĐIỂM MÙ", bg: "#FFC20E", fg: "#1F2A44" }, max: 40 }],
    decals: [{ key: "side", label: "Ảnh dán hai bên thùng container", w: 6, h: 1.8 }],
  },
  {
    id: "xe-tai-man-choi",
    name: "Xe tải 8,6 m (màn chơi)",
    group: "xe-lon",
    where: "Màn Đặt đúng vị trí, Ghế tài xế, Đến trường an toàn, chế độ lái (khi chọn xe tải)",
    colors: [
      c("cab", "Cabin", "#FFC20E"),
      c("cabTop", "Mui cabin", "#E0A800"),
      c("box", "Thùng hàng", "#2D6CDF"),
      c("boxRib", "Gân thùng (đậm hơn)", "#2459BC"),
    ],
    texts: [{ key: "banner", label: "Biểu ngữ trên thùng", default: { text: "CHÚ Ý ĐIỂM MÙ", bg: "#FFC20E", fg: "#1F2A44" }, max: 40 }],
    decals: [{ key: "side", label: "Ảnh dán hai bên thùng hàng", w: 3.6, h: 1.4 }],
  },
  {
    id: "xe-tai",
    name: "Xe tải thùng 8,6 m",
    group: "xe-lon",
    where: "Trang Điểm mù (Xe tải), tình huống trên đường",
    colors: [
      c("cab", "Cabin", "#F4F5F2"),
      c("box", "Thùng hàng", "#C9CED8"),
      c("boxRib", "Gân thùng (đậm hơn)", "#AEB5C2"),
      c("guard", "Thanh chắn hông", "#FFC20E"),
    ],
    texts: [],
    decals: [{ key: "side", label: "Ảnh dán hai bên thùng hàng", w: 3.2, h: 1.3 }],
  },
  {
    id: "xe-tron-be-tong",
    name: "Xe trộn bê tông",
    group: "xe-lon",
    where: "Trang Điểm mù (Trộn bê tông)",
    colors: [c("cab", "Cabin", "#F4F5F2"), c("drum", "Thùng trộn", "#F4F5F2"), c("drumStripe", "Sọc thùng trộn", "#D62828")],
    texts: [],
  },
  {
    id: "xe-bon-xang-dau",
    name: "Xe bồn xăng dầu",
    group: "xe-lon",
    where: "Trang Điểm mù (Bồn xăng dầu). Biểu trưng hàng nguy hiểm giữ cố định (bắt buộc theo luật).",
    colors: [
      c("cab", "Cabin", "#F4F5F2"),
      c("tankTop", "Nửa trên bồn", "#F4F5F2"),
      c("tankBottom", "Nửa dưới bồn", "#1E5AA8"),
      c("stripe", "Sọc hông bồn", "#F28C28"),
      c("guard", "Thanh chắn hông", "#FFC20E"),
    ],
    texts: [{ key: "noFire", label: "Chữ hai bên bồn", default: { text: "CẤM LỬA", bg: "#FFFFFF", fg: "#D62828" }, max: 24 }],
  },
  {
    id: "xe-buyt",
    name: "Xe đưa đón học sinh",
    group: "xe-lon",
    where: "Trang Điểm mù (Xe buýt), tình huống vòng xoay",
    colors: [c("body", "Thân xe", "#FFC20E")],
    texts: [{ key: "school", label: "Chữ trên đầu xe và hai bên", default: { text: "XE ĐƯA ĐÓN HỌC SINH", bg: "#FFFFFF", fg: "#1F2A44" }, max: 32 }],
    decals: [{ key: "side", label: "Ảnh dán hai bên thân xe (dưới cửa sổ)", w: 3.2, h: 0.5 }],
  },
  {
    id: "xe-giuong-nam",
    name: "Xe khách giường nằm",
    group: "xe-lon",
    where: "Trang Điểm mù (Giường nằm)",
    colors: [c("body", "Thân xe", "#1E6FD9"), c("stripe", "Dải dưới thân", "#3D8BF0"), c("trim", "Viền, nóc", "#E9EEF5")],
    texts: [],
    decals: [{ key: "side", label: "Ảnh dán hai bên thân xe (dải dưới)", w: 4.5, h: 0.62 }],
  },
  {
    id: "xe-em",
    name: "Xe đạp điện của em",
    group: "hoc-sinh",
    where: "Tình huống trên đường (xe có nhãn “Em”), màn Đến trường an toàn",
    colors: [c("body", "Thân xe", "#21A0C9"), c("helmet", "Mũ bảo hiểm", "#FFC20E")],
    texts: [],
  },
  {
    id: "xe-thi-a1",
    name: "Xe thi sa hình",
    group: "sa-hinh",
    where: "Sa hình A1 – xe thí sinh đang lái và các xe thi đậu trong nhà xe",
    colors: [c("paint", "Thân xe", "#F4F5F2"), c("helmet", "Mũ bảo hiểm thí sinh", "#F8F8F8")],
    texts: [],
  },
  {
    id: "trung-tam-sa-hinh",
    name: "Trung tâm sát hạch mô phỏng",
    group: "sa-hinh",
    where: "Sa hình A1 – cổng chào, nhà điều hành, bảng LED của trung tâm",
    colors: [],
    texts: [
      {
        key: "arch",
        label: "Tên trên cổng chào (chữ phát sáng) và bảng LED",
        default: { text: "TRUNG TÂM SÁT HẠCH MÔ PHỎNG – GIAO THÔNG HỌC ĐƯỜNG", bg: "#141B26", fg: "#FF5A36" },
        max: 60,
      },
      {
        key: "building",
        label: "Biển trên nhà điều hành",
        default: { text: "TRUNG TÂM SÁT HẠCH MÔ PHỎNG – GIAO THÔNG HỌC ĐƯỜNG", bg: "#1E4FB8", fg: "#FFFFFF" },
        max: 60,
      },
    ],
  },
  {
    id: "dong-xe-may",
    name: "Xe máy chạy nền",
    group: "dong-xe",
    where: "Chế độ lái, Đến trường an toàn, nhà xe Sa hình",
    colors: [],
    texts: [],
    palette: {
      label: "Màu xe (mỗi xe lấy ngẫu nhiên một màu)",
      default: ["#E63946", "#1D3557", "#F1FAEE", "#457B9D", "#2A9D8F", "#E9C46A", "#F4A261", "#6D597A", "#B8BCC6", "#30343F"],
    },
    styles: {
      label: "Kiểu xe máy trên đường",
      options: [
        { key: "tay-ga", label: "Xe tay ga" },
        { key: "xe-so", label: "Xe số" },
        { key: "xe-dap-dien", label: "Xe đạp điện" },
      ],
      default: ["tay-ga"],
    },
  },
  {
    id: "dong-o-to",
    name: "Ô tô con chạy nền",
    group: "dong-xe",
    where: "Chế độ lái, Đến trường an toàn, bãi xe Sa hình",
    colors: [],
    texts: [],
    palette: { label: "Màu xe", default: ["#F5F5F5", "#C0C4CC", "#2B2D42", "#B22222", "#1E5AA8", "#7A7F8A", "#D9B44A", "#3C6E47"] },
    styles: {
      label: "Kiểu ô tô trên đường",
      options: [
        { key: "sedan", label: "Ô tô con (sedan)" },
        { key: "taxi", label: "Taxi (đèn mui)" },
        { key: "suv", label: "SUV / 7 chỗ" },
        { key: "ban-tai", label: "Bán tải" },
      ],
      default: ["sedan"],
    },
  },
  {
    id: "dong-xe-buyt",
    name: "Xe buýt chạy nền",
    group: "dong-xe",
    where: "Chế độ lái, Đến trường an toàn",
    colors: [],
    texts: [],
    palette: { label: "Màu xe", default: ["#2E8B57", "#D62828", "#1E6FD9", "#F4A300"] },
  },
  {
    id: "dong-xe-tai",
    name: "Xe tải nhỏ chạy nền",
    group: "dong-xe",
    where: "Chế độ lái, Đến trường an toàn",
    colors: [],
    texts: [],
    palette: { label: "Màu cabin", default: ["#1E6FD9", "#F5F5F5", "#D62828", "#2E8B57", "#FFC20E"] },
  },
  {
    id: "dong-xe-lon-dau",
    name: "Xe lớn chạy nền – đầu xe",
    group: "dong-xe",
    where: "Chế độ lái, Đến trường an toàn (container / xe tải lớn khác xe người chơi)",
    colors: [],
    texts: [],
    palette: { label: "Màu đầu kéo / cabin", default: ["#FFC20E", "#D62828", "#1E6FD9", "#F5F5F5", "#2E8B57"] },
  },
  {
    id: "dong-xe-lon-thung",
    name: "Xe lớn chạy nền – thùng",
    group: "dong-xe",
    where: "Chế độ lái, Đến trường an toàn",
    colors: [],
    texts: [],
    palette: { label: "Màu thùng / rơ-moóc", default: ["#2D6CDF", "#B23A2E", "#2E7D32", "#E07A1F", "#6B7280", "#0F766E"] },
  },
];

export const skinSpec = (id: SkinId): SkinSpec => SKIN_SPECS.find((s) => s.id === id)!;

export function defaultSkin(id: SkinId): SkinValue {
  const s = skinSpec(id);
  return {
    colors: Object.fromEntries(s.colors.map((x) => [x.key, x.default])),
    texts: Object.fromEntries(s.texts.map((x) => [x.key, { ...x.default }])),
    palette: [...(s.palette?.default ?? [])],
    decals: Object.fromEntries((s.decals ?? []).map((d) => [d.key, null])),
    styles: [...(s.styles?.default ?? [])],
  };
}

/**
 * Dạng gửi lên máy chủ: chỉ phần xe đó có (màu / chữ / bảng màu / ô dán đã chọn) – bỏ bảng màu rỗng, ô dán trống
 * (máy chủ bắt bảng màu 1–16 màu, ô dán là ảnh đã duyệt).
 */
export function compactSkin(id: SkinId, v: SkinValue): Partial<SkinValue> {
  const s = skinSpec(id);
  const out: Partial<SkinValue> = {};
  if (s.colors.length) out.colors = Object.fromEntries(s.colors.map((c) => [c.key, v.colors[c.key]]));
  if (s.texts.length) out.texts = Object.fromEntries(s.texts.map((t) => [t.key, v.texts[t.key]]));
  if (s.palette && v.palette.length) out.palette = v.palette;
  if (s.styles && v.styles.length) out.styles = v.styles;
  const decals = Object.entries(v.decals ?? {}).filter(([k, x]) => x && s.decals?.some((d) => d.key === k));
  if (decals.length) out.decals = Object.fromEntries(decals);
  return out;
}

const HEX = /^#[0-9A-Fa-f]{6}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Ghép chỉnh sửa (có thể thiếu / sai) lên mặc định – chỉ nhận màu dạng #RRGGBB, chữ đúng độ dài. */
export function mergeSkin(id: SkinId, over?: Partial<SkinValue> | null): SkinValue {
  const s = skinSpec(id);
  const base = defaultSkin(id);
  if (!over) return base;
  for (const slot of s.colors) {
    const v = over.colors?.[slot.key];
    if (typeof v === "string" && HEX.test(v)) base.colors[slot.key] = v;
  }
  for (const slot of s.texts) {
    const v = over.texts?.[slot.key];
    if (!v) continue;
    const text = typeof v.text === "string" ? v.text.trim().slice(0, slot.max) : "";
    if (text) base.texts[slot.key].text = text;
    if (HEX.test(v.bg ?? "")) base.texts[slot.key].bg = v.bg;
    if (HEX.test(v.fg ?? "")) base.texts[slot.key].fg = v.fg;
  }
  if (s.styles && Array.isArray(over.styles)) {
    const ok = s.styles.options.map((o) => o.key).filter((k) => over.styles!.includes(k));
    if (ok.length > 0) base.styles = ok;
  }
  for (const d of s.decals ?? []) {
    const v = over.decals?.[d.key];
    if (typeof v === "string" && UUID.test(v)) base.decals[d.key] = v;
  }
  if (s.palette && Array.isArray(over.palette)) {
    const p = over.palette.filter((x) => typeof x === "string" && HEX.test(x)).slice(0, 16);
    if (p.length > 0) base.palette = p;
  }
  return base;
}
