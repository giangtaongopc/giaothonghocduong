// Chế độ "Con đường đến trường": 13 trạm = 13 loại đường / đoạn đường học sinh hay đi qua. Mỗi trạm có 3 phần:
//  1. Nhận diện – đường này trông thế nào (lời giản dị; định nghĩa pháp lý thì trích nguyên văn Luật Đường bộ).
//  2. Đi an toàn – mỗi ý gắn căn cứ (Luật 36 / Luật Đường bộ / Luật Đường sắt / Luật GT đường thủy nội địa / QCVN 41) hiển thị NGUYÊN VĂN; ý nào không có
//     điều luật trực tiếp thì ghi rõ là lời khuyên, không gắn căn cứ.
//  3. Ghép biển – cảnh 2D + 2–3 biển gần giống, chỉ MỘT biển đúng theo ý nghĩa ghi trong QCVN 41.
//     Mức dễ: các biển nhiễu cùng hình dạng với biển đúng (chỉ cần nhìn hình vẽ bên trong).
//     Mức khó: biển nhiễu xen kẽ hình dạng (tròn / tam giác / vuông) và có hình vẽ gần giống – phải hiểu ý nghĩa từng nhóm biển.
// Nội dung do Claude soạn 02/11/2026 – CHỜ thầy cô duyệt.

import type { LawKey } from "@/content/law36";
import type { OtherLawKey } from "@/content/otherLaws";
import type { AnySign } from "@/signs/anySign";
import type { SceneArt } from "./scene";

export type BasisRef = { law36: LawKey } | { other: OtherLawKey } | { sign: AnySign };

export interface Tip {
  text: string;
  /** Căn cứ trích nguyên văn. Không có = lời khuyên an toàn (trang ghi rõ "Lời khuyên"). */
  basis?: readonly BasisRef[];
}

export interface SignQuestion {
  id: string;
  art: SceneArt;
  /** Câu dẫn ngắn, nói rõ ai đọc biển và biển báo điều gì. */
  prompt: string;
  answer: AnySign;
  /** Mức dễ: biển nhiễu cùng hình dạng. */
  easy: readonly AnySign[];
  /** Mức khó: biển nhiễu khác hình dạng / gần nghĩa. */
  hard: readonly AnySign[];
  /** Vì sao đúng (lời giản dị – ý nghĩa nguyên văn của biển hiển thị riêng). */
  why: string;
}

export interface Station {
  id: string;
  no: number;
  name: string;
  emoji: string;
  /** Một câu giới thiệu trên bản đồ. */
  short: string;
  recognize: readonly Tip[];
  safe: readonly Tip[];
  questions: readonly SignQuestion[];
  /** Phần còn chờ văn bản (hiện thông báo trên trang). */
  pending?: string;
}

