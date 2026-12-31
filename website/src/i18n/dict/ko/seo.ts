// Từ điển SEO (tiêu đề, mô tả trang, HTML xuất sẵn) (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Mũ bảo hiểm đạt chuẩn: cấu tạo, nhãn và dấu CR": "베트남 오토바이 헬멧: 구조·라벨·CR 적합 마크",
  "Xem các loại mũ bảo hiểm và từng bộ phận. Học cách đọc nhãn, nhận ra dấu hợp quy CR và chọn mũ vừa đầu.":
    "헬멧의 종류와 부품을 살펴보고, 라벨 읽는 법, 베트남 CR 적합 마크 확인법과 알맞은 크기 고르는 법을 배웁니다.",
  "Nhận biết xe trên đường: xe đạp điện, xe máy và ô tô": "베트남의 도로 차량 구별하기: 전기자전거·오토바이·자동차",
  "Phân biệt các loại xe qua đặc điểm nhận biết, xem xe nào thuộc nhóm ưu tiên và thực hành ghép biển báo với xe.":
    "차량의 특징을 보고 종류와 통행 우선 차량을 구별하고, 교통표지를 차량과 연결해 봅니다.",
  "Cấu tạo xe đạp, xe điện và xe máy qua mô hình 3D": "자전거·전기 이륜차·오토바이 부품을 3D로 보기",
  "Bóc tách mô hình 3D để xem từng bộ phận của xe. Chọn phanh, đèn hoặc bộ phận khác để đọc công dụng và căn cứ liên quan.":
    "3D 모형을 분해해 브레이크, 조명 등 부품의 역할과 베트남의 관련 기준을 확인합니다.",
  "Kiểm tra xe trước khi đi: phanh, đèn, còi và lốp": "출발 전 점검: 브레이크·조명·경적·타이어",
  "Thử kiểm tra xe đạp, xe điện hoặc xe gắn máy. Quan sát từng bộ phận, chọn Đạt hoặc Cần sửa rồi quyết định xe có nên đi tiếp.":
    "베트남 교통안전 실습에서 자전거, 전기 이륜차 또는 모페드를 점검하고 정상인 부품과 수리가 필요한 부품을 구분합니다.",
  "Sạc pin xe điện an toàn: nhận ra nguy cơ cháy": "전기 이륜차 안전 충전: 화재 위험 찾기",
  "Tìm nguy cơ trong góc sạc mô phỏng, từ sạc qua đêm đến đồ dễ cháy gần xe, rồi đọc cách sửa từng lỗi.":
    "베트남 안전교육용 모의 충전 공간에서 밤새 충전하거나 탈 수 있는 물건을 가까이 두는 등 위험 요소를 찾고 대처법을 배웁니다.",
  "Con đường đến trường: cách đi an toàn và ghép biển báo": "베트남 통학로: 안전한 통행과 교통표지 맞추기",
  "Qua 13 trạm, nhận biết các đoạn đường thường gặp như ngã tư, vòng xuyến và cổng trường, rồi luyện chọn biển báo phù hợp.":
    "교차로, 회전교차로, 학교 정문 등 13개 지점에서 안전한 통행 방법을 배우고 상황에 맞는 교통표지를 골라 봅니다.",
  "Điểm nguy hiểm trên đường đến trường qua ảnh học sinh": "베트남 통학로 위험 지점: 학생 사진 제보",
  "Xem học sinh ghi nhận những điểm nguy hiểm trên đường đến trường. Thầy cô duyệt bài trước khi đăng, khuôn mặt và biển số được làm mờ.":
    "학생이 통학로의 위험 지점을 사진으로 기록합니다. 교사가 게시 전에 검토하고 얼굴과 차량 번호판은 흐리게 처리합니다.",
  "Đi trong ngõ, hẻm an toàn: mép đường và lối ra khuất": "베트남의 좁은 골목: 보행 위치와 시야가 가려진 출구",
  "Nhận biết ngõ hẹp, học cách đi bộ khi không có vỉa hè và quan sát khi xe đạp ra đầu ngõ bị che tầm nhìn.":
    "보도가 없는 골목에서 어디로 걸어야 하는지, 시야가 가려진 출구로 자전거를 타고 나올 때 무엇을 살펴야 하는지 배웁니다.",
  "Đi đường làng an toàn: gia súc, ổ gà và biển cảnh báo": "베트남 마을길: 가축·도로 파임·주의 표지",
  "Tập nhận biết biển cảnh báo gia súc và đường gồ ghề. Học cách quan sát, giảm tốc và chờ khi có vật nuôi qua đường.":
    "가축과 고르지 않은 노면을 알리는 표지를 구별하고, 가축이 도로를 건널 때 감속하고 살피며 기다리는 법을 배웁니다.",
  "Qua cầu hẹp và đường ngầm: nhường xe, tránh nước tràn": "베트남의 좁은 다리와 침수 도로: 양보와 물길 피하기",
  "Học khi nào nên chờ ở đầu cầu hẹp và vì sao phải tránh đường ngầm có nước tràn. Luyện nhận biết biển báo phù hợp.":
    "좁은 다리 입구에서 기다려야 할 때와 물이 흐르는 낮은 도로를 피해야 하는 이유, 관련 주의 표지를 배웁니다.",
  "Qua đường ngang đường sắt: đèn đỏ, rào chắn và vạch dừng": "베트남 철도 건널목: 적색 신호·차단기·정지선",
  "Nhận biết tín hiệu đường ngang, nơi dừng trước vạch và cách quan sát hai phía tại chỗ không có người gác hoặc rào chắn.":
    "건널목 신호를 구별하고, 정지할 위치와 관리인이나 차단기가 없는 곳에서 양쪽을 살피는 방법을 배웁니다.",
  "Đi đường phố lớn: làn xe đạp và điểm mù xe tải, xe buýt": "베트남의 큰길: 자전거 통행 구역과 대형 차량 사각지대",
  "Nhận biết phần đường dành cho xe thô sơ và những vị trí tài xế xe tải, xe buýt khó nhìn thấy khi đi trên đường nhiều làn.":
    "자전거가 다니는 구역을 알아보고, 여러 차로가 있는 도로에서 트럭과 버스 운전자가 보기 어려운 위치를 배웁니다.",
  "Qua ngã tư an toàn: đèn giao thông, vạch dừng và xe rẽ": "베트남 교차로: 신호등·정지선·회전 차량",
  "Học cách đọc tín hiệu đèn, nhận biết vạch dừng và quan sát xe rẽ khi đi bộ qua đường ở ngã tư.":
    "신호등과 정지선을 알아보고, 교차로에서 길을 건널 때 회전하는 차량을 살피는 법을 배웁니다.",
  "Qua vòng xuyến: nhận biết biển và nhường đường đúng bên": "베트남 회전교차로: 표지와 양보해야 하는 방향",
  "So sánh nút giao có và không có báo hiệu vòng xuyến để biết phải nhường xe từ phía nào. Luyện nhận biết biển báo.":
    "회전교차로 표지가 있는 교차로와 없는 교차로를 비교해 어느 쪽에서 오는 차량에 양보하는지 배우고 표지를 구별합니다.",
  "Đi qua đoạn đường thi công an toàn: cách đi và biển báo": "베트남 도로 공사 구간: 표지와 안전한 통과 방법",
  "Nhận biết biển công trường, rào chắn và lối đi được hướng dẫn. Tập quan sát và giảm tốc khi đường thu hẹp.":
    "공사 표지, 차단 시설, 안내된 통로를 알아보고, 도로가 좁아지는 곳에서 앞을 살피고 감속하는 법을 연습합니다.",
  "Đi xe buýt đến trường: chờ xe, lên xuống và qua đường": "베트남 버스 정류장: 기다리기·타고 내리기·길 건너기",
  "Học cách chờ và lên xuống ở điểm dừng xe buýt, nhận biết biển điểm dừng và chọn lúc, chỗ an toàn để qua đường sau khi xuống.":
    "버스를 기다리는 위치와 정류장 표지를 알아보고, 내린 뒤 언제 어디에서 길을 건널지 배웁니다.",
  "Đi bộ qua đường an toàn: vạch kẻ, đèn và cầu vượt": "베트남에서 길 건너기: 신호등·횡단보도·육교",
  "Nhận biết nơi sang đường dành cho người đi bộ. Học cách quan sát và ra hiệu khi không có đèn, vạch kẻ, cầu vượt hay hầm chui.":
    "보행자가 건널 수 있는 곳을 알아보고, 횡단 시설이 없을 때 차량을 살피고 신호하는 방법을 배웁니다.",
  "An toàn trước cổng trường: đi trên vỉa hè và qua đường": "베트남 학교 정문 앞: 안전하게 걷고 건너기",
  "Nhận biết biển cảnh báo trẻ em. Học cách đi trên vỉa hè và qua đường tại vạch khi cổng trường đông lúc tan học.":
    "어린이 주의 표지를 알아보고, 하교 시간에 붐비는 학교 앞에서 보도와 지정 횡단 지점을 이용하는 법을 배웁니다.",
  "Đi đường đèo an toàn: cua gấp, dốc và đá lở": "베트남 산길: 급커브·경사·낙석 주의",
  "Nhận biết biển cua nguy hiểm, dốc và đá lở. Học cách quan sát, giảm tốc khi đường hẹp, trơn hoặc có sương.":
    "급커브, 경사, 낙석을 알리는 표지를 알아보고, 좁거나 미끄럽거나 안개 낀 도로에서 살피고 감속하는 법을 배웁니다.",
  "Qua bến phà, bến đò an toàn: lên xuống và mặc áo phao": "베트남 나루터와 도선: 승하선과 구명조끼",
  "Học cách xếp hàng, lên xuống theo hướng dẫn và mặc áo phao khi đi đò. Nhận biết biển báo ở bến và trên đường thủy.":
    "줄을 서고 안내에 따라 타고 내리며 여객선에서 구명조끼를 입는 법을 배웁니다. 나루터와 수로의 표지도 알아봅니다.",
  "Giao Thông Học Đường – Luật giao thông Việt Nam và điểm mù": "베트남 교통법규와 차량 사각지대 3D | Giao Thông Học Đường",
  "Giao Thông Học Đường (giaothonghocduong.com) giúp học sinh học luật giao thông Việt Nam, luyện nhường đường và khám phá điểm mù xe lớn bằng mô phỏng 3D.":
    "Giao Thông Học Đường(giaothonghocduong.com)에서 베트남 교통법규와 교차로 통행 우선순위를 배우고 대형 차량 사각지대를 3D로 체험하세요.",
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
  "Vai của bạn: {vai}. Loại điểm mù: {loai}.": "내 역할: {vai}. 사각지대 유형: {loai}.",
};
export default dict;
