import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, useParams } from "react-router";
import { routerBase } from "@/i18n";
import RouteError from "./RouteError";
import { Layout } from "./Layout";
import Home from "@/pages/Home";
import { Spinner } from "@/components/ui";

// Trang chủ tải ngay; các trang khác (đặc biệt trang có 3D) tải khi cần.
const KnowledgeList = lazy(() => import("@/pages/Knowledge/KnowledgeList"));
const Lesson = lazy(() => import("@/pages/Knowledge/Lesson"));
const BlindSpot = lazy(() => import("@/pages/Topic/BlindSpot"));
const DiemMuIndex = lazy(() => import("@/pages/DiemMu/DiemMuIndex"));
const DiemMuGroup = lazy(() => import("@/pages/DiemMu/DiemMuGroup"));
const DiemMuSituation = lazy(() => import("@/pages/DiemMu/DiemMuSituation"));
const PlayMap = lazy(() => import("@/pages/Play/PlayMap"));
const PlayLevel = lazy(() => import("@/pages/Play/PlayLevel"));
const GocNhinDaTinhHuong = lazy(() => import("@/pages/Play/GocNhinDaTinhHuong"));
const TrafficDemo = lazy(() => import("@/pages/Drive/TrafficDemo"));
const DriveRoles = lazy(() => import("@/pages/Drive/DriveRoles"));
const SaHinhHome = lazy(() => import("@/pages/SaHinh/SaHinhHome"));
const SaHinhLab = lazy(() => import("@/pages/SaHinh/SaHinhLab"));
const SaHinhKeyboard = lazy(() => import("@/pages/SaHinh/KeyboardCheck"));
const SaHinhExaminer = lazy(() => import("@/pages/SaHinh/SaHinhExaminer"));
const SaRoomHome = lazy(() => import("@/pages/SaHinh/SaRoomHome"));
const SaRoomHost = lazy(() => import("@/pages/SaHinh/SaRoomHost"));
const SaRoomPlayer = lazy(() => import("@/pages/SaHinh/SaRoomPlayer"));
const DriveMotorbike = lazy(() => import("@/pages/Drive/DriveMotorbike"));
const DriveContainer = lazy(() => import("@/pages/Drive/DriveContainer"));
const Leaderboard = lazy(() => import("@/pages/Leaderboard"));
const Badges = lazy(() => import("@/pages/Badges"));
// Hoạt động công khai (migration 057): lưới, album, bài viết / video, yêu cầu gỡ ảnh
const ActivityHome = lazy(() => import("@/pages/Activity/ActivityHome"));
const ActivityAlbum = lazy(() => import("@/pages/Activity/AlbumPage"));
const ActivityPost = lazy(() => import("@/pages/Activity/PostPage"));
const ActivityTakedown = lazy(() => import("@/pages/Activity/Takedown"));
// GĐ5 (062): bài học sinh gửi "Điểm nguy hiểm quanh trường"
const DangerSpots = lazy(() => import("@/pages/Activity/DangerSpots"));
const SubmitSpot = lazy(() => import("@/pages/Activity/SubmitSpot"));
const Certificates = lazy(() => import("@/pages/Certificates"));
const Verify = lazy(() => import("@/pages/Verify"));
const Teacher = lazy(() => import("@/pages/Teacher/Teacher"));
// Chế độ thi đấu – bộ đề của giáo viên (chỉ câu đã duyệt)
const ContestSetList = lazy(() => import("@/pages/Teacher/contest/SetList"));
const ContestSetEditor = lazy(() => import("@/pages/Teacher/contest/SetEditor"));
// Phòng thi: giáo viên điều hành; học sinh vào phòng; máy chiếu (chỉ xem, không cần đăng nhập)
const ContestRoomList = lazy(() => import("@/pages/Teacher/contest/RoomList"));
const ContestRoomCreate = lazy(() => import("@/pages/Teacher/contest/RoomCreate"));
const ContestRoomManage = lazy(() => import("@/pages/Teacher/contest/RoomManage"));
const ContestJoin = lazy(() => import("@/pages/Contest/Join"));
const EvalTeacher = lazy(() => import("@/pages/Teacher/eval/EvalTeacher"));
const EvalTake = lazy(() => import("@/pages/Eval/EvalTake"));
const ContestStudentRoom = lazy(() => import("@/pages/Contest/StudentRoom"));
const ContestProjector = lazy(() => import("@/pages/Contest/Projector"));
const Login = lazy(() => import("@/pages/Login"));
const Profile = lazy(() => import("@/pages/Profile"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Terms = lazy(() => import("@/pages/Terms"));
const QuickHome = lazy(() => import("@/pages/Quick/QuickHome"));
const QuickSolo = lazy(() => import("@/pages/Quick/QuickSolo"));
const QuickJoin = lazy(() => import("@/pages/Quick/QuickJoin"));
const QuickPlayer = lazy(() => import("@/pages/Quick/QuickPlayer"));
const QuickHost = lazy(() => import("@/pages/Quick/QuickHost"));
const ParentConsent = lazy(() => import("@/pages/ParentConsent"));
const Credits = lazy(() => import("@/pages/Credits"));
const Transparency = lazy(() => import("@/pages/Transparency"));
const VanBanDanhSach = lazy(() => import("@/pages/VanBanLuat/DanhSach"));
const VanBanChiTiet = lazy(() => import("@/pages/VanBanLuat/ChiTiet"));
const Faq = lazy(() => import("@/pages/Faq"));
const SituationsHome = lazy(() => import("@/pages/Situations/SituationsHome"));
const SituationPage = lazy(() => import("@/pages/Situations/SituationPage"));
const SituationsPrint = lazy(() => import("@/pages/Situations/SituationsPrint"));
const ScenarioPlay = lazy(() => import("@/pages/Scenario/ScenarioPlay"));
const YieldPractice = lazy(() => import("@/pages/Yield/YieldPractice"));
const YieldBuilderPage = lazy(() => import("@/pages/Yield/YieldBuilderPage"));
const RouteHome = lazy(() => import("@/pages/Route/RouteHome"));
const Helmet = lazy(() => import("@/pages/Topic/Helmet"));
const Vehicles = lazy(() => import("@/pages/Topic/Vehicles"));
const VehicleCheck = lazy(() => import("@/pages/Topic/VehicleCheck"));
const ChargingSafety = lazy(() => import("@/pages/Topic/ChargingSafety"));
const VehicleTypes = lazy(() => import("@/pages/Topic/VehicleTypes"));
const VehiclePreview = lazy(() => import("@/pages/Dev/VehiclePreview"));
const RouteStation = lazy(() => import("@/pages/Route/RouteStation"));
const AdminYieldScenes = lazy(() => import("@/pages/Admin/YieldScenes"));
function SituationShortLink() {
  const { id } = useParams();
  return <Navigate to={`/tinh-huong/${id ?? ""}`} replace />;
}

/** Đường dẫn cũ /tu-dung-nga-tu (mã QR, link đã chia sẻ) → trang mới, giữ ?de= ?vd= ?th= ?dd=… */
function OldBuilderLink() {
  return <Navigate to={`/mo-phong-tinh-huong-giao-thong${window.location.search}`} replace />;
}
// Trang quản trị: bố cục riêng (menu trái), không nằm trong Layout của học sinh
const AdminLayout = lazy(() => import("@/pages/Admin/AdminLayout"));
const AdminOverview = lazy(() => import("@/pages/Admin/Overview"));
const AdminSchools = lazy(() => import("@/pages/Admin/Schools"));
const AdminTeachers = lazy(() => import("@/pages/Admin/Teachers"));
const AdminScores = lazy(() => import("@/pages/Admin/Scores"));
const AdminSaResults = lazy(() => import("@/pages/Admin/SaResults"));
const AdminSituationStats = lazy(() => import("@/pages/Admin/SituationStats"));
const AdminSituationContent = lazy(() => import("@/pages/Admin/SituationContent"));
const AdminLearnContent = lazy(() => import("@/pages/Admin/LearnContent"));
const AdminActivity = lazy(() => import("@/pages/Admin/activity/ActivityAdmin"));
const AdminPostEditor = lazy(() => import("@/pages/Admin/activity/PostEditor"));
const AdminAlbumEditor = lazy(() => import("@/pages/Admin/activity/AlbumEditor"));
const AdminBadges = lazy(() => import("@/pages/Admin/Badges"));
const AdminVehicleSkins = lazy(() => import("@/pages/Admin/VehicleSkins"));
const AdminFxSound = lazy(() => import("@/pages/Admin/FxSound"));
const AdminDiemMu = lazy(() => import("@/pages/Admin/DiemMuAdmin"));
const AdminVungMu = lazy(() => import("@/pages/Admin/VungMuAdmin"));
const AdminLegalBank = lazy(() => import("@/pages/Admin/LegalBank"));
const AdminScenarioTemplates = lazy(() => import("@/pages/Admin/ScenarioTemplates"));
// cổng đăng nhập 2 lớp – chỉ tải khi vào trang quản trị (không nằm trong gói code chung)
const Aal2Gate = lazy(() => import("@/pages/Admin/Aal2Gate").then((m) => ({ default: m.Aal2Gate })));
const AdminStudents = lazy(() => import("@/pages/Admin/Students"));
const AdminAdmins = lazy(() => import("@/pages/Admin/Admins"));
const AdminUsers = lazy(() => import("@/pages/Admin/Users"));
const AdminQuickStats = lazy(() => import("@/pages/Admin/QuickStats"));
// Chế độ thi đấu – kho đề (quyền kho đề / duyệt nội dung + đăng nhập 2 lớp) và nhật ký hệ thống
const ContestBank = lazy(() => import("@/pages/Admin/contest/BankLayout"));
const ContestQuestions = lazy(() => import("@/pages/Admin/contest/Questions"));
const ContestQuestionEdit = lazy(() => import("@/pages/Admin/contest/QuestionEdit"));
const ContestSigns = lazy(() => import("@/pages/Admin/contest/Signs"));
const ContestMedia = lazy(() => import("@/pages/Admin/contest/Media"));
const ContestTags = lazy(() => import("@/pages/Admin/contest/Tags"));
const ContestImport = lazy(() => import("@/pages/Admin/contest/Import"));
const ContestScan = lazy(() => import("@/pages/Admin/contest/Scan"));
const ContestPuzzles = lazy(() => import("@/pages/Admin/contest/Puzzles"));
const ContestClipRecorder = lazy(() => import("@/pages/Admin/contest/ClipRecorder"));
const ContestAuditLog = lazy(() => import("@/pages/Admin/contest/AuditLog"));
const FirstLogin = lazy(() => import("@/pages/Account/FirstLogin"));
const ResetPassword = lazy(() => import("@/pages/Account/ResetPassword"));
const NotFound = lazy(() => import("@/pages/NotFound"));

export const router = createBrowserRouter(
  [
    // Route bọc ngoài cùng: mọi lỗi khi mở trang (kể cả tab còn bản web cũ sau khi cập nhật) hiện màn báo lỗi tiếng Việt
    {
      errorElement: <RouteError />,
      children: [
        // Máy chiếu: toàn màn hình, không menu
        {
          path: "may-chieu",
          element: (
            <Suspense fallback={<Spinner label="Đang mở màn hình máy chiếu…" />}>
              <ContestProjector />
            </Suspense>
          ),
        },
        {
          path: "admin",
          element: (
            <Suspense fallback={<Spinner label="Đang mở trang quản trị…" />}>
              <AdminLayout />
            </Suspense>
          ),
          children: [
            // "/admin" tự chuyển tới mục đầu tiên được phép (AdminLayout)
            { path: "tong-quan", element: <AdminOverview /> },
            { path: "truong", element: <AdminSchools /> },
            { path: "giao-vien", element: <AdminTeachers /> },
            { path: "hoc-sinh", element: <AdminStudents /> },
            { path: "diem-so", element: <AdminScores /> },
            {
              path: "sa-hinh",
              element: (
                <Aal2Gate title="Sa hình A1">
                  <AdminSaResults />
                </Aal2Gate>
              ),
            },
            {
              path: "tinh-huong",
              element: (
                <Aal2Gate title="Thống kê tình huống">
                  <AdminSituationStats />
                </Aal2Gate>
              ),
            },
            {
              path: "noi-dung-tinh-huong",
              element: (
                <Aal2Gate title="Nội dung tình huống">
                  <AdminSituationContent />
                </Aal2Gate>
              ),
            },
            {
              path: "huy-hieu",
              element: (
                <Aal2Gate title="Huy hiệu">
                  <AdminBadges />
                </Aal2Gate>
              ),
            },
            {
              path: "noi-dung-hoc-tap",
              element: (
                <Aal2Gate title="Nội dung học tập">
                  <AdminLearnContent />
                </Aal2Gate>
              ),
            },
            {
              // Hoạt động (migration 055–056): bài viết, album, banner, thư viện ảnh…; soạn bài / album ở trang con
              path: "hoat-dong",
              element: (
                <Aal2Gate title="Hoạt động">
                  <AdminActivity />
                </Aal2Gate>
              ),
              children: [
                { path: "bai-viet/:id", element: <AdminPostEditor /> },
                { path: "album/:id", element: <AdminAlbumEditor /> },
              ],
            },
            {
              path: "giao-dien-xe",
              element: (
                <Aal2Gate title="Giao diện xe">
                  <AdminVehicleSkins />
                </Aal2Gate>
              ),
            },
            {
              path: "thoat-diem-mu",
              element: (
                <Aal2Gate title="Thoát Điểm Mù">
                  <AdminDiemMu />
                </Aal2Gate>
              ),
            },
            {
              path: "thoat-diem-mu/:id",
              element: (
                <Aal2Gate title="Thoát Điểm Mù">
                  <AdminDiemMu />
                </Aal2Gate>
              ),
            },
            {
              path: "vung-mu-xe",
              element: (
                <Aal2Gate title="Vùng mù theo loại xe">
                  <AdminVungMu />
                </Aal2Gate>
              ),
            },
            {
              path: "vung-mu-xe/:loai",
              element: (
                <Aal2Gate title="Vùng mù theo loại xe">
                  <AdminVungMu />
                </Aal2Gate>
              ),
            },
            {
              path: "am-thanh-hieu-ung",
              element: (
                <Aal2Gate title="Âm thanh & hiệu ứng">
                  <AdminFxSound />
                </Aal2Gate>
              ),
            },
            {
              path: "kho-can-cu",
              element: (
                <Aal2Gate title="Kho căn cứ pháp lý">
                  <AdminLegalBank />
                </Aal2Gate>
              ),
            },
            {
              path: "nga-tu-tu-dung",
              element: (
                <Aal2Gate title="Tự dựng ngã tư">
                  <AdminYieldScenes />
                </Aal2Gate>
              ),
            },
            {
              path: "mau-tinh-huong",
              element: (
                <Aal2Gate title="Mẫu tình huống">
                  <AdminScenarioTemplates />
                </Aal2Gate>
              ),
            },
            { path: "quan-tri-vien", element: <AdminAdmins /> },
            { path: "nguoi-dung", element: <AdminUsers /> },
            { path: "thong-ke", element: <AdminQuickStats /> },
            {
              path: "kho-de",
              element: <ContestBank />,
              children: [
                { index: true, element: <Navigate to="cau-hoi" replace /> },
                { path: "cau-hoi", element: <ContestQuestions /> },
                { path: "cau-hoi/:id", element: <ContestQuestionEdit /> },
                { path: "bien-bao", element: <ContestSigns /> },
                { path: "media", element: <ContestMedia /> },
                { path: "nhan", element: <ContestTags /> },
                { path: "nhap-file", element: <ContestImport /> },
                { path: "kiem-tra", element: <ContestScan /> },
                { path: "bien-4-manh", element: <ContestPuzzles /> },
                { path: "quay-clip", element: <ContestClipRecorder /> },
              ],
            },
            { path: "nhat-ky", element: <ContestAuditLog /> },
          ],
        },
        {
          element: <Layout />,
          children: [
            { index: true, element: <Home /> },
            { path: "kien-thuc", element: <KnowledgeList /> },
            { path: "kien-thuc/:slug", element: <Lesson /> },
            // Điểm mù từng loại xe lớn: /chuyen-de/diem-mu (xe container), /chuyen-de/diem-mu/xe-tai, …/xe-tron-be-tong,
            // …/xe-bon-xang-dau, …/xe-buyt, …/xe-giuong-nam. Một route (tham số tuỳ chọn) để đổi xe không dựng lại cảnh 3D.
            { path: "chuyen-de/diem-mu/:xe?", element: <BlindSpot /> },
            // Thoát Điểm Mù (14/12/2026): trang kiến thức 26 nhóm – chưa vào menu / trang chủ / sitemap (chờ chủ dự án duyệt)
            { path: "thoat-diem-mu", element: <DiemMuIndex /> },
            { path: "thoat-diem-mu/nhom/:so", element: <DiemMuGroup /> },
            { path: "thoat-diem-mu/:id", element: <DiemMuSituation /> },
            { path: "chuyen-de/mu-bao-hiem", element: <Helmet /> },
            { path: "chuyen-de/cau-tao-xe", element: <Vehicles /> },
            { path: "chuyen-de/kiem-tra-xe", element: <VehicleCheck /> },
            { path: "chuyen-de/sac-pin-an-toan", element: <ChargingSafety /> },
            { path: "chuyen-de/nhan-biet-xe", element: <VehicleTypes /> },
            // Trang ẩn xem thử mô hình xe mới (để duyệt, không có trong menu)
            { path: "xem-mau-xe", element: <VehiclePreview /> },
            // Chơi nhanh (GĐ-C) – cách chơi mặc định
            { path: "choi-nhanh", element: <QuickHome /> },
            { path: "choi-nhanh/mot-minh/:id", element: <QuickSolo /> },
            { path: "choi-nhanh/vao", element: <QuickJoin /> },
            // Link mời ngắn kiểu quiz.com/724352 (QR + nút "Sao chép link")
            { path: "vao/:ma", element: <QuickJoin /> },
            { path: "choi-nhanh/p/:id", element: <QuickPlayer /> },
            { path: "choi-nhanh/phong/:id", element: <QuickHost /> },
            { path: "choi", element: <PlayMap /> },
            { path: "choi/:levelId", element: <PlayLevel /> },
            // Góc nhìn đa tình huống (27/11/2026): Trạm 1 + tình huống động – trang riêng, menu Kiến thức
            { path: "goc-nhin-da-tinh-huong", element: <GocNhinDaTinhHuong /> },
            // Chế độ lái xe góc nhìn thứ nhất (bản thử nghiệm, chưa có trên menu):
            // chọn vai → vai xe máy (GĐ3), vai tài xế container (GĐ4); trang demo giao thông nhìn từ trên cao (GĐ1–2)
            { path: "choi/lai-xe", element: <DriveRoles /> },
            // Sa hình A1 – GĐ1 bản thử điều khiển (chưa có trên menu)
            { path: "sa-hinh-a1", element: <SaHinhHome /> },
            { path: "sa-hinh-a1/thu", element: <SaHinhLab /> },
            { path: "sa-hinh-a1/giam-khao", element: <SaHinhExaminer /> },
            // Phòng thi thử nhiều người (migration 030)
            { path: "sa-hinh-a1/phong", element: <SaRoomHome /> },
            { path: "sa-hinh-a1/vao/:ma", element: <SaRoomHome /> },
            { path: "sa-hinh-a1/phong/:id/giam-khao", element: <SaRoomHost /> },
            { path: "sa-hinh-a1/p/:id", element: <SaRoomPlayer /> },
            { path: "sa-hinh-a1/kiem-tra-ban-phim", element: <SaHinhKeyboard /> },
            { path: "choi/lai-xe/xe-may", element: <DriveMotorbike /> },
            { path: "choi/lai-xe/container", element: <DriveContainer /> },
            { path: "choi/lai-xe/demo", element: <TrafficDemo /> },
            { path: "xep-hang", element: <Leaderboard /> },
            { path: "huy-hieu", element: <Badges /> },
            { path: "hoat-dong", element: <ActivityHome /> },
            { path: "hoat-dong/album/:slug", element: <ActivityAlbum /> },
            { path: "hoat-dong/bai-viet/:slug", element: <ActivityPost /> },
            { path: "hoat-dong/video/:slug", element: <ActivityPost video /> },
            { path: "hoat-dong/yeu-cau-go", element: <ActivityTakedown /> },
            { path: "diem-nguy-hiem", element: <DangerSpots /> },
            { path: "diem-nguy-hiem/gui-bai", element: <SubmitSpot /> },
            { path: "chung-nhan", element: <Certificates /> },
            { path: "tra-cuu", element: <Verify /> },
            { path: "verify/:code", element: <Verify /> },
            { path: "giao-vien", element: <Teacher /> },
            { path: "giao-vien/bo-de", element: <ContestSetList /> },
            { path: "giao-vien/bo-de/:id", element: <ContestSetEditor /> },
            { path: "giao-vien/phong", element: <ContestRoomList /> },
            { path: "giao-vien/phong/moi", element: <ContestRoomCreate /> },
            { path: "giao-vien/phong/:id", element: <ContestRoomManage /> },
            { path: "giao-vien/khao-sat", element: <EvalTeacher /> },
            { path: "giao-vien/khao-sat/:id", element: <EvalTeacher /> },
            { path: "khao-sat", element: <EvalTake /> },
            { path: "khao-sat/:ma", element: <EvalTake /> },
            { path: "thi", element: <ContestJoin /> },
            { path: "thi/phong/:id", element: <ContestStudentRoom /> },
            { path: "dang-nhap", element: <Login /> },
            // Gõ nhầm không gạch ngang → về đúng trang đăng nhập
            { path: "dangnhap", element: <Navigate to="/dang-nhap" replace /> },
            { path: "ho-so", element: <Profile /> },
            { path: "doi-mat-khau", element: <FirstLogin /> },
            { path: "dat-lai-mat-khau", element: <ResetPassword /> },
            { path: "quyen-rieng-tu", element: <Privacy /> },
            { path: "dieu-khoan", element: <Terms /> },
            { path: "phu-huynh", element: <ParentConsent /> },
            { path: "nguon", element: <Credits /> },
            { path: "minh-bach", element: <Transparency /> },
            // Văn bản luật đọc ngay trên web (dữ liệu tách từ tệp Word: src/vanBanLuat)
            { path: "van-ban-luat", element: <VanBanDanhSach /> },
            { path: "van-ban-luat/:slug", element: <VanBanChiTiet /> },
            { path: "hoi-dap", element: <Faq /> },
            // Tình huống trên đường đến trường (cuộc thi "Học đường – Học từ đường"): danh mục, in thẻ QR, từng tình huống
            { path: "tinh-huong", element: <SituationsHome /> },
            { path: "tinh-huong/in", element: <SituationsPrint /> },
            { path: "tinh-huong/:id", element: <SituationPage /> },
            { path: "th/:id", element: <SituationShortLink /> },
            // Tình huống biến đổi (Thuật toán A): máy sinh cảnh mới từ mẫu đã duyệt – luyện tập + xếp hạng
            { path: "tinh-huong-bien-doi", element: <ScenarioPlay /> },
            // Xe nào đi trước (Thuật toán E): máy sinh nút giao, máy suy luận theo luật – luyện tập
            { path: "nhuong-duong", element: <YieldPractice /> },
            // Mô phỏng tình huống giao thông (đổi tên 13/12/2026; đường dẫn cũ /tu-dung-nga-tu chuyển sang, giữ tham số ?…)
            { path: "mo-phong-tinh-huong-giao-thong", element: <YieldBuilderPage /> },
            { path: "tu-dung-nga-tu", element: <OldBuilderLink /> },
            { path: "duong-den-truong", element: <RouteHome /> },
            { path: "duong-den-truong/:id", element: <RouteStation /> },
            { path: "*", element: <NotFound /> },
          ],
        },
      ],
    },
  ],
  // tiếng Việt không tiền tố; thứ tiếng khác /en, /zh, /ja, /ko (GĐ4 – SEO) – Link trong ứng dụng tự giữ tiền tố
  { basename: routerBase() },
);
