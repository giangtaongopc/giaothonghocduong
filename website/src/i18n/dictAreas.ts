// Danh sách câu cần dịch của từng khu vực từ điển (MT-015 GĐ2) – chỉ dùng trong test (dict.test.ts) và khi sinh từ điển,
// không nhập vào mã chạy trên web. Mỗi khu vực: các tệp giao diện (quét câu tx("…")) + nội dung lấy từ dữ liệu.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { CSGT_HCM_QUOTE, CSGT_SOURCE, GENERAL_LAWS, TOPIC_SOURCES, VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { GOLDEN_RULES, RULES_SOURCE } from "@/content/goldenRules";
import { ZONE_INFO } from "@/game/logic/blindZone";
import { MIRROR_SETUPS, PERSONS, VISION_VEHICLES } from "@/game/vision/specs";
import { HELMET_DOCS, HELMET_PARTS, HELMET_STD, HELMET_TYPES } from "@/content/helmet";
import { LABEL_ROUNDS, LABEL_SAMPLE } from "@/content/helmetLabels";
import { LAW36, type LawKey } from "@/content/law36";
import { judgeFit } from "@/helmet/HelmetFit";
import { GROUPS, ROAD_VEHICLES, SIGN_RULES } from "@/content/roadVehicles";
import { VEHICLE_DOCS, VEHICLE_STD } from "@/content/vehicleParts";
import { CHECK_ITEMS, CHECK_VEHICLES } from "@/checkup/checkup";
import { CHARGING_SOURCE, HAZARDS } from "@/charging/charging";
import { APPENDIX, QCVN41_ARTICLES, type SignCode } from "@/signs/qcvn41";
import { signInfo, type AnySign } from "@/signs/anySign";
import { ROUTES, STATIONS, type BasisRef } from "@/route/stations";
import { OTHER_LAWS } from "@/content/otherLaws";
import { LABEL as YIELD_LABEL } from "../../supabase/functions/_shared/algo/yield/generate.ts";
import { QUESTION as YIELD_QUESTION, generateYieldQuestion } from "../../supabase/functions/_shared/algo/yield/question.ts";
import { MISCONCEPTIONS } from "../../supabase/functions/_shared/algo/yield/misconceptions.ts";
import { RULES } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import { CYCLE_KEY, splitNames, templateKey } from "@/yield/yieldText";
import { QUICK_SQL_TEXTS } from "@/contest/ui/quickText";
import { FAQ } from "@/content/faq";
import { SITE } from "@/lib/site";
import { SAMPLE_IMAGES } from "@/activity/admin/samples";
import { BUILTIN_SOUNDS } from "@/fx/catalog";
import hoatDongEn from "./dict/en/hoatDong";
import hoatDongZh from "./dict/zh/hoatDong";
import hoatDongJa from "./dict/ja/hoatDong";
import hoatDongKo from "./dict/ko/hoatDong";
import seoEn from "./dict/en/seo";
import seoZh from "./dict/zh/seo";
import seoJa from "./dict/ja/seo";
import seoKo from "./dict/ko/seo";
import khaoSatEn from "./dict/en/khaoSat";
import khaoSatZh from "./dict/zh/khaoSat";
import khaoSatJa from "./dict/ja/khaoSat";
import khaoSatKo from "./dict/ko/khaoSat";
import giaoVienEn from "./dict/en/giaoVien";
import giaoVienZh from "./dict/zh/giaoVien";
import giaoVienJa from "./dict/ja/giaoVien";
import giaoVienKo from "./dict/ko/giaoVien";
import thiDauGvEn from "./dict/en/thiDauGv";
import thiDauGvZh from "./dict/zh/thiDauGv";
import thiDauGvJa from "./dict/ja/thiDauGv";
import thiDauGvKo from "./dict/ko/thiDauGv";
import { EVAL_EXPLAIN } from "@/eval/questions";
import { STATIC_META } from "@/seo/meta";
import trangPhuEn from "./dict/en/trangPhu";
import trangPhuZh from "./dict/zh/trangPhu";
import trangPhuJa from "./dict/ja/trangPhu";
import trangPhuKo from "./dict/ko/trangPhu";
import { localize, type Area, type Dict } from "./tx";
import { NGAN_HANG } from "@/diemMu/data";
import { chuCanCu, chuChung, chuNhom } from "@/diemMu/chuCanDich";
import diemMuEn from "./dict/en/diemMu";
import diemMuZh from "./dict/zh/diemMu";
import diemMuJa from "./dict/ja/diemMu";
import diemMuKo from "./dict/ko/diemMu";
import muEn from "./dict/en/muBaoHiem";
import muZh from "./dict/zh/muBaoHiem";
import muJa from "./dict/ja/muBaoHiem";
import muKo from "./dict/ko/muBaoHiem";
import luat36En from "./dict/en/luat36";
import luat36Zh from "./dict/zh/luat36";
import luat36Ja from "./dict/ja/luat36";
import luat36Ko from "./dict/ko/luat36";
import bienBaoEn from "./dict/en/bienBao";
import bienBaoZh from "./dict/zh/bienBao";
import bienBaoJa from "./dict/ja/bienBao";
import bienBaoKo from "./dict/ko/bienBao";
import nhanBietXeEn from "./dict/en/nhanBietXe";
import nhanBietXeZh from "./dict/zh/nhanBietXe";
import nhanBietXeJa from "./dict/ja/nhanBietXe";
import nhanBietXeKo from "./dict/ko/nhanBietXe";
import cauTaoXeEn from "./dict/en/cauTaoXe";
import cauTaoXeZh from "./dict/zh/cauTaoXe";
import cauTaoXeJa from "./dict/ja/cauTaoXe";
import cauTaoXeKo from "./dict/ko/cauTaoXe";
import kiemTraXeEn from "./dict/en/kiemTraXe";
import kiemTraXeZh from "./dict/zh/kiemTraXe";
import kiemTraXeJa from "./dict/ja/kiemTraXe";
import kiemTraXeKo from "./dict/ko/kiemTraXe";
import sacPinEn from "./dict/en/sacPin";
import sacPinZh from "./dict/zh/sacPin";
import sacPinJa from "./dict/ja/sacPin";
import sacPinKo from "./dict/ko/sacPin";
import duongDenEn from "./dict/en/duongDen";
import duongDenZh from "./dict/zh/duongDen";
import duongDenJa from "./dict/ja/duongDen";
import duongDenKo from "./dict/ko/duongDen";
import { LAW_EXAMPLES } from "@/yield/lawExamples";
import { KIND_NAME, NOTE } from "@/yield/situationParse";
import { CASE_INFO, EXTRA_LINES, LINE as ROAD_LINE } from "@/yield/road/roadText";
import nhuongDuongEn from "./dict/en/nhuongDuong";
import nhuongDuongZh from "./dict/zh/nhuongDuong";
import nhuongDuongJa from "./dict/ja/nhuongDuong";
import nhuongDuongKo from "./dict/ko/nhuongDuong";
import choiNhanhEn from "./dict/en/choiNhanh";
import choiNhanhZh from "./dict/zh/choiNhanh";
import choiNhanhJa from "./dict/ja/choiNhanh";
import choiNhanhKo from "./dict/ko/choiNhanh";
import { ANSWER_ERRORS, JOIN_ERRORS, QUICK_MESSAGES } from "@/lib/quickApi";
import { DIFFICULTIES, QUICK_MODES } from "@/quick/modes";
import { KIND_LABELS, PART_LABELS } from "@/contest/types";
import { TEAM_STYLES } from "@/contest/teamStyles";
import xepHangEn from "./dict/en/xepHang";
import xepHangZh from "./dict/zh/xepHang";
import xepHangJa from "./dict/ja/xepHang";
import xepHangKo from "./dict/ko/xepHang";
import { PROVINCE_SOURCE, RANK_MESSAGES } from "@/lib/rankApi";
import chungNhanEn from "./dict/en/chungNhan";
import chungNhanZh from "./dict/zh/chungNhan";
import chungNhanJa from "./dict/ja/chungNhan";
import chungNhanKo from "./dict/ko/chungNhan";
import { LEVELS, MISTAKE_TITLES } from "@/game/levels";
import huyHieuEn from "./dict/en/huyHieu";
import huyHieuZh from "./dict/zh/huyHieu";
import huyHieuJa from "./dict/ja/huyHieu";
import huyHieuKo from "./dict/ko/huyHieu";
import { codeTopicNames } from "@/badges/topicNames";
import { unitText } from "@/badges/badgeText";
import { TOPIC_UNIT } from "@/lib/badgeApi";
import hoSoEn from "./dict/en/hoSo";
import hoSoZh from "./dict/zh/hoSo";
import hoSoJa from "./dict/ja/hoSo";
import hoSoKo from "./dict/ko/hoSo";
import choiEn from "./dict/en/choi";
import choiZh from "./dict/zh/choi";
import choiJa from "./dict/ja/choi";
import choiKo from "./dict/ko/choi";
import gocNhinEn from "./dict/en/gocNhin";
import gocNhinZh from "./dict/zh/gocNhin";
import gocNhinJa from "./dict/ja/gocNhin";
import gocNhinKo from "./dict/ko/gocNhin";
import tinhHuongEn from "./dict/en/tinhHuong";
import tinhHuongZh from "./dict/zh/tinhHuong";
import tinhHuongJa from "./dict/ja/tinhHuong";
import tinhHuongKo from "./dict/ko/tinhHuong";
import saHinhEn from "./dict/en/saHinh";
import saHinhZh from "./dict/zh/saHinh";
import saHinhJa from "./dict/ja/saHinh";
import saHinhKo from "./dict/ko/saHinh";
import laiXeEn from "./dict/en/laiXe";
import laiXeZh from "./dict/zh/laiXe";
import laiXeJa from "./dict/ja/laiXe";
import laiXeKo from "./dict/ko/laiXe";
import thiDauEn from "./dict/en/thiDau";
import thiDauZh from "./dict/zh/thiDau";
import thiDauJa from "./dict/ja/thiDau";
import thiDauKo from "./dict/ko/thiDau";
import kienThucEn from "./dict/en/kienThuc";
import kienThucZh from "./dict/zh/kienThuc";
import kienThucJa from "./dict/ja/kienThuc";
import kienThucKo from "./dict/ko/kienThuc";
import { FAULTS } from "@/game/sahinh/faults";
import { SITUATIONS } from "@/situations/catalog";
import { STAGES as SIT_STAGES } from "@/situations/types";
import { LEVEL as GOC_LEVEL } from "@/game/levels/goc-nhin-da-tinh-huong/config";
import { SCENARIOS_IT_XE } from "@/game/levels/goc-nhin-da-tinh-huong/scenarios";
import { DEFAULT_HEAVY, HEAVY, LEVEL_HEAVY_IDS, setHeavy } from "@/game/logic/heavy";
import { drafts as scenarioDrafts } from "@/game/levels/dung-vi-tri/config";
import { roundDrafts } from "@/game/levels/ghe-tai-xe/config";
import { heavyTemplate } from "@/game/levels/levelText";
import { QUALITY } from "@/game/drive/quality";
import { DRIVE_MODES } from "@/pages/Drive/DriveModes";
import { ACCOUNT_MESSAGES, CONSENT_ERRORS } from "@/lib/accountApi";
import { AVATARS } from "@/lib/avatars";
import { FEEDBACK } from "@/content/feedback";
import { RIDERS } from "@/game/drive/riders";
import { LESSONS } from "@/content/lessons";
import { LANE_ROUNDS } from "@/components/LaneDrill";

