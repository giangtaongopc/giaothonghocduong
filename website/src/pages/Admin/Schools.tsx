// Quản lý trường: tìm kiếm, lọc theo tỉnh, tạo / sửa (tên, mã trường, tỉnh, xã/phường, địa chỉ, SĐT, logo).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound, MapPin, Pencil, Phone, Plus, Search } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ProvincePicker } from "@/components/UnitPickers";
import { SchoolLogo } from "@/components/SchoolLogo";
import { ApiError, adminListSchools, type AdminSchool } from "@/lib/api";
import { matchesQuery } from "@/lib/text";
import { AdminHeader } from "./AdminLayout";
import { SchoolForm } from "./SchoolForm";
import { useAdminAccess } from "./adminAccess";

type Msg = { tone: "safe" | "warn"; text: string } | null;
type Editing = null | "new" | string; // string = id trường đang sửa

export default function Schools() {
  const [schools, setSchools] = useState<AdminSchool[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const canEdit = useAdminAccess().has("schools_edit");

  const reload = useCallback(async () => {
    try {
      setSchools(await adminListSchools());
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được danh sách trường.");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (editing) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [editing]);

  const filtered = useMemo(
    () =>
      (schools ?? []).filter(
        (s) =>
          (provinceId === null || s.province_id === provinceId) &&
          matchesQuery(`${s.name} ${s.ward ?? ""} ${s.province ?? ""} ${s.address ?? ""} ${s.province_code ?? ""}-${s.code ?? ""}`, query),
      ),
    [schools, provinceId, query],
  );

  const editingSchool = editing && editing !== "new" ? (schools?.find((s) => s.id === editing) ?? null) : null;

  return (
    <>
      <AdminHeader
        title="Trường học"
        intro="Tạo trường theo tỉnh và xã/phường mới (từ 01/7/2025). Mã trường dùng để tạo mã học sinh (VD: HN-ND-7A2-05)."
        actions={
          canEdit && <Button
            onClick={() => {
              setMsg(null);
              setEditing("new");
            }}
          >
            <Plus className="size-5" aria-hidden /> Thêm trường
          </Button>
        }
      />

      <div ref={formRef} className="scroll-mt-24">
        {editing === "new" && (
          <div className="mb-6">
            <SchoolForm
              school={null}
              onCancel={() => setEditing(null)}
              onLogoChanged={reload}
              schools={schools ?? []}
              onSaved={async ({ id }) => {
                await reload();
                setEditing(id); // mở luôn form sửa để thêm logo
                setMsg({ tone: "safe", text: "Đã tạo trường. Có thể thêm logo ngay bên dưới." });
              }}
            />
          </div>
        )}
        {editingSchool && (
          <div className="mb-6">
            <SchoolForm
              key={editingSchool.id}
              school={editingSchool}
              schools={schools ?? []}
              onCancel={() => setEditing(null)}
              onLogoChanged={reload}
              onSaved={async () => {
                await reload();
                setEditing(null);
                setMsg({ tone: "safe", text: "Đã lưu thông tin trường." });
              }}
            />
          </div>
        )}
      </div>

      {msg && (
        <Notice tone={msg.tone} className="mb-4">
          {msg.text}
        </Notice>
      )}

      <section className="card grid gap-4 p-4 md:p-5" aria-label="Danh sách trường">
        <div className="grid gap-3 md:grid-cols-[1fr_320px]">
          <label className="relative">
            <span className="sr-only">Tìm trường</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              className="min-h-12 w-full rounded-2xl border-2 border-line bg-white pr-4 pl-12"
              placeholder="Tìm theo tên trường, xã/phường, địa chỉ, mã…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <ProvincePicker label="Lọc theo tỉnh/thành" hideLabel placeholder="Tất cả tỉnh/thành" value={provinceId} onChange={setProvinceId} clearable />
        </div>

        {error ? (
          <Notice tone="warn">{error}</Notice>
        ) : !schools ? (
          <Spinner />
        ) : (
          <>
            <p className="text-sm text-muted" aria-live="polite">
              {filtered.length === schools.length ? `${schools.length} trường` : `${filtered.length} / ${schools.length} trường`}
            </p>
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-muted">{schools.length === 0 ? "Chưa có trường nào. Bấm “Thêm trường” để bắt đầu." : "Không có trường nào khớp bộ lọc."}</p>
            ) : (
              <ul className="grid gap-3">
                {filtered.map((s) => (
                  <SchoolRow
                    key={s.id}
                    s={s}
                    onEdit={
                      canEdit
                        ? () => {
                            setMsg(null);
                            setEditing(s.id);
                          }
                        : undefined
                    }
                  />
                ))}
              </ul>
            )}
          </>
        )}
        <p className="text-sm text-muted">Mã trường không đổi được khi trường đã có tài khoản học sinh (mã học sinh sẽ sai).</p>
      </section>
    </>
  );
}

function SchoolRow({ s, onEdit }: { s: AdminSchool; onEdit?: () => void }) {
  return (
    <li className="grid gap-3 rounded-2xl border border-line bg-white p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="flex min-w-0 gap-3">
        <SchoolLogo path={s.logo_path} name={s.name} size={52} />
        <div className="min-w-0">
          <p className="font-bold">{s.name}</p>
          <p className="flex items-start gap-1 text-sm text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{[s.address, s.ward, s.province].filter(Boolean).join(", ") || "Chưa có tỉnh/xã – bấm Sửa để bổ sung"}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span>
              <strong>{s.students}</strong> học sinh · <strong>{s.teachers}</strong> giáo viên
            </span>
            {s.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="size-4" aria-hidden /> {s.phone}
                {s.phone_public ? (
                  <Eye className="size-4 text-safe-ink" role="img" aria-label="Học sinh của trường thấy số này" />
                ) : (
                  <EyeOff className="size-4 text-muted" role="img" aria-label="Ẩn với học sinh" />
                )}
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {s.code ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-2 font-mono text-lg font-bold" title="Mã tỉnh - mã trường">
            <KeyRound className="size-4" aria-hidden /> {s.province_code}-{s.code}
          </span>
        ) : (
          <span className="rounded-full bg-danger-soft px-3 py-2 text-sm font-bold text-danger-ink">Chưa có mã trường</span>
        )}
        {onEdit && (
          <Button variant="secondary" onClick={onEdit}>
            <Pencil className="size-4" aria-hidden /> Sửa
          </Button>
        )}
      </div>
    </li>
  );
}
