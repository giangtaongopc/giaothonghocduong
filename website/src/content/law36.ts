// Trích NGUYÊN VĂN từ tệp Doc/36_2024_QH15_444251.docx (Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15).
// Chỉ chép đúng chữ trong tệp – test law36.test.ts so khớp từng chữ, đúng điều, khoản, điểm (đối chiếu lại 23/10/2026).

export interface LawExcerpt {
  /** Điều và khoản (điểm) – ví dụ "Điều 16", "khoản 1". */
  article: string;
  clause: string;
  /** Các đoạn nguyên văn. Đoạn đầu đã bỏ số thứ tự; điểm con phía sau giữ chữ cái "i) …". */
  lines: readonly string[];
}

export const LAW36 = {
  D11_K4_B: {
    article: "Điều 11",
    clause: "khoản 4, điểm b",
    lines: [
      "Tín hiệu đèn giao thông có 03 màu, gồm: màu xanh, màu vàng, màu đỏ; có hiển thị thời gian hoặc không hiển thị thời gian. Người tham gia giao thông đường bộ phải chấp hành như sau:",
      "b) Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng; trường hợp đang đi trên vạch dừng hoặc đã đi qua vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp; trường hợp tín hiệu đèn màu vàng nhấp nháy, người điều khiển phương tiện tham gia giao thông đường bộ được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác;",
    ],
  },
  D11_K4_C: {
    article: "Điều 11",
    clause: "khoản 4, điểm c",
    lines: [
      "Tín hiệu đèn giao thông có 03 màu, gồm: màu xanh, màu vàng, màu đỏ; có hiển thị thời gian hoặc không hiển thị thời gian. Người tham gia giao thông đường bộ phải chấp hành như sau:",
      "c) Tín hiệu đèn màu đỏ là cấm đi.",
    ],
  },
  D11_K5_A: {
    article: "Điều 11",
    clause: "khoản 5, điểm a",
    lines: ["Báo hiệu của biển báo hiệu đường bộ được quy định như sau:", "a) Biển báo cấm để biểu thị các điều cấm;"],
  },
  D12_K2: {
    article: "Điều 12",
    clause: "khoản 2",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải bảo đảm tốc độ phù hợp điều kiện của cầu, đường, mật độ giao thông, địa hình, thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.",
    ],
  },
  D12_K3_B: {
    article: "Điều 12",
    clause: "khoản 3, điểm b",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "b) Có báo hiệu cảnh báo nguy hiểm hoặc có chướng ngại vật trên đường;",
    ],
  },
  D17_K1: {
    article: "Điều 17",
    clause: "khoản 1",
    lines: [
      "Trên đường không phân chia thành hai chiều xe chạy riêng biệt, hai xe đi ngược chiều tránh nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.",
    ],
  },
  D17_K2_C: {
    article: "Điều 17",
    clause: "khoản 2, điểm c",
    lines: [
      "Các trường hợp nhường đường khi tránh nhau bao gồm:",
      "c) Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.",
    ],
  },
  D24_K1: {
    article: "Điều 24",
    clause: "khoản 1",
    lines: [
      "Khi có hiệu lệnh của nhân viên gác chắn, đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe.",
    ],
  },
  D31_K4: {
    article: "Điều 31",
    clause: "khoản 4",
    lines: [
      "Người điều khiển xe thô sơ chỉ được cho xe đi hàng một, nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định; khi tham gia giao thông đường bộ trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.",
    ],
  },
  D33_K3_A: {
    article: "Điều 33",
    clause: "khoản 3, điểm a",
    lines: ["Người lái xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy không được thực hiện các hành vi sau đây:", "a) Đi xe dàn hàng ngang;"],
  },
  D9_K5: {
    article: "Điều 9",
    clause: "khoản 5",
    lines: [
      "Đua xe, tổ chức đua xe, xúi giục, giúp sức, cổ vũ đua xe trái phép; điều khiển phương tiện tham gia giao thông đường bộ lạng lách, đánh võng, rú ga liên tục.",
    ],
  },
  D11_K2_A: {
    article: "Điều 11",
    clause: "khoản 2, điểm a",
    lines: [
      "Người tham gia giao thông đường bộ phải chấp hành báo hiệu đường bộ theo thứ tự ưu tiên từ trên xuống dưới như sau:",
      "a) Hiệu lệnh của người điều khiển giao thông;",
    ],
  },
  D12_K3_A: {
    article: "Điều 12",
    clause: "khoản 3, điểm a",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "a) Tại nơi có vạch kẻ đường hoặc báo hiệu khác dành cho người đi bộ hoặc tại nơi mà người đi bộ, xe lăn của người khuyết tật đang qua đường;",
    ],
  },
  D12_K3_C: {
    article: "Điều 12",
    clause: "khoản 3, điểm c",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "c) Chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế;",
    ],
  },
  D12_K3_H: {
    article: "Điều 12",
    clause: "khoản 3, điểm h",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "h) Tránh xe đi ngược chiều hoặc khi cho xe đi phía sau vượt; khi có tín hiệu xin đường, tín hiệu khẩn cấp của xe đi cùng chiều phía trước;",
    ],
  },
  D15_K4: {
    article: "Điều 15",
    clause: "khoản 4",
    lines: [
      "Không được quay đầu xe ở phần đường dành cho người đi bộ qua đường, trên cầu, đầu cầu, gầm cầu vượt, ngầm, tại nơi đường bộ giao nhau cùng mức với đường sắt, đường hẹp, đường dốc, đoạn đường cong tầm nhìn bị che khuất, trên đường cao tốc, trong hầm đường bộ, trên đường một chiều, trừ khi có hiệu lệnh của người điều khiển giao thông hoặc chỉ dẫn của biển báo hiệu tạm thời.",
    ],
  },
  D19_K2: {
    article: "Điều 19",
    clause: "khoản 2",
    lines: [
      "Trước khi mở cửa xe, người mở cửa phải quan sát phía trước, phía sau và bên phía mở cửa xe, khi thấy an toàn mới được mở cửa xe, ra khỏi xe; không để cửa xe mở nếu không bảo đảm an toàn.",
    ],
  },
  D30_K2_A: {
    article: "Điều 30",
    clause: "khoản 2, điểm a",
    lines: [
      "Trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ được quy định như sau:",
      "a) Trẻ em dưới 07 tuổi khi đi qua đường phải có người lớn dẫn dắt;",
    ],
  },
  D31_K2: {
    article: "Điều 31",
    clause: "khoản 2",
    lines: [
      "Người điều khiển xe đạp, xe đạp máy không được thực hiện các hành vi quy định tại khoản 3 Điều 33 của Luật này; người được chở trên xe đạp, xe đạp máy khi tham gia giao thông đường bộ không được thực hiện các hành vi quy định tại khoản 4 Điều 33 của Luật này.",
    ],
  },
  D33_K3_B: {
    article: "Điều 33",
    clause: "khoản 3, điểm b",
    lines: [
      "Người lái xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy không được thực hiện các hành vi sau đây:",
      "b) Đi xe vào phần đường dành cho người đi bộ và phương tiện khác;",
    ],
  },
  D10_K1: {
    article: "Điều 10",
    clause: "khoản 1",
    lines: [
      "Người tham gia giao thông đường bộ phải đi bên phải theo chiều đi của mình, đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ và các quy tắc giao thông đường bộ khác.",
    ],
  },
  D12_K3_D: {
    article: "Điều 12",
    clause: "khoản 3, điểm d",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "d) Nơi đường bộ giao nhau cùng mức với đường bộ, đường bộ giao nhau cùng mức với đường sắt; đường hẹp, đường vòng, đường quanh co, đường đèo, dốc;",
    ],
  },
  D13_K2: {
    article: "Điều 13",
    clause: "khoản 2",
    lines: [
      "Trên đường có nhiều làn đường cho xe đi cùng chiều được phân biệt bằng vạch kẻ phân làn đường, người điều khiển phương tiện tham gia giao thông đường bộ phải cho xe đi trong một làn đường và chỉ được chuyển làn đường ở những nơi cho phép; mỗi lần chuyển làn đường chỉ được phép chuyển sang một làn đường liền kề; khi chuyển làn đường phải có tín hiệu báo trước; phải quan sát bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên mới được chuyển làn.",
    ],
  },
  D22_K3: {
    article: "Điều 22",
    clause: "khoản 3",
    lines: ["Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái."],
  },
  D12_K3_E: {
    article: "Điều 12",
    clause: "khoản 3, điểm e",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "e) Khu vực có trường học, bệnh viện, bến xe, công trình công cộng tập trung đông người, khu vực đông dân cư, chợ, khu vực đang thi công trên đường bộ, hiện trường vụ tai nạn giao thông đường bộ;",
    ],
  },
  D12_K3_I: {
    article: "Điều 12",
    clause: "khoản 3, điểm i",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "i) Điểm dừng xe, đỗ xe trên đường bộ có khách đang lên, xuống xe;",
    ],
  },
  D12_K3_K: {
    article: "Điều 12",
    clause: "khoản 3, điểm k",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "k) Gặp xe vận chuyển hàng siêu trường, siêu trọng, hàng hóa nguy hiểm; đoàn người đi bộ;",
    ],
  },
  D13_K3: {
    article: "Điều 13",
    clause: "khoản 3",
    lines: [
      "Trên một chiều đường có vạch kẻ phân làn đường, xe thô sơ phải đi trên làn đường bên phải trong cùng, xe cơ giới, xe máy chuyên dùng đi trên làn đường bên trái.",
    ],
  },
  D14_K2: {
    article: "Điều 14",
    clause: "khoản 2",
    lines: [
      "Khi vượt các xe phải vượt bên trái; trường hợp khi xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái hoặc khi xe chuyên dùng đang làm việc trên đường mà không thể vượt bên trái thì được vượt về bên phải.",
    ],
  },
  D15_K2: {
    article: "Điều 15",
    clause: "khoản 2",
    lines: [
      "Trước khi chuyển hướng, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, bảo đảm khoảng cách an toàn với xe phía sau, giảm tốc độ và có tín hiệu báo hướng rẽ hoặc có tín hiệu bằng tay theo hướng rẽ đối với xe thô sơ không có đèn báo hướng rẽ, chuyển dần sang làn gần nhất với hướng rẽ. Tín hiệu báo hướng rẽ hoặc tín hiệu bằng tay phải sử dụng liên tục trong quá trình chuyển hướng. Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.",
    ],
  },
  D15_K3: {
    article: "Điều 15",
    clause: "khoản 3",
    lines: [
      "Khi chuyển hướng, người lái xe, người điều khiển xe máy chuyên dùng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều và chỉ chuyển hướng khi không gây trở ngại hoặc nguy hiểm cho người, phương tiện khác.",
    ],
  },
  D16_K1: {
    article: "Điều 16",
    clause: "khoản 1",
    lines: [
      "Khi lùi xe, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi xe khi bảo đảm an toàn.",
    ],
  },
  D16_K2: {
    article: "Điều 16",
    clause: "khoản 2",
    lines: [
      "Không được lùi xe ở đường một chiều, khu vực cấm dừng, trên phần đường dành cho người đi bộ qua đường, nơi đường bộ giao nhau, đường bộ giao nhau cùng mức với đường sắt, nơi tầm nhìn bị che khuất, trong hầm đường bộ, trên đường cao tốc.",
    ],
  },
  D30_K1_B: {
    article: "Điều 30",
    clause: "khoản 1, điểm b",
    lines: [
      "Người đi bộ phải tuân thủ các quy định sau đây:",
      "b) Chỉ được qua đường ở những nơi có đèn tín hiệu, có vạch kẻ đường hoặc có cầu vượt, hầm dành cho người đi bộ và phải tuân thủ tín hiệu chỉ dẫn, báo hiệu đường bộ. Trường hợp không có đèn tín hiệu, vạch kẻ đường, cầu vượt, hầm dành cho người đi bộ thì phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn, khi qua đường phải có tín hiệu bằng tay;",
    ],
  },
  D31_K3: {
    article: "Điều 31",
    clause: "khoản 3",
    lines: ["Người điều khiển, người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách."],
  },
  D34_K2_B: {
    article: "Điều 34",
    clause: "khoản 2, điểm b",
    lines: [
      "Xe thô sơ bao gồm:",
      "b) Xe đạp máy, gồm cả xe đạp điện, là xe đạp có trợ lực từ động cơ, nguồn động lực từ động cơ bị ngắt khi người lái xe dừng đạp hoặc khi xe đạt tới tốc độ 25 km/h;",
    ],
  },
  D46_K1_A: {
    article: "Điều 46",
    clause: "khoản 1, điểm a",
    lines: [
      "Xe ô tô kinh doanh vận tải chở trẻ em mầm non, học sinh phải đáp ứng các yêu cầu sau đây:",
      "a) Bảo đảm các điều kiện quy định tại khoản 1 và khoản 2 Điều 35 của Luật này; có thiết bị ghi nhận hình ảnh trẻ em mầm non, học sinh và thiết bị có chức năng cảnh báo, chống bỏ quên trẻ em trên xe; có niên hạn sử dụng không quá 20 năm; có màu sơn theo quy định của Chính phủ;",
    ],
  },
  D51_K3: {
    article: "Điều 51",
    clause: "khoản 3",
    lines: ["Xe ô tô vận chuyển hàng hoá nguy hiểm phải dán biểu trưng nhận diện hàng hóa nguy hiểm; lắp đèn, tín hiệu cảnh báo."],
  },
  D22_K1: {
    article: "Điều 22",
    clause: "khoản 1",
    lines: [
      "Tại nơi đường giao nhau giữa đường không ưu tiên với đường ưu tiên hoặc giữa đường nhánh với đường chính thì xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới;",
    ],
  },
  D14_K3: {
    article: "Điều 14",
    clause: "khoản 3",
    lines: [
      "Xe xin vượt chỉ được vượt khi không có chướng ngại vật phía trước, không có xe chạy ngược chiều trong đoạn đường định vượt, xe chạy trước không có tín hiệu vượt xe khác, đã có tín hiệu rẽ phải và tránh về bên phải.",
    ],
  },
  D14_K6_C: {
    article: "Điều 14",
    clause: "khoản 6, điểm c",
    lines: ["Không được vượt xe trong trường hợp sau đây:", "c) Đường cong có tầm nhìn bị hạn chế;"],
  },
  D14_K6_G: {
    article: "Điều 14",
    clause: "khoản 6, điểm g",
    lines: ["Không được vượt xe trong trường hợp sau đây:", "g) Khi gặp xe ưu tiên;"],
  },
  D27_K4: {
    article: "Điều 27",
    clause: "khoản 4",
    lines: [
      "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này không bị hạn chế tốc độ; được phép đi không phụ thuộc vào tín hiệu đèn giao thông, đi vào đường ngược chiều, các đường khác có thể đi được; riêng đối với đường cao tốc, chỉ được đi ngược chiều trên làn dừng xe khẩn cấp; phải tuân theo hiệu lệnh của người điều khiển giao thông, biển báo hiệu tạm thời.",
    ],
  },
  D27_K5: {
    article: "Điều 27",
    clause: "khoản 5",
    lines: [
      "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.",
    ],
  },
  D11_K3: {
    article: "Điều 11",
    clause: "khoản 3",
    lines: [
      "Hiệu lệnh của người điều khiển giao thông được quy định như sau:",
      "a) Tay bên phải giơ thẳng đứng để báo hiệu cho người tham gia giao thông đường bộ ở tất cả các hướng phải dừng lại;",
      "b) Hai tay hoặc một tay dang ngang để báo hiệu cho người tham gia giao thông đường bộ ở phía trước và ở phía sau người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía bên phải và bên trái người điều khiển giao thông được đi;",
      "c) Tay bên phải giơ về phía trước để báo hiệu cho người tham gia giao thông đường bộ ở phía sau và bên phải người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía trước người điều khiển giao thông được rẽ phải; người tham gia giao thông đường bộ ở phía bên trái người điều khiển giao thông được đi tất cả các hướng; người đi bộ qua đường phải đi sau lưng người điều khiển giao thông.",
    ],
  },
  D22_K2: {
    article: "Điều 22",
    clause: "khoản 2",
    lines: ["Tại nơi đường giao nhau không có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên phải;"],
  },
  // Đoạn mở đầu của Điều 22 (ngay sau tên điều, trước khoản 1) – áp chung cho cả ba khoản
  D22_DAN: {
    article: "Điều 22",
    clause: "đoạn mở đầu",
    lines: [
      "Khi đến gần đường giao nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ và nhường đường theo quy định sau đây:",
    ],
  },
  D27_K2: {
    article: "Điều 27",
    clause: "khoản 2",
    lines: [
      "Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:",
      "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;",
      "b) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;",
      "c) Xe cứu thương đi làm nhiệm vụ cấp cứu;",
      "d) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;",
      "đ) Đoàn xe tang.",
    ],
  },
  // ── Thêm cho chế độ "Con đường đến trường" (02/11/2026) ──────────────────────────────────────────────────────
  D12_K3_DD: {
    article: "Điều 12",
    clause: "khoản 3, điểm đ",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "đ) Nơi cầu, cống hẹp, đập tràn, đường ngầm, hầm chui, hầm đường bộ;",
    ],
  },
  D12_K3_G: {
    article: "Điều 12",
    clause: "khoản 3, điểm g",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "g) Có vật nuôi đi trên đường hoặc chăn thả ở ven đường;",
    ],
  },
  D12_K3_M: {
    article: "Điều 12",
    clause: "khoản 3, điểm m",
    lines: [
      "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:",
      "m) Điều kiện trời mưa, gió, sương, khói, bụi, mặt đường trơn trượt, lầy lội, có nhiều đất đá, vật liệu rơi vãi ảnh hưởng đến an toàn giao thông đường bộ;",
    ],
  },
  D23_K1: {
    article: "Điều 23",
    clause: "khoản 1",
    lines: ["Khi đến bến phà, cầu phao, các xe phải xếp hàng theo quy định, không làm cản trở giao thông."],
  },
  D23_K3_A: {
    article: "Điều 23",
    clause: "khoản 3, điểm a",
    lines: [
      "Khi qua phà, phải chấp hành quy định sau đây:",
      "a) Khi xe xuống phà, đang ở trên phà và khi lên bến, mọi người không được ở trên xe, trừ người lái xe, người điều khiển xe máy chuyên dùng, trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh;",
    ],
  },
  D23_K3_B: {
    article: "Điều 23",
    clause: "khoản 3, điểm b",
    lines: [
      "Khi qua phà, phải chấp hành quy định sau đây:",
      "b) Khi xuống phà, xe cơ giới, xe máy chuyên dùng xuống trước, xe thô sơ, người đi bộ xuống sau; khi lên bến, người đi bộ lên trước, các phương tiện giao thông đường bộ lên sau theo hướng dẫn của người điều khiển giao thông.",
    ],
  },
  D24_K2: {
    article: "Điều 24",
    clause: "khoản 2",
    lines: [
      "Khi tới đường ngang không có người gác, chắn đường bộ, chuông, đèn tín hiệu, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe và quan sát hai phía, khi không có phương tiện giao thông đường sắt tới mới được đi qua.",
    ],
  },
  D30_K1_A: {
    article: "Điều 30",
    clause: "khoản 1, điểm a",
    lines: [
      "Người đi bộ phải tuân thủ các quy định sau đây:",
      "a) Phải đi trên vỉa hè, lề đường, đường dành riêng cho người đi bộ; trường hợp đường không có vỉa hè, lề đường, đường dành riêng cho người đi bộ thì người đi bộ phải đi sát mép đường bên phải theo chiều đi của mình;",
    ],
  },
  D30_K1_C: {
    article: "Điều 30",
    clause: "khoản 1, điểm c",
    lines: [
      "Người đi bộ phải tuân thủ các quy định sau đây:",
      "c) Không được vượt qua dải phân cách, đu, bám vào phương tiện giao thông đường bộ đang di chuyển; khi mang, vác vật cồng kềnh phải bảo đảm an toàn và không gây trở ngại cho người và phương tiện tham gia giao thông đường bộ.",
    ],
  },
  // ── Thêm cho chuyên đề "Mũ bảo hiểm" (02/11/2026) ────────────────────────────────────────────────────────────
  D33_K2: {
    article: "Điều 33",
    clause: "khoản 2",
    lines: [
      "Người lái xe, người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.",
    ],
  },
  D31_K1: {
    article: "Điều 31",
    clause: "khoản 1",
    lines: ["Người điều khiển xe đạp, xe đạp máy chỉ được chở một người, trừ trường hợp chở thêm một trẻ em dưới 07 tuổi thì được chở tối đa hai người."],
  },
  D34_K2_A: {
    article: "Điều 34",
    clause: "khoản 2, điểm a",
    lines: ["Xe thô sơ bao gồm:", "a) Xe đạp là xe có ít nhất hai bánh và vận hành do sức người thông qua bàn đạp hoặc tay quay;"],
  },
  D35_K1_A: {
    article: "Điều 35",
    clause: "khoản 1, điểm a",
    lines: [
      "Xe cơ giới, xe máy chuyên dùng tham gia giao thông đường bộ phải đáp ứng các điều kiện sau đây:",
      "a) Được cấp chứng nhận đăng ký xe và gắn biển số xe theo quy định của pháp luật;",
    ],
  },
  D33_K1_C: {
    article: "Điều 33",
    clause: "khoản 1, điểm c",
    lines: [
      "Người lái xe mô tô hai bánh, xe gắn máy chỉ được chở một người, trừ những trường hợp sau thì được chở tối đa hai người:",
      "c) Trẻ em dưới 12 tuổi;",
    ],
  },
  D33_K4: {
    article: "Điều 33",
    clause: "khoản 4",
    lines: [
      "Người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy khi tham gia giao thông đường bộ không được thực hiện các hành vi sau đây:",
      "a) Mang, vác vật cồng kềnh;",
      "b) Sử dụng ô;",
      "c) Bám, kéo hoặc đẩy các phương tiện khác;",
      "d) Đứng trên yên, giá đèo hàng hoặc ngồi trên tay lái;",
      "đ) Hành vi khác gây mất trật tự, an toàn giao thông đường bộ.",
    ],
  },
  D32_K3: {
    article: "Điều 32",
    clause: "khoản 3",
    lines: ["Không được thả vật nuôi trên đường bộ."],
  },
  // ── Thêm cho chuyên đề "Nhận biết các loại xe" (03/11/2026) ──
  D34_K1_A: {
    article: "Điều 34",
    clause: "khoản 1, điểm a",
    lines: [
      "Xe cơ giới bao gồm:",
      "a) Xe ô tô gồm: xe có từ bốn bánh trở lên chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, không chạy trên đường ray, dùng để chở người, hàng hóa, kéo rơ moóc, kéo sơ mi rơ moóc hoặc được kết cấu để thực hiện chức năng, công dụng đặc biệt, có thể được nối với đường dây dẫn điện; xe ba bánh có khối lượng bản thân lớn hơn 400 kg; xe ô tô không bao gồm xe chở người bốn bánh có gắn động cơ và xe chở hàng bốn bánh có gắn động cơ;",
    ],
  },
  D34_K1_C: {
    article: "Điều 34",
    clause: "khoản 1, điểm c",
    lines: [
      "Xe cơ giới bao gồm:",
      "c) Sơ mi rơ moóc là xe không có động cơ để di chuyển, được thiết kế, sản xuất để hoạt động trên đường bộ; được kéo bởi xe ô tô đầu kéo và có một phần đáng kể khối lượng toàn bộ đặt lên xe ô tô đầu kéo;",
    ],
  },
  D34_K1_E: {
    article: "Điều 34",
    clause: "khoản 1, điểm e",
    lines: [
      "Xe cơ giới bao gồm:",
      "e) Xe mô tô gồm: xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, trừ xe gắn máy; đối với xe ba bánh thì khối lượng bản thân không lớn hơn 400 kg;",
    ],
  },
  D34_K1_G: {
    article: "Điều 34",
    clause: "khoản 1, điểm g",
    lines: [
      "Xe cơ giới bao gồm:",
      "g) Xe gắn máy là xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, có vận tốc thiết kế không lớn hơn 50 km/h; nếu động cơ dẫn động là động cơ nhiệt thì dung tích làm việc hoặc dung tích tương đương không lớn hơn 50 cm3; nếu động cơ dẫn động là động cơ điện thì công suất của động cơ không lớn hơn 04 kW; xe gắn máy không bao gồm xe đạp máy;",
    ],
  },
  D34_K2_C: { article: "Điều 34", clause: "khoản 2, điểm c", lines: ["Xe thô sơ bao gồm:", "c) Xe xích lô;"] },
  D59_K1_A: {
    article: "Điều 59",
    clause: "khoản 1, điểm a",
    lines: ["Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:", "a) Người đủ 16 tuổi trở lên được điều khiển xe gắn máy;"],
  },
  D59_K1_B: {
    article: "Điều 59",
    clause: "khoản 1, điểm b",
    lines: [
      "Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:",
      "b) Người đủ 18 tuổi trở lên được cấp giấy phép lái xe hạng A1, A, B1, B, C1, được cấp chứng chỉ bồi dưỡng kiến thức pháp luật về giao thông đường bộ để điều khiển xe máy chuyên dùng tham gia giao thông đường bộ;",
    ],
  },
  D27_K1: {
    article: "Điều 27",
    clause: "khoản 1",
    lines: [
      "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.",
    ],
  },
  D27_K3_A: {
    article: "Điều 27",
    clause: "khoản 3, điểm a",
    lines: [
      "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:",
      "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;",
    ],
  },
  D27_K3_B: {
    article: "Điều 27",
    clause: "khoản 3, điểm b",
    lines: [
      "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:",
      "b) Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;",
    ],
  },
  D27_K3_C: {
    article: "Điều 27",
    clause: "khoản 3, điểm c",
    lines: [
      "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:",
      "c) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật có đèn nhấp nháy màu xanh.",
    ],
  },
  D20_K1: {
    article: "Điều 20",
    clause: "khoản 1",
    lines: [
      "Người lái xe, người điều khiển xe máy chuyên dùng tham gia giao thông đường bộ phải bật đèn chiếu sáng phía trước trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau hoặc khi có sương mù, khói, bụi, trời mưa, thời tiết xấu làm hạn chế tầm nhìn.",
    ],
  },
  D20_K2_A: {
    article: "Điều 20",
    clause: "khoản 2, điểm a",
    lines: [
      "Người lái xe, người điều khiển xe máy chuyên dùng phải tắt đèn chiếu xa, bật đèn chiếu gần trong các trường hợp sau đây:",
      "a) Khi gặp người đi bộ qua đường;",
    ],
  },
  // ── Thêm cho "Hành trình đến trường" – đi ô tô (28/11/2026) ──
  D10_K2: {
    article: "Điều 10",
    clause: "khoản 2",
    lines: [
      "Người lái xe và người được chở trên xe ô tô phải thắt dây đai an toàn tại những chỗ có trang bị dây đai an toàn khi tham gia giao thông đường bộ.",
    ],
  },
} as const satisfies Record<string, LawExcerpt>;

export type LawKey = keyof typeof LAW36;
