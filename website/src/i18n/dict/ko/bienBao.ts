// Từ điển Biển báo QCVN 41 (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "자전거 통행 금지",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    '자전거 통행을 금지하는 도로를 알리기 위해 P.110a "자전거 통행 금지" 표지를 설치한다. 이 표지는 자전거를 끌고 걷는 사람을 금지하지 않는다.',
  "Cấm xe ba bánh loại không có động cơ": "무동력 삼륜차 통행 금지",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    '시클로, 페달 수레 등 무동력 삼륜차의 통행을 금지하는 도로를 알리기 위해 P.111d "무동력 삼륜차 통행 금지" 표지를 설치한다.',
  "Cấm xe gắn máy": "모페드 통행 금지",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    '모페드 통행을 금지하는 도로를 알리기 위해 P.111a "모페드 통행 금지" 표지를 설치한다. 이 표지는 자전거에는 적용되지 않는다.',
  "Cấm xe máy": "오토바이 통행 금지",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    '규정에 따른 우선 차량을 제외한 모든 오토바이의 통행을 금지하는 도로를 알리기 위해 P.104 "오토바이 통행 금지" 표지를 설치한다. 이 표지는 오토바이를 끌고 걷는 사람을 금지하지 않는다.',
  "Cấm xe ô tô": "자동차 통행 금지",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    '적재함이 있는 삼륜 오토바이를 포함한 모든 동력 차량의 통행을 금지하는 도로를 알리기 위해(이륜 오토바이, 모페드 및 규정에 따른 우선 차량 제외) P.103a "자동차 통행 금지" 표지를 설치한다.',
  "Bến xe buýt": "버스 정류장",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".':
    '승객이 타고 내리도록 버스가 정차하는 곳을 안내하기 위해 I.434a "버스 정류장" 표지를 설치한다.',
  "Cấm xe ô tô khách": "승합차 통행 금지",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    '규정에 따른 우선 차량을 제외한 승객 운송 자동차의 통행을 금지하는 도로를 알리기 위해 P.107a "승합차 통행 금지" 표지를 설치한다. 이 표지는 시내버스를 금지하지 않는다.',
  "Cấm xe ô tô tải": "화물차 통행 금지",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    '규정에 따른 우선 차량을 제외한 모든 화물차의 통행을 금지하는 도로를 알리기 위해 P.106a "화물차 통행 금지" 표지를 설치한다. 이 금지는 P.106a 표지가 있는 구간에 들어오는 트랙터와 특수 작업 기계에도 적용된다.',
  "Cấm xe sơ-mi rơ-moóc": "세미트레일러 통행 금지",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    '규정에 따른 우선 차량(세미트레일러 형태이거나 트레일러를 견인하는 것)을 제외한 모든 세미트레일러와 트레일러 견인 차량의 통행을 금지하는 도로를 알리기 위해 P.108a "세미트레일러 통행 금지" 표지를 설치한다.',
  "Cấm xe ô tô và xe máy": "자동차·오토바이 통행 금지",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    '규정에 따른 우선 차량을 제외한 모든 동력 차량과 오토바이의 통행을 금지하는 도로를 알리기 위해 P.105 "자동차·오토바이 통행 금지" 표지를 설치한다.',
  "Cấm xe ô tô khách và xe ô tô tải": "승합차·화물차 통행 금지",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    '규정에 따른 우선 차량을 제외한 승객 운송 자동차와 모든 화물차(트랙터와 특수 작업 기계 포함)의 통행을 금지하는 도로를 알리기 위해 P.107 "승합차·화물차 통행 금지" 표지를 설치한다.',
  "Biển số {so} – {ten}": "표지 {so} – {ten}",
};
export default dict;
