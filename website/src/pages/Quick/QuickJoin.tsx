// /vao/123456 (link ngắn, QR) hoặc /choi-nhanh/vao?ma=123456 – vào phòng bằng mã 6 số + biệt danh (hoặc tên trong hồ sơ).
// Không cần đăng nhập.
import { useNavigate, useParams, useSearchParams } from "react-router";
import { Container, PageHeader } from "@/components/ui";
import { JoinForm } from "@/quick/JoinForm";
import { SaveNotice } from "@/quick/SaveNotice";
import { useTx } from "@/i18n/tx";

export default function QuickJoin() {
  const [params] = useSearchParams();
  const { ma } = useParams();
  const navigate = useNavigate();
  const tx = useTx("choiNhanh");
  return (
    <>
      <PageHeader title={tx("Vào phòng")} intro={tx("Nhập mã phòng trên màn hình chính và chọn một biệt danh.")} />
      <Container className="grid max-w-md gap-4 py-8">
        <SaveNotice />
        <div className="card p-6">
          <JoinForm initialCode={ma ?? params.get("ma") ?? ""} onJoined={(id) => navigate(`/choi-nhanh/p/${id}`, { replace: true })} />
        </div>
      </Container>
    </>
  );
}
