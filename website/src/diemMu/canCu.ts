// THOÁT ĐIỂM MÙ – CĂN CỨ PHÁP LUẬT: trích NGUYÊN VĂN Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 theo mã "điều.khoản.điểm"
// (ví dụ "12.3.b" = Điều 12 khoản 3 điểm b). Chỉ chép đúng chữ trong tệp luật (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt, chữ thật
// từ tệp .docx); KHÔNG tự diễn đạt lại. Việc chọn điều khoản nào áp dụng cho tình huống nào (can-cu.json) là ĐỀ XUẤT, chờ thẩm định.
// TypeScript thuần – chạy được bằng node --experimental-strip-types (scripts/gen_diem_mu_can_cu.ts) và trong Vitest.

export interface CanCuTrich {
  /** "12.3.b" */
  ma: string;
  /** "Điều 12" */
  dieu: string;
  /** "Chấp hành quy định về tốc độ và khoảng cách giữa các xe" */
  ten_dieu: string;
  /** "khoản 3, điểm b" – rỗng nếu trích cả điều */
  vi_tri: string;
  /** Các đoạn nguyên văn: đoạn dẫn của khoản (đã bỏ số thứ tự) rồi đến điểm; khoản không có điểm thì cả khoản. */
  lines: string[];
  /** Văn bản khác Luật 36 (vd. QCVN 41:2024/BGTVT) – không có thì là Luật 36/2024/QH15. */
  van_ban?: string;
}

/**
 * Trích văn bản ngoài Luật 36 (mã bắt đầu bằng "QCVN41:"). QCVN 41:2024/BGTVT trong Doc/Văn Bản luật là bản quét (PDF ảnh):
 * chữ dưới đây chép từ bản OCR (_text/QCVN41_2024_BGTVT_921296.txt) chỉ sửa lỗi nhận dạng dấu / ký tự, trang 158–159 đã đối chiếu
 * ảnh (GHI-CHU/QCVN41_2024_bao-hieu.md). Không tự diễn đạt lại.
 */
export const TRICH_KHAC: Record<string, CanCuTrich> = {
  "QCVN41:G.1.2": {
    ma: "QCVN41:G.1.2",
    dieu: "Phụ lục G, mục G1.1, điểm b",
    ten_dieu: "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.2 (trang 158–159)",
    vi_tri: "",
    lines: [
      "Vạch 1.2: Vạch phân chia hai chiều xe chạy (vạch tim đường) dạng vạch đơn, nét liền",
      "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều; xe không được lấn làn; không được đè lên vạch.",
      "Vạch 1.2 là vạch đơn; liền nét, màu vàng; bề rộng vạch 15 cm. Vạch này thường sử dụng ở đoạn đường không đảm bảo tầm nhìn vượt xe; nguy cơ tai nạn giao thông đối đầu lớn trên các đường có 2 hoặc 3 làn xe cơ giới và không có dải phân cách giữa.",
    ],
    van_ban: "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ QCVN 41:2024/BGTVT",
  },
  "QCVN41:C.12": {
    ma: "QCVN41:C.12",
    dieu: "Phụ lục C, mục C.12",
    ten_dieu: "Biển số W.212 “Cầu hẹp”",
    vi_tri: "",
    lines: [
      "… cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 \"Cầu hẹp\". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.",
    ],
    van_ban: "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ QCVN 41:2024/BGTVT",
  },
};

export interface CanCuTinhHuong {
  refs: string[];
  /** Ghi chú về phạm vi áp dụng (ví dụ đường nội bộ, ngoài phạm vi Luật 36). Không phải trích luật. */
  ghi_chu?: string;
}

export interface CanCuFile {
  van_ban: string;
  /** Mã → đoạn trích nguyên văn */
  trich: Record<string, CanCuTrich>;
  /** Mã tình huống → điều khoản đề xuất */
  theo_tinh_huong: Record<string, CanCuTinhHuong>;
}

export const norm = (s: string) => s.replace(/\s+/g, " ").trim();

interface Khoan {
  so: string;
  lead: string;
  diem: { ky: string; text: string }[];
}
interface Dieu {
  so: number;
  ten: string;
  /** Đoạn mở đầu trước khoản 1 (nếu có) */
  mo_dau: string[];
  khoan: Khoan[];
}

/** Tách văn bản luật (chữ thường, mỗi đoạn một dòng) thành điều / khoản / điểm. Dòng không có số thứ tự là phần nối của dòng trước. */
export function parseLuat(text: string): Map<number, Dieu> {
  const out = new Map<number, Dieu>();
  let dieu: Dieu | null = null;
  let khoan: Khoan | null = null;
  let last: { set: (s: string) => void; get: () => string } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = norm(raw);
    if (!line) continue;
    let m = line.match(/^Điều (\d+)\.\s*(.*)$/);
    if (m) {
      dieu = { so: Number(m[1]), ten: m[2], mo_dau: [], khoan: [] };
      out.set(dieu.so, dieu);
      khoan = null;
      last = null;
      continue;
    }
    if (!dieu) continue;
    m = line.match(/^(\d+)\.\s+(.*)$/);
    if (m) {
      const k: Khoan = { so: m[1], lead: m[2], diem: [] };
      dieu.khoan.push(k);
      khoan = k;
      last = { get: () => k.lead, set: (s) => (k.lead = s) };
      continue;
    }
    m = line.match(/^([a-zđ])\)\s+(.*)$/);
    if (m && khoan) {
      const d = { ky: m[1], text: line };
      khoan.diem.push(d);
      last = { get: () => d.text, set: (s) => (d.text = s) };
      continue;
    }
    if (last) last.set(norm(`${last.get()} ${line}`));
    else dieu.mo_dau.push(line);
  }
  return out;
}

/** Trích một mã "điều.khoản" hoặc "điều.khoản.điểm". Trả null nếu không có trong luật. */
export function trichMa(luat: Map<number, Dieu>, ma: string): CanCuTrich | null {
  const [d, k, p] = ma.split(".");
  const dieu = luat.get(Number(d));
  if (!dieu || !/^\d+$/.test(d)) return null;
  const head = { ma, dieu: `Điều ${dieu.so}`, ten_dieu: dieu.ten };
  if (k === undefined) return null; // không trích cả điều (quá dài) – phải chỉ rõ khoản
  const khoan = dieu.khoan.find((x) => x.so === k);
  if (!khoan) return null;
  if (p === undefined) {
    return { ...head, vi_tri: `khoản ${k}`, lines: [khoan.lead, ...khoan.diem.map((x) => x.text)] };
  }
  const diem = khoan.diem.find((x) => x.ky === p);
  if (!diem) return null;
  return { ...head, vi_tri: `khoản ${k}, điểm ${p}`, lines: [khoan.lead, diem.text] };
}
