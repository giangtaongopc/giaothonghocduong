// GIẤY ĐỒNG Ý CHỤP & ĐĂNG ẢNH (chỉ quản trị 2 lớp) – Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15: Điều 9 (đồng ý theo từng mục
// đích, kiểm chứng được), Điều 10 (rút lại), Điều 24 khoản 2 (trẻ em từ đủ 07 tuổi: cần đồng ý của trẻ VÀ người đại diện
// theo pháp luật); Nghị định 356/2025/NĐ-CP Điều 6 (lưu trữ sự đồng ý). Rút lại → album / ảnh gắn giấy tự ẩn ngay.
// Bản giấy có chữ ký lưu tại trường; ở đây ghi thông tin + ghi chú nơi lưu (chưa tải ảnh chụp giấy lên – giấy có họ tên, chữ ký).
import { useCallback, useEffect, useState } from "react";
import { Button, Notice, Spinner } from "@/components/ui";
import { listConsents, revokeConsent, saveConsent, type Consent } from "@/activity/adminApi";
import { errText, field, useBoot } from "./widgets";

const today = () => new Date().toISOString().slice(0, 10);

export function ConsentsTab() {
  const { boot, reload } = useBoot();
  const [rows, setRows] = useState<Consent[] | null>(null);
  const [f, setF] = useState<Partial<Consent> | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      listConsents()
        .then(setRows)
        .catch((e) => setErr(errText(e))),
    [],
  );
  useEffect(() => void load(), [load]);

  const save = async () => {
    if (!f) return;
    setErr(null);
    if (!f.school_id) return setErr("Chọn trường.");
    if ((f.event_name ?? "").trim().length < 3) return setErr("Ghi tên sự kiện.");
    if ((f.purpose ?? "").trim().length < 10) return setErr("Ghi rõ mục đích (Luật 91/2025 Điều 9: đồng ý cho từng mục đích).");
    setBusy(true);
    try {
      await saveConsent({
        ...f,
        event_name: f.event_name?.trim(),
        purpose: f.purpose?.trim(),
        note: f.note?.trim() || null,
        valid_until: f.valid_until || null,
      });
      setF(null);
      await Promise.all([load(), reload()]);
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (c: Consent) => {
    const reason = window.prompt(`Rút lại đồng ý “${c.event_name}”? Mọi album và ảnh gắn giấy này sẽ bị ẩn ngay.\nLý do:`)?.trim();
    if (!reason) return;
    try {
      await revokeConsent(c.id, reason);
      await Promise.all([load(), reload()]);
    } catch (e) {
      setErr(errText(e));
    }
  };

  const school = (id: string) => boot.schools.find((s) => s.id === id)?.name ?? "—";
  return (
    <div className="grid gap-4">
      <Notice tone="info" title="Khi nào cần giấy đồng ý?">
        Ảnh có học sinh nhìn rõ mặt chỉ được đăng khi có đồng ý của <b>phụ huynh</b> và của <b>chính học sinh</b> (từ đủ 7 tuổi) – Luật Bảo vệ dữ liệu cá nhân
        91/2025/QH15, Điều 24 khoản 2. Bản giấy có chữ ký lưu tại trường; ở đây ghi lại để hệ thống kiểm tra trước khi đăng.
      </Notice>
      {!f && (
        <Button
          type="button"
          className="justify-self-start"
          onClick={() =>
            setF({
              method: "paper_signed",
              guardian_consent: false,
              child_consent: false,
              granted_on: today(),
              purpose: "Chụp ảnh buổi hoạt động và đăng lên website giaothonghocduong.com (trang Hoạt động) để tuyên truyền an toàn giao thông.",
            })
          }
        >
          Ghi nhận giấy đồng ý mới
        </Button>
      )}
      {err && <Notice tone="warn">{err}</Notice>}
      {f && (
        <div className="grid gap-2 rounded-2xl border-2 border-primary bg-white p-4 md:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="font-bold">Trường</span>
            <select className={field} value={f.school_id ?? ""} onChange={(e) => setF({ ...f, school_id: e.target.value })}>
              <option value="">– Chọn trường –</option>
              {boot.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-bold">Sự kiện</span>
            <input
              className={field}
              maxLength={160}
              placeholder="VD: Buổi trải nghiệm điểm mù xe tải 20/11/2026"
              value={f.event_name ?? ""}
              onChange={(e) => setF({ ...f, event_name: e.target.value })}
            />
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">
            <span className="font-bold">Mục đích ghi trên giấy</span>
            <textarea className={field} rows={2} maxLength={1000} value={f.purpose ?? ""} onChange={(e) => setF({ ...f, purpose: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-bold">Hình thức</span>
            <select className={field} value={f.method} onChange={(e) => setF({ ...f, method: e.target.value as Consent["method"] })}>
              <option value="paper_signed">Giấy có chữ ký</option>
              <option value="online">Trực tuyến (biểu mẫu có xác nhận)</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-sm">
              <span className="font-bold">Ngày ký</span>
              <input type="date" className={field} value={f.granted_on ?? ""} onChange={(e) => setF({ ...f, granted_on: e.target.value })} />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-bold">Hết hạn (tuỳ chọn)</span>
              <input type="date" className={field} value={f.valid_until ?? ""} onChange={(e) => setF({ ...f, valid_until: e.target.value })} />
            </label>
          </div>
          {/* SECURITY: không tích sẵn – NĐ 356/2025 Điều 6 khoản 3 cấm mặc định đồng ý */}
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5"
              checked={!!f.guardian_consent}
              onChange={(e) => setF({ ...f, guardian_consent: e.target.checked })}
            />
            <span>
              Có chữ ký / xác nhận đồng ý của <b>phụ huynh</b> (người đại diện theo pháp luật)
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1 size-5" checked={!!f.child_consent} onChange={(e) => setF({ ...f, child_consent: e.target.checked })} />
            <span>
              Có đồng ý của <b>học sinh</b> (bắt buộc với học sinh từ đủ 7 tuổi)
            </span>
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">
            <span className="font-bold">Ghi chú (nơi lưu bản giấy, số học sinh tham gia… – không ghi họ tên học sinh)</span>
            <input className={field} maxLength={1000} value={f.note ?? ""} onChange={(e) => setF({ ...f, note: e.target.value })} />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <Button type="button" loading={busy} onClick={() => void save()}>
              Lưu
            </Button>
            <Button type="button" variant="secondary" onClick={() => setF(null)}>
              Huỷ
            </Button>
          </div>
        </div>
      )}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-muted">Chưa có giấy đồng ý nào.</p>
      ) : (
        <ul className="grid gap-2">
          {rows.map((c) => {
            const expired = c.valid_until && c.valid_until < today();
            const valid = !c.revoked_at && !expired && c.guardian_consent && c.child_consent;
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white p-3">
                <span>
                  <b>{c.event_name}</b> · {school(c.school_id)}
                  <span className="block text-sm text-muted">
                    {c.method === "paper_signed" ? "Giấy có chữ ký" : "Trực tuyến"} · ký {new Date(c.granted_on).toLocaleDateString("vi-VN")}
                    {c.valid_until && ` · hạn ${new Date(c.valid_until).toLocaleDateString("vi-VN")}`} · phụ huynh {c.guardian_consent ? "✓" : "✗"} · học sinh{" "}
                    {c.child_consent ? "✓" : "✗"}
                  </span>
                  {c.revoked_at && (
                    <span className="block text-sm text-danger-ink">
                      Đã rút lại {new Date(c.revoked_at).toLocaleDateString("vi-VN")}: {c.revoked_reason}
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${valid ? "bg-safe-soft text-safe-ink" : "bg-danger-soft text-danger-ink"}`}>
                    {valid ? "Còn hiệu lực" : c.revoked_at ? "Đã rút lại" : expired ? "Hết hạn" : "Thiếu đồng ý"}
                  </span>
                  {!c.revoked_at && (
                    <>
                      <Button type="button" variant="secondary" onClick={() => setF(c)}>
                        Sửa
                      </Button>
                      <Button type="button" variant="secondary" onClick={() => void revoke(c)}>
                        Rút lại
                      </Button>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
