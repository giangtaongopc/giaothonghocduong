/**
 * Bảng nghiệm thu /game-3d-lab (thuần TypeScript, test acceptance.test.ts).
 * Nguồn: đặc tả "GameStudio V2 – First Person Immersive Interaction" của chủ dự án (04/12/2026)
 * + 4 ảnh "Tiêu chuẩn hình ảnh Codex cần đạt" (ảnh tham chiếu chưa rõ quyền: chỉ mô tả bằng chữ, không đưa lên web).
 */
export type LabSlotId = "fps" | "hand-ik" | "finger" | "phone" | "ride-hailing";

export const LAB_SLOTS: readonly { id: LabSlotId; title: string; goal: string }[] = [
  { id: "fps", title: "Bản mẫu FPS", goal: "Camera góc nhìn thứ nhất trên xe, thấy hai tay + tay lái + đồng hồ/giá điện thoại; chuyển được sang TPS." },
  { id: "hand-ik", title: "Hand IK", goal: "Cổ tay bám đúng neo tay nắm / cần phanh / điện thoại; khuỷu cong tự nhiên, không gập ngược." },
  { id: "finger", title: "Finger Animation", goal: "Bàn tay đủ 5 ngón, mỗi ngón 3 đốt có xương; tư thế nắm, bóp phanh, bấm còi, chạm màn hình." },
  { id: "phone", title: "Điện thoại 3D", goal: "Vật thể 3D có màn hình tương tác thật (bản đồ, nút) – không phải ảnh dán tĩnh; gắn được vào tay và giá đỡ." },
  {
    id: "ride-hailing",
    title: "Nhận cuốc xe",
    goal: "Nhận / từ chối cuốc trên điện thoại, đồng bộ trạng thái nhiệm vụ + GPS; chỉ thao tác khi xe đã dừng an toàn.",
  },
];

export interface CheckItem {
  id: string;
  text: string;
  /** Ô bản mẫu liên quan (để lọc). */
  slot: LabSlotId;
}

export interface CheckGroup {
  id: string;
  title: string;
  items: readonly CheckItem[];
}

export const CHECK_GROUPS: readonly CheckGroup[] = [
  {
    id: "tieu-chuan-hinh",
    title: "Tiêu chuẩn hình ảnh (4 ảnh tham chiếu)",
    items: [
      {
        id: "h1",
        slot: "fps",
        text: "Nắm tay lái: góc nhìn người lái, hai tay đeo găng ôm tay nắm, thấy gương hai bên, đồng hồ/điện thoại giữa tay lái, đường phía trước rõ.",
      },
      { id: "h2", slot: "phone", text: "Cầm điện thoại: hai tay ôm thân máy đúng dáng, ngón cái chạm màn hình, ngón không xuyên máy." },
      { id: "h3", slot: "finger", text: "Skeleton bàn tay: cổ tay + 5 ngón × 3 đốt (khoảng 21 khớp như sơ đồ), da bám xương mượt khi gập ngón." },
      { id: "h4", slot: "phone", text: "Điện thoại định tuyến: màn hình hiện bản đồ + đường đi + điểm đến, gắn lên giá đỡ trên tay lái được." },
      { id: "h5", slot: "fps", text: "Giữ phong cách Smooth Stylized 3D Cartoon của GameStudio V2 (không lệch sang tả thực)." },
    ],
  },
  {
    id: "hanh-dong",
    title: "15 hành động",
    items: [
      { id: "a1", slot: "finger", text: "Hai tay nắm tay lái – ngón ôm sát tay cầm." },
      { id: "a2", slot: "hand-ik", text: "Vặn tay ga – cổ tay phải xoay đồng bộ." },
      { id: "a3", slot: "finger", text: "Bóp phanh – ngón tay kéo cần phanh, cần phanh chuyển động theo." },
      { id: "a4", slot: "hand-ik", text: "Xoay tay lái – hai tay đi theo tay nắm, không trượt khỏi tay cầm." },
      { id: "a5", slot: "phone", text: "Lấy điện thoại từ túi." },
      { id: "a6", slot: "phone", text: "Đưa điện thoại lên trước mắt." },
      { id: "a7", slot: "finger", text: "Chạm màn hình bằng ngón tay – đầu ngón tới đúng vị trí nút." },
      { id: "a8", slot: "ride-hailing", text: "Nhận hoặc từ chối cuốc xe." },
      { id: "a9", slot: "phone", text: "Gắn điện thoại lên giá đỡ." },
      { id: "a10", slot: "phone", text: "Cất điện thoại." },
      { id: "a11", slot: "hand-ik", text: "Đưa tay trở lại tay lái – liền mạch, không giật hay dịch chuyển tức thời." },
      { id: "a12", slot: "fps", text: "Quan sát gương chiếu hậu." },
      { id: "a13", slot: "finger", text: "Bật / tắt xi nhan – ngón cái gạt công tắc, đèn xi nhan xe nhấp nháy theo." },
      { id: "a14", slot: "finger", text: "Bấm còi – ngón cái di chuyển." },
      { id: "a15", slot: "fps", text: "Chống chân khi dừng xe." },
    ],
  },
  {
    id: "an-toan",
    title: "Quy tắc an toàn trong game",
    items: [
      { id: "s1", slot: "ride-hailing", text: "Không cho cầm điện thoại / nhận cuốc khi xe đang chạy; phải dừng ở vị trí an toàn trước khi thao tác." },
      { id: "s2", slot: "ride-hailing", text: "Nội dung điện thoại đồng bộ trạng thái nhiệm vụ, GPS, nhận cuốc, giao hàng (không phải màn hình giả cố định)." },
    ],
  },
  {
    id: "loi-cam",
    title: "Lỗi không được có",
    items: [
      { id: "x1", slot: "hand-ik", text: "Bàn tay không xuyên tay lái." },
      { id: "x2", slot: "phone", text: "Điện thoại không xuyên ngón tay." },
      { id: "x3", slot: "hand-ik", text: "Khuỷu tay không biến dạng / gập ngược bất thường." },
    ],
  },
  {
    id: "ky-thuat",
    title: "Kỹ thuật & bằng chứng",
    items: [
      { id: "k1", slot: "fps", text: "Hỗ trợ đồng thời camera FPS và TPS, chuyển qua lại mượt." },
      {
        id: "k2",
        slot: "fps",
        text: "Có video Playwright quay trọn chuỗi: lái → dừng → lấy điện thoại → nhận cuốc → cất máy → đi tiếp (không nghiệm thu bằng ảnh tĩnh).",
      },
      { id: "k3", slot: "fps", text: "Chạy được trên điện thoại (màn ngang 844×390) và máy tính; ghi số FPS đo được." },
      { id: "k4", slot: "finger", text: "Model / thư viện bên ngoài ghi rõ nguồn và giấy phép (MIT, CC0…); không dùng model chưa rõ quyền." },
      { id: "k5", slot: "fps", text: "Không sửa game chính /game-3d; mọi thứ nằm trong khu Codex của phòng thử." },
    ],
  },
];

