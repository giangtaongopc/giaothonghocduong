// Đọc ảnh / nguồn / bối cảnh đã đăng của Thoát Điểm Mù từ database (RLS chỉ trả dòng đã đăng).
// Lỗi mạng hoặc máy chủ chưa chạy migration 082 → rỗng: trang vẫn hiện chữ + khung "Đang cập nhật ảnh".
import { useEffect, useState } from "react";
import { fetchDmCovers, fetchDmSituation, type DmImage, type DmPublic } from "@/lib/diemMuApi";

let coversCache: Promise<Record<string, DmImage>> | null = null;

/** Ảnh bìa đã đăng theo mã tình huống (tải một lần mỗi phiên). */
export function useDmCovers(): Record<string, DmImage> {
  const [covers, setCovers] = useState<Record<string, DmImage>>({});
  useEffect(() => {
    let alive = true;
    coversCache ??= fetchDmCovers().catch(() => ({}));
    void coversCache.then((c) => alive && setCovers(c));
    return () => {
      alive = false;
    };
  }, []);
  return covers;
}

export function useDmSituation(id: string | undefined): DmPublic | null {
  const [data, setData] = useState<{ id: string; v: DmPublic } | null>(null);
  useEffect(() => {
    if (!id) return;
    let alive = true;
    fetchDmSituation(id)
      .catch(() => ({ images: [], sources: [], context: null }))
      .then((v) => alive && setData({ id, v }));
    return () => {
      alive = false;
    };
  }, [id]);
  return data && data.id === id ? data.v : null;
}
