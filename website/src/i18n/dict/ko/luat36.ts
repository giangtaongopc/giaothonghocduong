// Từ điển Luật 36/2024/QH15 (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Đọc cả {ref} trong văn bản luật": "법령 원문에서 {ref} 전체 읽기",
  "Xe thô sơ bao gồm:": "비동력 차량은 다음을 포함한다:",
  "a) Xe đạp là xe có ít nhất hai bánh và vận hành do sức người thông qua bàn đạp hoặc tay quay;":
    "a) 자전거는 최소 두 개의 바퀴가 있고 페달 또는 손 크랭크를 통해 사람의 힘으로 운행되는 차량이다;",
  "Người điều khiển xe đạp, xe đạp máy chỉ được chở một người, trừ trường hợp chở thêm một trẻ em dưới 07 tuổi thì được chở tối đa hai người.":
    "자전거·전동보조 자전거 운전자는 한 사람만 태울 수 있다. 다만 7세 미만 어린이 한 명을 추가로 태우는 경우에는 최대 두 사람까지 태울 수 있다.",
  "b) Xe đạp máy, gồm cả xe đạp điện, là xe đạp có trợ lực từ động cơ, nguồn động lực từ động cơ bị ngắt khi người lái xe dừng đạp hoặc khi xe đạt tới tốc độ 25 km/h;":
    "b) 전동보조 자전거(전기자전거 포함)는 모터의 보조 동력이 있는 자전거로, 운전자가 페달을 멈추거나 속도가 25 km/h에 이르면 모터 동력이 차단된다;",
  "Người điều khiển, người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "전동보조 자전거의 운전자와 탑승자는 국가기술기준에 맞는 헬멧을 쓰고 끈을 규정대로 채워야 한다.",
  "c) Xe xích lô;": "c) 시클로(인력 삼륜차);",
  "Xe cơ giới bao gồm:": "동력 차량은 다음을 포함한다:",
  "g) Xe gắn máy là xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, có vận tốc thiết kế không lớn hơn 50 km/h; nếu động cơ dẫn động là động cơ nhiệt thì dung tích làm việc hoặc dung tích tương đương không lớn hơn 50 cm3; nếu động cơ dẫn động là động cơ điện thì công suất của động cơ không lớn hơn 04 kW; xe gắn máy không bao gồm xe đạp máy;":
    "g) 모페드는 도로 운행을 위해 설계·제작된 엔진으로 달리는 이륜 또는 삼륜 차량으로 설계 속도가 50 km/h 이하인 것이다. 열기관으로 구동하면 배기량 또는 상당 용량이 50 cm3 이하, 전기 모터로 구동하면 모터 출력이 4 kW 이하이다. 모페드에는 전동보조 자전거가 포함되지 않는다;",
  "Người lái xe, người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "이륜·삼륜 오토바이, 모페드의 운전자와 탑승자는 국가기술기준에 맞는 헬멧을 쓰고 끈을 규정대로 채워야 한다.",
  "e) Xe mô tô gồm: xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, trừ xe gắn máy; đối với xe ba bánh thì khối lượng bản thân không lớn hơn 400 kg;":
    "e) 오토바이는 도로 운행을 위해 설계·제작된 엔진으로 달리는 이륜 또는 삼륜 차량(모페드 제외)이다. 삼륜차의 경우 공차 중량이 400 kg 이하이다;",
  "a) Xe ô tô gồm: xe có từ bốn bánh trở lên chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, không chạy trên đường ray, dùng để chở người, hàng hóa, kéo rơ moóc, kéo sơ mi rơ moóc hoặc được kết cấu để thực hiện chức năng, công dụng đặc biệt, có thể được nối với đường dây dẫn điện; xe ba bánh có khối lượng bản thân lớn hơn 400 kg; xe ô tô không bao gồm xe chở người bốn bánh có gắn động cơ và xe chở hàng bốn bánh có gắn động cơ;":
    "a) 자동차는 도로 운행을 위해 설계·제작되고 궤도를 달리지 않는 엔진으로 달리는 사륜 이상의 차량으로, 사람·화물 운송, 트레일러·세미트레일러 견인 또는 특수 기능·용도를 수행하도록 구성된 것(전선에 연결될 수 있는 것 포함), 공차 중량 400 kg 초과 삼륜차를 포함한다. 엔진이 달린 사륜 승객차와 사륜 화물차는 자동차에 포함되지 않는다;",
  "c) Sơ mi rơ moóc là xe không có động cơ để di chuyển, được thiết kế, sản xuất để hoạt động trên đường bộ; được kéo bởi xe ô tô đầu kéo và có một phần đáng kể khối lượng toàn bộ đặt lên xe ô tô đầu kéo;":
    "c) 세미트레일러는 자체 주행용 엔진이 없고 도로 운행을 위해 설계·제작된 차량으로, 트랙터에 의해 견인되며 총 질량의 상당 부분이 트랙터에 실린다;",
  "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.":
    "우선 차량은 다음을 포함한다: 소방·구조 경찰의 소방차 및 화재 진압에 동원된 다른 세력의 소방차; 긴급 임무 중인 군대·공안·검찰 차량; 교통경찰 차량이 선도하는 차량 행렬; 응급 임무 중인 구급차; 임무 중인 제방 보호 차량; 법에 따라 구조·구난, 자연재해·전염병 대응 또는 비상사태에서 임무 중인 차량; 장례 행렬.",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:":
    "이 조 제2항 a, b, c, d목에 규정된 우선 차량은 법에 따라 우선 신호를 갖추어야 한다. 우선 신호등의 색은 다음과 같이 정한다:",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) 소방·구조 경찰의 소방차 및 화재 진압에 동원된 다른 세력의 소방차, 응급 임무 중인 구급차는 빨간색 점멸등을 켠다;",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "우선 차량의 신호가 있으면 도로 교통 참가자와 차량은 속도를 줄이고 도로 오른쪽 가장자리로 붙거나 멈춰서 길을 양보해야 하며, 요금소는 어떤 상황에서도 우선 차량을 먼저 통과시켜야 하고 방해해서는 안 된다.",
  "b) Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) 긴급 임무 중인 공안·군대·검찰 차량과 선도하는 교통경찰 차량은 파란색과 빨간색 점멸등을 켠다;",
  "Người lái xe mô tô hai bánh, xe gắn máy chỉ được chở một người, trừ những trường hợp sau thì được chở tối đa hai người:":
    "이륜 오토바이·모페드 운전자는 한 사람만 태울 수 있다. 다만 다음의 경우에는 최대 두 사람까지 태울 수 있다:",
  "c) Trẻ em dưới 12 tuổi;": "c) 12세 미만 어린이;",
  "Xe cơ giới, xe máy chuyên dùng tham gia giao thông đường bộ phải đáp ứng các điều kiện sau đây:":
    "도로 교통에 참가하는 동력 차량·특수 작업 기계는 다음 조건을 충족해야 한다:",
  "a) Được cấp chứng nhận đăng ký xe và gắn biển số xe theo quy định của pháp luật;": "a) 법에 따라 차량 등록증을 발급받고 번호판을 부착할 것;",
  "Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:": "운전자·특수 작업 기계 조종자의 연령은 다음과 같이 정한다:",
  "a) Người đủ 16 tuổi trở lên được điều khiển xe gắn máy;": "a) 만 16세 이상인 사람은 모페드를 운전할 수 있다;",
  "b) Người đủ 18 tuổi trở lên được cấp giấy phép lái xe hạng A1, A, B1, B, C1, được cấp chứng chỉ bồi dưỡng kiến thức pháp luật về giao thông đường bộ để điều khiển xe máy chuyên dùng tham gia giao thông đường bộ;":
    "b) 만 18세 이상인 사람은 A1, A, B1, B, C1종 운전면허와 특수 작업 기계로 도로 교통에 참가하기 위한 도로교통 법령 지식 교육 수료증을 발급받을 수 있다;",
  "Điều {n}": "제{n}조",
  "điều {n}": "제{n}조",
  "khoản {n}": "제{n}항",
  "điểm {x}": "{x}목",
  "Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}": "도로교통 질서·안전법 36/2024/QH15 – {ref}",
  "Người đi bộ phải tuân thủ các quy định sau đây:": "보행자는 다음 규정을 지켜야 한다:",
  "a) Phải đi trên vỉa hè, lề đường, đường dành riêng cho người đi bộ; trường hợp đường không có vỉa hè, lề đường, đường dành riêng cho người đi bộ thì người đi bộ phải đi sát mép đường bên phải theo chiều đi của mình;":
    "a) 보도, 갓길, 보행자 전용 도로로 다녀야 한다. 보도, 갓길, 보행자 전용 도로가 없는 도로에서는 자기가 가는 방향의 도로 오른쪽 가장자리에 붙어서 걸어야 한다;",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:":
    "도로 교통에 참여하는 차량 운전자는 다음 경우에 안전을 확보하기 위해 살피고 속도를 줄이거나 멈춰야 한다:",
  "c) Chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế;": "c) 진행 방향을 바꾸거나 시야가 제한될 때;",
  "e) Khu vực có trường học, bệnh viện, bến xe, công trình công cộng tập trung đông người, khu vực đông dân cư, chợ, khu vực đang thi công trên đường bộ, hiện trường vụ tai nạn giao thông đường bộ;":
    "e) 학교, 병원, 버스 터미널, 사람이 많이 모이는 공공시설이 있는 구역, 인구 밀집 지역, 시장, 도로 공사 구역, 도로 교통사고 현장;",
  "Không được thả vật nuôi trên đường bộ.": "도로에 가축을 풀어 놓아서는 안 된다.",
  "g) Có vật nuôi đi trên đường hoặc chăn thả ở ven đường;": "g) 가축이 도로를 다니거나 길가에 방목되어 있을 때;",
  "b) Có báo hiệu cảnh báo nguy hiểm hoặc có chướng ngại vật trên đường;": "b) 위험 경고 신호가 있거나 도로에 장애물이 있을 때;",
  "đ) Nơi cầu, cống hẹp, đập tràn, đường ngầm, hầm chui, hầm đường bộ;": "đ) 좁은 다리·암거, 월류 댐, 잠수로, 지하 차도, 도로 터널이 있는 곳;",
  "Khi có hiệu lệnh của nhân viên gác chắn, đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "건널목 관리원의 지시가 있거나, 빨간 불이 깜박이거나, 종이 울리거나, 차단기가 움직이고 있거나 닫혀 있을 때 도로 교통 참여자는 자기 쪽 도로 오른쪽, 정지선 앞에 멈춰야 한다.",
  "Khi tới đường ngang không có người gác, chắn đường bộ, chuông, đèn tín hiệu, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe và quan sát hai phía, khi không có phương tiện giao thông đường sắt tới mới được đi qua.":
    "관리원, 차단기, 종, 신호등이 없는 건널목에 이르면 도로 교통 참여자는 자기 쪽 도로 오른쪽, 정지선 앞에 멈춰 양쪽을 살피고, 철도 차량이 오지 않을 때만 건널 수 있다.",
  "Người điều khiển xe thô sơ chỉ được cho xe đi hàng một, nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định; khi tham gia giao thông đường bộ trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.":
    "비동력 차량 운전자는 한 줄로만 다닐 수 있고, 비동력 차량 전용 차로가 있는 곳에서는 정해진 차로로 다녀야 한다. 전날 18시부터 다음 날 06시까지 도로를 다닐 때는 등을 켜거나 차의 앞뒤에 표시를 달아야 한다.",
  "c) Không được vượt qua dải phân cách, đu, bám vào phương tiện giao thông đường bộ đang di chuyển; khi mang, vác vật cồng kềnh phải bảo đảm an toàn và không gây trở ngại cho người và phương tiện tham gia giao thông đường bộ.":
    "c) 중앙 분리대를 넘거나 움직이는 차량에 매달리거나 붙잡아서는 안 된다. 부피가 큰 물건을 들거나 멜 때는 안전을 확보하고 도로 교통의 사람과 차량에 방해가 되지 않게 해야 한다.",
  "Tín hiệu đèn giao thông có 03 màu, gồm: màu xanh, màu vàng, màu đỏ; có hiển thị thời gian hoặc không hiển thị thời gian. Người tham gia giao thông đường bộ phải chấp hành như sau:":
    "교통 신호등은 초록, 노랑, 빨강 3가지 색이며 시간 표시가 있거나 없다. 도로 교통 참여자는 다음과 같이 지켜야 한다:",
  "c) Tín hiệu đèn màu đỏ là cấm đi.": "c) 빨간 불은 진행 금지다.",
  "b) Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng; trường hợp đang đi trên vạch dừng hoặc đã đi qua vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp; trường hợp tín hiệu đèn màu vàng nhấp nháy, người điều khiển phương tiện tham gia giao thông đường bộ được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác;":
    "b) 노란 불에는 정지선 앞에서 멈춰야 한다. 노란 불이 켜졌을 때 이미 정지선 위에 있거나 정지선을 지났다면 계속 갈 수 있다. 노란 불이 깜박이면 갈 수 있지만, 살피고 속도를 줄이거나 멈춰서 길을 건너는 보행자, 장애인 휠체어 또는 다른 차량에 길을 양보해야 한다;",
  "b) Chỉ được qua đường ở những nơi có đèn tín hiệu, có vạch kẻ đường hoặc có cầu vượt, hầm dành cho người đi bộ và phải tuân thủ tín hiệu chỉ dẫn, báo hiệu đường bộ. Trường hợp không có đèn tín hiệu, vạch kẻ đường, cầu vượt, hầm dành cho người đi bộ thì phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn, khi qua đường phải có tín hiệu bằng tay;":
    "b) 신호등, 노면 표시 또는 보행자 육교·지하도가 있는 곳에서만 길을 건널 수 있고, 안내 신호와 도로 표지를 지켜야 한다. 신호등, 노면 표시, 육교, 지하도가 없으면 다가오는 차를 살피고 안전할 때만 건너며, 건널 때는 손으로 신호를 해야 한다;",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "회전교차로 표지가 있는 교차로에서는 왼쪽에서 오는 차량에 길을 양보해야 한다.",
  "Tại nơi đường giao nhau không có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên phải;":
    "회전교차로 표지가 없는 교차로에서는 오른쪽에서 오는 차량에 길을 양보해야 한다;",
  "i) Điểm dừng xe, đỗ xe trên đường bộ có khách đang lên, xuống xe;": "i) 승객이 타고 내리는 도로 위 정차·주차 지점;",
  "a) Tại nơi có vạch kẻ đường hoặc báo hiệu khác dành cho người đi bộ hoặc tại nơi mà người đi bộ, xe lăn của người khuyết tật đang qua đường;":
    "a) 보행자를 위한 노면 표시나 다른 신호가 있는 곳, 또는 보행자나 장애인 휠체어가 길을 건너고 있는 곳;",
  "d) Nơi đường bộ giao nhau cùng mức với đường bộ, đường bộ giao nhau cùng mức với đường sắt; đường hẹp, đường vòng, đường quanh co, đường đèo, dốc;":
    "d) 도로와 도로가 평면 교차하는 곳, 도로와 철도가 평면 교차하는 곳; 좁은 길, 굽은 길, 구불구불한 길, 고갯길, 비탈길;",
  "m) Điều kiện trời mưa, gió, sương, khói, bụi, mặt đường trơn trượt, lầy lội, có nhiều đất đá, vật liệu rơi vãi ảnh hưởng đến an toàn giao thông đường bộ;":
    "m) 비, 바람, 안개, 연기, 먼지가 있거나 노면이 미끄럽고 질척하거나 흙·돌·떨어진 자재가 많아 도로 교통안전에 영향을 줄 때;",
  "Khi đến bến phà, cầu phao, các xe phải xếp hàng theo quy định, không làm cản trở giao thông.":
    "나루터나 부교에 도착하면 차량은 규정대로 줄을 서고 교통을 방해해서는 안 된다.",
  "Khi qua phà, phải chấp hành quy định sau đây:": "배로 건널 때는 다음 규정을 지켜야 한다:",
  "a) Khi xe xuống phà, đang ở trên phà và khi lên bến, mọi người không được ở trên xe, trừ người lái xe, người điều khiển xe máy chuyên dùng, trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh;":
    "a) 차량이 배에 오를 때, 배 위에 있을 때, 뭍에 내릴 때는 운전자, 특수 기계 조종자, 어린이, 임신부, 노약자, 장애인, 환자를 제외하고 누구도 차에 타고 있으면 안 된다;",
  "b) Khi xuống phà, xe cơ giới, xe máy chuyên dùng xuống trước, xe thô sơ, người đi bộ xuống sau; khi lên bến, người đi bộ lên trước, các phương tiện giao thông đường bộ lên sau theo hướng dẫn của người điều khiển giao thông.":
    "b) 배에 오를 때는 자동차·특수 기계가 먼저, 비동력 차량·보행자가 나중에 오른다. 뭍에 내릴 때는 보행자가 먼저, 도로 차량이 나중에 교통 정리원의 안내에 따라 내린다.",
  "Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "우선 차량은 어느 방향에서 오든 교차로를 지날 때 다른 차량보다 먼저 갈 권리가 있으며, 우선순위는 위에서 아래로 다음과 같다:",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;":
    "a) 화재 예방·진압 및 구조·구난 경찰의 소방차와 화재 진압 임무에 동원된 다른 조직의 소방차;",
  "b) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;":
    "b) 긴급 임무 중인 군·경찰·검찰 차량; 교통경찰 차량이 선도하는 차량 행렬;",
  "c) Xe cứu thương đi làm nhiệm vụ cấp cứu;": "c) 응급 임무 중인 구급차;",
  "d) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;":
    "d) 임무 중인 제방 보호 차량; 구난·구조, 자연재해·전염병 대응 임무 중인 차량 또는 법에 따른 긴급 상황에서 임무 중인 차량;",
  "đ) Đoàn xe tang.": "đ) 장례 차량 행렬.",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này không bị hạn chế tốc độ; được phép đi không phụ thuộc vào tín hiệu đèn giao thông, đi vào đường ngược chiều, các đường khác có thể đi được; riêng đối với đường cao tốc, chỉ được đi ngược chiều trên làn dừng xe khẩn cấp; phải tuân theo hiệu lệnh của người điều khiển giao thông, biển báo hiệu tạm thời.":
    "이 조 제2항 a, b, c, d목의 우선 차량은 속도 제한을 받지 않으며, 신호등과 관계없이 진행하고 역방향 도로와 그 밖의 통행 가능한 도로로 갈 수 있다. 다만 고속도로에서는 비상 정차 차로에서만 역방향으로 갈 수 있다. 교통 지휘자의 지시와 임시 표지를 따라야 한다.",
  "Tại nơi đường giao nhau giữa đường không ưu tiên với đường ưu tiên hoặc giữa đường nhánh với đường chính thì xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới;":
    "비우선 도로와 우선 도로, 또는 부도로와 주도로가 만나는 교차로에서는 비우선 도로나 부도로에서 오는 차가 어느 방향에서 오든 우선 도로나 주도로의 차에게 양보해야 한다;",
  "Khi chuyển hướng, người lái xe, người điều khiển xe máy chuyên dùng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều và chỉ chuyển hướng khi không gây trở ngại hoặc nguy hiểm cho người, phương tiện khác.":
    "방향을 바꿀 때 운전자와 특수 용도 기계 조종자는 보행자, 비동력 차량, 맞은편 차에게 양보해야 하며, 다른 사람이나 차량에 방해나 위험이 되지 않을 때만 방향을 바꿀 수 있다.",
  "Hiệu lệnh của người điều khiển giao thông được quy định như sau:": "교통 지휘자의 지시는 다음과 같다:",
  "a) Tay bên phải giơ thẳng đứng để báo hiệu cho người tham gia giao thông đường bộ ở tất cả các hướng phải dừng lại;":
    "a) 오른팔을 수직으로 올리면 모든 방향의 도로 이용자는 멈춰야 한다;",
  "b) Hai tay hoặc một tay dang ngang để báo hiệu cho người tham gia giao thông đường bộ ở phía trước và ở phía sau người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía bên phải và bên trái người điều khiển giao thông được đi;":
    "b) 두 팔 또는 한 팔을 옆으로 수평으로 뻗으면 교통 지휘자의 앞과 뒤에 있는 도로 이용자는 멈춰야 하고, 오른쪽과 왼쪽에 있는 도로 이용자는 갈 수 있다;",
  "c) Tay bên phải giơ về phía trước để báo hiệu cho người tham gia giao thông đường bộ ở phía sau và bên phải người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía trước người điều khiển giao thông được rẽ phải; người tham gia giao thông đường bộ ở phía bên trái người điều khiển giao thông được đi tất cả các hướng; người đi bộ qua đường phải đi sau lưng người điều khiển giao thông.":
    "c) 오른팔을 앞으로 뻗으면 교통 지휘자의 뒤와 오른쪽에 있는 도로 이용자는 멈춰야 하고, 앞에 있는 도로 이용자는 우회전할 수 있으며, 왼쪽에 있는 도로 이용자는 모든 방향으로 갈 수 있다. 길을 건너는 보행자는 교통 지휘자의 등 뒤로 지나가야 한다.",
  "Trên một chiều đường có vạch kẻ phân làn đường, xe thô sơ phải đi trên làn đường bên phải trong cùng, xe cơ giới, xe máy chuyên dùng đi trên làn đường bên trái.":
    "차선이 그어진 한 방향 차도에서 비동력 차량은 맨 오른쪽 차로로 다녀야 하고, 동력 차량과 특수 작업 차량은 왼쪽 차로로 다닌다.",
  "Người tham gia giao thông đường bộ phải đi bên phải theo chiều đi của mình, đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ và các quy tắc giao thông đường bộ khác.":
    "도로 교통 참여자는 가는 방향의 오른쪽으로 다니고, 정해진 차로와 도로 부분으로 다니며, 도로 표지·신호와 그 밖의 도로 교통 규칙을 지켜야 한다.",
  "Trên đường có nhiều làn đường cho xe đi cùng chiều được phân biệt bằng vạch kẻ phân làn đường, người điều khiển phương tiện tham gia giao thông đường bộ phải cho xe đi trong một làn đường và chỉ được chuyển làn đường ở những nơi cho phép; mỗi lần chuyển làn đường chỉ được phép chuyển sang một làn đường liền kề; khi chuyển làn đường phải có tín hiệu báo trước; phải quan sát bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên mới được chuyển làn.":
    "차선으로 구분된 같은 방향 여러 차로가 있는 도로에서 운전자는 차를 한 차로 안에서 달리게 하고, 허용된 곳에서만 차로를 바꿀 수 있다. 한 번에 바로 옆 차로 하나로만 바꿀 수 있다. 차로를 바꿀 때는 미리 신호를 보내야 한다. 앞·뒤·양옆 차와의 안전거리를 살펴 확인한 뒤에야 차로를 바꿀 수 있다.",
  "Khi vượt các xe phải vượt bên trái; trường hợp khi xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái hoặc khi xe chuyên dùng đang làm việc trên đường mà không thể vượt bên trái thì được vượt về bên phải.":
    "차량을 추월할 때는 왼쪽으로 추월해야 한다. 앞차가 좌회전 신호를 보내거나 좌회전 중인 경우, 또는 특수 차량이 도로에서 작업 중이어서 왼쪽으로 추월할 수 없는 경우에는 오른쪽으로 추월할 수 있다.",
  "Trước khi chuyển hướng, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, bảo đảm khoảng cách an toàn với xe phía sau, giảm tốc độ và có tín hiệu báo hướng rẽ hoặc có tín hiệu bằng tay theo hướng rẽ đối với xe thô sơ không có đèn báo hướng rẽ, chuyển dần sang làn gần nhất với hướng rẽ. Tín hiệu báo hướng rẽ hoặc tín hiệu bằng tay phải sử dụng liên tục trong quá trình chuyển hướng. Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "방향을 바꾸기 전에 도로 교통에 참여하는 차량 운전자는 살피고, 뒤차와 안전거리를 확보하고, 속도를 줄이고, 방향 지시 신호를 보내거나 방향 지시등이 없는 비동력 차량은 회전 방향으로 수신호를 하고, 회전 방향에 가장 가까운 차로로 서서히 옮겨야 한다. 방향 지시 신호나 수신호는 방향을 바꾸는 동안 계속 사용해야 한다. 안전이 확보되고 다른 사람과 차량에 방해가 되지 않을 때만 방향을 바꿀 수 있다.",
  "Không được vượt xe trong trường hợp sau đây:": "다음의 경우에는 추월해서는 안 된다:",
  "g) Khi gặp xe ưu tiên;": "g) 우선 차량을 만났을 때;",
  "Khi lùi xe, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi xe khi bảo đảm an toàn.":
    "후진할 때 운전자는 차의 양옆과 뒤를 살피고 후진 신호를 보내야 하며, 안전이 확보된 때에만 후진할 수 있다.",
  "Không được lùi xe ở đường một chiều, khu vực cấm dừng, trên phần đường dành cho người đi bộ qua đường, nơi đường bộ giao nhau, đường bộ giao nhau cùng mức với đường sắt, nơi tầm nhìn bị che khuất, trong hầm đường bộ, trên đường cao tốc.":
    "일방통행 도로, 정차 금지 구역, 횡단보도 위, 교차로, 철도와의 평면 교차로, 시야가 가려진 곳, 도로 터널 안, 고속도로에서는 후진해서는 안 된다.",
  "k) Gặp xe vận chuyển hàng siêu trường, siêu trọng, hàng hóa nguy hiểm; đoàn người đi bộ;":
    "k) 초대형·초중량 화물이나 위험물을 운반하는 차, 보행자 행렬을 만났을 때;",
  "Xe ô tô vận chuyển hàng hoá nguy hiểm phải dán biểu trưng nhận diện hàng hóa nguy hiểm; lắp đèn, tín hiệu cảnh báo.":
    "위험물을 운반하는 자동차는 위험물 식별 표지를 붙이고 경고등과 경고 신호 장치를 달아야 한다.",
  "Xe ô tô kinh doanh vận tải chở trẻ em mầm non, học sinh phải đáp ứng các yêu cầu sau đây:":
    "영유아와 학생을 태우는 운송사업용 자동차는 다음 요건을 갖추어야 한다:",
  "a) Bảo đảm các điều kiện quy định tại khoản 1 và khoản 2 Điều 35 của Luật này; có thiết bị ghi nhận hình ảnh trẻ em mầm non, học sinh và thiết bị có chức năng cảnh báo, chống bỏ quên trẻ em trên xe; có niên hạn sử dụng không quá 20 năm; có màu sơn theo quy định của Chính phủ;":
    "a) 이 법 제35조 제1항 및 제2항의 조건을 갖출 것; 영유아·학생의 영상을 기록하는 장치와 차 안에 아이를 두고 내리는 것을 경고·방지하는 기능이 있는 장치를 갖출 것; 사용 연한이 20년을 넘지 않을 것; 정부가 정한 색으로 도장할 것;",
  "Các trường hợp nhường đường khi tránh nhau bao gồm:": "서로 비켜 갈 때 양보해야 하는 경우는 다음과 같다:",
  "c) Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.":
    "c) 앞에 장애물이 있는 차는 앞에 장애물이 없는 차에 양보해야 한다.",
  "h) Tránh xe đi ngược chiều hoặc khi cho xe đi phía sau vượt; khi có tín hiệu xin đường, tín hiệu khẩn cấp của xe đi cùng chiều phía trước;":
    "h) 마주 오는 차를 피하거나 뒤차가 앞지르게 할 때; 같은 방향 앞차가 진로 변경 신호나 비상 신호를 보낼 때;",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải bảo đảm tốc độ phù hợp điều kiện của cầu, đường, mật độ giao thông, địa hình, thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "운전자는 안전을 위해 교량과 도로의 상태, 교통량, 지형, 날씨 및 그 밖의 영향 요인에 맞는 속도를 유지해야 한다.",
  "Trước khi mở cửa xe, người mở cửa phải quan sát phía trước, phía sau và bên phía mở cửa xe, khi thấy an toàn mới được mở cửa xe, ra khỏi xe; không để cửa xe mở nếu không bảo đảm an toàn.":
    "차 문을 열기 전에 문을 여는 사람은 앞, 뒤, 문을 여는 쪽을 살펴야 하며, 안전할 때에만 문을 열고 내릴 수 있다. 안전하지 않으면 문을 열어 둔 채로 두어서는 안 된다.",
  "Trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ được quy định như sau:":
    "어린이, 임신부, 노약자, 장애인, 민사 행위 능력을 상실한 사람이 도로 교통에 참여하는 경우는 다음과 같이 정한다:",
  "a) Trẻ em dưới 07 tuổi khi đi qua đường phải có người lớn dẫn dắt;": "a) 7세 미만 어린이가 길을 건널 때는 어른이 데리고 가야 한다;",
  "Người lái xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy không được thực hiện các hành vi sau đây:":
    "이륜 오토바이·삼륜 오토바이·모페드 운전자는 다음 행위를 해서는 안 된다:",
  "a) Đi xe dàn hàng ngang;": "a) 옆으로 나란히 달리기;",
  "c) Đường cong có tầm nhìn bị hạn chế;": "c) 시야가 제한된 굽은 길;",
  "Trên đường không phân chia thành hai chiều xe chạy riêng biệt, hai xe đi ngược chiều tránh nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "두 방향 차로가 따로 나뉘지 않은 도로에서 마주 오는 두 차가 서로 비켜 갈 때 운전자는 속도를 줄이고 자기 진행 방향의 오른쪽으로 붙여 가야 한다.",
  "Báo hiệu của biển báo hiệu đường bộ được quy định như sau:": "도로 표지의 의미는 다음과 같이 정한다:",
  "a) Biển báo cấm để biểu thị các điều cấm;": "a) 금지 표지는 금지 사항을 나타낸다;",
  "Đua xe, tổ chức đua xe, xúi giục, giúp sức, cổ vũ đua xe trái phép; điều khiển phương tiện tham gia giao thông đường bộ lạng lách, đánh võng, rú ga liên tục.":
    "불법 경주, 경주를 조직하거나 부추기거나 돕거나 응원하는 행위; 도로 교통에서 차를 운전하면서 이리저리 끼어들기, 지그재그 운전, 계속 엔진 굉음 내기.",
  "Người điều khiển xe đạp, xe đạp máy không được thực hiện các hành vi quy định tại khoản 3 Điều 33 của Luật này; người được chở trên xe đạp, xe đạp máy khi tham gia giao thông đường bộ không được thực hiện các hành vi quy định tại khoản 4 Điều 33 của Luật này.":
    "자전거·모터 자전거 운전자는 이 법 제33조 제3항에 정한 행위를 해서는 안 된다. 도로 교통에서 자전거·모터 자전거에 타는 사람은 이 법 제33조 제4항에 정한 행위를 해서는 안 된다.",
  "b) Đi xe vào phần đường dành cho người đi bộ và phương tiện khác;": "b) 보행자와 다른 차를 위한 도로 부분으로 들어가기;",
  "Người lái xe, người điều khiển xe máy chuyên dùng tham gia giao thông đường bộ phải bật đèn chiếu sáng phía trước trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau hoặc khi có sương mù, khói, bụi, trời mưa, thời tiết xấu làm hạn chế tầm nhìn.":
    "운전자와 특수 작업 기계 조종자는 도로 교통에 참여할 때 18시부터 다음 날 6시까지, 또는 안개, 연기, 먼지, 비 등 시야를 제한하는 나쁜 날씨일 때 전조등을 켜야 한다.",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải tắt đèn chiếu xa, bật đèn chiếu gần trong các trường hợp sau đây:":
    "운전자와 특수 작업 기계 조종자는 다음의 경우 상향등을 끄고 하향등을 켜야 한다:",
  "a) Khi gặp người đi bộ qua đường;": "a) 길을 건너는 보행자를 만났을 때;",
  "Khi đến gần đường giao nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ và nhường đường theo quy định sau đây:":
    "교차로에 가까워지면 도로 교통에 참여하는 차량 운전자는 살피고, 속도를 줄이며, 다음 규정에 따라 길을 양보해야 한다:",
  "đoạn mở đầu": "첫머리",
  "Người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy khi tham gia giao thông đường bộ không được thực hiện các hành vi sau đây:":
    "이륜 오토바이, 삼륜 오토바이, 원동기장치자전거에 탄 동승자는 도로 교통에 참여할 때 다음 행위를 해서는 안 된다:",
  "a) Mang, vác vật cồng kềnh;": "a) 부피가 큰 물건을 들거나 메는 것;",
  "b) Sử dụng ô;": "b) 우산을 쓰는 것;",
  "c) Bám, kéo hoặc đẩy các phương tiện khác;": "c) 다른 차량을 붙잡거나, 끌거나, 미는 것;",
  "d) Đứng trên yên, giá đèo hàng hoặc ngồi trên tay lái;": "d) 안장이나 짐받이 위에 서거나 핸들 위에 앉는 것;",
  "đ) Hành vi khác gây mất trật tự, an toàn giao thông đường bộ.": "đ) 그 밖에 도로 교통의 질서와 안전을 해치는 행위.",
  "Xe xin vượt chỉ được vượt khi không có chướng ngại vật phía trước, không có xe chạy ngược chiều trong đoạn đường định vượt, xe chạy trước không có tín hiệu vượt xe khác, đã có tín hiệu rẽ phải và tránh về bên phải.":
    "추월을 요청하는 차는 앞에 장애물이 없고, 추월하려는 구간에 마주 오는 차가 없으며, 앞차가 다른 차를 추월하는 신호를 내지 않고, 앞차가 우회전 신호를 내고 오른쪽으로 비켜 준 경우에만 추월할 수 있다.",
  // Thoát Điểm Mù: căn cứ pháp luật
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "도로교통 질서·안전법 제36/2024/QH15호",
  "Quy tắc chung": "일반 규칙",
  "Chấp hành báo hiệu đường bộ": "도로 신호·표지 준수",
  "Người tham gia giao thông đường bộ phải chấp hành báo hiệu đường bộ theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "도로 교통 참여자는 다음과 같이 위에서 아래로의 우선순위에 따라 도로 신호·표지를 지켜야 한다:",
  "a) Hiệu lệnh của người điều khiển giao thông;": "a) 교통을 지휘하는 사람의 지시;",
  "c) Biển báo hiệu đường bộ;": "c) 도로 표지;",
  "d) Vạch kẻ đường và các dấu hiệu khác trên mặt đường;": "d) 노면표시와 노면의 다른 표시;",
  "Chấp hành quy định về tốc độ và khoảng cách giữa các xe": "속도와 차간거리 규정 준수",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải chấp hành quy định về tốc độ, khoảng cách an toàn tối thiểu với xe phía trước cùng làn đường hoặc phần đường.":
    "차량 운전자, 특수 작업 기계 조종자는 속도 규정과, 같은 차로나 도로의 같은 부분에 있는 앞차와의 최소 안전거리 규정을 지켜야 한다.",
  "Sử dụng làn đường": "차로 사용",
  "Vượt xe và nhường đường cho xe xin vượt": "앞지르기와 앞지르려는 차에 길 양보",
  "Xe xin vượt phải có báo hiệu nhấp nháy bằng đèn chiếu sáng phía trước hoặc còi, trừ loại xe thô sơ không có đèn chiếu sáng và còi, khi vượt xe phải có tín hiệu báo hướng chuyển, tín hiệu báo hướng chuyển được sử dụng, bảo đảm khoảng cách an toàn với xe phía trước và phía sau trong suốt quá trình vượt xe; trong đô thị và khu đông dân cư trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau chỉ được báo hiệu xin vượt bằng đèn.":
    "앞지르려는 차는 앞쪽 전조등을 깜빡이거나 경적으로 알려야 한다. 다만 전조등과 경적이 없는 비동력 차량은 제외한다. 앞지를 때는 방향 전환 신호를 켜고, 앞지르는 동안 앞뒤 차와 안전거리를 지켜야 한다. 도시와 주거 밀집 지역에서 전날 22시부터 다음 날 05시까지는 등으로만 앞지르기를 알릴 수 있다.",
  "a) Khi không bảo đảm các điều kiện quy định tại khoản 3 Điều này;": "a) 이 조 제3항에 정한 조건을 갖추지 못할 때;",
  "b) Trên cầu hẹp có một làn đường;": "b) 차로가 하나인 좁은 다리 위에서;",
  "d) Trên đường hai chiều tại khu vực đỉnh dốc có tầm nhìn bị hạn chế;": "d) 언덕마루 근처에서 시야가 제한된 양방향 도로에서;",
  "đ) Nơi đường giao nhau, đường bộ giao nhau cùng mức với đường sắt;": "đ) 도로 교차로, 도로와 철도가 평면으로 만나는 곳에서;",
  "e) Khi điều kiện thời tiết hoặc đường không bảo đảm an toàn cho việc vượt;": "e) 날씨나 도로 상태가 앞지르기에 안전하지 않을 때;",
  "k) Trong hầm đường bộ.": "k) 도로 터널 안에서.",
  "Chuyển hướng xe": "차량 방향 전환",
  "Lùi xe": "후진",
  "Tránh xe đi ngược chiều": "마주 오는 차 비켜 가기",
  "a) Nơi đường hẹp chỉ đủ cho một xe chạy và có chỗ tránh xe thì xe nào ở gần chỗ tránh hơn phải vào vị trí tránh, nhường đường cho xe đi ngược chiều;":
    "a) 차 한 대만 지날 수 있는 좁은 길에 비켜서는 곳이 있으면, 그곳에 더 가까운 차가 들어가 마주 오는 차에 길을 양보해야 한다;",
  "Dừng xe, đỗ xe": "정차, 주차",
  "Người điều khiển phương tiện tham gia giao thông đường bộ khi dừng xe, đỗ xe trên đường phải thực hiện các quy định sau đây:":
    "도로 교통 차량의 운전자는 도로에 정차, 주차할 때 다음 규정을 지켜야 한다:",
  "a) Có tín hiệu báo cho người điều khiển phương tiện tham gia giao thông đường bộ khác biết khi ra, vào vị trí dừng xe, đỗ xe;":
    "a) 정차, 주차 위치로 들어가거나 나올 때 다른 도로 차량 운전자에게 신호한다;",
  "b) Không làm ảnh hưởng đến người đi bộ và các phương tiện tham gia giao thông đường bộ.": "b) 보행자와 도로 교통 차량에 영향을 주지 않는다.",
  "Trong trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải đỗ xe, khi đỗ xe chiếm một phần đường xe chạy hoặc tại nơi không được phép đỗ, phải có báo hiệu bằng đèn khẩn cấp hoặc đặt biển cảnh báo về phía sau xe để người điều khiển phương tiện tham gia giao thông đường bộ khác biết.":
    "기술적 고장이나 그 밖의 불가항력으로 주차해야 할 때, 차도 일부를 차지하거나 주차가 허용되지 않는 곳에 주차한다면, 다른 도로 차량 운전자가 알 수 있도록 비상등을 켜거나 차 뒤에 경고판을 놓아야 한다.",
  "Sử dụng đèn": "등화 사용",
  "c) Khi gặp xe đi ngược chiều, trừ trường hợp dải phân cách có khả năng chống chói;":
    "c) 마주 오는 차를 만날 때. 다만 중앙분리대에 눈부심 방지 기능이 있는 경우는 제외한다;",
  "Sử dụng tín hiệu còi": "경적 신호 사용",
  "Chỉ được sử dụng tín hiệu còi của phương tiện tham gia giao thông đường bộ trong các trường hợp sau đây:":
    "도로 교통 차량의 경적 신호는 다음 경우에만 쓸 수 있다:",
  "a) Báo hiệu cho người tham gia giao thông đường bộ khi xuất hiện tình huống có thể mất an toàn giao thông;":
    "a) 교통안전을 해칠 수 있는 상황이 생겼을 때 도로 교통 참여자에게 알린다;",
  "Không sử dụng còi liên tục; không sử dụng còi có âm lượng không đúng quy định; không sử dụng còi trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau trong khu đông dân cư, khu vực cơ sở khám bệnh, chữa bệnh, trừ xe ưu tiên.":
    "경적을 계속 울리지 않는다. 규정에 맞지 않는 음량의 경적을 쓰지 않는다. 전날 22시부터 다음 날 05시까지 주거 밀집 지역, 의료 시설 구역에서 경적을 쓰지 않는다. 다만 우선 차량은 제외한다.",
  "Nhường đường tại nơi đường giao nhau": "도로 교차로에서 길 양보",
  "Qua phà, qua cầu phao": "배와 부교 건너기",
  "Giao thông tại đường ngang, cầu chung đường sắt": "건널목과 도로·철도 겸용 다리의 교통",
  "Giao thông trên đường cao tốc": "고속도로 교통",
  "Người lái xe, người điều khiển xe máy chuyên dùng trên đường cao tốc phải tuân thủ quy tắc giao thông đường bộ sau đây:":
    "고속도로의 차량 운전자, 특수 작업 기계 조종자는 다음 도로 교통 규칙을 지켜야 한다:",
  "a) Trước khi nhập vào làn đường của đường cao tốc phải có tín hiệu xin vào và phải nhường đường cho xe đang chạy trên đường, quan sát xe phía sau bảo đảm khoảng cách an toàn mới cho xe nhập vào làn đường sát bên phải, nếu có làn đường tăng tốc thì phải cho xe chạy trên làn đường đó trước khi nhập vào làn đường của đường cao tốc;":
    "a) 고속도로 차로로 들어가기 전에 진입 신호를 하고, 달리는 차에 길을 양보하고, 뒤차를 살펴 안전거리를 확보한 뒤에만 맨 오른쪽 차로로 들어가야 한다. 가속차로가 있으면 고속도로 차로로 들어가기 전에 그 차로로 가야 한다;",
  "b) Khi chuẩn bị ra khỏi đường cao tốc phải quan sát biển báo hiệu chỉ dẫn, thực hiện chuyển dần sang làn đường sát bên phải, nếu có làn đường giảm tốc thì phải cho xe di chuyển trên làn đường đó trước khi ra khỏi đường cao tốc;":
    "b) 고속도로를 나가려고 할 때 안내표지를 살피고 맨 오른쪽 차로로 차츰 옮겨야 한다. 감속차로가 있으면 고속도로를 나가기 전에 그 차로로 가야 한다;",
  "Chỉ được dừng xe, đỗ xe ở nơi quy định; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe thì được dừng xe, đỗ xe ở làn dừng khẩn cấp cùng chiều xe chạy và phải có báo hiệu bằng đèn khẩn cấp; trường hợp xe không thể di chuyển được vào làn dừng khẩn cấp, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách tối thiểu 150 mét, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý đường cao tốc.":
    "정해진 곳에서만 정차, 주차할 수 있다. 기술적 고장이나 그 밖의 불가항력으로 정차, 주차해야 하면, 가는 방향의 비상차로에 정차, 주차할 수 있고 비상등을 켜야 한다. 차를 비상차로로 옮길 수 없으면 비상등을 켜고, 차 뒤 최소 150미터에 경고판이나 경고등을 놓고, 그 노선의 교통 질서와 안전을 맡은 교통경찰 기관이나 고속도로 관리 기관에 빨리 알려야 한다.",
  "Giao thông trong hầm đường bộ": "도로 터널 안 교통",
  "Xe cơ giới, xe máy chuyên dùng phải bật đèn chiếu gần; xe thô sơ phải bật đèn hoặc có vật phát sáng báo hiệu;":
    "자동차, 특수 작업 기계는 하향등을 켜야 한다. 비동력 차량은 등을 켜거나 빛나는 물체로 알려야 한다;",
  "Không dừng xe, đỗ xe trong hầm đường bộ; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe, người lái xe, người điều khiển xe máy chuyên dùng phải đưa xe vào vị trí dừng xe, đỗ xe khẩn cấp, nếu không di chuyển được, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách bảo đảm an toàn, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý hầm đường bộ;":
    "도로 터널 안에 정차, 주차하지 않는다. 기술적 고장이나 그 밖의 불가항력으로 정차, 주차해야 하면, 차량 운전자, 특수 작업 기계 조종자는 차를 비상 정차, 주차 위치로 옮겨야 한다. 옮길 수 없으면 비상등을 켜고, 차 뒤 안전한 거리에 경고판이나 경고등을 놓고, 그 노선의 교통 질서와 안전을 맡은 교통경찰 기관이나 도로 터널 관리 기관에 빨리 알려야 한다;",
  "Người đi bộ; trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ":
    "보행자; 도로 교통에 참여하는 어린이, 임신부, 쇠약한 노인, 장애인, 민사 행위 능력을 잃은 사람",
  "đ) Mọi người có trách nhiệm giúp đỡ trẻ em dưới 07 tuổi, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự khi đi qua đường.":
    "đ) 모든 사람은 07세 미만 어린이, 임신부, 쇠약한 노인, 장애인, 민사 행위 능력을 잃은 사람이 길을 건널 때 도울 책임이 있다.",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ": "도로에서 가축을 부리거나 이끄는 사람, 가축이 끄는 차를 모는 사람",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ phải cho vật nuôi đi sát mép đường bên phải; trường hợp cần cho vật nuôi đi ngang qua đường thì phải quan sát và chỉ được đi qua đường khi có đủ điều kiện an toàn; không được gây cản trở cho người và phương tiện tham gia giao thông đường bộ khác.":
    "도로에서 가축을 부리거나 이끄는 사람, 가축이 끄는 차를 모는 사람은 가축을 도로 오른쪽 가장자리로 붙여 가게 해야 한다. 가축이 도로를 건너게 해야 할 때는 살피고, 안전한 조건을 갖췄을 때만 건널 수 있다. 다른 도로 교통 참여자와 차량을 방해해서는 안 된다.",
  "Người lái xe, người được chở, hàng hóa xếp trên xe mô tô, xe gắn máy": "이륜·삼륜 오토바이, 모페드의 운전자, 탑승자, 싣는 짐",
  "đ) Sử dụng xe để kéo, đẩy xe khác, vật khác, dẫn dắt vật nuôi, mang, vác và chở vật cồng kềnh; chở người đứng trên xe, giá đèo hàng hoặc ngồi trên tay lái; xếp hàng hóa trên xe quá giới hạn quy định;":
    "đ) 차로 다른 차나 물건을 끌거나 밀기, 가축 이끌기, 부피가 큰 물건을 들거나 메거나 싣기; 사람을 차 위나 짐받이에 서게 하거나 핸들에 앉혀 태우기; 정해진 한도를 넘겨 짐 싣기;",
  "Xe mô tô, xe gắn máy không được xếp hàng hóa vượt quá chiều rộng giá đèo hàng về mỗi bên 0,3 mét, vượt quá về phía sau giá đèo hàng 0,5 mét theo thiết kế của nhà sản xuất; chiều cao xếp hàng hóa tính từ mặt đường xe chạy không vượt quá 02 mét.":
    "오토바이, 모페드에는 제조사가 설계한 짐받이 너비를 양쪽으로 각각 0.3미터, 짐받이 뒤로 0.5미터 넘게 짐을 실을 수 없다. 짐의 높이는 차도 노면에서 02미터를 넘을 수 없다.",
  "Phụ lục C, mục C.12": "부록 C, C.12항",
  "Biển số W.212 “Cầu hẹp”": "W.212 ‘좁은 다리’ 표지",
  "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ QCVN 41:2024/BGTVT": "도로 신호·표지에 관한 국가기술기준 QCVN 41:2024/BGTVT",
  '… cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    "… 좁은 다리는 차도 폭이 4.50 m 이하인 다리로, W.212 ‘좁은 다리’ 표지를 설치한다. 이런 다리를 지날 때 운전자는 천천히 가고, 살피고, 서로 양보하고, 다리 양 끝에서 멈춰 기다려야 한다.",
  "Phụ lục G, mục G1.1, điểm a": "부록 G, G1.1항, a목",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.1": "노면표시의 뜻과 사용: 표시 1.1",
  "Vạch 1.1: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, đứt nét": "표시 1.1: 두 방향의 차 흐름을 나누는 선(중앙선), 한 줄의 점선",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều nhau. Xe được phép cắt qua để sử dụng làn ngược chiều từ cả hai phía.":
    "사용 의미: 서로 반대인 두 방향의 차 흐름을 나누는 데 쓴다. 차는 어느 쪽에서든 맞은편 차로를 쓰려고 넘을 수 있다.",
  "Phụ lục G, mục G1.1, điểm b": "부록 G, G1.1항, b목",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.2 (trang 158–159)": "노면표시의 뜻과 사용: 표시 1.2(158–159쪽)",
  "Vạch 1.2: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, nét liền": "표시 1.2: 두 방향의 차 흐름을 나누는 선(중앙선), 한 줄의 실선",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều; xe không được lấn làn, không được đè lên vạch.":
    "사용 의미: 서로 반대인 두 방향의 차 흐름을 나누는 데 쓴다. 차는 차로를 침범해서는 안 되고 선을 밟아서도 안 된다.",
  "Vạch 1.2 là vạch đơn, liền nét, màu vàng, bề rộng vạch 15 cm. Vạch này thường sử dụng ở đoạn đường không đảm bảo tầm nhìn vượt xe, nguy cơ tai nạn giao thông đối đầu lớn trên các đường có 2 hoặc 3 làn xe cơ giới và không có dải phân cách giữa.":
    "표시 1.2는 노란색 한 줄 실선이고 너비는 15 cm이다. 앞지르기 시야가 확보되지 않고 정면충돌 사고 위험이 크며, 자동차 차로가 2개나 3개이고 중앙분리대가 없는 도로 구간에 흔히 쓴다.",
};
export default dict;
