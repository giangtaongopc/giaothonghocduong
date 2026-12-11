// Nội dung bài học. QUY TẮC:
// - Không tự bịa mức phạt, số liệu tai nạn hay số điều luật.
// - Mọi nội dung liên quan đến luật phải có `sources`; `checked: null` nghĩa là CHƯA đối chiếu
//   văn bản gốc → giáo viên/nhóm dự án cần kiểm tra trước khi phát hành chính thức.

import type { Lesson, Source } from "./types";

const LUAT_TTATGT: Source = {
  name: "Luật Trật tự, an toàn giao thông đường bộ 2024 (Luật số 36/2024/QH15)",
  note: "Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.",
  url: "https://vbpl.vn",
  checked: null,
};

const QCVN_41: Source = {
  name: "QCVN 41:2024/BGTVT – Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ",
  note: "Đối chiếu hình dạng, màu sắc và tên gọi biển báo với phụ lục của quy chuẩn.",
  checked: null,
};

const QCVN_MU: Source = {
  name: "QCVN 2:2021/BKHCN – Quy chuẩn kỹ thuật quốc gia về mũ bảo hiểm cho người đi mô tô, xe máy",
  note: "Đối chiếu yêu cầu dấu hợp quy (CR) trên mũ.",
  checked: null,
};

const CSGT_DIEM_MU: Source = {
  name: "Khuyến cáo của Cục Cảnh sát giao thông về điểm mù của xe ô tô tải, xe container",
  note: "Đối chiếu nội dung với khuyến cáo chính thức đang được Cục CSGT tuyên truyền.",
  checked: null,
};

const LUAT_D30: Source = {
  name: "Luật Trật tự, an toàn giao thông đường bộ 2024 (Luật số 36/2024/QH15)",
  note: "Điều 30 – người đi bộ; trẻ em dưới 07 tuổi qua đường. Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.",
  url: "https://vbpl.vn",
  checked: null,
};

