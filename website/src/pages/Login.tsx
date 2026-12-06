// Đăng nhập (GĐ-A: 3 cách – Google, email + mật khẩu, mã học sinh do trường cấp).
// - Mã học sinh: mật khẩu do thầy cô phát (lần đầu bắt đổi mật khẩu).
// - Email / Google: ai cũng tạo được tài khoản (học sinh, phụ huynh, thầy cô – quyền giáo viên do quản trị cấp).
// Không đăng nhập vẫn chơi được, chỉ không lưu điểm. Đăng nhập xong quay lại đúng trang (?from=).
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { GraduationCap, KeyRound, Mail, UserRound } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { PasswordInput } from "@/components/PasswordInput";
import { Turnstile, captchaEnabled } from "@/components/Turnstile";
import { supabase, isDemoMode } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { getMyProfile, isAdminRole, type Profile } from "@/lib/api";
import { emailSchema, firstError, studentPasswordSchema } from "@/lib/schemas";
import { authMessage, signupIsProbe } from "@/lib/authMessages";
import { parseLoginCode } from "@/lib/studentCode";

const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";

/** Chỉ cho phép quay lại đường dẫn nội bộ (chống open redirect). */
function safeFrom(v: string | null): string | null {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : null;
}

/** Sau khi đăng nhập: học sinh mới → đổi mật khẩu; quay lại trang đang dở (?from=); chưa có hồ sơ → hồ sơ; còn lại theo vai trò. */
function destinationFor(profile: Profile | null, from: string | null): string {
  if (profile?.must_change_password) return "/doi-mat-khau";
  if (from) return from;
  if (!profile || (!profile.avatar_id && !profile.avatar_path) || !profile.birth_year) return "/ho-so";
  if (isAdminRole(profile.role)) return "/admin";
  if (profile.role === "teacher") return "/giao-vien";
  return "/choi";
}

