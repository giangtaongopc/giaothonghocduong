// ALBUM ẢNH: danh sách (tab) + trang soạn: chọn nhiều ảnh từ thư viện, kéo thả để sắp xếp (hoặc nút ← →), chú thích từng
// ảnh, chọn ảnh bìa, gắn giấy đồng ý (bắt buộc khi album có ảnh học sinh), đăng / gửi duyệt.
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Star, Trash2, Users } from "lucide-react";
import { Button, LinkButton, Notice, Spinner } from "@/components/ui";
import { slugify } from "@/activity/doc";
import { publicUrl } from "@/activity/mediaApi";
import { MediaLibrary } from "@/activity/admin/MediaLibrary";
import { deleteAlbum, getAlbum, listAlbums, saveAlbum, setAlbumStatus, type AlbumItem, type AlbumRow, type AlbumStatus } from "@/activity/adminApi";
import { Modal, StatusBadge, errText, field, useBoot } from "./widgets";

export function AlbumsTab() {
  const [rows, setRows] = useState<AlbumRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    listAlbums()
      .then(setRows)
      .catch((e) => setErr(errText(e)));
  }, []);
  return (
    <div className="grid gap-3">
      <LinkButton to="/admin/hoat-dong/album/moi" className="justify-self-start">
        <ImagePlus className="size-5" aria-hidden /> Tạo album mới
      </LinkButton>
      {err && <Notice tone="warn">{err}</Notice>}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-muted">Chưa có album nào.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((a) => (
            <li key={a.id}>
              <Link to={`/admin/hoat-dong/album/${a.id}`} className="grid gap-2 rounded-2xl border border-line bg-white p-2 hover:border-primary">
                {a.cover?.md ? (
                  <img src={publicUrl(a.cover.md)} alt="" className="aspect-video w-full rounded-xl object-cover" />
                ) : (
                  <span className="grid aspect-video place-items-center rounded-xl bg-cream text-sm text-muted">Chưa có ảnh</span>
                )}
                <span className="px-1 font-extrabold">{a.title}</span>
                <span className="flex flex-wrap items-center gap-2 px-1 pb-1 text-sm text-muted">
                  <StatusBadge s={a.status} /> {a.items} ảnh {a.school && `· ${a.school}`}
                  {a.event_date && ` · ${new Date(a.event_date).toLocaleDateString("vi-VN")}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface Form {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  event_date: string;
  school_id: string;
  show_school: boolean;
  consent_id: string;
  cover_id: string | null;
  items: AlbumItem[];
  tags: string[];
}

export default function AlbumEditor() {
  const { id } = useParams();
  const isNew = id === "moi";
  const nav = useNavigate();
  const { boot } = useBoot();
  const [f, setF] = useState<Form>({
    title: "",
    slug: "",
    summary: "",
    event_date: "",
    school_id: boot.school_id ?? "",
    show_school: false,
    consent_id: "",
    cover_id: null,
    items: [],
    tags: [],
  });
  const [status, setStatus] = useState<AlbumStatus>("draft");
  const [reject, setReject] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (isNew || !id) return;
    try {
      const a = await getAlbum(id);
      setF({
        id: a.id,
        title: a.title,
        slug: a.slug,
        summary: a.summary ?? "",
        event_date: a.event_date ?? "",
        school_id: a.school_id ?? "",
        show_school: a.show_school,
        consent_id: a.consent_id ?? "",
        cover_id: a.cover_id,
        items: a.items,
        tags: a.tags,
      });
      setStatus(a.status);
      setReject(a.reject_reason);
    } catch (e) {
      setErr(errText(e));
    } finally {
      setLoaded(true);
    }
  }, [id, isNew]);
  useEffect(() => void load(), [load]);

  const save = async (): Promise<string | null> => {
    setErr(null);
    setOk(null);
    if (f.title.trim().length < 3) return (setErr("Tên album cần ít nhất 3 ký tự."), null);
    setBusy(true);
    try {
      const r = await saveAlbum({
        id: f.id,
        title: f.title.trim(),
        slug: f.slug || slugify(f.title),
        summary: f.summary.trim() || null,
        event_date: f.event_date || null,
        school_id: f.school_id || null,
        show_school: f.show_school,
        consent_id: f.consent_id || null,
        cover_id: f.cover_id,
        items: f.items.map((i) => ({ media_id: i.media_id, caption: i.caption?.trim() || null })),
        tags: f.tags,
      });
      setOk("Đã lưu album.");
      if (isNew) nav(`/admin/hoat-dong/album/${r.id}`, { replace: true });
      else await load();
      return r.id;
    } catch (e) {
      setErr(errText(e));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const act = async (action: "publish" | "submit" | "unpublish" | "archive" | "reject") => {
    let reason: string | undefined;
    if (action === "reject") {
      reason = window.prompt("Lý do trả lại album:")?.trim();
      if (!reason) return;
    }
    const aid = action === "publish" || action === "submit" ? await save() : (f.id ?? null);
    if (!aid) return;
    try {
      const s = await setAlbumStatus(aid, action, reason);
      setOk({ published: "Đã đăng album.", pending: "Đã gửi album chờ duyệt.", draft: "Album về bản nháp.", archived: "Đã lưu trữ album." }[s]);
      await load();
    } catch (e) {
      setErr(errText(e));
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= f.items.length) return;
    const items = [...f.items];
    const [x] = items.splice(from, 1);
    items.splice(to, 0, x);
    setF({ ...f, items });
  };

  if (!loaded) return <Spinner label="Đang mở album…" />;
  const people = f.items.some((i) => i.has_people);
  const consents = boot.consents.filter((c) => !f.school_id || c.school_id === f.school_id);

  return (
    <div className="grid gap-4">
      <Link to="/admin/hoat-dong?tab=album" className="inline-flex min-h-11 items-center gap-2 justify-self-start font-bold text-muted hover:text-ink">
        <ArrowLeft className="size-5" aria-hidden /> Tất cả album
      </Link>
      {reject && status === "draft" && (
        <Notice tone="warn" title="Album bị trả lại">
          {reject}
        </Notice>
      )}
      {err && <Notice tone="danger">{err}</Notice>}
      {ok && <Notice tone="safe">{ok}</Notice>}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-3">
          <input
            className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-2xl font-extrabold focus:border-primary"
            placeholder="Tên album, VD: Buổi trải nghiệm điểm mù xe tải – THCS …"
            maxLength={160}
            value={f.title}
            onChange={(e) => setF({ ...f, title: e.target.value, slug: f.id ? f.slug : slugify(e.target.value) })}
          />
          <textarea
            className={field}
            rows={2}
            maxLength={1000}
            placeholder="Mô tả album"
            value={f.summary}
            onChange={(e) => setF({ ...f, summary: e.target.value })}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold">{f.items.length} ảnh · kéo thả để sắp xếp, bấm ★ để chọn ảnh bìa</p>
            <Button type="button" variant="secondary" onClick={() => setAdding(true)}>
              <ImagePlus className="size-5" aria-hidden /> Thêm ảnh
            </Button>
          </div>
          {f.items.length === 0 ? (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="grid h-48 place-items-center rounded-2xl border-2 border-dashed border-line bg-white font-bold text-muted"
            >
              Bấm để thêm ảnh từ thư viện (tải ảnh mới cũng ở đó)
            </button>
          ) : (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {f.items.map((it, k) => (
                <li
                  key={it.media_id}
                  draggable
                  onDragStart={() => setDrag(k)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => drag !== null && (move(drag, k), setDrag(null))}
                  className={`grid gap-1 rounded-2xl border-2 bg-white p-1.5 ${f.cover_id === it.media_id ? "border-primary" : "border-line"} ${drag === k ? "opacity-50" : ""}`}
                >
                  <div className="relative">
                    {it.keys.sm && <img src={publicUrl(it.keys.sm)} alt={it.alt ?? ""} className="aspect-square w-full cursor-grab rounded-xl object-cover" />}
                    {it.has_people && (
                      <span className="absolute top-1 left-1 inline-flex items-center gap-0.5 rounded bg-ink/80 px-1 text-[11px] font-bold text-white">
                        <Users className="size-3" aria-hidden /> Có người
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setF({ ...f, cover_id: f.cover_id === it.media_id ? null : it.media_id })}
                      className={`absolute top-1 right-1 rounded-full p-1 ${f.cover_id === it.media_id ? "bg-primary" : "bg-white/90"}`}
                      aria-label="Chọn làm ảnh bìa"
                      title="Ảnh bìa"
                    >
                      <Star className="size-4" aria-hidden />
                    </button>
                  </div>
                  <input
                    className="rounded-lg border border-line px-2 py-1 text-xs"
                    placeholder="Chú thích (không ghi họ tên)"
                    maxLength={300}
                    value={it.caption ?? ""}
                    onChange={(e) => setF({ ...f, items: f.items.map((x, j) => (j === k ? { ...x, caption: e.target.value } : x)) })}
                  />
                  <div className="flex justify-between">
                    <button type="button" onClick={() => move(k, k - 1)} className="rounded-full p-1 hover:bg-cream" aria-label="Lên trước">
                      <ChevronLeft className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== k), cover_id: f.cover_id === it.media_id ? null : f.cover_id })}
                      className="rounded-full p-1 text-danger-ink hover:bg-danger-soft"
                      aria-label="Bỏ khỏi album"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                    <button type="button" onClick={() => move(k, k + 1)} className="rounded-full p-1 hover:bg-cream" aria-label="Ra sau">
                      <ChevronRight className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="grid gap-3 lg:sticky lg:top-4">
          <section className="grid gap-2 rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="font-bold">Xuất bản</p>
              <StatusBadge s={status} />
            </div>
            <Button type="button" variant="secondary" loading={busy} onClick={() => void save()}>
              Lưu album
            </Button>
            {boot.is_manager ? (
              <>
                {status !== "published" && (
                  <Button type="button" loading={busy} onClick={() => void act("publish")}>
                    Đăng album
                  </Button>
                )}
                {status === "pending" && (
                  <Button type="button" variant="secondary" onClick={() => void act("reject")}>
                    Trả lại kèm lý do
                  </Button>
                )}
                {status === "published" && (
                  <Button type="button" variant="secondary" onClick={() => void act("unpublish")}>
                    Gỡ xuống (về nháp)
                  </Button>
                )}
              </>
            ) : (
              status === "draft" && (
                <Button type="button" loading={busy} onClick={() => void act("submit")}>
                  Gửi quản trị duyệt
                </Button>
              )
            )}
            {f.id && (
              <button
                type="button"
                onClick={() =>
                  window.confirm("Xoá album? Ảnh vẫn còn trong thư viện.") &&
                  void deleteAlbum(f.id!)
                    .then(() => nav("/admin/hoat-dong?tab=album"))
                    .catch((e) => setErr(errText(e)))
                }
                className="justify-self-start text-sm font-bold text-danger-ink underline"
              >
                Xoá album
              </button>
            )}
          </section>
          <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm">
            <label className="grid gap-1">
              <span className="font-bold">Ngày diễn ra</span>
              <input type="date" className={field} value={f.event_date} onChange={(e) => setF({ ...f, event_date: e.target.value })} />
            </label>
            {boot.is_manager && (
              <label className="grid gap-1">
                <span className="font-bold">Trường</span>
                <select className={field} value={f.school_id} onChange={(e) => setF({ ...f, school_id: e.target.value, consent_id: "" })}>
                  <option value="">– Không thuộc trường nào –</option>
                  {boot.schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={f.show_school} onChange={(e) => setF({ ...f, show_school: e.target.checked })} /> Hiện tên trường công khai
            </label>
            <label className="grid gap-1">
              <span className="font-bold">
                Giấy đồng ý chụp & đăng ảnh {people && <span className="text-danger-ink">(bắt buộc – album có ảnh học sinh)</span>}
              </span>
              <select className={field} value={f.consent_id} onChange={(e) => setF({ ...f, consent_id: e.target.value })}>
                <option value="">– Chưa gắn –</option>
                {consents.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.event_name} {c.valid ? "" : "(hết hiệu lực)"}
                  </option>
                ))}
              </select>
            </label>
            <p className="font-bold">Nhãn</p>
            <div className="flex flex-wrap gap-1">
              {boot.tags.map((t) => {
                const on = f.tags.includes(t.slug);
                return (
                  <button
                    key={t.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setF({ ...f, tags: on ? f.tags.filter((x) => x !== t.slug) : [...f.tags, t.slug] })}
                    className={`rounded-full border-2 px-2 py-0.5 text-xs font-bold ${on ? "border-ink bg-primary" : "border-line"}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
      {adding && (
        <Modal title="Thêm ảnh vào album (bấm từng ảnh)" onClose={() => setAdding(false)} wide>
          <MediaLibrary
            boot={boot}
            mode="pick"
            onPick={(m) =>
              setF((cur) =>
                cur.items.some((i) => i.media_id === m.id)
                  ? cur
                  : {
                      ...cur,
                      items: [
                        ...cur.items,
                        {
                          media_id: m.id,
                          caption: m.caption,
                          keys: m.keys,
                          alt: m.alt,
                          width: m.width,
                          height: m.height,
                          blurhash: m.blurhash,
                          has_people: m.has_people,
                          status: m.status,
                        },
                      ],
                    },
              )
            }
          />
          <Button type="button" onClick={() => setAdding(false)} className="justify-self-end">
            Xong ({f.items.length} ảnh)
          </Button>
        </Modal>
      )}
    </div>
  );
}
