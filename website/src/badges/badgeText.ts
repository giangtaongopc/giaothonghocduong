// Dịch chữ huy hiệu ở TẦNG HIỂN THỊ (MT-015 GĐ2): tên hạng, câu chứng nhận hạng, tên nhóm, tên chủ đề lấy từ database (quản
// trị sửa được) → tra nguyên câu trong từ điển "huyHieu"; câu chứng nhận chủ đề do máy chủ ghép từ mẫu của nhóm ({topic}, {n} –
// migration 049/062) → tách ngược ra mẫu rồi tra mẫu. Câu quản trị viên tự đặt mà từ điển chưa có thì giữ tiếng Việt.
import type { Tx } from "@/i18n/tx";
import type { BadgeMe, ReqKey, TopicBadge, TopicBadges } from "@/lib/badgeApi";

/** "Trả lời đúng 30 câu về Biển báo" + "Biển báo" → { key: "Trả lời đúng {n} câu về {topic}", n: "30" }.
 *  Thay tên chủ đề trước (tên có thể chứa số: "Hình số 8 chậm"), rồi số đầu tiên còn lại. */
export function certTemplate(cert: string, topic: string): { key: string; n?: string } {
  let key = topic && cert.includes(topic) ? cert.replace(topic, "{topic}") : cert;
  const m = key.match(/\d+/);
  if (m) key = key.replace(m[0], "{n}");
  return { key, n: m?.[0] };
}

/** Đơn vị ngưỡng hiện dưới huy hiệu chủ đề ("12/30 câu đúng"): bỏ "% " của chặng tình huống (đã đổi % ra số tình huống). */
export const unitText = (u: string) => u.replace("% tình huống", "tình huống");

export function badgeText(tx: Tx) {
  const named = <T extends { name: string; cert_text: string }>(t: T): T => ({ ...t, name: tx(t.name), cert_text: tx(t.cert_text) });
  const cert = (s: string, topicVi: string) => {
    const c = certTemplate(s, topicVi);
    return tx(c.key, { topic: tx(topicVi), n: c.n ?? "" });
  };
  const topic = (t: TopicBadge): TopicBadge => ({
    ...t,
    name: tx(t.name),
    family: tx(t.family),
    certs: t.certs.map((c) => cert(c, t.name)) as [string, string, string],
  });
  return {
    tier: named,
    topic,
    me: (m: BadgeMe | null): BadgeMe | null => m && { ...m, tier: m.tier && named(m.tier), next: m.next && named(m.next) },
    topics: (d: TopicBadges | null): TopicBadges | null => d && { ...d, topics: d.topics.map(topic) },
    /** Điều kiện kiến thức của một hạng (bản dịch của REQ_LABEL). */
    req: (k: ReqKey, n: number): string =>
      k === "lessons"
        ? tx("Học xong {n} bài Kiến thức", { n })
        : k === "situations"
          ? tx("Xử lý an toàn {n} tình huống 3D khác nhau", { n })
          : k === "sa_pass"
            ? n <= 1
              ? tx("Đạt thi mô phỏng Sa hình A1")
              : tx("Đạt thi mô phỏng Sa hình A1 {n} lần", { n })
            : k === "sa_score"
              ? tx("Thi mô phỏng Sa hình A1 đạt {n} điểm", { n })
              : tx("Có {n} huy hiệu chủ đề đạt bậc 3 (vàng)", { n }),
  };
}
