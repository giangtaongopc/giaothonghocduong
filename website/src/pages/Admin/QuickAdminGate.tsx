// Cổng vào trang Người dùng / Thống kê Chơi nhanh: cần quyền "users" / "stats" + ĐĂNG NHẬP 2 LỚP (TOTP) – đặc tả mục 10.
// SECURITY: chỉ để dẫn đường – mọi hàm SQL tự kiểm tra quyền + aal2 (contest_require) và ghi nhật ký.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminMyAccess } from "@/lib/adminUsersApi";
import { MfaPanel } from "./contest/ContestGate";

export function QuickAdminGate({ need, children }: { need: "users" | "stats"; children: ReactNode }) {
  const [access, setAccess] = useState<{ aal2: boolean; users: boolean; stats: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setAccess(await adminMyAccess());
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
  if (!access[need]) {
    return (
      <Notice tone="warn" title="Chưa được cấp quyền">
        Mục này cần quyền “{need === "users" ? "Quản trị người dùng" : "Thống kê Chơi nhanh"}”. Nhờ quản trị cao nhất bật ở mục “Quản trị viên”.
      </Notice>
    );
  }
  if (!access.aal2) return <MfaPanel onDone={load} />;
  return <>{children}</>;
}
