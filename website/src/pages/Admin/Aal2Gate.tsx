// Cổng ĐĂNG NHẬP 2 LỚP cho các trang quản trị có số liệu học sinh / sửa nội dung (Sa hình, Thống kê tình huống, Nội dung
// tình huống): phiên chưa qua bước mã 6 số (TOTP) → hiện ô nhập mã (hoặc hướng dẫn cài ứng dụng xác thực lần đầu) thay vì
// báo lỗi "Cần đăng nhập 2 lớp". SECURITY: chỉ để dẫn đường – hàm SQL vẫn tự kiểm tra quyền + aal2 (contest_require).
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { getMfaState } from "@/lib/mfa";
import { MfaPanel } from "./contest/ContestGate";

export function Aal2Gate({ title, children }: { title: string; children: ReactNode }) {
  const [aal2, setAal2] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setAal2((await getMfaState()).aal2);
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không kiểm tra được xác thực 2 lớp.");
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <Notice tone="warn">{error}</Notice>;
  if (aal2 === null) return <Spinner />;
  if (!aal2)
    return (
      <div className="grid gap-4">
        <h1 className="text-2xl md:text-3xl">{title}</h1>
        <p className="max-w-2xl text-muted">Trang này có số liệu học sinh / sửa nội dung nên cần thêm bước đăng nhập 2 lớp: nhập mã 6 số trong ứng dụng xác thực trên điện thoại.</p>
        <MfaPanel onDone={load} />
      </div>
    );
  return <>{children}</>;
}
