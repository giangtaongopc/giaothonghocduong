// /admin/phan-mo-dau-game – PHẦN MỞ ĐẦU GAME 3D (migration 073; quyền "sound" – quản lý tệp đa phương tiện + đăng nhập 2 lớp).
//   * Mặc định /game-3d dùng phần mở đầu tự vẽ (Trái Đất → Việt Nam → TP.HCM → phố đi bộ Nguyễn Huệ).
//   * Admin tải video MP4/WebM (≤ 40 MB) + ảnh bìa (tuỳ chọn) để thay, KHÔNG cần sửa mã nguồn. Bắt buộc khai giấy phép.
//   * Video lỗi / mạng chậm / máy yếu → web tự dùng khung tĩnh, không chặn vào game.
import { useEffect, useState } from "react";
import { Save, Trash2, Upload } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { formatDateTime } from "@/lib/chart";
import { INTRO_LICENSES, adminIntro, adminIntroRemoveFile, adminIntroSave, adminIntroUpload, introFileUrl, type IntroAdmin } from "@/lib/gs2IntroApi";

const mb = (b: number | null | undefined) => (b ? `${(b / 1024 / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB` : "");

export default function AdminGameIntro() {
  const [data, setData] = useState<IntroAdmin | null>(null);
  const [draft, setDraft] = useState<IntroAdmin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () =>
    adminIntro()
      .then((d) => {
        const v = { enabled: false, video_path: null, poster_path: null, video_bytes: null, license: null, credit: null, ...(d as Partial<IntroAdmin>) };
        setData(v);
        setDraft(v);
      })
      .catch((e: Error) => setError(e.message));
  useEffect(() => {
    void load();
  }, []);

  const upload = async (file: File | undefined, kind: "video" | "poster") => {
    if (!file || !draft) return;
    setError(null);
    setOk(null);
    setBusy(kind === "video" ? "Đang tải video lên…" : "Đang tải ảnh bìa lên…");
    try {
      const path = await adminIntroUpload(file, kind);
      setDraft((d) => d && (kind === "video" ? { ...d, video_path: path, video_bytes: file.size } : { ...d, poster_path: path }));
      setOk("Đã tải lên – xem thử bên dưới rồi bấm Lưu để áp dụng.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const save = async (next: IntroAdmin) => {
    if (!data) return;
    setError(null);
    setOk(null);
    setBusy("Đang lưu…");
    try {
      await adminIntroSave(next);
      // gỡ tệp cũ không còn dùng
      if (data.video_path && data.video_path !== next.video_path) await adminIntroRemoveFile(data.video_path);
      if (data.poster_path && data.poster_path !== next.poster_path) await adminIntroRemoveFile(data.poster_path);
      setOk(next.enabled ? "Đã lưu – lần mở /game-3d tiếp theo sẽ phát video này." : "Đã lưu – /game-3d dùng phần mở đầu tự vẽ.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!draft) return error ? <Notice tone="danger">{error}</Notice> : <Spinner label="Đang tải cài đặt phần mở đầu…" />;
  const videoUrl = introFileUrl(draft.video_path);
  const posterUrl = introFileUrl(draft.poster_path);
  const dirty = JSON.stringify(draft) !== JSON.stringify(data);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold">Phần mở đầu Game 3D</h1>
        <p className="mt-1 text-muted">
          Phần mở đầu che màn tải của{" "}
          <a href="/game-3d" className="font-bold underline">
            /game-3d
          </a>
          . Mặc định là phần tự vẽ (Trái Đất → Việt Nam → TP.HCM → phố đi bộ Nguyễn Huệ). Có thể thay bằng video tự sản xuất mà không cần sửa mã nguồn.
        </p>
      </header>

      <Notice title="Lưu ý khi làm video">
        Không dùng ảnh vệ tinh / ảnh bản đồ / nhạc không rõ quyền. Nên xuất MP4 (H.264) 720p, 2–4 Mbps, dài 10–15 giây, dung lượng dưới 15 MB để máy yếu tải
        kịp. Video luôn có nút “Bỏ qua”, mặc định tắt tiếng; máy yếu, mạng chậm hoặc chọn giảm chuyển động sẽ thấy khung tĩnh.
      </Notice>

      {error && <Notice tone="danger">{error}</Notice>}
      {ok && <Notice tone="safe">{ok}</Notice>}
      {busy && (
        <p className="font-bold text-muted" role="status">
          {busy}
        </p>
      )}

      <section className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <h2 className="text-lg font-extrabold">Video</h2>
        {videoUrl ? (
          <video src={videoUrl} poster={posterUrl ?? undefined} controls muted playsInline className="aspect-video w-full rounded-xl bg-black" />
        ) : (
          <p className="text-muted">Chưa có video – đang dùng phần mở đầu tự vẽ.</p>
        )}
        {draft.video_bytes ? <p className="text-sm text-muted">Dung lượng: {mb(draft.video_bytes)}</p> : null}
        <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold">
          <Upload className="size-5" aria-hidden />
          <span>Chọn video MP4 / WebM (tối đa 40 MB)</span>
          <input type="file" accept="video/mp4,video/webm" className="sr-only" onChange={(e) => void upload(e.target.files?.[0], "video")} disabled={!!busy} />
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold">
          <Upload className="size-5" aria-hidden />
          <span>Ảnh bìa (tuỳ chọn, JPG/PNG/WebP ≤ 1 MB) – hiện trong lúc video đang tải</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => void upload(e.target.files?.[0], "poster")}
            disabled={!!busy}
          />
        </label>
        {posterUrl && <img src={posterUrl} alt="Ảnh bìa phần mở đầu" className="max-h-40 rounded-xl" />}
      </section>

      <section className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <h2 className="text-lg font-extrabold">Giấy phép & ghi nguồn</h2>
        <label className="block">
          <span className="font-bold">Giấy phép sử dụng video</span>
          <select
            className="mt-1 block min-h-11 w-full rounded-xl border border-line px-3"
            value={draft.license ?? ""}
            onChange={(e) => setDraft({ ...draft, license: e.target.value || null })}
          >
            <option value="">– Chọn giấy phép –</option>
            {INTRO_LICENSES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-bold">Ghi nguồn (tác giả, nhạc, hình ảnh dùng trong video)</span>
          <textarea
            className="mt-1 block w-full rounded-xl border border-line p-3"
            rows={2}
            maxLength={300}
            value={draft.credit ?? ""}
            onChange={(e) => setDraft({ ...draft, credit: e.target.value })}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2 font-bold">
          <input type="checkbox" checked={draft.enabled} disabled={!draft.video_path} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} />
          Dùng video này làm phần mở đầu của /game-3d
        </label>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void save(draft)} disabled={!dirty || !!busy}>
          <Save className="size-5" aria-hidden /> Lưu
        </Button>
        <Button
          variant="secondary"
          onClick={() => void save({ enabled: false, video_path: null, poster_path: null, video_bytes: null, license: null, credit: null })}
          disabled={!!busy || (!data?.video_path && !data?.poster_path)}
        >
          <Trash2 className="size-5" aria-hidden /> Gỡ video, dùng phần mở đầu tự vẽ
        </Button>
      </div>
      {data?.updated_at && (
        <p className="text-sm text-muted">
          Sửa lần cuối: {formatDateTime(data.updated_at)}
          {data.updated_by_name ? ` · ${data.updated_by_name}` : ""}
        </p>
      )}
    </div>
  );
}
