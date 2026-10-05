// Tài khoản học sinh (admin có quyền "students"): chọn trường rồi cấp / quản lý như giáo viên.
import { useEffect, useMemo, useState } from "react";
import { Notice, Spinner } from "@/components/ui";
import { Combobox } from "@/components/Combobox";
import { ApiError, adminListSchools, type AdminSchool } from "@/lib/api";
import { groupSchoolsByProvince } from "@/lib/adminUnits";
import { StudentAccounts } from "@/pages/Teacher/StudentAccounts";
import { AdminHeader } from "./AdminLayout";

export default function Students() {
  const [schools, setSchools] = useState<AdminSchool[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);

  useEffect(() => {
    adminListSchools()
      .then(setSchools)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Không tải được danh sách trường."));
  }, []);

  const groups = useMemo(() => groupSchoolsByProvince(schools ?? []), [schools]);
  const school = schools?.find((s) => s.id === schoolId) ?? null;

  return (
    <>
      <AdminHeader
        title="Tài khoản học sinh"
        intro="Cấp mã học sinh theo lớp cho một trường. Giáo viên của trường cũng tự cấp được ở Góc thầy cô."
      />
      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !schools ? (
        <Spinner />
      ) : (
        <div className="grid gap-6">
          <div className="card p-4 md:p-5">
            <div className="max-w-xl">
              <Combobox label="Trường" groups={groups} value={schoolId} onChange={setSchoolId} placeholder="Gõ tên trường…" matchGroupTitle emptyText="Không có trường nào khớp." />
            </div>
          </div>
          {school && (
            <section className="card p-4 md:p-5" aria-label={`Tài khoản học sinh – ${school.name}`}>
              <h2 className="mb-4 text-xl">
                {school.name}
                {school.province && <span className="text-muted"> · {school.province}</span>}
              </h2>
              <StudentAccounts key={school.id} schoolId={school.id} />
            </section>
          )}
        </div>
      )}
    </>
  );
}
