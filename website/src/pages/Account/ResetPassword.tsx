// Đặt lại mật khẩu (thầy cô / quản trị) – mở từ nút trong email "Quên mật khẩu".
// Supabase đăng nhập tạm bằng đường dẫn khôi phục; trang này cho đặt mật khẩu mới.
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { KeyRound } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { PasswordInput } from "@/components/PasswordInput";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { isAdminRole } from "@/lib/api";
import { firstError, staffPasswordSchema } from "@/lib/schemas";
import { useTx } from "@/i18n/tx";

export default function ResetPassword() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const tx = useTx("trangPhu");
  // Đường dẫn hết hạn / đã dùng: Supabase trả lỗi trên URL (#error=...)
  const linkError = useMemo(() => new URLSearchParams(window.location.hash.slice(1)).get("error_code"), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const p = staffPasswordSchema.safeParse(password);
    if (!p.success) return setError(firstError(p.error));
    if (password !== password2) return setError("Hai lần nhập mật khẩu chưa giống nhau.");
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      if (err.code === "same_password") return setError("Mật khẩu mới phải khác mật khẩu cũ.");
      if (err.code === "weak_password") return setError("Mật khẩu quá yếu, chọn mật khẩu dài hơn.");
      return setError("Chưa đặt được mật khẩu. Đường dẫn có thể đã hết hạn – gửi lại email nhé.");
    }
    setDone(true);
  }

  let body;
  if (loading) body = <Spinner />;
  else if (!user)
    body = (
      <div className="card grid justify-items-start gap-4 p-6">
        <Notice tone="warn" title={linkError ? tx("Đường dẫn đã hết hạn hoặc đã được dùng") : tx("Chưa mở từ email")}>
          {tx("Mỗi đường dẫn đặt lại mật khẩu chỉ dùng được một lần, trong ít phút. Thầy cô gửi lại email ở trang đăng nhập.")}
        </Notice>
        <LinkButton to="/dang-nhap?tab=teacher">{tx("Về trang đăng nhập")}</LinkButton>
      </div>
    );
  else if (done)
    body = (
      <div className="card grid justify-items-start gap-4 p-6">
        <Notice tone="safe" title={tx("Đã đặt mật khẩu mới")}>
          {tx("Từ giờ thầy cô đăng nhập bằng email và mật khẩu này.")}
        </Notice>
        <Button onClick={() => navigate(isAdminRole(profile?.role) ? "/admin" : profile?.role === "teacher" ? "/giao-vien" : "/ho-so", { replace: true })}>
          {tx("Tiếp tục")}
        </Button>
      </div>
    );
  else
    body = (
      <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
        <p className="text-muted">{tx("Tài khoản: {email}", { email: user.email ?? "" })}</p>
        <PasswordInput
          label={tx("Mật khẩu mới")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          maxLength={72}
          hint={tx("Ít nhất 10 ký tự, có cả chữ và số.")}
        />
        <PasswordInput
          label={tx("Nhập lại mật khẩu mới")}
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
          autoComplete="new-password"
          maxLength={72}
        />
        {error && <Notice tone="warn">{tx(error)}</Notice>}
        <Button type="submit" size="lg" loading={busy}>
          <KeyRound className="size-5" aria-hidden /> {tx("Lưu mật khẩu mới")}
        </Button>
      </form>
    );

  return (
    <>
      <PageHeader title={tx("Đặt lại mật khẩu")} intro={tx("Chọn mật khẩu mới cho tài khoản thầy cô.")} />
      <Container className="max-w-xl py-10">{body}</Container>
    </>
  );
}
