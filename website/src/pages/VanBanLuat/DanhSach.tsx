// /van-ban-luat – danh sách văn bản luật đọc được ngay trên web
import { Link } from "react-router";
import { ArrowRight, BookOpenText, Clock3 } from "lucide-react";
import { Container, PageHeader } from "@/components/ui";
import { useDiemMuMeta } from "@/pages/DiemMu/shared";
import { metaDanhMuc, VAN_BAN, type MucVanBan } from "@/vanBanLuat/danhMuc";
import { goc } from "@/vanBanLuat/neo";

function The({ v }: { v: MucVanBan }) {
  const du = !!v.nap;
  return (
    <li>
      <Link to={`${goc}/${v.slug}`} className="card group flex h-full min-w-0 flex-col gap-2 p-5 break-words hover:shadow-lg">
        <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="rounded-full bg-ink px-3 py-0.5 text-white">{v.loai}</span>
          <span className="text-muted">{v.soHieu}</span>
        </p>
        <h3 className="text-lg leading-snug">{v.ten}</h3>
        <p className="text-muted">{v.gioiThieu}</p>
        <p className={`mt-auto flex items-center gap-2 pt-2 text-sm font-bold ${du ? "text-safe-ink" : "text-muted"}`}>
          {du ? <BookOpenText className="size-4 shrink-0" aria-hidden /> : <Clock3 className="size-4 shrink-0" aria-hidden />}
          {du ? "Đọc toàn văn" : "Đang bổ sung toàn văn, xem đoạn đang trích"}
          <ArrowRight className="ml-auto size-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
        </p>
      </Link>
    </li>
  );
}

export default function DanhSach() {
  const meta = metaDanhMuc();
  useDiemMuMeta(meta.title, meta.description, true);
  const nhom: [string, readonly MucVanBan[]][] = [
    ["Đọc toàn văn", VAN_BAN.filter((v) => v.nap)],
    ["Đang bổ sung", VAN_BAN.filter((v) => !v.nap)],
  ];
  return (
    <>
      <PageHeader
        eyebrow="Minh bạch"
        title="Văn bản luật"
        intro="Đọc luật ngay trên web, không cần tải tệp. Có mục lục, ô tìm không cần gõ dấu, và chỉ ra điều nào đang được dùng ở bài học, mô phỏng nào."
      />
      <Container className="grid gap-10 py-10">
        {nhom.map(([ten, ds]) => (
          <section key={ten}>
            <h2 className="mb-4 text-2xl">{ten}</h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {ds.map((v) => (
                <The key={v.slug} v={v} />
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
