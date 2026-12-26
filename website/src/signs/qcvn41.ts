// BIỂN BÁO THEO QCVN 41:2024/BGTVT dùng trong cảnh tình huống (chủ yếu là biển có trong bộ 600 câu, Chương V).
// Tên biển và ý nghĩa CHÉP TỪ ẢNH TRANG Phụ lục B–E của tệp QCVN41_2024_BGTVT_921296.pdf (người dùng cung cấp; trang =
// số trang PDF) – không viết từ trí nhớ. Trạng thái: Claude chép 30/10/2026, CHỜ thầy cô đối chiếu (nhập kho căn cứ).
// Test qcvn41.test.ts so từng câu với chữ OCR của đúng trang (gần đúng – bắt lỗi chép nhầm trang / sai chữ lớn).
// Hình vẽ: draw.ts theo Điều 11 (nhóm, hình dạng, màu) + Bảng 1 (kích thước hệ số 1).

export type SignGroup = "cam" | "nguy-hiem" | "hieu-lenh" | "chi-dan";

export interface Qcvn41Sign {
  code: string;
  /** Tên biển (nguyên văn trong tiêu đề mục của Phụ lục). */
  name: string;
  group: SignGroup;
  /** Trang PDF có tiêu đề + hình biển. */
  page: number;
  /** Câu ý nghĩa / cách chấp hành (nguyên văn, chọn câu liên quan tới người điều khiển xe). */
  meaning?: readonly string[];
}

export const GROUP_NAMES: Record<SignGroup, string> = {
  cam: "Biển báo cấm",
  "nguy-hiem": "Biển báo nguy hiểm và cảnh báo",
  "hieu-lenh": "Biển hiệu lệnh",
  "chi-dan": "Biển chỉ dẫn",
};

const S = <T extends Qcvn41Sign>(x: T) => x;

