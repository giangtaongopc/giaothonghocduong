// Dấu hợp quy CR – vẽ theo Phụ lục I Thông tư 28/2012/TT-BKHCN, Hình 2 (chép từ ảnh trang PDF 16):
//   H = 1,5 a; h = 0,5 H; C = 7,5 H  → lấy H = 1: vòng chữ C đường kính ngoài 7,5, bề dày nét H = 1, khe giữa rộng 2h = H.
// Toạ độ chân chữ R (thân đứng + chân chéo 45°) đo trên hình mẫu theo lưới a – MINH HOẠ, không dùng làm bản in dấu thật.

import { useTx } from "@/i18n/tx";

const R = 3.75; // C / 2
const r = R - 1; // bán kính trong (bề dày H = 1)
const h = 0.5;
const yo = Math.sqrt(R * R - h * h);
const yi = Math.sqrt(r * r - h * h);

const LEFT = `M${-h},${-yo} A${R},${R} 0 0 0 ${-h},${yo} L${-h},${yi} A${r},${r} 0 0 1 ${-h},${-yi} Z`;
// cung phải trên: từ đỉnh chạy theo chiều kim đồng hồ tới đường cắt 45° (y = x − 1,78)
const RIGHT = `M${h},${-yo} A${R},${R} 0 0 1 3.39,1.61 L2.62,0.84 A${r},${r} 0 0 0 ${h},${-yi} Z`;
const LEG = "M0.5,0 L3.78,3.75 L2.4,3.75 L1.5,2.46 L1.5,3.75 L0.5,3.75 Z";

export function CrMark({ size = 64, org, cert, className = "" }: { size?: number; org?: string; cert?: string; className?: string }) {
  const tx = useTx("muBaoHiem");
  return (
    <figure className={`inline-flex flex-col items-center gap-0.5 ${className}`}>
      <svg viewBox="-4 -4 8 8" width={size} height={size} role="img" aria-label={tx("Dấu hợp quy CR")}>
        <path d={LEFT} fill="currentColor" />
        <path d={RIGHT} fill="currentColor" />
        <path d={LEG} fill="currentColor" />
      </svg>
      {(org || cert) && (
        <figcaption className="text-center text-xs font-bold leading-tight">
          {org && <span className="block">{org}</span>}
          {cert && <span className="block">{cert}</span>}
        </figcaption>
      )}
    </figure>
  );
}
