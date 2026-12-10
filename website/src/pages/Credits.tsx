import { useEffect, useState } from "react";
import { Container, PageHeader } from "@/components/ui";
import { Sources } from "@/components/Sources";
import { LESSONS } from "@/content/lessons";
import { RULES_SOURCE } from "@/content/goldenRules";
import { SAMPLE_IMAGES } from "@/activity/admin/samples";
import { BUILTIN_SOUNDS } from "@/fx/catalog";
import { localize, useTx } from "@/i18n/tx";

// Khớp với CREDITS.md trong repo. Thêm model/âm thanh bên thứ ba → thêm dòng ở CẢ HAI nơi.
const ASSETS = [
  {
    name: "Mô hình 3D xe container, xe tải, xe trộn bê tông, xe bồn, xe buýt, xe khách giường nằm, xe đạp điện, ngã tư, trường học, trạm xe buýt",
    by: "Nhóm dự án tự dựng bằng hình khối trong three.js",
    license: "Thuộc dự án",
  },
  { name: "Linh vật “Bảo” và biển báo minh hoạ (SVG)", by: "Nhóm dự án tự vẽ", license: "Thuộc dự án" },
  { name: "Phông chữ Be Vietnam Pro", by: "Lâm Bảo, Tony Le, Viet Anh Nguyen – qua Fontsource", license: "SIL Open Font License 1.1" },
  { name: "Biểu tượng Lucide", by: "Lucide Contributors", license: "ISC" },
  { name: "three.js, React Three Fiber, drei", by: "mrdoob & cộng đồng, Poimandres", license: "MIT" },
  { name: "Cấu trúc tham khảo: pmndrs/racing-game", by: "Poimandres", license: "MIT (chỉ tham khảo cách tổ chức, không sao chép mã)" },
  { name: "Trình soạn thảo TipTap (trang quản trị Hoạt động)", by: "Tiptap GmbH & cộng đồng", license: "MIT" },
  { name: "MediaPipe + mô hình BlazeFace (dò khuôn mặt trên máy để làm mờ ảnh)", by: "Google", license: "Apache-2.0" },
  // Ảnh minh hoạ phân hệ Hoạt động (Wikimedia Commons) – cùng danh sách với nút "Thêm vào thư viện"
  ...SAMPLE_IMAGES.map((s) => ({ name: s.caption, tpl: "Ảnh minh hoạ: {x}", by: `${s.author} – Wikimedia Commons (${s.source})`, license: s.license })),
  {
    name: "Tiếng giao diện, đếm ngược, cảnh báo va chạm, tiếng máy Sa hình",
    by: "Nhóm dự án tự tạo bằng Web Audio API (không dùng tệp)",
    license: "Thuộc dự án",
  },
  // Tệp âm thanh đi kèm web – cùng danh sách với src/fx/catalog.ts
  ...BUILTIN_SOUNDS.map((b) => ({ name: b.name, tpl: "Âm thanh: {x}", by: `${b.author} (${b.source})`, license: b.license })),
];

/** Tệp âm thanh / nhạc quản trị tải lên đang được dùng (migration 066) – tải sau, không làm chậm trang. */
function UploadedAudioCredits() {
  const tx = useTx("trangPhu");
  const [list, setList] = useState<{ title: string; author: string; license: string; source_url: string | null }[]>([]);
  useEffect(() => {
    let alive = true;
    void import("@/lib/fxApi")
      .then((m) => m.fetchFxCredits())
      .then((c) => alive && setList(c))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return (
    <>
      {list.map((a) => (
        <li key={`${a.title}-${a.author}`}>
          <p className="font-bold">{tx("Âm thanh: {x}", { x: a.title })}</p>
          <p className="text-muted [overflow-wrap:anywhere]">
            {a.author}
            {a.source_url ? ` (${a.source_url})` : ""} · {a.license}
          </p>
        </li>
      ))}
    </>
  );
}

export default function Credits() {
  const tx = useTx("trangPhu");
  const sources = [...new Map([...LESSONS.flatMap((l) => l.sources), RULES_SOURCE].map((s) => [s.name, s])).values()];
  return (
    <>
      <PageHeader
        title={tx("Nguồn tài liệu & tài nguyên")}
        intro={tx("Ghi nguồn đầy đủ cho mọi nội dung, hình ảnh, phông chữ và thư viện dùng trong website.")}
      />
      <Container className="grid max-w-3xl gap-6 py-10">
        <section className="card min-w-0 p-6">
          <h2 className="text-xl">{tx("Tài nguyên")}</h2>
          <ul className="mt-4 grid gap-4">
            {ASSETS.map((a) => (
              <li key={a.name}>
                <p className="font-bold">{"tpl" in a && a.tpl ? tx(a.tpl, { x: tx(a.name) }) : tx(a.name)}</p>
                {/* đường dẫn nguồn ảnh dài, không có khoảng trắng → cho phép xuống dòng giữa chừng, không đẩy trang tràn ngang */}
                <p className="text-muted [overflow-wrap:anywhere]">
                  {tx(a.by)} · {tx(a.license)}
                </p>
              </li>
            ))}
            <UploadedAudioCredits />
          </ul>
        </section>
        <Sources sources={localize(sources, tx)} title={tx("Nguồn nội dung bài học")} />
      </Container>
    </>
  );
}
