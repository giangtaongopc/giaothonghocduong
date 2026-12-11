// BANNER (chỉ quản trị): dải ảnh lớn ở trang chủ / đầu trang Hoạt động – ảnh máy tính + ảnh điện thoại, tiêu đề, nút, lịch
// hiển thị, độ ưu tiên; xem trước khung máy tính / điện thoại. Đường dẫn nút: trong web (/…) hoặc tên miền cho phép.
import { useCallback, useEffect, useState } from "react";
import { Monitor, Pencil, Smartphone, Trash2 } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { hrefOk } from "@/activity/doc";
import { publicUrl } from "@/activity/mediaApi";
import { deleteBanner, listBanners, saveBanner, type Banner, type Keys } from "@/activity/adminApi";
import { ImageBox, StatusBadge, errText, field, usePicker } from "./widgets";

interface Form {
  id?: string;
  title: string;
  subtitle: string;
  image_desktop_id: string | null;
  image_mobile_id: string | null;
  desktop: Keys | null;
  mobile: Keys | null;
  cta_label: string;
  cta_href: string;
  placement: "home" | "activity";
  starts_at: string;
  ends_at: string;
  priority: number;
  status: "draft" | "published" | "archived";
}
const blank: Form = {
  title: "",
  subtitle: "",
  image_desktop_id: null,
  image_mobile_id: null,
  desktop: null,
  mobile: null,
  cta_label: "",
  cta_href: "",
  placement: "home",
  starts_at: "",
  ends_at: "",
  priority: 0,
  status: "draft",
};
const local = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

