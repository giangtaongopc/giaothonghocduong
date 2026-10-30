// Trang công khai "Tự dựng ngã tư" (trình diễn, không lưu): đặt biển, đèn, người điều khiển, xe → máy giải theo luật.
import { Link } from "react-router";
import { Container, PageHeader } from "@/components/ui";
import { YieldBuilder } from "@/yield/YieldBuilder";

export default function YieldBuilderPage() {
  return (
    <>
      <PageHeader
        eyebrow="Thử thách nhường đường"
        title="Tự dựng ngã tư"
        intro="Đặt biển báo, đèn, người điều khiển giao thông và các xe – bấm Giải để xem thứ tự đi, lời giải từng bước kèm căn cứ Luật 36/2024 và QCVN 41:2024."
      />
      <Container className="py-6">
        <YieldBuilder />
        <p className="mt-4 text-sm text-muted">
          Muốn luyện tập?{" "}
          <Link to="/nhuong-duong" className="underline">
            Xe nào đi trước?
          </Link>
        </p>
      </Container>
    </>
  );
}
