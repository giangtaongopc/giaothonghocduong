// Nội dung điểm mù theo từng loại xe lớn – dùng cho trang chủ, trang chuyên đề "Điểm mù là gì?" và bài học 6.
// QUY TẮC (như lessons.ts):
// - Không tự bịa mức phạt, số liệu tai nạn hay số điều luật.
// - Câu nào nói "luật yêu cầu…" phải có trích đoạn NGUYÊN VĂN trong `laws` (lấy từ law36.ts – tự sinh từ tệp
//   luật gốc, test law36.test.ts so khớp từng chữ).
// - Nguồn khác (nghị định, khuyến cáo, nghiên cứu) ghi trong `facts` + danh sách nguồn, `checked: null` = chờ
//   thầy cô đối chiếu.
// Kích thước xe và hình vùng mù: game/logic/bigVehicles.ts (minh hoạ).

import type { BigVehicleId } from "@/game/logic/bigVehicles";
import { ZONE_INFO, type ZoneId } from "@/game/logic/blindZone";
import type { LawKey } from "./law36";
import type { Source } from "./types";

export interface ZoneText {
  title: string;
  text: string;
  /** Lời khuyên ngắn, nối sau lời giải thích. */
  tip: string;
}

export interface LawPoint {
  key: LawKey;
  /** Ý chính nói bằng lời dễ hiểu (nguyên văn hiện ngay bên dưới). */
  gist: string;
}

export interface VehicleContent {
  id: BigVehicleId;
  /** Tên đầy đủ, tên ngắn trên nút chọn, và cách gọi trong câu ("Xem xe bồn 3D"). */
  name: string;
  short: string;
  phrase: string;
  /** Bước đầu câu chuyện 3D. */
  introTitle: string;
  intro: string;
  /** Một câu nêu điểm khác biệt (trang chủ, bảng so sánh). */
  highlight: string;
  /** Ba điều cần nhớ, thật ngắn. */
  tips: readonly string[];
  zones: Record<ZoneId, ZoneText>;
  /** Tình huống đặc trưng của loại xe (bước thứ 6 của câu chuyện 3D). zone: vùng tô đỏ trên sơ đồ dự phòng. */
  special: {
    eyebrow: string;
    title: string;
    text: string;
    zone: ZoneId | "all" | null;
    legend?: readonly { color: "primary" | "danger"; label: string }[];
  };
  summary: string;
  /** Thông tin thêm, mỗi ý ghi rõ nguồn. */
  facts?: readonly { text: string; source: string }[];
  laws: readonly LawPoint[];
}

const SAME_SIDE_TIP = "Không đi song song sát thân xe.";