export const LESSONS: Lesson[] = [
  {
    slug: "bien-bao-quanh-truong",
    order: 1,
    title: "Biển báo quanh trường",
    summary: "Nhận ra 4 nhóm biển báo chính nhờ hình dạng và màu sắc.",
    icon: "signpost",
    intro: "Biển báo là “lời nhắn” của con đường. Chỉ cần nhớ hình dạng và màu sắc, bạn đã đoán được biển đó muốn nói gì – kể cả khi chưa đọc kịp chữ.",
    visual: "sign-groups",
    points: [
      "Biển báo cấm: hình tròn, viền đỏ, nền trắng – cho biết điều KHÔNG được làm.",
      "Biển báo nguy hiểm và cảnh báo: hình tam giác, viền đỏ, nền vàng – báo trước nguy hiểm để bạn chủ động phòng tránh.",
      "Biển hiệu lệnh: hình tròn, nền xanh lam – cho biết điều BẮT BUỘC phải làm.",
      "Biển chỉ dẫn: hình vuông hoặc chữ nhật, nền xanh lam – cung cấp thông tin, chỉ đường.",
      "Gần trường học thường có biển cảnh báo “Trẻ em” và “Đường người đi bộ cắt ngang”: hãy đi chậm và quan sát.",
    ],
    cards: [
      {
        sign: "tre-em",
        front: "Biển tam giác vàng có hình hai bạn nhỏ nghĩa là gì?",
        back: "Biển cảnh báo “Trẻ em”: phía trước gần trường học, nơi vui chơi. Người lái xe phải giảm tốc độ và chú ý quan sát.",
      },
      {
        sign: "nguoi-di-bo",
        front: "Biển tam giác vàng có hình người đi bộ báo điều gì?",
        back: "Sắp tới chỗ có vạch cho người đi bộ qua đường. Người lái xe giảm tốc độ và nhường đường cho người đi bộ.",
      },
      {
        sign: "cam-nguoc-chieu",
        front: "Biển tròn đỏ có vạch trắng nằm ngang nghĩa là gì?",
        back: "Biển cấm “Cấm đi ngược chiều”: không được đi vào theo chiều đặt biển – xe đạp, xe đạp điện cũng vậy.",
        tone: "danger",
      },
      {
        sign: "cho-qua-duong",
        front: "Biển vuông xanh có hình người trên vạch kẻ là biển gì?",
        back: "Biển chỉ dẫn vị trí dành cho người đi bộ sang đường. Hãy qua đường đúng chỗ này.",
        tone: "safe",
      },
    ],
    quiz: [
      {
        q: "Biển báo nguy hiểm và cảnh báo có hình dạng, màu sắc thế nào?",
        options: ["Tròn, nền xanh lam", "Tam giác, viền đỏ, nền vàng", "Vuông, nền xanh lam", "Tròn, viền đỏ, nền trắng"],
        answer: 1,
        explain: "Tam giác viền đỏ nền vàng là nhóm biển nguy hiểm và cảnh báo.",
      },
      {
        q: "Gặp biển “Trẻ em” gần cổng trường, người lái xe nên làm gì?",
        options: ["Tăng tốc để đi qua nhanh", "Giảm tốc độ, chú ý quan sát", "Bấm còi liên tục", "Không cần làm gì"],
        answer: 1,
        explain: "Biển cảnh báo trẻ em nhắc người lái xe đi chậm lại và quan sát kỹ.",
      },
      {
        q: "Biển hình tròn, nền xanh lam thuộc nhóm nào?",
        options: ["Biển cấm", "Biển chỉ dẫn", "Biển hiệu lệnh", "Biển cảnh báo"],
        answer: 2,
        explain: "Biển hiệu lệnh (tròn, xanh lam) cho biết điều bắt buộc phải làm.",
      },
    ],
    situations: ["cr-cau-vuot", "cr-duong-ray"],
    practice: ["sign-vehicle"],
    sources: [QCVN_41],
  },
  {
    slug: "xe-dap-dien-xe-may-dien",
    order: 2,
    title: "Đi xe đạp điện, xe máy điện an toàn",
    summary: "Những quy tắc cần nhớ mỗi ngày trên đường đến trường.",
    icon: "bike",
    intro: "Nhiều bạn tự đi xe đạp điện đến trường. Xe chạy êm và nhanh hơn xe đạp nên càng cần quan sát kỹ và đi đúng quy tắc.",
    visual: "e-bike-rules",
    points: [
      "Luôn đội mũ bảo hiểm và cài quai đúng quy cách khi đi xe đạp điện, xe máy điện.",
      "Đi bên phải theo chiều đi, đúng làn dành cho loại xe của mình.",
      "Không dàn hàng ngang, không lạng lách, đánh võng, không buông cả hai tay.",
      "Không che ô, không đeo tai nghe khi đang lái xe – luật cấm dùng ô, thiết bị âm thanh. Lời khuyên an toàn: dừng xe ở nơi an toàn rồi mới dùng điện thoại.",
      "Không chở quá số người cho phép, không chở vật cồng kềnh.",
      "Từ 18 giờ đến 6 giờ sáng hôm sau phải dùng đèn hoặc có báo hiệu phía trước và phía sau xe. Lời khuyên an toàn: trời mưa, chạng vạng cũng nên bật đèn; kiểm tra phanh, đèn, còi trước khi đi.",
      "Bạn chưa đủ 16 tuổi: chỉ đi xe đạp, xe đạp điện – không được điều khiển xe máy điện, xe gắn máy.",
    ],
    cards: [
      {
        front: "Đi xe đạp điện có cần đội mũ bảo hiểm không?",
        back: "Có! Đi xe đạp điện cũng phải đội mũ bảo hiểm và cài quai đúng quy cách.",
        tone: "safe",
      },
      {
        front: "Vì sao không được đi dàn hàng ngang?",
        back: "Dàn hàng ngang chiếm đường, cản trở xe khác. Xe phía sau – nhất là xe lớn – có thể không kịp tránh.",
      },
      {
        front: "Trời chưa tối hẳn có cần bật đèn?",
        back: "Nên bật. Luật bắt buộc dùng đèn từ 18 giờ đến 6 giờ sáng hôm sau; lúc chạng vạng, trời mưa, bật đèn giúp bạn nhìn rõ đường và giúp người khác nhìn thấy bạn.",
        tone: "safe",
      },
      {
        front: "Đeo tai nghe nghe nhạc khi đi xe có sao không?",
        back: "Rất nguy hiểm: bạn sẽ không nghe thấy còi xe, tiếng xe lớn đến gần. Hãy cất tai nghe khi lái xe.",
        tone: "danger",
      },
    ],
    quiz: [
      {
        q: "Bạn 14 tuổi. Loại xe nào bạn được tự điều khiển đến trường?",
        options: ["Xe máy điện", "Xe đạp điện", "Xe mô tô 110 cm³", "Cả ba loại"],
        answer: 1,
        explain: "Chưa đủ 16 tuổi thì chỉ đi xe đạp, xe đạp điện – không điều khiển xe máy điện hay xe gắn máy.",
      },
      {
        q: "Đang đi xe đạp điện thì điện thoại reo. Bạn nên làm gì?",
        options: ["Vừa đi vừa nghe", "Tấp vào lề an toàn, dừng xe rồi mới nghe", "Nhắn tin bằng một tay", "Đeo tai nghe để nghe"],
        answer: 1,
        explain: "Dừng xe ở nơi an toàn rồi mới dùng điện thoại.",
      },
    ],
    situations: ["ct-via-he", "ct-lang-lach"],
    practice: ["e-bike-3d"],
    sources: [LUAT_TTATGT],
  },
  {
    slug: "mu-bao-hiem",
    order: 3,
    title: "Đội mũ bảo hiểm đúng cách",
    summary: "Chọn mũ đạt chuẩn, đội ngay ngắn, cài quai vừa chặt.",
    icon: "hard-hat",
    intro: "Mũ bảo hiểm chỉ bảo vệ được bạn khi là mũ đạt chuẩn và được đội đúng cách. Đội lệch hoặc không cài quai, mũ có thể văng ra khi va chạm.",
    visual: "helmet-steps",
    points: [
      "Chọn mũ có dấu hợp quy (CR), vừa với đầu – không quá rộng, không quá chật.",
      "Đội ngay ngắn: vành mũ trước cách lông mày khoảng 2 ngón tay, không đẩy mũ ra sau gáy.",
      "Dây quai hai bên tạo hình chữ V ngay dưới dái tai.",
      "Cài khoá quai dưới cằm, độ chặt chỉ vừa luồn 1–2 ngón tay.",
      "Mũ đã bị va đập mạnh thì nên thay mũ mới, kể cả khi nhìn bên ngoài vẫn lành.",
    ],
    cards: [
      {
        front: "Cài quai chặt đến mức nào là vừa?",
        back: "Chỉ luồn vừa 1–2 ngón tay giữa quai và cằm. Lỏng hơn thì mũ dễ văng khi va chạm.",
        tone: "safe",
      },
      {
        front: "Mũ đội lệch ra sau gáy có bảo vệ được trán không?",
        back: "Không. Mũ phải che được trán: vành trước cách lông mày khoảng 2 ngón tay.",
        tone: "danger",
      },
      {
        front: "Làm sao biết mũ đạt chuẩn?",
        back: "Tìm dấu hợp quy CR trên mũ, mua ở cửa hàng uy tín. Mũ “thời trang” mỏng nhẹ thường không bảo vệ được đầu.",
      },
    ],
    quiz: [
      {
        q: "Quai mũ bảo hiểm cài chặt thế nào là đúng?",
        options: ["Thả lỏng cho thoải mái", "Vừa luồn 1–2 ngón tay", "Thật chặt đến khó thở", "Không cần cài nếu đi gần"],
        answer: 1,
        explain: "Vừa luồn 1–2 ngón tay: đủ chắc để mũ không văng, vẫn thoải mái.",
      },
      {
        q: "Dấu hiệu nào cho biết mũ bảo hiểm đạt chuẩn?",
        options: ["Màu sắc đẹp", "Có dấu hợp quy CR", "Giá rẻ", "Nhẹ như mũ lưỡi trai"],
        answer: 1,
        explain: "Mũ đạt chuẩn có dấu hợp quy CR.",
      },
    ],
    situations: ["th-roi-mu"],
    practice: ["helmet-fit", "helmet-label", "helmet-3d"],
    sources: [QCVN_MU, LUAT_TTATGT],
  },
  {
    slug: "di-dung-lan",
    order: 4,
    title: "Đi đúng làn, đúng phần đường",
    summary: "Đi bên phải, đúng làn của mình, chuyển làn phải quan sát.",
    icon: "route",
    intro: "Mỗi loại xe có phần đường riêng. Đi đúng làn giúp xe khác đoán được bạn sẽ đi đâu – và giữ bạn tránh xa xe lớn.",
    visual: "lanes",
    points: [
      "Đi bên phải theo chiều đi của mình.",
      "Trên một chiều đường có vạch kẻ phân làn: xe đạp, xe đạp điện (xe thô sơ) đi làn bên phải trong cùng; nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.",
      "Muốn chuyển làn: quan sát phía sau, ra tín hiệu (xi nhan hoặc giơ tay), chỉ chuyển khi an toàn.",
      "Không đi vào làn bên trái dành cho xe cơ giới (ô tô, xe máy), không đi trên vỉa hè dành cho người đi bộ.",
      "Không đi song song sát xe lớn: bên hông xe lớn là vùng tài xế khó nhìn thấy.",
    ],
    cards: [
      {
        front: "Đường có 2 làn cùng chiều, xe đạp điện đi làn nào?",
        back: "Làn bên phải trong cùng – xe đạp điện là xe thô sơ. Nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.",
        tone: "safe",
      },
      {
        front: "Trước khi chuyển làn cần làm gì?",
        back: "Quan sát phía sau, ra tín hiệu từ sớm, chỉ chuyển khi không có xe đang tới gần.",
      },
      {
        front: "Vì sao không nên đi song song với xe tải?",
        back: "Bạn nằm trong vùng mù bên hông. Nếu xe tải chuyển làn hoặc rẽ, tài xế không thấy bạn.",
        tone: "danger",
      },
    ],
    quiz: [
      {
        q: "Trên đường nhiều làn, xe đạp điện nên đi ở đâu?",
        options: ["Làn trong cùng bên trái", "Làn giữa cho nhanh", "Làn bên phải trong cùng", "Trên vỉa hè"],
        answer: 2,
        explain:
          "Xe đạp điện là xe thô sơ: trên một chiều đường có vạch kẻ phân làn phải đi làn bên phải trong cùng; nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.",
      },
      {
        q: "Trước khi chuyển làn bạn cần làm gì?",
        options: ["Chuyển thật nhanh", "Quan sát, ra tín hiệu, chuyển khi an toàn", "Bấm còi rồi chuyển", "Không cần làm gì"],
        answer: 1,
        explain: "Quan sát – ra tín hiệu – chỉ chuyển khi an toàn.",
      },
    ],
    situations: ["nt-dan-hang-ngang", "kd-xe-do-chiem", "kd-nguoc-chieu"],
    practice: ["lanes"],
    sources: [LUAT_TTATGT],
  },
  {
    slug: "qua-giao-lo",
    order: 5,
    title: "Qua giao lộ an toàn",
    summary: "Hiểu đúng đèn tín hiệu, giảm tốc và quan sát ở ngã tư.",
    icon: "traffic-cone",
    intro: "Giao lộ là nơi nhiều hướng xe gặp nhau. Phần lớn tình huống nguy hiểm xảy ra khi ai đó vội vàng hoặc không quan sát.",
    visual: "traffic-light",
    points: [
      "Đèn đỏ: dừng lại trước vạch dừng.",
      "Đèn vàng: dừng lại trước vạch dừng; nếu đã đi quá vạch dừng thì đi tiếp.",
      "Đèn vàng nhấp nháy: được đi nhưng phải giảm tốc độ, chú ý quan sát, nhường đường.",
      "Đèn xanh: được đi – nhưng vẫn quan sát vì có thể có xe vượt đèn hoặc xe rẽ.",
      "Nhường đường cho người đi bộ trên vạch kẻ đường; ra tín hiệu từ sớm khi muốn rẽ.",
      "Không dừng sát xe lớn ở ngã tư: khi rẽ, thùng xe quét vào phía trong cua.",
    ],
    cards: [
      {
        front: "Đèn vàng bật khi bạn chưa tới vạch dừng – làm gì?",
        back: "Dừng lại trước vạch dừng. Đèn vàng không phải lời mời “tăng tốc cho kịp”.",
      },
      {
        front: "Đèn vàng nhấp nháy nghĩa là gì?",
        back: "Được đi nhưng phải giảm tốc độ, chú ý quan sát và nhường đường.",
      },
      {
        front: "Đèn xanh rồi, có cần nhìn hai bên không?",
        back: "Có! Luôn quan sát trước khi đi – có thể còn xe đang vượt đèn hoặc xe đang rẽ.",
        tone: "safe",
      },
    ],
    quiz: [
      {
        q: "Đèn vàng bật khi bạn chưa tới vạch dừng. Bạn nên làm gì?",
        options: ["Tăng tốc vượt qua", "Dừng lại trước vạch dừng", "Bấm còi rồi đi", "Đi lên vỉa hè"],
        answer: 1,
        explain: "Chưa tới vạch dừng thì dừng lại; chỉ đi tiếp khi đã quá vạch dừng.",
      },
      {
        q: "Đèn vàng nhấp nháy có nghĩa là?",
        options: ["Cấm đi", "Được đi nhưng giảm tốc độ, quan sát, nhường đường", "Đèn hỏng, đi tuỳ ý", "Chỉ ô tô được đi"],
        answer: 1,
        explain: "Đèn vàng nhấp nháy: được đi nhưng phải giảm tốc, quan sát và nhường đường.",
      },
    ],
    situations: ["nt-den-vang", "nt-re-phai-do", "nb-ra-duong-chinh"],
    practice: ["yield"],
    sources: [LUAT_TTATGT, QCVN_41],
  },
  {
    slug: "di-bo-qua-duong",
    order: 6,
    title: "Đi bộ và qua đường an toàn",
    summary: "Đi đúng phần đường, qua đường đúng chỗ, quan sát xe trước khi bước xuống lòng đường.",
    icon: "footprints",
    intro:
      "Ai cũng là người đi bộ: lúc ra cổng trường, lúc xuống xe buýt, lúc sang đường mua đồ. Đi đúng chỗ và quan sát kỹ là cách tự bảo vệ mình đơn giản nhất.",
    visual: "walk-rules",
    points: [
      "Đi trên vỉa hè, lề đường hoặc đường dành riêng cho người đi bộ; đường không có vỉa hè, lề đường thì đi sát mép đường bên phải theo chiều đi của mình.",
      "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm dành cho người đi bộ, và làm theo tín hiệu, biển báo.",
      "Chỗ không có đèn tín hiệu, vạch kẻ đường, cầu vượt hay hầm: quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn và giơ tay ra hiệu khi qua.",
      "Không vượt qua dải phân cách; không đu, bám vào xe đang chạy.",
      "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt. Gặp em nhỏ, người già, người khuyết tật qua đường thì giúp đỡ.",
      "Lời khuyên an toàn: đừng lao ra từ khe giữa hai xe đang đỗ – người lái xe khó nhìn thấy bạn; khi qua đường hãy cất điện thoại, tháo tai nghe.",
    ],
    cards: [
      {
        front: "Đường không có vỉa hè, lề đường – người đi bộ đi ở đâu?",
        back: "Đi sát mép đường bên phải theo chiều đi của mình.",
      },
      {
        sign: "cho-qua-duong",
        front: "Muốn sang đường, nên qua ở đâu?",
        back: "Nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm dành cho người đi bộ – và làm theo tín hiệu, biển báo.",
        tone: "safe",
      },
      {
        front: "Không có vạch kẻ, không có đèn – qua đường thế nào?",
        back: "Quan sát các xe đang tới, chỉ qua khi bảo đảm an toàn và giơ tay ra hiệu khi qua đường.",
      },
      {
        front: "Trèo qua dải phân cách giữa đường cho nhanh có được không?",
        back: "Không. Luật không cho người đi bộ vượt qua dải phân cách.",
        tone: "danger",
      },
      {
        front: "Em nhỏ 5 tuổi muốn tự qua đường thì sao?",
        back: "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt. Hãy dắt em qua hoặc gọi người lớn giúp.",
      },
    ],
    quiz: [
      {
        q: "Đường không có vỉa hè, lề đường. Người đi bộ phải đi thế nào?",
        options: ["Đi giữa đường cho xe dễ thấy", "Đi sát mép đường bên phải theo chiều đi của mình", "Đi sát dải phân cách", "Đi bên nào cũng được"],
        answer: 1,
        explain: "Đường không có vỉa hè, lề đường thì người đi bộ đi sát mép đường bên phải theo chiều đi của mình.",
      },
      {
        q: "Cách chỗ bạn đứng một đoạn có vạch kẻ đường cho người đi bộ. Bạn nên qua đường ở đâu?",
        options: [
          "Ngay chỗ đang đứng cho nhanh",
          "Trèo qua dải phân cách",
          "Đi tới vạch kẻ đường rồi qua, làm theo đèn tín hiệu nếu có",
          "Chạy thật nhanh giữa dòng xe",
        ],
        answer: 2,
        explain: "Người đi bộ chỉ được qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm dành cho người đi bộ.",
      },
      {
        q: "Chỗ không có đèn tín hiệu, vạch kẻ đường, cầu vượt hay hầm. Khi qua đường, bạn cần làm gì?",
        options: [
          "Quan sát xe đang tới, chỉ qua khi an toàn và giơ tay ra hiệu",
          "Cúi đầu đi thật nhanh",
          "Vừa đi vừa xem điện thoại",
          "Lao ra từ khe giữa hai xe đang đỗ",
        ],
        answer: 0,
        explain: "Phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn và có tín hiệu bằng tay khi qua đường.",
      },
      {
        q: "Việc nào người đi bộ KHÔNG được làm?",
        options: ["Đi trên vỉa hè", "Qua đường ở vạch kẻ đường", "Đu, bám vào xe đang chạy", "Giơ tay ra hiệu khi qua đường"],
        answer: 2,
        explain: "Người đi bộ không được vượt qua dải phân cách, không được đu, bám vào phương tiện đang di chuyển.",
      },
      {
        q: "Em bé 5 tuổi qua đường thì phải thế nào?",
        options: ["Tự qua nếu đi nhanh", "Phải có người lớn dẫn dắt", "Chỉ cần đi cùng bạn 6 tuổi", "Qua lúc vắng xe là được"],
        answer: 1,
        explain: "Trẻ em dưới 7 tuổi khi đi qua đường phải có người lớn dẫn dắt.",
      },
    ],
    situations: ["th-bao-ve", "th-xe-banh-mi", "th-be-chay-qua"],
    sources: [LUAT_D30],
  },
  {
    slug: "diem-mu-xe-lon",
    order: 7,
    title: "Điểm mù của xe lớn",
    summary: "Nơi tài xế không thể nhìn thấy bạn – và cách tránh xa.",
    icon: "eye-off",
    intro: "Điểm mù là những vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Xe càng lớn, cabin càng cao thì vùng mù càng rộng.",
    visual: "blind-zones",
    points: [
      "Xe lớn nào cũng có 4 vùng mù: phía trước, hai bên hông, phía sau – xe container, xe tải, xe trộn bê tông, xe bồn chở xăng dầu, xe buýt, xe khách giường nằm.",
      "Ở nước ta xe chạy bên phải, tài xế ngồi bên trái → vùng mù bên PHẢI là lớn nhất.",
      "Cabin càng cao, vùng mù phía trước càng dài (xe trộn bê tông, xe container). Thân xe càng dài, vùng mù hai bên càng dài (xe container, xe khách giường nằm).",
      "Khi xe lớn rẽ, bánh sau và thùng xe đi lệch vào phía trong so với đầu xe (chênh lệch bánh xe). Đứng sát góc cua rất nguy hiểm.",
      "Xe tải lùi: tránh xa phía sau. Xuống xe buýt: đừng băng qua đầu xe. Gặp xe chở hàng nguy hiểm: giữ khoảng cách.",
      "Câu thần chú: “Nếu bạn không nhìn thấy tài xế qua gương, tài xế cũng không nhìn thấy bạn.”",
    ],
    cards: [
      {
        front: "Vùng mù phía trước",
        back: "Cabin rất cao, tài xế không thấy người và xe nhỏ đứng sát ngay trước mũi xe. Đừng chen lên trước xe lớn.",
        tone: "danger",
      },
      {
        front: "Vùng mù bên phải",
        back: "Lớn nhất, vì tài xế ngồi bên trái. Không đi song song, không vượt bên phải xe lớn.",
        tone: "danger",
      },
      {
        front: "Vùng mù bên trái",
        back: "Một vùng hẹp ngay sau cửa tài xế mà gương trái không thấy hết.",
        tone: "danger",
      },
      {
        front: "Vùng mù phía sau",
        back: "Thùng xe che kín phía sau. Giữ khoảng cách, không bám đuôi xe lớn.",
        tone: "danger",
      },
      {
        front: "Xe tải bật đèn lùi màu trắng, kêu “tít tít”",
        back: "Xe đang lùi. Thùng kín che hết phía sau – tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế.",
        tone: "danger",
      },
      {
        front: "Vừa xuống xe buýt, nhà ở bên kia đường",
        back: "Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ. Đừng băng qua đầu hay đuôi xe buýt.",
        tone: "safe",
      },
      {
        front: "Xe bồn có chữ CẤM LỬA",
        back: "Xe chở hàng nguy hiểm, dễ cháy nổ. Không đi sát, không bám đuôi, không vượt ẩu.",
      },
      {
        front: "Xe trộn bê tông dừng đèn đỏ",
        back: "Cabin rất cao nên vùng mù phía trước rất dài. Dừng phía sau xe, đừng chen lên trước mũi xe.",
      },
    ],
    quiz: [
      {
        q: "Ở Việt Nam, vùng mù lớn nhất của xe container thường ở đâu?",
        options: ["Phía trước", "Bên trái", "Bên phải", "Phía trên"],
        answer: 2,
        explain: "Tài xế ngồi bên trái nên khó quan sát bên phải nhất.",
      },
      {
        q: "Xe container bật xi nhan phải ở ngã tư, bạn đang ngay bên phải xe. Bạn nên?",
        options: ["Đi song song để rẽ cùng", "Dừng lại, lùi về phía sau, chờ xe rẽ xong", "Vượt lên trước mũi xe", "Bấm còi rồi đi tiếp"],
        answer: 1,
        explain: "Thùng xe sẽ quét vào phía trong khi rẽ phải. Lùi lại phía sau, chờ xe rẽ xong.",
      },
      {
        q: "Bạn vừa xuống xe đưa đón học sinh, nhà ở bên kia đường. Bạn nên làm gì?",
        options: [
          "Chạy ngay qua đầu xe cho nhanh",
          "Đi vòng ra sau đuôi xe rồi qua đường",
          "Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ",
          "Đứng sát bánh xe chờ",
        ],
        answer: 2,
        explain: "Xe đang dừng che khuất bạn – xe phía sau vượt lên không thấy bạn. Chờ xe đi rồi mới qua đường.",
      },
      {
        q: "Xe tải phía trước bật đèn lùi màu trắng, kêu “tít tít”. Bạn nên làm gì?",
        options: [
          "Đi vòng ra sau xe cho nhanh",
          "Tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế",
          "Đứng yên ngay sau xe để tài xế thấy",
          "Bấm chuông rồi đi qua",
        ],
        answer: 1,
        explain: "Thùng kín che hết phía sau – bạn đứng sau xe đang lùi là tài xế không thấy bạn.",
      },
      {
        q: "Vì sao xe trộn bê tông có vùng mù phía trước rất dài?",
        options: ["Vì thùng trộn luôn quay", "Vì cabin rất cao, đầu xe che mất phía dưới", "Vì xe chạy chậm", "Vì xe có nhiều bánh"],
        answer: 1,
        explain: "Mắt tài xế càng cao, phần phía dưới trước mũi xe bị đầu xe che khuất càng dài.",
      },
      {
        q: "Gặp xe bồn có chữ “CẤM LỬA” trên đường, bạn nên làm gì?",
        options: ["Bám sát phía sau cho đỡ gió", "Vượt lên bên phải thật nhanh", "Giữ khoảng cách, không bám đuôi, không vượt ẩu", "Đi song song để quan sát"],
        answer: 2,
        explain: "Xe chở hàng nguy hiểm, dễ cháy nổ, lại có vùng mù lớn. Giữ khoảng cách là an toàn nhất.",
      },
    ],
    situations: ["nt-container", "nb-xe-tai-om-cua"],
    practice: ["blind-spot"],
    sources: [CSGT_DIEM_MU, LUAT_TTATGT],
  },
];

export function getLesson(slug: string | undefined): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
