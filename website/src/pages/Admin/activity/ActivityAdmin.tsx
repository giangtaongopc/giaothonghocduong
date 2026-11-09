// /admin/hoat-dong – QUẢN TRỊ HOẠT ĐỘNG (migration 055–056; quyền "activity" + đăng nhập 2 lớp): bài viết, album, banner,
// thư viện ảnh, danh mục & nhãn, giấy đồng ý, hàng chờ duyệt, nhật ký. Soạn bài / album mở ở trang riêng.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, Outlet, useMatch, useSearchParams } from "react-router";
import { FilePlus2, Pencil, Search, Trash2 } from "lucide-react";
import { Button, LinkButton, Notice, Spinner } from "@/components/ui";
import { slugify } from "@/activity/doc";
import { publicUrl } from "@/activity/mediaApi";
import { MediaLibrary } from "@/activity/admin/MediaLibrary";
import { deleteCategory, deleteTag, getBootstrap, listPosts, saveCategory, saveTag, type Bootstrap, type PostRow, type PostStatus } from "@/activity/adminApi";
import { BootCtx, StatusBadge, errText, field, useBoot } from "./widgets";
import { AlbumsTab } from "./AlbumEditor";
import { BannersTab } from "./Banners";
import { ConsentsTab } from "./Consents";
import { LogTab, QueueTab } from "./Queue";

const TABS = [
  { id: "bai-viet", label: "Bài viết" },
  { id: "album", label: "Album ảnh" },
  { id: "banner", label: "Banner", manager: true },
  { id: "thu-vien", label: "Thư viện ảnh" },
  { id: "danh-muc", label: "Danh mục & nhãn", manager: true },
  { id: "dong-y", label: "Giấy đồng ý", manager: true },
  { id: "cho-duyet", label: "Chờ duyệt" },
  { id: "nhat-ky", label: "Nhật ký", manager: true },
] as const;

export default function ActivityAdmin() {
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setBoot(await getBootstrap());
      setErr(null);
    } catch (e) {
      setErr(errText(e));
    }
  }, []);
  useEffect(() => void reload(), [reload]);
  const editing = useMatch("/admin/hoat-dong/:kind/:id");
  if (err) return <Notice tone="warn">{err}</Notice>;
  if (!boot) return <Spinner label="Đang mở trang Hoạt động…" />;
  return <BootCtx.Provider value={{ boot, reload }}>{editing ? <Outlet /> : <Tabs />}</BootCtx.Provider>;
}

