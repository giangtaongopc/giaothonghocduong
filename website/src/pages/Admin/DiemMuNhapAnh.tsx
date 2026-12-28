// Khung "Tải cả bộ ảnh minh hoạ" ở /admin/thoat-diem-mu: chọn một thư mục có anh-dai-dien.json + các tệp ảnh → xem trước số lượng →
// bấm một lần là nén, tải lên, điền thông tin, đăng và đặt ảnh bìa lần lượt từng ảnh. Đứt giữa chừng thì chọn lại thư mục, chạy tiếp.
// SECURITY: chỉ gọi các hàm admin_dm_* sẵn có (máy chủ tự kiểm quyền "diem_mu" + 2 lớp).
import { useEffect, useRef, useState } from "react";
import { FolderUp, Upload } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { NGAN_HANG } from "@/diemMu/data";
import { docBangKe, lapKeHoach, TEN_BANG_KE } from "@/diemMu/nhapAnh";
import { ApiError } from "@/lib/api";
import { adminDmSetCover, adminDmUpdateImage, adminDmUpload, type DmImage } from "@/lib/diemMuApi";
import { errText, field } from "./contest/shared";

type KeHoach = ReturnType<typeof lapKeHoach<File>> & { loi: string[] };

export function NhapCaBo({ images, reload }: { images: DmImage[]; reload: () => Promise<void> }) {
  const chon = useRef<HTMLInputElement>(null);
  const [tacGia, setTacGia] = useState("Giao Thông Học Đường");
  const [ke, setKe] = useState<KeHoach | null>(null);
  const [chay, setChay] = useState<{ i: number; n: number; ma: string } | null>(null);
  const [kq, setKq] = useState<{ tone: "danger" | "safe"; text: string } | null>(null);

  // đang tải thì nhắc trước khi đóng trang
  const dangChay = chay !== null;
  useEffect(() => {
    if (!dangChay) return;
    const nhac = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", nhac);
    return () => window.removeEventListener("beforeunload", nhac);
  }, [dangChay]);

  const doc = async (list: FileList | null) => {
    if (!list?.length) return;
    const files = [...list];
    if (chon.current) chon.current.value = "";
    setKq(null);
    setKe(null);
    const bang = files.find((f) => f.name === TEN_BANG_KE);
    if (!bang) return setKq({ tone: "danger", text: `Thư mục này không có tệp ${TEN_BANG_KE}. Vui lòng chọn đúng thư mục bộ ảnh.` });
    try {
      const { muc, loi } = docBangKe(await bang.text(), new Set(NGAN_HANG.tinh_huong.map((t) => t.id)));
      setKe({ ...lapKeHoach(muc, files, images), loi });
    } catch (e) {
      setKq({ tone: "danger", text: errText(e, "Không đọc được thư mục này.") });
    }
  };

  const tai = async () => {
    if (!ke) return;
    const author = tacGia.trim();
    const hong: string[] = [];
    let dat = 0;
    for (const [k, v] of ke.viec.entries()) {
      setChay({ i: k + 1, n: ke.viec.length, ma: v.muc.id });
      try {
        const id = v.anhId ?? (await adminDmUpload(v.muc.id, v.file!, v.muc.alt));
        // đặt bìa TRƯỚC khi đăng: đứt giữa chừng thì ảnh còn là Nháp, lần sau làm nốt đủ cả hai bước
        if (v.datBia) await adminDmSetCover(id);
        await adminDmUpdateImage(id, { kind: v.muc.kind, caption: v.muc.caption, author, license: v.muc.license, status: "da_dang" });
        dat++;
      } catch (e) {
        hong.push(`${v.muc.id}: ${errText(e)}`);
        // thiếu quyền / máy chủ chưa sẵn sàng thì ảnh sau cũng hỏng; hỏng liền 3 ảnh đầu cũng dừng
        if ((e instanceof ApiError && (e.code === "forbidden" || e.code === "needs_migration")) || (dat === 0 && hong.length >= 3)) break;
      }
    }
    setChay(null);
    setKe(null);
    await reload();
    setKq(
      hong.length
        ? {
            tone: "danger",
            text: `Đã đăng ${dat} ảnh, chưa xong ${ke.viec.length - dat} ảnh. Chọn lại thư mục để tải tiếp phần còn thiếu. ${hong.slice(0, 5).join(" · ")}`,
          }
        : { tone: "safe", text: `Đã đăng đủ ${dat} ảnh.` },
    );
  };

  return (
    <details className="mb-4 rounded-2xl border-2 border-line bg-white p-4">
      <summary className="cursor-pointer font-extrabold">Tải cả bộ ảnh minh hoạ</summary>
      <p className="mt-2 text-[15px] text-muted">
        Chọn thư mục có tệp {TEN_BANG_KE} và các ảnh. Ảnh được đăng ngay và làm ảnh bìa; tình huống đã có ảnh bìa thì giữ bìa cũ. Ảnh đã đăng rồi sẽ không tải
        lại.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="min-w-60 flex-1">
          <span className="block text-sm font-bold text-muted">Tác giả ghi dưới ảnh</span>
          <input className={field} value={tacGia} maxLength={120} disabled={dangChay} onChange={(e) => setTacGia(e.target.value)} />
        </label>
        <input
          ref={(el) => {
            chon.current = el;
            el?.setAttribute("webkitdirectory", "");
          }}
          type="file"
          multiple
          hidden
          aria-label="Thư mục bộ ảnh"
          onChange={(e) => void doc(e.target.files)}
        />
        <Button type="button" onClick={() => chon.current?.click()} disabled={dangChay}>
          <FolderUp className="size-5" aria-hidden /> Chọn thư mục ảnh
        </Button>
      </div>

      {ke && !chay && (
        <div className="mt-4 space-y-2 text-[15px]">
          <p className="font-bold">
            Sẽ đăng {ke.viec.length} ảnh. Đã có sẵn {ke.xong.length} ảnh.
          </p>
          {ke.giuBia.length > 0 && <p>Giữ ảnh bìa cũ: {ke.giuBia.join(", ")}.</p>}
          {ke.thieuTep.length > 0 && <p className="text-danger-ink">Không thấy tệp ảnh: {ke.thieuTep.join(", ")}.</p>}
          {ke.loi.length > 0 && <p className="text-danger-ink">Bỏ qua dòng lỗi: {ke.loi.join(" ")}</p>}
          {ke.viec.length > 0 && (
            <Button type="button" onClick={() => void tai()} disabled={!tacGia.trim()}>
              <Upload className="size-5" aria-hidden /> Tải lên và đăng {ke.viec.length} ảnh
            </Button>
          )}
        </div>
      )}
      {chay && (
        <div className="mt-4" role="status">
          <p className="mb-1 font-bold">
            Đang tải {chay.i}/{chay.n} ({chay.ma}). Vui lòng không đóng trang.
          </p>
          <progress className="h-3 w-full" value={chay.i - 1} max={chay.n} />
        </div>
      )}
      {kq && (
        <Notice tone={kq.tone} className="mt-4">
          {kq.text}
        </Notice>
      )}
    </details>
  );
}
