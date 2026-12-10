// /giao-vien/bo-de – danh sách bộ đề thi đấu của giáo viên + số câu kho ĐÃ DUYỆT còn dùng được.

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { CircleCheck, Copy, DoorOpen, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import { Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { copySet, deleteSet, listSets, listTeacherTags, teacherCounts, type BankCount, type SetListRow, type TeacherTag } from "@/lib/contestSetsApi";
import { PART_LABELS } from "@/contest/types";
import { errText, smallBtn } from "@/pages/Admin/contest/shared";
import { StaffGate, TagChips } from "./setParts";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, currentLang } from "@/i18n";

export default function SetList() {
  const tx = useTx("thiDauGv");
  return (
    <>
      <PageHeader
        eyebrow={tx("Chế độ thi đấu · Giáo viên")}
        title={tx("Bộ đề thi đấu")}
        intro={tx(
          "Ghép bộ đề 4 phần từ kho câu hỏi đã được duyệt (đủ căn cứ pháp lý). Thầy cô chọn tay, bốc ngẫu nhiên theo nhãn, hoặc nhờ gợi ý theo đặc điểm khu vực trường.",
        )}
      />
      <Container className="py-8">
        <StaffGate from="/giao-vien/bo-de">
          <Sets />
        </StaffGate>
      </Container>
    </>
  );
}

function Sets() {
  const tx = useTx("thiDauGv");
  const navigate = useNavigate();
  const [sets, setSets] = useState<SetListRow[] | null>(null);
  const [counts, setCounts] = useState<BankCount[]>([]);
  const [tags, setTags] = useState<TeacherTag[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const labels = useMemo(() => new Map(tags.map((t) => [t.slug, t.label])), [tags]);

  const load = useCallback(async () => {
    try {
      const [s, c, t] = await Promise.all([listSets(), teacherCounts(), listTeacherTags()]);
      setSets(s);
      setCounts(c);
      setTags(t);
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(id: string, fn: () => Promise<unknown>) {
    setBusy(id);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(null);
    }
  }

  if (error && !sets) return <Notice tone="warn">{tx(error)}</Notice>;
  if (!sets) return <Spinner />;

  const perPart = (p: number) => counts.filter((c) => c.part === p).reduce((n, c) => n + Number(c.n), 0);

  return (
    <div className="grid gap-6">
      <section className="grid gap-2" aria-label={tx("Kho câu hỏi đã duyệt")}>
        <p className="font-bold">{tx("Kho câu hỏi đã duyệt")}</p>
        <ul className="grid gap-2 sm:grid-cols-4">
          {([1, 2, 3, 4] as const).map((p) => (
            <li key={p} className="rounded-2xl bg-white px-4 py-3">
              <p className="text-sm font-bold text-muted">{tx(PART_LABELS[p])}</p>
              <p className="text-2xl font-extrabold tabular-nums">
                {perPart(p)} <span className="text-base font-bold text-muted">{tx("câu")}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">{tx("Câu mới do quản trị viên soạn ở kho đề; chỉ câu đã duyệt (đủ căn cứ) mới hiện ở đây.")}</p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">{tx("Bộ đề của tôi")}</h2>
        <LinkButton to="/giao-vien/bo-de/moi">
          <Plus className="size-5" aria-hidden /> {tx("Tạo bộ đề mới")}
        </LinkButton>
      </div>
      {error && <Notice tone="warn">{tx(error)}</Notice>}

      {sets.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-muted">{tx("Chưa có bộ đề nào. Bấm “Tạo bộ đề mới” để bắt đầu.")}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {sets.map((s) => (
            <li key={s.id} className="card grid gap-2 p-4">
              <Link to={`/giao-vien/bo-de/${s.id}`} className="text-lg font-extrabold underline-offset-4 hover:underline">
                {s.title}
              </Link>
              <p className="text-sm tabular-nums text-muted">
                P1 {s.parts["1"]} · P2 {s.parts["2"]} · P3 {s.parts["3"]} · P4 {s.parts["4"]}
                {s.parts["0"] > 0 ? tx(" · câu phụ {n}", { n: s.parts["0"] }) : ""}
                {tx(" · sửa {at}", { at: new Date(s.updated_at).toLocaleString(DATE_LOCALE[currentLang()]) })}
              </p>
              <TagChips tags={s.area_tags} labels={labels} />
              {s.problems.length === 0 && s.status === "ready" ? (
                <p className="flex items-center gap-1 text-sm font-bold text-safe-ink">
                  <CircleCheck className="size-4" aria-hidden /> {tx("Sẵn sàng – dùng tạo phòng thi được")}
                </p>
              ) : s.problems.length === 0 ? (
                <p className="text-sm font-bold text-muted">{tx("Nháp – đủ 4 phần, mở ra đánh dấu “Sẵn sàng” để dùng tạo phòng")}</p>
              ) : (
                <p className="flex items-center gap-1 text-sm font-bold text-danger-ink">
                  <TriangleAlert className="size-4" aria-hidden />
                  {s.problems.some((p) => p.startsWith("not_approved")) ? tx("Có câu đã ngừng dùng") : tx("Chưa đủ 4 phần")}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={smallBtn} onClick={() => navigate(`/giao-vien/bo-de/${s.id}`)}>
                  <Pencil className="size-4" aria-hidden /> {tx("Sửa")}
                </button>
                {s.status === "ready" && s.problems.length === 0 && (
                  <button type="button" className={smallBtn} onClick={() => navigate(`/giao-vien/phong/moi?bo-de=${s.id}`)}>
                    <DoorOpen className="size-4" aria-hidden /> {tx("Tạo phòng thi")}
                  </button>
                )}
                <button type="button" className={smallBtn} disabled={busy === s.id} onClick={() => void act(s.id, () => copySet(s.id))}>
                  <Copy className="size-4" aria-hidden /> {tx("Nhân bản")}
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  disabled={busy === s.id}
                  onClick={() => {
                    if (window.confirm(tx("Xoá bộ đề “{title}”? Phòng thi đã tạo từ bộ đề này vẫn giữ nguyên câu hỏi.", { title: s.title })))
                      void act(s.id, () => deleteSet(s.id));
                  }}
                >
                  <Trash2 className="size-4" aria-hidden /> {tx("Xoá")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