export const VEHICLE_CONTENT: Record<BigVehicleId, VehicleContent> = {
  container: {
    id: "container",
    name: "Xe container",
    short: "Container",
    phrase: "xe container",
    introTitle: "Đây là một xe container",
    intro:
      "Dài khoảng 16 mét, cabin cao gần gấp đôi bạn. Tài xế ngồi bên trái, nhìn đường qua kính chắn gió và các gương chiếu hậu. Nhưng vẫn có những chỗ tài xế không thể nhìn thấy…",
    highlight: "Dài nhất, có rơ-moóc phía sau: khi rẽ, thùng xe cắt vào phía trong cua rất sâu.",
    tips: ["Không đi song song bên phải xe", "Tránh xa góc cua khi xe rẽ", "Không chen lên trước mũi xe"],
    zones: {
      FRONT: {
        title: ZONE_INFO.FRONT.name,
        text: `${ZONE_INFO.FRONT.explain} Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch; bạn chen vào khoảng trống sát mũi xe thì tài xế không thấy, hoặc cùng lắm chỉ thấy đỉnh mũ của bạn.`,
        tip: "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.",
      },
      RIGHT: {
        title: `${ZONE_INFO.RIGHT.name} – lớn nhất`,
        text: ZONE_INFO.RIGHT.explain,
        tip: "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.",
      },
      LEFT: { title: ZONE_INFO.LEFT.name, text: ZONE_INFO.LEFT.explain, tip: SAME_SIDE_TIP },
      REAR: { title: ZONE_INFO.REAR.name, text: ZONE_INFO.REAR.explain, tip: "Giữ khoảng cách, đừng bám đuôi – nhất là khi xe có thể lùi." },
    },
    special: {
      eyebrow: "Khi xe rẽ",
      title: "Thùng xe cắt vào phía trong cua",
      text: "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của đuôi thùng. Đuôi thùng đi lệch vào phía trong khá nhiều – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Hãy chờ phía sau như bạn trong hình.",
      zone: "RIGHT",
      legend: [
        { color: "primary", label: "Mũi xe" },
        { color: "danger", label: "Đuôi thùng" },
      ],
    },
    summary: "4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.",
    laws: [
      { key: "D15_K2", gist: "Trước khi rẽ, tài xế phải quan sát, giảm tốc độ, bật tín hiệu báo rẽ và chỉ rẽ khi bảo đảm an toàn." },
      { key: "D15_K3", gist: "Khi rẽ, người lái xe phải nhường đường cho người đi bộ, xe thô sơ (xe đạp điện là xe thô sơ – Điều 34) và xe đi ngược chiều." },
    ],
  },

  "xe-tai": {
    id: "xe-tai",
    name: "Xe tải thùng",
    short: "Xe tải",
    phrase: "xe tải",
    introTitle: "Đây là một xe tải thùng",
    intro:
      "Xe tải chở hàng trong phố, dài khoảng 8,6 mét. Cabin cao gần bằng xe container, thùng hàng kín che hết phía sau: tài xế chỉ nhìn được ra sau qua hai gương hai bên.",
    highlight: "Nhỏ hơn container nhưng thùng kín che hết phía sau – nguy hiểm nhất là lúc xe lùi.",
    tips: ["Xe lùi: tránh xa phía sau", "Không đứng, không cúi nhặt đồ sát đầu xe", "Không đi song song bên phải"],
    zones: {
      FRONT: {
        title: "Vùng mù phía trước",
        text: "Cabin cao, mép kính chắn gió cao hơn 2 mét: bạn đi xe đạp điện dừng ở vạch, xe tải dừng cách phía sau nên tài xế thấy bạn. Nhưng nếu bạn chen lên sát mũi xe, người bạn thấp hơn tia nhìn qua mép kính – tài xế cùng lắm chỉ thấy đỉnh mũ, rất dễ bỏ sót bạn.",
        tip: "Đừng chen lên, đừng đứng hay cúi xuống ngay trước đầu xe tải.",
      },
      RIGHT: {
        title: "Vùng mù bên phải",
        text: "Tài xế ngồi bên trái nên khó thấy sát bên phải, nhất là cạnh cửa phụ và đoạn đầu thùng hàng.",
        tip: "Không đi song song bên phải, không vượt bên phải xe tải.",
      },
      LEFT: {
        title: "Vùng mù bên trái",
        text: "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thùng hàng, là chỗ cả gương trái lẫn mắt tài xế không với tới.",
        tip: SAME_SIDE_TIP,
      },
      REAR: {
        title: "Vùng mù phía sau – rất lớn",
        text: "Thùng kín che hết phía sau. Tài xế không thể nhìn thẳng ra sau – bạn đứng sát đuôi xe là hoàn toàn bị khuất.",
        tip: "Không đứng, không đi sát sau đuôi xe tải.",
      },
    },
    special: {
      eyebrow: "Khi xe lùi",
      title: "Xe tải lùi vào cổng, vào ngõ",
      text: "Xe tải chở hàng hay lùi vào ngõ, vào cổng để giao hàng. Thấy đèn lùi màu trắng sáng, có thể nghe tiếng “tít tít”: tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế. Luật yêu cầu tài xế khi lùi phải quan sát hai bên và phía sau – nhưng bạn đừng trông chờ tài xế nhìn thấy mình.",
      zone: "REAR",
    },
    summary: "Xe tải cũng có đủ 4 vùng mù. Phía sau gần như không nhìn thấy gì – khi xe lùi, hãy tránh thật xa phía sau.",
    laws: [
      { key: "D16_K1", gist: "Khi lùi, tài xế phải quan sát hai bên và phía sau, có tín hiệu lùi và chỉ lùi khi bảo đảm an toàn." },
      { key: "D16_K2", gist: "Không được lùi xe ở nơi đường giao nhau, trên phần đường dành cho người đi bộ qua đường, nơi tầm nhìn bị che khuất…" },
    ],
  },

  "xe-tron-be-tong": {
    id: "xe-tron-be-tong",
    name: "Xe trộn bê tông",
    short: "Trộn bê tông",
    phrase: "xe trộn bê tông",
    introTitle: "Đây là một xe trộn bê tông",
    intro:
      "Còn gọi là xe bồn trộn bê tông. Thùng trộn phía sau luôn quay để bê tông không đông cứng. Xe chở đầy rất nặng, cabin rất cao, thường ra vào công trường.",
    highlight: "Cabin rất cao nên vùng mù phía trước rất dài; xe chở đầy rất nặng, khó dừng gấp.",
    tips: ["Không chen lên trước mũi xe khi chờ đèn", "Không đi song song bên phải", "Tránh xa xe ở cổng công trường"],
    zones: {
      FRONT: {
        title: "Vùng mù phía trước – rất dài",
        text: "Cabin xe trộn bê tông thường rất cao, nên chỗ tài xế không thấy trước mũi xe còn dài hơn xe container – che khuất cả một bạn đi xe đạp điện chen vào sát đầu xe. Xe dừng cách xa vạch thì tài xế mới thấy bạn đang dừng ở vạch.",
        tip: "Khi chờ đèn đỏ, dừng phía sau xe, đừng chen lên trước mũi xe.",
      },
      RIGHT: {
        title: "Vùng mù bên phải",
        text: "Kéo dài từ cửa phụ dọc theo thùng trộn. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải.",
        tip: "Không đi song song, không vượt bên phải.",
      },
      LEFT: {
        title: "Vùng mù bên trái",
        text: "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau cửa tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.",
        tip: SAME_SIDE_TIP,
      },
      REAR: {
        title: "Vùng mù phía sau",
        text: "Thùng trộn và máng đổ bê tông che kín phía sau. Ở công trường, xe hay phải lùi.",
        tip: "Tránh xa phía sau xe, nhất là gần cổng công trường.",
      },
    },
    special: {
      eyebrow: "Khi đèn chuyển xanh",
      title: "Xe lăn bánh – tài xế không thấy bạn",
      text: "Bạn chen vào khoảng trống ngay sát mũi xe trộn bê tông đang chờ đèn. Đèn chuyển xanh, xe bắt đầu lăn bánh – nhưng tài xế không nhìn thấy bạn! Xe chở đầy bê tông rất nặng nên cũng khó dừng gấp. Đừng chen lên trước mũi xe lớn: dừng phía sau, chờ xe đi rồi mới đi.",
      zone: "FRONT",
    },
    summary: "Cabin càng cao, vùng mù phía trước càng dài. Với xe trộn bê tông: không chen lên trước mũi xe, không đi sát bên phải, tránh xa phía sau.",
    facts: [
      {
        text: "Nghiên cứu ở Anh cho thấy chiều cao cabin là yếu tố chính quyết định vùng mù lớn hay nhỏ. Với xe công trình, người đứng trước đầu xe có thể bị khuất ở khoảng cách trung bình gần gấp 3 lần so với xe tải giao hàng.",
        source: "Đại học Loughborough (Anh), 2016",
      },
    ],
    laws: [
      {
        key: "D12_K3_E",
        gist: "Ở khu vực trường học, khu vực đang thi công…, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.",
      },
    ],
  },

  "xe-bon-xang-dau": {
    id: "xe-bon-xang-dau",
    name: "Xe bồn chở xăng dầu",
    short: "Bồn xăng dầu",
    phrase: "xe bồn xăng dầu",
    introTitle: "Đây là một xe bồn chở xăng dầu",
    intro:
      "Xe chở hàng nguy hiểm, dễ cháy nổ. Bồn chứa dài che kín phía sau. Khi phanh gấp hay rẽ, xăng dầu trong bồn dồn mạnh làm xe khó dừng và dễ mất thăng bằng.",
    highlight: "Chở hàng dễ cháy nổ: tránh xa, không bám đuôi, không vượt ẩu.",
    tips: ["Giữ khoảng cách, không bám đuôi", "Không vượt ẩu, không đi song song", "Không đốt lửa gần xe bồn"],
    zones: {
      FRONT: {
        title: "Vùng mù phía trước",
        text: "Cabin cao, tài xế khó thấy người và xe nhỏ ở sát trước đầu xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch.",
        tip: "Không chen lên trước mũi xe khi chờ đèn.",
      },
      RIGHT: {
        title: "Vùng mù bên phải",
        text: "Kéo dài dọc theo cửa phụ và bồn chứa. Tài xế ngồi bên trái nên khó thấy bạn ở sát bên phải.",
        tip: "Không đi song song, không vượt bên phải.",
      },
      LEFT: {
        title: "Vùng mù bên trái",
        text: "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau cửa tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.",
        tip: SAME_SIDE_TIP,
      },
      REAR: {
        title: "Vùng mù phía sau",
        text: "Bồn chứa che kín phía sau. Bám đuôi xe bồn vừa bị khuất, vừa nguy hiểm nếu xe phanh gấp.",
        tip: "Giữ khoảng cách xa phía sau.",
      },
    },
    special: {
      eyebrow: "Xe chở hàng nguy hiểm",
      title: "Nhận biết và tránh xa",
      text: "Xe chở xăng dầu có biểu trưng hàng nguy hiểm (hình thoi màu đỏ có ngọn lửa) và chữ CẤM LỬA. Luật yêu cầu người điều khiển phương tiện – kể cả xe đạp điện – khi gặp xe chở hàng nguy hiểm phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn. Không đi sát, không bám đuôi, không vượt ẩu; không đốt lửa gần xe. Thấy xe bồn gặp nạn, rò rỉ: tránh thật xa và báo người lớn gọi 114.",
      zone: "all",
    },
    summary: "Xe bồn có đủ 4 vùng mù như xe tải lớn, lại chở hàng dễ cháy nổ. Giữ khoảng cách, không bám đuôi, không vượt ẩu.",
    laws: [
      { key: "D12_K3_K", gist: "Gặp xe chở hàng hóa nguy hiểm: phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn." },
      { key: "D51_K3", gist: "Xe chở hàng nguy hiểm phải dán biểu trưng nhận diện, lắp đèn và tín hiệu cảnh báo – nhờ vậy bạn nhận ra để tránh xa." },
    ],
  },

  "xe-buyt": {
    id: "xe-buyt",
    name: "Xe buýt, xe đưa đón học sinh",
    short: "Xe buýt",
    phrase: "xe buýt",
    introTitle: "Đây là một xe đưa đón học sinh",
    intro:
      "Xe buýt và xe đưa đón học sinh có đầu bằng, kính chắn gió rộng và thấp, nên tài xế nhìn phía trước tốt hơn xe tải. Nhưng thân xe dài vẫn có vùng mù – và chính chiếc xe đang dừng cũng che khuất bạn với các xe khác.",
    highlight: "Ít vùng mù phía trước hơn xe tải; nguy hiểm nhất là lúc lên, xuống xe và băng qua đầu xe.",
    tips: ["Chờ xe trên vỉa hè, lùi xa mép đường", "Xuống xe: không băng qua đầu hay đuôi xe", "Không đứng sát bánh sau"],
    zones: {
      FRONT: {
        title: "Vùng mù phía trước – nhỏ",
        text: "Kính chắn gió thấp nên vùng mù phía trước nhỏ: bạn đi xe đạp điện dừng ở vạch, xe buýt dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng một bạn nhỏ cúi nhặt đồ sát đầu xe, hay đứng ở góc trước bên phải – chỗ cột kính và gương che – vẫn có thể bị khuất.",
        tip: "Đừng đứng hay cúi nhặt đồ sát đầu xe buýt.",
      },
      RIGHT: {
        title: "Vùng mù bên phải",
        text: "Bên phải là phía cửa lên xuống. Từ sau cửa tới bánh sau là chỗ tài xế khó thấy nhất.",
        tip: "Không chạy theo xe, không đứng sát bánh sau khi xe sắp chạy.",
      },
      LEFT: {
        title: "Vùng mù bên trái",
        text: "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.",
        tip: SAME_SIDE_TIP,
      },
      REAR: {
        title: "Vùng mù phía sau",
        text: "Tài xế khó thấy sát phía sau xe, nhất là khi xe đông người che mất kính sau.",
        tip: "Không đi vòng ra sau đuôi xe để qua đường.",
      },
    },
    special: {
      eyebrow: "Ở điểm dừng xe buýt",
      title: "Đừng băng qua đầu xe buýt",
      text: "Chờ xe trên vỉa hè, đứng lùi xa mép đường; chỉ lên xe khi xe đã dừng hẳn. Xuống xe rồi, đừng băng qua đường ngay trước đầu hay sau đuôi xe: xe đang dừng che khuất bạn, xe phía sau vượt lên không thấy bạn. Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ đường.",
      zone: "FRONT",
    },
    summary: "Xe buýt có 4 vùng mù; bên phải – phía cửa lên xuống – rộng hơn bên trái. Lên, xuống xe đúng cách và đừng băng qua đầu xe buýt.",
    facts: [
      {
        text: "Xe ô tô kinh doanh vận tải chuyên chở học sinh phải sơn màu vàng đậm và có dấu hiệu nhận biết – nhờ vậy xe đưa đón học sinh dễ nhận ra từ xa.",
        source: "Nghị định 151/2024/NĐ-CP, hiệu lực từ 01/01/2025",
      },
    ],
    laws: [
      { key: "D12_K3_I", gist: "Ở điểm dừng có khách đang lên, xuống xe, các xe khác phải quan sát, giảm tốc độ hoặc dừng lại." },
      {
        key: "D30_K1_B",
        gist: "Người đi bộ chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm; nơi không có thì quan sát kỹ và ra tín hiệu bằng tay.",
      },
      {
        key: "D46_K1_A",
        gist: "Xe ô tô kinh doanh vận tải chở học sinh phải có thiết bị ghi nhận hình ảnh học sinh, thiết bị cảnh báo chống bỏ quên trẻ em trên xe và màu sơn theo quy định của Chính phủ.",
      },
    ],
  },

  "xe-giuong-nam": {
    id: "xe-giuong-nam",
    name: "Xe khách giường nằm",
    short: "Giường nằm",
    phrase: "xe giường nằm",
    introTitle: "Đây là một xe khách giường nằm",
    intro:
      "Dài khoảng 12 mét, cao gần 4 mét, bên trong có hai tầng giường. Xe thường chạy đường dài, cả ban đêm. Thân xe rất dài nên vùng mù bên phải trải gần hết thân xe.",
    highlight: "Dài 12 mét: vùng mù bên phải kéo dài gần hết thân xe; khi rẽ, phần sau xe cắt vào phía trong cua.",
    tips: ["Không đi song song bên phải", "Xe bật xi nhan phải: dừng lại phía sau", "Giữ khoảng cách, không bám đuôi"],
    zones: {
      FRONT: {
        title: "Vùng mù phía trước – nhỏ",
        text: "Kính chắn gió rộng nên vùng mù phía trước nhỏ hơn xe tải: bạn đi xe đạp điện dừng ở vạch, xe dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng sát đầu xe – nhất là góc trước bên phải – vẫn có chỗ khuất.",
        tip: "Đừng đứng sát đầu xe khi xe đang dừng.",
      },
      RIGHT: {
        title: "Vùng mù bên phải – rất dài",
        text: "Kéo dài theo thân xe 12 mét. Khi xe chuyển làn sang phải hay tấp vào lề đón khách, người đi xe máy, xe đạp điện ở bên phải rất dễ bị khuất.",
        tip: "Thấy xe khách bật xi nhan phải: giảm tốc, dừng lại phía sau.",
      },
      LEFT: {
        title: "Vùng mù bên trái",
        text: "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, dọc thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.",
        tip: SAME_SIDE_TIP,
      },
      REAR: {
        title: "Vùng mù phía sau",
        text: "Hai tầng giường che kín bên trong, tài xế không nhìn được ra phía sau qua kính sau. Sát đuôi xe là vùng khuất.",
        tip: "Giữ khoảng cách, không bám đuôi.",
      },
    },
    special: {
      eyebrow: "Khi xe rẽ",
      title: "Thân dài: phần sau cắt vào trong cua",
      text: "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của góc sau bên phải. Thân xe dài nên khi rẽ phải, phần sau đi lệch vào phía trong cua so với đầu xe. Đừng đi song song bên phải xe khách đang bật xi nhan phải – dừng lại phía sau, chờ xe rẽ xong.",
      zone: "RIGHT",
      legend: [
        { color: "primary", label: "Mũi xe" },
        { color: "danger", label: "Góc sau bên phải" },
      ],
    },
    summary: "Thân xe càng dài, vùng mù hai bên càng dài. Không đi song song, không vượt bên phải, chờ xe rẽ xong rồi mới đi.",
    laws: [
      { key: "D15_K2", gist: "Trước khi rẽ, tài xế phải quan sát, giảm tốc độ, bật tín hiệu báo rẽ và chỉ rẽ khi bảo đảm an toàn." },
      { key: "D15_K3", gist: "Khi rẽ, người lái xe phải nhường đường cho người đi bộ, xe thô sơ (xe đạp điện là xe thô sơ – Điều 34) và xe đi ngược chiều." },
    ],
  },
};

