// Ghi chú dưới lời giải: vòng xuyến KHÔNG có báo hiệu đi theo vòng xuyến mà đáp án dùng Điều 22 khoản 2 (nhường bên phải) –
// học sinh dễ thắc mắc "vòng xuyến sao lại nhường bên phải". Chỉ hiển thị ở trang web: lời giải của máy chủ nằm trong mã
// băm câu hỏi (yieldDigest) nên không sửa câu chữ ở đó. Nguyên văn luật lấy từ law36.ts.
import { LAW36 } from "@/content/law36";
import { Rich } from "@/i18n/Rich";
import { lawRef, useTx } from "@/i18n/tx";
import type { Basis } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import type { Scene } from "../../supabase/functions/_shared/algo/yield/scene.ts";

export function RingNote({ scene, basis }: { scene: Pick<Scene, "kind" | "ringSigned">; basis: readonly Basis[] }) {
  const tx = useTx("nhuongDuong");
  const lt = useTx("luat36");
  if (scene.kind !== "vong-xuyen" || scene.ringSigned || !basis.some((b) => b.doc === "LUAT36" && b.ref === "D22_K2")) return null;
  const k2 = LAW36.D22_K2;
  return (
    <p className="rounded-xl border border-line bg-white p-2 text-sm">
      <Rich
        text={tx(
          "<b>Vì sao vòng xuyến mà lại nhường xe bên phải?</b> Nút giao trong câu này <b>không có báo hiệu đi theo vòng xuyến</b>, nên áp dụng Luật 36/2024/QH15 {ref}:",
          { ref: `${lawRef(k2.article, lt)} ${lawRef(k2.clause, lt)}` },
        )}
      />{" "}
      <i>“{k2.lines.map((l) => lt(l)).join(" ")}”</i>{" "}
      {tx("Khi có báo hiệu đi theo vòng xuyến thì mới nhường xe đến từ bên trái ({ref}).", {
        ref: `${lawRef(LAW36.D22_K3.article, lt)} ${lawRef(LAW36.D22_K3.clause, lt)}`,
      })}
    </p>
  );
}
