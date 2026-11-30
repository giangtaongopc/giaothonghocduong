// Hộp "Bản quyền & Nguồn tài nguyên" của Hành trình đến trường: quyền của dự án, dữ liệu bản đồ (giấy phép ODbL / CC BY),
// mô hình 3D và nhân vật (tự dựng bằng code), âm thanh (cùng danh sách trang /nguon), phông chữ, thư viện, căn cứ pháp lý,
// phần nào là minh họa. Danh sách âm thanh lấy từ src/fx/catalog.ts để luôn khớp trang Nguồn tài liệu & tài nguyên.

import { Link } from "react-router";
import { X } from "lucide-react";
import { BUILTIN_SOUNDS } from "@/fx/catalog";
import { SITE } from "@/lib/site";
import type { ShellEntry, ShellMode } from "../shells";

const ITEMS: { group: string; rows: { name: string; by: string; license: string }[] }[] = [
  {
    group: "Dữ liệu bản đồ",
    rows: [
      {
        name: "Đường phố, ngã tư, đèn tín hiệu, vạch qua đường, tòa nhà, trạm xe buýt, sông, công viên",
        by: "© OpenStreetMap contributors",
        license: "ODbL 1.0",
      },
      {
        name: "Đường viền nhà bổ sung chỗ OSM chưa vẽ",
        by: "Overture Maps Foundation (gồm Google Open Buildings, Microsoft ML Buildings)",
        license: "ODbL 1.0 (Google Open Buildings: CC BY 4.0)",
      },
    ],
  },
  {
    group: "Mô hình 3D, nhân vật, hiệu ứng",
    rows: [
      {
        name: "Nhân vật kiểu đồ chơi, xe cộ, nhà phố, cây, cột đèn, cổng trường",
        by: "Nhóm dự án tự dựng bằng hình khối three.js (không dùng mô hình tải về)",
        license: "Thuộc dự án",
      },
      { name: "Màn mở đầu “nhìn từ vệ tinh”", by: "Nhóm dự án tự vẽ từ dữ liệu bản đồ trên (không dùng ảnh vệ tinh thật)", license: "Thuộc dự án" },
      { name: "Tiếng giao diện, cảnh báo, tiếng đường phố tổng hợp", by: "Nhóm dự án tự tạo bằng Web Audio API", license: "Thuộc dự án" },
      ...BUILTIN_SOUNDS.map((b) => ({ name: `Âm thanh: ${b.name}`, by: `${b.author} (${b.source})`, license: b.license })),
    ],
  },
  {
    group: "Phông chữ & thư viện",
    rows: [
      { name: "Phông chữ Be Vietnam Pro", by: "Lâm Bảo, Tony Le, Viet Anh Nguyen – qua Fontsource", license: "SIL Open Font License 1.1" },
      { name: "three.js, React Three Fiber, drei", by: "mrdoob & cộng đồng, Poimandres", license: "MIT" },
      { name: "earcut (tam giác hoá vùng)", by: "Mapbox", license: "ISC" },
      { name: "Bộ giải mã Draco (mở mô hình .glb nén) – đặt ngay trên web", by: "Google (qua three.js)", license: "Apache 2.0" },
      { name: "Biểu tượng Lucide", by: "Lucide Contributors", license: "ISC" },
    ],
  },
];

const SHELL_NAME: Record<ShellMode, string> = { bike: "xe đạp", ebike: "xe đạp điện", moto: "xe máy 50cc" };

export function JourneyCredits({ onClose, shells = {} }: { onClose: () => void; shells?: Partial<Record<ShellMode, ShellEntry>> }) {
  // vỏ .glb nhóm dự án thêm (models.json): mỗi tệp đều phải ghi tác giả, nguồn, giấy phép
  const extra = Object.values(shells).map((e) => ({
    name: `Mô hình 3D ${SHELL_NAME[e!.mode]}: ${e!.name}`,
    by: `${e!.author} (${e!.source})`,
    license: e!.license,
  }));
  const items = extra.length ? ITEMS.map((g, i) => (i === 1 ? { ...g, rows: [...extra, ...g.rows] } : g)) : ITEMS;
  return (
    <div className="absolute inset-0 z-30 flex justify-center overflow-y-auto bg-ink/50 p-4" role="dialog" aria-modal="true" aria-labelledby="journey-credits">
      <div className="my-auto w-full max-w-2xl rounded-[28px] bg-white p-6 text-ink shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 id="journey-credits" className="text-2xl font-extrabold">
            Bản quyền & Nguồn tài nguyên
          </h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="inline-flex size-9 items-center justify-center rounded-full bg-cream">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <p className="mt-2 text-sm">
          <b>Hành trình đến trường</b> thuộc dự án <b>{SITE.name}</b> ({SITE.owner.toLowerCase()}) – sản phẩm giáo dục, không phải trang của cơ quan nhà nước.
          Kịch bản, cách chơi, nhân vật và mô hình 3D do nhóm dự án thực hiện. Mã nguồn được viết với sự hỗ trợ của công cụ AI, nhóm dự án kiểm tra và chịu
          trách nhiệm nội dung.
        </p>
        {items.map((g) => (
          <section key={g.group} className="mt-4">
            <h3 className="text-lg font-extrabold">{g.group}</h3>
            <ul className="mt-1 grid gap-2 text-sm">
              {g.rows.map((r) => (
                <li key={r.name} className="rounded-xl bg-cream px-3 py-2">
                  <p className="font-bold">{r.name}</p>
                  <p className="text-muted [overflow-wrap:anywhere]">
                    {r.by} · {r.license}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-4">
          <h3 className="text-lg font-extrabold">Căn cứ pháp lý & phần minh họa</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            <li>
              Lời giải thích trong Sổ lỗi trích Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 (đoạn trích nguyên văn hiện ngay dưới mỗi lỗi); vùng
              mù xe lớn tính theo số đo hình học của chuyên đề Điểm mù.
            </li>
            <li>
              Minh họa, chưa phải số đo thật: chiều cao phần lớn tòa nhà (ước theo diện tích nền), mặt tiền, cửa hàng, cây, cột đèn, số làn đường, tuyến xe
              buýt; biển báo chưa vẽ theo mẫu QCVN 41:2024.
            </li>
          </ul>
        </section>
        <p className="mt-4 text-sm">
          Danh sách đầy đủ của cả website:{" "}
          <Link to="/nguon" className="font-bold underline underline-offset-4">
            Nguồn tài liệu & tài nguyên
          </Link>{" "}
          ·{" "}
          <Link to="/minh-bach" className="font-bold underline underline-offset-4">
            Minh bạch nguồn
          </Link>
        </p>
      </div>
    </div>
  );
}
