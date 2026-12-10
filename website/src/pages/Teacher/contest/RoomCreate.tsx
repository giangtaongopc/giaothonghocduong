// /giao-vien/phong/moi?bo-de=<id> – tạo phòng thi từ bộ đề "Sẵn sàng": loại phòng, tên đội, (ít thiết bị) thành viên đội.
// Câu hỏi được CHÉP CỐ ĐỊNH vào phòng lúc tạo; mã chỗ ngồi chỉ hiện ngay sau khi tạo (mất thì cấp lại).

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, Plus, Search, Trash2 } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { adminListSchools, isAdminRole, listSchoolStudents, type AdminSchool, type StudentAccount } from "@/lib/api";
import { listSets, type SetListRow } from "@/lib/contestSetsApi";
import { createRoom, type RoomMode, type TeamColor } from "@/lib/contestRoomsApi";
import { DEFAULT_COLORS, TEAM_STYLES } from "@/contest/teamStyles";
import { errText, field, fieldBase, smallBtn } from "@/pages/Admin/contest/shared";
import { StaffGate } from "./setParts";
import { useTx } from "@/i18n/tx";

interface TeamDraft {
  name: string;
  color: TeamColor;
  members: string[];
}

const DEFAULT_NAMES = ["Đội Đỏ", "Đội Xanh", "Đội Vàng", "Đội Lục"];

export default function RoomCreate() {
  const tx = useTx("thiDauGv");
  return (
    <>
      <PageHeader eyebrow={tx("Chế độ thi đấu · Giáo viên")} title={tx("Tạo phòng thi")} />
      <Container className="py-8">
        <StaffGate from="/giao-vien/phong/moi">
          <CreateForm />
        </StaffGate>
      </Container>
    </>
  );
}

