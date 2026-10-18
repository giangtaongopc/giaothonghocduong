// Sa hình A1 – trang giới thiệu + chọn thiết bị. GĐ1: bản thử điều khiển (chưa có trên menu, chưa chấm theo Thông tư).
import { Gamepad2, Keyboard, Smartphone } from "lucide-react";
import { Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { KeyGuide } from "./SaHinhLab";
import { SA_DISCLAIMER } from "./saHinhText";

export default function SaHinhHome() {
  return (
    <>
      <PageHeader
        eyebrow="Sa hình A1 · Bản thử điều khiển"
        title="Thử cảm giác điều khiển xe máy"
        intro="Bản thử để chọn cách điều khiển dễ dùng nhất cho học sinh: lái bằng nghiêng điện thoại, bàn phím hoặc tay cầm game. Chưa chấm điểm theo bài thi, chưa có bảng xếp hạng."
      />
      <Container className="grid gap-8 py-8">
        <Notice tone="info">{SA_DISCLAIMER}</Notice>
        <section aria-label="Chọn thiết bị" className="grid gap-5 md:grid-cols-3">
          <article className="card flex flex-col gap-3 p-6">
            <Smartphone className="size-10" aria-hidden />
            <h2 className="text-xl">Điện thoại / máy tính bảng</h2>
            <p className="text-muted">Cầm ngang như ghi đông. Nghiêng máy để lái; hai ngón cái đặt hai mép, chỉ trượt – không nhấc lên.</p>
            <ul className="list-disc pl-5 text-sm">
              <li>Phải: kéo xuống = ga, đẩy lên = phanh trước</li>
              <li>Trái: đẩy lên = phanh sau, trượt ngang = xi nhan, trượt xuống = còi</li>
              <li>Vuốt chéo lên ra ngoài = ngoái đầu bên đó</li>
            </ul>
            <LinkButton to="/sa-hinh-a1/thu?tb=dien-thoai" className="mt-auto">
              Chơi bằng điện thoại
            </LinkButton>
          </article>
          <article className="card flex flex-col gap-3 p-6">
            <Keyboard className="size-10" aria-hidden />
            <h2 className="text-xl">Bàn phím (máy phòng tin học)</h2>
            <p className="text-muted">Tư thế gõ 10 ngón: ngón trỏ giữ F và J suốt khi chạy – đó là hai tay nắm. Không dùng chuột.</p>
            <LinkButton to="/sa-hinh-a1/kiem-tra-ban-phim" variant="secondary">
              Kiểm tra bàn phím
            </LinkButton>
            <LinkButton to="/sa-hinh-a1/thu?tb=ban-phim" className="mt-auto">
              Chơi bằng bàn phím
            </LinkButton>
          </article>
          <article className="card flex flex-col gap-3 p-6">
            <Gamepad2 className="size-10" aria-hidden />
            <h2 className="text-xl">Tay cầm game</h2>
            <p className="text-muted">Cần trái lái, cò phải ga, vai phải phanh trước, cò trái phanh sau, mũi tên = xi nhan, vai trái = còi, cần phải = ngoái đầu.</p>
            <LinkButton to="/sa-hinh-a1/thu?tb=tay-cam" className="mt-auto">
              Chơi bằng tay cầm
            </LinkButton>
          </article>
        </section>
        <section className="card grid gap-3 p-6">
          <h2 className="text-xl">Bàn phím: phím nào làm gì</h2>
          <KeyGuide />
        </section>
        <section className="card grid gap-2 p-6 text-sm">
          <h2 className="text-xl">Thầy cô tổ chức buổi thử</h2>
          <p>Mỗi lượt chơi tự gửi số liệu ẩn danh (không tên, không tài khoản): số lần cảnh báo “Hai tay trên tay lái”, số lần mất thăng bằng, thời gian làm quen, thiết bị.</p>
          <p>Quản trị xem và tải Excel ở /admin → Thống kê Chơi nhanh → mục “Buổi thử Sa hình A1”.</p>
          <p>Sân trong bản thử: một đoạn đường thẳng, một hình số 8 đơn giản, một đoạn đường gồ ghề. Hình sân mô phỏng gần đúng.</p>
        </section>
      </Container>
    </>
  );
}
