import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ChartNoAxesColumnIncreasing, ClipboardList, GraduationCap, HeartHandshake, IdCard, Printer, Trophy, Users } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { getSchoolStats, isStaffRole, type ClassStat, type MistakeStat } from "@/lib/api";
import { MISTAKE_TITLES } from "@/game/levels";
import { MySchoolSection } from "./MySchool";
import { StudentAccounts } from "./StudentAccounts";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

export default function Teacher() {
  const tx = useTx("giaoVien");
  return (
    <>
      <PageHeader
        eyebrow={tx("Phần 4 · Hỗ trợ")}
        title={tx("Góc thầy cô & phụ huynh")}
        intro={tx("Thống kê theo lớp, gợi ý tiết sinh hoạt và lời khuyên cho phụ huynh khi trò chuyện với con về an toàn giao thông.")}
      />
      <Container className="grid gap-10 py-10">
        <StatsSection />
        <StudentAccountsSection />
        <ContestSection />
        <EvalSection />
        <MySchoolSection />
        <LessonPlans />
        <ParentTips />
      </Container>
    </>
  );
}

function StatsSection() {
  const tx = useTx("giaoVien");
  const { user, profile, loading } = useAuth();
  const [data, setData] = useState<{ classes: ClassStat[]; mistakes: MistakeStat[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isTeacher = isStaffRole(profile?.role);

  useEffect(() => {
    if (!isTeacher) return;
    getSchoolStats()
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [isTeacher]);

  let body;
  if (isDemoMode) body = <Notice tone="info">{tx("Chế độ demo: thống kê lớp sẽ hiện khi website kết nối máy chủ.")}</Notice>;
  else if (loading) body = <Spinner />;
  else if (!user)
    body = (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-muted">{tx("Thầy cô đăng nhập bằng email để xem thống kê lớp.")}</p>
        <LinkButton to="/dang-nhap?tab=teacher&from=/giao-vien" variant="secondary">
          <GraduationCap className="size-5" aria-hidden /> {tx("Đăng nhập giáo viên")}
        </LinkButton>
      </div>
    );
  else if (!profile)
    body = (
      <Notice tone="warn">
        <Rich
          text={tx("Thầy cô vui lòng <l>hoàn tất hồ sơ</l> trước.")}
          tags={{
            l: (c) => (
              <Link to="/ho-so" className="font-bold underline underline-offset-4">
                {c}
              </Link>
            ),
          }}
        />
      </Notice>
    );
  else if (!isTeacher) body = <Notice tone="info">{tx("Tài khoản chưa có quyền giáo viên. Quản trị viên của trường sẽ cấp quyền sau khi xác minh.")}</Notice>;
  else if (error) body = <Notice tone="warn">{tx(error)}</Notice>;
  else if (!data) body = <Spinner />;
  else
    body = (
      <div className="grid gap-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-y-2 text-left">
            <thead className="text-sm text-muted">
              <tr>
                <th className="px-3">{tx("Lớp")}</th>
                <th className="px-3">{tx("Học sinh")}</th>
                <th className="px-3">{tx("Đã chơi tuần này")}</th>
                <th className="px-3">{tx("Đủ điều kiện chứng nhận")}</th>
                <th className="px-3">{tx("Điểm TB")}</th>
              </tr>
            </thead>
            <tbody>
              {data.classes.length === 0 && (
                <tr>
                  <td colSpan={5} className="rounded-2xl bg-white px-3 py-4 text-muted">
                    {tx("Chưa có học sinh nào tham gia trường.")}
                  </td>
                </tr>
              )}
              {data.classes.map((c) => (
                <tr key={c.class_name ?? "-"} className="bg-white shadow-[var(--shadow-card)]">
                  <td className="rounded-l-2xl px-3 py-3 font-bold">{c.class_name ?? tx("(chưa ghi lớp)")}</td>
                  <td className="px-3">{c.students}</td>
                  <td className="px-3">{c.played}</td>
                  <td className="px-3">{c.certified_ready}</td>
                  <td className="rounded-r-2xl px-3">{Math.round(Number(c.avg_total))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h3 className="text-lg">{tx("Lỗi hay gặp 7 ngày qua")}</h3>
          {data.mistakes.length === 0 ? (
            <p className="text-muted">{tx("Chưa có dữ liệu.")}</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {data.mistakes.map((m) => (
                <li key={m.code} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-[var(--shadow-card)]">
                  <span>{MISTAKE_TITLES[m.code] ? tx(MISTAKE_TITLES[m.code]) : m.code}</span>
                  <strong>{tx("{n} lần", { n: m.times })}</strong>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-sm text-muted">{tx("Gợi ý: chọn lỗi phổ biến nhất làm chủ đề thảo luận trong tiết sinh hoạt.")}</p>
        </div>
      </div>
    );

  return (
    <section aria-labelledby="stats" className="card p-6">
      <h2 id="stats" className="mb-4 flex items-center gap-2 text-2xl">
        <Users className="size-7" aria-hidden /> {tx("Thống kê lớp")}
      </h2>
      {body}
    </section>
  );
}

// Cấp tài khoản học sinh – chỉ giáo viên của trường (admin cấp ở trang quản trị nếu được bật quyền)
function StudentAccountsSection() {
  const tx = useTx("giaoVien");
  const { profile } = useAuth();
  if (profile?.role !== "teacher" || !profile.school_id) return null;
  return (
    <section aria-labelledby="student-accounts" className="card p-6">
      <h2 id="student-accounts" className="mb-2 flex items-center gap-2 text-2xl">
        <IdCard className="size-7" aria-hidden /> {tx("Tài khoản học sinh")}
      </h2>
      <p className="mb-5 text-muted">
        {tx(
          "Cấp mã học sinh theo lớp, mỗi năm học một lần. Học sinh đăng nhập bằng mã + mật khẩu ban đầu, rồi tự đổi mật khẩu riêng. Website không cần họ tên thật – danh sách “số thứ tự = em nào” thầy cô tự giữ.",
        )}
      </p>
      <StudentAccounts schoolId={profile.school_id} />
    </section>
  );
}

/** Chế độ thi đấu: lối vào bộ đề (giáo viên / quản trị). */
function ContestSection() {
  const tx = useTx("giaoVien");
  const { profile } = useAuth();
  if (!isStaffRole(profile?.role)) return null;
  return (
    <section aria-labelledby="contest" className="card p-6">
      <h2 id="contest" className="mb-2 flex items-center gap-2 text-2xl">
        <Trophy className="size-7" aria-hidden /> {tx("Thi đấu 4 đội")}
      </h2>
      <p className="mb-5 text-muted">
        {tx(
          "Ghép bộ đề 4 phần (biển báo, tình huống, xe ưu tiên, quy tắc an toàn) từ kho câu hỏi đã duyệt, có gợi ý theo đặc điểm khu vực trường. Tạo phòng thi, phát mã chỗ ngồi (QR), duyệt học sinh vào phòng và mở màn hình máy chiếu.",
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <LinkButton to="/giao-vien/bo-de" variant="secondary">
          <Trophy className="size-5" aria-hidden /> {tx("Bộ đề thi đấu")}
        </LinkButton>
        <LinkButton to="/giao-vien/phong" variant="secondary">
          {tx("Phòng thi")}
        </LinkButton>
      </div>
    </section>
  );
}

function EvalSection() {
  const tx = useTx("giaoVien");
  const { profile } = useAuth();
  if (!isStaffRole(profile?.role)) return null;
  return (
    <section aria-labelledby="eval" className="card p-6">
      <h2 id="eval" className="mb-2 flex items-center gap-2 text-2xl">
        <ChartNoAxesColumnIncreasing className="size-7" aria-hidden /> {tx("Đo hiệu quả trước – sau")}
      </h2>
      <p className="mb-5 text-muted">
        {tx(
          "Lớp làm cùng 10 câu hai lần – trước và sau khi học trên website. Học sinh không cần tài khoản, chỉ nhập số thứ tự. Kết quả so sánh từng câu, từng em, xuất Excel.",
        )}
      </p>
      <LinkButton to="/giao-vien/khao-sat" variant="secondary">
        <ChartNoAxesColumnIncreasing className="size-5" aria-hidden /> {tx("Đợt khảo sát của tôi")}
      </LinkButton>
    </section>
  );
}

function LessonPlans() {
  const tx = useTx("giaoVien");
  return (
    <section aria-labelledby="plans">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="plans" className="flex items-center gap-2 text-2xl">
          <ClipboardList className="size-7" aria-hidden /> {tx("Gợi ý tiết sinh hoạt")}
        </h2>
        <Button variant="secondary" onClick={() => window.print()} className="no-print">
          <Printer className="size-5" aria-hidden /> {tx("In trang")}
        </Button>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <article className="card p-6">
          <h3 className="text-xl">{tx("Tiết ngắn – 15 phút")}</h3>
          <ol className="mt-3 grid list-decimal gap-2 pl-5">
            <li>
              <strong>{tx("Khởi động (3 phút):")}</strong> {tx("“Em đã bao giờ dừng đèn đỏ ngay cạnh một xe container chưa?”")}
            </li>
            <li>
              <strong>{tx("Xem (5 phút):")}</strong> {tx("chiếu trang")}{" "}
              <Link to="/chuyen-de/diem-mu" className="underline underline-offset-4">
                {tx("Điểm mù là gì?")}
              </Link>
              {tx(", cuộn từng vùng mù.")}
            </li>
            <li>
              <strong>{tx("Chơi cùng lớp (5 phút):")}</strong> {tx("mở màn “Đặt đúng vị trí” ở chế độ 2D, cả lớp giơ tay chọn vị trí rồi bấm xem kết quả.")}
            </li>
            <li>
              <strong>{tx("Tổng kết (2 phút):")}</strong> {tx("đọc to câu “Nếu không thấy tài xế qua gương, tài xế cũng không thấy mình”.")}
            </li>
          </ol>
        </article>
        <article className="card p-6">
          <h3 className="text-xl">{tx("Tiết đầy đủ – 45 phút")}</h3>
          <ol className="mt-3 grid list-decimal gap-2 pl-5">
            <li>
              <strong>{tx("10 phút:")}</strong> {tx("chia nhóm, mỗi nhóm học 1 bài trong")}{" "}
              <Link to="/kien-thuc" className="underline underline-offset-4">
                {tx("Khám phá kiến thức")}
              </Link>{" "}
              {tx("và trình bày lại.")}
            </li>
            <li>
              <strong>{tx("10 phút:")}</strong>{" "}
              {tx(
                "xem chuyên đề điểm mù 3D – mỗi nhóm một loại xe (container, xe tải, xe trộn bê tông, xe bồn, xe buýt, xe giường nằm), so sánh vùng mù bên phải.",
              )}
            </li>
            <li>
              <strong>{tx("15 phút:")}</strong> {tx("các nhóm thi màn “Đặt đúng vị trí”, giải thích vì sao chọn vị trí đó.")}
            </li>
            <li>
              <strong>{tx("10 phút:")}</strong> {tx("lật thẻ “12 nguyên tắc vàng”, mỗi em chọn 1 nguyên tắc cam kết thực hiện trên đường về nhà.")}
            </li>
          </ol>
        </article>
      </div>
    </section>
  );
}

function ParentTips() {
  const tx = useTx("giaoVien");
  const tips = [
    tx("Cùng con đi thử con đường đến trường, chỉ ra những đoạn hay có xe tải, xe container."),
    tx("Hỏi con: “Nếu dừng đèn đỏ cạnh xe container, con đứng ở đâu?” – để con tự giải thích."),
    tx("Kiểm tra mũ bảo hiểm của con: có dấu hợp quy CR, vừa đầu, cài quai đúng."),
    tx("Làm gương: bố mẹ đội mũ, không dùng điện thoại khi lái, không vượt đèn đỏ."),
    tx("Khen khi con làm đúng – khen hành vi tốt hiệu quả hơn nhắc lỗi."),
  ];
  return (
    <section aria-labelledby="parents" className="card-soft p-6">
      <h2 id="parents" className="flex items-center gap-2 text-2xl">
        <HeartHandshake className="size-7" aria-hidden /> {tx("Dành cho phụ huynh")}
      </h2>
      <ul className="mt-4 grid gap-3">
        {tips.map((t) => (
          <li key={t} className="flex gap-3">
            <span className="mt-2 size-2 shrink-0 rounded-full bg-primary-dark" aria-hidden />
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        <Rich
          text={tx("Website chỉ thu biệt danh, lớp và trường của học sinh. Xem chi tiết tại <l>Quyền riêng tư</l>.")}
          tags={{
            l: (c) => (
              <Link to="/quyen-rieng-tu" className="underline underline-offset-4">
                {c}
              </Link>
            ),
          }}
        />
      </p>
    </section>
  );
}
