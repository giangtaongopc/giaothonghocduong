// Lần đăng nhập đầu của học sinh: đặt biệt danh + đổi mật khẩu thầy cô phát (bắt buộc trước khi dùng web).
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { ShieldCheck } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { PasswordInput } from "@/components/PasswordInput";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { ApiError, completeFirstLogin } from "@/lib/api";
import { displayNameSchema, firstError, studentPasswordSchema } from "@/lib/schemas";
import { useTx } from "@/i18n/tx";

export default function FirstLogin() {
  const { user, profile, loading, refreshProfile, signOut } = useAuth();
  const tx = useTx("trangPhu");
  const navigate = useNavigate();
  const [name, setName] = useState(() => (profile && !profile.display_name.startsWith("Học sinh ") ? profile.display_name : ""));
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [consent, setConsent] = useState(false);
  const [passwordDone, setPasswordDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/dang-nhap" replace />;
  if (!profile) return <Spinner />;
  if (!profile.must_change_password) return <Navigate to="/choi" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const n = displayNameSchema.safeParse(name);
    if (!n.success) return setError(firstError(n.error));
    if (!passwordDone) {
      const p = studentPasswordSchema.safeParse(password);
      if (!p.success) return setError(firstError(p.error));
      if (password !== password2) return setError("Hai lần nhập mật khẩu chưa giống nhau.");
    }
    if (!consent) return setError("Cần có sự đồng ý của bố mẹ hoặc thầy cô.");
    if (!supabase) return;
    setBusy(true);
    try {
      if (!passwordDone) {
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) {
          if (err.code === "same_password") return setError("Mật khẩu mới phải khác mật khẩu thầy cô phát.");
          if (err.code === "weak_password") return setError("Mật khẩu quá yếu, chọn mật khẩu dài hơn nhé.");
          return setError("Chưa đổi được mật khẩu, thử lại nhé.");
        }
        setPasswordDone(true); // lỡ bước sau lỗi thì bấm lại không phải đổi mật khẩu lần nữa
      }
      await completeFirstLogin(n.data);
      await refreshProfile();
      navigate("/choi", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Có lỗi xảy ra, thử lại nhé.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title={tx("Chào mừng em!")} intro={tx("Lần đầu đăng nhập: em chọn biệt danh và đặt mật khẩu của riêng mình.")} />
      <Container className="max-w-xl py-10">
        <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
          <div className="flex items-center gap-3">
            <Mascot mood="smile" className="h-20 w-auto" />
            <div>
              <p className="text-sm text-muted">{tx("Mã học sinh của em")}</p>
              <p className="font-mono text-xl font-bold">{profile.login_code}</p>
              {profile.class_name && <p className="text-sm text-muted">{tx("Lớp {lop}", { lop: profile.class_name })}</p>}
            </div>
          </div>
          <label>
            <span className="mb-1 block font-bold">{tx("Biệt danh")}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              autoComplete="nickname"
              className="min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4"
              placeholder={tx("VD: Mèo Vàng")}
            />
            <span className="mt-1 block text-sm text-muted">{tx("Hiện trên bảng xếp hạng. Đừng dùng họ tên thật.")}</span>
          </label>
          {passwordDone ? (
            <Notice tone="safe">{tx("Đã đổi mật khẩu. Bấm “Bắt đầu” để lưu biệt danh.")}</Notice>
          ) : (
            <>
              <PasswordInput
                label={tx("Mật khẩu mới")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                maxLength={72}
                hint={tx("Ít nhất 8 ký tự, khác mật khẩu thầy cô phát. Đừng cho bạn khác biết.")}
              />
              <PasswordInput
                label={tx("Nhập lại mật khẩu mới")}
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                autoComplete="new-password"
                maxLength={72}
              />
            </>
          )}
          <label className="flex items-start gap-3 rounded-2xl bg-cream p-4">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#1F2A44]" />
            <span>
              {tx("Bố/mẹ hoặc thầy cô đã đồng ý cho em tham gia. Em đã đọc")}{" "}
              <Link to="/quyen-rieng-tu" className="font-bold underline underline-offset-4">
                {tx("cách website giữ thông tin của em")}
              </Link>
              .
            </span>
          </label>
          {error && <Notice tone="warn">{tx(error)}</Notice>}
          <Button type="submit" size="lg" loading={busy}>
            <ShieldCheck className="size-5" aria-hidden /> {tx("Bắt đầu")}
          </Button>
          <button
            type="button"
            className="min-h-11 text-sm font-bold text-muted underline underline-offset-4"
            onClick={async () => {
              await signOut();
              navigate("/", { replace: true });
            }}
          >
            {tx("Không phải em? Đăng xuất")}
          </button>
        </form>
      </Container>
    </>
  );
}