/** Căn cứ chung cho mọi loại xe (mục "Luật nói gì?"). */
export const GENERAL_LAWS: readonly LawPoint[] = [
  {
    key: "D13_K3",
    gist: "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.",
  },
  { key: "D34_K2_B", gist: "Xe đạp điện thuộc nhóm xe thô sơ." },
  {
    key: "D14_K2",
    gist: "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.",
  },
  { key: "D31_K3", gist: "Đi xe đạp điện (người lái lẫn người ngồi sau) phải đội mũ bảo hiểm đạt quy chuẩn và cài quai đúng quy cách." },
];

/** Đường dẫn câu chuyện 3D của một loại xe (xe container giữ đường dẫn cũ). */
export function storyPath(id: BigVehicleId): string {
  return id === "container" ? "/chuyen-de/diem-mu" : `/chuyen-de/diem-mu/${id}`;
}

export const LAW36_SOURCE: Source = {
  name: "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15",
  note: "Hiệu lực từ 01/01/2025. Các đoạn trích (Điều 12, 13, 14, 15, 16, 30, 31, 34, 46, 51) lấy nguyên văn từ tệp luật nhóm dự án cung cấp; máy tự so từng chữ, đúng điều, khoản, điểm.",
  url: "https://vbpl.vn",
  checked: null,
};

