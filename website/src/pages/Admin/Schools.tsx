// Quản lý trường: tìm kiếm, lọc theo tỉnh, tạo / sửa (tỉnh, xã/phường, địa chỉ, SĐT, logo), mã tham gia.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Copy, Eye, EyeOff, KeyRound, MapPin, Pencil, Phone, Plus, RefreshCw, Search } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ProvincePicker } from "@/components/UnitPickers";
import { SchoolLogo } from "@/components/SchoolLogo";
import { ApiError, adminListSchools, adminRotateJoinCode, type AdminSchool } from "@/lib/api";
import { matchesQuery } from "@/lib/text";
import { AdminHeader } from "./AdminLayout";
import { SchoolForm } from "./SchoolForm";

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
          matchesQuery(`${s.name} ${s.ward ?? ""} ${s.province ?? ""} ${s.address ?? ""} ${s.join_code}`, query),
      ),
    [schools, provinceId, query],
  );

  const editingSchool = editing && editing !== "new" ? (schools?.find((s) => s.id === editing) ?? null) : null;

  async function rotate(s: AdminSchool) {
    if (!window.confirm(`Đổi mã tham gia của “${s.name}”? Mã cũ sẽ không dùng được nữa (học sinh đã tham gia không bị ảnh hưởng).`)) return;
    try {
      const code = await adminRotateJoinCode(s.id);
      setMsg({ tone: "safe", text: `Mã mới của “${s.name}”: ${code}` });
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa đổi được mã." });
    }
  }

  return (
    <>
      <AdminHeader
        title="Trường học"
        intro="Tạo trường theo tỉnh và xã/phường mới (từ 01/7/2025), phát mã tham gia cho học sinh."
        actions={
          <Button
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
              onSaved={async ({ id, joinCode }) => {
                await reload();
                setEditing(id); // mở luôn form sửa để thêm logo
                setMsg({ tone: "safe", text: `Đã tạo trường – mã tham gia: ${joinCode}. Có thể thêm logo ngay bên dưới.` });
              }}
            />
          </div>
        )}
        {editingSchool && (
          <div className="mb-6">
            <SchoolForm
              key={editingSchool.id}
              school={editingSchool}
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
                    onEdit={() => {
                      setMsg(null);
                      setEditing(s.id);
                    }}
                    onRotate={() => void rotate(s)}
                  />
                ))}
              </ul>
            )}
          </>
        )}
        <p className="text-sm text-muted">Mã tham gia chỉ phát trong lớp, không đăng công khai. Nếu mã bị lộ, bấm “Đổi mã”.</p>
      </section>
    </>
  );
}

function SchoolRow({ s, onEdit, onRotate }: { s: AdminSchool; onEdit: () => void; onRotate: () => void }) {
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
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-2 font-mono text-lg font-bold">
          <KeyRound className="size-4" aria-hidden /> {s.join_code}
        </span>
        <Button variant="ghost" onClick={() => void navigator.clipboard?.writeText(s.join_code)} aria-label={`Sao chép mã ${s.join_code}`}>
          <Copy className="size-5" aria-hidden />
        </Button>
        <Button variant="secondary" onClick={onRotate}>
          <RefreshCw className="size-4" aria-hidden /> Đổi mã
        </Button>
        <Button variant="secondary" onClick={onEdit}>
          <Pencil className="size-4" aria-hidden /> Sửa
        </Button>
      </div>
    </li>
  );
}
