// Quản trị viên (chỉ super admin): cấp quyền admin theo email, bật/tắt từng mục admin được xem / thao tác, thu hồi.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Crown, Save, UserMinus, UserPlus } from "lucide-react";
import { Badge, Button, Notice, Spinner } from "@/components/ui";
import { ADMIN_PERMS, ADMIN_PERM_LABELS, ApiError, saListAdmins, saRevokeAdmin, saSetAdmin, saSetAdminPerms, type AdminPerm, type AdminRow } from "@/lib/api";
import { emailSchema, firstError } from "@/lib/schemas";
import { AdminHeader } from "./AdminLayout";

type Msg = { tone: "safe" | "warn"; text: string } | null;
const input = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4";

function PermChecklist({ value, onChange, idPrefix }: { value: Set<AdminPerm>; onChange: (next: Set<AdminPerm>) => void; idPrefix: string }) {
  return (
    <fieldset className="grid gap-2 sm:grid-cols-2">
      <legend className="sr-only">Quyền</legend>
      {ADMIN_PERMS.map((p) => (
        <label key={p} htmlFor={`${idPrefix}-${p}`} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white p-3 has-[:checked]:border-ink">
          <input
            id={`${idPrefix}-${p}`}
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-[#1f2a44]"
            checked={value.has(p)}
            onChange={(e) => {
              const next = new Set(value);
              if (e.target.checked) next.add(p);
              else next.delete(p);
              onChange(next);
            }}
          />
          <span>
            <span className="block font-bold">{ADMIN_PERM_LABELS[p].title}</span>
            <span className="block text-sm text-muted">{ADMIN_PERM_LABELS[p].hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export default function Admins() {
  const [admins, setAdmins] = useState<AdminRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const [email, setEmail] = useState("");
  const [newPerms, setNewPerms] = useState<Set<AdminPerm>>(new Set(["overview", "schools_view", "scores"]));
  const [busy, setBusy] = useState(false);

  const reload = useCallback(async () => {
    try {
      setAdmins(await saListAdmins());
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được danh sách quản trị viên.");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function add(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setMsg({ tone: "warn", text: firstError(parsed.error) });
    setBusy(true);
    try {
      await saSetAdmin(parsed.data, [...newPerms]);
      setMsg({ tone: "safe", text: `Đã cấp quyền quản trị cho ${parsed.data}.` });
      setEmail("");
      await reload();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa cấp được quyền." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminHeader title="Quản trị viên" intro="Chỉ quản trị cao nhất thấy mục này. Bật / tắt từng mục mà mỗi admin được xem và thao tác." />

      <section className="card mb-6 grid gap-4 p-4 md:p-5" aria-labelledby="add-admin">
        <h2 id="add-admin" className="text-xl">
          Thêm quản trị viên
        </h2>
        <Notice tone="info">
          Người được cấp cần <strong>đăng nhập website một lần</strong> (tab “Thầy cô”) trước. Tài khoản học sinh (đăng nhập bằng mã) không cấp quyền được.
        </Notice>
        <form onSubmit={add} className="grid gap-4">
          <label className="max-w-xl">
            <span className="mb-1 block font-bold">Email</span>
            <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@vidu.vn" />
          </label>
          <PermChecklist value={newPerms} onChange={setNewPerms} idPrefix="new" />
          {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
          <div>
            <Button type="submit" loading={busy}>
              <UserPlus className="size-5" aria-hidden /> Cấp quyền quản trị
            </Button>
          </div>
        </form>
      </section>

      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !admins ? (
        <Spinner />
      ) : (
        <section className="grid gap-3" aria-label="Danh sách quản trị viên">
          {admins.map((a) => (a.role === "super_admin" ? <SuperRow key={a.user_id} a={a} /> : <AdminCard key={a.user_id} a={a} onChanged={reload} />))}
          {admins.length === 1 && <p className="text-muted">Chưa có quản trị viên nào khác.</p>}
        </section>
      )}
    </>
  );
}

function SuperRow({ a }: { a: AdminRow }) {
  return (
    <div className="card flex flex-wrap items-center gap-3 p-4">
      <Crown className="size-6 text-primary-dark" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{a.email}</p>
        <p className="text-sm text-muted">{a.display_name}</p>
      </div>
      <Badge tone="safe">Quản trị cao nhất – toàn quyền</Badge>
    </div>
  );
}

function AdminCard({ a, onChanged }: { a: AdminRow; onChanged: () => Promise<void> }) {
  const [perms, setPerms] = useState<Set<AdminPerm>>(new Set(a.perms));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const dirty = perms.size !== a.perms.length || a.perms.some((p) => !perms.has(p));

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await saSetAdminPerms(a.user_id, [...perms]);
      setMsg({ tone: "safe", text: "Đã lưu quyền." });
      await onChanged();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa lưu được." });
    } finally {
      setBusy(false);
    }
  }

  async function revoke() {
    if (!window.confirm(`Thu hồi quyền quản trị của ${a.email}?`)) return;
    setBusy(true);
    try {
      await saRevokeAdmin(a.user_id);
      await onChanged();
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa thu hồi được." });
      setBusy(false);
    }
  }

  return (
    <div className="card grid gap-4 p-4 md:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{a.email}</p>
          <p className="text-sm text-muted">
            {a.display_name}
            {a.school_name && ` · ${a.school_name}`}
          </p>
        </div>
        <Badge tone="info">{perms.size} / {ADMIN_PERMS.length} quyền</Badge>
      </div>
      <PermChecklist value={perms} onChange={setPerms} idPrefix={a.user_id} />
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void save()} loading={busy} disabled={!dirty}>
          <Save className="size-5" aria-hidden /> Lưu quyền
        </Button>
        <Button variant="ghost" onClick={() => void revoke()} disabled={busy}>
          <UserMinus className="size-5" aria-hidden /> Thu hồi quyền quản trị
        </Button>
      </div>
    </div>
  );
}