/** Gom mọi chuỗi mà localize() sẽ tra – cùng quy tắc bỏ qua khoá (id, source, …). */
function strings(v: unknown): string[] {
  const out: string[] = [];
  localize(v, (s) => {
    out.push(s);
    return s;
  });
  return out;
}

const VI = /[à-ỹđĐÀ-Ỹ]/;
/** Câu tiếng Việt viết trong ngoặc kép (bảng chữ, câu báo lưu trong biến) – bỏ chú thích và câu đã nằm trong tx("…"). */
const quoted = (src: string) => [...src.matchAll(/"([^"\n]+)"/g)].map((m) => m[1]).filter((q) => VI.test(q));
const code = (f: string) =>
  readFileSync(f, "utf8")
    .replace(/\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|\s)\/\/.*$/gm, "")
    .replace(/\btx\(\s*"(?:[^"\\]|\\.)*"/g, "");

const GV_FILES = ["src/pages/Teacher/Teacher.tsx", "src/pages/Teacher/MySchool.tsx", "src/pages/Teacher/StudentAccounts.tsx"];
const KHAO_FILES = ["src/pages/Eval/EvalTake.tsx", "src/pages/Teacher/eval/EvalTeacher.tsx", "src/eval/stats.ts"];
/** Câu hỏi + lựa chọn khảo sát trước – sau trong SQL 065 (máy chủ gửi xuống, dịch lúc hiển thị). */
function evalSqlTexts(): string[] {
  const sql = readFileSync("supabase/migrations/065_eval_prepost.sql", "utf8");
  const out: string[] = [];
  for (const m of sql.matchAll(/\('[\w-]+', \d+, '((?:[^']|'')*)',\s*'(\[[^\n]*\])', \d+\)/g)) {
    out.push(m[1].replace(/''/g, "'"), ...(JSON.parse(m[2]) as string[]));
  }
  if (out.length !== 50) throw new Error(`SQL 065: đọc được ${out.length} chuỗi câu hỏi khảo sát (cần 50)`);
  return out;
}

const GOC = "src/game/levels/goc-nhin-da-tinh-huong/";
const SA_FILES = [
  ...[
    "SaHinhHome",
    "SaHinhHistory",
    "SaHinhLab",
    "PrepSteps",
    "KeyboardCheck",
    "SaRoomHome",
    "SaRoomPlayer",
    "SaRoomHost",
    "SaHinhExaminer",
    "saRoomShared",
  ].map((f) => `src/pages/SaHinh/${f}.tsx`),
  "src/game/sahinh/PadSetup.tsx",
  "src/game/sahinh/CenterScene.tsx",
  "src/game/sahinh/Scene3D.tsx",
];
const SA_DATA = [
  ...["course", "config", "quality", "trailer", "keyboard", "gamepad"].map((f) => `src/game/sahinh/${f}.ts`),
  "src/pages/SaHinh/saHinhText.ts",
  "src/lib/saRoomApi.ts",
  "src/lib/saHinhApi.ts",
];
// Lái xe góc nhìn thứ nhất (/choi/lai-xe…): trang + khung lái dùng chung + phát lại + sơ đồ; dữ liệu xe / tình huống / chất lượng hình
const LAI_FILES = [
  ...["DriveRoles", "DriveMotorbike", "DriveContainer", "DriveResult", "DriveFallback", "TrafficDemo", "driveShared"].map((f) => `src/pages/Drive/${f}.tsx`),
  "src/game/replay/ReplayCanvas.tsx",
  "src/game/drive/DriverViewDiagram.tsx",
  "src/game/drive/TrafficCanvas2D.tsx",
];
const LAI_DATA = ["src/game/scenario/missions.ts", "src/game/drive/quality.ts"];
// Phòng thi học sinh (/thi, /thi/phong/:id)
const THI_GV_FILES = [
  ...["SetList", "SetEditor", "setParts", "RoomList", "RoomCreate", "RoomManage", "PlayPanel", "ResultsPanel"].map((f) => `src/pages/Teacher/contest/${f}.tsx`),
  "src/contest/ui/PreviewPanel.tsx",
  "src/lib/contestSetsApi.ts",
  // màn hình máy chiếu /may-chieu (thầy cô mở cho cả lớp xem)
  "src/pages/Contest/Projector.tsx",
];
const THI_FILES = ["Join", "StudentRoom", "Play"].map((f) => `src/pages/Contest/${f}.tsx`);
// Bài học /kien-thuc: danh sách bài, trang bài, hình minh hoạ, phần "Tự tay mô phỏng", bài tập chọn làn
const KIEN_FILES = [
  "src/pages/Knowledge/KnowledgeList.tsx",
  "src/pages/Knowledge/Lesson.tsx",
  "src/components/LessonVisual.tsx",
  "src/components/LessonPractice.tsx",
  "src/components/LaneDrill.tsx",
  "src/components/TrafficSign.tsx",
];
const GOC_FILES = ["Game", "DynGame", "SeatRig", "TopDown2D"].map((f) => `${GOC}${f}.tsx`);

