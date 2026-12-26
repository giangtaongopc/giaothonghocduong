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
  "Bắt đầu khu đông dân cư": "인구 밀집 지역 시작",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư.":
    "이 표지는 인구 밀집 지역에 적용되는 통행 규정을 따라야 하는 범위를 교통 참여자에게 알린다.",
  "Cầu vượt qua đường cho người đi bộ": "보행자 육교",
  'Để chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường, đặt biển số I.424(a,b) "Cầu vượt qua đường cho người đi bộ".':
    '보행자가 육교를 이용해 길을 건너도록 안내하기 위해 I.424(a,b)번 표지 "보행자 육교"를 설치한다.',
  "Hết khu đông dân cư": "인구 밀집 지역 끝",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư đã hết hiệu lực.":
    "이 표지는 인구 밀집 지역 통행 규정이 적용되는 범위가 끝났음을 교통 참여자에게 알린다.",
  "Trẻ em": "어린이",
  "Gặp biển này, người tham gia giao thông phải đi chậm và thận trọng đề phòng khả năng xuất hiện và di chuyển bất ngờ của trẻ em trên mặt đường.":
    "이 표지를 만나면 어린이가 도로에 갑자기 나타나 움직일 수 있으므로 천천히 조심해서 가야 한다.",
  "Vị trí người đi bộ sang ngang": "보행자 횡단 위치",
  "Gặp biển này người tham gia giao thông phải điều khiển xe chạy chậm, chú ý quan sát, ưu tiên cho người đi bộ sang ngang.":
    "이 표지를 만나면 천천히 운전하고 잘 살피며 횡단하는 보행자에게 우선권을 주어야 한다.",
  "Đường một chiều": "일방통행로",
  "Đường cấm": "통행 금지",
  "Gia súc": "가축",
  'Để báo trước gần tới đoạn đường thường có gia súc thả rông hoặc lùa qua ngang đường, đường ở vùng đồng cỏ của nông trường chăn nuôi, vùng thảo nguyên ..., đặt biển số W.230 "Gia súc". Người tham gia giao thông có trách nhiệm đi chậm, quan sát và dừng lại bảo đảm cho gia súc có thể qua đường không bị nguy hiểm.':
    '가축을 풀어 놓거나 길을 가로질러 몰고 다니는 일이 잦은 구간, 목장 초지나 초원 지역의 도로 등에 가까워졌음을 미리 알리기 위해 W.230번 표지 "가축"을 설치한다. 교통 참여자는 천천히 가고 살피며 멈추어 가축이 위험 없이 길을 건널 수 있게 할 책임이 있다.',
  "Giao nhau với đường sắt không có rào chắn": "차단기 없는 철도 건널목",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người điều khiển giao thông, đặt biển số W.211 "Giao nhau với đường sắt không có rào chắn".':
    '차단기도 교통 정리원도 없는 도로와 철도의 교차 지점이 가까웠음을 미리 알리기 위해 W.211번 표지 "차단기 없는 철도 건널목"을 설치한다.',
  "Đường người đi bộ cắt ngang": "보행자 횡단 도로",
  "Gặp biển này các xe phải giảm tốc độ, nhường ưu tiên cho người đi bộ và chỉ được chạy xe khi không gây nguy hiểm cho người đi bộ.":
    "이 표지를 만나면 차량은 속도를 줄이고 보행자에게 우선권을 주어야 하며, 보행자에게 위험이 없을 때만 주행할 수 있다.",
  "Cấm người đi bộ": "보행자 통행 금지",
  'Để báo đường cấm người đi bộ qua lại, đặt biển số P.112 "Cấm người đi bộ".':
    '보행자 통행이 금지된 도로임을 알리기 위해 P.112번 표지 "보행자 통행 금지"를 설치한다.',
  "Đường lồi lõm": "울퉁불퉁한 도로",
  '- Biển số W.221a "Đường lồi lõm" đặt trong trường hợp đường đang tốt, xe chạy nhanh lại đột ngột chuyển sang những đoạn lồi lõm, gập ghềnh, ổ gà, lượn sóng;':
    '- W.221a번 표지 "울퉁불퉁한 도로"는 상태가 좋아 차가 빨리 달리던 도로가 갑자기 울퉁불퉁하고 거칠며 움푹 패거나 물결 모양인 구간으로 바뀌는 경우에 설치한다;',
  "Giao nhau có tín hiệu đèn": "신호등 있는 교차로",
  "Đường ngầm": "잠수로(세월교)",
  'Để báo trước những vị trí có đường ngầm (đường tràn) phải đặt biển số W.216a "Đường ngầm". Đường ngầm là những đoạn đường vượt qua sông, suối, khe cạn mà nước có thể chảy tràn qua thường xuyên hoặc khi có lũ.':
    '잠수로(월류 도로)가 있는 곳을 미리 알리기 위해 W.216a번 표지 "잠수로"를 설치해야 한다. 잠수로는 강, 시내, 마른 골짜기를 건너는 구간으로 물이 평소에 또는 홍수 때 넘쳐흐를 수 있는 도로다.',
  "Đường bị thu hẹp": "도로 폭 좁아짐",
  "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị thu hẹp phải nhường đường cho xe đi ngược chiều.":
    "도로가 좁아지는 모든 곳에서 교통 참여자는 마주 오는 차량을 잘 살펴야 한다. 좁아지는 쪽 차로를 달리는 차는 마주 오는 차에 길을 양보해야 한다.",
  "Cầu hẹp": "좁은 다리",
  'Để báo trước sắp đến cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    '차도 폭이 4.50 m 이하인 좁은 다리가 가까웠음을 미리 알리기 위해 W.212번 표지 "좁은 다리"를 설치한다. 이런 다리를 건널 때 운전자는 천천히 가고 살피며 서로 양보하고 다리 양 끝에서 멈춰 기다려야 한다.',
  "Bến phà": "나루터(페리 선착장)",
  'Để báo trước sắp đến bến phà, phải đặt biển số W.217 "Bến phà". Người tham gia giao thông phải tuân theo nội quy bến phà.':
    '나루터가 가까웠음을 미리 알리기 위해 W.217번 표지 "나루터"를 설치해야 한다. 교통 참여자는 나루터 규칙을 따라야 한다.',
  "Đường trơn": "미끄러운 도로",
  'Để báo trước sắp tới đoạn đường có thể xảy ra trơn trượt đặc biệt là khi thời tiết xấu, mưa phùn, đặt biển số W.222a báo hiệu "Đường trơn". Khi gặp biển này, tốc độ xe chạy phải giảm phù hợp và người tham gia giao thông phải thận trọng.':
    '특히 날씨가 나쁘거나 이슬비가 올 때 미끄러울 수 있는 구간이 가까웠음을 미리 알리기 위해 W.222a번 표지 "미끄러운 도로"를 설치한다. 이 표지를 만나면 속도를 알맞게 줄이고 조심해야 한다.',
  "Đường ngầm có nguy cơ lũ quét": "돌발 홍수 위험이 있는 잠수로",
  "Trường hợp đường ngầm thường xuyên có lũ quét phải đặt biển số W.216b “Đường ngầm có nguy cơ lũ quét”.":
    '잠수로에 돌발 홍수가 자주 나는 경우 W.216b번 표지 "돌발 홍수 위험이 있는 잠수로"를 설치해야 한다.',
  "Đường người đi xe đạp cắt ngang": "자전거 횡단 도로",
  'Để báo trước là gần tới vị trí thường có người đi xe đạp từ những đường nhỏ cắt ngang qua hoặc từ đường dành cho xe đạp đi nhập vào đường ô tô, đặt biển số W.226 "Đường người đi xe đạp cắt ngang".':
    '자전거가 작은 길에서 가로질러 오거나 자전거 도로에서 자동차 도로로 합류하는 일이 잦은 곳이 가까웠음을 미리 알리기 위해 W.226번 표지 "자전거 횡단 도로"를 설치한다.',
  "Giao nhau với đường sắt có rào chắn": "차단기 있는 철도 건널목",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn (cần chắn hoặc giàn chắn), đặt biển số W.210 "Giao nhau với đường sắt có rào chắn".':
    '차단기(차단봉 또는 차단문)가 있는 도로와 철도의 교차 지점이 가까웠음을 미리 알리기 위해 W.210번 표지 "차단기 있는 철도 건널목"을 설치한다.',
  "Đường giao nhau": "교차로",
  "Công trường": "공사 구간",
  'Để báo trước gần tới đoạn đường đang tiến hành thi công sửa chữa, cải tạo, nâng cấp có người và máy móc đang làm việc trên mặt đường, đặt biển số W.227 báo hiệu "Công trường". Khi gặp biển báo này tốc độ xe chạy phải giảm cho thích hợp, không gây nguy hiểm cho người và máy móc trên đoạn đường đó.':
    '사람과 기계가 노면에서 일하는 보수·개량·확장 공사 구간이 가까웠음을 미리 알리기 위해 W.227번 표지 "공사 구간"을 설치한다. 이 표지를 만나면 그 구간의 사람과 기계에 위험을 주지 않도록 속도를 알맞게 줄여야 한다.',
  "Đường dành cho người đi bộ": "보행자 전용 도로",
  'Để báo đường dành cho người đi bộ, đặt biển số R.305 "Đường dành cho người đi bộ". Các loại xe cơ giới và thô sơ (trừ xe đạp và xe lăn dành cho người khuyết tật), kể cả các xe được ưu tiên theo quy định không được phép đi vào trên đường đã đặt biển này, trừ trường hợp đi cắt ngang qua nhưng phải đảm bảo tuyệt đối an toàn cho người đi bộ.':
    '보행자 전용 도로임을 알리기 위해 R.305번 표지 "보행자 전용 도로"를 설치한다. 자동차와 비동력 차량(자전거와 장애인용 휠체어 제외)은 규정상 우선 차량을 포함해 이 표지가 있는 도로에 들어갈 수 없다. 다만 가로질러 지나가는 경우는 예외이며 보행자의 안전을 절대적으로 보장해야 한다.',
  "Nơi giao nhau chạy theo vòng xuyến": "회전교차로",
  "Biển có hiệu lực bắt buộc các loại xe muốn chuyển hướng phải chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "이 표지는 방향을 바꾸려는 모든 차량이 화살표 방향으로 교통섬을 돌아가도록 의무화한다.",
  "Hướng phải đi vòng chướng ngại vật": "지정 방향으로 장애물 우회",
  "Biển có hiệu lực bắt buộc các loại xe phải đi vòng chướng ngại vật theo hướng mũi tên chỉ.":
    "이 표지는 모든 차량이 화살표가 가리키는 방향으로 장애물을 돌아가도록 의무화한다.",
  "Cấm đi ngược chiều": "진입 금지",
  'Để báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định, đặt biển số P.102 "Cấm đi ngược chiều". Người đi bộ được phép đi trên vỉa hè hoặc lề đường.':
    '차량(동력·비동력)이 표지가 향한 방향으로 진입하는 것을 금지하는 도로임을 알리기 위해(규정상 우선 차량 제외) P.102번 표지 "진입 금지"를 설치한다. 보행자는 보도나 갓길로 다닐 수 있다.',
  "Dừng lại": "정지",
  "Biển có hiệu lực buộc các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định dừng lại trước biển hoặc trước vạch ngang đường và chỉ được phép đi khi thấy các tín hiệu (do người điều khiển giao thông hoặc đèn cờ) cho phép đi. Trong trường hợp trên đường không đặt tín hiệu đèn cờ, không có người điều khiển giao thông hoặc các tín hiệu đèn không bật sáng thì người tham gia giao thông chỉ được phép đi khi trên đường không còn nguy cơ mất an toàn giao thông.":
    "이 표지는 규정상 우선 차량을 포함한 동력·비동력 차량이 표지 앞이나 정지선 앞에서 멈추고, (교통 정리원이나 신호등·깃발의) 진행 신호를 보았을 때만 가도록 의무화한다. 신호등·깃발 신호가 없거나 교통 정리원이 없거나 신호등이 켜져 있지 않으면, 도로에 교통안전 위험이 더 이상 없을 때만 갈 수 있다.",
  "Bắt đầu đường ưu tiên": "우선도로 시작",
  "Trên đoạn đường này, phương tiện được quyền ưu tiên đi qua nơi giao nhau không có điều khiển giao thông. Phương tiện trên đường khác nhập vào hay cắt ngang qua phải nhường đường (trừ các xe được quyền ưu tiên theo quy định).":
    "이 구간에서는 교통 정리가 없는 교차로를 우선해서 지나갈 수 있다. 다른 도로에서 합류하거나 가로지르는 차량은 길을 양보해야 한다(규정상 우선 차량 제외).",
  "Giao nhau với đường ưu tiên (đường chính)": "우선도로(주도로)와의 교차",
  "Giao nhau với đường không ưu tiên (đường nhánh)": "비우선도로(지선도로)와의 교차",
  "Các xe đi trên đường có đặt biển số W.208 phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau (trừ các loại xe được quyền ưu tiên theo quy định).":
    "W.208번 표지가 있는 도로를 달리는 차량은 교차로를 지날 때 우선도로의 차량에 길을 양보해야 한다(규정상 우선 차량 제외).",
  "Cấm dừng xe và đỗ xe": "정차·주차 금지",
  "Giao nhau chạy theo vòng xuyến": "회전교차로 있음",
  'Để báo trước nơi giao nhau có bố trí đảo an toàn ở giữa nút giao, các loại xe qua nút giao phải đi vòng xuyến quanh đảo an toàn theo chiều mũi tên, đặt biển số W.206 "Giao nhau chạy theo vòng xuyến".':
    '교차로 한가운데 교통섬이 있어 모든 차량이 화살표 방향으로 교통섬을 돌아서 지나야 하는 교차로를 미리 알리기 위해 W.206번 표지 "회전교차로 있음"을 설치한다.',
  "Hướng đi phải theo": "지정 진행 방향",
  "- Biển số R.301a: các xe chỉ được đi thẳng;": "- R.301a번 표지: 차량은 직진만 할 수 있다;",
  "Đá lở": "낙석",
  "Gặp biển này, người tham gia giao thông phải chú ý; đặc biệt khi thời tiết xấu, hạn chế tầm nhìn, không dừng hay đỗ xe trong khu vực đá lở sau những trận mưa lớn.":
    "이 표지를 만나면 주의해야 한다. 특히 날씨가 나빠 시야가 제한될 때, 큰비가 온 뒤에는 낙석 구역에서 정차하거나 주차하지 않는다.",
  "- Biển số R.301d: các xe chỉ được rẽ phải;": "- R.301d번 표지: 차량은 우회전만 할 수 있다;",
  "Được ưu tiên qua đường hẹp": "좁은 도로 우선 통행",
  "Hầm chui qua đường cho người đi bộ": "보행자 지하도",
  'Để chỉ dẫn cho người đi bộ sử dụng hầm chui qua đường, đặt biển số I.424 (c,d) "Hầm chui qua đường cho người đi bộ".':
    '보행자가 지하도를 이용해 길을 건너도록 안내하기 위해 I.424 (c,d)번 표지 "보행자 지하도"를 설치한다.',
  "Chỗ ngoặt nguy hiểm": "위험한 굽은 길",
  "- Biển số W.201a chỗ ngoặt nguy hiểm vòng bên trái;": "- W.201a번 표지: 왼쪽으로 굽은 위험한 길;",
  "Dốc xuống nguy hiểm": "위험한 내리막",
  'Để báo trước sắp tới đoạn đường xuống dốc nguy hiểm, đặt biển số W.219 "Dốc xuống nguy hiểm".':
    '위험한 내리막 구간이 가까웠음을 미리 알리기 위해 W.219번 표지 "위험한 내리막"을 설치한다.',
  "- Biển số W.201b chỗ ngoặt nguy hiểm vòng bên phải.": "- W.201b번 표지: 오른쪽으로 굽은 위험한 길.",
  "Cấm rẽ trái": "좌회전 금지",
  "Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định.":
    "이 표지는 규정상 우선 차량을 제외한 모든 차량(동력·비동력)이 왼쪽 또는 오른쪽으로 도는 것을 금지한다.",
  "Dốc lên nguy hiểm": "위험한 오르막",
  'Để báo trước sắp tới đoạn đường lên dốc nguy hiểm, đặt biển số W.220 "Dốc lên nguy hiểm".':
    '위험한 오르막 구간이 가까웠음을 미리 알리기 위해 W.220번 표지 "위험한 오르막"을 설치한다.',
  "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp": "좁은 도로에서 마주 오는 자동차에 양보",
  "Biển có hiệu lực đối với các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định khi đi vào các đoạn đường hẹp có đặt biển số P.132 và trên hướng ngược lại đang có các loại xe cơ giới đi tới thì phải dừng lại ở vị trí thích hợp để nhường đường.":
    "이 표지는 규정상 우선 차량을 포함한 동력·비동력 차량에 적용된다. P.132번 표지가 있는 좁은 구간에 들어갈 때 반대 방향에서 자동차가 오고 있으면 알맞은 곳에서 멈춰 길을 양보해야 한다.",
  "Cấm đỗ xe": "주차 금지",
  "Biển báo hiệu có bến phà, bến khách ngang sông": "나루터·강 건너는 여객 선착장 표지",
  "Báo “Phía trước có bến phà, bến khách ngang sông, phương tiện cần thận trọng”": '"앞에 나루터·강 건너는 여객 선착장이 있으니 선박은 조심할 것"을 알림',
  "Được phép neo đậu": "정박 허용",
  "Báo “Được phép neo đậu hoặc trú ẩn tránh bão lũ trong phạm vi vùng nước giới hạn bởi hiệu lực của biển báo hiệu, hoặc phạm vi giới hạn khu vực cảng bến”":
    '"표지의 효력 범위로 한정된 수역 안이나 항만·선착장 구역 안에서 정박하거나 폭풍·홍수를 피해 대피할 수 있음"을 알림',
  "Báo hiệu chỉ điểm kết thúc một tình huống": "제한 해제 신호",
  "Báo điểm kết thúc của một quy định cấm hoặc quy định hạn chế": "금지 또는 제한 규정이 끝나는 지점을 알림",
  "Cấm bơi lội": "수영 금지",
  "“Cấm mọi hình thức bơi lội”": '"모든 형태의 수영 금지"',
  "Cấm hoạt động thể thao": "스포츠 활동 금지",
  "“Cấm mọi hoạt động thể thao hoặc giải trí”": '"모든 스포츠 또는 오락 활동 금지"',
  "Báo hiệu hạn chế tạo sóng": "파도 일으키기 제한 신호",
  "Báo “Phải điều khiển phương tiện để hạn chế tạo sóng, không gây nguy hiểm cho các đối tượng khác”":
    '"파도를 줄이도록 선박을 조종해 다른 대상에게 위험을 주지 말 것"을 알림',
  "Báo hiệu cấm thả neo, cấm kéo rê neo, cáp hoặc xích": "닻 내림 금지, 닻·케이블·체인 끌기 금지",
  "Báo “Cấm mọi phương tiện thả neo, kéo rê neo, cáp hoặc xích trong phạm vi hiệu lực của báo hiệu” Không áp dụng với những di chuyển nhỏ tại nơi neo đậu hoặc ma nơ":
    '"신호의 효력 범위 안에서 모든 선박의 닻 내림, 닻·케이블·체인 끌기 금지"를 알림. 정박지에서의 작은 이동이나 조종에는 적용하지 않음',
  "Báo hiệu cấm đỗ": "정박 금지",
  "Báo “Cấm mọi phương tiện thả neo và cấm đỗ”": '"모든 선박의 닻 내림과 정박 금지"를 알림',
  "Báo hiệu số {so} – {ten}": "신호 {so} – {ten}",
};
export default dict;
