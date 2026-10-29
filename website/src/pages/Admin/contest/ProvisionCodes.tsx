// Ô "Mã căn cứ" (kho căn cứ pháp lý – migration 037) trong khung sửa căn cứ của câu hỏi / biển báo: gõ mã CC-…, xem ngay
// nguyên văn phiên bản đang áp dụng + trạng thái (đã đối chiếu? còn hiệu lực?). Máy chủ vẫn là nơi chặn duyệt.
// Kho tải một lần cho cả phiên (dùng chung các khung sửa); tài khoản không có quyền xem kho → chỉ kiểm dạng mã.
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui";
import {
  docInForce,
  indexLegalKho,
  LEGAL_REVIEW_LABELS,
  legalCitation,
  legalCodesFormatProblem,
  LEGAL_MAX_CODES,
  provisionAt,
  type LegalIndex,
} from "@/lib/legal";
import { adminLegalKho } from "@/lib/legalApi";

let cache: Promise<{ idx: LegalIndex; today: string } | null> | null = null;

/** Kho căn cứ (null = chưa tải được / không có quyền xem). */
export function useLegalIndex(): { idx: LegalIndex; today: string } | null {
  const [v, setV] = useState<{ idx: LegalIndex; today: string } | null>(null);
  useEffect(() => {
    cache ??= adminLegalKho()
      .then((k) => ({ idx: indexLegalKho(k), today: k.today }))
      .catch(() => {
        cache = null; // lần sau thử lại
        return null;
      });
    let alive = true;
    void cache.then((r) => alive && setV(r));
    return () => {
      alive = false;
    };
  }, []);
  return v;
}

/** "CC-001, CC-002" → ["CC-001", "CC-002"] (chữ in hoa, bỏ trùng). */
export function parseProvisionCodes(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[,;\s]+/)
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean),
    ),
  ];
}

/** Ô nhập mã + xem trước (nằm trong <Field> của khung sửa căn cứ). */
export function ProvisionCodesInput({
  value,
  onChange,
  className,
}: {
  value: string[] | undefined;
  onChange: (codes: string[] | undefined) => void;
  className: string;
}) {
  const legal = useLegalIndex();
  const [text, setText] = useState((value ?? []).join(", "));
  // đồng bộ khi mở mục khác (giá trị bên ngoài đổi mà không phải do gõ ở đây)
  const joined = (value ?? []).join(", ");
  useEffect(() => {
    setText((t) => (parseProvisionCodes(t).join(", ") === joined ? t : joined));
  }, [joined]);

  const codes = parseProvisionCodes(text);
  const formatBad = legalCodesFormatProblem(codes) !== null;
  return (
    <>
      <input
        className={className}
        value={text}
        placeholder="vd. CC-L36-D22-K1"
        onChange={(e) => {
          setText(e.target.value);
          const next = parseProvisionCodes(e.target.value);
          onChange(next.length ? next : undefined);
        }}
      />
      {formatBad && <span className="text-sm font-bold text-danger-ink">Mã phải dạng CC-… (chữ in hoa, số, gạch nối), không trùng.</span>}
      {codes.length > 0 && legal && (
        <ul className="grid gap-2">
          {codes.map((code) => {
            const versions = legal.idx.versions.get(code);
            if (!versions)
              return (
                <li key={code}>
                  <Badge tone="danger">{code}: không có trong kho căn cứ</Badge>
                </li>
              );
            const p = provisionAt(legal.idx, code, legal.today);
            const doc = p ? legal.idx.docs.get(p.doc_code) : undefined;
            const inForce = !!p && !!doc && docInForce(doc, legal.today);
            return (
              <li key={code} className="grid gap-1 rounded-xl border-2 border-line bg-white p-3 text-sm">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold">{code}</span>
                  {p && <span>{legalCitation(p, doc)}</span>}
                  {!inForce ? (
                    <Badge tone="danger">Không có phiên bản còn hiệu lực hôm nay</Badge>
                  ) : (
                    <Badge tone={p.review_status === "verified" ? "safe" : "danger"}>{LEGAL_REVIEW_LABELS[p.review_status]}</Badge>
                  )}
                </span>
                {p && <span className="line-clamp-3 whitespace-pre-wrap text-muted">{p.excerpt}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export const PROVISION_CODES_HINT = `Mã CC-… cách nhau dấu phẩy, tối đa ${LEGAL_MAX_CODES} mã. Chỉ duyệt được khi mọi mã đã đối chiếu và văn bản còn hiệu lực.`;
