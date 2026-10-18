// Cổng vào kho đề thi đấu / nhật ký hệ thống: kiểm tra quyền và ĐĂNG NHẬP 2 LỚP (TOTP) – đặc tả mục 11.8.
// Chưa có ứng dụng xác thực → hiện mã QR để thêm; đã có → nhập mã 6 số. Xong thì phiên được nâng lên 2 lớp (aal2).
// SECURITY: chỉ để dẫn đường – mọi hàm SQL tự kiểm tra quyền + aal2 (contest_require).

import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { getContestAccess, type ContestAdminAccess } from "@/lib/contestApi";
import { getMfaState, startTotpEnrollment, verifyTotp, type TotpEnrollment } from "@/lib/mfa";

const ContestAccessContext = createContext<ContestAdminAccess | null>(null);

export function useContestAccess(): ContestAdminAccess {
  const ctx = useContext(ContestAccessContext);
  if (!ctx) throw new Error("useContestAccess phải nằm trong ContestGate");
  return ctx;
}

type Need = "bank" | "audit";

export function ContestGate({ need, children }: { need: Need; children: ReactNode }) {
  const [access, setAccess] = useState<ContestAdminAccess | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setAccess(await getContestAccess());
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không kiểm tra được quyền.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!access) return <Spinner />;
  const allowed = need === "bank" ? access.can_bank || access.can_review : access.can_audit;
  if (!allowed) {
    return (
      <Notice tone="warn" title="Chưa được cấp quyền">
        {need === "bank"
          ? "Mục này cần quyền “Kho đề thi đấu” hoặc “Duyệt nội dung thi đấu”. Nhờ quản trị cao nhất bật ở mục “Quản trị viên”."
          : "Mục này cần quyền “Xem nhật ký hệ thống”. Nhờ quản trị cao nhất bật ở mục “Quản trị viên”."}
      </Notice>
    );
  }
  if (!access.aal2) return <MfaPanel onDone={load} />;
  return <ContestAccessContext.Provider value={access}>{children}</ContestAccessContext.Provider>;
}

export function MfaPanel({ onDone }: { onDone: () => Promise<void> }) {
  const [factorId, setFactorId] = useState<string | null | undefined>(undefined);
  const [enroll, setEnroll] = useState<TotpEnrollment | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMfaState()
      .then((s) => setFactorId(s.factorId))
      .catch((e: Error) => setError(e.message));
  }, []);

  async function begin() {
    setBusy(true);
    setError(null);
    try {
      setEnroll(await startTotpEnrollment());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa bắt đầu được.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const id = enroll?.factorId ?? factorId;
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      await verifyTotp(id, code);
      await onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chưa xác thực được.");
      setCode("");
    } finally {
      setBusy(false);
    }
  }

  if (factorId === undefined && !error) return <Spinner label="Đang kiểm tra xác thực 2 lớp…" />;

  const codeForm = (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1">
        <span className="font-bold">Mã 6 số trên ứng dụng</span>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          className="min-h-12 w-40 rounded-2xl border-2 border-line bg-white px-4 text-center text-2xl font-bold tracking-widest tabular-nums"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          autoFocus
        />
      </label>
      <Button type="submit" loading={busy}>
        Xác nhận
      </Button>
    </form>
  );

  return (
    <section className="card grid max-w-2xl gap-4 p-5 md:p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <ShieldCheck className="size-6 text-safe-ink" aria-hidden /> Xác thực 2 lớp
      </h2>
      <p className="text-muted">
        Kho đề và nhật ký chứa đáp án, dữ liệu trận thi nên cần thêm một lớp bảo vệ: mã 6 số đổi mỗi 30 giây trên ứng dụng
        xác thực (Google Authenticator, Microsoft Authenticator…) của điện thoại bạn.
      </p>
      {factorId && !enroll ? (
        codeForm
      ) : enroll ? (
        <div className="grid gap-4 md:grid-cols-[200px_1fr] md:items-start">
          <img src={enroll.qr} alt="Mã QR để thêm vào ứng dụng xác thực" className="size-[200px] rounded-2xl border-2 border-line bg-white p-2" />
          <div className="grid gap-3">
            <ol className="list-decimal space-y-1 pl-5">
              <li>Mở ứng dụng xác thực trên điện thoại → thêm tài khoản → quét mã QR bên cạnh.</li>
              <li>
                Không quét được thì nhập tay mã: <code className="rounded bg-cream px-2 py-0.5 break-all select-all">{enroll.secret}</code>
              </li>
              <li>Nhập mã 6 số ứng dụng hiện ra.</li>
            </ol>
            {codeForm}
          </div>
        </div>
      ) : (
        <div className="grid justify-items-start gap-2">
          <p>Tài khoản này chưa bật xác thực 2 lớp.</p>
          <Button onClick={() => void begin()} loading={busy}>
            Bật xác thực 2 lớp
          </Button>
        </div>
      )}
      {error && <Notice tone="danger">{error}</Notice>}
      <p className="text-sm text-muted">Mất điện thoại? Nhờ quản trị cao nhất gỡ xác thực 2 lớp cho tài khoản trong Supabase → Authentication.</p>
    </section>
  );
}
