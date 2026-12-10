// Giáo viên sửa thông tin trường mình: logo, địa chỉ, SĐT liên hệ và chọn ẩn/hiện SĐT với học sinh.
// Tên trường, tỉnh, xã/phường do quản trị viên sửa (để chống trùng trường).
import { useState, type FormEvent } from "react";
import { Building2, Save } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { LogoUploader } from "@/components/SchoolLogo";
import { useAuth } from "@/lib/auth";
import { ApiError, isStaffRole, updateMySchoolContact, type MySchool } from "@/lib/api";
import { firstError, schoolAddressSchema, schoolPhoneSchema } from "@/lib/schemas";
import { useTx } from "@/i18n/tx";

const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";

export function MySchoolSection() {
  const tx = useTx("giaoVien");
  const { profile, school } = useAuth();
  const isTeacher = isStaffRole(profile?.role);
  if (!isTeacher) return null;

  return (
    <section aria-labelledby="my-school" className="card p-6">
      <h2 id="my-school" className="mb-4 flex items-center gap-2 text-2xl">
        <Building2 className="size-7" aria-hidden /> {tx("Thông tin trường")}
      </h2>
      {!school ? (
        <Notice tone="info">{tx("Tài khoản chưa được gán trường. Nhờ quản trị viên gán trường cho thầy cô.")}</Notice>
      ) : !school.can_edit ? (
        <Notice tone="warn">{tx("Máy chủ chưa được cập nhật nên chưa sửa được thông tin trường (cần chạy file SQL 006).")}</Notice>
      ) : (
        <MySchoolForm key={school.id} school={school} />
      )}
    </section>
  );
}

function MySchoolForm({ school }: { school: MySchool }) {
  const tx = useTx("giaoVien");
  const { refreshProfile } = useAuth();
  const [address, setAddress] = useState(school.address ?? "");
  const [phone, setPhone] = useState(school.phone ?? "");
  const [phonePublic, setPhonePublic] = useState(school.phone_public);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const a = schoolAddressSchema.safeParse(address);
    if (!a.success) return setMsg({ tone: "warn", text: firstError(a.error) });
    const ph = schoolPhoneSchema.safeParse(phone);
    if (!ph.success) return setMsg({ tone: "warn", text: firstError(ph.error) });
    setBusy(true);
    try {
      await updateMySchoolContact({ address: a.data, phone: ph.data, phone_public: phonePublic });
      await refreshProfile();
      setMsg({ tone: "safe", text: tx("Đã lưu thông tin trường.") });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : tx("Chưa lưu được.") });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <div>
          <p className="text-xl font-bold">{school.name}</p>
          <p className="text-muted">{[school.ward, school.province].filter(Boolean).join(", ") || tx("Chưa có tỉnh/xã")}</p>
          <p className="mt-1 text-sm text-muted">{tx("Tên trường, tỉnh và xã/phường do quản trị viên sửa.")}</p>
        </div>
        <LogoUploader schoolId={school.id} path={school.logo_path} name={school.name} onChanged={refreshProfile} />
      </div>

      <form onSubmit={submit} className="grid content-start gap-4">
        <label>
          <span className="mb-1 block font-bold">{tx("Địa chỉ (số nhà, đường, thôn/xóm)")}</span>
          <input className={input} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={200} placeholder={tx("VD: 12 Lê Lợi")} />
        </label>
        <label>
          <span className="mb-1 block font-bold">{tx("Số điện thoại liên hệ của trường")}</span>
          <input
            className={input}
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={20}
            placeholder={tx("VD: 0238 3844 123")}
          />
        </label>
        <label className="flex items-start gap-3 rounded-2xl bg-cream p-3">
          <input type="checkbox" className="mt-1 size-5 accent-[#1f2a44]" checked={phonePublic} onChange={(e) => setPhonePublic(e.target.checked)} />
          <span>
            <span className="font-bold">{tx("Hiện số điện thoại cho học sinh của trường")}</span>
            <span className="block text-sm text-muted">
              {tx(
                "Tắt = ẩn với học sinh (mặc định). Quản trị viên và giáo viên của trường luôn thấy để liên hệ khi cần. Nên dùng số của trường, không dùng số cá nhân.",
              )}
            </span>
          </span>
        </label>
        {msg && <Notice tone={msg.tone}>{tx(msg.text)}</Notice>}
        <div>
          <Button type="submit" loading={busy}>
            <Save className="size-5" aria-hidden /> {tx("Lưu thông tin")}
          </Button>
        </div>
      </form>
    </div>
  );
}
