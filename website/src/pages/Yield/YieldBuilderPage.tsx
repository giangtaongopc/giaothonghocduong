// Trang công khai "Tự dựng ngã tư" (trình diễn, không lưu): đặt biển, đèn, người điều khiển, xe → máy giải theo luật.
import { Link } from "react-router";
import { Container, PageHeader } from "@/components/ui";
import { YieldBuilder } from "@/yield/YieldBuilder";
import { useTx } from "@/i18n/tx";

export default function YieldBuilderPage() {
  const tx = useTx("nhuongDuong");
  return (
    <>
      <PageHeader
        eyebrow={tx("Thử thách nhường đường")}
        title={tx("Tự dựng ngã tư")}
        intro={tx(
          "Đặt biển báo, đèn, người điều khiển giao thông và các xe – bấm Giải để xem thứ tự đi, lời giải từng bước kèm căn cứ Luật 36/2024 và QCVN 41:2024.",
        )}
      />
      <Container className="py-6">
        <YieldBuilder />
        <p className="mt-4 text-sm text-muted">
          {tx("Muốn luyện tập?")}{" "}
          <Link to="/nhuong-duong" className="underline">
            {tx("Xe nào đi trước?")}
          </Link>
        </p>
      </Container>
    </>
  );
}
