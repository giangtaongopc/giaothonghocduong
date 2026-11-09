// SOẠN BÀI VIẾT kiểu WordPress: tiêu đề + đường dẫn, trình soạn có thanh định dạng, tóm tắt, SEO (cột trái);
// Xuất bản (lưu nháp / xem trước / đăng / hẹn giờ / gửi duyệt), danh mục (thêm mới ngay tại chỗ), nhãn, ảnh đại diện,
// ảnh bìa, bình luận, trường, lịch sử sửa (xem / khôi phục) (cột phải). Máy chủ kiểm lại mọi thứ khi lưu.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, CalendarClock, Eye, History, Plus, Send, Trash2 } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { docMediaIds, slugify, type DocNode } from "@/activity/doc";
import { DocView, MediaImg, type DocMedia } from "@/activity/DocView";
import { EditorCacheContext, type EditorCache } from "@/activity/editor/nodes";
import { cleanBlocks } from "@/activity/editor/RichEditor";
import {
  deletePost,
  getPost,
  getRevision,
  mediaInfo,
  restoreRevision,
  saveCategory,
  savePost,
  setPostStatus,
  type Keys,
  type Post,
  type PostInput,
} from "@/activity/adminApi";
import { AlbumPicker, ImageBox, Modal, QuizPicker, StatusBadge, errText, field, useBoot, usePicker } from "./widgets";

const RichEditor = lazy(() => import("@/activity/editor/RichEditor").then((m) => ({ default: m.RichEditor })));

type Form = Omit<PostInput, "blocks"> & { blocks: DocNode[] };
const EMPTY: Form = {
  title: "",
  slug: "",
  summary: "",
  blocks: [],
  category_id: null,
  cover_id: null,
  thumb_id: null,
  share_image_id: null,
  comment_mode: "preset",
  format: "article",
  video_seconds: null,
  school_id: null,
  show_school: false,
  seo_title: "",
  seo_description: "",
  tags: [],
};

