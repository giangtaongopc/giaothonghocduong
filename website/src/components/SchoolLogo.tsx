import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, School, Trash2 } from "lucide-react";
import { Button, Notice } from "./ui";
import { ApiError, removeSchoolLogo, schoolLogoUrl, uploadSchoolLogo } from "@/lib/api";
import { LOGO_ACCEPT, prepareLogo } from "@/lib/image";

/** Logo trường (ảnh công khai trong Storage) hoặc biểu tượng trường khi chưa có logo. */
export function SchoolLogo({ path, name, size = 48 }: { path: string | null | undefined; name: string; size?: number }) {
  const url = schoolLogoUrl(path);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const box = { width: size, height: size };
  if (!url || brokenUrl === url)
    return (
      <span style={box} className="flex shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-ink" aria-hidden>
        <School style={{ width: size * 0.5, height: size * 0.5 }} />
      </span>
    );
  return (
    <img
      src={url}
      alt={`Logo ${name}`}
      style={box}
      loading="lazy"
      decoding="async"
      onError={() => setBrokenUrl(url)}
      className="shrink-0 rounded-2xl border border-line bg-white object-contain p-1"
    />
  );
}

/** Tải lên / đổi / xoá logo. Quyền kiểm tra ở server (admin hoặc giáo viên của trường). */
export function LogoUploader({ schoolId, path, name, onChanged }: { schoolId: string; path: string | null; name: string; onChanged: () => void | Promise<void> }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // chọn lại cùng file vẫn chạy
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const blob = await prepareLogo(file);
      await uploadSchoolLogo(schoolId, blob);
      await onChanged();
      setMsg({ tone: "safe", text: "Đã cập nhật logo." });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof Error ? err.message : "Chưa tải được logo." });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Xoá logo của “${name}”?`)) return;
    setBusy(true);
    setMsg(null);
    try {
      await removeSchoolLogo(schoolId);
      await onChanged();
      setMsg({ tone: "safe", text: "Đã xoá logo." });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa xoá được logo." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <span className="font-bold">Logo trường</span>
      <div className="flex flex-wrap items-center gap-3">
        <SchoolLogo path={path} name={name} size={72} />
        <input ref={fileRef} type="file" accept={LOGO_ACCEPT} className="sr-only" tabIndex={-1} onChange={onFile} aria-hidden />
        <Button type="button" variant="secondary" loading={busy} onClick={() => fileRef.current?.click()}>
          <ImagePlus className="size-5" aria-hidden /> {path ? "Đổi logo" : "Tải logo lên"}
        </Button>
        {path && (
          <Button type="button" variant="ghost" disabled={busy} onClick={() => void remove()}>
            <Trash2 className="size-5" aria-hidden /> Xoá
          </Button>
        )}
      </div>
      <p className="text-sm text-muted">PNG, JPG hoặc WebP. Ảnh tự thu nhỏ về 256×256 trước khi tải lên. Logo hiển thị công khai.</p>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  );
}