const SIT_FILES = [
  "src/pages/Situations/SituationPage.tsx",
  "src/pages/Situations/SituationsHome.tsx",
  "src/pages/Situations/SituationsPrint.tsx",
  "src/situations/SituationScene.tsx",
  "src/situations/OverpassWorld.tsx",
  "src/situations/SchoolStreetWorld.tsx",
];

const CHOI_FILES = [
  "src/game/LevelShell.tsx",
  "src/components/Quiz.tsx",
  "src/pages/Play/PlayMap.tsx",
  "src/pages/Play/PlayLevel.tsx",
  "src/pages/Drive/DriveModes.tsx",
  "src/game/components/World.tsx",
  "src/game/components/StreetProps.tsx",
  ...["ghe-tai-xe", "dung-vi-tri", "den-truong"].flatMap((l) => ["Game", "Board2D", "Scene", "Ride2D"].map((f) => `src/game/levels/${l}/${f}.tsx`)),
].filter((f) => existsSync(f));

/** Câu viết thẳng trong tx("…") ở các tệp giao diện. */
function literals(files: readonly string[]): string[] {
  const out: string[] = [];
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/\btx\(\s*"((?:[^"\\]|\\.)*)"/g)) out.push(JSON.parse(`"${m[1]}"`));
  }
  return out;
}

/** Dữ liệu đã nạp database (064 – sinh từ code bằng npm run learn:seed; database ghi đè code). */
function seedItems(kind: string): { id: string; data: Record<string, unknown> }[] {
  const re = new RegExp(`^\{"kind":"${kind}",.*$`, "gm");
  return [...readFileSync("supabase/migrations/064_learn_reseed.sql", "utf8").matchAll(re)].map((m) => JSON.parse(m[0].replace(/,$/, "")));
}

/** Con đường đến trường: trạm, câu ghép biển, tuyến – cả bản trong code lẫn bản database. */
type TipLike = { text: string; basis?: readonly BasisRef[] };
type StationLike = { name: string; short: string; recognize: readonly TipLike[]; safe: readonly TipLike[]; pending?: string };
type QuestionLike = { prompt: string; why: string; answer: AnySign; easy: readonly AnySign[]; hard: readonly AnySign[] };
const ROUTE_STATIONS: StationLike[] = [...STATIONS, ...seedItems("route-station").map((i) => i.data as unknown as StationLike)];
const ROUTE_QUESTIONS: QuestionLike[] = [...STATIONS.flatMap((s) => s.questions), ...seedItems("route-question").map((i) => i.data as unknown as QuestionLike)];
const ROUTE_NAMES = [...ROUTES.map((r) => r.name), ...seedItems("route-line").map((i) => String(i.data.name))];
const ROUTE_BASIS: BasisRef[] = ROUTE_STATIONS.flatMap((s) => [...s.recognize, ...s.safe].flatMap((t) => t.basis ?? []));

