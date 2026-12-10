// Chia sẻ Zalo / Facebook / sao chép link. Không nhúng nút của Zalo / Facebook (không tải mã theo dõi bên ngoài).
//   Zalo: điện thoại mở bảng chia sẻ của máy (có Zalo); máy tính sao chép link để dán vào Zalo.
//   Facebook: mở trang chia sẻ của Facebook trong tab mới.
// Ảnh + tiêu đề khi dán link lấy từ thẻ Open Graph do máy chủ dựng sẵn (api/hoat-dong.js).
import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { SITE_URL } from "@/seo/meta";
import { useTx } from "@/i18n/tx";

export function ShareBar({ path, title }: { path: string; title: string }) {
  const tx = useTx("hoatDong");
  const [msg, setMsg] = useState<string | null>(null);
  const url = SITE_URL + path;
  const btn = "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-white px-4 font-bold text-ink hover:bg-cream";
  const flash = (t: string) => {
    setMsg(t);
    window.setTimeout(() => setMsg(null), 2500);
  };
  const copy = (t: string) =>
    navigator.clipboard?.writeText(url).then(
      () => flash(t),
      () => flash(tx("Chưa sao chép được – giữ ngón tay trên thanh địa chỉ để sao chép.")),
    );
  const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2" aria-label={tx("Chia sẻ")}>
        <span className="mr-1 font-bold">{tx("Chia sẻ:")}</span>
        <button
          type="button"
          className={btn}
          onClick={() => {
            if (touch && "share" in navigator) void navigator.share({ title, url }).catch(() => undefined);
            else void copy(tx("Đã sao chép link – mở Zalo và dán vào cuộc trò chuyện."));
          }}
        >
          <span className="grid size-6 place-items-center rounded-md bg-[#0068ff] text-[11px] font-black text-white" aria-hidden>
            Z
          </span>
          Zalo
        </button>
        <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
          <span className="grid size-6 place-items-center rounded-full bg-[#1877f2] text-[13px] font-black text-white" aria-hidden>
            f
          </span>
          Facebook
        </a>
        <button type="button" className={btn} onClick={() => void copy(tx("Đã sao chép link."))}>
          {msg ? <Check className="size-5 text-safe-ink" aria-hidden /> : <Link2 className="size-5" aria-hidden />}
          {tx("Sao chép link")}
        </button>
      </div>
      <p className="min-h-5 text-sm font-bold text-safe-ink" role="status">
        {msg}
      </p>
    </div>
  );
}