function BannerPreview({ f, mobile }: { f: Form; mobile: boolean }) {
  const keys = mobile ? (f.mobile ?? f.desktop) : f.desktop;
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-ink text-white ${mobile ? "mx-auto aspect-[4/5] w-56" : "aspect-[16/6] w-full"}`}>
      {keys?.md && <img src={publicUrl(keys.md)} alt="" className="absolute inset-0 size-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 grid gap-1 p-4">
        <p className={`font-extrabold leading-tight ${mobile ? "text-lg" : "text-2xl"}`}>{f.title || "Tiêu đề banner"}</p>
        {f.subtitle && <p className="text-sm text-white/85">{f.subtitle}</p>}
        {f.cta_label && <span className="mt-1 inline-flex w-fit rounded-full bg-primary px-4 py-1.5 text-sm font-extrabold text-ink">{f.cta_label}</span>}
      </div>
    </div>
  );
}

export function BannersTab() {
  const [rows, setRows] = useState<Banner[] | null>(null);
  const [f, setF] = useState<Form | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mobile, setMobile] = useState(false);
  const picker = usePicker();
  const load = useCallback(
    () =>
      listBanners()
        .then(setRows)
        .catch((e) => setErr(errText(e))),
    [],
  );
  useEffect(() => void load(), [load]);

  const save = async () => {
    if (!f) return;
    setErr(null);
    if (f.title.trim().length < 3) return setErr("Tiêu đề cần ít nhất 3 ký tự.");
    if ((f.cta_label.trim() === "") !== (f.cta_href.trim() === "")) return setErr("Nút cần cả nhãn và đường dẫn (hoặc để trống cả hai).");
    if (f.cta_href.trim() && !hrefOk(f.cta_href.trim())) return setErr("Đường dẫn nút chỉ nhận trang trong web (/…) hoặc tên miền trong danh sách cho phép.");
    if (f.starts_at && f.ends_at && f.ends_at <= f.starts_at) return setErr("Giờ kết thúc phải sau giờ bắt đầu.");
    setBusy(true);
    try {
      await saveBanner({
        id: f.id,
        title: f.title.trim(),
        subtitle: f.subtitle.trim() || null,
        image_desktop_id: f.image_desktop_id,
        image_mobile_id: f.image_mobile_id,
        cta_label: f.cta_label.trim() || null,
        cta_href: f.cta_href.trim() || null,
        placement: f.placement,
        starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null,
        ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null,
        priority: f.priority,
        status: f.status,
      });
      setF(null);
      await load();
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const pick = async (k: "desktop" | "mobile") => {
    const m = await picker.pick();
    if (m && f) setF({ ...f, [k]: m.keys, [k === "desktop" ? "image_desktop_id" : "image_mobile_id"]: m.id });
  };

  return (
    <div className="grid gap-4">
      {!f && (
        <Button type="button" className="justify-self-start" onClick={() => setF({ ...blank })}>
          Thêm banner
        </Button>
      )}
      {err && <Notice tone="warn">{err}</Notice>}
      {f && (
        <div className="grid gap-4 rounded-2xl border-2 border-primary bg-white p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid content-start gap-2">
            <input
              className={field}
              placeholder="Tiêu đề (VD: Bình chọn sản phẩm Giao Thông Học Đường)"
              maxLength={120}
              value={f.title}
              onChange={(e) => setF({ ...f, title: e.target.value })}
            />
            <input
              className={field}
              placeholder="Phụ đề (tuỳ chọn)"
              maxLength={200}
              value={f.subtitle}
              onChange={(e) => setF({ ...f, subtitle: e.target.value })}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                className={field}
                placeholder="Nhãn nút (VD: Bình chọn ngay)"
                maxLength={40}
                value={f.cta_label}
                onChange={(e) => setF({ ...f, cta_label: e.target.value })}
              />
              <input
                className={field}
                placeholder="/hoat-dong hoặc https://…"
                maxLength={500}
                value={f.cta_href}
                onChange={(e) => setF({ ...f, cta_href: e.target.value })}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                <span className="font-bold">Vị trí</span>
                <select className={field} value={f.placement} onChange={(e) => setF({ ...f, placement: e.target.value as Form["placement"] })}>
                  <option value="home">Trang chủ</option>
                  <option value="activity">Đầu trang Hoạt động</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-bold">Độ ưu tiên (cao hiện trước)</span>
                <input
                  type="number"
                  min={-100}
                  max={100}
                  className={field}
                  value={f.priority}
                  onChange={(e) => setF({ ...f, priority: Number(e.target.value) })}
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-bold">Bắt đầu hiện (trống = ngay)</span>
                <input type="datetime-local" className={field} value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} />
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-bold">Thôi hiện (trống = không hạn)</span>
                <input type="datetime-local" className={field} value={f.ends_at} onChange={(e) => setF({ ...f, ends_at: e.target.value })} />
              </label>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <ImageBox
                label="Ảnh máy tính (bắt buộc)"
                hint="Ảnh ngang rộng."
                keys={f.desktop}
                onPick={() => void pick("desktop")}
                onClear={() => setF({ ...f, desktop: null, image_desktop_id: null })}
              />
              <ImageBox
                label="Ảnh điện thoại"
                hint="Ảnh đứng; trống = dùng ảnh máy tính."
                keys={f.mobile}
                onPick={() => void pick("mobile")}
                onClear={() => setF({ ...f, mobile: null, image_mobile_id: null })}
                ratio="aspect-[4/5]"
              />
            </div>
            <label className="grid gap-1 text-sm">
              <span className="font-bold">Trạng thái</span>
              <select className={field} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Form["status"] })}>
                <option value="draft">Bản nháp (chưa hiện)</option>
                <option value="published">Đăng (hiện theo lịch)</option>
                <option value="archived">Lưu trữ</option>
              </select>
            </label>
            <div className="flex gap-2">
              <Button type="button" loading={busy} onClick={() => void save()}>
                Lưu banner
              </Button>
              <Button type="button" variant="secondary" onClick={() => setF(null)}>
                Huỷ
              </Button>
            </div>
          </div>
          <div className="grid content-start gap-2">
            <div className="flex gap-2">
              <Button type="button" variant={mobile ? "secondary" : "primary"} onClick={() => setMobile(false)}>
                <Monitor className="size-5" aria-hidden /> Máy tính
              </Button>
              <Button type="button" variant={mobile ? "primary" : "secondary"} onClick={() => setMobile(true)}>
                <Smartphone className="size-5" aria-hidden /> Điện thoại
              </Button>
            </div>
            <BannerPreview f={f} mobile={mobile} />
          </div>
        </div>
      )}
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        !f && <p className="rounded-2xl bg-white p-6 text-center text-muted">Chưa có banner.</p>
      ) : (
        <ul className="grid gap-2">
          {rows.map((b) => (
            <li key={b.id} className="grid grid-cols-[120px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line bg-white p-2">
              {b.desktop?.keys.sm ? (
                <img src={publicUrl(b.desktop.keys.sm)} alt="" className="aspect-[16/6] w-full rounded-xl object-cover" />
              ) : (
                <span className="grid aspect-[16/6] place-items-center rounded-xl bg-cream text-xs text-muted">Chưa có ảnh</span>
              )}
              <span>
                <b>{b.title}</b>
                <span className="block text-sm text-muted">
                  {b.placement === "home" ? "Trang chủ" : "Trang Hoạt động"} · ưu tiên {b.priority}
                  {b.starts_at && ` · từ ${new Date(b.starts_at).toLocaleString("vi-VN")}`}
                  {b.ends_at && ` · đến ${new Date(b.ends_at).toLocaleString("vi-VN")}`}
                </span>
              </span>
              <span className="flex items-center gap-1">
                <StatusBadge s={b.status} />
                <button
                  type="button"
                  aria-label="Sửa"
                  className="rounded-full p-2 hover:bg-cream"
                  onClick={() =>
                    setF({
                      id: b.id,
                      title: b.title,
                      subtitle: b.subtitle ?? "",
                      image_desktop_id: b.image_desktop_id,
                      image_mobile_id: b.image_mobile_id,
                      desktop: b.desktop?.keys ?? null,
                      mobile: b.mobile?.keys ?? null,
                      cta_label: b.cta_label ?? "",
                      cta_href: b.cta_href ?? "",
                      placement: b.placement,
                      starts_at: local(b.starts_at),
                      ends_at: local(b.ends_at),
                      priority: b.priority,
                      status: b.status,
                    })
                  }
                >
                  <Pencil className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Xoá"
                  className="rounded-full p-2 text-danger-ink hover:bg-danger-soft"
                  onClick={() =>
                    window.confirm(`Xoá banner “${b.title}”?`) &&
                    void deleteBanner(b.id)
                      .then(load)
                      .catch((e) => setErr(errText(e)))
                  }
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {picker.node}
    </div>
  );
}
