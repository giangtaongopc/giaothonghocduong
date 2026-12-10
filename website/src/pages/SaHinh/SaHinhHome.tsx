// Sa hình A1 – trang giới thiệu + chọn thiết bị. GĐ1: bản thử điều khiển (chưa có trên menu, chưa chấm theo Thông tư).
import { Gamepad2, Keyboard, Smartphone, Users } from "lucide-react";
import { Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { KeyGuide } from "./SaHinhLab";
import { SA_DISCLAIMER } from "./saHinhText";
import { SaHinhHistory } from "./SaHinhHistory";
import { useTx } from "@/i18n/tx";

export default function SaHinhHome() {
  const tx = useTx("saHinh");
  return (
    <>
      <PageHeader
        eyebrow={tx("Sa hình A1 · Bản thử")}
        title={tx("Chạy thử sân sa hình xe máy")}
        intro={tx(
          "Lái xe máy qua 4 bài theo đúng thứ tự: hình số 8 → đường thẳng → đường có vạch cản → đường gồ ghề. Điều khiển như game đua xe, nhìn từ sau lưng xe (3D) hoặc nhìn toàn sân. Chấm 100 điểm như bài thi (đạt từ 80) – đây là thi mô phỏng, không phải sát hạch thật. Đăng nhập để lưu kết quả.",
        )}
      />
      <Container className="grid gap-8 py-8">
        <Notice tone="info">{tx(SA_DISCLAIMER)}</Notice>
        <section aria-label={tx("Chọn thiết bị")} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <article className="card flex flex-col gap-3 p-6">
            <Smartphone className="size-10" aria-hidden />
            <h2 className="text-xl">{tx("Điện thoại / máy tính bảng")}</h2>
            <p className="text-muted">
              {tx("Cầm ngang. Tay trái bấm ◀ ▶ để lái, tay phải bấm GA / PHANH; nút xi nhan và còi ở trên nút lái. Có thể bật lái bằng nghiêng máy.")}
            </p>
            <LinkButton to="/sa-hinh-a1/thu?tb=dien-thoai" className="mt-auto">
              {tx("Chơi bằng điện thoại")}
            </LinkButton>
          </article>
          <article className="card flex flex-col gap-3 p-6">
            <Keyboard className="size-10" aria-hidden />
            <h2 className="text-xl">{tx("Bàn phím (máy phòng tin học)")}</h2>
            <p className="text-muted">{tx("Phím mũi tên (hoặc W A S D) để ga, phanh, lái; Q / E xi nhan; phím cách là còi.")}</p>
            <LinkButton to="/sa-hinh-a1/kiem-tra-ban-phim" variant="secondary">
              {tx("Kiểm tra bàn phím")}
            </LinkButton>
            <LinkButton to="/sa-hinh-a1/thu?tb=ban-phim" className="mt-auto">
              {tx("Chơi bằng bàn phím")}
            </LinkButton>
          </article>
          <article className="card flex flex-col gap-3 p-6">
            <Gamepad2 className="size-10" aria-hidden />
            <h2 className="text-xl">{tx("Tay cầm game")}</h2>
            <p className="text-muted">
              {tx("Cần trái lái, cò phải ga, vai phải phanh trước, cò trái phanh sau, mũi tên = xi nhan, vai trái = còi, cần phải = ngoái đầu.")}
            </p>
            <LinkButton to="/sa-hinh-a1/thu?tb=tay-cam" className="mt-auto">
              {tx("Chơi bằng tay cầm")}
            </LinkButton>
          </article>
        </section>
        {/* điện thoại: biểu tượng, chữ, nút xếp dọc (chữ đủ bề ngang); màn rộng: một hàng */}
        <section className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
          <Users className="size-10 shrink-0" aria-hidden />
          <div className="min-w-0 sm:flex-1">
            <h2 className="text-xl">{tx("Thi thử nhiều người")}</h2>
            <p className="text-muted">
              {tx("Giám khảo tạo phòng, cả lớp vào bằng mã / QR, xuất phát lần lượt theo số báo danh, xem điểm từng người trên máy chiếu.")}
            </p>
          </div>
          <LinkButton to="/sa-hinh-a1/phong" className="w-full shrink-0 sm:w-auto">
            {tx("Tạo / vào phòng thi thử")}
          </LinkButton>
        </section>
        <SaHinhHistory />
        <section className="card grid gap-3 p-6">
          <h2 className="text-xl">{tx("Bàn phím: phím nào làm gì")}</h2>
          <KeyGuide />
        </section>
        <section className="card grid gap-2 p-6 text-sm">
          <h2 className="text-xl">{tx("Thầy cô tổ chức buổi thử")}</h2>
          <p>
            {tx(
              "Mỗi lượt chơi tự gửi số liệu ẩn danh (không tên, không tài khoản): số lần chạm vạch, mất thăng bằng, thời gian làm quen, thiết bị, tốc độ khung hình. Người chơi đã đăng nhập thì lượt chạy được lưu thêm vào tài khoản (điểm, các lỗi) – quản trị xem ở /admin → Sa hình A1.",
            )}
          </p>
          <p>{tx("Quản trị xem và tải Excel ở /admin → Thống kê Chơi nhanh → mục “Buổi thử Sa hình A1”.")}</p>
          <p>{tx("Hình sân mô phỏng gần đúng (chờ đối chiếu Quy chuẩn trung tâm sát hạch); lộ trình trong hình số 8 là tạm.")}</p>
        </section>
      </Container>
    </>
  );
}
