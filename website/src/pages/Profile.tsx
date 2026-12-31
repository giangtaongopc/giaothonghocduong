import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { CircleCheck, IdCard, ImagePlus, KeyRound, LogOut, Mail, School, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { SchoolLogo } from "@/components/SchoolLogo";
import { PasswordInput } from "@/components/PasswordInput";
import { ProvincePicker, useProvinces } from "@/components/UnitPickers";
import { useAuth } from "@/lib/auth";
import { supabase, isDemoMode } from "@/lib/supabase";
import { ApiError, deleteMyAccount, isAdminRole, isStaffRole, joinSchool } from "@/lib/api";
import {
  myBirthYearRequest,
  requestBirthYearChange,
  requestParentConsent,
  saveBlockers,
  myAvatarFolder,
  saveProfile,
  setBirthYear,
  type AccountStatus,
  type BirthYearRequest,
} from "@/lib/accountApi";
import { Avatar, AvatarPicker } from "@/lib/avatars";
import { ProfileBadges } from "@/badges/ProfileBadges";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import {
  certificateNameSchema,
  classNameSchema,
  displayNameSchema,
  emailSchema,
  firstError,
  joinCodeSchema,
  staffPasswordSchema,
  studentPasswordSchema,
} from "@/lib/schemas";

const input = "min-h-12 w-full rounded-2xl border-2 border-line px-4";
const thisYear = () => Number(new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()));
/** Năm sinh chọn được: 4 – 100 tuổi (khớp kiểm tra ở máy chủ). */
const birthYears = () => Array.from({ length: 97 }, (_, i) => thisYear() - 4 - i);

