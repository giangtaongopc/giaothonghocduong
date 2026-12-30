// Thành phần dùng chung của 3 trang Thoát Điểm Mù (/thoat-diem-mu, /thoat-diem-mu/nhom/:so, /thoat-diem-mu/:id).
import { useEffect } from "react";
import { Link } from "react-router";
import { ChevronRight, ImageOff } from "lucide-react";
import { Notice, Spinner } from "@/components/ui";
import { THAM_DINH_NOTE, tenVai } from "@/diemMu/data";
import { toDam } from "@/diemMu/timTinhHuong";
import type { TinhHuong, Vai } from "@/diemMu/types";
import { dmImageUrl, type DmImage } from "@/lib/diemMuApi";
import { useLang } from "@/i18n";
import { useTxs, type Area, type Tx } from "@/i18n/tx";
import { setDocumentMeta } from "@/seo/meta";
import { useNoIndex } from "@/seo/useNoIndex";

/**
 * Dịch chữ của Thoát Điểm Mù: khu vực chung `thoatDiemMu` (giao diện, tên tình huống, tên nhóm, nhãn trong cảnh) + khi có `nhom`:
 * nội dung nhóm đó và phần trích luật. Từ điển tải riêng từng nhóm nên trang không kéo cả 26 nhóm.
 */
export function useDich(nhom?: number): { tx: Tx; san: boolean } {
  const ds: Area[] = nhom ? ["thoatDiemMu", `tdm${nhom}`, "luat36"] : ["thoatDiemMu"];
  return useTxs(ds);
}

/** Khung chờ trong lúc tải từ điển của thứ tiếng đang chọn: không cho chữ Việt chớp ra trước bản dịch (tiếng Việt không bao giờ chờ). */
export function ChoDich() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <Spinner />
    </div>
  );
}

/** Dòng bắt buộc trên mọi trang Thoát Điểm Mù. */
export function ThamDinhNote({ className = "" }: { className?: string }) {
  const { tx } = useDich();
  return (
    <Notice tone="warn" className={className}>
      {tx(THAM_DINH_NOTE)}
    </Notice>
  );
}

/**
 * Tiêu đề trang + chặn lập chỉ mục (noindex) khi `mo` = false: trang chưa có mô phỏng / chưa duyệt (danh sách ở
 * src/diemMu/timKiem.ts, khớp với sitemap). Bản /en, /zh… đã dịch nhưng chưa xuất sẵn HTML và chưa có trong sitemap nên vẫn chặn.
 */
export function useDiemMuMeta(title: string, description: string, mo: boolean) {
  const lang = useLang();
  const chan = !mo || lang !== "vi";
  useEffect(() => {
    setDocumentMeta({ title: `${title} | Giao Thông Học Đường`, description });
  }, [title, description]);
  useNoIndex(chan);
}

/**
 * Ảnh thu nhỏ (thẻ nhóm / danh sách): ảnh bìa đã đăng, chưa có thì khung "Đang cập nhật ảnh". `dich`: hàm dịch của nhóm chứa ảnh.
 * Bản tiếng nước ngoài chưa có câu dịch thì để trống alt (tên nhóm / tình huống nằm ngay cạnh ảnh), không đọc ra tiếng Việt.
 */
export function AnhNho({ img, dich, className = "" }: { img: DmImage | null | undefined; dich?: Tx; className?: string }) {
  const lang = useLang();
  const url = img ? dmImageUrl(img.path) : null;
  if (!img || !url) return <KhungChuaAnh className={className} />;
  const alt = dich?.(img.alt) ?? img.alt;
  return (
    <img
      src={url}
      alt={lang !== "vi" && alt === img.alt ? "" : alt}
      loading="lazy"
      decoding="async"
      className={`aspect-[16/10] bg-line object-cover ${/(^|\s)w-/.test(className) ? "" : "w-full"} ${className}`}
    />
  );
}

export function KhungChuaAnh({ className = "" }: { className?: string }) {
  const { tx } = useDich();
  return (
    <div className={`flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-line/60 text-muted ${className}`}>
      <ImageOff className="size-8" aria-hidden />
      <span className="text-sm font-bold">{tx("Đang cập nhật ảnh")}</span>
    </div>
  );
}

export function VaiBadge({ vai }: { vai: Vai }) {
  const { tx } = useDich();
  return <span className="inline-flex rounded-full bg-info-soft px-2.5 py-0.5 text-sm font-bold text-info">{tx(tenVai(vai))}</span>;
}

export function Crumbs({ items }: { items: { to?: string; label: string }[] }) {
  const { tx } = useDich();
  return (
    <nav aria-label={tx("Vị trí trang")} className="mb-1 flex items-center gap-x-1 text-sm sm:mb-3 sm:flex-wrap font-bold text-muted">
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
  const { tx } = useDich();
  return (
    <Notice tone="info" title={tx("Chưa nạp dữ liệu")}>
      {tx("Ngân hàng tình huống đang được cập nhật. Vui lòng quay lại sau.")}
    </Notice>
  );
}

/** Thẻ một tình huống (ảnh + tên + vai) ở trang nhóm và kết quả tìm kiếm. `tim`: chữ đang tìm, tô đậm trong tên. `dich`: hàm dịch của nhóm. */
export function TheTinhHuong({ t, img, dich, tim = "", nhom }: { t: TinhHuong; img: DmImage | null | undefined; dich?: Tx; tim?: string; nhom?: string }) {
  const { tx } = useDich();
  return (
    <Link
      to={`/thoat-diem-mu/${t.id}`}
      className="group flex h-full gap-4 overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-white p-3 shadow-[var(--shadow-card)] transition-colors hover:border-primary focus-visible:border-primary"
    >
      <AnhNho img={img} dich={dich} className="w-28 shrink-0 self-start overflow-hidden rounded-xl sm:w-36 [&>span]:hidden" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-sm font-bold text-muted">
          {t.id}
          {nhom && ` · ${nhom}`}
        </span>
        <span className="text-lg font-extrabold leading-snug">
          {tim
            ? toDam(tx(t.ten), tim).map(([chu, khop], i) =>
                khop ? (
                  <mark key={i} className="rounded bg-primary text-ink">
                    {chu}
                  </mark>
                ) : (
                  chu
                ),
              )
            : tx(t.ten)}
        </span>
        <span className="flex flex-wrap gap-1.5">
          <VaiBadge vai={t.vai_choi} />
          {t.do_kho && <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-bold">{tx(t.do_kho)}</span>}
        </span>
        <span className="text-[15px] text-muted">{tx(t.loai_diem_mu)}</span>
      </div>
    </Link>
  );
}
