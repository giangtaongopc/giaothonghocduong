// /phu-huynh#t=<mã> – trang bố mẹ / người giám hộ trả lời thư xin phép (GĐ-A, đặc tả 4.4). Không cần đăng nhập.
// SECURITY: mã nằm sau dấu # (không gửi lên máy chủ web, không vào nhật ký truy cập) và được xoá khỏi thanh địa chỉ
// sau khi đọc; máy chủ chỉ lưu bản băm. Trang chỉ hiện biệt danh + ảnh đại diện – không năm sinh, không email của em.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CircleCheck, CircleX, ShieldCheck } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { consentDecide, consentRevoke, consentView, type ConsentView } from "@/lib/accountApi";
import { Avatar } from "@/lib/avatars";
import { ApiError } from "@/lib/api";
import { SITE } from "@/lib/site";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, useLang } from "@/i18n";

function readToken(): string {
  const t = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("t") ?? "";
  return /^[0-9a-f]{64}$/.test(t) ? t : "";
}

export default function ParentConsent() {
  const [token] = useState(readToken);
  const tx = useTx("trangPhu");
  const lang = useLang();
  const fmt = (iso?: string | null) => (iso ? new Date(iso).toLocaleString(DATE_LOCALE[lang]) : "");
  const [v, setV] = useState<ConsentView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Xoá mã khỏi thanh địa chỉ sau khi đọc (không lộ qua lịch sử duyệt web / ảnh chụp màn hình)
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  useEffect(() => {
    if (!token) return;
    consentView(token)
      .then(setV)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Chưa tải được thông tin."));
  }, [token]);

  async function act(fn: () => Promise<ConsentView>) {
    setBusy(true);
    setError(null);
    try {
      const r = await fn();
      if (!r.ok) setError("Đường dẫn đã hết hạn hoặc đã được dùng. Nhờ em gửi lại thư từ trang Hồ sơ.");
      else setV(r);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa thực hiện được, thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title={tx("Bố mẹ xác nhận")} intro={tx("Trang dành cho bố mẹ / người giám hộ của học sinh dùng {ten}.", { ten: SITE.name })} />
      <Container className="grid max-w-2xl gap-5 py-10">
        {!token || (v && !v.ok) ? (
          <Notice tone="warn" title={tx("Đường dẫn không hợp lệ")}>
            {tx("Đường dẫn sai, đã hết hạn hoặc đã được thay bằng thư mới. Nếu cần, nhờ em mở trang Hồ sơ và bấm “Gửi lại”.")}
          </Notice>
        ) : !v ? (
          error ? (
            <Notice tone="warn">{tx(error)}</Notice>
          ) : (
            <Spinner />
          )
        ) : (
          <>
            <section className="card grid gap-4 p-6">
              <div className="flex items-center gap-4">
                <Avatar id={v.avatar_id} size={72} />
                <div>
                  <p className="text-sm text-muted">{tx("Tài khoản xin phép")}</p>
                  <p className="text-2xl font-black">{v.nickname}</p>
                  <p className="text-sm text-muted">{tx("Thư gửi tới {email} lúc {luc}", { email: v.parent_email ?? "", luc: fmt(v.requested_at) })}</p>
                </div>
              </div>
              <div className="grid gap-2 rounded-2xl bg-cream p-4">
                <p className="font-bold">{tx("Nếu anh/chị đồng ý, website sẽ:")}</p>
                <ul className="list-disc pl-5">
                  <li>{tx("Lưu điểm các lượt chơi của em và cấp chứng nhận khi em đạt.")}</li>
                  <li>{tx("Hiện biệt danh, ảnh đại diện (hình có sẵn), tỉnh/thành và điểm của em trên bảng xếp hạng.")}</li>
                  <li>{tx("Giữ email của anh/chị, thời điểm đồng ý và phiên bản chính sách ({ban}) làm bằng chứng.", { ban: v.policy_version ?? "" })}</li>
                </ul>
                <p className="text-sm">
                  {tx("Website không hiện email, năm sinh của em; không quảng cáo; không thu họ tên, số điện thoại, ảnh. Chi tiết:")}{" "}
                  <Link to="/quyen-rieng-tu" className="font-bold underline underline-offset-4">
                    {tx("Chính sách dữ liệu")}
                  </Link>{" "}
                  ·{" "}
                  <Link to="/dieu-khoan" className="font-bold underline underline-offset-4">
                    {tx("Điều khoản")}
                  </Link>
                  .
                </p>
                <p className="text-sm">{tx("Dù anh/chị chưa đồng ý, em vẫn học và chơi được bình thường – chỉ là điểm không được lưu.")}</p>
              </div>

              {v.status === "pending" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button size="lg" loading={busy} onClick={() => void act(() => consentDecide(token, true))}>
                    <CircleCheck className="size-5" aria-hidden /> {tx("Đồng ý")}
                  </Button>
                  <Button size="lg" variant="secondary" disabled={busy} onClick={() => void act(() => consentDecide(token, false))}>
                    <CircleX className="size-5" aria-hidden /> {tx("Không đồng ý")}
                  </Button>
                  <p className="text-sm text-muted sm:col-span-2">{tx("Đường dẫn dùng được tới {luc}.", { luc: fmt(v.expires_at) })}</p>
                </div>
              )}
              {v.status === "expired" && <Notice tone="warn">{tx("Đường dẫn đã hết hạn. Nhờ em gửi lại thư từ trang Hồ sơ.")}</Notice>}
              {v.status === "declined" && (
                <Notice tone="info">{tx("Anh/chị đã chọn KHÔNG đồng ý ({luc}). Điểm của em sẽ không được lưu.", { luc: fmt(v.decided_at) })}</Notice>
              )}
              {v.status === "revoked" && (
                <Notice tone="info">{tx("Anh/chị đã rút lại đồng ý. Điểm của em không còn được lưu và em không còn ở bảng xếp hạng.")}</Notice>
              )}
              {v.status === "granted" && (
                <div className="grid gap-3">
                  <Notice tone="safe" title={tx("Đã đồng ý")}>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="size-5" aria-hidden /> {tx("Anh/chị đã đồng ý lúc {luc}. Cảm ơn anh/chị!", { luc: fmt(v.decided_at) })}
                    </span>
                  </Notice>
                  <p className="text-sm">{tx("Muốn rút lại đồng ý bất cứ lúc nào: mở lại đường dẫn trong thư và bấm nút dưới đây.")}</p>
                  <div>
                    <Button
                      variant="secondary"
                      loading={busy}
                      onClick={() =>
                        window.confirm(tx("Rút lại đồng ý? Điểm của em sẽ không còn được lưu và em rời khỏi bảng xếp hạng.")) &&
                        void act(() => consentRevoke(token))
                      }
                    >
                      {tx("Rút lại đồng ý")}
                    </Button>
                  </div>
                </div>
              )}
              {error && <Notice tone="warn">{tx(error)}</Notice>}
            </section>
            <p className="text-sm text-muted">{tx("Anh/chị không biết tài khoản này? Hãy bỏ qua – tài khoản sẽ không được lưu điểm.")}</p>
          </>
        )}
      </Container>
    </>
  );
}
