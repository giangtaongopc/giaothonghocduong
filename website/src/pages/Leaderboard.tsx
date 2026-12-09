import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Award, Search, TrendingUp, Trophy } from "lucide-react";
import { Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { getLeaderboard, getMostImproved, listSchools, type ImprovedRow, type LeaderboardRow, type School } from "@/lib/api";
import { groupSchoolsByProvince } from "@/lib/adminUnits";
import { isDemoMode } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { RankBoard } from "@/quick/RankBoard";
import { useTx } from "@/i18n/tx";

// Dữ liệu MINH HOẠ chỉ dùng ở chế độ demo (chưa kết nối máy chủ) – luôn hiện nhãn rõ ràng.
const DEMO_ROWS: LeaderboardRow[] = [
  { rank: 1, display_name: "Mèo Vàng", class_name: "7A2", school_name: "Trường mẫu", total_score: 100 },
  { rank: 2, display_name: "Bánh Bao", class_name: "8A1", school_name: "Trường mẫu", total_score: 75 },
  { rank: 2, display_name: "Gấu Trúc", class_name: "7A2", school_name: "Trường mẫu", total_score: 75 },
  { rank: 4, display_name: "Sao Băng", class_name: "6A3", school_name: "Trường mẫu", total_score: 50 },
  { rank: 5, display_name: "Xe Đạp Xanh", class_name: "9A1", school_name: "Trường mẫu", total_score: 25 },
];
const DEMO_IMPROVED: ImprovedRow[] = [{ display_name: "Sao Băng", class_name: "6A3", school_name: "Trường mẫu", gain: 50 }];

const MEDAL = ["bg-primary", "bg-[#D9DEE7]", "bg-[#F1C9A5]"];

export default function Leaderboard() {
  const { profile } = useAuth();
  const tx = useTx("xepHang");
  const [schools, setSchools] = useState<School[]>([]);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState("");
  const [rows, setRows] = useState<LeaderboardRow[] | null>(isDemoMode ? DEMO_ROWS : null);
  const [improved, setImproved] = useState<ImprovedRow[]>(isDemoMode ? DEMO_IMPROVED : []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) return;
    listSchools()
      .then(setSchools)
      .catch(() => setSchools([]));
  }, []);

  useEffect(() => {
    if (profile?.school_id) setSchoolId(profile.school_id);
  }, [profile?.school_id]);

  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    setRows(null);
    setError(null);
    Promise.all([getLeaderboard(schoolId), getMostImproved(schoolId).catch(() => [])])
      .then(([r, imp]) => {
        if (!active) return;
        setRows(r);
        setImproved(imp);
      })
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [schoolId]);

  const shown = useMemo(() => {
    const f = classFilter.trim().toLowerCase();
    return (rows ?? []).filter((r) => !f || (r.class_name ?? "").toLowerCase().includes(f));
  }, [rows, classFilter]);

  return (
    <>
      <PageHeader
        eyebrow={tx("Phần 4 · Thành tích")}
        title={tx("Thành tích")}
        intro={tx(
          "Bảng xếp hạng hôm nay, tuần này, tháng này – toàn quốc và theo tỉnh. Mỗi câu đúng đều được cộng điểm – chơi càng nhiều, càng giỏi, điểm càng cao (tối đa 3.000 điểm mỗi ngày).",
        )}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton to="/chung-nhan" variant="secondary">
            <Award className="size-5" aria-hidden /> {tx("Chứng nhận của tôi")}
          </LinkButton>
        </div>
      </PageHeader>

      <Container className="max-w-3xl pt-10">
        <RankBoard />
      </Container>

      <Container className="grid grid-cols-1 gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label={tx("Bảng theo trường – màn chơi 3D tuần này")} className="min-w-0">
          <h2 className="mb-4 text-xl">{tx("Theo trường – màn chơi 3D tuần này")}</h2>
          {isDemoMode && (
            <Notice tone="info" className="mb-4" title={tx("Dữ liệu minh hoạ")}>
              {tx("Website đang ở chế độ demo (chưa kết nối máy chủ). Các tên dưới đây chỉ là ví dụ để xem giao diện.")}
            </Notice>
          )}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <label className="flex-1">
              <span className="mb-1 block text-sm font-bold">{tx("Trường")}</span>
              <select
                value={schoolId ?? ""}
                onChange={(e) => setSchoolId(e.target.value || null)}
                className="min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3"
                disabled={isDemoMode}
              >
                <option value="">{tx("Tất cả các trường")}</option>
                {groupSchoolsByProvince(schools).map((g) => (
                  <optgroup key={g.title} label={g.title}>
                    {g.options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="sm:w-48">
              <span className="mb-1 block text-sm font-bold">{tx("Lọc theo lớp")}</span>
              <span className="relative block">
                <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  placeholder={tx("VD: 7A2")}
                  maxLength={10}
                  className="min-h-12 w-full rounded-2xl border-2 border-line bg-white pl-10 pr-3"
                />
              </span>
            </label>
          </div>

          {error && <Notice tone="warn">{tx(error)}</Notice>}
          {!rows && !error && <Spinner />}
          {rows && shown.length === 0 && (
            <div className="card p-8 text-center">
              <Trophy className="mx-auto size-10 text-muted" aria-hidden />
              <p className="mt-3 font-bold">{tx("Tuần này chưa có ai trên bảng.")}</p>
              <p className="text-muted">{tx("Hãy là người đầu tiên!")}</p>
              <LinkButton to="/choi" className="mt-4">
                {tx("Chơi ngay")}
              </LinkButton>
            </div>
          )}
          {shown.length > 0 && (
            <ol className="grid grid-cols-1 gap-2">
              {shown.map((r, i) => (
                <li
                  key={`${r.rank}-${r.display_name}-${i}`}
                  className={`flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[var(--shadow-card)] ${
                    profile && r.display_name === profile.display_name && r.class_name === profile.class_name ? "ring-3 ring-primary" : ""
                  }`}
                >
                  <span
                    className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${MEDAL[r.rank - 1] ?? "bg-cream"}`}
                  >
                    {r.rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{r.display_name}</p>
                    <p className="truncate text-sm text-muted">
                      {[r.class_name && tx("Lớp {lop}", { lop: r.class_name }), r.school_name].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="shrink-0 text-xl font-extrabold tabular-nums">{r.total_score}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="grid content-start gap-4">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <TrendingUp className="size-5 text-safe-ink" aria-hidden /> {tx("Tiến bộ nhiều nhất tuần")}
            </h2>
            {improved.length === 0 ? (
              <p className="mt-2 text-muted">{tx("Sẽ có khi đủ dữ liệu 2 tuần liên tiếp.")}</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {improved.map((r) => (
                  <li key={`${r.display_name}-${r.class_name}`} className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-bold">
                      {r.display_name} <span className="font-normal text-muted">{r.class_name}</span>
                    </span>
                    <span className="font-extrabold text-safe-ink">+{r.gain}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card-soft p-5">
            <h2 className="text-lg">{tx("Chứng nhận hàng tuần")}</h2>
            <p className="mt-2 text-muted">{tx("Ai đạt từ 80% điểm ở mọi màn đang mở trong tuần đều nhận chứng nhận – không chỉ người đứng đầu.")}</p>
            <Link to="/chung-nhan" className="mt-3 inline-block font-bold underline underline-offset-4">
              {tx("Xem tiến độ của bạn")}
            </Link>
          </section>
        </aside>
      </Container>
    </>
  );
}