function Tabs() {
  const { boot } = useBoot();
  const [sp, setSp] = useSearchParams();
  const tabs = TABS.filter((t) => !("manager" in t) || boot.is_manager);
  const tab = tabs.find((t) => t.id === sp.get("tab"))?.id ?? "bai-viet";
  const body: Record<string, ReactNode> = {
    "bai-viet": <PostsTab />,
    album: <AlbumsTab />,
    banner: <BannersTab />,
    "thu-vien": <MediaLibrary boot={boot} mode="manage" />,
    "danh-muc": <CategoriesTab />,
    "dong-y": <ConsentsTab />,
    "cho-duyet": <QueueTab />,
    "nhat-ky": <LogTab />,
  };
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div>
        <h1 className="text-3xl">Hoạt động</h1>
        <p className="text-muted">Bài viết, album ảnh, banner hiển thị ở trang Hoạt động và trang chủ.</p>
      </div>
      <nav aria-label="Mục Hoạt động" className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSp({ tab: t.id })}
            aria-current={tab === t.id ? "page" : undefined}
            className={`min-h-11 shrink-0 rounded-t-xl px-4 font-bold ${tab === t.id ? "bg-white text-ink shadow-[inset_0_-3px_0_var(--color-primary)]" : "text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {body[tab]}
    </div>
  );
}

const FILTERS: { v: PostStatus | null; label: string }[] = [
  { v: null, label: "Tất cả" },
  { v: "published", label: "Đã đăng" },
  { v: "scheduled", label: "Hẹn giờ" },
  { v: "pending", label: "Chờ duyệt" },
  { v: "draft", label: "Bản nháp" },
  { v: "archived", label: "Lưu trữ" },
];

function PostsTab() {
  const [rows, setRows] = useState<PostRow[] | null>(null);
  const [status, setStatus] = useState<PostStatus | null>(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      listPosts(status, q.trim() || undefined)
        .then((r) => (setRows(r), setErr(null)))
        .catch((e) => setErr(errText(e)));
    }, 200);
    return () => clearTimeout(t);
  }, [status, q]);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <LinkButton to="/admin/hoat-dong/bai-viet/moi">
          <FilePlus2 className="size-5" aria-hidden /> Viết bài mới
        </LinkButton>
        <label className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className={`${field} pl-9`} placeholder="Tìm theo tiêu đề…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={status === f.v}
            onClick={() => setStatus(f.v)}
            className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${status === f.v ? "border-ink bg-primary" : "border-line bg-white"}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {err && <Notice tone="warn">{err}</Notice>}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-muted">Chưa có bài nào. Bấm “Viết bài mới”.</p>
      ) : (
        <ul className="grid gap-2">
          {rows.map((p) => (
            <li key={p.id}>
              <Link
                to={`/admin/hoat-dong/bai-viet/${p.id}`}
                className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-line bg-white p-2 hover:border-primary md:grid-cols-[96px_minmax(0,1fr)_auto]"
              >
                {p.thumb?.sm ? (
                  <img src={publicUrl(p.thumb.sm)} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
                ) : (
                  <span className="grid aspect-[4/3] place-items-center rounded-xl bg-cream text-xs text-muted">Chưa có ảnh</span>
                )}
                <span className="grid gap-0.5">
                  <span className="font-extrabold">{p.title}</span>
                  <span className="text-sm text-muted">
                    {p.category ?? "Chưa phân loại"} · {p.author ?? "—"}
                    {p.school && ` · ${p.school}`} · sửa {new Date(p.updated_at).toLocaleDateString("vi-VN")}
                    {p.status === "scheduled" && p.publish_at && ` · đăng lúc ${new Date(p.publish_at).toLocaleString("vi-VN")}`}
                  </span>
                  {p.reject_reason && p.status === "draft" && <span className="text-sm text-danger-ink">Bị trả lại: {p.reject_reason}</span>}
                </span>
                <span className="col-span-2 flex items-center gap-2 md:col-span-1">
                  <StatusBadge s={p.status} />
                  <Pencil className="size-4 text-muted" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CategoriesTab() {
  const { boot, reload } = useBoot();
  const [edit, setEdit] = useState<{ id?: string; name: string; slug: string; description: string; sort: number } | null>(null);
  const [tag, setTag] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      await reload();
      return true;
    } catch (e) {
      setErr(errText(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="grid content-start gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Danh mục bài viết</h2>
          <Button type="button" variant="secondary" onClick={() => setEdit({ name: "", slug: "", description: "", sort: boot.categories.length + 1 })}>
            Thêm danh mục
          </Button>
        </div>
        {err && <Notice tone="warn">{err}</Notice>}
        {edit && (
          <div className="grid gap-2 rounded-2xl border-2 border-primary bg-white p-3">
            <input
              className={field}
              placeholder="Tên danh mục"
              maxLength={60}
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value, slug: edit.id ? edit.slug : slugify(e.target.value) })}
            />
            <input
              className={field}
              placeholder="Đường dẫn (chữ không dấu)"
              maxLength={60}
              value={edit.slug}
              onChange={(e) => setEdit({ ...edit, slug: slugify(e.target.value) })}
            />
            <input
              className={field}
              placeholder="Mô tả ngắn (tuỳ chọn)"
              maxLength={300}
              value={edit.description}
              onChange={(e) => setEdit({ ...edit, description: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm">
              Thứ tự
              <input type="number" className={`${field} w-24`} value={edit.sort} onChange={(e) => setEdit({ ...edit, sort: Number(e.target.value) })} />
            </label>
            <div className="flex gap-2">
              <Button
                type="button"
                loading={busy}
                onClick={() =>
                  void run(() => saveCategory({ ...edit, name: edit.name.trim(), description: edit.description.trim() || null })).then(
                    (ok) => ok && setEdit(null),
                  )
                }
              >
                Lưu danh mục
              </Button>
              <Button type="button" variant="secondary" onClick={() => setEdit(null)}>
                Huỷ
              </Button>
            </div>
          </div>
        )}
        <ul className="grid gap-2">
          {boot.categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-white p-3">
              <span>
                <b>{c.name}</b>{" "}
                <span className="text-sm text-muted">
                  /{c.slug} · {c.posts} bài
                </span>
                {c.description && <span className="block text-sm text-muted">{c.description}</span>}
              </span>
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => setEdit({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", sort: c.sort })}
                  className="rounded-full p-2 hover:bg-cream"
                  aria-label={`Sửa ${c.name}`}
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => window.confirm(`Xoá danh mục “${c.name}”? ${c.posts} bài sẽ về “Chưa phân loại”.`) && void run(() => deleteCategory(c.id))}
                  className="rounded-full p-2 text-danger-ink hover:bg-danger-soft"
                  aria-label={`Xoá ${c.name}`}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid content-start gap-3">
        <h2 className="text-xl">Nhãn chủ đề</h2>
        <div className="flex gap-2">
          <input className={field} placeholder="Nhãn mới, VD: Đội mũ bảo hiểm" maxLength={60} value={tag} onChange={(e) => setTag(e.target.value)} />
          <Button
            type="button"
            variant="secondary"
            disabled={tag.trim().length < 2}
            onClick={() => void run(() => saveTag(slugify(tag), tag.trim())).then((ok) => ok && setTag(""))}
          >
            Thêm
          </Button>
        </div>
        <ul className="flex flex-wrap gap-2">
          {boot.tags.map((t) => (
            <li key={t.slug} className="flex items-center gap-1 rounded-full border border-line bg-white py-1 pr-1 pl-3 text-sm font-bold">
              {t.label}
              <button
                type="button"
                onClick={() => window.confirm(`Xoá nhãn “${t.label}”?`) && void run(() => deleteTag(t.slug))}
                className="rounded-full p-1 text-danger-ink hover:bg-danger-soft"
                aria-label={`Xoá nhãn ${t.label}`}
              >
                <Trash2 className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
