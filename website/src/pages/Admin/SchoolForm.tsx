// Form tạo / sửa trường (admin). Logo chỉ thêm được sau khi trường đã được tạo (cần id trường để đặt thư mục).
import { useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { ProvincePicker, WardPicker, useProvinces } from "@/components/UnitPickers";
import { LogoUploader } from "@/components/SchoolLogo";
import { ApiError, adminCreateSchool, adminUpdateSchool, type AdminSchool } from "@/lib/api";
import { firstError, schoolAddressSchema, schoolNameSchema, schoolPhoneSchema } from "@/lib/schemas";

const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";

interface Props {
  school: AdminSchool | null; // null = tạo mới
  onSaved: (result: { id: string; joinCode?: string }) => void | Promise<void>;
  onLogoChanged: () => void | Promise<void>;
  onCancel: () => void;
}

export function SchoolForm({ school, onSaved, onLogoChanged, onCancel }: Props) {
  const { provinces } = useProvinces();
  const [name, setName] = useState(school?.name ?? "");
  const [provinceId, setProvinceId] = useState<number | null>(school?.province_id ?? null);
  const [wardId, setWardId] = useState<number | null>(school?.ward_id ?? null);
  const [address, setAddress] = useState(school?.address ?? "");
  const [phone, setPhone] = useState(school?.phone ?? "");
  const [phonePublic, setPhonePublic] = useState(school?.phone_public ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const provinceName = provinces?.find((p) => p.id === provinceId)?.name ?? school?.province ?? null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const n = schoolNameSchema.safeParse(name);
    if (!n.success) return setError(firstError(n.error));
    if (provinceId === null) return setError("Chọn tỉnh/thành phố.");
    if (wardId === null) return setError("Chọn xã/phường/đặc khu.");
    const a = schoolAddressSchema.safeParse(address);
    if (!a.success) return setError(firstError(a.error));
    const ph = schoolPhoneSchema.safeParse(phone);
    if (!ph.success) return setError(firstError(ph.error));

    const payload = { name: n.data, ward_id: wardId, address: a.data, phone: ph.data, phone_public: phonePublic };
    setBusy(true);
    try {
      if (school) {
        await adminUpdateSchool(school.id, payload);
        await onSaved({ id: school.id });
      } else {
        const created = await adminCreateSchool(payload);
        await onSaved({ id: created.id, joinCode: created.join_code });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Chưa lưu được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-5 p-5 md:p-6" aria-labelledby="school-form-title">
      <div className="flex items-start justify-between gap-3">
        <h2 id="school-form-title" className="text-xl">
          {school ? `Sửa: ${school.name}` : "Thêm trường mới"}
        </h2>
        <Button type="button" variant="ghost" onClick={onCancel} aria-label="Đóng form">
          <X className="size-5" aria-hidden />
        </Button>
      </div>

      <label>
        <span className="mb-1 block font-bold">Tên trường *</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="VD: THCS Nguyễn Du" />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <ProvincePicker
          label="Tỉnh/thành phố *"
          value={provinceId}
          onChange={(id) => {
            setProvinceId(id);
            if (id !== provinceId) setWardId(null);
          }}
        />
        <WardPicker provinceId={provinceId} provinceName={provinceName} value={wardId} onChange={setWardId} />
      </div>
      <p className="-mt-2 text-sm text-muted">Không tạo được 2 trường cùng tên trong cùng một xã/phường của cùng tỉnh.</p>

      <label>
        <span className="mb-1 block font-bold">Địa chỉ (số nhà, đường, thôn/xóm)</span>
        <input className={input} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={200} placeholder="VD: 12 Lê Lợi" />
      </label>

      <div className="grid gap-3">
        <label>
          <span className="mb-1 block font-bold">Số điện thoại liên hệ của trường</span>
          <input className={input} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} placeholder="VD: 0238 3844 123" />
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-5 accent-[#1f2a44]" checked={phonePublic} onChange={(e) => setPhonePublic(e.target.checked)} />
          <span>
            Cho học sinh của trường thấy số điện thoại
            <span className="block text-sm text-muted">Quản trị viên và giáo viên của trường luôn thấy. Mặc định ẩn với học sinh.</span>
          </span>
        </label>
      </div>

      {school ? (
        <LogoUploader schoolId={school.id} path={school.logo_path} name={school.name} onChanged={onLogoChanged} />
      ) : (
        <p className="text-sm text-muted">Logo thêm được ngay sau khi tạo trường.</p>
      )}

      {error && <Notice tone="warn">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={busy}>
          <Save className="size-5" aria-hidden /> {school ? "Lưu thay đổi" : "Tạo trường"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Huỷ
        </Button>
      </div>
    </form>
  );
}
