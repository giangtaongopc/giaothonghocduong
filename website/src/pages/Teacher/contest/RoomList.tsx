// /giao-vien/phong – phòng thi của giáo viên.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { Badge, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { listRooms, type RoomListRow } from "@/lib/contestRoomsApi";
import { errText } from "@/pages/Admin/contest/shared";
import { StaffGate } from "./setParts";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, currentLang } from "@/i18n";
import { Rich } from "@/i18n/Rich";

const STATUS: Record<string, { text: string; tone: "info" | "warn" | "safe" | "danger" }> = {
  setup: { text: "Chuẩn bị", tone: "info" },
  lobby: { text: "Phòng chờ", tone: "warn" },
  running: { text: "Đang thi", tone: "safe" },
  paused: { text: "Tạm dừng", tone: "warn" },
  finished: { text: "Đã kết thúc", tone: "info" },
  cancelled: { text: "Đã huỷ", tone: "danger" },
};

export default function RoomList() {
  const tx = useTx("thiDauGv");
  return (
    <>
      <PageHeader
        eyebrow={tx("Chế độ thi đấu · Giáo viên")}
        title={tx("Phòng thi")}
        intro={tx("Tạo phòng từ bộ đề đã sẵn sàng, phát mã chỗ ngồi (QR) cho từng học sinh / máy đội, duyệt người vào, rồi bắt đầu.")}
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
  const tx = useTx("thiDauGv");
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
          <Plus className="size-5" aria-hidden /> {tx("Tạo phòng thi")}
        </LinkButton>
        <LinkButton to="/giao-vien/bo-de" variant="secondary">
          {tx("Bộ đề của tôi")}
        </LinkButton>
      </div>
      {rooms.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-muted">{tx("Chưa có phòng nào.")}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rooms.map((r) => (
            <li key={r.id} className="card grid gap-2 p-4">
              <Link to={`/giao-vien/phong/${r.id}`} className="text-lg font-extrabold underline-offset-4 hover:underline">
                {r.title}
              </Link>
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <Badge tone={STATUS[r.status].tone}>{tx(STATUS[r.status].text)}</Badge>
                {r.mode === "per_student" ? tx("Đủ thiết bị") : tx("Ít thiết bị")} ·{" "}
                <Rich text={tx("mã phòng <c>{code}</c>", { code: r.code ?? "—" })} tags={{ c: (c) => <b className="font-mono">{c}</b> }} />
              </p>
              <p className="text-sm text-muted">
                {tx("{n}/{total} chỗ đã vào", { n: r.approved, total: r.seats })}
                {r.pending > 0 ? tx(" · {n} chờ duyệt", { n: r.pending }) : ""}
                {tx(" · tạo {at}", { at: new Date(r.created_at).toLocaleString(DATE_LOCALE[currentLang()]) })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
