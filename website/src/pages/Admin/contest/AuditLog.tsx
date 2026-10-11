// /admin/nhat-ky – Nhật ký hệ thống (đặc tả mục 9.1, 9.4): thao tác kho đề và điều hành phòng thi – ai, lúc nào,
// làm gì, lý do. Chỉ người có quyền "Xem nhật ký hệ thống" + đăng nhập 2 lớp. Nhật ký chỉ thêm, không sửa / xoá được.
import { useCallback, useEffect, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { downloadXlsx } from "@/lib/xlsx";
import { listAuditEvents, type AuditEvent } from "@/lib/contestApi";
import { AdminHeader } from "../AdminLayout";
import { ContestGate } from "./ContestGate";
import { errText, fieldBase } from "./shared";

const ACTIONS: Record<string, string> = {
  "bank.import": "Nhập file vào kho",
  "bank.status": "Đổi trạng thái (duyệt / ngừng dùng…)",
  "bank.media.upload": "Tải tệp lên kho",
  "bank.media.delete": "Xoá tệp khỏi kho",
  "room.expired": "Phòng hết hạn – hệ thống tự huỷ",
};
const ROLES: Record<string, string> = { super_admin: "Quản trị cao nhất", admin: "Quản trị", teacher: "Giáo viên", student: "Học sinh" };

function summary(e: AuditEvent): string {
  const t = e.target as Record<string, unknown>;
  const parts: string[] = [];
  if (t.entity) parts.push(String(t.entity) === "sign" ? "biển báo" : String(t.entity) === "question" ? "câu hỏi" : "tệp");
  if (t.status) parts.push(`→ ${String(t.status)}`);
  if (t.requested !== undefined) parts.push(`${String(t.changed)}/${String(t.requested)} mục`);
  if (t.created !== undefined) parts.push(`thêm ${String(t.created)}, cập nhật ${String(t.updated)}`);
  if (t.path) parts.push(String(t.path));
  return parts.join(" · ");
}

function Log() {
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState<AuditEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await listAuditEvents(days));
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, [days]);
  useEffect(() => {
    void load();
  }, [load]);

  const exportXlsx = () =>
    downloadXlsx(
      `nhat-ky-he-thong-${days}-ngay.xlsx`,
      "Nhật ký",
      ["Thời gian", "Người làm", "Vai trò", "Thao tác", "Phòng", "Chi tiết", "Lý do"],
      (rows ?? []).map((e) => [
        new Date(e.created_at).toLocaleString("vi-VN"),
        e.actor,
        e.actor_role ? (ROLES[e.actor_role] ?? e.actor_role) : "",
        ACTIONS[e.action] ?? e.action,
        e.room_title ?? "",
        summary(e),
        e.reason ?? "",
      ]),
      [20, 20, 16, 30, 24, 40, 30],
    );

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <select className={`${fieldBase} w-auto`} value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Khoảng thời gian">
          <option value={1}>24 giờ qua</option>
          <option value={7}>7 ngày qua</option>
          <option value={30}>30 ngày qua</option>
          <option value={90}>90 ngày qua</option>
        </select>
        <Button variant="secondary" onClick={exportXlsx} disabled={!rows?.length}>
          <FileSpreadsheet className="size-5" aria-hidden /> Tải Excel
        </Button>
      </div>
      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <p className="card p-6 text-center text-muted">Chưa có thao tác nào trong khoảng này.</p>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream">
              <tr>
                <th className="p-3">Thời gian</th>
                <th className="p-3">Người làm</th>
                <th className="p-3">Thao tác</th>
                <th className="p-3">Chi tiết</th>
                <th className="p-3">Lý do</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-line align-top">
                  <td className="p-3 whitespace-nowrap">{new Date(e.created_at).toLocaleString("vi-VN")}</td>
                  <td className="p-3">
                    <span className="font-bold">{e.actor}</span>
                    {e.actor_role && <span className="block text-muted">{ROLES[e.actor_role] ?? e.actor_role}</span>}
                  </td>
                  <td className="p-3">
                    {ACTIONS[e.action] ?? e.action}
                    {e.room_title && <span className="block text-muted">Phòng: {e.room_title}</span>}
                  </td>
                  <td className="p-3 break-words">{summary(e)}</td>
                  <td className="p-3">{e.reason ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AuditLog() {
  return (
    <>
      <AdminHeader title="Nhật ký hệ thống" intro="Mọi thao tác với kho đề thi đấu và điều hành phòng thi: ai, lúc nào, làm gì, lý do. Nhật ký chỉ thêm, không sửa hay xoá được; giữ 365 ngày." />
      <ContestGate need="audit">
        <Log />
      </ContestGate>
    </>
  );
}
