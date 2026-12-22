import { Link } from "react-router";
import { BookOpenText, Scale } from "lucide-react";
import { LAW36, type LawExcerpt, type LawKey } from "@/content/law36";
import { QuoteLines } from "@/i18n/RefQuote";
import { lawRef, useTx } from "@/i18n/tx";
import { duongDanLuat, LUAT36 } from "@/vanBanLuat/neo";

/** Trích nguyên văn một điều, khoản Luật 36/2024/QH15 (bấm để mở). Thứ tiếng khác: bản dịch tham khảo (từ điển "luat36") + nguyên văn. */
export function LawQuote({ k, open = false }: { k: LawKey; open?: boolean }) {
  return <LawExcerptQuote l={LAW36[k]} open={open} />;
}

/** Như LawQuote nhưng nhận thẳng đoạn trích (vd từ danh mục law36Rules.json); note = dòng ghi chú dưới tiêu đề (đã được sửa đổi…). */
export function LawExcerptQuote({ l, open = false, note }: { l: LawExcerpt; open?: boolean; note?: string }) {
  const tx = useTx("luat36");
  return (
    <details className="text-sm" open={open}>
      <summary className="cursor-pointer py-2.5 font-semibold text-info">
        <Scale className="mr-1 inline size-4" aria-hidden />
        {tx("Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}", { ref: `${lawRef(l.article, tx)}, ${lawRef(l.clause, tx)}` })}
      </summary>
      {note && <p className="mb-1 text-xs font-bold text-muted">{note}</p>}
      <QuoteLines area="luat36" lines={l.lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />
      <XemCaDieu article={l.article} clause={l.clause} />
    </details>
  );
}

/** Mở trang văn bản luật ở đúng đoạn đang trích (thẻ mới – không làm mất bài đang chơi). */
export function XemCaDieu({ article, clause, slug = LUAT36 }: { article: string; clause?: string; slug?: string }) {
  const tx = useTx("luat36");
  return (
    <Link
      to={duongDanLuat(slug, article, clause)}
      target="_blank"
      className="mt-1 inline-flex min-h-10 items-center gap-1 text-sm font-bold text-info underline underline-offset-4"
    >
      <BookOpenText className="size-4 shrink-0" aria-hidden />
      {tx("Đọc cả {ref} trong văn bản luật", { ref: lawRef(article, tx) })}
    </Link>
  );
}
