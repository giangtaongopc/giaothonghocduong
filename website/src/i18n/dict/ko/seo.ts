// Từ điển SEO (tiêu đề, mô tả trang, HTML xuất sẵn) (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Giao Thông Học Đường – Luật giao thông Việt Nam và điểm mù": "베트남 교통법규와 차량 사각지대 3D | Giao Thông Học Đường",
  "Giao Thông Học Đường (giaothonghocduong.com) giúp học sinh học luật giao thông Việt Nam, luyện nhường đường và khám phá điểm mù xe lớn bằng mô phỏng 3D.": "Giao Thông Học Đường(giaothonghocduong.com)에서 베트남 교통법규와 교차로 통행 우선순위를 배우고 대형 차량 사각지대를 3D로 체험하세요.",
  "Biển báo quanh trường: 4 nhóm biển thường gặp": "베트남 학교 주변 교통표지: 흔히 보는 네 가지 유형",
  "Giao Thông Học Đường – Đi học an toàn": "Giao Thông Học Đường – 안전하게 등교하기",
  "Giao Thông Học Đường (giaothonghocduong.com) – website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, tình huống 3D và trò chơi.":
    "Giao Thông Học Đường(giaothonghocduong.com) – 짧은 수업, 3D 상황, 게임으로 교통 법규와 대형차 사각지대를 배우는 무료 웹사이트.",
  "7 bài kiến thức an toàn giao thông cho học sinh": "학생을 위한 교통안전 수업 7가지",
  "Biển báo quanh trường, xe đạp điện, mũ bảo hiểm, đi đúng làn, qua giao lộ, đi bộ qua đường, điểm mù xe lớn – mỗi bài khoảng 3 phút, có câu hỏi ôn tập và căn cứ luật.":
    "학교 주변 표지판, 전기자전거, 헬멧, 차로 지키기, 교차로 건너기, 걸어서 길 건너기, 대형차 사각지대 – 수업마다 약 3분, 복습 문제와 법적 근거 포함.",
  "Hỏi – đáp an toàn giao thông, điểm mù xe lớn": "교통안전 묻고 답하기 – 대형차 사각지대",
  "Điểm mù xe tải ở đâu, dừng đèn đỏ cạnh xe lớn đứng chỗ nào, xe đạp điện đi làn nào, nhường đường ở vòng xuyến… – trả lời ngắn, kèm nguyên văn Luật 36/2024/QH15.":
    "트럭 사각지대는 어디일까, 빨간불에 대형차 옆에서는 어디에 서야 할까, 전기자전거는 어느 차로로 갈까, 회전교차로에서 양보는… – 짧은 답과 법률 제36/2024/QH15호 원문.",
  "Tình huống trên đường đến trường – luyện xử lý 60 giây": "등굣길 상황 – 60초 대처 연습",
  "Các tình huống 3D trên đường đến trường: xem cảnh, dừng đúng lúc nguy hiểm, chọn cách xử lý và thấy hậu quả, kèm giải thích và căn cứ luật.":
    "등굣길 3D 상황: 장면을 보고, 위험한 순간에 멈추고, 대처 방법을 골라 결과를 확인해요. 설명과 법적 근거 포함.",
  "Tình huống biến đổi – mỗi lần chơi một cảnh mới": "변형 상황 – 할 때마다 새로운 장면",
  "Máy tự sinh cảnh mới từ các tình huống đã duyệt: đổi xe, tốc độ, vị trí nhưng giữ nguyên bài học, có bảng xếp hạng.":
    "검토를 마친 상황으로 새 장면을 자동으로 만들어요. 차, 속도, 위치는 바뀌어도 배울 내용은 같고, 순위표도 있어요.",
  "Xe nào đi trước? Luyện nhường đường theo luật": "누가 먼저 갈까? 법에 따른 양보 연습",
  "Máy tự sinh ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên và tự giải theo Luật 36/2024/QH15, lời giải từng bước có căn cứ.":
    "표지판, 신호등, 긴급차가 있는 삼거리, 사거리, 회전교차로를 자동으로 만들고 법률 제36/2024/QH15호에 따라 풀어요. 근거가 있는 단계별 풀이.",
  "Tự dựng ngã tư – đặt xe, chọn đèn, xem lời giải": "사거리 직접 만들기 – 차를 놓고 신호를 고르고 풀이 보기",
  "Tự đặt xe vào ngã tư, chọn đèn tín hiệu chạy theo chu kỳ, đèn mũi tên hoặc biển ưu tiên; lời giải xe nào đi trước tự cập nhật theo màu đèn.":
    "사거리에 차를 놓고, 주기대로 바뀌는 신호등, 화살표 신호, 우선 표지판을 고르면 누가 먼저 가는지 풀이가 신호 색에 맞춰 바뀌어요.",
  "Thi thử sa hình A1 mô phỏng 3D": "A1 기능시험 3D 모의 연습",
  "Chạy thử 4 bài sa hình hạng A1 (hình số 8, đường thẳng, vạch cản, gồ ghề) trên điện thoại, bàn phím hoặc tay cầm game, chấm 100 điểm.":
    "A1급 기능시험 4개 과제(8자, 직선, 장애선, 울퉁불퉁한 길)를 휴대폰, 키보드, 게임 컨트롤러로 연습하고 100점 만점으로 채점해요.",
  "Góc nhìn tài xế – điểm mù xe lớn 3D": "운전자 시점 – 대형차 사각지대 3D",
  "Ngồi ghế tài xế xe lớn trong cảnh 3D trên đường đến trường: nhận ra điểm mù, chọn chỗ dừng an toàn, nhận huy hiệu.":
    "등굣길 3D 장면에서 대형차 운전석에 앉아 사각지대를 찾고, 안전하게 멈출 곳을 골라 배지를 받아요.",
  "Góc nhìn đa tình huống – điểm mù xe lớn qua 8 tình huống": "여러 상황 시점 – 8가지 상황으로 보는 대형차 사각지대",
  "Ngồi ghế tài xế xe tải, xe buýt, container, xe bồn, xe trộn bê tông trong 8 tình huống có đèn tín hiệu thật: rẽ phải, lùi, chuyển làn, cổng trường, ban đêm. Gương chiếu hậu thật trên mọi xe.":
    "트럭, 버스, 컨테이너 트럭, 탱크로리, 레미콘의 운전석에 앉아 실제 신호등이 있는 8가지 상황을 겪어요: 우회전, 후진, 차로 변경, 교문 앞, 밤. 모든 차에 실제 거울.",
  "Chơi nhanh – thi cả lớp bằng mã 6 số": "빠른 게임 – 6자리 코드로 반 전체가 겨루기",
  "Thầy cô tạo phòng, học sinh vào bằng mã 6 chữ số, chơi câu hỏi an toàn giao thông theo đội, chiếu kết quả lên máy chiếu.":
    "선생님이 방을 만들면 학생들이 6자리 코드로 들어와 팀별로 교통안전 문제를 풀고 결과를 프로젝터로 봐요.",
  "Hoạt động – album ảnh, bài viết, video": "활동 – 사진 앨범, 글, 동영상",
  "Album ảnh, bài viết và video các buổi trải nghiệm an toàn giao thông, thi đấu, gian hàng của Giao Thông Học Đường cùng bài học sinh gửi.":
    "Giao Thông Học Đường 교통안전 체험 활동, 대회, 부스의 사진 앨범, 글, 동영상과 학생들이 보낸 글.",
  "Điểm nguy hiểm quanh trường – học sinh gửi": "학교 주변 위험한 곳 – 학생 제보",
  "Học sinh chụp và kể lại những chỗ nguy hiểm trên đường đến trường; thầy cô duyệt trước khi đăng, khuôn mặt và biển số đã được làm mờ.":
    "학생들이 등굣길의 위험한 곳을 찍어 알려 줘요. 선생님이 검토한 뒤 게시하며, 얼굴과 번호판은 흐리게 처리했어요.",
  "Gửi bài điểm nguy hiểm quanh trường": "학교 주변 위험한 곳 제보하기",
  "Học sinh gửi ảnh và mô tả một chỗ nguy hiểm trên đường đến trường.": "학생이 등굣길 위험한 곳의 사진과 설명을 보내요.",
  "Yêu cầu gỡ ảnh": "사진 삭제 요청",
  "Cách yêu cầu gỡ ảnh có em hoặc con em mình trên trang Hoạt động của Giao Thông Học Đường.":
    "Giao Thông Học Đường 활동 페이지에서 나 또는 자녀가 나온 사진의 삭제를 요청하는 방법.",
  "Bảng xếp hạng": "순위표",
  "Bảng xếp hạng theo ngày, tuần, tháng, theo trường và lớp của người chơi Giao Thông Học Đường.": "Giao Thông Học Đường 참가자 순위표: 일·주·월별, 학교·반별.",
  "Tra cứu chứng nhận": "수료증 조회",
  "Tra cứu chứng nhận hoàn thành do Giao Thông Học Đường cấp bằng mã chứng nhận.": "Giao Thông Học Đường가 발급한 수료증을 수료증 코드로 조회해요.",
  "Tính minh bạch – nguồn và độ chính xác": "투명성 – 출처와 정확성",
  "Nội dung luật trên Giao Thông Học Đường lấy từ đâu, đối chiếu thế nào, phần nào là lời khuyên an toàn chứ không phải câu chữ của luật.":
    "Giao Thông Học Đường의 법률 내용은 어디서 왔고 어떻게 대조했는지, 어느 부분이 법 조문이 아니라 안전 조언인지.",
  "Nguồn tài liệu và tài nguyên": "자료와 출처",
  "Danh sách văn bản, tài liệu, phông chữ, thư viện và tài nguyên dùng trong Giao Thông Học Đường.":
    "Giao Thông Học Đường에서 쓰는 문서, 자료, 글꼴, 라이브러리, 리소스 목록.",
  "Chính sách dữ liệu": "데이터 정책",
  "Giao Thông Học Đường thu những dữ liệu gì của học sinh, dùng để làm gì và cách xoá.":
    "Giao Thông Học Đường가 학생의 어떤 데이터를 모으고, 어디에 쓰며, 어떻게 지우는지.",
  "Điều khoản sử dụng": "이용 약관",
  "Điều khoản sử dụng website Giao Thông Học Đường (giaothonghocduong.com).": "Giao Thông Học Đường 웹사이트(giaothonghocduong.com) 이용 약관.",
  "Trang chủ": "홈",
  "Kiến thức": "배우기",
  "Điểm mù xe lớn": "대형차 사각지대",
  "An toàn": "안전",
  "Suýt va chạm": "충돌할 뻔함",
  "Va chạm": "충돌",
  "Tình huống": "상황",
  "Góc nhìn đa tình huống": "다양한 상황 시점",
  "Giao Thông Học Đường": "Giao Thông Học Đường",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "도로교통 질서·안전법 제36/2024/QH15호",
  "bản dịch tham khảo": "참고 번역",
  "Nguyên văn tiếng Việt:": "베트남어 원문:",
  "Điểm mù xe lớn 3D": "대형차 사각지대 3D",
  "Tình huống trên đường đến trường": "등굣길 상황",
  "Xe nào đi trước?": "어느 차가 먼저 갈까?",
  "Sa hình A1": "A1 기능 시험 코스",
  "Hỏi – đáp": "묻고 답하기",
  "Mục chính": "주 메뉴",
  "Giao Thông Học Đường là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước.":
    "Giao Thông Học Đường는 학생 프로젝트이며 국가 기관의 정보 사이트가 아닙니다.",
  "Facebook Giao thông học đường": "Giao thông học đường 페이스북 페이지",
  "Nguồn và độ chính xác": "출처와 정확성",
  "Giao Thông Học Đường (giaothonghocduong.com) là website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn: học bài ngắn trước, rồi luyện bằng cảnh 3D, tình huống trên đường đến trường và trò chơi. Chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.":
    "Giao Thông Học Đường(giaothonghocduong.com)는 교통 법규와 대형차 사각지대를 배우는 무료 웹사이트예요. 짧은 수업으로 먼저 배우고, 3D 장면, 등굣길 상황, 게임으로 연습해요. 컴퓨터와 휴대폰 브라우저에서 바로 실행되고 설치가 필요 없어요.",
  Học: "배우기",
  "Điểm mù 6 loại xe lớn (3D)": "대형차 6종의 사각지대(3D)",
  "Luyện tập": "연습",
  "Tự dựng ngã tư": "교차로 직접 만들기",
  "Chơi nhanh cả lớp": "반 전체 빠른 게임",
  "Câu hỏi thường gặp": "자주 묻는 질문",
  "Khám phá kiến thức giao thông": "교통 지식 탐험",
  "Bài {n}: {x}": "{n}과: {x}",
  "Điều cần nhớ": "기억할 점",
  "Thẻ ghi nhớ": "기억 카드",
  "Câu hỏi ôn tập": "복습 문제",
  "Đáp án: {x}.": "정답: {x}.",
  Nguồn: "출처",
  "Điểm mù của {xe}": "{xe}의 사각지대",
  "Các vùng điểm mù": "사각지대 구역",
  "Ba điều cần nhớ": "기억할 세 가지",
  "Thông tin thêm": "더 알아보기",
  "Nguồn: {x}": "출처: {x}",
  "Luật nói gì?": "법은 뭐라고 할까?",
  "Xem điểm mù các loại xe khác": "다른 차의 사각지대 보기",
  "Bài học": "수업",
  "Kỹ năng an toàn (không phải câu chữ của luật): {x}": "안전 기술(법 조문이 아님): {x}",
  "Căn cứ": "근거",
  "Trên web, tình huống chạy bằng cảnh 3D: xem, dừng đúng lúc nguy hiểm, chọn cách xử lý rồi thấy hậu quả.":
    "웹사이트에서는 상황이 3D 장면으로 재생돼요. 보고, 위험한 순간에 멈추고, 대처 방법을 골라 결과를 확인해요.",
  "Hỏi – đáp an toàn giao thông": "교통안전 묻고 답하기",
  "(Lời khuyên an toàn – không phải câu chữ của luật.)": "(안전 조언 – 법 조문이 아님.)",
  "Căn cứ: Luật 36/2024/QH15, {dieu}, {khoan}.": "근거: 법률 제36/2024/QH15호, {dieu}, {khoan}.",
  "Trang này là ứng dụng chạy trên trình duyệt – hãy mở bằng trình duyệt có bật JavaScript để sử dụng.":
    "이 페이지는 브라우저에서 실행되는 앱이에요 – JavaScript를 켠 브라우저로 열어 주세요.",
  "Luật 36/2024/QH15": "법률 제36/2024/QH15호",
  "Xe lớn: {xe}": "대형차: {xe}",
  "ban đêm": "밤",
  "Bài học: {x}": "배울 점: {x}",
  "Lời khuyên an toàn: {x}": "안전 조언: {x}",
  "Căn cứ: {x}.": "근거: {x}.",
  "Góc nhìn đa tình huống – điểm mù xe lớn": "여러 상황 시점 – 대형차 사각지대",
  "Người chơi tự chọn tình huống, không cần theo thứ tự. Mỗi tình huống: đèn tín hiệu đổi màu thật, người đi đường và xe cộ chạy thật; theo dõi kính chắn gió và gương chiếu hậu, chạm vào người mình thấy, tự quyết định lúc nào cho xe đi – rồi xem lại từ trên cao, kèm căn cứ luật trích nguyên văn.":
    "상황은 순서와 상관없이 자유롭게 골라요. 상황마다 신호등이 실제로 바뀌고 사람과 차가 실제로 움직여요. 앞유리와 거울을 보고, 보이는 사람을 누르고, 언제 출발할지 스스로 정해요 – 그다음 위에서 다시 보고, 법 조문 원문 근거도 확인해요.",
  "Hai chế độ: Ít xe (chỉ người, xe thuộc tình huống) và Nhiều xe (thêm dòng ô tô, xe máy, xe buýt… dừng đèn đỏ, xếp hàng). Khi xem lại có thể ngồi vào xe khác – xe máy, xe đạp điện, ô tô, xe buýt – để thấy gương chiếu hậu của chính xe đó.":
    "두 가지 모드: 차 적게(상황 속 사람과 차만)와 차 많이(승용차, 오토바이, 버스 등이 더해져 빨간불에 멈추고 줄 서요). 다시 볼 때 오토바이, 전기자전거, 승용차, 버스 같은 다른 차에 타서 그 차의 거울을 볼 수 있어요.",
  "Khởi động – Ngồi ghế tài xế": "준비 운동 – 운전석에 앉기",
  "5 tình huống xe tải đứng yên: nhìn kính và cả 3 gương, chạm vào mọi xe máy thấy được, rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "정지한 트럭 상황 5가지: 앞유리와 거울 3개를 모두 보고, 보이는 오토바이를 모두 누른 뒤, 위에서 운전자가 볼 수 없는 차를 확인해요.",
  "{n} tình huống động": "움직이는 상황 {n}가지",
  "Vị trí người đi đường bị khuất được tính bằng cùng phép tính tầm nhìn từ ghế lái (cabin, gương) với các trang Điểm mù xe lớn; tốc độ, thời gian đèn là thông số trò chơi, không phải số liệu quy định.":
    "가려진 사람의 위치는 '대형차 사각지대' 페이지와 같은 운전석 시야 계산(운전실, 거울)으로 구해요. 속도와 신호 시간은 게임 설정값이며 규정 수치가 아니에요.",
  "Góc nhìn tài xế": "운전자 시점",
  "Xem thêm Điều khoản sử dụng": "이용 약관도 보기",
  "{x} – bài học an toàn giao thông": "{x} – 교통안전 수업",
  "Bài học ngắn khoảng 3 phút cho học sinh, có thẻ ghi nhớ và câu hỏi ôn tập.": "학생을 위한 약 3분짜리 짧은 수업으로, 기억 카드와 복습 문제가 있어요.",
  "Điểm mù {xe} – mô phỏng 3D": "{xe} 사각지대 – 3D 시뮬레이션",
  "{x} – tình huống trên đường đến trường": "{x} – 등굣길 상황",
  "Mô phỏng tình huống giao thông": "교통 상황 시뮬레이션",
  "Mô phỏng tình huống giao thông – cho xe chạy theo luật, xem vì sao": "교통 상황 시뮬레이션 – 법대로 차를 움직이고 이유를 확인",
  "Dựng ngã tư có đèn, biển, xe ưu tiên; xem đoạn đường gần trường học, công trường, xe chữa cháy; cho xe chạy theo Luật 36/2024 kèm lời giải và căn cứ.":
    "신호등·표지·우선 차량이 있는 교차로를 만들고, 학교 근처·공사 구간·소방차가 지나는 도로를 보며, 법률 36/2024호대로 차를 움직입니다. 설명과 근거 포함.",
  "Thoát Điểm Mù": "사각지대 탈출",
  "Tất cả các nhóm Thoát Điểm Mù": "사각지대 탈출 – 모든 그룹",
};
export default dict;
