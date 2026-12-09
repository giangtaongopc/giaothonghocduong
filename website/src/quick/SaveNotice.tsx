// Thông báo lưu điểm ở các màn hình Chơi nhanh (đặc tả 3.2): chưa đăng nhập → "điểm sẽ không được lưu" + nút Đăng nhập
// (đăng nhập xong quay lại đúng trang); đăng nhập nhưng tài khoản chưa hoàn tất → nhắc vào Hồ sơ.
import { Link, useLocation } from "react-router";
import { LogIn } from "lucide-react";
import { Notice } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { useTx } from "@/i18n/tx";

export function SaveNotice({ compact = false }: { compact?: boolean }) {
  const { user, account, loading } = useAuth();
  const { pathname, search } = useLocation();
  const tx = useTx("choiNhanh");
  if (loading || isDemoMode) return null;
  if (!user) {
    return (
      <Notice tone="warn">
        <span className={compact ? "text-sm" : ""}>
          <strong>{tx("Bạn chưa đăng nhập – điểm sẽ không được lưu.")}</strong>{" "}
          <Link
            to={`/dang-nhap?from=${encodeURIComponent(pathname + search)}`}
            className="inline-flex items-center gap-1 font-bold underline underline-offset-4"
          >
            <LogIn className="size-4" aria-hidden /> {tx("Đăng nhập")}
          </Link>
        </span>
      </Notice>
    );
  }
  if (account && !account.can_save) {
    return (
      <Notice tone="warn">
        <span className={compact ? "text-sm" : ""}>
          {tx("Điểm chưa được lưu vì tài khoản chưa hoàn tất.")}{" "}
          <Link to="/ho-so" className="font-bold underline underline-offset-4">
            {tx("Xem cần làm gì")}
          </Link>
        </span>
      </Notice>
    );
  }
  return null;
}