export default function Login() {
  const [params] = useSearchParams();
  const from = safeFrom(params.get("from"));
  const [tab, setTab] = useState<"student" | "email">(params.get("tab") === "teacher" || params.get("tab") === "email" ? "email" : "student");
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  // Đã đăng nhập sẵn (kể cả vừa quay về từ Google) → chuyển đi luôn
  useEffect(() => {
    if (!loading && user) navigate(destinationFor(profile, from), { replace: true });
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
      <PageHeader title="Đăng nhập" intro="Đăng nhập để lưu điểm, lên bảng xếp hạng và nhận chứng nhận hàng tuần. Không đăng nhập vẫn chơi được – chỉ là điểm không được lưu." />
      <Container className="max-w-xl py-10">
        {isDemoMode ? (
          <Notice tone="info" title="Chế độ demo">
            Website chưa kết nối máy chủ nên chưa đăng nhập được. Bạn vẫn có thể học và chơi đầy đủ.
          </Notice>
        ) : (
          <>
            {/* Đăng nhập mạng xã hội qua Supabase Auth. */}
            <section className="card mb-6 grid gap-3 p-6" aria-labelledby="social-head">
              <h2 id="social-head" className="text-xl">Đăng nhập nhanh</h2>
              <p className="text-muted">Dùng Google hoặc Facebook – không cần tạo mật khẩu. Lần đầu sẽ tạo tài khoản mới.</p>
              <GoogleButton from={from} />
              <FacebookButton from={from} />
            </section>
            <p className="mb-6 flex items-center gap-3 text-sm font-bold text-muted" aria-hidden>
              <span className="h-px flex-1 bg-line" /> hoặc <span className="h-px flex-1 bg-line" />
            </p>
            <div role="tablist" aria-label="Loại tài khoản" className="mb-6 grid grid-cols-2 gap-2 rounded-full bg-cream p-1.5">
              {(
                [
                  ["student", "Mã học sinh", UserRound],
                  ["email", "Email", GraduationCap],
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
            {tab === "student" ? <StudentForm onLoggedIn={goAfterLogin} /> : <EmailForm from={from} onLoggedIn={goAfterLogin} />}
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
        <p className="text-muted">Dùng mã học sinh và mật khẩu thầy cô phát. Lần đầu đăng nhập, em sẽ tự đặt mật khẩu mới. Trường không cấp mã? Dùng Google hoặc tab “Email”.</p>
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

function EmailForm({ from, onLoggedIn }: { from: string | null; onLoggedIn: (uid: string) => Promise<void> }) {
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
      // Tối thiểu 8 ký tự (đặc tả 4.1); thầy cô được cấp quyền sau sẽ được nhắc đặt mật khẩu mạnh hơn
      const p = studentPasswordSchema.safeParse(password);
      if (!p.success) return setError(firstError(p.error));
      if (password !== password2) return setError("Hai lần nhập mật khẩu chưa giống nhau.");
    }
    if (captcha.missing) return setError("Đợi ô xác minh “không phải người máy” hiện dấu tích nhé.");
    if (!supabase) return;

    const origin = window.location.origin;
    const captchaToken = captcha.token ?? undefined;
    setBusy(true);
    try {
      if (mode === "password") {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email: parsedEmail.data, password, options: { captchaToken } });
        if (err || !data.user) return setError(err ? authMessage(err, "email") : "Chưa đăng nhập được.");
        await onLoggedIn(data.user.id);
      } else if (mode === "magic") {
        // Sau khi bấm link trong email: về trang đăng nhập → tự chuyển tới trang đang dở / hồ sơ.
        // SECURITY: shouldCreateUser=false – đường dẫn email chỉ để ĐĂNG NHẬP; tạo tài khoản dùng "Tạo tài khoản".
        // Thông báo giống nhau dù email có tài khoản hay không.
        const { error: err } = await supabase.auth.signInWithOtp({
          email: parsedEmail.data,
          options: { emailRedirectTo: `${origin}/dang-nhap${from ? `?from=${encodeURIComponent(from)}` : ""}`, captchaToken, shouldCreateUser: false },
        });
        if (err && !signupIsProbe(err) && err.code !== "otp_disabled") return setError(authMessage(err, "email"));
        setSent({ title: "Kiểm tra email", text: `Nếu ${parsedEmail.data} có tài khoản, bạn sẽ nhận email có nút “Đăng nhập”.` });
      } else if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email: parsedEmail.data,
          password,
          options: { emailRedirectTo: `${origin}/dang-nhap${from ? `?from=${encodeURIComponent(from)}` : ""}`, captchaToken },
        });
        if (err && !signupIsProbe(err)) return setError(authMessage(err, "email"));
        // SECURITY: thông báo giống nhau dù email đã có tài khoản hay chưa (không lộ email nào đã đăng ký)
        setSent({
          title: "Kiểm tra email để xác nhận",
          text: `Nếu ${parsedEmail.data} chưa có tài khoản, bạn sẽ nhận email xác nhận – bấm nút trong thư rồi hoàn tất hồ sơ. Nếu đã có tài khoản, hãy đăng nhập hoặc dùng “Quên mật khẩu”.`,
        });
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(parsedEmail.data, { redirectTo: `${origin}/dat-lai-mat-khau`, captchaToken });
        if (err && !signupIsProbe(err)) return setError(authMessage(err, "email"));
        setSent({
          title: "Đã gửi hướng dẫn đặt lại mật khẩu",
          text: `Nếu ${parsedEmail.data} có tài khoản, bạn sẽ nhận email có nút “Đặt lại mật khẩu”. Đường dẫn chỉ dùng được một lần.`,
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
    signup: "Tạo tài khoản bằng email",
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
      {mode === "magic" && <p className="text-muted">Không cần nhớ mật khẩu: website gửi một nút đăng nhập vào email của bạn.</p>}
      {mode === "signup" && (
        <p className="text-muted">
          Cần xác minh email trước khi lưu điểm. Thầy cô tạo tài khoản ở đây, sau đó quản trị viên sẽ cấp quyền giáo viên và gán trường.
        </p>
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
          hint={mode === "signup" ? "Ít nhất 8 ký tự." : undefined}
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

/** Đăng nhập bằng Google (Supabase Auth OAuth). Google không cho biết tuổi → hồ sơ sẽ hỏi năm sinh. */
function GoogleButton({ from }: { from: string | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      // SECURITY: chỉ quay về trang nội bộ (from đã qua safeFrom); địa chỉ phải nằm trong Redirect URLs của Supabase
      options: { redirectTo: `${window.location.origin}/dang-nhap${from ? `?from=${encodeURIComponent(from)}` : ""}` },
    });
    if (err) {
      setBusy(false);
      setError(err.code === "provider_disabled" || /provider is not enabled/i.test(err.message) ? "Đăng nhập Google chưa được bật trên máy chủ." : "Chưa mở được Google, thử lại sau.");
    }
  }
  return (
    <div className="grid gap-2">
      <Button type="button" variant="secondary" size="lg" loading={busy} onClick={() => void go()}>
        <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Tiếp tục với Google
      </Button>
      {error && <Notice tone="warn">{error}</Notice>}
    </div>
  );
}

function FacebookButton({ from }: { from: string | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "facebook",
      options: { redirectTo: `${window.location.origin}/dang-nhap${from ? `?from=${encodeURIComponent(from)}` : ""}` },
    });
    if (err) {
      setBusy(false);
      setError(err.code === "provider_disabled" || /provider is not enabled/i.test(err.message) ? "Đăng nhập Facebook chưa được bật trên máy chủ." : "Chưa mở được Facebook, thử lại sau.");
    }
  }
  return (
    <div className="grid gap-2">
      <Button type="button" variant="secondary" size="lg" loading={busy} onClick={() => void go()}>
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden><path fill="#1877F2" d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23.1 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.7 4.6-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-1.9.9-1.9 1.9v2.3h3.3l-.5 3.5H14V24c5.7-.9 10-5.9 10-11.9Z" /></svg>
        Tiếp tục với Facebook
      </Button>
      {error && <Notice tone="warn">{error}</Notice>}
    </div>
  );
}
