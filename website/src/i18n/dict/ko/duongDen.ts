// Từ điển Con đường đến trường (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Tuyến thành phố": "도시 경로",
  "Tuyến đồng bằng, sông nước": "평야·강변 경로",
  "Tuyến miền núi": "산간 경로",
  "Ngõ, hẻm khu dân cư": "주택가 골목길",
  "Ra khỏi nhà: ngõ hẹp, nhà sát đường, xe ra vào cổng bất ngờ.": "집을 나서면: 좁은 골목, 길에 바짝 붙은 집, 대문에서 갑자기 드나드는 차.",
  "Ngõ, hẻm hẹp, nhà cửa sát mép đường, nhiều chỗ không có vỉa hè.": "좁은 골목에 집이 길 가장자리에 붙어 있고, 보도가 없는 곳이 많다.",
  "Xe máy, xe đạp ra vào cổng nhà bất ngờ; em nhỏ hay chơi trước cửa.": "오토바이와 자전거가 대문에서 갑자기 드나들고, 어린아이들이 집 앞에서 자주 논다.",
  "Theo Luật Đường bộ, ngõ, ngách, kiệt, hẻm trong đô thị là một phần của đường đô thị.": "도로법에 따르면 도시의 골목·샛길은 도시 도로의 일부다.",
  "Ngõ không có vỉa hè: đi sát mép đường bên phải theo chiều đi của mình.": "보도가 없는 골목: 자기가 가는 방향의 오른쪽 가장자리에 붙어서 걷는다.",
  "Đạp xe ra đầu ngõ, chỗ tầm nhìn bị che khuất: quan sát, giảm tốc độ hoặc dừng lại rồi mới ra đường lớn.":
    "자전거로 시야가 가려진 골목 입구에 오면 살피고 속도를 줄이거나 멈춘 뒤 큰길로 나간다.",
  "Trong khu đông dân cư, người điều khiển xe phải quan sát, giảm tốc độ.": "인구 밀집 지역에서는 운전자가 살피고 속도를 줄여야 한다.",
  "Đường làng, đường thôn": "마을길",
  "Đường nhỏ giữa đồng: không vỉa hè, trâu bò, ổ gà.": "논밭 사이 좁은 길: 보도 없음, 소, 움푹 팬 곳.",
  "Đường nhỏ nối các xóm, hai bên là ruộng, vườn; thường không có vỉa hè, có khi không có cả lề.":
    "마을을 잇는 좁은 길로 양쪽은 논밭과 텃밭이다. 보통 보도가 없고 갓길조차 없을 때도 있다.",
  "Hay gặp trâu bò, xe công nông, xe chở nông sản; mặt đường có thể gồ ghề, ổ gà.":
    "소, 경운기, 농산물 운반 차를 자주 만나고, 노면이 울퉁불퉁하고 움푹 팬 곳이 있을 수 있다.",
  "Luật Đường bộ gọi đây là đường thôn.": "도로법에서는 이것을 마을 도로라고 부른다.",
  "Không có vỉa hè, lề đường: đi sát mép đường bên phải theo chiều đi của mình.": "보도도 갓길도 없으면: 자기가 가는 방향의 오른쪽 가장자리에 붙어서 걷는다.",
  "Luật cấm thả vật nuôi trên đường – nhưng em vẫn có thể gặp trâu bò: đi chậm, quan sát, chờ chúng qua hết.":
    "법은 도로에 가축을 풀어 놓는 것을 금지하지만 그래도 소를 만날 수 있다: 천천히 가고 살피며 다 지나갈 때까지 기다리자.",
  "Gặp biển cảnh báo hay chướng ngại vật trên đường: quan sát, giảm tốc độ.": "경고 표지나 도로 위 장애물을 만나면: 살피고 속도를 줄인다.",
  "Cầu hẹp, đường ngầm": "좁은 다리·잠수로",
  "Qua suối, qua sông: cầu chỉ đủ một xe, đường tràn nước lũ.": "시내와 강을 건너기: 차 한 대만 지나갈 수 있는 다리, 홍수에 잠기는 길.",
  "Cầu hẹp: phần xe chạy chỉ đủ cho một xe, xe hai đầu cầu phải nhường nhau.": "좁은 다리: 차도가 차 한 대 폭이라 다리 양 끝의 차가 서로 양보해야 한다.",
  "Đường ngầm (đường tràn): đoạn đường vượt qua suối, mùa mưa nước có thể chảy tràn qua mặt đường.":
    "잠수로(월류 도로): 시내를 건너는 구간으로 우기에는 물이 노면 위로 넘쳐흐를 수 있다.",
  "Qua cầu hẹp, đường ngầm: quan sát, giảm tốc độ hoặc dừng lại.": "좁은 다리나 잠수로를 지날 때: 살피고 속도를 줄이거나 멈춘다.",
  "Gặp cầu hẹp: đi chậm, nhường nhau, dừng lại chờ ở đầu cầu khi có xe đang qua.":
    "좁은 다리에서는 천천히 가고 양보하며, 다른 차가 건너는 중이면 다리 입구에서 멈춰 기다린다.",
  "Nước đang chảy tràn qua đường ngầm: không lội, không cố đi xe qua – chờ nước rút hoặc đi đường khác.":
    "잠수로 위로 물이 흐르고 있으면 걸어서 건너거나 억지로 차로 건너지 말자 – 물이 빠지기를 기다리거나 다른 길로 가자.",
  "Chỗ cắt đường sắt": "철도 건널목",
  "Đường ngang: rào chắn, đèn đỏ nhấp nháy, chuông kêu.": "건널목: 차단기, 깜박이는 빨간 불, 울리는 종.",
  "Chỗ đường bộ cắt ngang đường sắt gọi là đường ngang.": "도로가 철도를 가로지르는 곳을 건널목이라고 한다.",
  "Có nơi có rào chắn, đèn đỏ nhấp nháy, chuông và người gác; có nơi không có gì cả – phải tự quan sát.":
    "차단기, 깜박이는 빨간 불, 종, 관리원이 있는 곳도 있고, 아무것도 없는 곳도 있다 – 스스로 살펴야 한다.",
  "Tàu hoả rất nặng, không thể dừng gấp hay đánh lái tránh người.": "기차는 매우 무거워서 급히 멈추거나 사람을 피해 방향을 틀 수 없다.",
  "Có hiệu lệnh của người gác, đèn đỏ nhấp nháy, chuông kêu hoặc rào chắn đang hạ: dừng lại bên phải đường, trước vạch dừng.":
    "관리원의 지시, 빨간 불 깜박임, 종소리, 또는 차단기가 내려오면: 도로 오른쪽, 정지선 앞에 멈춘다.",
  "Đường ngang không có người gác, rào chắn, chuông, đèn: dừng trước vạch, nhìn hai phía, không có tàu mới đi qua.":
    "관리원, 차단기, 종, 신호등이 없는 건널목: 정지선 앞에 멈추고 양쪽을 보고, 기차가 없을 때만 건넌다.",
  "Không tự mở lối đi tắt qua đường sắt.": "철로를 가로지르는 지름길을 마음대로 만들지 않는다.",
  "Đường phố lớn": "큰 도로",
  "Nhiều làn, xe tải, xe buýt, có làn và đường riêng cho từng loại xe.": "차로가 많고 트럭, 버스가 다니며, 차 종류별 전용 차로와 도로가 있다.",
  "Đường phố là một loại đường đô thị.": "거리는 도시 도로의 한 종류다.",
  "Nhiều làn xe, có vỉa hè, dải phân cách; xe tải, xe buýt, ô tô chạy nhanh.": "차로가 많고 보도와 중앙 분리대가 있으며, 트럭, 버스, 승용차가 빨리 달린다.",
  "Có đường dành riêng cho người đi bộ, có đoạn cấm một số loại xe.": "보행자 전용 도로가 있고, 일부 차종이 금지된 구간도 있다.",
  "Đi xe đạp: đi hàng một, nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.":
    "자전거: 한 줄로 다니고, 비동력 차량 전용 차로가 있으면 그 차로로 다닌다.",
  "Đi bộ: không vượt qua dải phân cách, không đu bám vào xe đang chạy.": "걸을 때: 중앙 분리대를 넘거나 달리는 차에 매달리지 않는다.",
  "Tránh xa đầu xe và hông phải xe tải, xe buýt – đó là vùng tài xế khó nhìn thấy (xem chuyên đề Điểm mù).":
    '트럭과 버스의 앞과 오른쪽에서 멀리 떨어지자 – 운전자가 보기 어려운 곳이다("사각지대" 주제 참고).',
  "Ngã tư": "사거리",
  "Đèn tín hiệu, vạch dừng, xe rẽ cắt ngang.": "신호등, 정지선, 가로질러 도는 차.",
  "Hai hay nhiều đường cắt nhau. Có nơi có đèn xanh – vàng – đỏ, có nơi không có đèn.":
    "둘 이상의 도로가 만난다. 초록·노랑·빨강 신호등이 있는 곳도 있고 없는 곳도 있다.",
  "Có vạch dừng, vạch qua đường cho người đi bộ; xe rẽ phải, rẽ trái cắt ngang đường em đi.":
    "정지선과 횡단보도가 있고, 우회전·좌회전하는 차가 네가 가는 길을 가로지른다.",
  "Đèn đỏ là cấm đi.": "빨간 불은 가면 안 된다.",
  "Đèn vàng phải dừng lại trước vạch dừng (trừ khi đã đi trên hoặc qua vạch dừng).":
    "노란 불에는 정지선 앞에서 멈춘다(이미 정지선 위에 있거나 지난 경우는 제외).",
  "Đi bộ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường và làm theo tín hiệu.": "걸어서 길을 건널 때는 신호등과 횡단보도가 있는 곳에서 신호에 따라 건넌다.",
  "Vòng xuyến": "회전교차로",
  "Đảo tròn giữa nút giao, xe chạy vòng quanh.": "교차로 가운데 둥근 섬이 있고 차가 그 주위를 돈다.",
  "Nơi giao nhau có đảo tròn ở giữa; xe muốn rẽ phải chạy vòng quanh đảo theo chiều mũi tên.":
    "가운데 둥근 섬이 있는 교차로로, 방향을 바꾸려는 차는 화살표 방향으로 섬을 돌아야 한다.",
  "Nơi có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên trái.": "회전교차로 표지가 있는 곳: 왼쪽에서 오는 차에 양보한다.",
  "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên phải.": "회전교차로 표지가 없는 교차로: 오른쪽에서 오는 차에 양보한다.",
  "Đoạn đường thi công": "공사 구간",
  "Rào chắn, máy xúc, công nhân, đường thu hẹp.": "가림막, 굴착기, 작업자, 좁아진 도로.",
  "Đoạn đường đang đào, sửa, làm mới: có rào chắn, cọc tiêu, máy xúc, công nhân mặc áo phản quang.":
    "파거나 고치거나 새로 만드는 구간: 가림막, 표지 말뚝, 굴착기, 반사 조끼를 입은 작업자가 있다.",
  "Mặt đường bị thu hẹp, có đất đá, hố đào.": "노면이 좁아지고 흙, 돌, 파낸 구덩이가 있다.",
  "Nơi thi công phải có người cảnh báo, hướng dẫn, báo hiệu và rào chắn – em đi theo hướng dẫn, không vào trong rào.":
    "공사 현장에는 경고·안내하는 사람, 표지, 가림막이 있어야 한다 – 안내를 따르고 가림막 안으로 들어가지 않는다.",
  "Khu vực đang thi công: quan sát, giảm tốc độ.": "공사 구역: 살피고 속도를 줄인다.",
  "Bến xe buýt": "버스 정류장",
  "Đi học bằng xe buýt: chờ, lên, xuống, qua đường.": "버스로 등교: 기다리기, 타기, 내리기, 길 건너기.",
  "Chỗ xe buýt dừng đón trả khách, thường có mái chờ và biển ghi số tuyến.":
    "버스가 승객을 태우고 내려 주는 곳으로, 보통 대기소 지붕과 노선 번호 표지판이 있다.",
  "Không đu, bám vào xe đang chạy.": "달리는 차에 매달리거나 붙잡지 않는다.",
  "Gần điểm dừng có khách đang lên, xuống xe, người điều khiển xe phải quan sát, giảm tốc độ.":
    "승객이 타고 내리는 정류장 근처에서는 운전자가 살피고 속도를 줄여야 한다.",
  "Xuống xe buýt: đợi xe đi khỏi, rồi mới qua đường ở nơi có vạch kẻ đường – không băng qua ngay trước đầu xe.":
    "버스에서 내리면 버스가 떠날 때까지 기다린 뒤 횡단보도에서 건넌다 – 버스 바로 앞으로 건너지 않는다.",
  "Qua đường": "길 건너기",
  "Vạch kẻ đường, cầu vượt, hầm chui cho người đi bộ.": "횡단보도, 육교, 보행자 지하도.",
  "Chỗ qua đường có thể là vạch kẻ đường, đèn tín hiệu cho người đi bộ, cầu vượt hoặc hầm chui.":
    "길을 건너는 곳은 횡단보도, 보행자 신호등, 육교, 지하도일 수 있다.",
  "Biển cho tài xế (tam giác vàng) đặt TRƯỚC chỗ qua đường; biển chỉ dẫn (xanh) đặt NGAY TẠI chỗ qua đường.":
    "운전자용 표지(노란 삼각형)는 건너는 곳 앞에, 안내 표지(파란색)는 건너는 곳 바로 그 자리에 세운다.",
  "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm. Không có thì quan sát xe tới, qua khi an toàn và giơ tay ra hiệu.":
    "신호등, 횡단보도, 육교, 지하도가 있는 곳에서만 건넌다. 없으면 오는 차를 살피고 안전할 때 손을 들어 신호하며 건넌다.",
  "Tại vạch kẻ đường dành cho người đi bộ, người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.":
    "횡단보도에서는 운전자가 살피고 속도를 줄이거나 멈춰야 한다.",
  "Không trèo qua dải phân cách giữa đường.": "도로 가운데 분리대를 넘지 않는다.",
  "Cổng trường": "학교 정문",
  "Giờ tan học: đông học sinh, xe đón đứng lộn xộn.": "하교 시간: 학생이 많고 데리러 온 차가 어지럽게 서 있다.",
  "Trước cổng trường giờ vào học, tan học rất đông học sinh, phụ huynh đứng đón, xe dừng đỗ hai bên đường.":
    "등교·하교 시간 학교 정문 앞에는 학생이 아주 많고, 부모님이 기다리며, 차들이 길 양쪽에 서 있다.",
  "Khu vực có trường học: người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.": "학교가 있는 구역: 운전자는 살피고 속도를 줄이거나 멈춰야 한다.",
  "Đi trên vỉa hè, lề đường; không chạy ùa ra lòng đường.": "보도나 갓길로 걷고, 차도로 우르르 뛰어나가지 않는다.",
  "Qua đường ở vạch kẻ đường, nơi có người hướng dẫn.": "안내하는 사람이 있는 횡단보도에서 건넌다.",
  "Đường đèo núi": "산 고갯길",
  "Cua gấp, dốc dài, vực sâu, đá lở, đường trơn.": "급커브, 긴 비탈, 깊은 낭떠러지, 낙석, 미끄러운 길.",
  "Đường men theo sườn núi: một bên vách đá, một bên vực sâu.": "산비탈을 따라 난 길: 한쪽은 바위 절벽, 한쪽은 깊은 낭떠러지.",
  "Nhiều khúc cua gấp, khuất tầm nhìn; dốc lên, dốc xuống dài.": "시야가 가려진 급커브가 많고, 긴 오르막과 내리막이 있다.",
  "Trời mưa: đường trơn, có thể có đá lở, sương mù.": "비가 오면: 길이 미끄럽고 낙석, 안개가 있을 수 있다.",
  "Đường hẹp, đường vòng, đường đèo, dốc: quan sát, giảm tốc độ hoặc dừng lại.": "좁은 길, 굽은 길, 고갯길, 비탈길: 살피고 속도를 줄이거나 멈춘다.",
  "Trời mưa, sương, đường trơn, nhiều đất đá: quan sát, giảm tốc độ.": "비, 안개, 미끄러운 길, 흙과 돌이 많을 때: 살피고 속도를 줄인다.",
  "Khu vực đá lở sau mưa lớn: không dừng, không đỗ xe.": "큰비 뒤 낙석 구역: 멈추거나 주차하지 않는다.",
  "Bến phà, bến đò": "나루터·배 선착장",
  "Qua sông: xếp hàng, xuống xe, lên xuống theo hướng dẫn.": "강 건너기: 줄 서기, 차에서 내리기, 안내에 따라 타고 내리기.",
  "Nơi người và xe lên phà, lên đò để sang sông; có cầu dẫn, người hướng dẫn.": "사람과 차가 배를 타고 강을 건너는 곳으로, 진입 다리와 안내원이 있다.",
  "Bến đò chở khách từ bờ này sang bờ kia có tên trong luật là bến khách ngang sông – một loại bến thủy nội địa.":
    "승객을 이쪽 강가에서 저쪽 강가로 태워 주는 나루는 법에서 '강 횡단 여객 선착장'이라고 하며, 내륙 수로 선착장의 한 종류다.",
  "Mỗi chiếc đò, chiếc phà được chở một số người tối đa (sức chở người). Chỉ người lái, thuyền viên và em bé dưới một tuổi không tính vào số đó – em là học sinh thì em được tính là một người.":
    "배마다 태울 수 있는 최대 인원(정원)이 있다. 운전자, 선원, 한 살 미만 아기만 그 수에 들어가지 않는다 – 학생인 너는 한 명으로 센다.",
  "Mặt nước sâu, đò có thể chòng chành khi sóng to hoặc khi người trên đò đứng dậy, dồn về một bên.":
    "물이 깊어서 파도가 크거나 배 위 사람들이 일어서거나 한쪽으로 몰리면 배가 흔들릴 수 있다.",
  "Đến bến phà: xếp hàng theo quy định, không làm cản trở giao thông.": "나루터에서는 규정대로 줄을 서고 교통을 방해하지 않는다.",
  "Khi xe xuống phà, ở trên phà và khi lên bến, mọi người phải rời khỏi xe – trừ người lái xe và những người luật cho ở lại: trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh…":
    "차가 배에 오를 때, 배 위에 있을 때, 뭍에 내릴 때는 모두 차에서 내려야 한다 – 운전자와 법이 남아 있도록 허용한 사람(어린이, 임신부, 노약자, 장애인, 환자 등)은 예외다.",
  "Khi lên bến: người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông.":
    "뭍에 내릴 때: 보행자가 먼저, 차가 나중에, 교통 정리원의 안내에 따른다.",
  "Trên đò, trên phà: làm đúng theo hướng dẫn của người lái đò, thuyền trưởng – lên, xuống, ngồi chỗ nào, để xe ở đâu.":
    "배 위에서는: 뱃사공이나 선장의 안내대로 한다 – 타고 내리기, 앉을 자리, 자전거 둘 곳.",
  "Đò chở người phải có đủ áo phao hoặc dụng cụ cứu sinh cho số người được chở, và không được chở quá số người cho phép. Thấy đò đã đông kín người hoặc không có áo phao: đừng lên, chờ chuyến sau.":
    "사람을 태우는 배는 정원만큼 구명조끼나 구명 기구를 갖춰야 하고 정원을 넘겨 태우면 안 된다. 배가 꽉 찼거나 구명조끼가 없으면 타지 말고 다음 배를 기다리자.",
  "Đò chỉ được rời bến khi mọi người đã ngồi ổn định, xe đạp, xe máy đã xếp gọn: dắt xe lên đò thì để xe đúng chỗ người lái chỉ, rồi ngồi xuống.":
    "배는 모두가 제대로 앉고 자전거와 오토바이가 가지런히 놓인 뒤에야 떠날 수 있다: 자전거를 끌고 배에 타면 뱃사공이 알려 준 자리에 두고 앉자.",
  "Có giông, bão: đò không được rời bến. Em đừng nài người lái chở đi cho kịp giờ học – chờ trời yên hoặc báo thầy cô, bố mẹ.":
    "뇌우나 폭풍이 있으면 배는 떠날 수 없다. 수업 시간에 맞추려고 뱃사공에게 태워 달라고 조르지 말고, 날씨가 잠잠해지기를 기다리거나 선생님, 부모님께 알리자.",
  "Mặc áo phao, cài chặt khóa suốt chuyến đi, kể cả khi em biết bơi. Ngồi yên giữa đò: không đứng dậy, không đùa nghịch, không ngồi lên mép đò, không thò tay chân xuống nước.":
    "수영할 줄 알아도 가는 내내 구명조끼를 입고 버클을 꽉 채우자. 배 가운데 가만히 앉아: 일어서지 말고, 장난치지 말고, 배 가장자리에 앉지 말고, 손발을 물에 넣지 말자.",
  "Đường từ cánh đồng đi vào xóm đông nhà. Biển nào báo cho người đi đường: từ đây bắt đầu khu đông dân cư?":
    "논밭에서 집이 많은 마을로 들어가는 길이다. 여기서부터 인구 밀집 지역이 시작된다고 알리는 표지는?",
  "Biển R.420 có hình nhà cửa, cao ốc màu trắng trên nền xanh. Biển R.421 cũng hình đó nhưng có vạch chéo – là HẾT khu đông dân cư.":
    "R.420번 표지는 파란 바탕에 흰색 집과 건물 그림이다. R.421번도 같은 그림이지만 사선이 있어 인구 밀집 지역의 '끝'을 뜻한다.",
  "Ra khỏi xóm, phía trước là đồng ruộng. Biển nào báo: hết khu đông dân cư?": "마을을 나서면 앞은 논밭이다. 인구 밀집 지역이 끝났다고 알리는 표지는?",
  "Vạch chéo trên biển R.421 cho biết các quy định đi đường của khu đông dân cư đã hết hiệu lực.":
    "R.421번 표지의 사선은 인구 밀집 지역 통행 규정이 더 이상 적용되지 않음을 뜻한다.",
  "Đoạn đường làng hay có trâu bò được lùa qua đường. Biển nào báo trước cho người đi đường?":
    "이 마을길에서는 소를 몰고 길을 건너는 일이 잦다. 미리 알려 주는 표지는?",
  'Biển tam giác có hình con bò là W.230 "Gia súc": đi chậm, quan sát, dừng lại để gia súc qua đường an toàn.':
    '소 그림이 있는 삼각형 표지는 W.230 "가축"이다: 천천히 가고 살피며, 가축이 안전하게 건너도록 멈춘다.',
  "Phía trước, mặt đường đang tốt bỗng gập ghềnh, nhiều ổ gà. Biển nào báo trước?":
    "앞쪽에서 좋던 노면이 갑자기 울퉁불퉁하고 움푹 팬 곳이 많아진다. 미리 알리는 표지는?",
  "W.221a vẽ hai mô lồi trên mặt đường. Đừng nhầm với W.216a: mặt đường trũng xuống – đó là đường ngầm qua suối.":
    "W.221a는 노면의 볼록한 두 언덕을 그렸다. W.216a와 헷갈리지 말자: 노면이 움푹 들어간 것은 시내를 건너는 잠수로다.",
  "Phía trước là cây cầu chỉ đủ cho một xe đi. Biển nào báo trước?": "앞에 차 한 대만 지나갈 수 있는 다리가 있다. 미리 알리는 표지는?",
  'W.212 "Cầu hẹp" vẽ hai mép cầu thắt lại. W.203b "Đường bị thu hẹp" chỉ báo một bên đường hẹp lại, không phải cầu.':
    'W.212 "좁은 다리"는 다리 양쪽 가장자리가 좁아지는 그림이다. W.203b "도로 폭 좁아짐"은 도로 한쪽이 좁아진다는 것일 뿐 다리가 아니다.',
  "Đường vượt qua một con suối cạn, mùa mưa nước tràn qua mặt đường. Biển nào báo trước?":
    "길이 얕은 시내를 건너며 우기에는 물이 노면을 넘쳐흐른다. 미리 알리는 표지는?",
  'W.216a "Đường ngầm" vẽ mặt đường trũng xuống chỗ nước chảy qua.': 'W.216a "잠수로"는 물이 흐르는 곳에서 노면이 움푹 들어간 그림이다.',
  "Đường ngầm này thường xuyên có lũ quét. Biển nào phải đặt?": "이 잠수로에는 돌발 홍수가 자주 난다. 어떤 표지를 세워야 할까?",
  "W.216b giống W.216a nhưng có thêm dấu chấm than – báo nguy cơ lũ quét.": "W.216b는 W.216a와 비슷하지만 느낌표가 더해져 돌발 홍수 위험을 알린다.",
  "Phía trước, đường cắt qua đường sắt có rào chắn. Biển nào báo trước?": "앞쪽에서 도로가 차단기 있는 철로를 가로지른다. 미리 알리는 표지는?",
  "W.210 vẽ hàng rào chắn. W.211 vẽ đầu máy tàu – dùng khi KHÔNG có rào chắn.":
    "W.210은 차단 울타리 그림이다. W.211은 기관차 그림으로 차단기가 '없을' 때 쓴다.",
  "Đường cắt qua đường sắt, không có rào chắn, không có người gác. Biển nào báo trước?": "도로가 차단기도 관리원도 없는 철로를 가로지른다. 미리 알리는 표지는?",
  "W.211 vẽ đầu máy tàu hoả: không có rào chắn, em phải tự dừng lại nhìn hai phía.": "W.211은 기관차 그림이다: 차단기가 없으니 스스로 멈춰 양쪽을 살펴야 한다.",
  "Con phố này chỉ dành cho người đi bộ, xe cơ giới không được đi vào. Biển nào đặt ở đầu phố?":
    "이 거리는 보행자 전용이라 자동차가 들어갈 수 없다. 거리 입구에 세우는 표지는?",
  "R.305 là biển hiệu lệnh tròn nền xanh: đường DÀNH CHO người đi bộ. P.112 cùng hình người nhưng là biển CẤM người đi bộ.":
    "R.305는 파란 바탕의 둥근 지시 표지로 보행자 '전용' 도로다. P.112도 같은 사람 그림이지만 보행자를 '금지'하는 표지다.",
  "Lối lên cầu này không cho xe đạp đi qua. Biển nào đặt ở đầu lối lên?": "이 다리 진입로는 자전거가 지나갈 수 없다. 진입로 입구에 세우는 표지는?",
  "P.110a: vòng đỏ, vạch chéo đỏ, hình xe đạp – cấm xe đạp. Người dắt xe đạp thì không bị cấm.":
    "P.110a: 빨간 원, 빨간 사선, 자전거 그림 – 자전거 금지. 자전거를 끌고 걷는 사람은 금지되지 않는다.",
  "Từ ngõ nhỏ bên phải hay có học sinh đạp xe đi ra đường lớn. Biển nào báo trước cho tài xế?":
    "오른쪽 작은 골목에서 학생들이 자전거를 타고 큰길로 자주 나온다. 운전자에게 미리 알리는 표지는?",
  "W.226 là biển tam giác cảnh báo có người đi xe đạp cắt ngang – tài xế phải chú ý. P.110a lại là biển cấm xe đạp.":
    "W.226은 자전거가 가로지른다는 삼각형 경고 표지다 – 운전자는 주의해야 한다. P.110a는 반대로 자전거 금지 표지다.",
  "Sắp tới ngã tư có đèn tín hiệu, nhưng đèn bị cây che khó nhìn. Biển nào báo trước?":
    "신호등 있는 사거리가 다가오는데 나무에 가려 신호등이 잘 안 보인다. 미리 알리는 표지는?",
  'W.209 "Giao nhau có tín hiệu đèn" vẽ cột đèn ba màu.': 'W.209 "신호등 있는 교차로"는 세 가지 색 신호등 기둥 그림이다.',
  "Ngoài phố, sắp tới ngã tư hai đường cùng cấp, không đường nào ưu tiên, không có đèn. Biển nào báo trước?":
    "시내에서 우선도로도 신호등도 없는 같은 등급 두 도로의 사거리가 다가온다. 미리 알리는 표지는?",
  "W.205a vẽ dấu cộng – nơi đường giao nhau cùng cấp. I.401 lại báo đường em đang đi được ưu tiên.":
    "W.205a는 더하기 표시 그림으로 같은 등급 도로가 만나는 곳이다. I.401은 반대로 네가 가는 도로가 우선임을 알린다.",
  "Mọi xe phải dừng hẳn trước vạch rồi mới được đi tiếp. Biển nào?": "모든 차가 정지선 앞에서 완전히 멈춘 뒤에야 계속 갈 수 있다. 어떤 표지?",
  'R.122 "Dừng lại" hình bát giác đỏ, chữ STOP: buộc mọi xe dừng lại trước biển hoặc trước vạch.':
    'R.122 "정지"는 STOP이라고 쓰인 빨간 팔각형이다: 모든 차는 표지나 정지선 앞에서 멈춰야 한다.',
  "Phía trước là nút giao có đảo tròn ở giữa. Biển nào BÁO TRƯỚC cho người đi đường?":
    "앞에 가운데 둥근 섬이 있는 교차로가 있다. 교통 참여자에게 '미리 알리는' 표지는?",
  "W.206 là biển tam giác (báo trước). R.303 cùng hình mũi tên vòng nhưng là biển tròn xanh – lệnh bắt buộc chạy vòng, đặt ngay tại nút giao.":
    "W.206은 삼각형 표지(사전 경고)다. R.303도 같은 원형 화살표지만 파란 둥근 표지로, 돌아가라는 의무 지시이며 교차로 바로 그 자리에 세운다.",
  "Ngay tại nút giao: biển nào BẮT BUỘC xe muốn chuyển hướng phải chạy vòng quanh đảo?":
    "교차로 바로 그 자리에서: 방향을 바꾸려는 차가 섬을 돌도록 '의무화'하는 표지는?",
  "Biển tròn nền xanh là biển hiệu lệnh – bắt buộc làm theo. R.303: chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "파란 바탕의 둥근 표지는 지시 표지로 반드시 따라야 한다. R.303: 화살표 방향으로 교통섬을 돌아간다.",
  "Phía trước có người và máy móc đang sửa mặt đường. Biển nào báo trước?": "앞쪽에서 사람과 기계가 노면을 고치고 있다. 미리 알리는 표지는?",
  'W.227 "Công trường" vẽ người cầm xẻng bên đống vật liệu: giảm tốc, không gây nguy hiểm cho người và máy đang làm việc.':
    'W.227 "공사 구간"은 삽을 든 사람과 자재 더미 그림이다: 속도를 줄이고 일하는 사람과 기계에 위험을 주지 않는다.',
  "Rào thi công chắn phía bên trái, xe phải đi vòng sang bên phải rào. Biển nào đặt trước rào?":
    "공사 가림막이 왼쪽을 막아 차가 가림막 오른쪽으로 돌아가야 한다. 가림막 앞에 세우는 표지는?",
  "R.302a: mũi tên chéo xuống bên phải – đi vòng chướng ngại vật sang phải. R.301d chỉ được rẽ phải ở nơi giao nhau, không phải đi vòng rào.":
    "R.302a: 오른쪽 아래로 향한 대각선 화살표 – 장애물을 오른쪽으로 돌아간다. R.301d는 교차로에서 우회전만 하라는 뜻이지 가림막을 돌아가는 것이 아니다.",
  "Chỗ xe buýt dừng đón trả khách. Biển nào chỉ dẫn chỗ này?": "버스가 승객을 태우고 내려 주는 곳. 이곳을 안내하는 표지는?",
  'I.434a là biển chỉ dẫn (nền xanh, hình chữ nhật), có hình xe buýt và chữ "Bến xe buýt".':
    'I.434a는 안내 표지(파란 바탕, 직사각형)로 버스 그림과 "Bến xe buýt"(버스 정류장)라는 글자가 있다.',
  "Biển nào đặt TRƯỚC để báo cho tài xế: sắp tới chỗ người đi bộ cắt ngang?":
    "운전자에게 '보행자가 가로지르는 곳이 다가온다'고 알리려고 '앞쪽에' 세우는 표지는?",
  "W.224 là biển tam giác cảnh báo: các xe phải giảm tốc độ, nhường người đi bộ. I.423a cùng hình người trên vạch nhưng đặt ngay tại vị trí sang ngang.":
    "W.224는 삼각형 경고 표지다: 차는 속도를 줄이고 보행자에게 양보해야 한다. I.423a도 같은 횡단보도 위 사람 그림이지만 건너는 자리 바로 그곳에 세운다.",
  "Biển nào đặt NGAY TẠI chỗ người đi bộ sang ngang để chỉ dẫn vị trí này?": "보행자가 건너는 자리 '바로 그곳'에 세워 위치를 안내하는 표지는?",
  "I.423a là biển chỉ dẫn nền xanh, trong có tam giác trắng hình người đi trên vạch: chỉ vị trí người đi bộ sang ngang.":
    "I.423a는 파란 바탕 안내 표지로, 안에 횡단보도 위를 걷는 사람이 그려진 흰 삼각형이 있다: 보행자가 건너는 위치를 알린다.",
  "Đường rộng, xe chạy nhanh, có cầu vượt cho người đi bộ. Biển nào chỉ dẫn em lên cầu vượt?":
    "넓은 도로에 차가 빨리 달리고 보행자 육교가 있다. 육교로 올라가라고 안내하는 표지는?",
  "I.424a vẽ người đi LÊN bậc thang – cầu vượt. I.424c vẽ người đi XUỐNG – hầm chui.":
    "I.424a는 계단을 '올라가는' 사람 그림으로 육교다. I.424c는 '내려가는' 사람 그림으로 지하도다.",
  "Có hầm chui dưới đường cho người đi bộ. Biển nào chỉ dẫn lối xuống hầm?": "도로 아래 보행자 지하도가 있다. 지하도로 내려가는 입구를 안내하는 표지는?",
  "I.424c: hầm chui qua đường cho người đi bộ.": "I.424c: 보행자 지하도.",
  "Lối lên cầu này chỉ cho xe chạy, cấm người đi bộ qua lại. Biển nào?": "이 다리 진입로는 차만 다니고 보행자는 금지다. 어떤 표지?",
  'P.112 "Cấm người đi bộ": vòng đỏ, vạch chéo đỏ trên hình người. R.305 cùng hình người nhưng nền xanh – đường DÀNH CHO người đi bộ.':
    "P.112 \"보행자 통행 금지\": 사람 그림 위에 빨간 원과 빨간 사선. R.305도 같은 사람 그림이지만 파란 바탕으로 보행자 '전용' 도로다.",
  "Sắp tới cổng trường, học sinh hay đi ngang qua đường. Biển nào nhắc tài xế đi chậm, cẩn thận?":
    "학교 정문이 다가오고 학생들이 자주 길을 건넌다. 운전자에게 천천히 조심하라고 알리는 표지는?",
  'W.225 "Trẻ em" vẽ hai em nhỏ đang chạy: đi chậm và thận trọng vì trẻ em có thể xuất hiện bất ngờ.':
    'W.225 "어린이"는 뛰어가는 두 아이 그림이다: 어린이가 갑자기 나타날 수 있으니 천천히 조심해서 간다.',
  "Phía trước đường ngoặt gấp sang bên trái, khuất tầm nhìn. Biển nào báo trước?": "앞쪽 길이 왼쪽으로 급하게 꺾여 시야가 가려진다. 미리 알리는 표지는?",
  "W.201a: chỗ ngoặt nguy hiểm vòng bên TRÁI. W.201b vòng bên phải. P.123a là biển cấm rẽ trái – không liên quan.":
    "W.201a: '왼쪽'으로 굽은 위험한 길. W.201b는 오른쪽으로 굽은 길. P.123a는 좌회전 금지 표지로 관계없다.",
  "Phía trước là đoạn xuống dốc dài, nguy hiểm. Biển nào báo trước?": "앞에 길고 위험한 내리막이 있다. 미리 알리는 표지는?",
  'W.219 "Dốc xuống nguy hiểm": mặt dốc thấp dần từ trái sang phải. W.220 ngược lại – dốc lên.':
    'W.219 "위험한 내리막": 비탈이 왼쪽에서 오른쪽으로 낮아진다. W.220은 반대로 오르막이다.',
  "Phía trước là đoạn lên dốc cao, nguy hiểm. Biển nào báo trước?": "앞에 높고 위험한 오르막이 있다. 미리 알리는 표지는?",
  'W.220 "Dốc lên nguy hiểm": mặt dốc cao dần về phía trước.': 'W.220 "위험한 오르막": 비탈이 앞쪽으로 갈수록 높아진다.',
  "Vách núi bên đường hay sạt lở đất đá sau mưa. Biển nào báo trước?": "길가 산비탈은 비가 온 뒤 흙과 돌이 자주 무너진다. 미리 알리는 표지는?",
  'W.228a "Đá lở" vẽ đất đá rơi từ vách núi: không dừng, không đỗ xe ở khu vực này sau mưa lớn.':
    'W.228a "낙석"은 절벽에서 돌이 떨어지는 그림이다: 큰비 뒤에는 이 구역에서 멈추거나 주차하지 않는다.',
  "Trời mưa phùn, đoạn đèo này mặt đường rất trơn. Biển nào báo trước?": "이슬비가 오면 이 고갯길은 노면이 아주 미끄럽다. 미리 알리는 표지는?",
  'W.222a "Đường trơn" vẽ xe trượt với hai vệt bánh ngoằn ngoèo: giảm tốc độ, thận trọng.':
    'W.222a "미끄러운 도로"는 구불구불한 바퀴 자국 두 줄과 함께 미끄러지는 차 그림이다: 속도를 줄이고 조심한다.',
  "Đường dẫn xuống bến phà sang sông. Biển nào báo trước?": "길이 강을 건너는 나루터로 내려간다. 미리 알리는 표지는?",
  'W.217 "Bến phà" vẽ ô tô trên phà, dưới là sóng nước: người tham gia giao thông phải tuân theo nội quy bến phà.':
    'W.217 "나루터"는 물결 위 배에 실린 자동차 그림이다: 교통 참여자는 나루터 규칙을 따라야 한다.',
  "Đường dẫn xuống bến dốc và dài, xe dễ trôi về phía mép nước. Biển nào báo trước?":
    "선착장으로 내려가는 길이 가파르고 길어 차가 물가 쪽으로 미끄러지기 쉽다. 미리 알리는 표지는?",
  'W.219 "Dốc xuống nguy hiểm" vẽ dốc đi xuống từ trái sang phải. W.220 vẽ ngược lại là dốc LÊN. Xuống dốc ra bến: bóp phanh đều, đi chậm, không thả trôi.':
    "W.219 \"위험한 내리막\"은 왼쪽에서 오른쪽으로 내려가는 비탈 그림이다. W.220은 반대로 '오르막'이다. 선착장으로 내려갈 때는 브레이크를 고르게 잡고 천천히 가며 미끄러지듯 내려가지 않는다.",
  "Cầu dẫn xuống phà hẹp, chỉ một xe đi được. Biển nào bắt em dừng lại nhường xe đang đi ngược chiều lên bến?":
    "배로 내려가는 진입 다리가 좁아 한 대씩만 지나갈 수 있다. 맞은편에서 올라오는 차에 양보하려고 멈추게 하는 표지는?",
  "P.132 là biển tròn viền đỏ, có hai mũi tên ngược chiều: em phải dừng lại nhường xe đi ngược chiều. I.406 cũng hai mũi tên nhưng là biển vuông nền xanh – ngược lại, chiều của em được ưu tiên đi trước.":
    "P.132는 빨간 테두리 둥근 표지로 반대 방향 화살표 두 개가 있다: 멈춰서 마주 오는 차에 양보해야 한다. I.406도 화살표 두 개지만 파란 사각 표지로, 반대로 네 방향이 우선이다.",
  "Sát bến phà, đường phải luôn thông thoáng cho xe lên xuống phà. Biển nào cấm cả dừng xe lẫn đỗ xe?":
    "나루터 바로 옆 도로는 차가 배에 타고 내릴 수 있게 늘 비어 있어야 한다. 정차와 주차를 모두 금지하는 표지는?",
  "P.130 có HAI vạch chéo đỏ: cấm cả dừng lẫn đỗ. P.131a chỉ có MỘT vạch chéo: cấm đỗ, nhưng vẫn được dừng chốc lát.":
    "P.130은 빨간 사선이 '두 개': 정차도 주차도 금지. P.131a는 사선이 '하나'뿐: 주차 금지지만 잠깐 정차는 된다.",
  "Em đang ngồi trên đò giữa sông. Báo hiệu nào trên bờ báo cho tàu thuyền: phía trước có bến khách ngang sông?":
    "너는 강 한가운데서 배에 앉아 있다. 강가에서 선박에 '앞에 강 횡단 여객 선착장이 있다'고 알리는 신호는?",
  "Báo hiệu đường thủy C4.6 nền xanh lam, vẽ con phà màu trắng trên dải nước: tàu thuyền đi qua phải thận trọng. Biển này khác biển W.217 tam giác vàng ở đường bộ.":
    "수로 신호 C4.6은 파란 바탕에 물 위의 흰 배 그림이다: 지나가는 선박은 조심해야 한다. 도로의 노란 삼각형 표지 W.217과는 다르다.",
  "Gần bến đò nước sâu, tàu thuyền qua lại liên tục. Báo hiệu nào cấm mọi hình thức bơi lội?":
    "나루 근처는 물이 깊고 배가 끊임없이 오간다. 모든 수영을 금지하는 신호는?",
  "C1.15 vẽ người bơi trên sóng nước, có viền và gạch chéo đỏ: cấm bơi lội. Thấy báo hiệu này, em tuyệt đối không xuống tắm, bơi, kể cả khi đi cùng bạn bè.":
    "C1.15는 물결 속에서 헤엄치는 사람 그림에 빨간 테두리와 빨간 사선이 있다: 수영 금지. 이 신호를 보면 친구들과 함께라도 절대 물에 들어가 씻거나 헤엄치지 않는다.",
  "Đò nhỏ đang đón khách ở bến. Báo hiệu nào bắt tàu thuyền chạy qua phải hạn chế tạo sóng?":
    "작은 배가 선착장에서 손님을 태우고 있다. 지나가는 선박이 파도를 줄이도록 하는 신호는?",
  "C1.6 vẽ hai làn sóng: người lái tàu phải điều khiển để hạn chế tạo sóng, không gây nguy hiểm cho đò nhỏ và người đang lên xuống bến.":
    "C1.6은 물결 두 줄 그림이다: 배를 모는 사람은 파도를 줄이도록 조종해 작은 배와 타고 내리는 사람에게 위험을 주지 말아야 한다.",
  "Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15)": "도로법 제35/2024/QH15호(제8조는 법률 제118/2025/QH15호에 따라 개정)",
  "Đường thôn là đường trong khu vực thôn; đường trục nối thôn với khu vực sản xuất nông nghiệp, lâm nghiệp và cơ sở sản xuất, kinh doanh khác trên địa bàn thôn;":
    "마을 도로는 마을 구역 안의 도로, 그리고 마을과 마을 안의 농업·임업 생산 구역 및 기타 생산·영업 시설을 잇는 간선 도로다;",
  "Đường đô thị là đường trong phạm vi địa giới hành chính nội thành, nội thị, bao gồm: đường cao tốc đô thị, đường phố, đường ngõ, ngách, kiệt, hẻm trong đô thị;":
    "도시 도로는 도심·시내 행정 구역 안의 도로로서 도시 고속도로, 거리, 도시 안의 골목·샛길을 포함한다;",
  "Luật Đường bộ số 35/2024/QH15": "도로법 제35/2024/QH15호",
  "Đối với trường hợp quy định tại khoản 2 Điều này, trong quá trình thi công, tổ chức, cá nhân thi công trên đường bộ đang khai thác thực hiện đầy đủ quy định trong giấy phép thi công; phải bố trí người cảnh báo, hướng dẫn giao thông, bố trí báo hiệu, rào chắn tạm thời tại nơi thi công và thực hiện các biện pháp bảo đảm giao thông, bảo vệ môi trường và các nội dung khác; người tham gia các hoạt động thi công, bảo trì trên đường bộ đang khai thác phải mặc trang phục bảo hộ lao động có báo hiệu an toàn; máy móc thi công phải lắp thiết bị cảnh báo trên phương tiện.":
    "이 조 제2항에 규정된 경우, 공사 중 운영 중인 도로에서 시공하는 조직·개인은 시공 허가서의 규정을 빠짐없이 이행해야 한다. 경고·교통 안내 인원을 배치하고, 시공 장소에 임시 표지와 가림막을 설치하며, 교통 확보·환경 보호 및 기타 조치를 시행해야 한다. 운영 중인 도로에서 시공·유지 보수에 참여하는 사람은 안전 표시가 있는 작업 보호복을 입어야 하고, 시공 기계에는 경고 장치를 달아야 한다.",
  "Luật Đường sắt số 95/2025/QH15": "철도법 제95/2025/QH15호",
  "Lấn, chiếm hành lang an toàn giao thông đường sắt, phạm vi bảo vệ công trình đường sắt; tự mở lối đi qua đường sắt khi chưa được cơ quan có thẩm quyền cho phép.":
    "철도 교통안전 회랑, 철도 시설 보호 구역을 침범·점유하는 행위; 관할 기관의 허가 없이 철로를 가로지르는 통로를 마음대로 내는 행위.",
  "Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026)": "내륙 수로 교통법(2026년 3월 23일 통합 문서 제56/VBHN-VPQH호)",
  "Sức chở người của phương tiện là số lượng người tối đa được phép chở trên phương tiện, trừ thuyền viên, người lái phương tiện và trẻ em dưới một tuổi.":
    "선박의 승객 정원은 선원, 선박 운전자, 한 살 미만 어린이를 제외하고 선박에 태울 수 있는 최대 인원이다.",
  "Bến thủy nội địa là công trình độc lập có quy mô nhỏ, gồm vùng đất và vùng nước trước bến để phương tiện neo đậu, xếp dỡ hàng hóa, đón trả hành khách và thực hiện dịch vụ hỗ trợ khác. Bến thủy nội địa gồm bến hàng hóa, bến hành khách, bến tổng hợp, bến khách ngang sông, bến chuyên dùng.":
    "내륙 수로 선착장은 선박이 정박하고, 화물을 싣고 내리며, 승객을 태우고 내려 주고, 기타 지원 서비스를 하기 위한 선착장 앞의 육지와 수역으로 이루어진 소규모 독립 시설이다. 내륙 수로 선착장에는 화물 선착장, 여객 선착장, 종합 선착장, 강 횡단 여객 선착장, 전용 선착장이 있다.",
  "Chở hàng hóa độc hại, dễ cháy, dễ nổ, động vật lớn chung với hành khách; chở quá sức chở người của phương tiện hoặc quá vạch dấu mớn nước an toàn.":
    "유독·가연·폭발성 화물이나 큰 동물을 승객과 함께 싣는 행위; 선박의 승객 정원을 넘거나 안전 흘수선 표시를 넘겨 싣는 행위.",
  "Thân phương tiện phải chắc chắn, không bị rò nước vào bên trong; phương tiện phải thắp một đèn có ánh sáng trắng ở nơi dễ nhìn nếu hoạt động vào ban đêm; phương tiện chở người phải có đủ chỗ cho người ngồi cân bằng trên phương tiện và có đủ áo phao hoặc dụng cụ cứu sinh cho số người được phép chở trên phương tiện;":
    "선체는 튼튼하고 안으로 물이 새지 않아야 한다. 밤에 운항하면 잘 보이는 곳에 흰빛 등을 하나 켜야 한다. 사람을 태우는 선박은 사람들이 균형 있게 앉을 자리와 정원만큼의 구명조끼나 구명 기구를 갖춰야 한다;",
  "Khi có giông, bão không được cho phương tiện rời cảng, bến, nếu phương tiện đang hành trình thì phải tìm nơi trú ẩn an toàn.":
    "뇌우나 폭풍이 있을 때는 선박을 항구나 선착장에서 떠나게 해서는 안 되며, 운항 중인 선박은 안전한 대피처를 찾아야 한다.",
  "Có đủ dụng cụ cứu sinh còn hạn sử dụng và bố trí đúng nơi quy định;": "유효 기간 내의 구명 기구를 충분히 갖추고 정해진 곳에 배치할 것;",
  "Hướng dẫn hành khách lên, xuống; sắp xếp hàng hóa, hành lý; hướng dẫn hành khách ngồi bảo đảm ổn định phương tiện;":
    "승객이 타고 내리는 것을 안내하고, 화물과 짐을 정리하며, 선박이 안정되도록 승객이 앉는 것을 안내할 것;",
  "Chỉ được cho phương tiện rời bến khi hành khách đã ngồi ổn định, hàng hóa, hành lý, xe máy, xe đạp đã xếp gọn gàng và sau khi đã kiểm tra phương tiện không chìm quá vạch dấu mớn nước an toàn;":
    "승객이 제대로 앉고, 화물·짐·오토바이·자전거가 가지런히 실리고, 선박이 안전 흘수선 표시를 넘어 잠기지 않았음을 확인한 뒤에만 선박을 떠나게 할 것;",
  "Không chở người quá sức chở người của phương tiện, chở hàng hóa quá trọng tải quy định.":
    "선박의 승객 정원을 넘겨 사람을 태우거나 규정 적재량을 넘겨 화물을 싣지 말 것.",
  "Hành khách phải tuyệt đối tuân theo sự hướng dẫn của thuyền trưởng, người lái phương tiện.": "승객은 선장, 선박 운전자의 안내를 절대적으로 따라야 한다.",
  "Có mặt tại nơi xuất phát đúng thời gian đã thoả thuận; chấp hành nội quy vận chuyển và hướng dẫn về an toàn của thuyền trưởng hoặc người lái phương tiện;":
    "약속한 시간에 출발 장소에 있을 것; 운송 규칙과 선장 또는 선박 운전자의 안전 안내를 따를 것;",
  "Điều {n}": "제{n}조",
  "điều {n}": "제{n}조",
  "khoản {n}": "제{n}항",
  "điểm {x}": "{x}목",
  "Ghép biển báo · {n} loại đường": "표지 맞추기 · 도로 {n}종류",
  "Con đường đến trường": "학교 가는 길",
  "Mỗi trạm là một đoạn đường em hay đi qua: nhận ra đó là loại đường gì, biết cách đi an toàn, rồi ghép đúng biển báo vào cảnh.":
    "각 정거장은 네가 자주 지나가는 길의 한 구간이다: 어떤 도로인지 알아보고, 안전하게 가는 법을 익힌 뒤, 장면에 맞는 표지를 맞춰 보자.",
  "Chọn tuyến giống đường em đi học": "네 등굣길과 비슷한 경로를 고르자",
  "Trạm {n}": "정거장 {n}",
  "Đã hoàn thành": "완료",
  "Tới trường an toàn!": "학교에 안전하게 도착!",
  "Tất cả {n} loại đường": "도로 {n}종류 모두",
  "Cảnh minh hoạ: {ten}": "예시 그림: {ten}",
  "Nguồn và giới hạn": "출처와 한계",
  "Tên, ý nghĩa biển báo theo QCVN 41:2024/BGTVT; cách đi an toàn trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ 2024, Luật Đường bộ 2024 (Điều 8 đã sửa đổi năm 2025) và Luật Đường sắt 2025. Cảnh vẽ là minh hoạ, không theo tỉ lệ thật. Nội dung đang chờ thầy cô đối chiếu.":
    "표지 이름과 뜻은 QCVN 41:2024/BGTVT를 따른다. 안전하게 가는 법은 2024년 도로교통 질서·안전법, 2024년 도로법(제8조 2025년 개정), 2025년 철도법을 원문 그대로 인용했다(번역은 참고용). 장면은 예시 그림이며 실제 비율이 아니다. 내용은 선생님 검토를 기다리고 있다.",
  "1. Nhận diện": "1. 알아보기",
  "2. Đi an toàn": "2. 안전하게 가기",
  "3. Ghép biển": "3. 표지 맞추기",
  "Lời khuyên an toàn (không trích điều luật)": "안전 조언(법 조항 인용 없음)",
  "Báo hiệu số {so} “{ten}”": '신호 {so} "{ten}"',
  "Biển số {so} “{ten}”": '표지 {so} "{ten}"',
  "Báo hiệu đường thủy nội địa – {nguon}": "내륙 수로 신호 – {nguon}",
  "Em ghép đúng {dung}/{tong} biển (mức Dễ).": "표지 {dung}/{tong}개를 맞혔어요(쉬움 단계).",
  "Em ghép đúng {dung}/{tong} biển (mức Khó).": "표지 {dung}/{tong}개를 맞혔어요(어려움 단계).",
  "Chơi lại": "다시 하기",
  "Thử mức Khó": "어려움 단계 도전",
  "Mức độ": "단계",
  Dễ: "쉬움",
  Khó: "어려움",
  "Đúng {n} biển": "{n}개 정답",
  "Mức Dễ: các biển cùng hình dạng – nhìn kỹ hình vẽ bên trong.": "쉬움 단계: 표지 모양이 같다 – 안의 그림을 잘 보자.",
  "Mức Khó: biển tròn, tam giác, vuông xen kẽ, hình vẽ gần giống – phải hiểu ý nghĩa từng loại biển.":
    "어려움 단계: 둥근, 삼각형, 사각형 표지가 섞이고 그림도 비슷하다 – 표지 종류마다 뜻을 이해해야 한다.",
  "Phương án biển {n}": "표지 선택지 {n}",
  "Xác nhận biển này": "이 표지로 확인",
  "Bấm một biển để gắn thử lên trụ trong tranh, ưng rồi bấm “Xác nhận”.": '표지를 눌러 그림 속 기둥에 달아 보고, 마음에 들면 "확인"을 누르세요.',
  "Đúng rồi!": "정답!",
  "Chưa đúng.": "틀렸어요.",
  "Biển em chọn có nghĩa khác:": "네가 고른 표지는 뜻이 달라요:",
  "Câu tiếp": "다음 문제",
  "Xem kết quả": "결과 보기",
  "Con đường đến trường · Trạm {so}/{tong}": "학교 가는 길 · 정거장 {so}/{tong}",
  "Bản đồ các trạm": "정거장 지도",
  "Các bước": "단계",
  "Đây là đường gì?": "이건 어떤 길일까?",
  "Tiếp: Đi an toàn": "다음: 안전하게 가기",
  "Đi qua đoạn đường này thế nào cho an toàn?": "이 구간을 어떻게 안전하게 지나갈까?",
  "Còn chờ văn bản": "문서 대기 중",
  "Tiếp: Ghép biển": "다음: 표지 맞추기",
  "Ghép đúng biển vào cột “?”": '"?" 기둥에 맞는 표지를 달자',
  "Chưa có câu hỏi": "아직 문제가 없어요",
  "Trạm này đang được thầy cô soạn câu ghép biển – em xem trạm khác nhé.": "이 정거장의 표지 맞추기 문제는 선생님이 만들고 있어요 – 다른 정거장을 보세요.",
  "Trạm tiếp:": "다음 정거장:",
  "{nguon} – báo hiệu số {so} “{ten}”": '{nguon} – 신호 {so} "{ten}"',
  "{nguon} – biển số {so} “{ten}”": '{nguon} – 표지 {so} "{ten}"',
};
export default dict;
