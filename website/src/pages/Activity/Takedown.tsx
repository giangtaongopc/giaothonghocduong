// /hoat-dong/yeu-cau-go – biểu mẫu yêu cầu gỡ ảnh (GĐ5): ai cũng gửi được, không cần đăng nhập. Cloudflare Turnstile chặn máy
// tự gửi + máy chủ giới hạn 5 yêu cầu / giờ / máy. Tên + email người gửi CHỈ quản trị xem; xử lý ở Hàng chờ duyệt (mục tiêu
// 48 giờ). ?url=… điền sẵn đường dẫn trang có ảnh (link "Yêu cầu gỡ ảnh này" ở từng bài).
import { useState } from "react";
import { useSearchParams } from "react-router";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { SITE } from "@/lib/site";
import { captchaEnabled, Turnstile } from "@/components/Turnstile";
import { sendTakedown } from "@/activity/mediaApi";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

const field = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3 text-base focus:border-ink focus:outline-none";
const RELATIONS: [string, string][] = [
  ["parent", "Phụ huynh của học sinh trong ảnh"],
  ["self", "Chính em / tôi có trong ảnh"],
  ["school", "Nhà trường, thầy cô"],
  ["other", "Khác"],
];

export default function Takedown() {
  const tx = useTx("hoatDong");
  const [sp] = useSearchParams();
  const [url, setUrl] = useState(sp.get("url") ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [relation, setRelation] = useState("parent");
  const [reason, setReason] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const send = async () => {
    setErr(null);
    if (name.trim().length < 2) return setErr("Ghi tên để ban quản trị liên hệ lại.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setErr("Email chưa đúng.");
    if (reason.trim().length < 10) return setErr("Ghi rõ lý do (ít nhất 10 ký tự) – ví dụ: ảnh thứ mấy, có ai trong ảnh.");
    if (captchaEnabled && !token) return setErr("Đợi ô xác minh bên dưới hiện dấu ✓ rồi gửi lại.");
    setBusy(true);
    try {
      await sendTakedown({
        content_url: url.trim(),
        name: name.trim(),
        email: email.trim(),
        relation: relation as "parent",
        reason: reason.trim(),
        captcha_token: token ?? undefined,
      });
      setDone(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={tx("Hoạt động")}
        title={tx("Yêu cầu gỡ ảnh")}
        intro={tx("Thấy ảnh có mình hay con em mình mà không muốn đăng? Gửi yêu cầu – ban quản trị ẩn ảnh ngay khi xác nhận.")}
      />
      <Container className="mt-8 grid max-w-3xl gap-4">
        <p className="text-lg">
          <Rich
            text={tx(
              "Mục tiêu xử lý trong <b>48 giờ</b>. Tên và email của bạn <b>chỉ ban quản trị xem</b>, dùng để báo kết quả. Khi phụ huynh rút lại đồng ý, mọi album gắn với giấy đồng ý đó tự ẩn.",
            )}
          />
        </p>
        {done ? (
          <Notice tone="safe" title={tx("Đã nhận yêu cầu")}>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-5" aria-hidden /> {tx("Cảm ơn bạn. Ban quản trị sẽ xem và phản hồi qua email trong vòng 48 giờ.")}
            </span>
          </Notice>
        ) : (
          <form
            className="grid gap-3 rounded-3xl border border-line bg-white p-4 md:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <label className="grid gap-1">
              <span className="font-bold">{tx("Đường dẫn trang có ảnh")}</span>
              <input
                className={field}
                value={url}
                maxLength={500}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={tx("Bấm “Sao chép link” ở cuối bài / album rồi dán vào đây")}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="font-bold">{tx("Họ tên người gửi")}</span>
                <input className={field} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label className="grid gap-1">
                <span className="font-bold">{tx("Email liên hệ")}</span>
                <input className={field} type="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
            </div>
            <label className="grid gap-1">
              <span className="font-bold">{tx("Bạn là")}</span>
              <select className={field} value={relation} onChange={(e) => setRelation(e.target.value)}>
                {RELATIONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {tx(l)}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1">
              <span className="font-bold">{tx("Lý do")}</span>
              <textarea
                className={`${field} py-2`}
                rows={4}
                maxLength={1500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={tx("VD: Ảnh thứ 3 trong album có con tôi, gia đình chưa đồng ý đăng.")}
              />
            </label>
            {captchaEnabled && <Turnstile onToken={setToken} />}
            {err && <Notice tone="warn">{tx(err)}</Notice>}
            <Button type="submit" loading={busy} className="justify-self-start">
              <ShieldAlert className="size-5" aria-hidden /> {tx("Gửi yêu cầu gỡ ảnh")}
            </Button>
          </form>
        )}
        <p className="text-sm text-muted">
          {tx("Cần gấp? Nhắn thêm trang")}{" "}
          <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" className="font-bold underline">
            {tx("Facebook Giao thông học đường")}
          </a>
          .
        </p>
      </Container>
    </>
  );
}
