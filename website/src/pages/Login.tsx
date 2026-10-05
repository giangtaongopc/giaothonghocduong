// Đăng nhập.
// - Học sinh: mã học sinh + mật khẩu do thầy cô phát (lần đầu bắt đổi mật khẩu). Không đăng nhập vẫn chơi được, chỉ không lưu điểm.
// - Thầy cô / quản trị: email + mật khẩu, hoặc nhận đường dẫn đăng nhập qua email (tự chọn).
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { GraduationCap, KeyRound, Mail, UserRound } from "lucide-react";
import type { AuthError } from "@supabase/supabase-js";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { PasswordInput } from "@/components/PasswordInput";
import { Turnstile, captchaEnabled } from "@/components/Turnstile";
import { supabase, isDemoMode } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { getMyProfile, isAdminRole, type Profile } from "@/lib/api";
import { emailSchema, firstError, staffPasswordSchema } from "@/lib/schemas";
import { parseLoginCode } from "@/lib/studentCode";

const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";

/** Chỉ cho phép quay lại đường dẫn nội bộ (chống open redirect). */
function safeFrom(v: string | null): string | null {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : null;
}

/** Sau khi đăng nhập: học sinh mới → đổi mật khẩu; chưa có hồ sơ → hồ sơ; còn lại theo vai trò. */
function destinationFor(profile: Profile | null, from: string | null): string {
  if (!profile) return "/ho-so";
  if (profile.must_change_password) return "/doi-mat-khau";
  if (from) return from;
  if (isAdminRole(profile.role)) return "/admin";
  if (profile.role === "teacher") return "/giao-vien";
  return "/choi";
}

function authMessage(err: AuthError, who: "student" | "staff"): string {
  const code = err.code ?? "";
  if (code === "invalid_credentials")
    return who === "student" ? "Mã học sinh hoặc mật khẩu chưa đúng. Quên mật khẩu thì nhờ thầy cô cấp lại nhé." : "Email hoặc mật khẩu chưa đúng.";
  if (code === "user_banned") return "Tài khoản này đã bị khoá (chuyển trường hoặc hết năm học). Hỏi thầy cô mã mới nhé.";
  if (code === "email_not_confirmed") return "Email chưa được xác nhận. Thầy cô mở email xác nhận rồi bấm vào nút trong thư.";
  if (code.startsWith("captcha")) return "Xác minh “không phải người máy” chưa đạt, thử lại nhé.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "Thử quá nhiều lần, đợi vài phút rồi thử lại nhé.";
  if (code === "weak_password") return "Mật khẩu quá yếu, chọn mật khẩu dài hơn.";
  return "Chưa đăng nhập được, thử lại sau ít phút.";
}

