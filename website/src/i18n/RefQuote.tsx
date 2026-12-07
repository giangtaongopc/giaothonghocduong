// Trích dẫn văn bản (luật, quy chuẩn) theo thứ tiếng (MT-015 GĐ2): tiếng Việt hiện nguyên văn; thứ tiếng khác hiện bản dịch
// tham khảo lấy từ từ điển khu vực, kèm nguyên văn tiếng Việt chữ nhỏ bên dưới (bản tiếng Việt là bản chính thức).
import { useLang, useT } from "./index";
import { useTx, type Area } from "./tx";

export function QuoteLines({ lines, area, className = "" }: { lines: readonly string[]; area: Area; className?: string }) {
  const tx = useTx(area);
  const lang = useLang();
  const { t } = useT();
  if (lang === "vi")
    return (
      <blockquote className={className}>
        {lines.map((l) => (
          <span key={l}>“{l}”</span>
        ))}
      </blockquote>
    );
  return (
    <div className="grid gap-1">
      <blockquote className={className}>
        {lines.map((l) => (
          <span key={l}>“{tx(l)}”</span>
        ))}
      </blockquote>
      <p className="text-xs font-semibold not-italic text-muted">{t("common.refShort")}</p>
      <blockquote lang="vi" className="grid gap-0.5 border-l-2 border-line pl-2 text-xs italic text-muted">
        {lines.map((l) => (
          <span key={l}>“{l}”</span>
        ))}
      </blockquote>
    </div>
  );
}
