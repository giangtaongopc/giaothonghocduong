// Thành phần dùng chung của 3 trang Thoát Điểm Mù (/thoat-diem-mu, /thoat-diem-mu/nhom/:so, /thoat-diem-mu/:id).
import { useEffect } from "react";
import { Link } from "react-router";
import { ChevronRight, ImageOff } from "lucide-react";
import { Notice } from "@/components/ui";
import { THAM_DINH_NOTE, tenVai } from "@/diemMu/data";
import type { Anh, Vai } from "@/diemMu/types";
import { setDocumentMeta } from "@/seo/meta";

/** Dòng bắt buộc trên mọi trang Thoát Điểm Mù. */
export function ThamDinhNote({ className = "" }: { className?: string }) {
  return (
    <Notice tone="warn" className={className}>
      {THAM_DINH_NOTE}
    </Notice>
  );
}

/**
 * Tiêu đề trang + chặn lập chỉ mục: nội dung đang chờ thẩm định nên chưa cho máy tìm kiếm đọc
 * (bỏ noindex khi chủ dự án duyệt và đưa vào sitemap / prerender).
 */
export function useDiemMuMeta(title: string, description: string) {
  useEffect(() => {
    setDocumentMeta({ title: `${title} | Giao Thông Học Đường`, description });
  }, [title, description]);
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
}

/** Ảnh thật kèm nguồn + giấy phép; chưa có ảnh thì khung "Đang cập nhật ảnh". */
export function AnhKhung({ anh, alt, caption = true, className = "" }: { anh: Anh | null; alt: string; caption?: boolean; className?: string }) {
  if (!anh) {
    return (
      <div className={`flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-line/60 text-muted ${className}`}>
        <ImageOff className="size-8" aria-hidden />
        <span className="text-sm font-bold">Đang cập nhật ảnh</span>
      </div>
    );
  }
  return (
    <figure className={className}>
      <img src={anh.url} alt={alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full bg-line object-cover" />
      {caption && (
        <figcaption className="px-1 pt-2 text-sm text-muted">
          Nguồn ảnh: {anh.nguon} · {anh.giay_phep}
        </figcaption>
      )}
    </figure>
  );
}

export function VaiBadge({ vai }: { vai: Vai }) {
  return <span className="inline-flex rounded-full bg-info-soft px-2.5 py-0.5 text-sm font-bold text-info">{tenVai(vai)}</span>;
}

export function Crumbs({ items }: { items: { to?: string; label: string }[] }) {
  return (
    <nav aria-label="Vị trí trang" className="mb-3 flex flex-wrap items-center gap-1 text-sm font-bold text-muted">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <ChevronRight className="size-4" aria-hidden />}
          {it.to ? (
            <Link to={it.to} className="underline-offset-2 hover:text-ink hover:underline">
              {it.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-ink">
              {it.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Ngân hàng chưa được nạp (chưa chạy npm run diem-mu:gen với tệp V4.2). */
export function ChuaCoDuLieu() {
  return (
    <Notice tone="info" title="Chưa nạp dữ liệu">
      Ngân hàng tình huống đang được cập nhật. Vui lòng quay lại sau.
    </Notice>
  );
}