export default function Login() {
  const [params] = useSearchParams();
  const from = safeFrom(params.get("from"));
  const [tab, setTab] = useState<"student" | "teacher">(params.get("tab") === "teacher" ? "teacher" : "student");
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  // Đã đăng nhập sẵn → chuyển đi luôn
  useEffect(() => {
    if (!loading && user && profile) navigate(destinationFor(profile, from), { replace: true });
  }, [loading, user, profile, from, navigate]);

  const goAfterLogin = useCallback(
    async (uid: string) => {
      const p = await getMyProfile(uid).catch(() => null);
      navigate(destinationFor(p, from), { replace: true });
    },
    [from, navigate],
  );

  return (
    <>
      <PageHeader title="Đăng nhập" intro="Đăng nhập để lưu điểm, lên bảng xếp hạng và nhận chứng nhận hàng tuần." />
      <Container className="max-w-xl py-10">
        {isDemoMode ? (
          <Notice tone="info" title="Chế độ demo">
            Website chưa kết nối máy chủ nên chưa đăng nhập được. Bạn vẫn có thể học và chơi đầy đủ.
          </Notice>
        ) : (
          <>
            <div role="tablist" aria-label="Loại tài khoản" className="mb-6 grid grid-cols-2 gap-2 rounded-full bg-cream p-1.5">
              {(
                [
                  ["student", "Học sinh", UserRound],
                  ["teacher", "Thầy cô", GraduationCap],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full font-bold ${tab === key ? "bg-white shadow" : "text-muted"}`}
                >
                  <Icon className="size-5" aria-hidden /> {label}
                </button>
              ))}
            </div>
            {tab === "student" ? <StudentForm onLoggedIn={goAfterLogin} /> : <TeacherForm from={from} onLoggedIn={goAfterLogin} />}
          </>
        )}
      </Container>
    </>
  );
}

function useCaptcha() {
  const [token, setToken] = useState<string | null>(null);
  const [key, setKey] = useState(0);
  const onToken = useCallback((t: string | null) => setToken(t), []);
  return {
    token,
    missing: captchaEnabled && !token,
    widget: <Turnstile key={key} onToken={onToken} />,
    /** Token chỉ dùng được 1 lần → sau mỗi lần gửi phải lấy token mới. */
    reset: () => {
      setToken(null);
      setKey((k) => k + 1);
    },
  };
}

function StudentForm({ onLoggedIn }: { onLoggedIn: (uid: string) => Promise<void> }) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const captcha = useCaptcha();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = parseLoginCode(code);
    if (!parsed) return setError("Mã học sinh chưa đúng dạng. Ví dụ: HN-ND-7A2-05.");
    if (!password) return setError("Nhập mật khẩu thầy cô phát nhé.");
    if (captcha.missing) return setError("Bạn đợi ô xác minh “không phải người máy” hiện dấu tích nhé.");
    if (!supabase) return;
    setBusy(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({
      email: parsed.email,
      password,
      options: { captchaToken: captcha.token ?? undefined },
    });
    captcha.reset();
    if (err || !data.user) {
      setBusy(false);
      return setError(err ? authMessage(err, "student") : "Chưa đăng nhập được.");
    }
    await onLoggedIn(data.user.id);
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
      <div className="flex items-center gap-3">
        <Mascot mood="smile" className="h-20 w-auto" />
        <p className="text-muted">Dùng mã học sinh và mật khẩu thầy cô phát. Lần đầu đăng nhập, em sẽ tự đặt mật khẩu mới.</p>
      </div>
      <label>
        <span className="mb-1 block font-bold">Mã học sinh</span>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={20}
          autoComplete="username"
          autoCapitalize="characters"
          spellCheck={false}
          className={`${input} font-mono text-lg tracking-wide uppercase`}
          placeholder="HN-ND-7A2-05"
        />
      </label>
      <PasswordInput label="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} />
      {captcha.widget}
      {error && <Notice tone="warn">{error}</Notice>}
      <Button type="submit" size="lg" loading={busy}>
        <KeyRound className="size-5" aria-hidden /> Đăng nhập
      </Button>
      <div className="rounded-2xl bg-cream p-4 text-sm">
        <p>
          <strong>Chưa có mã?</strong> Thầy cô chủ nhiệm sẽ phát mã học sinh và mật khẩu. Quên mật khẩu thì nhờ thầy cô cấp lại.
        </p>
        <p className="mt-2">
          Không đăng nhập vẫn{" "}
          <Link to="/choi" className="font-bold underline underline-offset-4">
            chơi được
          </Link>{" "}
          – chỉ là điểm không được lưu.
        </p>
      </div>
    </form>
  );
}

type TeacherMode = "password" | "magic" | "signup" | "forgot";

function TeacherForm({ from, onLoggedIn }: { from: string | null; onLoggedIn: (uid: string) => Promise<void> }) {
  const [mode, setMode] = useState<TeacherMode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<null | { title: string; text: string }>(null);
  const [error, setError] = useState<string | null>(null);
  const captcha = useCaptcha();

  function switchMode(m: TeacherMode) {
    setMode(m);
    setError(null);
    setPassword("");
    setPassword2("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) return setError(firstError(parsedEmail.error));
    if (mode === "password" && !password) return setError("Nhập mật khẩu.");
    if (mode === "signup") {
      const p = staffPasswordSchema.safeParse(password);
      if (!p.success) return setError(firstError(p.error));
      if (password !== password2) return setError("Hai lần nhập mật khẩu chưa giống nhau.");
    }
    if (captcha.missing) return setError("Thầy cô đợi ô xác minh hiện dấu tích nhé.");
    if (!supabase) return;

    const origin = window.location.origin;
    const captchaToken = captcha.token ?? undefined;
    setBusy(true);
    try {
      if (mode === "password") {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email: parsedEmail.data, password, options: { captchaToken } });
        if (err || !data.user) return setError(err ? authMessage(err, "staff") : "Chưa đăng nhập được.");
        await onLoggedIn(data.user.id);
      } else if (mode === "magic") {
        // Sau khi bấm link trong email: về trang được yêu cầu (VD /admin), mặc định Góc thầy cô
        const { error: err } = await supabase.auth.signInWithOtp({
          email: parsedEmail.data,
          options: { emailRedirectTo: `${origin}${from ?? "/giao-vien"}`, captchaToken },
        });
        if (err) return setError(authMessage(err, "staff"));
        setSent({ title: "Đã gửi đường dẫn đăng nhập", text: `Thầy cô mở email ${parsedEmail.data} và bấm nút “Đăng nhập ngay”.` });
      } else if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email: parsedEmail.data,
          password,
          options: { emailRedirectTo: `${origin}/ho-so`, captchaToken },
        });
        if (err) return setError(authMessage(err, "staff"));
        // SECURITY: thông báo giống nhau dù email đã có tài khoản hay chưa (không lộ email nào đã đăng ký)
        setSent({
          title: "Kiểm tra email để xác nhận",
          text: `Nếu ${parsedEmail.data} chưa có tài khoản, thầy cô sẽ nhận email xác nhận – bấm nút trong thư rồi hoàn tất hồ sơ. Nếu đã có tài khoản, hãy đăng nhập hoặc dùng “Quên mật khẩu”.`,
        });
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(parsedEmail.data, { redirectTo: `${origin}/dat-lai-mat-khau`, captchaToken });
        if (err) return setError(authMessage(err, "staff"));
        setSent({
          title: "Đã gửi hướng dẫn đặt lại mật khẩu",
          text: `Nếu ${parsedEmail.data} có tài khoản, thầy cô sẽ nhận email có nút “Đặt lại mật khẩu”. Đường dẫn chỉ dùng được một lần.`,
        });
      }
    } finally {
      captcha.reset();
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <Mail className="size-12" aria-hidden />
        <p className="text-lg font-bold">{sent.title}</p>
        <p className="text-muted">{sent.text}</p>
        <p className="text-sm text-muted">Không thấy thư? Xem thêm trong mục Spam / Quảng cáo.</p>
        <Button
          variant="secondary"
          onClick={() => {
            setSent(null);
            switchMode("password");
          }}
        >
          Quay lại đăng nhập
        </Button>
      </div>
    );
  }

  const titles: Record<TeacherMode, string> = {
    password: "Đăng nhập bằng mật khẩu",
    magic: "Nhận đường dẫn đăng nhập qua email",
    signup: "Tạo tài khoản thầy cô",
    forgot: "Quên mật khẩu",
  };
  const submitLabel: Record<TeacherMode, string> = {
    password: "Đăng nhập",
    magic: "Gửi đường dẫn đăng nhập",
    signup: "Tạo tài khoản",
    forgot: "Gửi email đặt lại mật khẩu",
  };

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
      {(mode === "password" || mode === "magic") && (
        <div role="radiogroup" aria-label="Cách đăng nhập" className="grid grid-cols-2 gap-1 rounded-2xl bg-cream p-1">
          {(
            [
              ["password", "Mật khẩu", KeyRound],
              ["magic", "Đường dẫn email", Mail],
            ] as const
          ).map(([m, label, Icon]) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => switchMode(m)}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold ${mode === m ? "bg-white shadow-[var(--shadow-card)]" : "text-muted hover:text-ink"}`}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </button>
          ))}
        </div>
      )}
      <h2 className="text-xl">{titles[mode]}</h2>
      {mode === "magic" && <p className="text-muted">Không cần nhớ mật khẩu: website gửi một nút đăng nhập vào email của thầy cô.</p>}
      {mode === "signup" && (
        <p className="text-muted">Sau khi tạo tài khoản, quản trị viên sẽ cấp quyền giáo viên và gán trường cho thầy cô.</p>
      )}
      {mode === "forgot" && <p className="text-muted">Nhập email đã dùng để đăng ký, website sẽ gửi đường dẫn đặt mật khẩu mới.</p>}

      <label>
        <span className="mb-1 block font-bold">Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={input} />
      </label>
      {(mode === "password" || mode === "signup") && (
        <PasswordInput
          label="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          maxLength={72}
          hint={mode === "signup" ? "Ít nhất 10 ký tự, có cả chữ và số." : undefined}
        />
      )}
      {mode === "signup" && (
        <PasswordInput label="Nhập lại mật khẩu" value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" maxLength={72} />
      )}
      {captcha.widget}
      {error && <Notice tone="warn">{error}</Notice>}
      <Button type="submit" size="lg" loading={busy}>
        {submitLabel[mode]}
      </Button>

      <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 text-sm">
        {mode === "password" && (
          <>
            <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={() => switchMode("forgot")}>
              Quên mật khẩu?
            </button>
            <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={() => switchMode("signup")}>
              Chưa có tài khoản? Tạo tài khoản
            </button>
          </>
        )}
        {mode === "magic" && (
          <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={() => switchMode("signup")}>
            Chưa có tài khoản? Tạo tài khoản
          </button>
        )}
        {(mode === "signup" || mode === "forgot") && (
          <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={() => switchMode("password")}>
            ← Quay lại đăng nhập
          </button>
        )}
      </div>
    </form>
  );
}