export type Verdict = "chua" | "dat" | "chua-dat";

export const VERDICT_LABEL: Record<Verdict, string> = { chua: "Chưa chấm", dat: "Đạt", "chua-dat": "Chưa đạt" };

export interface Review {
  verdict: Verdict;
  note?: string;
}

export type ReviewMap = Record<string, Review>;

export function allItems(): CheckItem[] {
  return CHECK_GROUPS.flatMap((g) => g.items);
}

export function summarize(reviews: ReviewMap): { total: number; dat: number; chuaDat: number; chua: number } {
  const items = allItems();
  let dat = 0;
  let chuaDat = 0;
  for (const it of items) {
    const v = reviews[it.id]?.verdict ?? "chua";
    if (v === "dat") dat++;
    else if (v === "chua-dat") chuaDat++;
  }
  return { total: items.length, dat, chuaDat, chua: items.length - dat - chuaDat };
}

/** Xuất bảng chấm dạng văn bản để dán gửi Codex / Claude. */
export function exportReviews(owner: ReviewMap, claude: ReviewMap): string {
  const lines: string[] = ["# Nghiệm thu /game-3d-lab", ""];
  for (const g of CHECK_GROUPS) {
    lines.push(`## ${g.title}`);
    for (const it of g.items) {
      const o = owner[it.id];
      const c = claude[it.id];
      lines.push(`- [${it.id}] ${it.text}`);
      lines.push(`  - Chủ dự án: ${VERDICT_LABEL[o?.verdict ?? "chua"]}${o?.note ? ` – ${o.note}` : ""}`);
      lines.push(`  - Claude: ${VERDICT_LABEL[c?.verdict ?? "chua"]}${c?.note ? ` – ${c.note}` : ""}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

export function parseStoredReviews(raw: string | null): ReviewMap {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== "object") return {};
    const ids = new Set(allItems().map((i) => i.id));
    const out: ReviewMap = {};
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
      if (!ids.has(k) || !v || typeof v !== "object") continue;
      const r = v as { verdict?: unknown; note?: unknown };
      if (r.verdict !== "dat" && r.verdict !== "chua-dat" && r.verdict !== "chua") continue;
      out[k] = { verdict: r.verdict, note: typeof r.note === "string" ? r.note.slice(0, 500) : undefined };
    }
    return out;
  } catch {
    return {};
  }
}
