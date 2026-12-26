// Từ điển Cấu tạo xe (ko) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe đạp": "자전거",
  "Xe đạp thể thao": "스포츠 자전거",
  "Xe đạp điện": "전기자전거",
  "Xe máy điện": "전기 오토바이",
  "Xe gắn máy": "모페드",
  "Khung xe (khung nữ)": "프레임(여성용)",
  "Khung thấp hai ống cong – dễ lên xuống, kể cả khi mặc váy, áo dài. Xe đạp vận hành do sức người qua bàn đạp.":
    "두 개의 휜 관으로 된 낮은 프레임 – 치마나 아오자이를 입어도 타고 내리기 쉽다. 자전거는 페달을 통해 사람의 힘으로 움직인다.",
  "Phuộc, cổ phuộc": "포크·포크 목",
  "Giữ bánh trước, xoay theo tay lái.": "앞바퀴를 잡아 주고 핸들을 따라 돈다.",
  "Tay lái (ghi đông)": "핸들",
  "Giữ hướng xe – luôn cầm lái bằng hai tay.": "방향을 잡는다 – 항상 두 손으로 핸들을 잡자.",
  "Phanh, tay phanh": "브레이크·브레이크 레버",
  "Phanh trước kẹp vành; phanh sau là phanh đùm ở trục bánh sau (có lò xo, dây phanh). Tay phanh phải điều khiển phanh sau, tay trái điều khiển phanh trước. Phanh phải có hiệu lực.":
    "앞 브레이크는 림을 잡고, 뒤 브레이크는 뒷바퀴 축에 있는 허브 브레이크(스프링·케이블 포함)이다. 오른쪽 레버가 뒤 브레이크, 왼쪽 레버가 앞 브레이크를 조작한다. 브레이크는 제대로 작동해야 한다.",
  Chuông: "벨",
  "Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước.": "경고음을 내는 부품 – 벨을 울려 앞사람에게 알리자.",
  "Giỏ xe": "바구니",
  "Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái.":
    "책가방을 넣는다 – 가지런히 넣고, 시야를 가리지 않게, 핸들이 쏠릴 만큼 무겁지 않게.",
  "Yên lò xo, cọc yên": "스프링 안장·시트포스트",
  "Lò xo dưới yên giảm xóc. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.":
    "안장 밑 스프링이 충격을 줄인다. 멈췄을 때 발이 땅에 닿도록 안장 높이를 맞추자.",
  "Ba-ga": "짐받이",
  "Chỗ chở người hoặc đồ phía sau – chỉ được chở một người (trừ chở thêm trẻ em dưới 07 tuổi).":
    "뒤에 사람이나 짐을 싣는 곳 – 한 사람만 태울 수 있다(7세 미만 어린이를 더 태우는 경우 제외).",
  "Chắn bùn": "흙받이",
  "Che nước, bùn bắn lên người khi trời mưa.": "비 올 때 물과 흙이 튀는 것을 막는다.",
  "Tấm chắn váy": "치마 보호판",
  "Che phía trên bánh sau để váy, áo dài, vạt áo không cuốn vào nan xe.": "뒷바퀴 위를 덮어 치마, 아오자이, 옷자락이 바큇살에 말려 들어가지 않게 한다.",
  "Bánh trước": "앞바퀴",
  "Lốp cao su có gai – bơm đủ hơi. Phản quang cam gắn trên nan giúp người khác thấy xe từ bên hông.":
    "홈이 있는 고무 타이어 – 바람을 충분히 넣자. 바큇살의 주황색 반사판 덕분에 옆에서도 자전거가 보인다.",
  "Bánh sau": "뒷바퀴",
  "Nhận lực từ bàn đạp qua xích và líp.": "페달의 힘을 체인과 스프로킷을 통해 받는다.",
  "Đùi đĩa, xích, bàn đạp": "크랭크·체인·페달",
  "Đạp bàn đạp → đùi đĩa quay → xích kéo líp làm bánh sau quay. Bàn đạp có phản quang cam.":
    "페달을 밟는다 → 크랭크가 돈다 → 체인이 스프로킷을 끌어 뒷바퀴가 돈다. 페달에는 주황색 반사판이 있다.",
  "Hộp che xích": "체인 커버",
  "Che kín xích để quần áo không bị cuốn vào.": "체인을 완전히 덮어 옷이 말려 들어가지 않게 한다.",
  "Phản quang sau": "뒤 반사판",
  "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).": "뒤쪽에 신호등 또는 (빨간색) 반사판이 있다.",
  "Chân chống": "킥스탠드",
  "Gạt lên trước khi đi để không quệt xuống đường.": "출발 전에 올려서 길바닥에 긁히지 않게 하자.",
  "Khung xe": "프레임",
  "Khung nhôm kiểu kim cương, ống dưới to bản. Xe đạp vận hành do sức người qua bàn đạp.":
    "다이아몬드형 알루미늄 프레임으로 다운튜브가 넓다. 자전거는 페달을 통해 사람의 힘으로 움직인다.",
  "Phuộc nhún": "서스펜션 포크",
  "Lò xo trong phuộc giảm rung khi đi đường xấu; núm xanh để khóa hoặc mở nhún.":
    "포크 안의 스프링이 험한 길에서 흔들림을 줄인다. 초록색 손잡이로 서스펜션을 잠그거나 푼다.",
  "Ghi đông, tay phanh – tay đề": "핸들·브레이크 겸 변속 레버",
  "Ghi đông thẳng; mỗi bên có tay phanh liền cần bấm đề để đổi số. Luôn cầm lái bằng hai tay.":
    "일자 핸들이며 양쪽에 변속기가 달린 브레이크 레버가 있어 기어를 바꾼다. 항상 두 손으로 핸들을 잡자.",
  "Phản quang trước": "앞 반사판",
  "Phía trước có đèn chiếu sáng hoặc tấm phản quang. Xe thể thao thường không có đèn sẵn – đi buổi tối nên lắp thêm đèn.":
    "앞쪽에 전조등 또는 반사판이 있다. 스포츠 자전거는 보통 라이트가 없으니 저녁에 탈 때는 라이트를 달자.",
  "Yên, cọc yên": "안장·시트포스트",
  "Yên thể thao hẹp. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.": "좁은 스포츠 안장이다. 멈췄을 때 발이 땅에 닿도록 안장 높이를 맞추자.",
  "Chắn bùn nhựa rời: trước gắn ở phuộc, sau gắn ở cọc yên – che nước, bùn khi trời mưa.":
    "탈착식 플라스틱 흙받이: 앞은 포크에, 뒤는 시트포스트에 단다 – 비 올 때 물과 흙을 막는다.",
  "Lốp gai to bám đường đất, sỏi – bơm đủ hơi, gai mòn thì thay. Phản quang cam gắn trên nan.":
    "돌기가 큰 타이어는 흙길·자갈길을 잘 잡는다 – 바람을 충분히 넣고 닳으면 교체하자. 바큇살에 주황색 반사판.",
  "Nhận lực từ bàn đạp qua xích và líp nhiều tầng.": "페달의 힘을 체인과 다단 스프로킷을 통해 받는다.",
  "Phanh đĩa trước, sau": "앞뒤 디스크 브레이크",
  "Bóp tay phanh → má phanh kẹp chặt đĩa thép gắn ở bánh xe. Phanh phải có hiệu lực.":
    "레버를 잡는다 → 브레이크 패드가 바퀴의 강철 디스크를 꽉 잡는다. 브레이크는 제대로 작동해야 한다.",
  "Giò đĩa, xích, líp, bộ đề": "크랭크셋·체인·스프로킷·변속기",
  "Đạp bàn đạp → giò đĩa kéo xích → líp quay bánh sau. Bộ đề chuyển xích sang đĩa, líp khác để đạp nhẹ hơn khi lên dốc.":
    "페달을 밟는다 → 크랭크셋이 체인을 끈다 → 스프로킷이 뒷바퀴를 돌린다. 변속기가 체인을 다른 기어로 옮겨 오르막을 쉽게 오르게 한다.",
  "Bình nước": "물병",
  "Giá bình gắn trên ống dưới. Chỉ uống nước khi đã dừng xe ở nơi an toàn.": "물병 거치대는 다운튜브에 달려 있다. 안전한 곳에 멈춘 뒤에만 물을 마시자.",
  "Thân xe, sàn để chân": "차체·발판",
  "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ. Sàn phẳng để đặt chân; sau yếm có ổ khóa và móc treo đồ.":
    "전기자전거는 전동보조 자전거 – 모터의 보조 동력이 있는 자전거다. 발을 놓는 평평한 바닥이 있고, 앞 커버 뒤에 열쇠 구멍과 짐 고리가 있다.",
  "Yên xe, tay dắt": "안장·손잡이",
  "Yên trước cho người điều khiển, yên sau cho người được chở. Tay dắt giữa hai yên để dắt xe.":
    "앞 안장은 운전자, 뒤 안장은 탑승자용이다. 두 안장 사이 손잡이로 자전거를 끌고 간다.",
  "Hộc dưới yên (mũ bảo hiểm)": "안장 밑 수납함(헬멧)",
  "Hộc đựng đồ dưới yên để cất mũ khi gửi xe. Khi đi xe, người điều khiển và người được chở phải đội mũ bảo hiểm, cài quai đúng quy cách.":
    "주차할 때 헬멧을 넣어 두는 안장 밑 수납함. 탈 때는 운전자와 탑승자 모두 헬멧을 쓰고 끈을 규정대로 채워야 한다.",
  "Pin (ắc quy) dưới sàn": "바닥 밑 배터리",
  "Nguồn điện cho động cơ, đặt dưới sàn để chân – tổng điện áp danh định không lớn hơn 48 V.":
    "모터에 전기를 공급하며 발판 밑에 있다 – 총 정격 전압은 48 V 이하.",
  "Bộ điều khiển điện": "전기 컨트롤러",
  "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.":
    "전기 보조 자전거: 페달을 멈추거나 25 km/h를 넘으면 보조 동력이 자동으로 끊긴다.",
  "Bánh sau – động cơ điện": "뒷바퀴 – 전기 모터",
  "Động cơ điện nằm trong may-ơ bánh sau, có phanh cơ. Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h.":
    "전기 모터는 뒷바퀴 허브 안에 있고 기계식 브레이크가 있다. 출력은 250 W 이하이며 모터로 달릴 때 25 km/h를 넘지 않는다.",
  "Bánh trước, phanh tang trống": "앞바퀴·드럼 브레이크",
  "Bánh trước đổi hướng theo tay lái; phanh tang trống trong may-ơ tác động lên bánh trước.":
    "앞바퀴는 핸들을 따라 방향을 바꾸고, 허브 안 드럼 브레이크가 앞바퀴에 작동한다.",
  "Giảm xóc trước": "앞 서스펜션",
  "Giảm rung cho tay lái khi đi qua chỗ xóc, ổ gà.": "울퉁불퉁한 곳이나 구멍을 지날 때 핸들의 흔들림을 줄인다.",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau.": "바퀴에서 튀는 물과 흙이 운전자와 뒷사람에게 묻지 않게 막는다.",
  "Tay lái, hai tay phanh": "핸들·브레이크 레버 2개",
  "Hai tay phanh điều khiển hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau.":
    "두 레버가 독립된 두 브레이크 장치를 조작한다: 하나는 앞바퀴, 하나는 뒷바퀴.",
  "Gương chiếu hậu": "백미러",
  "Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe.": "방향을 바꾸거나 차로를 바꾸거나 멈추기 전에 뒤를 살피자.",
  "Đồng hồ (mức pin, tốc độ)": "계기판(배터리 잔량·속도)",
  "Thiết bị hiển thị mức năng lượng điện; màn hình còn báo tốc độ và quãng đường.": "배터리 잔량을 보여 주는 장치로, 화면에 속도와 거리도 나온다.",
  "Đèn chiếu sáng, xi nhan trước": "전조등·앞 방향지시등",
  "Bắt buộc có đèn chiếu sáng phía trước. Xi nhan hai bên để báo hiệu khi chuyển hướng.": "앞 라이트는 필수다. 양쪽 방향지시등으로 방향을 바꿀 때 신호한다.",
  "Đèn hậu, phản quang, xi nhan sau": "후미등·반사판·뒤 방향지시등",
  "Bắt buộc có tấm phản quang phía sau. Đèn hậu sáng khi bóp phanh để xe sau biết.": "뒤 반사판은 필수다. 브레이크를 잡으면 후미등이 켜져 뒤차가 알 수 있다.",
  "Càng sau, giảm xóc sau, chân chống": "스윙암·뒤 서스펜션·스탠드",
  "Càng sau giữ bánh sau, giảm xóc sau làm êm khi đi; chân chống giữa để dựng xe.":
    "스윙암이 뒷바퀴를 잡고, 뒤 서스펜션이 승차감을 부드럽게 한다. 센터 스탠드로 세운다.",
  "Bàn đạp": "페달",
  "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện.":
    "전기자전거 구별법: 페달이 있고 밟아서 달릴 수 있다. 없으면 전기 오토바이/전기 모페드다.",
  "Thân xe, yếm, sàn để chân": "차체·앞 커버·발판",
  "Xe máy điện chạy hoàn toàn bằng động cơ điện, không có bàn đạp. Tùy công suất động cơ và vận tốc thiết kế, xe là xe gắn máy (không lớn hơn 04 kW, không lớn hơn 50 km/h) hoặc xe mô tô.":
    "전기 오토바이는 전기 모터만으로 달리며 페달이 없다. 모터 출력과 설계 속도에 따라 모페드(4 kW 이하, 50 km/h 이하) 또는 오토바이가 된다.",
  "Yên xe, tay dắt sau": "안장·뒤 손잡이",
  "Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi.":
    "운전자는 한 사람만 태울 수 있다. 12세 미만 어린이를 태우는 경우처럼 법이 허용하는 일부 경우에는 최대 두 사람까지.",
  "Cốp dưới yên (pin, mũ bảo hiểm)": "안장 밑 트렁크(배터리·헬멧)",
  "Cốp rộng chứa pin và đồ dùng. Khi đi xe, người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "배터리와 물건을 넣는 넓은 트렁크. 탈 때는 운전자와 탑승자 모두 기준에 맞는 헬멧을 쓰고 끈을 규정대로 채워야 한다.",
  Pin: "배터리",
  "Nguồn điện của xe, đặt trong cốp dưới yên. Sạc ở nơi khô ráo, thoáng mát; không tự ý tháo, sửa pin.":
    "차량의 전원으로 안장 밑 트렁크에 들어 있다. 건조하고 서늘하며 통풍이 잘되는 곳에서 충전하고, 마음대로 분해·수리하지 말자.",
  "Bộ điều khiển động cơ": "모터 컨트롤러",
  "Nhận lệnh từ tay ga để điều khiển động cơ. Khi giảm ga, động cơ phát điện sạc lại pin (phanh tái sinh).":
    "스로틀의 명령을 받아 모터를 제어한다. 스로틀을 줄이면 모터가 발전해 배터리를 충전한다(회생 제동).",
  "Động cơ điện nằm ngay trong may-ơ bánh sau. Phanh tái sinh thu hồi năng lượng khi giảm ga, giúp tăng quãng đường và đỡ mòn má phanh. Bánh sau có phanh đùm (tang trống) ở bên trái.":
    "전기 모터는 뒷바퀴 허브 바로 안에 있다. 회생 제동은 스로틀을 줄일 때 에너지를 회수해 주행 거리를 늘리고 브레이크 패드 마모를 줄인다. 뒷바퀴 왼쪽에 드럼 브레이크가 있다.",
  "Bánh trước, phanh đĩa": "앞바퀴·디스크 브레이크",
  "Vành đúc 5 chấu kép. Phanh đĩa ở bên trái bánh trước, điều khiển bằng tay phanh phải.":
    "5쌍 더블 스포크 주조 휠. 디스크 브레이크는 앞바퀴 왼쪽에 있고 오른쪽 브레이크 레버로 조작한다.",
  "Ống lồng có giảm chấn thủy lực, giúp xe êm khi đi qua chỗ xóc, ổ gà.": "유압 댐퍼가 있는 텔레스코픽 포크로 울퉁불퉁한 곳이나 구멍을 지날 때 부드럽다.",
  "Càng sau, giảm xóc sau": "스윙암·뒤 서스펜션",
  "Hai giảm xóc lò xo có giảm chấn thủy lực; càng sau giữ bánh sau, càng bên trái to bản.":
    "유압 댐퍼가 있는 스프링 서스펜션 2개. 스윙암이 뒷바퀴를 잡고, 왼쪽 암이 넓다.",
  "Tay phải: tay ga và phanh trước; tay trái: phanh sau. Khi cần dừng, bóp đều cả hai phanh.":
    "오른손: 스로틀과 앞 브레이크, 왼손: 뒤 브레이크. 멈출 때는 두 브레이크를 고르게 잡자.",
  "Đồng hồ (tốc độ, mức pin)": "계기판(속도·배터리 잔량)",
  "Báo tốc độ, mức pin, quãng đường. Nhìn đồng hồ để đi đúng tốc độ cho phép.": "속도, 배터리 잔량, 거리를 보여 준다. 계기판을 보고 제한 속도를 지키자.",
  "Đèn pha LED, xi nhan trước": "LED 전조등·앞 방향지시등",
  "Đèn pha LED dạng thấu kính chiếu sáng phía trước; dải LED trên yếm là đèn xi nhan báo rẽ.":
    "렌즈형 LED 전조등이 앞을 비추고, 앞 커버의 LED 띠가 방향지시등이다.",
  "Đèn hậu, xi nhan sau, phản quang": "후미등·뒤 방향지시등·반사판",
  "Đèn hậu LED sáng hơn khi bóp phanh; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "브레이크를 잡으면 LED 후미등이 더 밝아지고, 빨간 반사판 덕분에 어두울 때 뒤차가 알아본다.",
  "Biển số xe": "번호판",
  "Xe máy điện là xe cơ giới: phải đăng ký và gắn biển số.": "전기 오토바이는 동력 차량이다: 등록하고 번호판을 달아야 한다.",
  "Chân chống giữa, chân chống nghiêng": "센터 스탠드·사이드 스탠드",
  "Dựng xe khi dừng, đỗ. Gạt chân chống lên trước khi cho xe chạy.": "멈추거나 주차할 때 세운다. 출발 전에 스탠드를 올리자.",
  "Thân xe, yếm, ốp sườn": "차체·앞 커버·옆 커버",
  "Xe gắn máy có dung tích xi-lanh không lớn hơn 50 cm³; người đủ 16 tuổi được điều khiển. Xe số cùng dáng nhưng dung tích lớn hơn 50 cm³ là xe mô tô: phải đủ 18 tuổi và có giấy phép lái xe hạng A1.":
    "모페드는 배기량이 50 cm³ 이하이며 만 16세 이상이면 운전할 수 있다. 모양은 같아도 배기량이 50 cm³를 넘는 기어식 오토바이는 오토바이로, 만 18세 이상이고 A1종 면허가 있어야 한다.",
  "Hộc đồ dưới yên": "안장 밑 수납함",
  "Hộc nhỏ để giấy tờ xe và bộ dụng cụ. Người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "차량 서류와 공구를 넣는 작은 수납함. 운전자와 탑승자 모두 기준에 맞는 헬멧을 쓰고 끈을 규정대로 채워야 한다.",
  "Bình xăng": "연료 탱크",
  "Nằm dưới yên, nắp xăng mở khi lật yên. Chỉ đổ xăng khi đã tắt máy; không hút thuốc, không dùng lửa gần nơi đổ xăng.":
    "안장 밑에 있고 안장을 들면 주유구가 나온다. 시동을 끈 뒤에만 주유하고, 주유하는 곳 근처에서 담배나 불을 쓰지 말자.",
  "Động cơ": "엔진",
  "Động cơ xăng, xi-lanh nằm ngang chĩa ra trước. Nắp tròn to bên phải che bộ ly hợp, nắp nhỏ bên trái che bộ phát điện.":
    "휘발유 엔진으로 실린더가 앞을 향해 수평으로 누워 있다. 오른쪽 큰 둥근 덮개는 클러치, 왼쪽 작은 덮개는 발전기를 덮는다.",
  "Ống xả": "배기관",
  "Bên phải xe, dẫn khí thải ra phía sau. Ống xả rất nóng khi xe vừa chạy: không chạm tay, chân vào; lên xuống xe ở bên trái.":
    "차체 오른쪽에서 배기가스를 뒤로 내보낸다. 막 달린 뒤에는 매우 뜨거우니 손발을 대지 말고, 왼쪽으로 타고 내리자.",
  "Hộp xích": "체인 케이스",
  "Bên trái xe, che xích tải truyền lực từ động cơ tới bánh sau; giữ xích sạch, tránh quấn quần áo.":
    "차체 왼쪽에서 엔진 힘을 뒷바퀴로 전하는 체인을 덮는다. 체인을 깨끗이 유지하고 옷이 말려 들어가지 않게 한다.",
  "Bánh trước, phanh đùm": "앞바퀴·드럼 브레이크",
  "Vành nan hoa 17 inch. Phanh đùm (tang trống) bánh trước điều khiển bằng tay phanh phải.":
    "17인치 스포크 휠. 앞바퀴 드럼 브레이크는 오른쪽 브레이크 레버로 조작한다.",
  "Bánh sau, phanh đùm": "뒷바퀴·드럼 브레이크",
  "Nhận lực từ động cơ qua xích. Phanh đùm bánh sau điều khiển bằng bàn đạp phanh bên phải.":
    "엔진의 힘을 체인으로 받는다. 뒷바퀴 드럼 브레이크는 오른쪽 브레이크 페달로 조작한다.",
  "Ống lồng có lò xo và dầu giảm chấn, giúp xe êm khi đi qua chỗ xóc, ổ gà.":
    "스프링과 댐핑 오일이 든 텔레스코픽 포크로 울퉁불퉁한 곳이나 구멍을 지날 때 부드럽다.",
  "Hai giảm xóc lò xo đỡ phần sau xe; càng sau giữ trục bánh sau.": "스프링 서스펜션 2개가 차체 뒤쪽을 받치고, 스윙암이 뒷바퀴 축을 잡는다.",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau. Biển số gắn trên chắn bùn sau.":
    "바퀴에서 튀는 물과 흙이 운전자와 뒷사람에게 묻지 않게 막는다. 번호판은 뒤 흙받이에 달려 있다.",
  "Tay lái, tay ga, tay phanh": "핸들·스로틀·브레이크 레버",
  "Tay phải: tay ga, tay phanh trước, nút đề. Tay trái: công tắc đèn pha/cốt, xi nhan, còi – không có tay phanh. Khi dừng, bóp phanh trước và đạp phanh sau cùng lúc.":
    "오른손: 스로틀, 앞 브레이크 레버, 시동 버튼. 왼손: 상향/하향등 스위치, 방향지시등, 경적 – 브레이크 레버 없음. 멈출 때는 앞 브레이크를 잡고 뒤 브레이크를 동시에 밟자.",
  "Đồng hồ (tốc độ, xăng, số)": "계기판(속도·연료·기어)",
  "Báo tốc độ, mức xăng, số đang gài (N, 1–4), đèn xi nhan, đèn pha. Nhìn đồng hồ để đi đúng tốc độ cho phép.":
    "속도, 연료, 현재 기어(N, 1–4), 방향지시등, 전조등을 보여 준다. 계기판을 보고 제한 속도를 지키자.",
  "Ổ khóa": "키 박스",
  "Bật, tắt máy và khóa cổ xe; có nắp che chống bẻ khóa. Rút chìa khóa khi rời xe.":
    "시동을 켜고 끄며 핸들을 잠근다. 도난 방지 덮개가 있다. 차를 떠날 때 열쇠를 빼자.",
  "Đèn pha, xi nhan trước": "전조등·앞 방향지시등",
  "Đèn pha chiếu sáng phía trước khi trời tối; hai đèn xi nhan báo rẽ, chuyển làn.":
    "어두울 때 전조등이 앞을 비추고, 방향지시등 두 개로 회전·차로 변경을 알린다.",
  "Đèn hậu, xi nhan sau": "후미등·뒤 방향지시등",
  "Đèn hậu sáng hơn khi phanh; xi nhan sau báo rẽ; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "브레이크를 잡으면 후미등이 더 밝아지고, 뒤 방향지시등으로 회전을 알리며, 빨간 반사판 덕분에 어두울 때 뒤차가 알아본다.",
  "Xe gắn máy là xe cơ giới: phải đăng ký và gắn biển số.": "모페드는 동력 차량이다: 등록하고 번호판을 달아야 한다.",
  "Cần số": "기어 변속 페달",
  "Bên trái, gạt bằng chân trái để sang số: đạp mũi chân để lên số, đạp gót chân để về số. Đèn N trên đồng hồ sáng khi xe ở số 0.":
    "왼쪽에 있고 왼발로 변속한다: 발끝으로 밟으면 기어 올림, 뒤꿈치로 밟으면 기어 내림. 중립일 때 계기판의 N등이 켜진다.",
  "Bàn đạp phanh sau": "뒤 브레이크 페달",
  "Bên phải, đạp bằng chân phải để phanh bánh sau.": "오른쪽에 있고 오른발로 밟아 뒷바퀴를 제동한다.",
  "Cần đạp khởi động": "킥 스타터",
  "Bên phải. Dùng để nổ máy khi ắc quy yếu hoặc đề không nổ; gập cần lại sau khi máy đã nổ.":
    "오른쪽. 배터리가 약하거나 전기 시동이 안 걸릴 때 시동을 건다. 시동이 걸리면 레버를 접자.",
  "Chân chống, gác chân": "스탠드·발판",
  "Chân chống giữa và chân chống nghiêng (bên trái) dựng xe khi đỗ; gạt chân chống lên trước khi cho xe chạy. Người ngồi sau đặt chân lên gác chân sau.":
    "센터 스탠드와 사이드 스탠드(왼쪽)로 주차할 때 세운다. 출발 전에 스탠드를 올리자. 뒤에 탄 사람은 뒤 발판에 발을 올린다.",
  "QCVN 68:2013/BGTVT – Quy chuẩn kỹ thuật quốc gia về xe đạp điện": "QCVN 68:2013/BGTVT – 전기자전거에 관한 국가기술기준",
  "QCVN 68:2013/BGTVT": "QCVN 68:2013/BGTVT",
  "Sửa đổi 1:2015 QCVN 68:2013/BGTVT (Thông tư 66/2015/TT-BGTVT)": "QCVN 68:2013/BGTVT 개정 1:2015(통지 66/2015/TT-BGTVT)",
  "Nghị định 151/2024/NĐ-CP": "시행령 151/2024/NĐ-CP",
  "Nghị định 168/2024/NĐ-CP": "시행령 168/2024/NĐ-CP",
  "Điều 26 khoản 1": "제26조 제1항",
  "Điều kiện hoạt động của xe thô sơ quy định tại điểm a, điểm b, điểm c, điểm e khoản 2 Điều 34 Luật Trật tự, an toàn giao thông đường bộ bao gồm:":
    "도로교통 질서·안전법 제34조 제2항 a, b, c, e목에 규정된 비동력 차량의 운행 조건은 다음과 같다:",
  "a) Hệ thống, bộ phận hãm có hiệu lực;": "a) 제동 장치·부품이 유효할 것;",
  "b) Có bộ phận phát âm thanh cảnh báo (còi, chuông);": "b) 경고음을 내는 부품(경적, 벨)이 있을 것;",
  "c) Có đèn chiếu sáng hoặc tấm phản quang phía trước; phía sau phải có đèn tín hiệu hoặc tấm phản quang.":
    "c) 앞에 조명등 또는 반사판이 있고, 뒤에는 신호등 또는 반사판이 있어야 한다.",
  "mục 2.1.1.4": "2.1.1.4항",
  "Xe phải có: đèn chiếu sáng phía trước, tấm phản quang phía sau, thiết bị cảnh báo bằng âm thanh, thiết bị hiển thị mức năng lượng điện.":
    "차량에는 앞 조명등, 뒤 반사판, 소리 경고 장치, 배터리 잔량 표시 장치가 있어야 한다.",
  "mục 2.1.9.4 (bộ điều khiển điện), điểm b": "2.1.9.4항(전기 컨트롤러) b목",
  "b) Phải có tính năng ngắt nguồn năng lượng trợ lực điện khi ngừng đạp chân hoặc khi vận tốc của Xe lớn hơn 25 km/h (chỉ áp dụng đối với Xe trợ lực điện).":
    "b) 페달을 멈추거나 차량 속도가 25 km/h를 넘으면 전기 보조 동력을 차단하는 기능이 있어야 한다(전기 보조 차량에만 적용).",
  "mục 2.1.10.1": "2.1.10.1항",
  "Xe phải trang bị hai hệ thống phanh có cơ cấu điều khiển và dẫn động độc lập với nhau, trong đó ít nhất một hệ thống phanh tác động lên bánh trước và ít nhất một hệ thống phanh tác động lên bánh sau.":
    "차량에는 조작·전달 기구가 서로 독립된 두 제동 장치를 갖추되, 적어도 하나는 앞바퀴에, 적어도 하나는 뒷바퀴에 작용해야 한다.",
  "mục 1.4 Dấu hiệu phân loại": "1.4항 분류 표지",
  "a) Có bàn đạp;": "a) 페달이 있을 것;",
  "b) Xe phải vận hành được bằng cách sử dụng cơ cấu đạp chân (có hệ thống, cơ cấu dẫn động lực từ bàn đạp đến bánh xe).":
    "b) 페달 기구로 운행할 수 있어야 한다(페달에서 바퀴로 힘을 전달하는 장치·기구가 있을 것).",
  "Các loại xe điện hai bánh không có các đặc điểm nêu tại điểm a, b nói trên sẽ thuộc loại mô tô điện hoặc xe máy điện.":
    "위 a, b목의 특징이 없는 이륜 전기차는 전기 오토바이 또는 전기 모페드에 속한다.",
  "mục 2.1.3.2": "2.1.3.2항",
  "Công suất động cơ điện của Xe phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 250 W.":
    "차량 전기 모터 출력은 기술 문서와 일치해야 하며 250 W를 넘어서는 안 된다.",
  "mục 2.1.4": "2.1.4항",
  "Vận tốc lớn nhất của Xe khi vận hành bằng động cơ điện phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 25 km/h.":
    "전기 모터로 운행할 때 차량의 최고 속도는 기술 문서와 일치해야 하며 25 km/h를 넘어서는 안 된다.",
  "mục 2.1.8.2": "2.1.8.2항",
  "Tổng điện áp danh định của ắc quy không lớn hơn 48 V. Điện áp của ắc quy không được nhỏ hơn điện áp danh định và không vượt quá 15% so với điện áp danh định.":
    "배터리 총 정격 전압은 48 V 이하. 배터리 전압은 정격 전압보다 낮아서는 안 되며 정격 전압의 15%를 넘어서도 안 된다.",
  "Điều 14 khoản 1 điểm a": "제14조 제1항 a목",
  "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông":
    "제14조 교통 참가 시 차량 조건에 관한 규정을 위반한 오토바이, 모페드 및 이와 유사한 차량 운전자에 대한 처벌·운전면허 벌점",
  "a) Điều khiển xe không có còi; đèn soi biển số; đèn báo hãm; gương chiếu hậu bên trái người điều khiển hoặc có nhưng không có tác dụng;":
    "a) 경적, 번호판등, 제동등, 운전자 왼쪽 백미러가 없거나 있어도 작동하지 않는 차량을 운전하는 행위;",
  "Điều 14 khoản 1 điểm b": "제14조 제1항 b목",
  "b) Điều khiển xe không có đèn tín hiệu hoặc có nhưng không có tác dụng;": "b) 신호등이 없거나 있어도 작동하지 않는 차량을 운전하는 행위;",
  "Điều 14 khoản 1 điểm c": "제14조 제1항 c목",
  "c) Điều khiển xe không có đèn chiếu sáng gần, xa hoặc có nhưng không có tác dụng, không đúng tiêu chuẩn thiết kế;":
    "c) 하향등·상향등이 없거나 있어도 작동하지 않거나 설계 기준에 맞지 않는 차량을 운전하는 행위;",
  "Điều 14 khoản 1 điểm d": "제14조 제1항 d목",
  "d) Điều khiển xe không có hệ thống hãm hoặc có nhưng không có tác dụng, không bảo đảm tiêu chuẩn kỹ thuật;":
    "d) 제동 장치가 없거나 있어도 작동하지 않거나 기술 기준을 충족하지 않는 차량을 운전하는 행위;",
  "Điều 14 khoản 3 điểm b": "제14조 제3항 b목",
  "b) Điều khiển xe gắn biển số không đúng vị trí, không đúng quy cách theo quy định; gắn biển số không rõ chữ, số hoặc sơn, dán lên chữ, số của biển số xe; gắn biển số bị bẻ cong, che lấp, làm thay đổi chữ, số, màu sắc (của chữ, số, nền biển số xe), hình dạng, kích thước của biển số xe; sử dụng chất liệu, vật liệu, thiết bị làm thay đổi khả năng nhận diện thông tin biển số xe của phương tiện, thiết bị kỹ thuật nghiệp vụ.":
    "b) 번호판을 규정된 위치·규격에 맞지 않게 단 차량, 글자·숫자가 불분명한 번호판, 글자·숫자 위에 칠하거나 붙인 번호판, 구부리거나 가리거나 글자·숫자·색(글자·숫자·바탕)·모양·크기를 바꾼 번호판을 단 차량을 운전하는 행위. 단속 장비가 번호판 정보를 식별하는 능력을 바꾸는 물질·재료·장치를 사용하는 행위.",
  "Máy chưa hiển thị được 3D. Các bộ phận của {xe}: {ds}.": "이 기기에서는 아직 3D를 표시할 수 없어요. {xe}의 부품: {ds}.",
  "Chọn xe": "차 선택",
  "{xe} 3D – đã bóc tách": "{xe} 3D – 분해됨",
  "{xe} 3D – nguyên chiếc": "{xe} 3D – 완성품",
  "Ghép lại": "다시 조립",
  "Bóc tách": "분해하기",
  "Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận để làm nổi bật và xem · bấm ra chỗ trống để bỏ chọn":
    "끌어서 회전 · 스크롤/두 손가락으로 확대 · 부품을 눌러 강조해서 보기 · 빈 곳을 눌러 선택 해제",
  "Tên gọi minh hoạ – các văn bản đang có chưa quy định riêng về bộ phận này.": "설명용 이름 – 현재 문서에는 이 부품에 관한 별도 규정이 없다.",
  "Bấm “Bóc tách”, rồi bấm vào một bộ phận (trên xe hoặc trên nhãn) để xem.": '"분해하기"를 누른 뒤 부품(차체 또는 라벨)을 눌러 보세요.',
  "có căn cứ": "근거 있음",
  "Xe đạp điện hay xe máy điện?": "전기자전거일까, 전기 오토바이일까?",
  "Nhìn bàn đạp: xe đạp điện phải có bàn đạp và đạp chạy được. Xe điện hai bánh không có các đặc điểm đó thuộc loại mô tô điện hoặc xe máy điện.":
    "페달을 보자: 전기자전거는 페달이 있고 밟아서 달릴 수 있어야 한다. 그런 특징이 없는 이륜 전기차는 전기 오토바이 또는 전기 모페드다.",
  "Chuyên đề · Bóc tách 3D": "주제 · 3D 분해",
  "Cấu tạo xe đạp, xe đạp điện, xe máy": "자전거·전기자전거·오토바이의 구조",
  "Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì.":
    '"분해하기"를 누르면 부품이 떨어져 나온다. 부품을 하나씩 눌러 어디에 쓰는지, 법과 기준이 무엇을 요구하는지 알아보자.',
  "Bóc tách mũ bảo hiểm": "헬멧 분해하기",
  "Trò chơi: Kiểm tra xe trước khi đi": "게임: 출발 전 차량 점검",
  "Nguồn và giới hạn": "출처와 한계",
  "Căn cứ trích nguyên văn: Luật 36/2024/QH15; {nd151} (Điều 26 – chép từ ảnh trang, chờ đối chiếu); {qc68}; {sd1}. Hình 3D là minh hoạ, không theo bản vẽ kỹ thuật. Yêu cầu kỹ thuật riêng cho từng bộ phận xe máy (đèn, gương, phanh…) cần thêm quy chuẩn xe mô tô, xe gắn máy – chưa có trong thư mục văn bản.":
    "원문 그대로 인용한 근거: 법률 36/2024/QH15; {nd151}(제26조 – 페이지 이미지에서 옮겨 적음, 대조 대기 중); {qc68}; {sd1}. 3D 모델은 예시이며 기술 도면이 아니다. 오토바이 각 부품(라이트, 거울, 브레이크…)의 개별 기술 요건에는 오토바이·모페드 기준이 더 필요한데 아직 문서 폴더에 없다. 번역은 참고용이며 베트남어 원문이 공식이다.",
  "Đèn xe": "차량 등화",
  "Trời tối": "밤",
  "Đèn pha": "전조등",
  "Xi nhan trái": "왼쪽 방향지시등",
  "Xi nhan phải": "오른쪽 방향지시등",
};
export default dict;
