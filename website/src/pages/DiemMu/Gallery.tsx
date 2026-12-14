// Thư viện ảnh của một tình huống Thoát Điểm Mù: ảnh lớn + dải ảnh nhỏ; dưới mỗi ảnh ghi tác giả, giấy phép, nguồn.
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { DM_IMAGE_KINDS } from "@/diemMu/constants";
import { dmImageUrl, type DmImage } from "@/lib/diemMuApi";
import { KhungChuaAnh } from "./shared";

export function Gallery({ images, loading }: { images: DmImage[]; loading: boolean }) {
  const list = [...images].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
  const [i, setI] = useState(0);
  if (loading) return <div className="aspect-[16/10] w-full animate-pulse rounded-[var(--radius-card)] bg-line/60" aria-label="Đang tải ảnh" />;
  if (!list.length) return <KhungChuaAnh className="rounded-[var(--radius-card)]" />;
  const cur = list[Math.min(i, list.length - 1)];
  const url = dmImageUrl(cur.path);

  return (
    <div>
      <figure className="overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-white">
        {url ? (
          <img
            src={url}
            alt={cur.alt}
            decoding="async"
            className="aspect-[16/10] w-full bg-ink/5 object-contain"
            width={cur.width ?? undefined}
            height={cur.height ?? undefined}
          />
        ) : (
          <KhungChuaAnh />
        )}
        <figcaption className="space-y-1 p-3 text-[15px]">
          {cur.caption && <p className="text-ink">{cur.caption}</p>}
          <p className="text-sm text-muted">
            {DM_IMAGE_KINDS[cur.kind]} · Ảnh: {cur.author} · {cur.license}
            {cur.source_url && (
              <>
                {" · "}
                <a
                  href={cur.source_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 font-bold text-info underline"
                >
                  {cur.source_title || "Nguồn"} <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </>
            )}
          </p>
        </figcaption>
      </figure>

      {list.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Chọn ảnh">
          {list.map((im, k) => {
            const u = dmImageUrl(im.path);
            return (
              <li key={im.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setI(k)}
                  aria-pressed={k === i}
                  aria-label={`Ảnh ${k + 1}: ${im.alt}`}
                  className={`block w-24 overflow-hidden rounded-xl border-2 sm:w-28 ${k === i ? "border-ink" : "border-line hover:border-primary"}`}
                >
                  {u ? <img src={u} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" /> : <span className="block aspect-[16/10] bg-line" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