/** Xe nào đi trước? / Tự dựng ngã tư: căn cứ trong bảng quy tắc của Thuật toán E (đọc chữ trong rules.ts). */
const YIELD_RULES_SRC = readFileSync("supabase/functions/_shared/algo/yield/rules.ts", "utf8");
const YIELD_LAWS = [...new Set([...YIELD_RULES_SRC.matchAll(/L36\("(\w+)"/g)].map((m) => m[1] as LawKey))];
const YIELD_SIGNS = [...new Set([...YIELD_RULES_SRC.matchAll(/SIGN\("([^"]+)"/g)].map((m) => m[1] as SignCode))];
/** Mẫu câu lời giải ngoài bảng quy tắc (hàng chờ, lý do phải chờ trong solve.ts / rules.ts). */
const YIELD_LINES = [
  "{a} đứng sau {b} trong cùng hàng chờ.",
  "{a} và {b} có quỹ đạo cắt nhau nhưng không quy tắc nào (có căn cứ) phân định ai đi trước – luật không đủ xác định.",
  CYCLE_KEY,
  "{a} phải dừng theo hiệu lệnh của người điều khiển giao thông.",
  ...["đỏ", "vàng"].flatMap((c) => ["rẽ trái", "đi thẳng", "rẽ phải"].map((d) => `{a} gặp đèn mũi tên ${c} hướng ${d} – không được đi theo hướng đó.`)),
  ...["rẽ trái", "đi thẳng", "rẽ phải"].map((d) => `{a} đi hướng ${d} nhưng không có mũi tên xanh cho hướng đó – chưa được đi.`),
  "{a} gặp đèn đỏ – cấm đi, phải dừng trước vạch dừng.",
  "{a} gặp đèn vàng – phải dừng lại trước vạch dừng.",
];
/** Lời giải của 300 câu máy sinh (hạt giống 1…300) sau khi thay tên xe bằng {a}, {b}… – bắt mẫu câu còn sót. */
const yieldProofKeys = () =>
  Array.from({ length: 300 }, (_, i) => generateYieldQuestion(i + 1)).flatMap((q) =>
    q
      ? q.proof.map((p) =>
          p.startsWith("Các quy tắc tạo thành vòng lặp")
            ? CYCLE_KEY
            : splitNames(
                p,
                q.scene.vehicles.map((v) => v.label),
              ).key,
        )
      : [],
  );

/** Chơi nhanh: các tệp giao diện + câu báo lỗi dự phòng viết thẳng (setError("…"), e.message : "…") hiện qua tx(). */
const QUICK_FILES = [
  "src/pages/Quick/QuickHome.tsx",
  "src/pages/Quick/QuickJoin.tsx",
  "src/pages/Quick/QuickSolo.tsx",
  "src/pages/Quick/QuickPlayer.tsx",
  "src/pages/Quick/QuickHost.tsx",
  "src/quick/JoinForm.tsx",
  "src/quick/Podium.tsx",
  "src/quick/SaveNotice.tsx",
  "src/contest/ui/QuestionView.tsx",
  "src/contest/ui/quickText.ts",
  "src/components/fx/ServerCountdown.tsx",
];
/** Điều 27 trong câu "Sắp xếp xe" tự sinh (SQL 045, vùng P27): nhóm xe theo mức, nhóm xe theo màu đèn, màu đèn. */
const quickDieu27 = (): string[] => {
  const sql = readFileSync("supabase/migrations/045_quick_priority.sql", "utf8");
  const d = JSON.parse(sql.slice(sql.indexOf("$p27$") + 5, sql.lastIndexOf("$p27$"))) as {
    document: string;
    levels: { text: string }[];
    lights: { vehicles: string; color: string }[];
  };
  return [d.document, ...d.levels.map((l) => l.text), ...d.lights.flatMap((l) => [l.vehicles, l.color])];
};
const quickFallbacks = () =>
  QUICK_FILES.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/(?:set(?:Error|Msg)\(|ApiError \? \w+\.message : )"([^"]+)"/g)].map((m) => m[1]));

/** Khoá mà lawRef() tra khi đổi "Điều 15, khoản 2, điểm b". */
const LAW_REF_KEYS = ["Điều {n}", "điều {n}", "khoản {n}", "điểm {x}"];
const lawLines = (keys: readonly LawKey[]) => keys.flatMap((k) => LAW36[k].lines);

/** Điều luật hiện trên trang Nhận biết xe: luật của từng xe, việc cần làm, câu giải thích xe ưu tiên. */
const LAW_ON_PAGES: readonly LawKey[] = [
  ...new Set<LawKey>([...ROAD_VEHICLES.flatMap((v) => [...v.law, ...v.todo.flatMap((t) => (t.law ? [t.law] : []))]), "D27_K3_A", "D27_K3_B"]),
  // Con đường đến trường: căn cứ Luật 36 của các trạm
  ...new Set(ROUTE_BASIS.flatMap((b) => ("law36" in b ? [b.law36] : []))),
  // Xe nào đi trước? / Tự dựng ngã tư: căn cứ Luật 36 của bảng quy tắc
  ...YIELD_LAWS,
  // Tự dựng ngã tư – thẻ Ví dụ của luật
  ...LAW_EXAMPLES.flatMap((e) => e.law),
  // Cấu tạo xe: căn cứ của bộ phận xe bóc tách 3D
  // (đọc chữ trong tệp: các tệp bộ phận kéo theo mô hình 3D, không nhập được trong test Node)
  ...new Set(
    readdirSync("src/explode")
      .filter((f) => f.endsWith("Parts.tsx"))
      .flatMap((f) => [...readFileSync(`src/explode/${f}`, "utf8").matchAll(/law36: "(\w+)"/g)].map((m) => m[1] as LawKey)),
  ),
  // Bài học: bài tập chọn làn, chuyển làn
  ...new Set(LANE_ROUNDS.flatMap((r) => r.laws)),
  // Hỏi – đáp
  ...new Set(FAQ.flatMap((f) => f.laws ?? [])),
  // HTML xuất sẵn theo thứ tiếng (GĐ4) + khung trích luật trên các trang: điểm mù 6 xe, tình huống, góc nhìn đa tình huống
  ...new Set<LawKey>([
    ...Object.values(VEHICLE_CONTENT).flatMap((v) => v.laws.map((l) => l.key)),
    ...GENERAL_LAWS.map((l) => l.key),
    ...SITUATIONS.flatMap((x) => (x.basis.laws ?? []).map((l) => l.key)),
    ...SCENARIOS_IT_XE.flatMap((x) => x.laws),
    // khảo sát trước – sau: căn cứ trong lời giải
    ...EVAL_EXPLAIN.flatMap((e) => e.basis.flatMap((b) => ("law36" in b && b.law36 ? [b.law36] : []))),
  ]),
];
/** Biển hiện trên trang Nhận biết xe (biển của xe + biển trong trò ghép). */
const SIGNS_ON_PAGES: readonly AnySign[] = [
  ...new Set<AnySign>([
    ...ROAD_VEHICLES.flatMap((v): readonly SignCode[] => v.signs ?? []),
    ...SIGN_RULES.map((r) => r.sign),
    // Con đường đến trường: biển đúng, biển nhiễu, biển làm căn cứ (gồm báo hiệu đường thủy QCVN 39)
    ...ROUTE_QUESTIONS.flatMap((q) => [q.answer, ...q.easy, ...q.hard]),
    ...ROUTE_BASIS.flatMap((b) => ("sign" in b ? [b.sign] : [])),
    // Xe nào đi trước?: biển làm căn cứ
    ...YIELD_SIGNS,
    // Tình huống trên đường: biển dựng trong cảnh (kể cả các cách đặt biển khác)
    ...SITUATIONS.flatMap((x) => [...(x.signs ?? []), ...(x.signAlts ?? []).flat()].flatMap((p) => p.codes)),
  ]),
];

export interface AreaSpec {
  dicts: Record<"en" | "zh" | "ja" | "ko", Dict>;
  files: readonly string[];
  content: () => string[];
}

/** Hoạt động, Điểm nguy hiểm, Yêu cầu gỡ ảnh: trang + thành phần dùng chung. */
const HOAT_FILES = [
  ...readdirSync("src/pages/Activity").map((f) => `src/pages/Activity/${f}`),
  ...readdirSync("src/activity/ui")
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => `src/activity/ui/${f}`),
  "src/activity/DocView.tsx",
  "src/activity/faces/BlurEditor.tsx",
];
/** Câu báo lỗi của các tệp gọi máy chủ / xử lý ảnh – dịch lúc hiển thị bằng tx(lỗi). */
const HOAT_MESSAGES = ["src/activity/publicApi.ts", "src/activity/submitApi.ts", "src/activity/mediaApi.ts", "src/activity/imagePipeline.ts"];
const PHU_FILES = [
  "src/pages/NotFound.tsx",
  "src/pages/Faq.tsx",
  "src/pages/Credits.tsx",
  "src/pages/ParentConsent.tsx",
  "src/pages/Account/ResetPassword.tsx",
  "src/pages/Account/FirstLogin.tsx",
];

/** Thoát Điểm Mù: khu vực chung + 26 khu vực theo nhóm (dict/<tiếng>/tdm<n>.ts) – đọc bằng glob, không liệt kê 108 dòng import. */
const TDM_FILES = import.meta.glob<{ default: Dict }>("./dict/*/{tdm*,thoatDiemMu}.ts", { eager: true });
const tdmDicts = (area: string): AreaSpec["dicts"] => {
  const lay = (l: string) => TDM_FILES[`./dict/${l}/${area}.ts`]?.default ?? {};
  return { en: lay("en"), zh: lay("zh"), ja: lay("ja"), ko: lay("ko") };
};
const TDM_UI = [
  ...["shared", "DiemMuIndex", "DiemMuGroup", "DiemMuSituation", "ChiaSe", "Gallery", "Sim/ScenePlayer", "Sim/Scene2D", "Sim/Scene3D"].map(
    (f) => `src/pages/DiemMu/${f}.tsx`,
  ),
  "src/diemMu/timKiem.ts",
  "src/diemMu/scene/engine.ts",
];
const TDM_NHOM = Object.fromEntries(
  NGAN_HANG.nhom.map((n) => [`tdm${n.so}`, { dicts: tdmDicts(`tdm${n.so}`), files: [], content: () => chuNhom(n.so) }]),
) as Record<`tdm${number}`, AreaSpec>;

export const AREAS: Record<Area, AreaSpec> = {
  thoatDiemMu: {
    dicts: tdmDicts("thoatDiemMu"),
    files: TDM_UI,
    content: () => [
      ...chuChung(),
      "Xe tải",
      "Xe buýt",
      "Xe khách giường nằm",
      "Xe bồn xăng dầu",
      "Xe container",
      "Xe trộn bê tông",
      "Theo sau",
      // bảng chữ lưu trong hằng: góc máy, lý do khó nhìn, gợi ý tìm kiếm
      ...["DiemMuIndex", "Sim/ScenePlayer"].flatMap((f) => quoted(code(`src/pages/DiemMu/${f}.tsx`))),
    ],
  },
  ...TDM_NHOM,
  diemMu: {
    dicts: { en: diemMuEn, zh: diemMuZh, ja: diemMuJa, ko: diemMuKo },
    files: [
      "src/pages/Topic/BlindSpot.tsx",
      "src/components/BlindSpotExplorer.tsx",
      "src/pages/Topic/BlindSpotEasy.tsx",
      "src/pages/Topic/StoryScene.tsx",
      "src/pages/Topic/BlindSpotLab.tsx",
      "src/components/FrontZoneExplainer.tsx",
      "src/game/components/VehicleDiagram.tsx",
      "src/game/vision/figure.ts",
    ],
    content: () => [
      ...strings(VEHICLE_CONTENT),
      ...strings(GENERAL_LAWS),
      ...strings(GOLDEN_RULES.map(({ title, detail }) => ({ title, detail }))),
      ...Object.values(ZONE_INFO).map((z) => z.name),
      ...Object.values(MIRROR_SETUPS).map((m) => m.label),
      ...Object.values(PERSONS).map((p) => p.name),
      ...Object.values(VISION_VEHICLES).map((v) => v.name),
      ...[...TOPIC_SOURCES, RULES_SOURCE, CSGT_SOURCE].flatMap((x) => [x.name, ...(x.note ? [x.note] : [])]),
      ...LAW_REF_KEYS,
    ],
  },
  muBaoHiem: {
    dicts: { en: muEn, zh: muZh, ja: muJa, ko: muKo },
    files: ["src/pages/Topic/Helmet.tsx", "src/helmet/LabelCheck.tsx", "src/helmet/HelmetFit.tsx", "src/helmet/CrMark.tsx"],
    content: () => {
      const fits = [0, 1, 2, 3, 4].flatMap((v) => judgeFit({ brow: v, strap: v, chin: v }));
      const src = readFileSync("src/helmet/HelmetFit.tsx", "utf8");
      return [
        ...Object.values(HELMET_DOCS).flatMap((d) => [d, d.split(" – ")[0]]),
        ...Object.values(HELMET_STD).flatMap((e) => [e.ref, ...e.lines]),
        ...Object.values(HELMET_PARTS).map((p) => HELMET_STD[p.basis].lines.join(" ")),
        ...HELMET_STD.TCVN_3_1.lines.map((l) => l.replace(/^- /, "")),
        ...HELMET_TYPES.map((x) => x.name),
        ...Object.values(HELMET_PARTS).map((p) => p.name),
        ...["đỏ", "trắng", "xám", "xanh", "đen"].map((c) => `Vỏ màu ${c}`),
        ...fits.flatMap((r) => [r.t, r.d]),
        ...[...src.matchAll(/\{ v: \d, label: "([^"]+)" \}/g)].map((m) => m[1]),
        ...Object.values(LABEL_SAMPLE),
        ...LABEL_ROUNDS.flatMap((r) => [r.title, ...(r.overrideA ? [r.overrideA] : [])]),
        ...lawLines(["D33_K2", "D31_K3", "D34_K2_B", "D33_K4", "D33_K1_C"]),
        ...LAW_REF_KEYS,
      ];
    },
  },
  luat36: {
    dicts: { en: luat36En, zh: luat36Zh, ja: luat36Ja, ko: luat36Ko },
    files: ["src/components/LawQuote.tsx"],
    // Các điều luật đang hiện qua LawQuote trên các trang đã dịch; thêm trang mới thì thêm khoá vào đây.
    content: () => [...lawLines(LAW_ON_PAGES), ...LAW_REF_KEYS, ...chuCanCu()],
  },
  bienBao: {
    dicts: { en: bienBaoEn, zh: bienBaoZh, ja: bienBaoJa, ko: bienBaoKo },
    files: ["src/signs/SignIcon.tsx"],
    content: () =>
      SIGNS_ON_PAGES.flatMap((c) => {
        const s = signInfo(c);
        return [s.name, ...(s.meaning ? [s.meaning.join(" ")] : [])];
      }),
  },
  nhanBietXe: {
    dicts: { en: nhanBietXeEn, zh: nhanBietXeZh, ja: nhanBietXeJa, ko: nhanBietXeKo },
    files: ["src/pages/Topic/VehicleTypes.tsx"],
    content: () => [
      ...GROUPS.map((g) => g.name),
      ...ROAD_VEHICLES.flatMap((v) => [v.name, ...v.recognize, ...v.todo.map((t) => t.text)]),
      "đèn nhấp nháy màu ĐỎ",
      "đèn nhấp nháy màu XANH và ĐỎ",
    ],
  },
  cauTaoXe: {
    dicts: { en: cauTaoXeEn, zh: cauTaoXeZh, ja: cauTaoXeJa, ko: cauTaoXeKo },
    files: ["src/pages/Topic/Vehicles.tsx"],
    content: () => [
      ...["Xe đạp", "Xe đạp thể thao", "Xe đạp điện", "Xe máy điện", "Xe gắn máy"],
      // tên + ghi chú bộ phận: lấy từ dữ liệu đã nạp database (064 – sinh từ code bằng npm run learn:seed)
      ...[...readFileSync("supabase/migrations/064_learn_reseed.sql", "utf8").matchAll(/^\{"kind":"explode-part","id".*$/gm)].flatMap((m) => {
        const d = JSON.parse(m[0].replace(/,$/, "")).data as { name: string; note: string };
        return [d.name, d.note];
      }),
      ...Object.values(VEHICLE_DOCS).flatMap((d) => [d, d.split(" – ")[0]]),
      ...Object.values(VEHICLE_STD).flatMap((e) => [e.ref, ...e.lines]),
    ],
  },
  kiemTraXe: {
    dicts: { en: kiemTraXeEn, zh: kiemTraXeZh, ja: kiemTraXeJa, ko: kiemTraXeKo },
    files: ["src/pages/Topic/VehicleCheck.tsx"],
    content: () => [
      ...CHECK_VEHICLES.map((v) => v.name),
      ...Object.values(CHECK_ITEMS).flatMap((list) => list.flatMap((i) => [i.name, i.how, i.ok, ...i.bad, i.fix])),
    ],
  },
  sacPin: {
    dicts: { en: sacPinEn, zh: sacPinZh, ja: sacPinJa, ko: sacPinKo },
    files: ["src/pages/Topic/ChargingSafety.tsx"],
    content: () => [CHARGING_SOURCE.title, CHARGING_SOURCE.org, ...HAZARDS.flatMap((h) => [h.name, h.safe, h.danger, h.why, h.quote])],
  },
  duongDen: {
    dicts: { en: duongDenEn, zh: duongDenZh, ja: duongDenJa, ko: duongDenKo },
    files: ["src/pages/Route/RouteHome.tsx", "src/pages/Route/RouteStation.tsx", "src/route/BasisBlock.tsx"],
    content: () => [
      ...ROUTE_NAMES,
      ...ROUTE_STATIONS.flatMap((s) => [s.name, s.short, ...[...s.recognize, ...s.safe].map((t) => t.text), ...(s.pending ? [s.pending] : [])]),
      ...ROUTE_QUESTIONS.flatMap((q) => [q.prompt, q.why]),
      ...Object.values(OTHER_LAWS).flatMap((l) => [l.law, ...l.lines]),
      ...LAW_REF_KEYS,
    ],
  },
  nhuongDuong: {
    dicts: { en: nhuongDuongEn, zh: nhuongDuongZh, ja: nhuongDuongJa, ko: nhuongDuongKo },
    files: [
      "src/pages/Yield/YieldPractice.tsx",
      "src/pages/Yield/YieldBuilderPage.tsx",
      "src/yield/YieldRanked.tsx",
      "src/yield/YieldBuilder.tsx",
      "src/yield/YieldScene3D.tsx",
      "src/yield/YieldDiagram.tsx",
      "src/yield/ArrowLights.tsx",
      "src/yield/RingNote.tsx",
      "src/yield/yieldText.ts",
      "src/yield/builderModel.ts",
      "src/yield/YieldOfficial.tsx",
      "src/yield/SimPlayer.tsx",
      "src/yield/YieldLawExamples.tsx",
      "src/yield/YieldYourSituation.tsx",
      "src/yield/road/YieldRoadCases.tsx",
      "src/yield/road/RoadScene3D.tsx",
    ],
    content: () => {
      const builder = readFileSync("src/yield/YieldBuilder.tsx", "utf8") + readFileSync("src/yield/builderModel.ts", "utf8");
      return [
        ...Object.values(YIELD_QUESTION),
        ...Object.values(YIELD_LABEL),
        // loại xe, cách điều khiển, tên nhánh của trang Tự dựng ngã tư
        ...[...builder.matchAll(/\{ v: "[\w-]+", t: "([^"]+)"/g)].map((m) => m[1]),
        ...[...builder.matchAll(/name: "([^"]+)", angle/g)].map((m) => m[1]),
        // thẻ Tình huống của bạn: tên nút giao + lời ghi chú khi đọc câu
        ...Object.values(KIND_NAME),
        ...Object.values(NOTE),
        // thẻ Ví dụ của luật: tên ví dụ + nút đổi một điều
        ...LAW_EXAMPLES.flatMap((e) => [e.title, ...(e.contrast ? [e.contrast.label] : [])]),
        // thẻ Đoạn đường (GĐ5)
        ...Object.values(CASE_INFO).flatMap((c) => [c.title, c.intro, c.contrast, c.contrastWhy]),
        ...Object.values(ROAD_LINE),
        ...EXTRA_LINES,
        "Phụ lục C",
        // nút "Đổi một điều" (GĐ2 luật chạy được)
        ...[...builder.matchAll(/label: "([^"]+)", apply/g)].map((m) => m[1]),
        // vị trí so với bạn (ô chọn + cách gọi trong lời giải)
        ...[...builder.matchAll(/^  (?:trai|phai|truoc|sau): "([^"]+)",$/gm)].map((m) => m[1]),
        ...["xanh", "vàng", "đỏ", "rẽ trái", "đi thẳng", "rẽ phải", "Bắc – Nam", "Đông – Tây", "Luyện tập", "Xếp hạng", "Không xe nào."],
        ...MISCONCEPTIONS.flatMap((m) => [m.name, m.fix]),
        ...RULES.map((r) => templateKey(r.text)),
        ...YIELD_LINES,
        ...yieldProofKeys(),
        ...Object.values(QCVN41_ARTICLES).flatMap((a) => a.lines),
        "Luật 36/2024/QH15 {ref}",
        "QCVN 41:2024/BGTVT biển số {ref}",
        "QCVN 41:2024/BGTVT mục {ref}",
        ...LAW_REF_KEYS,
      ];
    },
  },
  choiNhanh: {
    dicts: { en: choiNhanhEn, zh: choiNhanhZh, ja: choiNhanhJa, ko: choiNhanhKo },
    files: QUICK_FILES,
    content: () => {
      const qv = readFileSync("src/contest/ui/QuestionView.tsx", "utf8");
      return [
        ...QUICK_MODES.flatMap((m) => [m.title, m.desc]),
        ...DIFFICULTIES.map((d) => d.label),
        ...Object.values(QUICK_MESSAGES),
        "Chưa thực hiện được, thử lại sau nhé.",
        ...Object.values(ANSWER_ERRORS),
        ...Object.values(JOIN_ERRORS),
        ...Object.values(PART_LABELS),
        // tên 4 khối màu, nhãn loại câu Chơi nhanh trong QuestionView
        ...[...qv.matchAll(/name: "([^"]+)", bg:/g)].map((m) => m[1]),
        ...[...qv.slice(qv.indexOf("const QUICK_LABEL"), qv.indexOf("};", qv.indexOf("const QUICK_LABEL"))).matchAll(/: "([^"]+)"/g)].map((m) => m[1]),
        "Chuẩn bị…",
        ...quickFallbacks(),
        // câu Chơi nhanh do máy chủ sinh (GĐ3 đợt 2): câu cố định trong SQL + Điều 27
        ...QUICK_SQL_TEXTS,
        ...quickDieu27(),
      ];
    },
  },
  xepHang: {
    dicts: { en: xepHangEn, zh: xepHangZh, ja: xepHangJa, ko: xepHangKo },
    files: ["src/pages/Leaderboard.tsx", "src/quick/RankBoard.tsx"],
    content: () => {
      const rb = readFileSync("src/quick/RankBoard.tsx", "utf8");
      return [
        // khoảng thời gian, lý do báo cáo
        ...[...rb.matchAll(/label: "([^"]+)" \}/g)].map((m) => m[1]),
        ...[...rb.matchAll(/\["(?:name|cheat|other)", "([^"]+)"\]/g)].map((m) => m[1]),
        ...Object.values(RANK_MESSAGES),
        PROVINCE_SOURCE,
        "Chưa thực hiện được, thử lại sau nhé.",
        "Không tải được bảng xếp hạng.",
        "Chưa tải được bảng xếp hạng.",
        "Đã gửi báo cáo – quản trị viên sẽ xem xét. Cảm ơn bạn!",
        "Chưa gửi được.",
      ];
    },
  },
  chungNhan: {
    dicts: { en: chungNhanEn, zh: chungNhanZh, ja: chungNhanJa, ko: chungNhanKo },
    files: ["src/pages/Certificates.tsx", "src/pages/Verify.tsx", "src/components/CertificateView.tsx"],
    content: () => {
      const api = readFileSync("src/lib/api.ts", "utf8");
      const schemas = readFileSync("src/lib/schemas.ts", "utf8");
      return [
        // tên màn đang mở (tiến độ tuần), câu báo lỗi tải/tra cứu, câu báo mã sai
        ...LEVELS.filter((l) => l.status === "open").map((l) => l.title),
        ...["attempts_failed", "certs_failed", "verify_failed"].map((code) => api.match(new RegExp(`ApiError\\("([^"]+)", "${code}"\\)`))![1]),
        schemas.match(/verifyCodeSchema[\s\S]*?\.regex\([^,]+, "([^"]+)"\)/)![1],
        "Mã không hợp lệ",
      ];
    },
  },
  huyHieu: {
    dicts: { en: huyHieuEn, zh: huyHieuZh, ja: huyHieuJa, ko: huyHieuKo },
    files: [
      "src/pages/Badges.tsx",
      "src/badges/badgeText.ts",
      "src/badges/BadgeShield.tsx",
      "src/badges/BadgeUnlock.tsx",
      "src/badges/ProfileBadges.tsx",
      "src/badges/TopicCollection.tsx",
      "src/badges/TopicDetail.tsx",
    ],
    content: () => {
      // chữ huy hiệu lấy từ database: 6 hạng gốc (050), 6 nhóm + mẫu câu chứng nhận (062), nhãn câu hỏi (012, 016),
      // chủ đề lấy từ code (chặng tình huống, bài Sa hình, loại câu tự sinh, màn chơi)
      const mig = (f: string) => readFileSync(`supabase/migrations/${f}`, "utf8");
      const tiers = mig("050_badge_topics_rank.sql");
      const fam = mig("062_activity_submissions.sql");
      const famDefaults = fam.slice(fam.indexOf("badge_family_defaults()"), fam.indexOf("]$d$"));
      const tags = [mig("012_contest_foundation.sql"), mig("016_contest_bo600.sql")].flatMap((t) =>
        [...t.matchAll(/^ {2}\('[a-z0-9-]+', '([^']+)', (?:true|false), \d+\)/gm)].map((m) => m[1]),
      );
      const code = codeTopicNames();
      const api = readFileSync("src/lib/badgeApi.ts", "utf8");
      return [
        ...[...tiers.matchAll(/"name":"([^"]+)","min_points"/g)].map((m) => m[1]),
        ...[...tiers.matchAll(/"cert_text":"([^"]+)"/g)].map((m) => m[1]),
        ...[...famDefaults.matchAll(/"name":"([^"]+)"/g)].map((m) => m[1]),
        ...[...famDefaults.matchAll(/"certs":\[([^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])),
        fam.match(/'reporter', 'diem-nguy-hiem', '([^']+)'/)![1],
        ...tags,
        ...Object.values(code.stage),
        ...Object.values(code.drill),
        ...Object.values(code.kind).map((k) => k.name),
        ...LEVELS.map((l) => l.title),
        "Góc nhìn đa tình huống", // màn trong database (069), không có trong LEVELS
        ...Object.values(TOPIC_UNIT).flatMap((u) => u.map(unitText)),
        ...["badge_me", "badge_catalog"].map((f) => api.match(new RegExp(`rpc\\("${f}"\\);\\s*if \\(error\\) throw badgeError\\(error, "([^"]+)"\\)`))![1]),
        api.match(/new ApiError\("([^"]+)", "needs_migration"\)/)![1],
      ];
    },
  },
  hoSo: {
    dicts: { en: hoSoEn, zh: hoSoZh, ja: hoSoJa, ko: hoSoKo },
    files: ["src/pages/Profile.tsx", "src/lib/avatars.tsx", "src/components/UnitPickers.tsx"],
    content: () => {
      // câu báo lỗi / thông báo lưu trong biến rồi dịch lúc hiển thị (setError("…"), text: "…", câu dự phòng), việc còn thiếu
      // để lưu điểm (saveBlockers), lỗi máy chủ (accountApi, api), lỗi kiểm tra ô nhập (schemas), tên ảnh đại diện
      const page = readFileSync("src/pages/Profile.tsx", "utf8");
      const acc = readFileSync("src/lib/accountApi.ts", "utf8").replace(/\r\n/g, "\n");
      const api = readFileSync("src/lib/api.ts", "utf8");
      const schemas = readFileSync("src/lib/schemas.ts", "utf8").replace(/\r\n/g, "\n");
      const vi = /[à-ỹđĐÀ-Ỹ]/;
      const quoted = (src: string) => [...src.matchAll(/"([^"\n]+)"/g)].map((m) => m[1]).filter((q) => vi.test(q));
      const blockers = acc.slice(acc.indexOf("export function saveBlockers"));
      return [
        ...quoted(page.replace(/tx\("[^"]+"/g, "")),
        ...quoted(blockers.slice(0, blockers.indexOf("\n}\n"))),
        ...ACCOUNT_MESSAGES.map(([, m]) => m),
        ...Object.values(CONSENT_ERRORS),
        acc.match(/new ApiError\("([^"]+)", "needs_migration"\)/)![1],
        acc.match(/hit \? hit\[1\] : "([^"]+)"/)![1],
        acc.match(/CONSENT_ERRORS\[code\] \?\? "([^"]+)"/)![1],
        ...["invalid_code", "delete_failed", "provinces_failed"].map((c) => api.match(new RegExp(`"([^"]+)", "${c}"\\)`))![1]),
        ...quoted(schemas.slice(schemas.indexOf("export const displayNameSchema"), schemas.indexOf("export const schoolCodeSchema"))),
        schemas.match(/\?\? "([^"]+)";\n\}/)![1],
        ...AVATARS.map((a) => a.label),
      ];
    },
  },
  choi: {
    dicts: { en: choiEn, zh: choiZh, ja: choiJa, ko: choiKo },
    files: CHOI_FILES,
    content: () => {
      // cấu hình 3 màn (tên, bài học, cách chơi, câu hỏi, lỗi), câu viết trong biến ở các tệp màn chơi (bảng chữ, câu báo),
      // tình huống của CẢ 6 loại xe lớn (tên xe → {xe}/{Xe}), tên xe, chế độ lái, mức đồ hoạ, vùng mù, lỗi bắt đầu/lưu điểm
      const vi = VI;
      const api = readFileSync("src/lib/api.ts", "utf8");
      const heavy: string[] = [];
      for (const id of LEVEL_HEAVY_IDS) {
        setHeavy(id);
        const name = HEAVY[id].name;
        for (const s of strings([scenarioDrafts(), roundDrafts()])) if (vi.test(s)) heavy.push(heavyTemplate(s, name));
      }
      setHeavy(DEFAULT_HEAVY);
      return [
        ...strings([LEVELS, GOC_LEVEL]).filter((s) => vi.test(s)),
        ...CHOI_FILES.flatMap((f) => quoted(code(f))),
        ...heavy,
        ...LEVEL_HEAVY_IDS.map((id) => HEAVY[id].name),
        ...DRIVE_MODES.flatMap((m) => [m.title, m.kind, m.desc, m.cta]),
        ...Object.values(QUALITY).map((q) => q.label),
        ...Object.values(ZONE_INFO).map((z) => z.name),
        "Góc nhìn tài xế",
        "Thử thách mới",
        "Sau", // nút góc nhìn nhanh (không dấu nên bộ lọc câu tiếng Việt bỏ sót)
        api.match(/new ApiError\("([^"]+)", "demo_mode"\)/)![1],
        ...quoted(api.slice(api.indexOf("rate limited"), api.indexOf("REJECT_MESSAGES[reason] ??") + 80)),
      ];
    },
  },
  gocNhin: {
    dicts: { en: gocNhinEn, zh: gocNhinZh, ja: gocNhinJa, ko: gocNhinKo },
    files: GOC_FILES,
    content: () => [
      // 8 tình huống (tên, lời dẫn, tên người đi đường, giải thích, lời khuyên), bảng chữ trong các tệp, kênh nhìn, tên xe lớn
      ...strings(SCENARIOS_IT_XE).filter((s) => VI.test(s)),
      ...GOC_FILES.flatMap((f) => quoted(code(f))),
      // kênh nhìn CHANNEL_TEXT của màn Ngồi ghế tài xế (đọc từ mã – không nhập tệp React/Three vào test)
      ...quoted(readFileSync("src/game/levels/ghe-tai-xe/Game.tsx", "utf8").match(/CHANNEL_TEXT[^{]*\{([^}]+)\}/)![1]),
      ...LEVEL_HEAVY_IDS.map((id) => HEAVY[id].name),
    ],
  },
  tinhHuong: {
    dicts: { en: tinhHuongEn, zh: tinhHuongZh, ja: tinhHuongJa, ko: tinhHuongKo },
    files: SIT_FILES,
    content: () => [
      // 34 tình huống trong code (database sit_catalog trùng khớp – kiểm 10/12/2026): tên, lời dẫn, câu hỏi, lựa chọn,
      // giải thích, bài học, ý chính đoạn luật, kỹ năng, nhãn xe trên cảnh, dòng nhắc âm thanh; tên chặng; phụ lục QCVN 41
      ...strings(SITUATIONS).filter((s) => VI.test(s)),
      ...strings(SIT_STAGES),
      ...Object.values(APPENDIX),
      "Em",
      ...SIT_FILES.flatMap((f) => quoted(code(f))),
    ],
  },
  saHinh: {
    dicts: { en: saHinhEn, zh: saHinhZh, ja: saHinhJa, ko: saHinhKo },
    files: SA_FILES,
    content: () => [
      // bảng lỗi (tên lỗi, lời giải thích, mục phụ lục – tên văn bản giữ nguyên); chữ trong dữ liệu sân, mức hỗ trợ, chất lượng hình, trailer,
      // phím / tay cầm, câu báo lỗi phòng thi; câu trong ngoặc kép ở các tệp giao diện (kể cả câu dịch bằng T(…) trong vòng lặp màn chơi)
      ...Object.values(FAULTS).flatMap((d) => [d.title, d.text, ...(d.basis.article ? [d.basis.article] : [])]),
      ...[...SA_FILES, ...SA_DATA].flatMap((f) => quoted(code(f))),
      // câu dịch trong vòng lặp màn chơi: T("…") (đọc bản dịch mới nhất qua ref)
      ...SA_FILES.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bT\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`) as string)),
    ],
  },
  laiXe: {
    dicts: { en: laiXeEn, zh: laiXeZh, ja: laiXeJa, ko: laiXeKo },
    files: LAI_FILES,
    content: () => [
      // lời nhắc lỗi chế độ lái (tên, lời giải thích, tên văn bản căn cứ – nguyên văn luật giữ tiếng Việt), 4 loại xe hai bánh,
      // câu trong ngoặc kép ở các tệp (thông báo nổi, tên tình huống, nhãn chất lượng hình), điều / khoản / điểm của dòng "Căn cứ"
      ...Object.values(FEEDBACK).flatMap((f) =>
        f ? [f.title, f.text, ...(f.basis?.document ? [f.basis.document] : []), ...(f.basis?.issuer ? [f.basis.issuer] : [])] : [],
      ),
      ...RIDERS.flatMap((r) => [r.name, r.group, r.desc, ...r.tips]),
      ...[...LAI_FILES, ...LAI_DATA].flatMap((f) => quoted(code(f))),
      "Điều {n}",
      "khoản {n}",
      "điểm {x}",
      "Cao", // nhãn chất lượng hình không dấu – bộ lọc câu tiếng Việt bỏ sót
    ],
  },
  thiDau: {
    dicts: { en: thiDauEn, zh: thiDauZh, ja: thiDauJa, ko: thiDauKo },
    files: THI_FILES,
    content: () => [
      // tên 4 phần thi, câu báo lỗi vào phòng / gửi đáp án / máy chủ (contestRoomsApi), câu trong ngoặc kép ở các trang
      ...Object.values(PART_LABELS),
      "Thao tác chưa thành công.",
      ...[...code("src/lib/contestRoomsApi.ts").matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`) as string).filter((q) => VI.test(q)),
      ...THI_FILES.flatMap((f) => quoted(code(f))),
    ],
  },
  kienThuc: {
    dicts: { en: kienThucEn, zh: kienThucZh, ja: kienThucJa, ko: kienThucKo },
    files: KIEN_FILES,
    content: () => [
      // 6 bài học (tiêu đề, ý ghi nhớ, thẻ lật, câu hỏi, tên nguồn) – mã biển / kiểu hình / mã tình huống không phải câu tiếng Việt;
      // câu trong ngoặc kép ở các tệp (nhóm biển, các bước đội mũ, màu đèn, bài tập chọn làn, khối mô phỏng)
      ...strings(LESSONS).filter((s) => VI.test(s)),
      ...KIEN_FILES.flatMap((f) => quoted(code(f))),
    ],
  },
  hoatDong: {
    dicts: { en: hoatDongEn, zh: hoatDongZh, ja: hoatDongJa, ko: hoatDongKo },
    files: HOAT_FILES,
    content: () => [
      // nhãn trong bảng (loại nội dung, biểu cảm, lý do báo cáo, trạng thái bài), câu báo lỗi lưu trong biến; chủ dự án (chân trang)
      ...HOAT_FILES.flatMap((f) => quoted(code(f))),
      ...HOAT_MESSAGES.flatMap((f) => quoted(code(f))),
      SITE.owner,
      // danh mục và nhãn tạo sẵn ở SQL 055/056 (tên quản trị viên thêm sau giữ tiếng Việt)
      ...["Tin hoạt động", "Câu chuyện học sinh", "Góc thầy cô", "Điểm mù xe lớn", "Cổng trường", "Thi đấu", "Mũ bảo hiểm", "Biển báo", "Buổi trải nghiệm"],
    ],
  },
  khaoSat: {
    dicts: { en: khaoSatEn, zh: khaoSatZh, ja: khaoSatJa, ko: khaoSatKo },
    files: KHAO_FILES,
    content: () => [
      // câu hỏi + lựa chọn do máy chủ gửi (SQL 065), lời giải/chủ đề (eval/questions.ts), khuyến cáo CSGT trích trong lời giải,
      // câu báo lỗi (lib/evalApi.ts), nhãn giai đoạn trong bảng
      ...evalSqlTexts(),
      ...strings(EVAL_EXPLAIN).filter((x) => VI.test(x)),
      CSGT_HCM_QUOTE,
      ...quoted(code("src/lib/evalApi.ts")),
      ...KHAO_FILES.flatMap((f) => quoted(code(f))),
    ],
  },
  giaoVien: {
    dicts: { en: giaoVienEn, zh: giaoVienZh, ja: giaoVienJa, ko: giaoVienKo },
    files: GV_FILES,
    content: () => {
      const sc = readFileSync("src/lib/schemas.ts", "utf8");
      const part = (a: string, b: string) => quoted(sc.slice(sc.indexOf(a), sc.indexOf(b)));
      return [
        // tên lỗi thường gặp (bảng lớp), câu báo lỗi kiểm tra tên lớp / mật khẩu / địa chỉ / điện thoại trường; câu trong ngoặc kép ở các tệp
        ...Object.values(MISTAKE_TITLES),
        ...part("export const classNameSchema", "export const certificateNameSchema"),
        ...part("export const studentPasswordSchema", "export const staffPasswordSchema"),
        ...part("export const schoolAddressSchema", "export const verifyCodeSchema"),
        ...GV_FILES.flatMap((f) => quoted(code(f))),
      ];
    },
  },
  thiDauGv: {
    dicts: { en: thiDauGvEn, zh: thiDauGvZh, ja: thiDauGvJa, ko: thiDauGvKo },
    files: THI_GV_FILES,
    content: () => [
      // tên phần thi, loại câu, màu đội; câu báo lỗi máy chủ (contestRoomsApi, contestSetsApi) dịch lúc hiển thị; câu trong ngoặc kép ở các tệp
      ...Object.values(PART_LABELS),
      ...Object.values(KIND_LABELS),
      ...Object.values(TEAM_STYLES).map((t) => t.label),
      "Thao tác chưa thành công.",
      ...["src/lib/contestRoomsApi.ts", ...THI_GV_FILES].flatMap((f) =>
        [...code(f).matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`) as string).filter((q) => VI.test(q)),
      ),
    ],
  },
  seo: {
    dicts: { en: seoEn, zh: seoZh, ja: seoJa, ko: seoKo },
    files: ["src/seo/pages.ts", "src/seo/meta.ts", "src/seo/contentMeta.ts"],
    content: () => [
      // tiêu đề (bỏ đuôi " | Giao Thông Học Đường") + mô tả các trang cố định; câu trong ngoặc kép (đường dẫn mục, kết quả tình huống)
      ...Object.values(STATIC_META).flatMap((m) => [m.title.replace(/ \| Giao Thông Học Đường$/, ""), m.description]),
      ...["src/seo/pages.ts", "src/seo/meta.ts", "src/seo/contentMeta.ts"].flatMap((f) => quoted(code(f))),
    ],
  },
  trangPhu: {
    dicts: { en: trangPhuEn, zh: trangPhuZh, ja: trangPhuJa, ko: trangPhuKo },
    files: PHU_FILES,
    content: () => {
      const acc = readFileSync("src/lib/accountApi.ts", "utf8");
      return [
        // Hỏi – đáp (câu hỏi, câu trả lời, tên liên kết), nguồn bài học ở trang Nguồn
        ...strings(FAQ).filter((s) => VI.test(s)),
        ...strings([...LESSONS.flatMap((l) => l.sources), RULES_SOURCE]).filter((s) => VI.test(s)),
        // câu trong ngoặc kép (tài nguyên, câu báo lỗi lưu trong biến – dịch lúc hiển thị); bỏ phép thử tên mặc định "Học sinh "
        ...PHU_FILES.flatMap((f) => quoted(code(f))).filter((s) => s !== "Học sinh "),
        // lỗi máy chủ trang Bố mẹ xác nhận, lỗi ô nhập mật khẩu / biệt danh
        // trang Nguồn: chú thích ảnh minh hoạ, tên tệp âm thanh, giấy phép tiếng Việt (tên tác giả, ghi chú chỉnh sửa giữ nguyên văn)
        ...SAMPLE_IMAGES.flatMap((i) => [i.caption, i.license]).filter((s) => VI.test(s)),
        ...BUILTIN_SOUNDS.map((b) => b.name).filter((s) => VI.test(s)),
        ...Object.values(CONSENT_ERRORS),
        acc.match(/CONSENT_ERRORS\[code\] \?\? "([^"]+)"/)![1],
        ...(() => {
          const sc = code("src/lib/schemas.ts");
          return [
            ...quoted(sc.slice(sc.indexOf("export const displayNameSchema"), sc.indexOf("export const classNameSchema"))),
            ...quoted(sc.slice(sc.indexOf("export const studentPasswordSchema"), sc.indexOf("export const schoolCodeSchema"))),
          ];
        })(),
      ];
    },
  },
};

/** Mọi câu khu vực cần dịch. */
export function requiredKeys(area: Area): string[] {
  const a = AREAS[area];
  return [...new Set([...a.content(), ...literals(a.files)])];
}
