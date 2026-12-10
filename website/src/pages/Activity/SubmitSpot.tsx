// /diem-nguy-hiem/gui-bai – học sinh gửi bài "Điểm nguy hiểm quanh trường em" (GĐ5):
//   hướng dẫn an toàn → ảnh (1–4, mỗi ảnh qua khung làm mờ mặt / biển số trên máy) → tiêu đề, mô tả, khu vực chung
//   (tỉnh, xã/phường – không toạ độ) → gửi vào hàng chờ duyệt → xem trạng thái bài đã gửi (chờ / đã đăng / bị từ chối + lý do).
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Camera, CheckCircle2, ImagePlus, ShieldAlert, Trash2, X } from "lucide-react";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { listProvinces, listWards } from "@/lib/api";
import type { Province } from "@/lib/adminUnits";
import { pixelate, rejectReason, type BlurRect } from "@/activity/imagePipeline";
import { uploadActivityImage } from "@/activity/mediaApi";
import { publicUrl } from "@/activity/mediaUrl";
import { useBlurReview } from "@/activity/faces/BlurEditor";
import { createSubmission, deleteSubmission, mySubmissions, type MySubmission } from "@/activity/submitApi";
import { autoAlt } from "@/activity/admin/MediaLibrary";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { DATE_LOCALE, useLang } from "@/i18n";

interface Photo {
  key: string;
  preview: string;
  id?: string;
  progress: number;
  error?: string;
}

const STATUS: Record<MySubmission["status"], [string, string]> = {
  pending: ["Chờ duyệt", "bg-primary-soft text-ink"],
  published: ["Đã đăng", "bg-safe-soft text-safe-ink"],
  rejected: ["Bị từ chối", "bg-danger-soft text-danger-ink"],
  removed: ["Đã gỡ", "bg-line text-muted"],
};
const field = "min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3 text-base focus:border-ink focus:outline-none";