export const STATIONS: readonly Station[] = [
  {
    id: "ngo-hem",
    no: 1,
    name: "Ngõ, hẻm khu dân cư",
    emoji: "🏘️",
    short: "Ra khỏi nhà: ngõ hẹp, nhà sát đường, xe ra vào cổng bất ngờ.",
    recognize: [
      { text: "Ngõ, hẻm hẹp, nhà cửa sát mép đường, nhiều chỗ không có vỉa hè." },
      { text: "Xe máy, xe đạp ra vào cổng nhà bất ngờ; em nhỏ hay chơi trước cửa." },
      { text: "Theo Luật Đường bộ, ngõ, ngách, kiệt, hẻm trong đô thị là một phần của đường đô thị.", basis: [{ other: "LDB_D8_K1_DD" }] },
    ],
    safe: [
      { text: "Ngõ không có vỉa hè: đi sát mép đường bên phải theo chiều đi của mình.", basis: [{ law36: "D30_K1_A" }] },
      { text: "Đạp xe ra đầu ngõ, chỗ tầm nhìn bị che khuất: quan sát, giảm tốc độ hoặc dừng lại rồi mới ra đường lớn.", basis: [{ law36: "D12_K3_C" }] },
      { text: "Trong khu đông dân cư, người điều khiển xe phải quan sát, giảm tốc độ.", basis: [{ law36: "D12_K3_E" }] },
    ],
    questions: [
      {
        id: "vao-khu-dan-cu",
        art: { backdrop: "vao-pho", road: "thang" },
        prompt: "Đường từ cánh đồng đi vào xóm đông nhà. Biển nào báo cho người đi đường: từ đây bắt đầu khu đông dân cư?",
        answer: "R.420",
        easy: ["I.434a", "I.424a"],
        hard: ["R.421", "W.225"],
        why: "Biển R.420 có hình nhà cửa, cao ốc màu trắng trên nền xanh. Biển R.421 cũng hình đó nhưng có vạch chéo – là HẾT khu đông dân cư.",
      },
      {
        id: "het-khu-dan-cu",
        art: { backdrop: "ra-pho", road: "thang" },
        prompt: "Ra khỏi xóm, phía trước là đồng ruộng. Biển nào báo: hết khu đông dân cư?",
        answer: "R.421",
        easy: ["I.423a", "I.407a"],
        hard: ["R.420", "P.101"],
        why: "Vạch chéo trên biển R.421 cho biết các quy định đi đường của khu đông dân cư đã hết hiệu lực.",
      },
    ],
  },
  {
    id: "duong-lang",
    no: 2,
    name: "Đường làng, đường thôn",
    emoji: "🌾",
    short: "Đường nhỏ giữa đồng: không vỉa hè, trâu bò, ổ gà.",
    recognize: [
      { text: "Đường nhỏ nối các xóm, hai bên là ruộng, vườn; thường không có vỉa hè, có khi không có cả lề." },
      { text: "Hay gặp trâu bò, xe công nông, xe chở nông sản; mặt đường có thể gồ ghề, ổ gà." },
      { text: "Luật Đường bộ gọi đây là đường thôn.", basis: [{ other: "LDB_D8_K1_D" }] },
    ],
    safe: [
      { text: "Không có vỉa hè, lề đường: đi sát mép đường bên phải theo chiều đi của mình.", basis: [{ law36: "D30_K1_A" }] },
      {
        text: "Luật cấm thả vật nuôi trên đường – nhưng em vẫn có thể gặp trâu bò: đi chậm, quan sát, chờ chúng qua hết.",
        basis: [{ law36: "D32_K3" }, { law36: "D12_K3_G" }],
      },
      { text: "Gặp biển cảnh báo hay chướng ngại vật trên đường: quan sát, giảm tốc độ.", basis: [{ law36: "D12_K3_B" }] },
    ],
    questions: [
      {
        id: "gia-suc",
        art: { backdrop: "lang", road: "thang", props: ["bo"] },
        prompt: "Đoạn đường làng hay có trâu bò được lùa qua đường. Biển nào báo trước cho người đi đường?",
        answer: "W.230",
        easy: ["W.225", "W.211"],
        hard: ["W.224", "P.112"],
        why: 'Biển tam giác có hình con bò là W.230 "Gia súc": đi chậm, quan sát, dừng lại để gia súc qua đường an toàn.',
      },
      {
        id: "loi-lom",
        art: { backdrop: "lang", road: "thang", props: ["o-ga"] },
        prompt: "Phía trước, mặt đường đang tốt bỗng gập ghềnh, nhiều ổ gà. Biển nào báo trước?",
        answer: "W.221a",
        easy: ["W.230", "W.209"],
        hard: ["W.216a", "W.203b"],
        why: "W.221a vẽ hai mô lồi trên mặt đường. Đừng nhầm với W.216a: mặt đường trũng xuống – đó là đường ngầm qua suối.",
      },
    ],
  },
  {
    id: "cau-duong-ngam",
    no: 3,
    name: "Cầu hẹp, đường ngầm",
    emoji: "🌉",
    short: "Qua suối, qua sông: cầu chỉ đủ một xe, đường tràn nước lũ.",
    recognize: [
      { text: "Cầu hẹp: phần xe chạy chỉ đủ cho một xe, xe hai đầu cầu phải nhường nhau." },
      { text: "Đường ngầm (đường tràn): đoạn đường vượt qua suối, mùa mưa nước có thể chảy tràn qua mặt đường.", basis: [{ sign: "W.216a" }] },
    ],
    safe: [
      { text: "Qua cầu hẹp, đường ngầm: quan sát, giảm tốc độ hoặc dừng lại.", basis: [{ law36: "D12_K3_DD" }] },
      { text: "Gặp cầu hẹp: đi chậm, nhường nhau, dừng lại chờ ở đầu cầu khi có xe đang qua.", basis: [{ sign: "W.212" }] },
      { text: "Nước đang chảy tràn qua đường ngầm: không lội, không cố đi xe qua – chờ nước rút hoặc đi đường khác." },
    ],
    questions: [
      {
        id: "cau-hep",
        art: { backdrop: "lang", road: "cau" },
        prompt: "Phía trước là cây cầu chỉ đủ cho một xe đi. Biển nào báo trước?",
        answer: "W.212",
        easy: ["W.211", "W.230"],
        hard: ["W.203b", "W.216a"],
        why: 'W.212 "Cầu hẹp" vẽ hai mép cầu thắt lại. W.203b "Đường bị thu hẹp" chỉ báo một bên đường hẹp lại, không phải cầu.',
      },
      {
        id: "duong-ngam",
        art: { backdrop: "nui", road: "ngam", props: ["nuoc-tran"] },
        prompt: "Đường vượt qua một con suối cạn, mùa mưa nước tràn qua mặt đường. Biển nào báo trước?",
        answer: "W.216a",
        easy: ["W.212", "W.217"],
        hard: ["W.221a", "W.222a"],
        why: 'W.216a "Đường ngầm" vẽ mặt đường trũng xuống chỗ nước chảy qua.',
      },
      {
        id: "lu-quet",
        art: { backdrop: "nui", road: "ngam", props: ["lu-quet"], rain: true },
        prompt: "Đường ngầm này thường xuyên có lũ quét. Biển nào phải đặt?",
        answer: "W.216b",
        easy: ["W.209", "W.226"],
        hard: ["W.216a", "W.222a"],
        why: "W.216b giống W.216a nhưng có thêm dấu chấm than – báo nguy cơ lũ quét.",
      },
    ],
  },
  {
    id: "duong-sat",
    no: 4,
    name: "Chỗ cắt đường sắt",
    emoji: "🚆",
    short: "Đường ngang: rào chắn, đèn đỏ nhấp nháy, chuông kêu.",
    recognize: [
      { text: "Chỗ đường bộ cắt ngang đường sắt gọi là đường ngang." },
      { text: "Có nơi có rào chắn, đèn đỏ nhấp nháy, chuông và người gác; có nơi không có gì cả – phải tự quan sát." },
      { text: "Tàu hoả rất nặng, không thể dừng gấp hay đánh lái tránh người." },
    ],
    safe: [
      {
        text: "Có hiệu lệnh của người gác, đèn đỏ nhấp nháy, chuông kêu hoặc rào chắn đang hạ: dừng lại bên phải đường, trước vạch dừng.",
        basis: [{ law36: "D24_K1" }],
      },
      {
        text: "Đường ngang không có người gác, rào chắn, chuông, đèn: dừng trước vạch, nhìn hai phía, không có tàu mới đi qua.",
        basis: [{ law36: "D24_K2" }],
      },
      { text: "Không tự mở lối đi tắt qua đường sắt.", basis: [{ other: "LDS_D6_K2" }] },
    ],
    questions: [
      {
        id: "co-rao-chan",
        art: { backdrop: "lang", road: "thang", props: ["duong-sat-rao"] },
        prompt: "Phía trước, đường cắt qua đường sắt có rào chắn. Biển nào báo trước?",
        answer: "W.210",
        easy: ["W.212", "W.230"],
        hard: ["W.211", "W.205a"],
        why: "W.210 vẽ hàng rào chắn. W.211 vẽ đầu máy tàu – dùng khi KHÔNG có rào chắn.",
      },
      {
        id: "khong-rao-chan",
        art: { backdrop: "lang", road: "thang", props: ["duong-sat-tran"] },
        prompt: "Đường cắt qua đường sắt, không có rào chắn, không có người gác. Biển nào báo trước?",
        answer: "W.211",
        easy: ["W.227", "W.221a"],
        hard: ["W.210", "W.205a"],
        why: "W.211 vẽ đầu máy tàu hoả: không có rào chắn, em phải tự dừng lại nhìn hai phía.",
      },
    ],
  },
  {
    id: "duong-pho",
    no: 5,
    name: "Đường phố lớn",
    emoji: "🏙️",
    short: "Nhiều làn, xe tải, xe buýt, có làn và đường riêng cho từng loại xe.",
    recognize: [
      { text: "Đường phố là một loại đường đô thị.", basis: [{ other: "LDB_D8_K1_DD" }] },
      { text: "Nhiều làn xe, có vỉa hè, dải phân cách; xe tải, xe buýt, ô tô chạy nhanh." },
      { text: "Có đường dành riêng cho người đi bộ, có đoạn cấm một số loại xe." },
    ],
    safe: [
      { text: "Đi xe đạp: đi hàng một, nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.", basis: [{ law36: "D31_K4" }] },
      { text: "Đi bộ: không vượt qua dải phân cách, không đu bám vào xe đang chạy.", basis: [{ law36: "D30_K1_C" }] },
      { text: "Tránh xa đầu xe và hông phải xe tải, xe buýt – đó là vùng tài xế khó nhìn thấy (xem chuyên đề Điểm mù)." },
    ],
    questions: [
      {
        id: "pho-di-bo",
        art: { backdrop: "pho", road: "thang", props: ["pho-di-bo"] },
        prompt: "Con phố này chỉ dành cho người đi bộ, xe cơ giới không được đi vào. Biển nào đặt ở đầu phố?",
        answer: "R.305",
        easy: ["R.303", "R.302a"],
        hard: ["P.112", "W.224"],
        why: "R.305 là biển hiệu lệnh tròn nền xanh: đường DÀNH CHO người đi bộ. P.112 cùng hình người nhưng là biển CẤM người đi bộ.",
      },
      {
        id: "cam-xe-dap",
        art: { backdrop: "pho", road: "doc-len", props: ["xe-chay-nhanh"] },
        prompt: "Lối lên cầu này không cho xe đạp đi qua. Biển nào đặt ở đầu lối lên?",
        answer: "P.110a",
        easy: ["P.112", "P.102"],
        hard: ["W.226", "R.305"],
        why: "P.110a: vòng đỏ, vạch chéo đỏ, hình xe đạp – cấm xe đạp. Người dắt xe đạp thì không bị cấm.",
      },
      {
        id: "xe-dap-cat-ngang",
        art: { backdrop: "pho", road: "thang", props: ["xe-dap-nhap"] },
        prompt: "Từ ngõ nhỏ bên phải hay có học sinh đạp xe đi ra đường lớn. Biển nào báo trước cho tài xế?",
        answer: "W.226",
        easy: ["W.224", "W.225"],
        hard: ["P.110a", "W.230"],
        why: "W.226 là biển tam giác cảnh báo có người đi xe đạp cắt ngang – tài xế phải chú ý. P.110a lại là biển cấm xe đạp.",
      },
    ],
  },
  {
    id: "nga-tu",
    no: 6,
    name: "Ngã tư",
    emoji: "🚦",
    short: "Đèn tín hiệu, vạch dừng, xe rẽ cắt ngang.",
    recognize: [
      { text: "Hai hay nhiều đường cắt nhau. Có nơi có đèn xanh – vàng – đỏ, có nơi không có đèn." },
      { text: "Có vạch dừng, vạch qua đường cho người đi bộ; xe rẽ phải, rẽ trái cắt ngang đường em đi." },
    ],
    safe: [
      { text: "Đèn đỏ là cấm đi.", basis: [{ law36: "D11_K4_C" }] },
      { text: "Đèn vàng phải dừng lại trước vạch dừng (trừ khi đã đi trên hoặc qua vạch dừng).", basis: [{ law36: "D11_K4_B" }] },
      { text: "Đi bộ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường và làm theo tín hiệu.", basis: [{ law36: "D30_K1_B" }] },
    ],
    questions: [
      {
        id: "co-den",
        art: { backdrop: "pho", road: "thang", props: ["nga-tu", "den-tin-hieu"] },
        prompt: "Sắp tới ngã tư có đèn tín hiệu, nhưng đèn bị cây che khó nhìn. Biển nào báo trước?",
        answer: "W.209",
        easy: ["W.211", "W.226"],
        hard: ["W.205a", "R.122"],
        why: 'W.209 "Giao nhau có tín hiệu đèn" vẽ cột đèn ba màu.',
      },
      {
        id: "khong-uu-tien",
        art: { backdrop: "lang", road: "thang", props: ["nga-tu"] },
        prompt: "Ngoài phố, sắp tới ngã tư hai đường cùng cấp, không đường nào ưu tiên, không có đèn. Biển nào báo trước?",
        answer: "W.205a",
        easy: ["W.230", "W.224"],
        hard: ["W.209", "I.401"],
        why: "W.205a vẽ dấu cộng – nơi đường giao nhau cùng cấp. I.401 lại báo đường em đang đi được ưu tiên.",
      },
      {
        id: "dung-lai",
        art: { backdrop: "lang", road: "thang", props: ["nga-tu", "vach-dung"] },
        prompt: "Mọi xe phải dừng hẳn trước vạch rồi mới được đi tiếp. Biển nào?",
        answer: "R.122",
        easy: ["P.101", "P.102"],
        hard: ["W.208", "P.130"],
        why: 'R.122 "Dừng lại" hình bát giác đỏ, chữ STOP: buộc mọi xe dừng lại trước biển hoặc trước vạch.',
      },
    ],
  },
  {
    id: "vong-xuyen",
    no: 7,
    name: "Vòng xuyến",
    emoji: "🔄",
    short: "Đảo tròn giữa nút giao, xe chạy vòng quanh.",
    recognize: [{ text: "Nơi giao nhau có đảo tròn ở giữa; xe muốn rẽ phải chạy vòng quanh đảo theo chiều mũi tên." }],
    safe: [
      { text: "Nơi có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên trái.", basis: [{ law36: "D22_K3" }] },
      { text: "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên phải.", basis: [{ law36: "D22_K2" }] },
    ],
    questions: [
      {
        id: "bao-truoc-vong-xuyen",
        art: { backdrop: "pho", road: "thang", props: ["vong-xuyen"] },
        prompt: "Phía trước là nút giao có đảo tròn ở giữa. Biển nào BÁO TRƯỚC cho người đi đường?",
        answer: "W.206",
        easy: ["W.209", "W.225"],
        hard: ["R.303", "I.407a"],
        why: "W.206 là biển tam giác (báo trước). R.303 cùng hình mũi tên vòng nhưng là biển tròn xanh – lệnh bắt buộc chạy vòng, đặt ngay tại nút giao.",
      },
      {
        id: "bat-buoc-vong",
        art: { backdrop: "pho", road: "thang", props: ["vong-xuyen"] },
        prompt: "Ngay tại nút giao: biển nào BẮT BUỘC xe muốn chuyển hướng phải chạy vòng quanh đảo?",
        answer: "R.303",
        easy: ["R.301a", "R.302a"],
        hard: ["W.206", "I.407a"],
        why: "Biển tròn nền xanh là biển hiệu lệnh – bắt buộc làm theo. R.303: chạy vòng theo đảo an toàn theo hướng mũi tên.",
      },
    ],
  },
  {
    id: "thi-cong",
    no: 8,
    name: "Đoạn đường thi công",
    emoji: "🚧",
    short: "Rào chắn, máy xúc, công nhân, đường thu hẹp.",
    recognize: [
      { text: "Đoạn đường đang đào, sửa, làm mới: có rào chắn, cọc tiêu, máy xúc, công nhân mặc áo phản quang." },
      { text: "Mặt đường bị thu hẹp, có đất đá, hố đào." },
    ],
    safe: [
      {
        text: "Nơi thi công phải có người cảnh báo, hướng dẫn, báo hiệu và rào chắn – em đi theo hướng dẫn, không vào trong rào.",
        basis: [{ other: "LDB_D32_K4" }],
      },
      { text: "Khu vực đang thi công: quan sát, giảm tốc độ.", basis: [{ law36: "D12_K3_E" }] },
    ],
    questions: [
      {
        id: "cong-truong",
        art: { backdrop: "pho", road: "thang", props: ["cong-truong"] },
        prompt: "Phía trước có người và máy móc đang sửa mặt đường. Biển nào báo trước?",
        answer: "W.227",
        easy: ["W.225", "W.224"],
        hard: ["W.228a", "W.221a"],
        why: 'W.227 "Công trường" vẽ người cầm xẻng bên đống vật liệu: giảm tốc, không gây nguy hiểm cho người và máy đang làm việc.',
      },
      {
        id: "di-vong",
        art: { backdrop: "pho", road: "thang", props: ["rao-giua-duong"] },
        prompt: "Rào thi công chắn phía bên trái, xe phải đi vòng sang bên phải rào. Biển nào đặt trước rào?",
        answer: "R.302a",
        easy: ["R.303", "R.305"],
        hard: ["R.301d", "I.407a"],
        why: "R.302a: mũi tên chéo xuống bên phải – đi vòng chướng ngại vật sang phải. R.301d chỉ được rẽ phải ở nơi giao nhau, không phải đi vòng rào.",
      },
    ],
  },
  {
    id: "ben-xe-buyt",
    no: 9,
    name: "Bến xe buýt",
    emoji: "🚌",
    short: "Đi học bằng xe buýt: chờ, lên, xuống, qua đường.",
    recognize: [{ text: "Chỗ xe buýt dừng đón trả khách, thường có mái chờ và biển ghi số tuyến." }],
    safe: [
      { text: "Không đu, bám vào xe đang chạy.", basis: [{ law36: "D30_K1_C" }] },
      { text: "Gần điểm dừng có khách đang lên, xuống xe, người điều khiển xe phải quan sát, giảm tốc độ.", basis: [{ law36: "D12_K3_I" }] },
      { text: "Xuống xe buýt: đợi xe đi khỏi, rồi mới qua đường ở nơi có vạch kẻ đường – không băng qua ngay trước đầu xe." },
    ],
    questions: [
      {
        id: "ben-xe-buyt",
        art: { backdrop: "pho", road: "thang", props: ["ben-xe-buyt"] },
        prompt: "Chỗ xe buýt dừng đón trả khách. Biển nào chỉ dẫn chỗ này?",
        answer: "I.434a",
        easy: ["I.424a", "I.423a"],
        hard: ["P.130", "W.225"],
        why: 'I.434a là biển chỉ dẫn (nền xanh, hình chữ nhật), có hình xe buýt và chữ "Bến xe buýt".',
      },
    ],
  },
  {
    id: "qua-duong",
    no: 10,
    name: "Qua đường",
    emoji: "🚸",
    short: "Vạch kẻ đường, cầu vượt, hầm chui cho người đi bộ.",
    recognize: [
      { text: "Chỗ qua đường có thể là vạch kẻ đường, đèn tín hiệu cho người đi bộ, cầu vượt hoặc hầm chui." },
      { text: "Biển cho tài xế (tam giác vàng) đặt TRƯỚC chỗ qua đường; biển chỉ dẫn (xanh) đặt NGAY TẠI chỗ qua đường." },
    ],
    safe: [
      {
        text: "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm. Không có thì quan sát xe tới, qua khi an toàn và giơ tay ra hiệu.",
        basis: [{ law36: "D30_K1_B" }],
      },
      { text: "Tại vạch kẻ đường dành cho người đi bộ, người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.", basis: [{ law36: "D12_K3_A" }] },
      { text: "Không trèo qua dải phân cách giữa đường.", basis: [{ law36: "D30_K1_C" }] },
    ],
    questions: [
      {
        id: "bao-truoc-qua-duong",
        art: { backdrop: "pho", road: "thang", props: ["vach-qua-duong"] },
        prompt: "Biển nào đặt TRƯỚC để báo cho tài xế: sắp tới chỗ người đi bộ cắt ngang?",
        answer: "W.224",
        easy: ["W.225", "W.226"],
        hard: ["I.423a", "R.305"],
        why: "W.224 là biển tam giác cảnh báo: các xe phải giảm tốc độ, nhường người đi bộ. I.423a cùng hình người trên vạch nhưng đặt ngay tại vị trí sang ngang.",
      },
      {
        id: "vi-tri-sang-ngang",
        art: { backdrop: "pho", road: "thang", props: ["vach-qua-duong", "tre-em-qua-duong"] },
        prompt: "Biển nào đặt NGAY TẠI chỗ người đi bộ sang ngang để chỉ dẫn vị trí này?",
        answer: "I.423a",
        easy: ["I.434a", "I.407a"],
        hard: ["W.224", "P.112"],
        why: "I.423a là biển chỉ dẫn nền xanh, trong có tam giác trắng hình người đi trên vạch: chỉ vị trí người đi bộ sang ngang.",
      },
      {
        id: "cau-vuot",
        art: { backdrop: "pho", road: "thang", props: ["cau-vuot"] },
        prompt: "Đường rộng, xe chạy nhanh, có cầu vượt cho người đi bộ. Biển nào chỉ dẫn em lên cầu vượt?",
        answer: "I.424a",
        easy: ["I.434a", "I.406"],
        hard: ["I.424c", "W.224"],
        why: "I.424a vẽ người đi LÊN bậc thang – cầu vượt. I.424c vẽ người đi XUỐNG – hầm chui.",
      },
      {
        id: "ham-chui",
        art: { backdrop: "pho", road: "thang", props: ["ham-chui"] },
        prompt: "Có hầm chui dưới đường cho người đi bộ. Biển nào chỉ dẫn lối xuống hầm?",
        answer: "I.424c",
        easy: ["I.423a", "I.434a"],
        hard: ["I.424a", "R.305"],
        why: "I.424c: hầm chui qua đường cho người đi bộ.",
      },
      {
        id: "cam-di-bo",
        art: { backdrop: "pho", road: "doc-len", props: ["xe-chay-nhanh"] },
        prompt: "Lối lên cầu này chỉ cho xe chạy, cấm người đi bộ qua lại. Biển nào?",
        answer: "P.112",
        easy: ["P.110a", "P.102"],
        hard: ["R.305", "W.224"],
        why: 'P.112 "Cấm người đi bộ": vòng đỏ, vạch chéo đỏ trên hình người. R.305 cùng hình người nhưng nền xanh – đường DÀNH CHO người đi bộ.',
      },
    ],
  },
  {
    id: "cong-truong-hoc",
    no: 11,
    name: "Cổng trường",
    emoji: "🏫",
    short: "Giờ tan học: đông học sinh, xe đón đứng lộn xộn.",
    recognize: [{ text: "Trước cổng trường giờ vào học, tan học rất đông học sinh, phụ huynh đứng đón, xe dừng đỗ hai bên đường." }],
    safe: [
      { text: "Khu vực có trường học: người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.", basis: [{ law36: "D12_K3_E" }] },
      { text: "Đi trên vỉa hè, lề đường; không chạy ùa ra lòng đường.", basis: [{ law36: "D30_K1_A" }] },
      { text: "Qua đường ở vạch kẻ đường, nơi có người hướng dẫn.", basis: [{ law36: "D30_K1_B" }] },
    ],
    questions: [
      {
        id: "tre-em",
        art: { backdrop: "pho", road: "thang", props: ["truong-hoc", "hoc-sinh-via-he"] },
        prompt: "Sắp tới cổng trường, học sinh hay đi ngang qua đường. Biển nào nhắc tài xế đi chậm, cẩn thận?",
        answer: "W.225",
        easy: ["W.230", "W.227"],
        hard: ["W.224", "I.423a"],
        why: 'W.225 "Trẻ em" vẽ hai em nhỏ đang chạy: đi chậm và thận trọng vì trẻ em có thể xuất hiện bất ngờ.',
      },
    ],
  },
  {
    id: "deo-nui",
    no: 12,
    name: "Đường đèo núi",
    emoji: "⛰️",
    short: "Cua gấp, dốc dài, vực sâu, đá lở, đường trơn.",
    recognize: [
      { text: "Đường men theo sườn núi: một bên vách đá, một bên vực sâu." },
      { text: "Nhiều khúc cua gấp, khuất tầm nhìn; dốc lên, dốc xuống dài." },
      { text: "Trời mưa: đường trơn, có thể có đá lở, sương mù." },
    ],
    safe: [
      { text: "Đường hẹp, đường vòng, đường đèo, dốc: quan sát, giảm tốc độ hoặc dừng lại.", basis: [{ law36: "D12_K3_D" }] },
      { text: "Trời mưa, sương, đường trơn, nhiều đất đá: quan sát, giảm tốc độ.", basis: [{ law36: "D12_K3_M" }] },
      { text: "Khu vực đá lở sau mưa lớn: không dừng, không đỗ xe.", basis: [{ sign: "W.228a" }] },
    ],
    questions: [
      {
        id: "cua-trai",
        art: { backdrop: "nui", road: "cua-trai" },
        prompt: "Phía trước đường ngoặt gấp sang bên trái, khuất tầm nhìn. Biển nào báo trước?",
        answer: "W.201a",
        easy: ["W.219", "W.230"],
        hard: ["W.201b", "P.123a"],
        why: "W.201a: chỗ ngoặt nguy hiểm vòng bên TRÁI. W.201b vòng bên phải. P.123a là biển cấm rẽ trái – không liên quan.",
      },
      {
        id: "doc-xuong",
        art: { backdrop: "nui", road: "doc-xuong" },
        prompt: "Phía trước là đoạn xuống dốc dài, nguy hiểm. Biển nào báo trước?",
        answer: "W.219",
        easy: ["W.212", "W.227"],
        hard: ["W.220", "W.228a"],
        why: 'W.219 "Dốc xuống nguy hiểm": mặt dốc thấp dần từ trái sang phải. W.220 ngược lại – dốc lên.',
      },
      {
        id: "doc-len",
        art: { backdrop: "nui", road: "doc-len" },
        prompt: "Phía trước là đoạn lên dốc cao, nguy hiểm. Biển nào báo trước?",
        answer: "W.220",
        easy: ["W.230", "W.226"],
        hard: ["W.219", "W.221a"],
        why: 'W.220 "Dốc lên nguy hiểm": mặt dốc cao dần về phía trước.',
      },
      {
        id: "da-lo",
        art: { backdrop: "nui", road: "thang", props: ["da-lo"], rain: true },
        prompt: "Vách núi bên đường hay sạt lở đất đá sau mưa. Biển nào báo trước?",
        answer: "W.228a",
        easy: ["W.225", "W.209"],
        hard: ["W.219", "W.221a"],
        why: 'W.228a "Đá lở" vẽ đất đá rơi từ vách núi: không dừng, không đỗ xe ở khu vực này sau mưa lớn.',
      },
      {
        id: "duong-tron",
        art: { backdrop: "nui", road: "cua-trai", rain: true },
        prompt: "Trời mưa phùn, đoạn đèo này mặt đường rất trơn. Biển nào báo trước?",
        answer: "W.222a",
        easy: ["W.211", "W.230"],
        hard: ["W.221a", "W.216a"],
        why: 'W.222a "Đường trơn" vẽ xe trượt với hai vệt bánh ngoằn ngoèo: giảm tốc độ, thận trọng.',
      },
    ],
  },
  {
    id: "ben-pha",
    no: 13,
    name: "Bến phà, bến đò",
    emoji: "⛴️",
    short: "Qua sông: xếp hàng, xuống xe, lên xuống theo hướng dẫn.",
    recognize: [
      { text: "Nơi người và xe lên phà, lên đò để sang sông; có cầu dẫn, người hướng dẫn." },
      {
        text: "Bến đò chở khách từ bờ này sang bờ kia có tên trong luật là bến khách ngang sông – một loại bến thủy nội địa.",
        basis: [{ other: "LTND_D13_K2" }],
      },
      {
        text: "Mỗi chiếc đò, chiếc phà được chở một số người tối đa (sức chở người). Chỉ người lái, thuyền viên và em bé dưới một tuổi không tính vào số đó – em là học sinh thì em được tính là một người.",
        basis: [{ other: "LTND_D3_K15" }],
      },
      { text: "Mặt nước sâu, đò có thể chòng chành khi sóng to hoặc khi người trên đò đứng dậy, dồn về một bên." },
    ],
    safe: [
      { text: "Đến bến phà: xếp hàng theo quy định, không làm cản trở giao thông.", basis: [{ law36: "D23_K1" }] },
      {
        text: "Khi xe xuống phà, ở trên phà và khi lên bến, mọi người phải rời khỏi xe – trừ người lái xe và những người luật cho ở lại: trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh…",
        basis: [{ law36: "D23_K3_A" }],
      },
      { text: "Khi lên bến: người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông.", basis: [{ law36: "D23_K3_B" }] },
      {
        text: "Trên đò, trên phà: làm đúng theo hướng dẫn của người lái đò, thuyền trưởng – lên, xuống, ngồi chỗ nào, để xe ở đâu.",
        basis: [{ other: "LTND_D79_K3" }, { other: "LTND_D83_K2_C" }, { other: "LTND_D79_K2_B" }],
      },
      {
        text: "Đò chở người phải có đủ áo phao hoặc dụng cụ cứu sinh cho số người được chở, và không được chở quá số người cho phép. Thấy đò đã đông kín người hoặc không có áo phao: đừng lên, chờ chuyến sau.",
        basis: [{ other: "LTND_D24_K3_A" }, { other: "LTND_D79_K2_A" }, { other: "LTND_D8_K7" }, { other: "LTND_D79_K2_D" }],
      },
      {
        text: "Đò chỉ được rời bến khi mọi người đã ngồi ổn định, xe đạp, xe máy đã xếp gọn: dắt xe lên đò thì để xe đúng chỗ người lái chỉ, rồi ngồi xuống.",
        basis: [{ other: "LTND_D79_K2_C" }],
      },
      {
        text: "Có giông, bão: đò không được rời bến. Em đừng nài người lái chở đi cho kịp giờ học – chờ trời yên hoặc báo thầy cô, bố mẹ.",
        basis: [{ other: "LTND_D78_K3_D" }],
      },
      {
        text: "Mặc áo phao, cài chặt khóa suốt chuyến đi, kể cả khi em biết bơi. Ngồi yên giữa đò: không đứng dậy, không đùa nghịch, không ngồi lên mép đò, không thò tay chân xuống nước.",
      },
    ],
    questions: [
      {
        id: "ben-pha",
        art: { backdrop: "song", road: "thang", props: ["ben-pha"] },
        prompt: "Đường dẫn xuống bến phà sang sông. Biển nào báo trước?",
        answer: "W.217",
        easy: ["W.212", "W.211"],
        hard: ["W.216a", "I.434a"],
        why: 'W.217 "Bến phà" vẽ ô tô trên phà, dưới là sóng nước: người tham gia giao thông phải tuân theo nội quy bến phà.',
      },
      {
        id: "doc-xuong-ben",
        art: { backdrop: "song", road: "doc-xuong", props: ["ben-pha"] },
        prompt: "Đường dẫn xuống bến dốc và dài, xe dễ trôi về phía mép nước. Biển nào báo trước?",
        answer: "W.219",
        easy: ["W.220", "W.221a"],
        hard: ["W.220", "P.130"],
        why: 'W.219 "Dốc xuống nguy hiểm" vẽ dốc đi xuống từ trái sang phải. W.220 vẽ ngược lại là dốc LÊN. Xuống dốc ra bến: bóp phanh đều, đi chậm, không thả trôi.',
      },
      {
        id: "cau-dan-hep",
        art: { backdrop: "song", road: "thang", props: ["ben-pha"] },
        prompt: "Cầu dẫn xuống phà hẹp, chỉ một xe đi được. Biển nào bắt em dừng lại nhường xe đang đi ngược chiều lên bến?",
        answer: "P.132",
        easy: ["P.102", "P.130"],
        hard: ["I.406", "W.203b"],
        why: "P.132 là biển tròn viền đỏ, có hai mũi tên ngược chiều: em phải dừng lại nhường xe đi ngược chiều. I.406 cũng hai mũi tên nhưng là biển vuông nền xanh – ngược lại, chiều của em được ưu tiên đi trước.",
      },
      {
        id: "cam-dung-do-ben",
        art: { backdrop: "song", road: "thang", props: ["ben-pha"] },
        prompt: "Sát bến phà, đường phải luôn thông thoáng cho xe lên xuống phà. Biển nào cấm cả dừng xe lẫn đỗ xe?",
        answer: "P.130",
        easy: ["P.131a", "P.102"],
        hard: ["P.131a", "I.434a"],
        why: "P.130 có HAI vạch chéo đỏ: cấm cả dừng lẫn đỗ. P.131a chỉ có MỘT vạch chéo: cấm đỗ, nhưng vẫn được dừng chốc lát.",
      },
      {
        id: "bao-hieu-ben-khach",
        art: { backdrop: "lang", road: "mat-song", props: ["ben-do"] },
        prompt: "Em đang ngồi trên đò giữa sông. Báo hiệu nào trên bờ báo cho tàu thuyền: phía trước có bến khách ngang sông?",
        answer: "C4.6",
        easy: ["C4.2", "C4.7"],
        hard: ["C4.2", "C1.15"],
        why: "Báo hiệu đường thủy C4.6 nền xanh lam, vẽ con phà màu trắng trên dải nước: tàu thuyền đi qua phải thận trọng. Biển này khác biển W.217 tam giác vàng ở đường bộ.",
      },
      {
        id: "cam-boi-loi",
        art: { backdrop: "lang", road: "mat-song", props: ["ben-do"] },
        prompt: "Gần bến đò nước sâu, tàu thuyền qua lại liên tục. Báo hiệu nào cấm mọi hình thức bơi lội?",
        answer: "C1.15",
        easy: ["C1.12", "C1.6"],
        hard: ["C1.12", "C4.6"],
        why: "C1.15 vẽ người bơi trên sóng nước, có viền và gạch chéo đỏ: cấm bơi lội. Thấy báo hiệu này, em tuyệt đối không xuống tắm, bơi, kể cả khi đi cùng bạn bè.",
      },
      {
        id: "han-che-tao-song",
        art: { backdrop: "lang", road: "mat-song", props: ["ben-do"] },
        prompt: "Đò nhỏ đang đón khách ở bến. Báo hiệu nào bắt tàu thuyền chạy qua phải hạn chế tạo sóng?",
        answer: "C1.6",
        easy: ["C1.15", "C1.3"],
        hard: ["C1.4", "C4.7"],
        why: "C1.6 vẽ hai làn sóng: người lái tàu phải điều khiển để hạn chế tạo sóng, không gây nguy hiểm cho đò nhỏ và người đang lên xuống bến.",
      },
    ],
  },
];

/** Ba tuyến theo vùng miền – học sinh chọn tuyến giống đường mình đi thật. */
export const ROUTES = [
  {
    id: "thanh-pho",
    name: "Tuyến thành phố",
    emoji: "🏙️",
    stations: ["ngo-hem", "duong-pho", "nga-tu", "vong-xuyen", "thi-cong", "ben-xe-buyt", "qua-duong", "cong-truong-hoc"],
  },
  {
    id: "song-nuoc",
    name: "Tuyến đồng bằng, sông nước",
    emoji: "🌾",
    stations: ["ngo-hem", "duong-lang", "cau-duong-ngam", "ben-pha", "duong-sat", "qua-duong", "cong-truong-hoc"],
  },
  {
    id: "mien-nui",
    name: "Tuyến miền núi",
    emoji: "⛰️",
    stations: ["ngo-hem", "duong-lang", "deo-nui", "cau-duong-ngam", "qua-duong", "cong-truong-hoc"],
  },
] as const;

export function stationById(id: string): Station | undefined {
  return STATIONS.find((s) => s.id === id);
}
