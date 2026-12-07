// Từ điển Luật 36/2024/QH15 (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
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
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) 소방·구조 경찰의 소방차 및 화재 진압에 동원된 다른 세력의 소방차, 긴급 임무 중인 군대 차량, 응급 임무 중인 구급차는 빨간색 점멸등을 켠다;",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "우선 차량의 신호가 있으면 도로 교통 참가자와 차량은 속도를 줄이고 도로 오른쪽 가장자리로 붙거나 멈춰서 길을 양보해야 하며, 요금소는 어떤 상황에서도 우선 차량을 먼저 통과시켜야 하고 방해해서는 안 된다.",
  "b) Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) 긴급 임무 중인 공안·검찰 차량과 선도하는 교통경찰 차량은 파란색과 빨간색 점멸등을 켠다;",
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
};
export default dict;