const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function PostEditor() {
  const { id } = useParams();
  const isNew = id === "moi";
  const nav = useNavigate();
  const { boot, reload } = useBoot();
  const [form, setForm] = useState<Form>(EMPTY);
  const [post, setPost] = useState<Post | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loaded, setLoaded] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [rev, setRev] = useState<{ version: number; title: string; blocks: DocNode[]; by: string | null; edited_at: string } | null>(null);
  const [when, setWhen] = useState("");
  const [newCat, setNewCat] = useState("");
  const [modal, setModal] = useState<null | { kind: "quiz" | "album"; resolve: (id: string | null) => void }>(null);
  const cache = useRef<EditorCache>({ media: {}, quiz: {}, album: {} });
  const [, force] = useState(0);
  const picker = usePicker();
  const editorKey = useRef(0);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
  };

  const remember = useCallback(async (ids: string[]) => {
    const need = ids.filter((x) => x && !cache.current.media[x]);
    if (!need.length) return;
    const rows = await mediaInfo(need).catch(() => []);
    for (const r of rows) cache.current.media[r.id] = r;
    force((n) => n + 1);
  }, []);

  const load = useCallback(async () => {
    if (isNew || !id) return;
    try {
      const p = await getPost(id);
      setPost(p);
      setForm({
        id: p.id,
        version: p.version,
        title: p.title,
        slug: p.slug,
        summary: p.summary ?? "",
        blocks: p.blocks,
        category_id: p.category_id,
        cover_id: p.cover_id,
        thumb_id: p.thumb_id,
        share_image_id: p.share_image_id,
        comment_mode: p.comment_mode,
        format: p.format ?? "article",
        video_seconds: p.video_seconds ?? null,
        school_id: p.school_id,
        show_school: p.show_school,
        seo_title: p.seo_title ?? "",
        seo_description: p.seo_description ?? "",
        tags: p.tags,
      });
      setSlugTouched(true);
      setWhen(toLocal(p.publish_at));
      await remember([...docMediaIds(p.blocks), p.cover_id ?? "", p.thumb_id ?? ""]);
      editorKey.current++;
      setDirty(false);
      setLoaded(true);
    } catch (e) {
      setErr(errText(e));
      setLoaded(true);
    }
  }, [id, isNew, remember]);
  useEffect(() => void load(), [load]);

  // nhắc khi rời trang mà chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const handlers = useMemo(
    () => ({
      pickImage: async () => {
        const m = await picker.pick();
        if (!m) return null;
        cache.current.media[m.id] = m;
        return m.id;
      },
      pickQuiz: () => new Promise<string | null>((resolve) => setModal({ kind: "quiz", resolve })),
      pickAlbum: () => new Promise<string | null>((resolve) => setModal({ kind: "album", resolve })),
    }),
    [picker],
  );

  const doSave = async (note?: string): Promise<string | null> => {
    setErr(null);
    setOk(null);
    if (form.title.trim().length < 3) return (setErr("Tiêu đề cần ít nhất 3 ký tự."), null);
    const slug = (form.slug || slugify(form.title)).slice(0, 90);
    if (slug.length < 3) return (setErr("Đường dẫn cần ít nhất 3 ký tự (chữ không dấu, số, gạch ngang)."), null);
    if (form.format === "video" && !JSON.stringify(form.blocks).includes('"activityVideo"'))
      return (setErr("Bài loại Video: chèn ít nhất một khối Video YouTube vào nội dung (nút Video trên thanh công cụ)."), null);
    setBusy(true);
    try {
      const r = await savePost({
        ...form,
        slug,
        title: form.title.trim(),
        summary: form.summary?.trim() || null,
        seo_title: form.seo_title?.trim() || null,
        seo_description: form.seo_description?.trim() || null,
        blocks: cleanBlocks(form.blocks),
        video_seconds: form.format === "video" ? form.video_seconds : null,
        note,
      });
      setDirty(false);
      if (isNew) {
        nav(`/admin/hoat-dong/bai-viet/${r.id}`, { replace: true });
      } else {
        await load();
      }
      return r.id;
    } catch (e) {
      setErr(errText(e));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const act = async (action: "publish" | "schedule" | "submit" | "unpublish" | "archive" | "reject") => {
    let reason: string | undefined;
    let at: string | undefined;
    if (action === "reject") {
      reason = window.prompt("Lý do trả lại bài (tác giả sẽ thấy):")?.trim();
      if (!reason) return;
    }
    if (action === "schedule") {
      if (!when) return setErr("Chọn ngày giờ đăng.");
      at = new Date(when).toISOString();
    }
    const pid = action === "reject" || action === "unpublish" || action === "archive" || !dirty ? (post?.id ?? null) : await doSave();
    if (!pid) return;
    setBusy(true);
    try {
      const s = await setPostStatus(pid, action, reason, at);
      setOk(
        {
          published: "Đã đăng bài.",
          scheduled: `Đã hẹn giờ đăng lúc ${new Date(at!).toLocaleString("vi-VN")}.`,
          pending: "Đã gửi bài chờ quản trị duyệt.",
          draft: "Bài đã về bản nháp.",
          archived: "Đã chuyển bài vào lưu trữ.",
        }[s] ?? "Đã cập nhật.",
      );
      if (isNew) nav(`/admin/hoat-dong/bai-viet/${pid}`, { replace: true });
      else await load();
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!post || !window.confirm(`Xoá hẳn bài “${post.title}”? Không khôi phục được.`)) return;
    try {
      await deletePost(post.id);
      setDirty(false);
      nav("/admin/hoat-dong?tab=bai-viet");
    } catch (e) {
      setErr(errText(e));
    }
  };

  const addCategory = async () => {
    const name = newCat.trim();
    if (name.length < 2) return;
    try {
      const cid = await saveCategory({ slug: slugify(name), name });
      await reload();
      set("category_id", cid);
      setNewCat("");
    } catch (e) {
      setErr(errText(e));
    }
  };

  const pickInto = async (k: "cover_id" | "thumb_id") => {
    const m = await picker.pick();
    if (!m) return;
    cache.current.media[m.id] = m;
    set(k, m.id);
  };

  const viewRevision = async (v: number) => {
    if (!post) return;
    try {
      const r = await getRevision(post.id, v);
      await remember(docMediaIds(r.blocks));
      setRev(r);
    } catch (e) {
      setErr(errText(e));
    }
  };
  const restore = async (v: number) => {
    if (!post || !window.confirm(`Khôi phục bản ${v}? Bản hiện tại vẫn còn trong lịch sử.`)) return;
    try {
      await restoreRevision(post.id, v);
      setRev(null);
      setOk(`Đã khôi phục bản ${v}.`);
      await load();
    } catch (e) {
      setErr(errText(e));
    }
  };

  if (!loaded) return <Spinner label="Đang mở bài…" />;
  const keysOf = (mid: string | null): Keys | null => (mid ? (cache.current.media[mid]?.keys ?? null) : null);
  const status = post?.status ?? "draft";
  const mgr = boot.is_manager;
  const published = status === "published";

  return (
    <EditorCacheContext.Provider value={cache.current}>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to="/admin/hoat-dong?tab=bai-viet" className="inline-flex min-h-11 items-center gap-2 font-bold text-muted hover:text-ink">
            <ArrowLeft className="size-5" aria-hidden /> Tất cả bài viết
          </Link>
          <h1 className="text-2xl">{isNew ? "Thêm bài viết" : "Sửa bài viết"}</h1>
        </div>
        {post?.reject_reason && status === "draft" && (
          <Notice tone="warn" title="Bài bị trả lại">
            {post.reject_reason}
          </Notice>
        )}
        {err && <Notice tone="danger">{err}</Notice>}
        {ok && <Notice tone="safe">{ok}</Notice>}

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* ---------------- cột soạn ---------------- */}
          <div className="grid gap-3">
            <input
              className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-2xl font-extrabold focus:border-primary"
              placeholder="Thêm tiêu đề"
              maxLength={160}
              value={form.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
            />
            <label className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold text-muted">Đường dẫn: /hoat-dong/bai-viet/</span>
              <input
                className="min-w-48 flex-1 rounded-lg border border-line bg-white px-2 py-1"
                value={form.slug}
                maxLength={90}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value) || e.target.value.toLowerCase());
                }}
              />
            </label>
            <Suspense fallback={<Spinner label="Đang mở trình soạn thảo…" />}>
              <RichEditor key={editorKey.current} initial={form.blocks} onChange={(b) => set("blocks", b)} handlers={handlers} />
            </Suspense>
            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4">
              <p className="font-bold">Đoạn tóm tắt</p>
              <textarea
                className={field}
                rows={3}
                maxLength={500}
                placeholder="2–3 câu giới thiệu bài – hiện trên thẻ bài ở trang Hoạt động"
                value={form.summary ?? ""}
                onChange={(e) => set("summary", e.target.value)}
              />
            </section>
            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4">
              <p className="font-bold">SEO – hiện trên Google, Zalo, Facebook</p>
              <input
                className={field}
                maxLength={70}
                placeholder="Tiêu đề SEO (để trống = dùng tiêu đề bài)"
                value={form.seo_title ?? ""}
                onChange={(e) => set("seo_title", e.target.value)}
              />
              <textarea
                className={field}
                rows={2}
                maxLength={170}
                placeholder="Mô tả SEO 10–170 ký tự (để trống = dùng đoạn tóm tắt)"
                value={form.seo_description ?? ""}
                onChange={(e) => set("seo_description", e.target.value)}
              />
              <p className="text-xs text-muted">
                {(form.seo_title || form.title).length}/70 ký tự tiêu đề · {(form.seo_description || form.summary || "").length}/170 ký tự mô tả
              </p>
            </section>
          </div>

          {/* ---------------- cột phải ---------------- */}
          <aside className="grid gap-3 lg:sticky lg:top-4">
            <section className="grid gap-3 rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold">Xuất bản</p>
                <StatusBadge s={status} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="secondary" loading={busy} onClick={() => void doSave()}>
                  {published && mgr ? "Cập nhật" : "Lưu nháp"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setPreview(true)}>
                  <Eye className="size-5" aria-hidden /> Xem trước
                </Button>
              </div>
              {post && (
                <p className="text-xs text-muted">
                  Phiên bản {post.version} · sửa lần cuối {new Date(post.updated_at).toLocaleString("vi-VN")}
                  {post.published_at && ` · đăng ${new Date(post.published_at).toLocaleString("vi-VN")}`}
                </p>
              )}
              {mgr ? (
                <div className="grid gap-2">
                  {!published && (
                    <Button type="button" loading={busy} onClick={() => void act("publish")}>
                      <Send className="size-5" aria-hidden /> Đăng ngay
                    </Button>
                  )}
                  {!published && (
                    <div className="grid gap-1 rounded-xl bg-cream p-2">
                      <label className="text-sm font-bold" htmlFor="post-when">
                        Hẹn giờ đăng
                      </label>
                      <div className="flex gap-2">
                        <input id="post-when" type="datetime-local" className={`${field} py-1`} value={when} onChange={(e) => setWhen(e.target.value)} />
                        <Button type="button" variant="secondary" disabled={busy || !when} onClick={() => void act("schedule")} title="Hẹn giờ">
                          <CalendarClock className="size-5" aria-hidden />
                        </Button>
                      </div>
                    </div>
                  )}
                  {status === "pending" && (
                    <Button type="button" variant="secondary" onClick={() => void act("reject")}>
                      Trả lại kèm lý do
                    </Button>
                  )}
                  {(published || status === "scheduled") && (
                    <Button type="button" variant="secondary" onClick={() => void act("unpublish")}>
                      Gỡ xuống (về nháp)
                    </Button>
                  )}
                  {post && status !== "archived" && (
                    <button type="button" onClick={() => void act("archive")} className="justify-self-start text-sm font-bold text-muted underline">
                      Chuyển vào lưu trữ
                    </button>
                  )}
                </div>
              ) : (
                status === "draft" && (
                  <Button type="button" loading={busy} onClick={() => void act("submit")}>
                    <Send className="size-5" aria-hidden /> Gửi quản trị duyệt
                  </Button>
                )
              )}
              {post && (mgr || !post.published_at) && (
                <button
                  type="button"
                  onClick={() => void remove()}
                  className="inline-flex items-center gap-1 justify-self-start text-sm font-bold text-danger-ink underline"
                >
                  <Trash2 className="size-4" aria-hidden /> Xoá bài
                </button>
              )}
            </section>

            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4">
              <p className="font-bold">Danh mục</p>
              <div className="grid max-h-48 gap-1 overflow-y-auto">
                <label className="flex items-center gap-2">
                  <input type="radio" name="cat" checked={!form.category_id} onChange={() => set("category_id", null)} /> Chưa phân loại
                </label>
                {boot.categories.map((c) => (
                  <label key={c.id} className="flex items-center gap-2">
                    <input type="radio" name="cat" checked={form.category_id === c.id} onChange={() => set("category_id", c.id)} /> {c.name}
                  </label>
                ))}
              </div>
              {mgr && (
                <div className="flex gap-2">
                  <input className={`${field} py-1`} placeholder="Danh mục mới" maxLength={60} value={newCat} onChange={(e) => setNewCat(e.target.value)} />
                  <Button type="button" variant="secondary" onClick={() => void addCategory()} disabled={newCat.trim().length < 2} title="Thêm danh mục">
                    <Plus className="size-5" aria-hidden />
                  </Button>
                </div>
              )}
            </section>

            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4">
              <p className="font-bold">Nhãn chủ đề</p>
              <div className="flex flex-wrap gap-2">
                {boot.tags.map((t) => {
                  const on = form.tags.includes(t.slug);
                  return (
                    <button
                      key={t.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set("tags", on ? form.tags.filter((x) => x !== t.slug) : [...form.tags, t.slug])}
                      className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${on ? "border-ink bg-primary" : "border-line"}`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <ImageBox
              label="Ảnh đại diện"
              hint="Hiện trên thẻ bài ở trang Hoạt động (nên chọn ảnh ngang)."
              keys={keysOf(form.thumb_id)}
              onPick={() => void pickInto("thumb_id")}
              onClear={() => set("thumb_id", null)}
              ratio="aspect-[4/3]"
            />
            <ImageBox
              label="Ảnh bìa"
              hint="Dải ảnh lớn đầu bài + ảnh chia sẻ Zalo / Facebook (nên chọn ảnh ngang rộng)."
              keys={keysOf(form.cover_id)}
              onPick={() => void pickInto("cover_id")}
              onClear={() => set("cover_id", null)}
            />

            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm">
              <p className="font-bold">Loại bài</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["article", "Bài viết"],
                    ["video", "Video"],
                  ] as const
                ).map(([v, label]) => (
                  <label
                    key={v}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 px-3 font-bold ${form.format === v ? "border-ink bg-cream" : "border-line"}`}
                  >
                    <input type="radio" name="post-format" className="size-4" checked={form.format === v} onChange={() => set("format", v)} />
                    {label}
                  </label>
                ))}
              </div>
              {form.format === "video" && (
                <>
                  <label className="grid gap-1">
                    <span className="font-bold">Thời lượng video (phút:giây)</span>
                    <input
                      className={field}
                      inputMode="numeric"
                      placeholder="VD: 2:35"
                      defaultValue={form.video_seconds ? `${Math.floor(form.video_seconds / 60)}:${String(form.video_seconds % 60).padStart(2, "0")}` : ""}
                      onChange={(e) => {
                        const m = /^\s*(?:(\d{1,3}):)?(\d{1,2})\s*$/.exec(e.target.value);
                        const sec = m ? Number(m[1] ?? 0) * 60 + Number(m[2]) : 0;
                        set("video_seconds", sec > 0 && sec <= 36000 ? sec : null);
                      }}
                    />
                  </label>
                  <p className="text-muted">Video chính của thẻ là khối Video YouTube đầu tiên trong nội dung. Ảnh đại diện nên là một khung hình của video.</p>
                </>
              )}
            </section>

            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm">
              <p className="font-bold">Bình luận</p>
              <select className={field} value={form.comment_mode} onChange={(e) => set("comment_mode", e.target.value as Form["comment_mode"])}>
                <option value="preset">Chỉ chọn câu có sẵn (an toàn cho học sinh nhỏ)</option>
                <option value="moderated">Viết tự do – duyệt trước khi hiện</option>
                <option value="off">Tắt bình luận</option>
              </select>
              {mgr ? (
                <>
                  <p className="mt-2 font-bold">Trường (tuỳ chọn)</p>
                  <select className={field} value={form.school_id ?? ""} onChange={(e) => set("school_id", e.target.value || null)}>
                    <option value="">– Bài chung, không thuộc trường nào –</option>
                    {boot.schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <p className="mt-2 text-muted">Bài thuộc trường: {boot.school_name}</p>
              )}
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.show_school} onChange={(e) => set("show_school", e.target.checked)} /> Hiện tên trường trên bài
              </label>
            </section>

            {post && post.revisions.length > 0 && (
              <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm">
                <p className="flex items-center gap-2 font-bold">
                  <History className="size-5" aria-hidden /> Lịch sử sửa ({post.revisions.length} bản)
                </p>
                <ul className="grid max-h-60 gap-1 overflow-y-auto">
                  {post.revisions.map((r) => (
                    <li key={r.version} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-cream">
                      <span>
                        <b>Bản {r.version}</b> · {new Date(r.edited_at).toLocaleString("vi-VN")} · {r.by ?? "—"}
                        {r.note && <span className="block text-xs text-muted">{r.note}</span>}
                      </span>
                      <button type="button" onClick={() => void viewRevision(r.version)} className="shrink-0 font-bold text-info underline">
                        Xem
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>

      {picker.node}
      {modal?.kind === "quiz" && (
        <QuizPicker
          onPick={(qid, prompt) => {
            cache.current.quiz[qid] = prompt;
            modal.resolve(qid);
            setModal(null);
          }}
          onClose={() => (modal.resolve(null), setModal(null))}
        />
      )}
      {modal?.kind === "album" && (
        <AlbumPicker
          onPick={(aid, title) => {
            cache.current.album[aid] = title;
            modal.resolve(aid);
            setModal(null);
          }}
          onClose={() => (modal.resolve(null), setModal(null))}
        />
      )}
      {preview && (
        <Modal title="Xem trước bài viết" onClose={() => setPreview(false)} wide>
          <Preview form={form} media={cache.current.media} />
        </Modal>
      )}
      {rev && (
        <Modal title={`Bản ${rev.version} · ${new Date(rev.edited_at).toLocaleString("vi-VN")} · ${rev.by ?? ""}`} onClose={() => setRev(null)} wide>
          <h2 className="text-3xl">{rev.title}</h2>
          <DocView blocks={rev.blocks} media={cache.current.media} />
          <div className="flex gap-2">
            <Button type="button" onClick={() => void restore(rev.version)}>
              Khôi phục bản này
            </Button>
            <Button type="button" variant="secondary" onClick={() => setRev(null)}>
              Đóng
            </Button>
          </div>
        </Modal>
      )}
    </EditorCacheContext.Provider>
  );
}

function Preview({ form, media }: { form: Form; media: Record<string, DocMedia> }) {
  const cover = form.cover_id ? media[form.cover_id] : undefined;
  return (
    <article className="grid gap-4">
      {cover && <MediaImg m={cover} className="aspect-[21/9] w-full rounded-2xl object-cover" eager />}
      <h2 className="text-3xl leading-tight md:text-4xl">{form.title || "(Chưa có tiêu đề)"}</h2>
      {form.summary && <p className="text-lg text-muted">{form.summary}</p>}
      <DocView blocks={cleanBlocks(form.blocks)} media={media} />
    </article>
  );
}