function CreateForm() {
  const tx = useTx("thiDauGv");
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { profile } = useAuth();
  const [sets, setSets] = useState<SetListRow[] | null>(null);
  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [setId, setSetId] = useState(params.get("bo-de") ?? "");
  // Quản trị (không gắn trường): chọn trường của phòng – máy chủ kiểm tra quyền quản lý học sinh trường đó
  const isAdmin = isAdminRole(profile?.role);
  const [schools, setSchools] = useState<AdminSchool[]>([]);
  const [schoolId, setSchoolId] = useState("");
  const roomSchool = isAdmin ? schoolId || profile?.school_id || "" : (profile?.school_id ?? "");
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<RoomMode>("per_student");
  const [autoApprove, setAutoApprove] = useState(false);
  const [rejoinTeacher, setRejoinTeacher] = useState(true);
  const [teams, setTeams] = useState<TeamDraft[]>(() => DEFAULT_NAMES.map((name, i) => ({ name: tx(name), color: DEFAULT_COLORS[i], members: [] })));
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSets()
      .then((s) => setSets(s.filter((x) => x.status === "ready" && x.problems.length === 0)))
      .catch((e) => setError(errText(e)));
  }, []);
  useEffect(() => {
    if (!isAdmin) return;
    adminListSchools()
      .then(setSchools)
      .catch((e) => setError(errText(e)));
  }, [isAdmin]);
  useEffect(() => {
    setStudents([]);
    if (mode !== "per_team" || !roomSchool) return;
    listSchoolStudents(roomSchool)
      .then(setStudents)
      .catch((e) => setError(errText(e)));
  }, [mode, roomSchool]);

  const chosen = sets?.find((s) => s.id === setId);
  useEffect(() => {
    if (chosen && !title) setTitle(chosen.title.slice(0, 120));
  }, [chosen, title]);

  const taken = useMemo(() => new Set(teams.flatMap((t) => t.members)), [teams]);
  const byId = useMemo(() => new Map(students.map((s) => [s.user_id, s])), [students]);
  const q = search.trim().toLowerCase();
  const pool = students.filter(
    (s) => !taken.has(s.user_id) && (!q || [s.login_code, s.class_name, s.full_name, s.display_name].some((x) => x?.toLowerCase().includes(q))),
  );

  if (!sets) return error ? <Notice tone="warn">{tx(error)}</Notice> : <Spinner />;
  if (sets.length === 0)
    return (
      <Notice tone="info" title={tx("Chưa có bộ đề sẵn sàng")}>
        {tx("Mở một bộ đề đủ 4 phần, đánh dấu “Sẵn sàng tạo phòng thi” rồi lưu.")}{" "}
        <Link to="/giao-vien/bo-de" className="font-bold underline">
          {tx("Bộ đề của tôi")}
        </Link>
      </Notice>
    );

  const updateTeam = (i: number, patch: Partial<TeamDraft>) => setTeams(teams.map((t, k) => (k === i ? { ...t, ...patch } : t)));
  const membersOk = mode === "per_student" || teams.every((t) => t.members.length >= 1 && t.members.length <= 4);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await createRoom({
        set_id: setId,
        title: title.trim(),
        mode,
        ...(isAdmin && roomSchool ? { school_id: roomSchool } : {}),
        auto_approve: autoApprove,
        rejoin_needs_teacher: rejoinTeacher,
        teams: teams.map((t) => ({ name: t.name.trim(), color: t.color, ...(mode === "per_team" ? { members: t.members } : {}) })),
      });
      // Mã chỗ chỉ có lúc này → chuyển sang trang điều hành kèm mã để in ngay
      navigate(`/giao-vien/phong/${r.room_id}`, { state: { codes: r.seat_codes } });
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="grid gap-6">
      <Link to="/giao-vien/phong" className="inline-flex w-fit items-center gap-1 font-bold underline underline-offset-4">
        <ArrowLeft className="size-4" aria-hidden /> {tx("Phòng thi của tôi")}
      </Link>
      <section className="card grid gap-4 p-5">
        <label className="grid gap-1 font-bold">
          {tx("Bộ đề (đã “Sẵn sàng”)")}
          <select className={field} value={setId} onChange={(e) => setSetId(e.target.value)} required>
            <option value="">{tx("– Chọn bộ đề –")}</option>
            {sets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} (P1 {s.parts["1"]} · P2 {s.parts["2"]} · P3 {s.parts["3"]} · P4 {s.parts["4"]})
              </option>
            ))}
          </select>
        </label>
        {isAdmin && (
          <label className="grid gap-1 font-bold">
            {tx("Trường của phòng (chỉ học sinh trường này vào được)")}
            <select
              className={field}
              value={roomSchool}
              onChange={(e) => {
                setSchoolId(e.target.value);
                setTeams(teams.map((t) => ({ ...t, members: [] })));
              }}
              required
            >
              <option value="">{tx("– Chọn trường –")}</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.province ? ` – ${s.province}` : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="grid gap-1 font-bold">
          {tx("Tên phòng (hiện trên máy chiếu)")}
          <input className={field} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} required minLength={2} />
        </label>
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">{tx("Loại phòng")}</legend>
          {(
            [
              ["per_student", tx("Đủ thiết bị – mỗi học sinh 1 máy (4 chỗ / đội, 4 phần chạy song song)")],
              ["per_team", tx("Ít thiết bị – mỗi đội 1 máy (cả đội đi cùng lúc P1 → P4, đổi người mỗi phần)")],
            ] as const
          ).map(([v, label]) => (
            <label
              key={v}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 ${mode === v ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
            >
              <input type="radio" name="mode" className="size-5" checked={mode === v} onChange={() => setMode(v)} />
              {label}
            </label>
          ))}
        </fieldset>
        <label className="flex items-center gap-3">
          <input type="checkbox" className="size-5" checked={autoApprove} onChange={(e) => setAutoApprove(e.target.checked)} />
          {tx("Tự cho vào khi mã chỗ hợp lệ (lớp đông – thầy cô vẫn mời ra được)")}
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" className="size-5" checked={rejoinTeacher} onChange={(e) => setRejoinTeacher(e.target.checked)} />
          {tx("Đổi máy cần thầy cô xác nhận (ngoài mã vào lại)")}
        </label>
      </section>

      <section className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl">{tx("Đội ({n})", { n: teams.length })}</h2>
          <div className="flex gap-2">
            {teams.length < 4 && (
              <button
                type="button"
                className={smallBtn}
                onClick={() => setTeams([...teams, { name: tx(DEFAULT_NAMES[teams.length]), color: DEFAULT_COLORS[teams.length], members: [] }])}
              >
                <Plus className="size-4" aria-hidden /> {tx("Thêm đội")}
              </button>
            )}
            {teams.length > 2 && (
              <button type="button" className={smallBtn} onClick={() => setTeams(teams.slice(0, -1))}>
                <Trash2 className="size-4" aria-hidden /> {tx("Bớt đội")}
              </button>
            )}
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {teams.map((t, i) => (
            <div key={i} className="card grid gap-3 p-4">
              <div className="flex gap-2">
                <input
                  className={`${fieldBase} min-w-0 flex-1`}
                  value={t.name}
                  maxLength={40}
                  aria-label={tx("Tên đội {n}", { n: i + 1 })}
                  onChange={(e) => updateTeam(i, { name: e.target.value })}
                  required
                  minLength={2}
                />
                <select
                  className={`${fieldBase} w-auto`}
                  value={t.color}
                  aria-label={tx("Màu đội")}
                  onChange={(e) => updateTeam(i, { color: e.target.value as TeamColor })}
                >
                  {(Object.keys(TEAM_STYLES) as TeamColor[]).map((c) => (
                    <option key={c} value={c} disabled={teams.some((x, k) => k !== i && x.color === c)}>
                      {TEAM_STYLES[c].shape} {tx(TEAM_STYLES[c].label)}
                    </option>
                  ))}
                </select>
              </div>
              {mode === "per_team" && (
                <div className="grid gap-1">
                  <p className="text-sm font-bold">{tx("Thành viên ({n}/4)", { n: t.members.length })}</p>
                  {t.members.map((m) => {
                    const s = byId.get(m);
                    return (
                      <p key={m} className="flex items-center justify-between gap-2 rounded-xl bg-cream/60 px-3 py-1.5 text-sm">
                        <span>
                          <b>{s?.full_name ?? s?.display_name}</b> · {s?.login_code} · {s?.class_name}
                        </span>
                        <button type="button" className="font-bold underline" onClick={() => updateTeam(i, { members: t.members.filter((x) => x !== m) })}>
                          {tx("Bỏ")}
                        </button>
                      </p>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {mode === "per_team" && (
        <section className="card grid gap-3 p-4">
          <h2 className="text-lg">{tx("Chọn thành viên cho các đội (học sinh của trường)")}</h2>
          <label className="relative">
            <span className="sr-only">{tx("Tìm học sinh")}</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              className={`${field} pl-10`}
              placeholder={tx("Tìm theo mã HS, lớp, họ tên, biệt danh…")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <ul className="grid max-h-80 gap-1 overflow-y-auto">
            {pool.slice(0, 200).map((s) => (
              <li key={s.user_id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                <span>
                  <b>{s.full_name ?? s.display_name}</b> · {s.login_code} · {s.class_name}
                </span>
                <span className="flex flex-wrap gap-1">
                  {teams.map((t, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={t.members.length >= 4}
                      className={smallBtn}
                      onClick={() => updateTeam(i, { members: [...t.members, s.user_id] })}
                    >
                      {TEAM_STYLES[t.color].shape} {t.name}
                    </button>
                  ))}
                </span>
              </li>
            ))}
            {pool.length === 0 && <li className="text-muted">{tx("Không còn học sinh phù hợp.")}</li>}
          </ul>
        </section>
      )}

      {error && <Notice tone="warn">{tx(error)}</Notice>}
      <div>
        <Button type="submit" size="lg" loading={busy} disabled={!setId || !membersOk || !roomSchool}>
          {tx("Tạo phòng và lấy mã chỗ ngồi")}
        </Button>
        {!membersOk && <p className="mt-2 text-sm font-bold">{tx("Phòng ít thiết bị: mỗi đội cần 1–4 thành viên.")}</p>}
        {!roomSchool && (
          <p className="mt-2 text-sm font-bold">{isAdmin ? tx("Chọn trường của phòng.") : tx("Tài khoản chưa gắn trường – nhờ quản trị gắn trường trước.")}</p>
        )}
      </div>
    </form>
  );
}