export const ND151_SOURCE: Source = {
  name: "Nghị định số 151/2024/NĐ-CP của Chính phủ",
  note: "Xe ô tô kinh doanh vận tải chuyên chở trẻ em mầm non, học sinh sơn màu vàng đậm, có dấu hiệu nhận biết; hiệu lực từ 01/01/2025. Cần đối chiếu điều, khoản trong văn bản gốc.",
  checked: null,
};

export const CSGT_SOURCE: Source = {
  name: "Khuyến cáo của Cục Cảnh sát giao thông và Phòng CSGT Công an TP.HCM về điểm mù xe tải, xe container",
  note: "Không đi gần, đi ngay phía trước đầu xe, đi sát hai bên thành xe hoặc cắt ngang hướng xe; không chạy song song lâu bên xe container. Theo báo Tuổi Trẻ (04/09/2025) và Ngôi Sao (14/06/2026).",
  url: "https://tuoitre.vn/canh-sat-giao-thong-tp-hcm-canh-bao-diem-mu-cua-xe-tai-trong-lon-xe-may-de-bi-nuot-chung-20250904170725021.htm",
  checked: null,
};

/**
 * VB-11 trong kho căn cứ (Doc/Văn Bản luật/GHI-CHU/VB11_CSGT-HCM_diem-mu-xe-tai.md): bài khuyến cáo của Phòng CSGT
 * Công an TP.HCM. Câu trích trên trang chủ lấy NGUYÊN VĂN từ bài (tr. 4 bản PDF) – đã đối chiếu ảnh trang 12/11/2026.
 */
