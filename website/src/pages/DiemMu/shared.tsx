// Thành phần dùng chung của 3 trang Thoát Điểm Mù (/thoat-diem-mu, /thoat-diem-mu/nhom/:so, /thoat-diem-mu/:id).
import { useEffect } from "react";
import { Link } from "react-router";
import { ChevronRight, ImageOff } from "lucide-react";
import { Notice } from "@/components/ui";
import { THAM_DINH_NOTE, tenVai } from "@/diemMu/data";
import { toDam } from "@/diemMu/timTinhHuong";
import type { TinhHuong, Vai } from "@/diemMu/types";
import { dmImageUrl, type DmImage } from "@/lib/diemMuApi";
import { useLang } from "@/i18n";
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
 * Tiêu đề trang + chặn lập chỉ mục (noindex) khi `mo` = false: trang chưa có mô phỏng / chưa duyệt (danh sách ở
 * src/diemMu/timKiem.ts, khớp với sitemap). Bản /en, /zh… cũng chặn vì nội dung chưa dịch.
 */
export function useDiemMuMeta(title: string, description: string, mo: boolean) {
  const lang = useLang();
  const chan = !mo || lang !== "vi";
  useEffect(() => {
    setDocumentMeta({ title: `${title} | Giao Thông Học Đường`, description });
  }, [title, description]);
  useEffect(() => {
    if (!chan) return;
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    return () => m.remove();
  }, [chan]);
}

/** Ảnh thu nhỏ (thẻ nhóm / danh sách): ảnh bìa đã đăng, chưa có thì khung "Đang cập nhật ảnh". */
export function AnhNho({ img, className = "" }: { img: DmImage | null | undefined; className?: string }) {
  const url = img ? dmImageUrl(img.path) : null;
  if (!img || !url) return <KhungChuaAnh className={className} />;
  return (
    <img
      src={url}
      alt={img.alt}
      loading="lazy"
      decoding="async"
      className={`aspect-[16/10] bg-line object-cover ${/(^|\s)w-/.test(className) ? "" : "w-full"} ${className}`}
    />
  );
}

export function KhungChuaAnh({ className = "" }: { className?: string }) {
  return (
    <div className={`flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-line/60 text-muted ${className}`}>
      <ImageOff className="size-8" aria-hidden />
      <span className="text-sm font-bold">Đang cập nhật ảnh</span>
    </div>
  );
}

export function VaiBadge({ vai }: { vai: Vai }) {
  return <span className="inline-flex rounded-full bg-info-soft px-2.5 py-0.5 text-sm font-bold text-info">{tenVai(vai)}</span>;
}

export function Crumbs({ items }: { items: { to?: string; label: string }[] }) {
  return (
    <nav aria-label="Vị trí trang" className="mb-1 flex items-center gap-x-1 text-sm sm:mb-3 sm:flex-wrap font-bold text-muted">
      {items.map((it, i) => (
        <span key={i} className={`inline-flex items-center gap-1 ${i > 0 && i < items.length - 1 ? "min-w-0" : "shrink-0"}`}>
          {i > 0 && <ChevronRight className="size-4 shrink-0" aria-hidden />}
          {it.to ? (
            <Link to={it.to} className="truncate py-1.5 underline-offset-2 hover:text-ink hover:underline">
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

/** Thẻ một tình huống (ảnh + tên + vai) ở trang nhóm và kết quả tìm kiếm. `tim`: chữ đang tìm, tô đậm trong tên. */
export function TheTinhHuong({ t, img, tim = "", nhom }: { t: TinhHuong; img: DmImage | null | undefined; tim?: string; nhom?: string }) {
  return (
    <Link
      to={`/thoat-diem-mu/${t.id}`}
      className="group flex h-full gap-4 overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-white p-3 shadow-[var(--shadow-card)] transition-colors hover:border-primary focus-visible:border-primary"
    >
      <AnhNho img={img} className="w-28 shrink-0 self-start overflow-hidden rounded-xl sm:w-36 [&>span]:hidden" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-sm font-bold text-muted">
          {t.id}
          {nhom && ` · ${nhom}`}
        </span>
        <span className="text-lg font-extrabold leading-snug">
          {tim
            ? toDam(t.ten, tim).map(([chu, khop], i) =>
                khop ? (
                  <mark key={i} className="rounded bg-primary text-ink">
                    {chu}
                  </mark>
                ) : (
                  chu
                ),
              )
            : t.ten}
        </span>
        <span className="flex flex-wrap gap-1.5">
          <VaiBadge vai={t.vai_choi} />
          {t.do_kho && <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-bold">{t.do_kho}</span>}
        </span>
        <span className="text-[15px] text-muted">{t.loai_diem_mu}</span>
      </div>
    </Link>
  );
}
