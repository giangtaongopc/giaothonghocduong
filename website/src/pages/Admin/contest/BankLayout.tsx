// /admin/kho-de – kho nội dung chế độ thi đấu: câu hỏi, biển báo, media, nhãn, nhập file, kiểm tra căn cứ.
import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router";
import { AdminHeader } from "../AdminLayout";
import { BANK_CHANGED, bankCounts, type CountRow } from "@/lib/contestApi";
import { ContestGate } from "./ContestGate";

const TABS = [
  { to: "cau-hoi", label: "Câu hỏi" },
  { to: "bien-bao", label: "Biển báo" },
  { to: "media", label: "Hình & video" },
  { to: "bien-4-manh", label: "Biển 4 mảnh" },
  { to: "quay-clip", label: "Quay clip 3D" },
  { to: "nhan", label: "Nhãn" },
  { to: "nhap-file", label: "Nhập file" },
  { to: "kiem-tra", label: "Kiểm tra căn cứ" },
];

function Counts() {
  const [rows, setRows] = useState<CountRow[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      bankCounts()
        .then((r) => alive && setRows(r))
        .catch(() => alive && setRows(null));
    load();
    // Tải hình, lưu, duyệt, nhập file… ở các tab con → đếm lại
    window.addEventListener(BANK_CHANGED, load);
    return () => {
      alive = false;
      window.removeEventListener(BANK_CHANGED, load);
    };
  }, []);
  if (!rows) return null;
  const sum = (entity: string, status?: string) => rows.filter((r) => r.entity === entity && (!status || r.status === status)).reduce((n, r) => n + Number(r.n), 0);
  const cell = (label: string, entity: string) => (
    <div className="rounded-2xl bg-white px-4 py-3">
      <p className="text-sm font-bold text-muted">{label}</p>
      <p className="text-2xl font-extrabold tabular-nums">
        {sum(entity, "approved")} <span className="text-base font-bold text-muted">/ {sum(entity)} đã duyệt</span>
      </p>
      <p className="text-sm text-muted">{sum(entity, "pending")} chờ duyệt · {sum(entity, "draft")} nháp</p>
    </div>
  );
  return (
    <div className="mb-5 grid gap-3 sm:grid-cols-3">
      {cell("Câu hỏi", "question")}
      {cell("Biển báo", "sign")}
      {cell("Hình & video", "media")}
    </div>
  );
}

export default function BankLayout() {
  return (
    <>
      <AdminHeader
        title="Kho đề thi đấu"
        intro="Nội dung cho 4 phần thi. Mỗi mục đi qua: nháp → chờ duyệt → đã duyệt → ngừng dùng. Chỉ mục ĐÃ DUYỆT mới vào được bộ đề, và chỉ duyệt được khi đủ căn cứ."
      />
      <ContestGate need="bank">
        <Counts />
        <nav aria-label="Mục của kho đề" className="mb-5 overflow-x-auto">
          <ul className="flex gap-2">
            {TABS.map((t) => (
              <li key={t.to} className="shrink-0">
                <NavLink
                  to={t.to}
                  className={({ isActive }) => `inline-flex min-h-11 items-center rounded-full px-4 font-bold ${isActive ? "bg-ink text-white" : "bg-white text-ink hover:bg-cream"}`}
                >
                  {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Outlet />
      </ContestGate>
    </>
  );
}