export default function Profile() {
  const { user, profile, account, loading, refreshProfile, signOut } = useAuth();
  const tx = useTx("hoSo");
  const navigate = useNavigate();

  if (isDemoMode) return <Navigate to="/dang-nhap" replace />;
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/dang-nhap?from=/ho-so" replace />;

  const missing = account?.missing ?? [];
  const needsSetup =
    !profile || missing.includes("display_name") || missing.includes("avatar") || missing.includes("province") || missing.includes("birth_year");

  return (
    <>
      <PageHeader
        title={tx("Hồ sơ của tôi")}
        intro={tx("Hoàn tất hồ sơ để lưu điểm và lên bảng xếp hạng. Bạn đổi biệt danh, ảnh đại diện hoặc xoá tài khoản được bất cứ lúc nào.")}
      />
      <Container className="grid max-w-2xl gap-6 py-10">
        {account && <SaveStatusCard account={account} />}
        {profile && !needsSetup && <ProfileBadges />}
        {needsSetup ? <SetupForm onDone={refreshProfile} /> : <ProfileForm key={profile!.id} />}
        {profile && account?.birth_year != null && !needsSetup && <BirthYearCard year={account.birth_year} />}
        {account?.needs_parent && profile && account.birth_year != null && <ParentCard account={account} onSent={refreshProfile} />}
        {isAdminRole(profile?.role) && (
          <Notice tone="info" title={profile?.role === "super_admin" ? tx("Bạn là quản trị cao nhất") : tx("Bạn là quản trị viên")}>
            <Rich
              text={tx("<l>Mở trang quản trị</l> để quản lý trường, giáo viên và điểm số.")}
              tags={{
                l: (c) => (
                  <Link to="/admin" className="font-bold underline underline-offset-4">
                    {c}
                  </Link>
                ),
              }}
            />
          </Notice>
        )}
        {profile?.login_code && (
          <section className="card grid gap-2 p-6">
            <h2 className="flex items-center gap-2 text-xl">
              <IdCard className="size-6" aria-hidden /> {tx("Tài khoản học sinh")}
            </h2>
            <p>
              {tx("Mã học sinh:")} <strong className="font-mono text-lg">{profile.login_code}</strong>
            </p>
            <p className="text-muted">
              {[profile.class_name && tx("Lớp {lop}", { lop: profile.class_name }), profile.school_year && tx("Năm học {nam}", { nam: profile.school_year })]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="text-sm text-muted">{tx("Lớp, trường và khu vực do thầy cô quản lý. Chuyển lớp, chuyển trường thì thầy cô sẽ cấp mã mới.")}</p>
          </section>
        )}
        {profile && <SchoolCard onJoined={refreshProfile} canJoin={!!user.is_anonymous} />}
        {user.is_anonymous && <LinkEmailCard />}
        {!user.is_anonymous && profile && <PasswordCard isStudent={!!profile.login_code} isStaff={isStaffRole(profile.role)} />}
        <section className="card flex flex-wrap items-center justify-between gap-3 p-6">
          <p className="text-muted">
            {user.is_anonymous
              ? tx("Tài khoản ẩn danh trên trình duyệt này.")
              : profile?.login_code
                ? tx("Đăng nhập bằng mã {ma}", { ma: profile.login_code })
                : tx("Đăng nhập bằng {email}", { email: user.email ?? "" })}
          </p>
          <Button
            variant="secondary"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
          >
            <LogOut className="size-5" aria-hidden /> {tx("Đăng xuất")}
          </Button>
        </section>
        <DeleteCard onDeleted={() => navigate("/")} />
      </Container>
    </>
  );
}

/** Đã / chưa được lưu điểm – kèm danh sách việc còn thiếu (máy chủ tính). */
function SaveStatusCard({ account }: { account: AccountStatus }) {
  const tx = useTx("hoSo");
  const todo = saveBlockers(account);
  if (account.can_save) {
    return (
      <Notice tone="safe" title={tx("Tài khoản đã sẵn sàng")}>
        <span className="inline-flex items-center gap-1">
          <CircleCheck className="size-5" aria-hidden /> {tx("Điểm của bạn được lưu và lên bảng xếp hạng.")}
        </span>
      </Notice>
    );
  }
  return (
    <Notice tone="warn" title={tx("Điểm của bạn CHƯA được lưu")}>
      <p>{tx("Bạn vẫn học và chơi được bình thường. Để lưu điểm, còn cần:")}</p>
      <ul className="mt-2 list-disc pl-5">
        {todo.map((t) => (
          <li key={t}>{tx(t)}</li>
        ))}
      </ul>
    </Notice>
  );
}

/** Hồ sơ bắt buộc lần đầu: biệt danh, ảnh đại diện, khu vực (tài khoản trường: theo trường), năm sinh. */
function SetupForm({ onDone }: { onDone: () => Promise<void> }) {
  const tx = useTx("hoSo");
  const { profile, account } = useAuth();
  const school = !!account?.school_account;
  const [name, setName] = useState(profile?.display_name ?? "");
  const [avatar, setAvatar] = useState<string | null>(profile?.avatar_id ?? null);
  const [avatarPath, setAvatarPath] = useState<string | null>(profile?.avatar_path ?? null);
  const [province, setProvince] = useState<number | null>(profile?.province_id ?? null);
  const [year, setYear] = useState<string>(account?.birth_year ? String(account.birth_year) : "");
  const [cls, setCls] = useState(profile?.class_name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const yearLocked = account?.birth_year != null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const n = displayNameSchema.safeParse(name);
    if (!n.success) return setError(firstError(n.error));
    if (!avatar && !avatarPath) return setError("Chọn hoặc tải một ảnh đại diện nhé.");
    if (!school && !province) return setError("Chọn tỉnh/thành của bạn.");
    if (!yearLocked && !year) return setError("Chọn năm sinh của bạn.");
    const c = classNameSchema.safeParse(school ? "" : cls);
    if (!c.success) return setError(firstError(c.error));
    setBusy(true);
    try {
      await saveProfile({
        display_name: n.data,
        avatar_id: avatar,
        avatar_path: avatarPath,
        province_id: school ? null : province,
        class_name: c.data,
        certificate_name: profile?.certificate_name ?? null,
      });
      if (!yearLocked) await setBirthYear(Number(year));
      await onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chưa lưu được hồ sơ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-5 p-6" noValidate>
      <h2 className="flex items-center gap-2 text-xl">
        <UserRound className="size-6" aria-hidden /> {tx("Hoàn tất hồ sơ")}
      </h2>
      <label>
        <span className="mb-1 block font-bold">{tx("Biệt danh (hiện trên bảng xếp hạng)")}</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoComplete="nickname" />
        <span className="mt-1 block text-sm text-muted">{tx("2–24 ký tự. Đừng dùng họ tên thật.")}</span>
      </label>
      <AvatarChoices avatar={avatar} avatarPath={avatarPath} onAvatar={setAvatar} onAvatarPath={setAvatarPath} />
      {school ? (
        <SchoolProvince provinceId={account?.province_id ?? null} />
      ) : (
        <ProvincePicker value={province} onChange={setProvince} label={tx("Khu vực (tỉnh/thành phố)")} />
      )}
      {!school && (
        <label>
          <span className="mb-1 block font-bold">{tx("Lớp (không bắt buộc)")}</span>
          <input className={input} value={cls} onChange={(e) => setCls(e.target.value)} maxLength={10} />
        </label>
      )}
      {!yearLocked && (
        <label>
          <span className="mb-1 block font-bold">{tx("Năm sinh")}</span>
          <select className={`${input} bg-white`} value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">{tx("– Chọn năm sinh –")}</option>
            {birthYears().map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-sm text-muted">
            {tx("Khai đúng năm sinh – đã lưu thì muốn sửa phải gửi yêu cầu. Năm sinh không hiện cho ai xem.")}
          </span>
        </label>
      )}
      {error && <Notice tone="warn">{tx(error)}</Notice>}
      <Button type="submit" loading={busy}>
        {tx("Lưu hồ sơ")}
      </Button>
    </form>
  );
}

function SchoolProvince({ provinceId }: { provinceId: number | null }) {
  const tx = useTx("hoSo");
  const { provinces } = useProvinces();
  const name = provinces?.find((p) => p.id === provinceId)?.name;
  return (
    <div>
      <p className="mb-1 font-bold">{tx("Khu vực")}</p>
      <p className="rounded-2xl bg-cream px-4 py-3">{provinceId ? (name ?? "…") : tx("Theo trường của bạn")}</p>
      <p className="mt-1 text-sm text-muted">{tx("Tài khoản do trường cấp: khu vực theo tỉnh của trường, thầy cô quản lý.")}</p>
    </div>
  );
}

/** Ảnh do người dùng tải lên chỉ nằm trong thư mục UUID của chính họ; Storage/RLS kiểm thêm ở máy chủ. */
function AvatarChoices({
  avatar,
  avatarPath,
  onAvatar,
  onAvatarPath,
}: {
  avatar: string | null;
  avatarPath: string | null;
  onAvatar: (value: string | null) => void;
  onAvatarPath: (value: string | null) => void;
}) {
  const tx = useTx("hoSo");
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File | null) {
    if (!file || !user || !supabase) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("Chỉ nhận ảnh JPG, PNG hoặc WebP.");
    if (file.size > 5 * 1024 * 1024) return setError("Ảnh đại diện tối đa 5 MB.");
    setBusy(true);
    // Một tệp duy nhất/tài khoản: thay ảnh không tạo tệp rác; cache ngắn để ảnh mới hiện sớm.
    try {
      const path = `${await myAvatarFolder()}/avatar`;
      const { error: uploadError } = await supabase.storage.from("profile-avatars").upload(path, file, {
        upsert: true,
        contentType: file.type,
        cacheControl: "3600",
      });
      if (uploadError) throw uploadError;
      onAvatar(null);
      onAvatarPath(path);
    } catch {
      setError("Chưa tải được ảnh lên. Thử lại sau nhé.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 font-bold">{tx("Ảnh đại diện")}</legend>
      {avatarPath && (
        <div className="flex items-center gap-3 rounded-2xl bg-cream p-3">
          <Avatar id={null} path={avatarPath} size={56} title={tx("Ảnh đại diện đã tải lên")} />
          <p className="text-sm text-muted">{tx("Bạn đang dùng ảnh đã tải lên.")}</p>
        </div>
      )}
      <AvatarPicker
        value={avatar}
        onChange={(id) => {
          onAvatar(id);
          onAvatarPath(null);
        }}
      />
      <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border-2 border-line px-4 py-2 font-bold hover:bg-cream">
        <ImagePlus className="size-5" aria-hidden /> {busy ? tx("Đang tải ảnh…") : tx("Tải ảnh từ máy")}
        <input
          type="file"
          className="sr-only"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(e) => {
            void upload(e.target.files?.[0] ?? null);
            e.currentTarget.value = "";
          }}
        />
      </label>
      <p className="text-sm text-muted">
        {tx("Chỉ nhận JPG, PNG hoặc WebP, tối đa 5 MB. Ảnh có thể xuất hiện ở bảng xếp hạng, nên đừng dùng ảnh chứa thông tin riêng tư.")}
      </p>
      {error && <Notice tone="warn">{tx(error)}</Notice>}
    </fieldset>
  );
}

function ProfileForm() {
  const tx = useTx("hoSo");
  const { profile, account, refreshProfile } = useAuth();
  const school = !!account?.school_account;
  const [name, setName] = useState(profile?.display_name ?? "");
  const [avatar, setAvatar] = useState<string | null>(profile?.avatar_id ?? null);
  const [avatarPath, setAvatarPath] = useState<string | null>(profile?.avatar_path ?? null);
  const [province, setProvince] = useState<number | null>(profile?.province_id ?? null);
  const [cls, setCls] = useState(profile?.class_name ?? "");
  const [cert, setCert] = useState(profile?.certificate_name ?? "");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const n = displayNameSchema.safeParse(name);
    if (!n.success) return setMsg({ tone: "warn", text: firstError(n.error) });
    const c = classNameSchema.safeParse(cls);
    if (!c.success) return setMsg({ tone: "warn", text: firstError(c.error) });
    const ce = certificateNameSchema.safeParse(cert);
    if (!ce.success) return setMsg({ tone: "warn", text: firstError(ce.error) });
    if (!profile) return;
    setBusy(true);
    try {
      await saveProfile({
        display_name: n.data,
        avatar_id: avatar,
        avatar_path: avatarPath,
        province_id: school ? null : province,
        class_name: c.data,
        certificate_name: ce.data,
      });
      await refreshProfile();
      setMsg({ tone: "safe", text: "Đã lưu!" });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Không lưu được." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6" noValidate>
      <div className="flex items-center gap-3">
        <Avatar id={avatar} path={avatarPath} size={64} />
        <h2 className="text-xl">{tx("Thông tin của bạn")}</h2>
      </div>
      <label>
        <span className="mb-1 block font-bold">{tx("Biệt danh (hiện trên bảng xếp hạng)")}</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
      </label>
      <AvatarChoices avatar={avatar} avatarPath={avatarPath} onAvatar={setAvatar} onAvatarPath={setAvatarPath} />
      {school ? (
        <SchoolProvince provinceId={account?.province_id ?? null} />
      ) : (
        <div>
          <ProvincePicker value={province} onChange={setProvince} label={tx("Khu vực (tỉnh/thành phố)")} />
          <span className="mt-1 block text-sm text-muted">{tx("Đổi khu vực được tối đa 2 lần trong 30 ngày.")}</span>
        </div>
      )}
      <label>
        <span className="mb-1 block font-bold">{tx("Lớp")}</span>
        <input
          className={`${input} read-only:bg-cream read-only:text-muted`}
          value={cls}
          onChange={(e) => setCls(e.target.value)}
          maxLength={10}
          readOnly={school}
        />
        {school && <span className="mt-1 block text-sm text-muted">{tx("Lớp do thầy cô cấp theo mã học sinh.")}</span>}
      </label>
      <label>
        <span className="mb-1 block font-bold">{tx("Họ tên in trên chứng nhận (không bắt buộc)")}</span>
        <input className={input} value={cert} onChange={(e) => setCert(e.target.value)} maxLength={60} autoComplete="name" />
        <span className="mt-1 block text-sm text-muted">{tx("Chỉ bạn thấy họ tên này. Trang tra cứu công khai sẽ che bớt (VD: N. V. An).")}</span>
      </label>
      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
      <Button type="submit" loading={busy}>
        {tx("Lưu thay đổi")}
      </Button>
    </form>
  );
}

/** Năm sinh: chỉ xem; muốn sửa → gửi yêu cầu, quản trị viên duyệt. */
function BirthYearCard({ year }: { year: number }) {
  const tx = useTx("hoSo");
  const [req, setReq] = useState<BirthYearRequest | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [want, setWant] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    myBirthYearRequest()
      .then(setReq)
      .catch(() => setReq(null));
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!want) return setMsg({ tone: "warn", text: "Chọn năm sinh đúng." });
    setBusy(true);
    try {
      await requestBirthYearChange(Number(want), reason.trim());
      setReq(await myBirthYearRequest());
      setOpen(false);
      setMsg({ tone: "safe", text: "Đã gửi yêu cầu – quản trị viên sẽ xem và trả lời." });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa gửi được." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card grid gap-3 p-6">
      <h2 className="text-xl">{tx("Năm sinh")}</h2>
      <p>
        <strong className="text-lg">{year}</strong> <span className="text-sm text-muted">{tx("(chỉ bạn thấy)")}</span>
      </p>
      {req?.status === "pending" && <Notice tone="info">{tx("Đang chờ duyệt yêu cầu sửa thành {nam}.", { nam: req.requested_year })}</Notice>}
      {req?.status === "rejected" && req.decided_at && (
        <Notice tone="warn">
          {req.decision_note
            ? tx("Yêu cầu sửa thành {nam} chưa được chấp nhận: {ly_do}", { nam: req.requested_year, ly_do: req.decision_note })
            : tx("Yêu cầu sửa thành {nam} chưa được chấp nhận.", { nam: req.requested_year })}
        </Notice>
      )}
      {req?.status !== "pending" &&
        (open ? (
          <form onSubmit={submit} className="grid gap-3">
            <label>
              <span className="mb-1 block font-bold">{tx("Năm sinh đúng")}</span>
              <select className={`${input} bg-white`} value={want} onChange={(e) => setWant(e.target.value)}>
                <option value="">{tx("– Chọn –")}</option>
                {birthYears()
                  .filter((y) => y !== year)
                  .map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block font-bold">{tx("Lý do")}</span>
              <input className={input} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder={tx("VD: em chọn nhầm năm")} />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="secondary" loading={busy}>
                {tx("Gửi yêu cầu")}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                {tx("Huỷ")}
              </Button>
            </div>
          </form>
        ) : (
          <div>
            <Button variant="secondary" onClick={() => setOpen(true)}>
              {tx("Khai nhầm? Gửi yêu cầu sửa")}
            </Button>
          </div>
        ))}
      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
    </section>
  );
}

/** Bố mẹ / người giám hộ xác nhận qua email (không nhắc ngưỡng tuổi). */
function ParentCard({ account, onSent }: { account: AccountStatus; onSent: () => Promise<void> }) {
  const tx = useTx("hoSo");
  const p = account.parent;
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const granted = p?.status === "granted";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    setBusy(true);
    try {
      await requestParentConsent(parsed.data);
      setEmail("");
      setMsg({ tone: "safe", text: "Đã gửi thư! Nhờ bố mẹ mở email và bấm “Xem thông tin và trả lời”." });
      await onSent();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa gửi được thư." });
    } finally {
      setBusy(false);
    }
  }

  const statusText: Record<string, string> = {
    pending: tx("Đã gửi thư tới {email} – đang chờ bố mẹ / người giám hộ trả lời.", { email: p?.email ?? "" }),
    granted: tx("Bố mẹ / người giám hộ ({email}) đã đồng ý.", { email: p?.email ?? "" }),
    declined: tx("Bố mẹ / người giám hộ ({email}) chưa đồng ý. Bạn vẫn học và chơi được, chỉ là điểm không được lưu.", { email: p?.email ?? "" }),
    revoked: tx("Bố mẹ / người giám hộ ({email}) đã rút lại đồng ý.", { email: p?.email ?? "" }),
    expired: tx("Thư gửi {email} đã hết hạn – gửi lại nhé.", { email: p?.email ?? "" }),
  };

  return (
    <section className="card grid gap-3 p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <ShieldCheck className="size-6" aria-hidden /> {tx("Bố mẹ xác nhận")}
      </h2>
      <p className="text-muted">
        {tx(
          "Tài khoản của bạn cần bố mẹ hoặc người giám hộ đồng ý qua email trước khi lưu điểm và lên bảng xếp hạng. Trong lúc chờ, bạn vẫn học và chơi bình thường.",
        )}
      </p>
      {p && <Notice tone={granted ? "safe" : p.status === "pending" ? "info" : "warn"}>{statusText[p.status]}</Notice>}
      {!granted && (
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            className={input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={tx("email của bố hoặc mẹ")}
            aria-label={tx("Email của bố mẹ hoặc người giám hộ")}
            autoComplete="off"
          />
          <Button type="submit" variant="secondary" loading={busy}>
            <Mail className="size-5" aria-hidden /> {p ? tx("Gửi lại") : tx("Gửi thư")}
          </Button>
        </form>
      )}
      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
    </section>
  );
}

function SchoolCard({ onJoined, canJoin }: { onJoined: () => Promise<void>; canJoin: boolean }) {
  const tx = useTx("hoSo");
  const { school, schoolName } = useAuth();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = joinCodeSchema.safeParse(code);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    setBusy(true);
    try {
      const name = await joinSchool(parsed.data);
      await onJoined();
      setMsg({ tone: "safe", text: tx("Đã tham gia {ten}!", { ten: name }) });
      setCode("");
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Mã chưa đúng." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card grid gap-4 p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <School className="size-6" aria-hidden /> {tx("Trường của bạn")}
      </h2>
      {school ? (
        <div className="flex items-center gap-3">
          <SchoolLogo path={school.logo_path} name={school.name} size={56} />
          <div className="min-w-0">
            <p className="font-bold">{school.label}</p>
            {(school.address || school.ward) && (
              <p className="text-sm text-muted">{[school.address, school.ward, school.province].filter(Boolean).join(", ")}</p>
            )}
            {school.phone && (
              <p className="text-sm">
                {tx("Liên hệ trường:")}{" "}
                <a href={`tel:${school.phone.replace(/[^0-9+]/g, "")}`} className="font-bold underline underline-offset-4">
                  {school.phone}
                </a>
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-muted">{tx("Bạn chưa tham gia trường nào.")}</p>
      )}
      {canJoin && (
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <input
            className={`${input} uppercase`}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder={tx("Nhập mã trường thầy cô phát")}
            maxLength={16}
            aria-label={tx("Mã trường")}
          />
          <Button type="submit" variant="secondary" loading={busy}>
            {schoolName ? tx("Đổi trường") : tx("Tham gia")}
          </Button>
        </form>
      )}
      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
    </section>
  );
}

function PasswordCard({ isStudent, isStaff }: { isStudent: boolean; isStaff: boolean }) {
  const tx = useTx("hoSo");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    // Thầy cô / quản trị: mật khẩu mạnh hơn (≥ 10); tài khoản khác ≥ 8 (đặc tả 4.1)
    const p = (isStaff ? staffPasswordSchema : studentPasswordSchema).safeParse(password);
    if (!p.success) return setMsg({ tone: "warn", text: firstError(p.error) });
    if (password !== password2) return setMsg({ tone: "warn", text: "Hai lần nhập mật khẩu chưa giống nhau." });
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      const text =
        error.code === "same_password"
          ? "Mật khẩu mới phải khác mật khẩu đang dùng."
          : error.code === "reauthentication_needed"
            ? "Vì an toàn, hãy đăng xuất rồi đăng nhập lại trước khi đổi mật khẩu."
            : error.code === "weak_password"
              ? "Mật khẩu quá yếu, chọn mật khẩu dài hơn."
              : "Chưa đổi được mật khẩu, thử lại sau.";
      return setMsg({ tone: "warn", text });
    }
    setPassword("");
    setPassword2("");
    setMsg({
      tone: "safe",
      text: isStudent ? "Đã đổi mật khẩu." : "Đã lưu mật khẩu. Từ giờ có thể đăng nhập bằng email + mật khẩu (vẫn dùng được đường dẫn email).",
    });
  }

  return (
    <section className="card grid gap-4 p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <KeyRound className="size-6" aria-hidden /> {isStudent ? tx("Đổi mật khẩu") : tx("Đặt / đổi mật khẩu")}
      </h2>
      {!isStudent && (
        <p className="text-muted">{tx("Tài khoản đang đăng nhập bằng đường dẫn email cũng đặt được mật khẩu ở đây để lần sau đăng nhập nhanh hơn.")}</p>
      )}
      <form onSubmit={submit} className="grid gap-4">
        <PasswordInput
          label={tx("Mật khẩu mới")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          maxLength={72}
          hint={isStaff ? tx("Ít nhất 10 ký tự, có cả chữ và số.") : tx("Ít nhất 8 ký tự.")}
        />
        <PasswordInput
          label={tx("Nhập lại mật khẩu mới")}
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
          autoComplete="new-password"
          maxLength={72}
        />
        {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
        <div>
          <Button type="submit" variant="secondary" loading={busy}>
            {tx("Lưu mật khẩu")}
          </Button>
        </div>
      </form>
    </section>
  );
}

function LinkEmailCard() {
  const tx = useTx("hoSo");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ email: parsed.data });
    setBusy(false);
    setMsg(
      error
        ? { tone: "warn", text: "Chưa gắn được email (có thể email đã được dùng)." }
        : { tone: "safe", text: "Đã gửi email xác nhận. Hãy mở email và bấm vào đường dẫn." },
    );
  }

  return (
    <section className="card grid gap-3 p-6">
      <h2 className="flex items-center gap-2 text-xl">
        <Mail className="size-6" aria-hidden /> {tx("Giữ tài khoản khi đổi máy")}
      </h2>
      <p className="text-muted">
        {tx("Tài khoản của bạn đang gắn với trình duyệt này. Nếu muốn dùng trên máy khác, hãy nhờ bố mẹ gắn một email (không bắt buộc).")}
      </p>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          className={input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={tx("email@vidu.com")}
          aria-label="Email"
          autoComplete="email"
        />
        <Button type="submit" variant="secondary" loading={busy}>
          {tx("Gắn email")}
        </Button>
      </form>
      {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
    </section>
  );
}

function DeleteCard({ onDeleted }: { onDeleted: () => void }) {
  const tx = useTx("hoSo");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ok = confirm.trim().toUpperCase() === "XOA";

  useEffect(() => setError(null), [confirm]);

  async function del() {
    setBusy(true);
    try {
      await deleteMyAccount();
      onDeleted();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chưa xoá được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-3 rounded-[var(--radius-card)] border-2 border-danger/30 bg-danger-soft p-6">
      <h2 className="flex items-center gap-2 text-xl text-danger-ink">
        <Trash2 className="size-6" aria-hidden /> {tx("Xoá tài khoản")}
      </h2>
      <p>{tx("Toàn bộ điểm, chứng nhận và hồ sơ của bạn sẽ bị xoá vĩnh viễn, không khôi phục được.")}</p>
      <label>
        <span className="mb-1 block text-sm font-bold">{tx("Gõ XOA để xác nhận")}</span>
        <input className={`${input} bg-white`} value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
      </label>
      {error && <Notice tone="warn">{tx(error)}</Notice>}
      <Button variant="dark" disabled={!ok} loading={busy} onClick={del}>
        {tx("Xoá vĩnh viễn tài khoản của tôi")}
      </Button>
    </section>
  );
}
