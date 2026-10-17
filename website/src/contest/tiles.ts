// Cắt hình biển thành 4 mảnh (lưới 2×2) ngay trên máy – làm câu "biển 4 mảnh" (đặc tả mục 5.2).
// Thứ tự mảnh: 1 trên trái · 2 trên phải · 3 dưới trái · 4 dưới phải (khớp vị trí ô của PuzzleBox).
// Đọc từ TỆP GỐC trên máy (không đọc ảnh R2 – canvas sẽ bị "bẩn" vì khác tên miền).

export interface TileRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/** 4 ô chia đều (cạnh lẻ: ô bên phải / dưới nhận phần dư – không mất điểm ảnh nào). */
export function tileRects(width: number, height: number): TileRect[] {
  const w1 = Math.floor(width / 2);
  const h1 = Math.floor(height / 2);
  return [
    { sx: 0, sy: 0, sw: w1, sh: h1 },
    { sx: w1, sy: 0, sw: width - w1, sh: h1 },
    { sx: 0, sy: h1, sw: w1, sh: height - h1 },
    { sx: w1, sy: h1, sw: width - w1, sh: height - h1 },
  ];
}

const MAX_SIDE = 600; // mỗi mảnh ≤ 600 điểm ảnh – nhẹ cho điện thoại

/** 4 tệp PNG (đúng thứ tự 1–4) từ một tệp hình. */
export async function cutTiles(file: Blob): Promise<Blob[]> {
  const bmp = await createImageBitmap(file);
  try {
    const out: Blob[] = [];
    for (const r of tileRects(bmp.width, bmp.height)) {
      const scale = Math.min(1, MAX_SIDE / Math.max(r.sw, r.sh));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(r.sw * scale));
      c.height = Math.max(1, Math.round(r.sh * scale));
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("canvas");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, r.sx, r.sy, r.sw, r.sh, 0, 0, c.width, c.height);
      out.push(await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("toBlob"))), "image/png")));
    }
    return out;
  } finally {
    bmp.close();
  }
}

/** Tên tệp không đuôi (c334_1.jpeg → c334_1) – khớp với tiêu đề media khi nhập bộ 600 câu. */
export const baseName = (name: string) => name.replace(/\.[^.]+$/, "");