export default function SubmitSpot() {
  const tx = useTx("hoatDong");
  const lang = useLang();
  const { session, profile, account, loading } = useAuth();
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [wards, setWards] = useState<{ id: number; name: string }[]>([]);
  const [prov, setProv] = useState<number | "">("");
  const [ward, setWard] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [showSchool, setShowSchool] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mine, setMine] = useState<MySubmission[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const blur = useBlurReview();
  const eligible = profile?.role === "student" && !!account?.can_save;

  const loadMine = useCallback(() => {
    if (!session) return;
    mySubmissions()
      .then(setMine)
      .catch(() => setMine([]));
  }, [session]);
  useEffect(() => loadMine(), [loadMine]);
  useEffect(() => {
    if (!eligible) return;
    listProvinces()
      .then(setProvinces)
      .catch(() => undefined);
  }, [eligible]);
  useEffect(() => {
    if (prov === "" && account?.province_id) setProv(account.province_id);
  }, [account?.province_id, prov]);
  useEffect(() => {
    setWard("");
    setWards([]);
    if (prov === "") return;
    listWards(prov)
      .then(setWards)
      .catch(() => undefined);
  }, [prov]);

  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files).slice(0, 4 - photos.length)) {
      const why = rejectReason(f);
      const key = `${Date.now()}-${f.name}`;
      if (why) {
        setMsg({ ok: false, text: why });
        continue;
      }
      // SECURITY: mọi ảnh học sinh đều qua khung làm mờ (dò mặt trên máy + tự tô thêm biển số)
      const rects = await blur.review(f, tx("Không chụp mặt người, không để lộ biển số xe – làm mờ hết nếu có."));
      if (rects === null) continue;
      const preview = await blurredPreview(f, rects);
      setPhotos((p) => [...p, { key, preview, progress: 0 }]);
      try {
        const id = await uploadActivityImage(
          f,
          { alt: autoAlt(f.name), source: "student" },
          (x) => setPhotos((p) => p.map((ph) => (ph.key === key ? { ...ph, progress: x } : ph))),
          rects,
        );
        setPhotos((p) => p.map((ph) => (ph.key === key ? { ...ph, id, progress: 1 } : ph)));
      } catch (e) {
        setPhotos((p) => p.map((ph) => (ph.key === key ? { ...ph, error: (e as Error).message } : ph)));
      }
    }
  };

  const submit = async () => {
    setMsg(null);
    const ids = photos.filter((p) => p.id).map((p) => p.id!);
    if (!ids.length) return setMsg({ ok: false, text: tx("Thêm ít nhất 1 ảnh điểm nguy hiểm.") });
    if (photos.some((p) => !p.id && !p.error)) return setMsg({ ok: false, text: tx("Đợi ảnh tải lên xong đã nhé.") });
    if (title.trim().length < 3) return setMsg({ ok: false, text: tx("Tiêu đề cần ít nhất 3 ký tự.") });
    if (desc.trim().length < 10) return setMsg({ ok: false, text: tx("Mô tả cần ít nhất 10 ký tự – kể điểm đó nguy hiểm thế nào.") });
    if (prov === "") return setMsg({ ok: false, text: tx("Chọn tỉnh / thành.") });
    setBusy(true);
    try {
      await createSubmission({
        title: title.trim(),
        description: desc.trim(),
        province_id: prov,
        ward_id: ward === "" ? null : ward,
        show_school: showSchool,
        media_ids: ids,
      });
      setMsg({ ok: true, text: tx("Đã gửi! Thầy cô sẽ xem và đăng bài của bạn.") });
      setPhotos([]);
      setTitle("");
      setDesc("");
      loadMine();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow={tx("Điểm nguy hiểm quanh trường")}
        title={tx("Gửi bài của em")}
        intro={tx("Chụp một chỗ nguy hiểm trên đường đến trường, kể ngắn vì sao nguy hiểm – thầy cô duyệt rồi đăng để các bạn cùng biết mà tránh.")}
      />
      <Container className="mt-8 grid max-w-3xl gap-6">
        <Notice tone="warn" title={tx("Giữ an toàn khi chụp")}>
          <ul className="list-disc pl-5">
            <li>{tx("Chỉ chụp khi đã đứng ở chỗ an toàn (trên vỉa hè, có người lớn đi cùng càng tốt) – không đứng giữa đường để chụp.")}</li>
            <li>
              <Rich
                text={tx(
                  "<b>Không chụp mặt người</b>, <b>không để lộ biển số xe</b>. Máy sẽ tự làm mờ khuôn mặt; biển số và mặt bị sót thì em kéo trên ảnh để làm mờ.",
                )}
              />
            </li>
            <li>{tx("Chỉ ghi khu vực chung (tỉnh, xã / phường) – không ghi địa chỉ nhà, số điện thoại, họ tên.")}</li>
          </ul>
        </Notice>

        {loading ? null : !session ? (
          <Notice tone="info" title={tx("Cần đăng nhập")}>
            <Link to="/dang-nhap" className="font-bold underline">
              {tx("Đăng nhập")}
            </Link>{" "}
            {tx("bằng tài khoản học sinh để gửi bài.")}
          </Notice>
        ) : !eligible ? (
          <Notice tone="info" title={tx("Chưa gửi bài được")}>
            {profile?.role !== "student" ? (
              tx("Mục này dành cho tài khoản học sinh.")
            ) : (
              <>
                <Rich
                  text={tx("Hoàn tất <l>hồ sơ</l> (học sinh từ 16 tuổi trở xuống cần phụ huynh đồng ý) để gửi bài.")}
                  tags={{
                    l: (c) => (
                      <Link to="/ho-so" className="font-bold underline">
                        {c}
                      </Link>
                    ),
                  }}
                />
              </>
            )}
          </Notice>
        ) : (
          <section className="grid gap-4 rounded-3xl border border-line bg-white p-4 md:p-6" aria-label={tx("Biểu mẫu gửi bài")}>
            <div className="grid gap-2">
              <p className="font-bold">{tx("Ảnh (1–4 ảnh)")}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {photos.map((p) => (
                  <li key={p.key} className="relative overflow-hidden rounded-2xl border border-line">
                    <img src={p.preview} alt="" className={`aspect-square w-full object-cover ${p.id ? "" : "opacity-60"}`} />
                    {!p.id && !p.error && (
                      <span className="absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-white/80">
                        <span className="block h-full bg-primary" style={{ width: `${Math.max(5, p.progress * 100)}%` }} />
                      </span>
                    )}
                    {p.id && <CheckCircle2 className="absolute left-2 top-2 size-6 fill-white text-safe-ink" aria-label={tx("Đã tải lên")} />}
                    {p.error && <span className="absolute inset-x-0 bottom-0 bg-danger-soft p-1 text-xs font-bold text-danger-ink">{tx(p.error)}</span>}
                    <button
                      type="button"
                      aria-label={tx("Bỏ ảnh")}
                      onClick={() => setPhotos((all) => all.filter((x) => x.key !== p.key))}
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-ink/80 text-white"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
                {photos.length < 4 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => input.current?.click()}
                      className="grid aspect-square w-full place-items-center rounded-2xl border-2 border-dashed border-line bg-cream text-muted hover:border-ink"
                    >
                      <span className="grid justify-items-center gap-1 font-bold">
                        <Camera className="size-8" aria-hidden /> {tx("Thêm ảnh")}
                      </span>
                    </button>
                  </li>
                )}
              </ul>
              <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={(e) => {
                  void addPhotos(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>
            <label className="grid gap-1">
              <span className="font-bold">{tx("Tiêu đề")}</span>
              <input
                className={field}
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tx("VD: Ngã tư trước cổng trường giờ tan học")}
              />
            </label>
            <label className="grid gap-1">
              <span className="font-bold">{tx("Vì sao chỗ này nguy hiểm?")}</span>
              <textarea
                className={`${field} py-2`}
                rows={4}
                maxLength={1500}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder={tx("VD: Xe máy đỗ lấn vạch đi bộ nên chúng em phải đi xuống lòng đường, xe tải rẽ phải rất sát.")}
              />
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="grid gap-1">
                <span className="font-bold">{tx("Tỉnh / thành")}</span>
                <select className={field} value={prov} onChange={(e) => setProv(e.target.value ? Number(e.target.value) : "")}>
                  <option value="">{tx("– Chọn –")}</option>
                  {provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1">
                <span className="font-bold">{tx("Xã / phường (không bắt buộc)")}</span>
                <select className={field} value={ward} onChange={(e) => setWard(e.target.value ? Number(e.target.value) : "")} disabled={!wards.length}>
                  <option value="">{tx("– Không ghi –")}</option>
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {profile?.school_id && (
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-1 size-5" checked={showSchool} onChange={(e) => setShowSchool(e.target.checked)} />
                <span>{tx("Cho hiện tên trường của em dưới bài (không bắt buộc)")}</span>
              </label>
            )}
            {msg && <Notice tone={msg.ok ? "safe" : "warn"}>{tx(msg.text)}</Notice>}
            <Button type="button" size="lg" loading={busy} onClick={() => void submit()} className="justify-self-start">
              <ImagePlus className="size-5" aria-hidden /> {tx("Gửi bài")}
            </Button>
          </section>
        )}

        {session && mine && mine.length > 0 && (
          <section className="grid gap-3" aria-label={tx("Bài em đã gửi")}>
            <h2 className="text-2xl">{tx("Bài em đã gửi")}</h2>
            <ul className="grid gap-2">
              {mine.map((s) => (
                <li key={s.id} className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-start gap-3 rounded-2xl border border-line bg-white p-3">
                  {s.media[0]?.keys.sm ? (
                    <img src={publicUrl(s.media[0].keys.sm)} alt="" className="size-[72px] rounded-xl object-cover" />
                  ) : (
                    <span className="size-[72px] rounded-xl bg-cream" />
                  )}
                  <span className="grid gap-1">
                    <b>{s.title}</b>
                    <span className="text-sm text-muted">
                      {new Date(s.created_at).toLocaleDateString(DATE_LOCALE[lang])} · {s.province}
                    </span>
                    {s.status === "rejected" && s.reject_reason && <span className="text-sm text-danger-ink">{tx("Lý do: {x}", { x: s.reject_reason })}</span>}
                    {s.status === "published" && (
                      <Link to={`/diem-nguy-hiem?bai=${s.id}`} className="text-sm font-bold underline">
                        {tx("Xem bài đã đăng")}
                      </Link>
                    )}
                  </span>
                  <span className="grid justify-items-end gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${STATUS[s.status][1]}`}>{tx(STATUS[s.status][0])}</span>
                    {(s.status === "pending" || s.status === "rejected") && (
                      <button
                        type="button"
                        onClick={() => window.confirm(tx("Xoá bài này?")) && void deleteSubmission(s.id).then(loadMine)}
                        className="inline-flex min-h-9 items-center gap-1 text-sm font-bold text-muted hover:text-danger-ink"
                      >
                        <Trash2 className="size-4" aria-hidden /> {tx("Xoá")}
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="flex items-center gap-2 text-sm text-muted">
          <ShieldAlert className="size-4" aria-hidden /> {tx("Ảnh được xoá vị trí GPS và làm mờ khuôn mặt ngay trên máy trước khi gửi.")}{" "}
          <Link to="/diem-nguy-hiem" className="font-bold underline">
            {tx("Xem các điểm nguy hiểm đã đăng")}
          </Link>
        </p>
      </Container>
      {blur.node}
    </>
  );
}

/** Ảnh xem trước ĐÃ LÀM MỜ (giống bản sẽ đăng), vẽ ngay trên máy. */
async function blurredPreview(file: File, rects: BlurRect[]): Promise<string> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, 480 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  pixelate(ctx, rects, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.8);
}
