// Từ điển Sạc pin an toàn (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Khuyến cáo người dân các kỹ năng phòng, chống cháy, nổ khi sạc xe điện": "전기차 충전 시 화재·폭발 예방 요령에 관한 국민 권고",
  "Cục Cảnh sát Phòng cháy, chữa cháy và cứu nạn, cứu hộ – Cổng thông tin điện tử Bộ Công an": "소방·구조 경찰국 – 공안부 전자정보 포털",
  "Giờ sạc": "충전 시간",
  "Đồng hồ chỉ 19:30, bố mẹ đang ở nhà, mọi người còn thức.": "시계가 19:30을 가리키고, 부모님이 집에 계시며 모두 깨어 있다.",
  "Đồng hồ chỉ 23:30, cả nhà đã đi ngủ mà xe vẫn cắm sạc tới sáng.": "시계가 23:30을 가리키고, 가족 모두 잠들었는데 아침까지 충전기를 꽂아 둔다.",
  "Sạc lúc có người lớn thức để kịp phát hiện sự cố. Rút sạc trước khi đi ngủ hoặc ra khỏi nhà – không sạc qua đêm.":
    "어른이 깨어 있을 때 충전해야 문제를 바로 알아챌 수 있다. 자기 전이나 외출 전에 충전기를 뽑자 – 밤새 충전하지 말자.",
  "ngừng sạc điện trước khi ra khỏi nhà hoặc đi ngủ, tuyệt đối không sạc qua đêm và không có người lớn ở nhà.":
    "외출하거나 잠자기 전에는 충전을 멈추고, 절대로 밤새 충전하거나 집에 어른이 없을 때 충전하지 말 것.",
  "Đồ quanh xe": "자전거 주변 물건",
  "Quanh xe để trống, không có đồ dễ cháy.": "자전거 주변이 비어 있고 불에 잘 타는 물건이 없다.",
  "Thùng các-tông, chăn cũ chất sát bên xe đang sạc.": "골판지 상자와 낡은 이불이 충전 중인 자전거 바로 옆에 쌓여 있다.",
  "Pin, bộ sạc nóng lên khi sạc. Để đồ dễ cháy sát bên, chỉ một tia lửa là cháy lan.":
    "충전할 때 배터리와 충전기가 뜨거워진다. 옆에 불에 잘 타는 물건이 있으면 불똥 하나로 불이 번진다.",
  "Khi sạc điện không để xe, ắc quy, pin, bộ sạc bên trên hoặc gần các vật dụng, hàng hóa dễ cháy, nổ gần nguồn lửa, nguồn nhiệt, thiết bị sinh lửa sinh nhiệt.":
    "충전할 때는 차량, 축전지, 배터리, 충전기를 불에 타거나 폭발하기 쉬운 물건·상품 위나 근처, 불·열원, 불이나 열을 내는 기기 근처에 두지 말 것.",
  Pin: "배터리",
  "Vỏ pin phẳng, không nứt.": "배터리 케이스가 평평하고 금이 없다.",
  "Vỏ pin phồng lên, có vết nứt.": "배터리 케이스가 부풀고 금이 갔다.",
  "Pin phồng, nứt là dấu hiệu hỏng – không sạc nữa, nhờ người lớn mang đi thay pin mới.":
    "부풀거나 금 간 배터리는 고장이다 – 더 이상 충전하지 말고 어른께 새 배터리로 바꿔 달라고 하자.",
  "khi ắc quy, pin có dấu hiệu phù, nứt… cần thay thế ắc quy, pin mới.":
    "축전지·배터리가 부풀거나 금 가는 등의 징후가 있으면… 새 축전지·배터리로 교체해야 한다.",
  "Bộ sạc": "충전기",
  "Bộ sạc đi theo xe, đúng loại của hãng.": "충전기는 자전거와 함께 온 제조사 정품이다.",
  "Bộ sạc cũ hỏng, nhà mua tạm một cái ngoài chợ, không rõ có hợp với xe không.":
    "예전 충전기가 고장 나서 시장에서 임시로 하나 샀는데, 자전거에 맞는지 모른다.",
  "Bộ sạc phải đúng loại, đồng bộ với pin của xe và rõ nguồn gốc.": "충전기는 알맞은 종류로, 자전거 배터리와 맞고 출처가 분명해야 한다.",
  "khi thay thế các thiết bị, linh kiện, ắc quy, pin, bộ sạc… cần lựa chọn đúng chủng loại ắc quy, pin phù hợp, đồng bộ với các thông số quy định của sạc điện, động cơ và bộ điều khiển, không sử dụng loại không rõ nguồn gốc;":
    "기기, 부품, 축전지, 배터리, 충전기 등을 교체할 때는… 충전기·모터·컨트롤러의 규정 사양과 맞는 올바른 종류의 적합한 축전지·배터리를 고르고, 출처를 알 수 없는 제품을 쓰지 말 것;",
  "Lúc cắm sạc": "충전을 시작할 때",
  "Đi học về, em để xe nghỉ hơn 20 phút rồi mới cắm sạc.": "학교에서 돌아와 20분 넘게 자전거를 쉬게 한 뒤에 충전기를 꽂았다.",
  "Vừa đi học về 2 phút, xe còn nóng, em cắm sạc ngay.": "집에 온 지 2분, 자전거가 아직 뜨거운데 바로 충전기를 꽂았다.",
  "Chạy xong pin còn nóng – chờ khoảng 20 phút cho nguội rồi mới sạc; không sạc quá 8 giờ liên tục.":
    "달린 직후에는 배터리가 아직 뜨겁다 – 20분쯤 식힌 뒤 충전하고, 8시간 넘게 연속으로 충전하지 말자.",
  "sau khi sử dụng phải chờ bình điện nguội khoảng 20 phút rồi mới bắt đầu sạc, không sạc ngay sau khi chạy xe, không sạc quá 8 giờ liên tục":
    "사용 후에는 배터리가 식도록 약 20분 기다린 뒤 충전을 시작하고, 주행 직후 바로 충전하지 말며, 8시간 넘게 연속으로 충전하지 말 것",
  "Khóa điện xe": "자전거 전원 키",
  "Khóa điện của xe đã tắt trước khi cắm sạc.": "충전기를 꽂기 전에 전원 키를 껐다.",
  "Khóa điện của xe vẫn bật trong lúc sạc.": "충전하는 동안 전원 키가 켜져 있다.",
  "Vừa sạc vừa để khóa điện bật làm bộ sạc hoạt động sai, pin có thể nóng lên – tắt khóa điện rồi mới sạc.":
    "전원 키를 켠 채 충전하면 충전기가 잘못 작동하고 배터리가 뜨거워질 수 있다 – 키를 끈 뒤에 충전하자.",
  "khi sạc điện cần ngắt khóa điện nguồn, nếu không sẽ ảnh hưởng đến quá trình sạc điện":
    "충전할 때는 전원 키를 꺼야 하며, 그렇지 않으면 충전 과정에 영향을 준다",
  "Dây sạc, ổ cắm": "충전 케이블·콘센트",
  "Dây sạc còn nguyên vỏ, ổ cắm khô ráo.": "케이블 피복이 멀쩡하고 콘센트가 말라 있다.",
  "Dây sạc bị chuột cắn tróc vỏ, ổ cắm ẩm ướt.": "쥐가 케이블 피복을 갉아 벗겨졌고 콘센트가 축축하다.",
  "Dây hở, ổ cắm ẩm dễ chập điện – báo người lớn thay dây, sửa ổ cắm trước khi sạc.":
    "드러난 전선과 축축한 콘센트는 합선되기 쉽다 – 충전 전에 어른께 알려 케이블을 바꾸고 콘센트를 고치자.",
  "Ổ sạc bị ẩm ướt, sạc nơi không thông thoáng để thiết bị có thể tản nhiệt; dây dẫn điện được đấu nối không bảo đảm yêu cầu kỹ thuật":
    "충전 콘센트가 축축함, 기기가 열을 식힐 수 없는 통풍이 안 되는 곳에서 충전함, 전선 연결이 기술 요건을 충족하지 않음",
  "Nơi sạc": "충전 장소",
  "Góc sạc khô ráo, cửa sổ mở, thoáng gió.": "충전하는 곳이 건조하고 창문이 열려 있어 바람이 잘 통한다.",
  "Xe sạc trong kho nhỏ đóng kín cửa, nóng bức.": "문을 꼭 닫은 덥고 좁은 창고에서 충전하고 있다.",
  "Sạc ở nơi khô ráo, thoáng gió để pin, bộ sạc tản nhiệt; tránh phòng kín.":
    "배터리와 충전기가 열을 식힐 수 있게 건조하고 바람이 잘 통하는 곳에서 충전하고, 밀폐된 방은 피하자.",
  "Sạc điện ở nơi khô ráo thoáng mát, khi sạc trong phòng cần tránh nơi kín đảm bảo điều kiện thông thoáng gió tốt":
    "건조하고 서늘하며 통풍이 잘되는 곳에서 충전하고, 실내에서 충전할 때는 밀폐된 곳을 피해 환기가 잘되게 할 것",
  "Góc sạc xe đạp điện trong nhà – chạm vào những chỗ em thấy nguy hiểm": "집 안 전기자전거 충전 구석 – 위험하다고 생각하는 곳을 누르세요",
  "🌙 Cả nhà đã ngủ": "🌙 가족 모두 잠듦",
  "☀️ Bố mẹ ở nhà": "☀️ 부모님 계심",
  "Kho đóng kín, nóng": "닫힌 더운 창고",
  "Cửa sổ mở, thoáng gió": "창문 열림, 통풍",
  BẬT: "켜짐",
  TẮT: "꺼짐",
  "Vừa về 2 phút": "온 지 2분",
  "Đã nghỉ 25 phút": "25분 쉬었음",
  "SẠC CHỢ ?": "출처 불명 ?",
  "SẠC THEO XE": "정품 충전기",
  "Chuyên đề · Xe điện": "주제 · 전기차",
  "Sạc pin xe điện an toàn": "전기차 배터리 안전하게 충전하기",
  "Nhiều vụ cháy xe điện bắt đầu từ lúc sạc pin. Tìm những điều nguy hiểm trong góc sạc này – mỗi lượt có 2 đến 4 chỗ cần sửa.":
    "전기차 화재는 충전할 때 시작되는 경우가 많다. 이 충전 구석에서 위험한 곳을 찾아보자 – 판마다 고쳐야 할 곳이 2~4군데 있다.",
  "Trò chơi: Kiểm tra xe trước khi đi": "게임: 출발 전 차량 점검",
  "Chạm vào số trên hình (hoặc nút ở danh sách) để đánh dấu chỗ nguy hiểm, chạm lần nữa để bỏ.":
    "그림의 숫자(또는 목록의 버튼)를 눌러 위험한 곳을 표시하고, 다시 누르면 취소된다.",
  "Tìm đúng {dung}/{tong} chỗ nguy hiểm": "위험한 곳 {dung}/{tong}군데 찾음",
  "đánh dấu nhầm {n} chỗ an toàn": "안전한 곳 {n}군데 잘못 표시",
  "Đã đánh dấu {n} chỗ nguy hiểm": "위험한 곳 {n}군데 표시함",
  "Nguy hiểm!": "위험!",
  "Nguy hiểm?": "위험?",
  Đúng: "정답",
  Sai: "오답",
  "NGUY HIỂM": "위험",
  "An toàn": "안전",
  "em đánh dấu nhầm": "잘못 표시했어요",
  "em bỏ sót": "놓쳤어요",
  "Khuyến cáo của Cục Cảnh sát PCCC và CNCH": "소방·구조 경찰국 권고",
  "Lượt mới": "새 판",
  "Kiểm tra": "확인",
  "Ghi nhớ khi sạc xe điện": "전기차 충전할 때 기억하자",
  "<b>Không sạc qua đêm</b>, rút sạc trước khi đi ngủ hoặc ra khỏi nhà; sạc khi có người lớn ở nhà.":
    "<b>밤새 충전하지 말자</b>. 자기 전이나 외출 전에 충전기를 뽑고, 어른이 집에 있을 때 충전하자.",
  "Chạy xe về <b>chờ khoảng 20 phút</b> cho pin nguội rồi mới sạc; không sạc quá 8 giờ liên tục; tắt khóa điện của xe khi sạc.":
    "타고 돌아오면 <b>20분쯤 기다려</b> 배터리를 식힌 뒤 충전하자. 8시간 넘게 연속 충전하지 말고, 충전할 때는 전원 키를 끄자.",
  "Sạc ở <b>nơi khô ráo, thoáng gió</b>, xa đồ dễ cháy và nguồn nhiệt.":
    "<b>건조하고 바람이 잘 통하는 곳</b>에서, 불에 잘 타는 물건과 열원에서 멀리 떨어져 충전하자.",
  "Dùng <b>bộ sạc đúng loại</b>, rõ nguồn gốc; pin phồng, nứt thì không sạc nữa – nhờ người lớn thay pin mới.":
    "<b>알맞은 충전기</b>, 출처가 분명한 것을 쓰자. 배터리가 부풀거나 금 갔으면 충전하지 말고 어른께 교체를 부탁하자.",
  "Không tự ý độ xe, lắp thêm còi, đèn hay thiết bị vào hệ thống điện của xe.": "마음대로 자전거를 개조하거나 경적, 라이트, 기기를 전기 장치에 덧달지 말자.",
  "Thấy pin bốc khói, có mùi khét: tránh xa xe và báo ngay cho người lớn.":
    "배터리에서 연기가 나거나 탄 냄새가 나면 자전거에서 멀리 떨어지고 바로 어른께 알리자.",
  Nguồn: "출처",
  "Nội dung theo bài “{bai}” – khuyến cáo của {org}, đăng ngày {ngay}": '내용은 기사 "{bai}"에 따름 – {org}의 권고, {ngay} 게시',
  "Đây là khuyến cáo, không phải văn bản quy phạm pháp luật; các câu trích là nguyên văn bài viết. Hình căn phòng là minh hoạ.":
    "이것은 권고이며 법규 문서가 아니다. 인용문은 기사 원문 그대로다(번역은 참고용). 방 그림은 예시다.",
};
export default dict;
