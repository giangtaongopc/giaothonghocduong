// /giao-vien/phong – phòng thi của giáo viên.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { Badge, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { listRooms, type RoomListRow } from "@/lib/contestRoomsApi";
import { errText } from "@/pages/Admin/contest/shared";
import { StaffGate } from "./setParts";

const STATUS: Record<string, { text: string; tone: "info" | "warn" | "safe" | "danger" }> = {
  setup: { text: "Chuẩn bị", tone: "info" },
  lobby: { text: "Phòng chờ", tone: "warn" },
  running: { text: "Đang thi", tone: "safe" },
  paused: { text: "Tạm dừng", tone: "warn" },
  finished: { text: "Đã kết thúc", tone: "info" },
  cancelled: { text: "Đã huỷ", tone: "danger" },
};

export default function RoomList() {
  return (
    <>
      <PageHeader
        eyebrow="Chế độ thi đấu · Giáo viên"
        title="Phòng thi"
        intro="Tạo phòng từ bộ đề đã sẵn sàng, phát mã chỗ ngồi (QR) cho từng học sinh / máy đội, duyệt người vào, rồi bắt đầu."
      />
      <Container className="py-8">
        <StaffGate from="/giao-vien/phong">
          <Rooms />
        </StaffGate>
      </Container>
    </>
  );
}

function Rooms() {
  const [rooms, setRooms] = useState<RoomListRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    listRooms()
      .then(setRooms)
      .catch((e) => setError(errText(e)));
  }, []);
  if (error) return <Notice tone="warn">{error}</Notice>;
  if (!rooms) return <Spinner />;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <LinkButton to="/giao-vien/phong/moi">
          <Plus className="size-5" aria-hidden /> Tạo phòng thi
        </LinkButton>
        <LinkButton to="/giao-vien/bo-de" variant="secondary">
          Bộ đề của tôi
        </LinkButton>
      </div>
      {rooms.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-muted">Chưa có phòng nào.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rooms.map((r) => (
            <li key={r.id} className="card grid gap-2 p-4">
              <Link to={`/giao-vien/phong/${r.id}`} className="text-lg font-extrabold underline-offset-4 hover:underline">
                {r.title}
              </Link>
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].text}</Badge>
                {r.mode === "per_student" ? "Đủ thiết bị" : "Ít thiết bị"} · mã phòng <b className="font-mono">{r.code ?? "—"}</b>
              </p>
              <p className="text-sm text-muted">
                {r.approved}/{r.seats} chỗ đã vào{r.pending > 0 ? ` · ${r.pending} chờ duyệt` : ""} · tạo {new Date(r.created_at).toLocaleString("vi-VN")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
