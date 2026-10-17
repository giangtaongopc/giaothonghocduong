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

function readToken(): string {
  const t = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("t") ?? "";
  return /^[0-9a-f]{64}$/.test(t) ? t : "";
}

const fmt = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("vi-VN") : "");

export default function ParentConsent() {
  const [token] = useState(readToken);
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
      <PageHeader title="Bố mẹ xác nhận" intro={`Trang dành cho bố mẹ / người giám hộ của học sinh dùng ${SITE.name}.`} />
      <Container className="grid max-w-2xl gap-5 py-10">
        {!token || (v && !v.ok) ? (
          <Notice tone="warn" title="Đường dẫn không hợp lệ">
            Đường dẫn sai, đã hết hạn hoặc đã được thay bằng thư mới. Nếu cần, nhờ em mở trang Hồ sơ và bấm “Gửi lại”.
          </Notice>
        ) : !v ? (
          error ? <Notice tone="warn">{error}</Notice> : <Spinner />
        ) : (
          <>
            <section className="card grid gap-4 p-6">
              <div className="flex items-center gap-4">
                <Avatar id={v.avatar_id} size={72} />
                <div>
                  <p className="text-sm text-muted">Tài khoản xin phép</p>
                  <p className="text-2xl font-black">{v.nickname}</p>
                  <p className="text-sm text-muted">Thư gửi tới {v.parent_email} lúc {fmt(v.requested_at)}</p>
                </div>
              </div>
              <div className="grid gap-2 rounded-2xl bg-cream p-4">
                <p className="font-bold">Nếu anh/chị đồng ý, website sẽ:</p>
                <ul className="list-disc pl-5">
                  <li>Lưu điểm các lượt chơi của em và cấp chứng nhận khi em đạt.</li>
                  <li>Hiện biệt danh, ảnh đại diện (hình có sẵn), tỉnh/thành và điểm của em trên bảng xếp hạng.</li>
                  <li>Giữ email của anh/chị, thời điểm đồng ý và phiên bản chính sách ({v.policy_version}) làm bằng chứng.</li>
                </ul>
                <p className="text-sm">
                  Website không hiện email, năm sinh của em; không quảng cáo; không thu họ tên, số điện thoại, ảnh. Chi tiết:{" "}
                  <Link to="/quyen-rieng-tu" className="font-bold underline underline-offset-4">
                    Chính sách dữ liệu
                  </Link>{" "}
                  ·{" "}
                  <Link to="/dieu-khoan" className="font-bold underline underline-offset-4">
                    Điều khoản
                  </Link>
                  .
                </p>
                <p className="text-sm">Dù anh/chị chưa đồng ý, em vẫn học và chơi được bình thường – chỉ là điểm không được lưu.</p>
              </div>

              {v.status === "pending" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button size="lg" loading={busy} onClick={() => void act(() => consentDecide(token, true))}>
                    <CircleCheck className="size-5" aria-hidden /> Đồng ý
                  </Button>
                  <Button size="lg" variant="secondary" disabled={busy} onClick={() => void act(() => consentDecide(token, false))}>
                    <CircleX className="size-5" aria-hidden /> Không đồng ý
                  </Button>
                  <p className="text-sm text-muted sm:col-span-2">Đường dẫn dùng được tới {fmt(v.expires_at)}.</p>
                </div>
              )}
              {v.status === "expired" && <Notice tone="warn">Đường dẫn đã hết hạn. Nhờ em gửi lại thư từ trang Hồ sơ.</Notice>}
              {v.status === "declined" && <Notice tone="info">Anh/chị đã chọn KHÔNG đồng ý ({fmt(v.decided_at)}). Điểm của em sẽ không được lưu.</Notice>}
              {v.status === "revoked" && <Notice tone="info">Anh/chị đã rút lại đồng ý. Điểm của em không còn được lưu và em không còn ở bảng xếp hạng.</Notice>}
              {v.status === "granted" && (
                <div className="grid gap-3">
                  <Notice tone="safe" title="Đã đồng ý">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="size-5" aria-hidden /> Anh/chị đã đồng ý lúc {fmt(v.decided_at)}. Cảm ơn anh/chị!
                    </span>
                  </Notice>
                  <p className="text-sm">Muốn rút lại đồng ý bất cứ lúc nào: mở lại đường dẫn trong thư và bấm nút dưới đây.</p>
                  <div>
                    <Button
                      variant="secondary"
                      loading={busy}
                      onClick={() => window.confirm("Rút lại đồng ý? Điểm của em sẽ không còn được lưu và em rời khỏi bảng xếp hạng.") && void act(() => consentRevoke(token))}
                    >
                      Rút lại đồng ý
                    </Button>
                  </div>
                </div>
              )}
              {error && <Notice tone="warn">{error}</Notice>}
            </section>
            <p className="text-sm text-muted">Anh/chị không biết tài khoản này? Hãy bỏ qua – tài khoản sẽ không được lưu điểm.</p>
          </>
        )}
      </Container>
    </>
  );
}