export const QCVN41 = {
  // ── Biển báo cấm (Phụ lục B) ────────────────────────────────────────────────────────────────────────────────
  "P.101": S({ code: "P.101", name: "Đường cấm", group: "cam", page: 80 }),
  "P.102": S({
    code: "P.102",
    name: "Cấm đi ngược chiều",
    group: "cam",
    page: 80,
    meaning: [
      'Để báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định, đặt biển số P.102 "Cấm đi ngược chiều". Người đi bộ được phép đi trên vỉa hè hoặc lề đường.',
    ],
  }),
  "P.123a": S({
    code: "P.123a",
    name: "Cấm rẽ trái",
    group: "cam",
    page: 87,
    meaning: ["Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định."],
  }),
  "P.123b": S({
    code: "P.123b",
    name: "Cấm rẽ phải",
    group: "cam",
    page: 87,
    meaning: ["Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định."],
  }),
  "P.124a": S({ code: "P.124a", name: "Cấm quay đầu xe", group: "cam", page: 87 }),
  "P.130": S({ code: "P.130", name: "Cấm dừng xe và đỗ xe", group: "cam", page: 93 }),
  "P.131a": S({ code: "P.131a", name: "Cấm đỗ xe", group: "cam", page: 94 }),
  "P.132": S({
    code: "P.132",
    name: "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp",
    group: "cam",
    page: 94,
    meaning: [
      "Biển có hiệu lực đối với các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định khi đi vào các đoạn đường hẹp có đặt biển số P.132 và trên hướng ngược lại đang có các loại xe cơ giới đi tới thì phải dừng lại ở vị trí thích hợp để nhường đường.",
    ],
  }),
  // ── Biển báo nguy hiểm và cảnh báo (Phụ lục C) ─────────────────────────────────────────────────────────────
  "W.201a": S({
    code: "W.201a",
    name: "Chỗ ngoặt nguy hiểm",
    group: "nguy-hiem",
    page: 98,
    meaning: ["- Biển số W.201a chỗ ngoặt nguy hiểm vòng bên trái;"],
  }),
  "W.201b": S({
    code: "W.201b",
    name: "Chỗ ngoặt nguy hiểm",
    group: "nguy-hiem",
    page: 98,
    meaning: ["- Biển số W.201b chỗ ngoặt nguy hiểm vòng bên phải."],
  }),
  "W.203b": S({
    code: "W.203b",
    name: "Đường bị thu hẹp",
    group: "nguy-hiem",
    page: 99,
    meaning: [
      "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị thu hẹp phải nhường đường cho xe đi ngược chiều.",
    ],
  }),
  "W.203c": S({
    code: "W.203c",
    name: "Đường bị thu hẹp",
    group: "nguy-hiem",
    page: 99,
    meaning: [
      "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị thu hẹp phải nhường đường cho xe đi ngược chiều.",
    ],
  }),
  "W.204": S({ code: "W.204", name: "Đường hai chiều", group: "nguy-hiem", page: 100 }),
  "W.205a": S({ code: "W.205a", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.205b": S({ code: "W.205b", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.205c": S({ code: "W.205c", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.205d": S({ code: "W.205d", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.207b": S({ code: "W.207b", name: "Giao nhau với đường không ưu tiên (đường nhánh)", group: "nguy-hiem", page: 100 }),
  "W.207c": S({ code: "W.207c", name: "Giao nhau với đường không ưu tiên (đường nhánh)", group: "nguy-hiem", page: 100 }),
  "W.208": S({
    code: "W.208",
    name: "Giao nhau với đường ưu tiên (đường chính)",
    group: "nguy-hiem",
    page: 102,
    meaning: [
      "Các xe đi trên đường có đặt biển số W.208 phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau (trừ các loại xe được quyền ưu tiên theo quy định).",
    ],
  }),
  "W.209": S({ code: "W.209", name: "Giao nhau có tín hiệu đèn", group: "nguy-hiem", page: 102 }),
  "W.224": S({
    code: "W.224",
    name: "Đường người đi bộ cắt ngang",
    group: "nguy-hiem",
    page: 107,
    meaning: ["Gặp biển này các xe phải giảm tốc độ, nhường ưu tiên cho người đi bộ và chỉ được chạy xe khi không gây nguy hiểm cho người đi bộ."],
  }),
  "W.225": S({
    code: "W.225",
    name: "Trẻ em",
    group: "nguy-hiem",
    page: 107,
    meaning: ["Gặp biển này, người tham gia giao thông phải đi chậm và thận trọng đề phòng khả năng xuất hiện và di chuyển bất ngờ của trẻ em trên mặt đường."],
  }),
  // ── Biển hiệu lệnh (Phụ lục D) ─────────────────────────────────────────────────────────────────────────────
  "R.122": S({
    code: "R.122",
    name: "Dừng lại",
    group: "hieu-lenh",
    page: 115,
    meaning: [
      "Biển có hiệu lực buộc các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định dừng lại trước biển hoặc trước vạch ngang đường và chỉ được phép đi khi thấy các tín hiệu (do người điều khiển giao thông hoặc đèn cờ) cho phép đi. Trong trường hợp trên đường không đặt tín hiệu đèn cờ, không có người điều khiển giao thông hoặc các tín hiệu đèn không bật sáng thì người tham gia giao thông chỉ được phép đi khi trên đường không còn nguy cơ mất an toàn giao thông.",
    ],
  }),
  "R.301a": S({ code: "R.301a", name: "Hướng đi phải theo", group: "hieu-lenh", page: 115, meaning: ["- Biển số R.301a: các xe chỉ được đi thẳng;"] }),
  "R.301d": S({ code: "R.301d", name: "Hướng đi phải theo", group: "hieu-lenh", page: 115, meaning: ["- Biển số R.301d: các xe chỉ được rẽ phải;"] }),
  "R.301e": S({ code: "R.301e", name: "Hướng đi phải theo", group: "hieu-lenh", page: 115, meaning: ["- Biển số R.301e: các xe chỉ được rẽ trái;"] }),
  // ── Biển chỉ dẫn (Phụ lục E) ───────────────────────────────────────────────────────────────────────────────
  "I.401": S({
    code: "I.401",
    name: "Bắt đầu đường ưu tiên",
    group: "chi-dan",
    page: 130,
    meaning: [
      "Trên đoạn đường này, phương tiện được quyền ưu tiên đi qua nơi giao nhau không có điều khiển giao thông. Phương tiện trên đường khác nhập vào hay cắt ngang qua phải nhường đường (trừ các xe được quyền ưu tiên theo quy định).",
    ],
  }),
  "I.402": S({ code: "I.402", name: "Hết đoạn đường ưu tiên", group: "chi-dan", page: 130 }),
  "I.406": S({ code: "I.406", name: "Được ưu tiên qua đường hẹp", group: "chi-dan", page: 131 }),
  "I.407a": S({ code: "I.407a", name: "Đường một chiều", group: "chi-dan", page: 131 }),
  // Thêm cho Thoát Điểm Mù (17/12/2026) – chép từ chữ OCR trang 132 (mục E.8), CHỜ thầy cô đối chiếu ảnh trang
  "I.408": S({
    code: "I.408",
    name: "Nơi đỗ xe",
    group: "chi-dan",
    page: 132,
    meaning: ['Để chỉ dẫn những nơi được phép đỗ xe; những bãi đỗ xe; bến xe; v.v., đặt biển số I.408 "Nơi đỗ xe".'],
  }),

  // ── Thêm cho chế độ "Con đường đến trường" – Claude chép từ ảnh trang 02/11/2026, CHỜ thầy cô đối chiếu ─────────
  "P.110a": S({
    code: "P.110a",
    name: "Cấm xe đạp",
    group: "cam",
    page: 83,
    meaning: ['Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.'],
  }),
  // ── Biển cấm theo loại xe (chế độ "Nhận biết các loại xe") – Claude chép từ ảnh trang 80–84, 03/11/2026, chờ đối chiếu ──
  "P.103a": S({
    code: "P.103a",
    name: "Cấm xe ô tô",
    group: "cam",
    page: 80,
    meaning: [
      'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".',
    ],
  }),
  "P.104": S({
    code: "P.104",
    name: "Cấm xe máy",
    group: "cam",
    page: 81,
    meaning: [
      'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.',
    ],
  }),
  "P.105": S({
    code: "P.105",
    name: "Cấm xe ô tô và xe máy",
    group: "cam",
    page: 81,
    meaning: ['Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".'],
  }),
  "P.106a": S({
    code: "P.106a",
    name: "Cấm xe ô tô tải",
    group: "cam",
    page: 81,
    meaning: [
      'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.',
    ],
  }),
  "P.107": S({
    code: "P.107",
    name: "Cấm xe ô tô khách và xe ô tô tải",
    group: "cam",
    page: 82,
    meaning: [
      'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".',
    ],
  }),
  "P.107a": S({
    code: "P.107a",
    name: "Cấm xe ô tô khách",
    group: "cam",
    page: 82,
    meaning: ["Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt."],
  }),
  "P.108a": S({
    code: "P.108a",
    name: "Cấm xe sơ-mi rơ-moóc",
    group: "cam",
    page: 83,
    meaning: [
      'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".',
    ],
  }),
  "P.111a": S({
    code: "P.111a",
    name: "Cấm xe gắn máy",
    group: "cam",
    page: 84,
    meaning: ['Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.'],
  }),
  "P.111d": S({
    code: "P.111d",
    name: "Cấm xe ba bánh loại không có động cơ",
    group: "cam",
    page: 84,
    meaning: [
      'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".',
    ],
  }),
  "P.112": S({
    code: "P.112",
    name: "Cấm người đi bộ",
    group: "cam",
    page: 84,
    meaning: ['Để báo đường cấm người đi bộ qua lại, đặt biển số P.112 "Cấm người đi bộ".'],
  }),
  "W.206": S({
    code: "W.206",
    name: "Giao nhau chạy theo vòng xuyến",
    group: "nguy-hiem",
    page: 100,
    meaning: [
      'Để báo trước nơi giao nhau có bố trí đảo an toàn ở giữa nút giao, các loại xe qua nút giao phải đi vòng xuyến quanh đảo an toàn theo chiều mũi tên, đặt biển số W.206 "Giao nhau chạy theo vòng xuyến".',
    ],
  }),
  "W.210": S({
    code: "W.210",
    name: "Giao nhau với đường sắt có rào chắn",
    group: "nguy-hiem",
    page: 102,
    meaning: [
      'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn (cần chắn hoặc giàn chắn), đặt biển số W.210 "Giao nhau với đường sắt có rào chắn".',
    ],
  }),
  "W.211": S({
    code: "W.211",
    name: "Giao nhau với đường sắt không có rào chắn",
    group: "nguy-hiem",
    page: 103,
    meaning: [
      'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người điều khiển giao thông, đặt biển số W.211 "Giao nhau với đường sắt không có rào chắn".',
    ],
  }),
  "W.212": S({
    code: "W.212",
    name: "Cầu hẹp",
    group: "nguy-hiem",
    page: 103,
    meaning: [
      'Để báo trước sắp đến cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.',
    ],
  }),
  "W.216a": S({
    code: "W.216a",
    name: "Đường ngầm",
    group: "nguy-hiem",
    page: 104,
    meaning: [
      'Để báo trước những vị trí có đường ngầm (đường tràn) phải đặt biển số W.216a "Đường ngầm".',
      "Đường ngầm là những đoạn đường vượt qua sông, suối, khe cạn mà nước có thể chảy tràn qua thường xuyên hoặc khi có lũ.",
    ],
  }),
  "W.216b": S({
    code: "W.216b",
    name: "Đường ngầm có nguy cơ lũ quét",
    group: "nguy-hiem",
    page: 104,
    meaning: ["Trường hợp đường ngầm thường xuyên có lũ quét phải đặt biển số W.216b “Đường ngầm có nguy cơ lũ quét”."],
  }),
  "W.217": S({
    code: "W.217",
    name: "Bến phà",
    group: "nguy-hiem",
    page: 104,
    meaning: ['Để báo trước sắp đến bến phà, phải đặt biển số W.217 "Bến phà". Người tham gia giao thông phải tuân theo nội quy bến phà.'],
  }),
  "W.219": S({
    code: "W.219",
    name: "Dốc xuống nguy hiểm",
    group: "nguy-hiem",
    page: 105,
    meaning: ['Để báo trước sắp tới đoạn đường xuống dốc nguy hiểm, đặt biển số W.219 "Dốc xuống nguy hiểm".'],
  }),
  "W.220": S({
    code: "W.220",
    name: "Dốc lên nguy hiểm",
    group: "nguy-hiem",
    page: 105,
    meaning: ['Để báo trước sắp tới đoạn đường lên dốc nguy hiểm, đặt biển số W.220 "Dốc lên nguy hiểm".'],
  }),
  "W.221a": S({
    code: "W.221a",
    name: "Đường lồi lõm",
    group: "nguy-hiem",
    page: 106,
    meaning: [
      '- Biển số W.221a "Đường lồi lõm" đặt trong trường hợp đường đang tốt, xe chạy nhanh lại đột ngột chuyển sang những đoạn lồi lõm, gập ghềnh, ổ gà, lượn sóng;',
    ],
  }),
  "W.222a": S({
    code: "W.222a",
    name: "Đường trơn",
    group: "nguy-hiem",
    page: 106,
    meaning: [
      'Để báo trước sắp tới đoạn đường có thể xảy ra trơn trượt đặc biệt là khi thời tiết xấu, mưa phùn, đặt biển số W.222a báo hiệu "Đường trơn". Khi gặp biển này, tốc độ xe chạy phải giảm phù hợp và người tham gia giao thông phải thận trọng.',
    ],
  }),
  "W.226": S({
    code: "W.226",
    name: "Đường người đi xe đạp cắt ngang",
    group: "nguy-hiem",
    page: 108,
    meaning: [
      'Để báo trước là gần tới vị trí thường có người đi xe đạp từ những đường nhỏ cắt ngang qua hoặc từ đường dành cho xe đạp đi nhập vào đường ô tô, đặt biển số W.226 "Đường người đi xe đạp cắt ngang".',
    ],
  }),
  "W.227": S({
    code: "W.227",
    name: "Công trường",
    group: "nguy-hiem",
    page: 108,
    meaning: [
      'Để báo trước gần tới đoạn đường đang tiến hành thi công sửa chữa, cải tạo, nâng cấp có người và máy móc đang làm việc trên mặt đường, đặt biển số W.227 báo hiệu "Công trường". Khi gặp biển báo này tốc độ xe chạy phải giảm cho thích hợp, không gây nguy hiểm cho người và máy móc trên đoạn đường đó.',
    ],
  }),
  "W.228a": S({
    code: "W.228a",
    name: "Đá lở",
    group: "nguy-hiem",
    page: 108,
    meaning: [
      "Gặp biển này, người tham gia giao thông phải chú ý; đặc biệt khi thời tiết xấu, hạn chế tầm nhìn, không dừng hay đỗ xe trong khu vực đá lở sau những trận mưa lớn.",
    ],
  }),
  "W.228b": S({
    code: "W.228b",
    name: "Đá lở",
    group: "nguy-hiem",
    page: 108,
    meaning: [
      "Gặp biển này, người tham gia giao thông phải chú ý; đặc biệt khi thời tiết xấu, hạn chế tầm nhìn, không dừng hay đỗ xe trong khu vực đá lở sau những trận mưa lớn.",
    ],
  }),
  "W.228d": S({
    code: "W.228d",
    name: "Nền đường yếu",
    group: "nguy-hiem",
    page: 108,
    meaning: [
      'Để cảnh báo những đoạn nền đường yếu, đoạn đường đang theo dõi lún mà việc vận hành xe ở tốc độ cao có thể gây nguy hiểm, đặt biển số W.228d "Nền đường yếu". Lái xe cần chú ý giảm tốc độ hợp lý.',
    ],
  }),
  "W.230": S({
    code: "W.230",
    name: "Gia súc",
    group: "nguy-hiem",
    page: 109,
    meaning: [
      'Để báo trước gần tới đoạn đường thường có gia súc thả rông hoặc lùa qua ngang đường, đường ở vùng đồng cỏ của nông trường chăn nuôi, vùng thảo nguyên ..., đặt biển số W.230 "Gia súc". Người tham gia giao thông có trách nhiệm đi chậm, quan sát và dừng lại bảo đảm cho gia súc có thể qua đường không bị nguy hiểm.',
    ],
  }),
  "R.302a": S({
    code: "R.302a",
    name: "Hướng phải đi vòng chướng ngại vật",
    group: "hieu-lenh",
    page: 117,
    meaning: ["Biển có hiệu lực bắt buộc các loại xe phải đi vòng chướng ngại vật theo hướng mũi tên chỉ."],
  }),
  "R.303": S({
    code: "R.303",
    name: "Nơi giao nhau chạy theo vòng xuyến",
    group: "hieu-lenh",
    page: 117,
    meaning: ["Biển có hiệu lực bắt buộc các loại xe muốn chuyển hướng phải chạy vòng theo đảo an toàn theo hướng mũi tên."],
  }),
  "R.305": S({
    code: "R.305",
    name: "Đường dành cho người đi bộ",
    group: "hieu-lenh",
    page: 118,
    meaning: [
      'Để báo đường dành cho người đi bộ, đặt biển số R.305 "Đường dành cho người đi bộ".',
      "Các loại xe cơ giới và thô sơ (trừ xe đạp và xe lăn dành cho người khuyết tật), kể cả các xe được ưu tiên theo quy định không được phép đi vào trên đường đã đặt biển này, trừ trường hợp đi cắt ngang qua nhưng phải đảm bảo tuyệt đối an toàn cho người đi bộ.",
    ],
  }),
  "R.420": S({
    code: "R.420",
    name: "Bắt đầu khu đông dân cư",
    group: "hieu-lenh",
    page: 127,
    meaning: ["Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư."],
  }),
  "R.421": S({
    code: "R.421",
    name: "Hết khu đông dân cư",
    group: "hieu-lenh",
    page: 127,
    meaning: [
      "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư đã hết hiệu lực.",
    ],
  }),
  "I.423a": S({
    code: "I.423a",
    name: "Vị trí người đi bộ sang ngang",
    group: "chi-dan",
    page: 137,
    meaning: ["Gặp biển này người tham gia giao thông phải điều khiển xe chạy chậm, chú ý quan sát, ưu tiên cho người đi bộ sang ngang."],
  }),
  "I.424a": S({
    code: "I.424a",
    name: "Cầu vượt qua đường cho người đi bộ",
    group: "chi-dan",
    page: 138,
    meaning: ['Để chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường, đặt biển số I.424(a,b) "Cầu vượt qua đường cho người đi bộ".'],
  }),
  "I.424c": S({
    code: "I.424c",
    name: "Hầm chui qua đường cho người đi bộ",
    group: "chi-dan",
    page: 138,
    meaning: ['Để chỉ dẫn cho người đi bộ sử dụng hầm chui qua đường, đặt biển số I.424 (c,d) "Hầm chui qua đường cho người đi bộ".'],
  }),
  "I.434a": S({
    code: "I.434a",
    name: "Bến xe buýt",
    group: "chi-dan",
    page: 142,
    meaning: ['Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".'],
  }),
} as const satisfies Record<string, Qcvn41Sign>;

export type SignCode = keyof typeof QCVN41;

export const SIGN_SOURCE = "QCVN 41:2024/BGTVT";

/** "Biển số W.208 – Giao nhau với đường ưu tiên (đường chính)" */
export function signLabel(code: SignCode): string {
  return `Biển số ${code} – ${QCVN41[code].name}`;
}

/** Phụ lục chứa ý nghĩa của nhóm biển. */
export const APPENDIX: Record<SignGroup, string> = { cam: "Phụ lục B", "nguy-hiem": "Phụ lục C", "hieu-lenh": "Phụ lục D", "chi-dan": "Phụ lục E" };

/** Các mục (không phải biển) của QCVN 41:2024 được dùng làm căn cứ – nguyên văn chép từ ảnh trang PDF (chờ đối chiếu). */
export const QCVN41_ARTICLES: Record<string, { page: number; lines: readonly string[] }> = {
  "6.4.1": {
    page: 9,
    lines: [
      "Nếu đèn có lắp đèn hình mũi tên màu xanh thì các loại phương tiện giao thông chỉ được đi khi tín hiệu mũi tên bật sáng cho phép. Tín hiệu mũi tên cho phép rẽ trái thì đồng thời cho phép quay đầu nếu không có báo hiệu cấm quay đầu khác.",
    ],
  },
  "6.4.3": {
    page: 9,
    lines: [
      "Khi tín hiệu mũi tên màu xanh được bật sáng cùng một lúc với tín hiệu đỏ hoặc vàng thì các phương tiện đi theo hướng mũi tên nhưng phải nhường đường cho các loại phương tiện đi từ các hướng khác đang được phép đi.",
    ],
  },
  "6.4.4": {
    page: 9,
    lines: [
      "Khi tín hiệu mũi tên màu đỏ được bật sáng cùng lúc với tín hiệu đèn chính màu xanh thì phương tiện không được đi theo hướng mũi tên. Những nơi bố trí mũi tên màu đỏ cần bố trí làn chờ cho các xe đi hướng đang có đèn màu đỏ.",
    ],
  },
};