export const CSGT_HCM_SOURCE: Source = {
  name: "Phòng Cảnh sát giao thông Công an TP. Hồ Chí Minh – Nhận biết nguy hiểm và phòng tránh tai nạn giao thông đối với các “Điểm mù” của xe tải, xe container (12/05/2025)",
  note: "Bài khuyến cáo của Lực lượng CSGT Cát Lái: điểm mù phía trước, phía sau, hai bên hông, khi xe chuyển hướng, trên gương chiếu hậu và cột chữ A; cách nhận biết: nhìn vào kính chiếu hậu thấy tài xế thì tài xế cũng thấy bạn.",
  url: "https://csgt-congan.hochiminhcity.gov.vn/wps/portal/Home/trang-chu/noi-dung-chi-tiet/tin-giao-thong/catlai_nhanbietcacdiemmu2025",
  checked: "2026-11-12",
};

/** Câu trích nguyên văn VB-11 (tr. 4) dùng trên trang chủ. */
export const CSGT_HCM_QUOTE = "nếu bạn nhìn vào kính chiếu hậu và thấy tài xế thì tài xế cũng sẽ thấy bạn, còn ngoài khu vực đó sẽ được gọi là điểm mù.";

export const LOUGHBOROUGH_SOURCE: Source = {
  name: "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles (Đại học Loughborough, Anh, 2016)",
  note: "Nghiên cứu do Giao thông London (TfL) đặt hàng: chiều cao cabin là yếu tố chính quyết định độ lớn vùng mù; xe công trình có vùng khuất phía trước lớn nhất.",
  url: "https://www.nrspp.org.au/resources/understanding-direct-and-indirect-driver-vision-from-heavy-goods-vehicles",
  checked: null,
};

/** Nguồn của trang chuyên đề. */
export const TOPIC_SOURCES: readonly Source[] = [LAW36_SOURCE, ND151_SOURCE, CSGT_HCM_SOURCE, CSGT_SOURCE, LOUGHBOROUGH_SOURCE];
