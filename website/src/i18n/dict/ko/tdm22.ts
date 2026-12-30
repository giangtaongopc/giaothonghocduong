// Từ điển Thoát Điểm Mù – nhóm 22 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm.":
    "자동차가 햇볕이 강한 바깥에서 어두운 터널로 들어갑니다. 운전자는 잠시 터널 첫 구간의 느린 차나 장애물을 알아보는 능력이 떨어집니다.",
  "Từ ngoài nắng gắt vào hầm tối, mắt người lái cần vài giây để quen. Trong lúc đó xe đang đi chậm hay vật cản ở đầu hầm gần như không nhìn thấy. Giảm tốc trước cửa hầm, bật đèn chiếu gần và giãn khoảng cách để bù cho mấy giây mắt chưa quen.":
    "강한 햇볕에서 어두운 터널로 들어가면 운전자의 눈이 익숙해지는 데 몇 초가 걸립니다. 그동안 터널 입구의 느린 차나 장애물은 거의 보이지 않습니다. 입구 앞에서 속도를 줄이고, 하향등을 켜고, 간격을 벌려 눈이 익숙하지 않은 몇 초를 보충하세요.",
  "Vào hầm tốc độ cao, không bật đèn chiếu gần.": "하향등을 켜지 않고 빠른 속도로 터널에 들어가기.",
  "Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "알맞게 속도를 줄이고, 하향등을 켜고, 거리를 벌리고, 터널에 들어갈 때 밝기 변화에 익숙해지세요.",
  "Trưa nắng gắt, bạn lái ô tô vào hầm với tốc độ ≈ 60 km/h và không bật đèn. Từ ngoài nắng nhìn vào, đầu hầm chỉ là một khoảng đen. Mắt chưa kịp quen thì đuôi chiếc xe tải chở nặng đang đi chậm đã hiện ra ngay trước mặt, phanh không kịp.":
    "햇볕이 강한 한낮, 나는 불을 켜지 않고 자동차로 ≈ 60 km/h 속도로 터널에 들어간다. 햇볕에서 보면 터널 입구는 그저 검은 공간이다. 눈이 익숙해지기 전에, 천천히 가는 짐 많이 실은 트럭의 뒷부분이 바로 앞에 나타나 브레이크가 늦다.",
  "Thấy biển “Đường hầm”, bạn giảm tốc và bật đèn chiếu gần từ trước cửa hầm. Vào hầm chậm lại, mắt có thêm mấy giây để quen với bóng tối, bạn nhận ra xe tải từ xa rồi đi phía sau, giữ khoảng cách.":
    "‘터널’ 표지를 보고, 나는 입구 앞에서 속도를 줄이고 하향등을 켠다. 천천히 들어가니 눈이 어둠에 익숙해질 시간이 몇 초 더 생기고, 멀리서 트럭을 알아본 뒤 거리를 두고 뒤따른다.",
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm. Cơ chế nguy hiểm là khả năng thích nghi ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào hầm tốc độ cao, không bật đèn chiếu gần. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 햇볕이 강한 바깥에서 어두운 터널로 들어갑니다. 운전자는 잠시 터널 첫 구간의 느린 차나 장애물을 알아보는 능력이 떨어집니다. 위험의 원인은 눈이 빛의 변화에 적응하는 능력입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “하향등을 켜지 않고 빠른 속도로 터널에 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô đi từ ngoài nắng vào hầm, vật cản và xe đi chậm khó thấy.": "햇볕에서 터널로 들어가는 자동차, 보기 어려운 장애물과 느린 차.",
  "Cửa hầm đường bộ có vùng chuyển tiếp sáng tối rõ rệt.": "밝고 어두운 변화가 뚜렷한 도로 터널 입구.",
  "Ô tô vào hầm; xe phía trước đi chậm; tường và đèn hầm.": "터널에 들어가는 자동차, 앞의 느린 차, 터널 벽과 등.",
  "Giả định: Trung bình, xe có xu hướng dồn khi vào cửa hầm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통이며, 터널 입구에 들어설 때 차들이 몰리기 쉽습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.240 đường hầm khi có bố trí, biển giới hạn tốc độ và khoảng cách.":
    "어울릴 수 있는 표지: 마련되어 있다면 터널 W.240, 속도 제한과 차간거리 표지.",
  "Mắt mất thời gian thích nghi vùng tối; bật đèn phù hợp, giảm tốc trước cửa hầm, giữ khoảng cách an toàn. Phương án an toàn đề xuất: Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "눈은 어두운 곳에 익숙해질 시간이 필요합니다. 알맞은 등을 켜고, 터널 입구 앞에서 속도를 줄이고, 안전거리를 지키세요. 제안하는 안전한 방법: 알맞게 속도를 줄이고, 하향등을 켜고, 거리를 벌리고, 터널에 들어갈 때 밝기 변화에 익숙해지세요.",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm.":
    "터널에서 나올 때 바깥의 강한 빛에 운전자의 눈이 부셔, 입구 근처의 사람이나 차를 발견하기 어렵습니다.",
  "Ra khỏi hầm, ánh sáng ngoài trời đột ngột làm người lái bị chói. Người hoặc xe ngay ở cửa hầm bị luồng sáng đó che mất. Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, chỉ tăng tốc khi mắt đã nhìn rõ.":
    "터널에서 나오면 갑작스러운 바깥 빛에 운전자의 눈이 부십니다. 터널 입구의 사람이나 차가 그 빛에 가려집니다. 출구 앞에서 속도를 줄이고, 올바른 차로와 거리를 지키고, 눈이 잘 보일 때만 속도를 올리세요.",
  "Rời hầm với tốc độ cao khi mắt bị chói.": "눈이 부신 채 빠른 속도로 터널에서 나오기.",
  "Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "출구 앞에서 속도를 줄이고, 올바른 차로와 거리를 지키며, 속도를 올리기 전에 빛 상태에 맞춰 살피세요.",
  "Sắp ra khỏi hầm, ánh nắng ở cửa hầm hắt thẳng vào mắt nhưng bạn vẫn giữ ≈ 54 km/h. Phía ngoài, hàng xe chờ đèn đỏ đã kéo dài về gần cửa hầm, chìm trong quầng sáng. Khi bạn nhận ra ô tô cuối hàng thì đã quá gần.":
    "터널을 막 나가려는데 입구의 햇볕이 눈을 바로 비추지만, 나는 ≈ 54 km/h를 유지한다. 바깥에는 빨간불을 기다리는 줄이 터널 입구 가까이까지 늘어나 빛 속에 묻혀 있다. 줄 끝 자동차를 알아보았을 때는 이미 너무 가깝다.",
  "Còn trong hầm, bạn đã giảm tốc, hạ tấm chắn nắng và giữ đúng làn. Ra tới cửa hầm, tốc độ chỉ ≈ 29 km/h nên bạn kịp nhìn ra hàng xe chờ đèn đỏ, dừng lại phía sau. Đèn xanh, mắt đã nhìn rõ, bạn mới tăng tốc dần.":
    "아직 터널 안에서 나는 속도를 줄이고, 햇빛가리개를 내리고, 올바른 차로를 지킨다. 터널 입구에서는 겨우 ≈ 29 km/h라 빨간불을 기다리는 줄을 제때 알아보고 뒤에 멈춘다. 초록불이 되고 눈이 잘 보이자 차츰 속도를 올린다.",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm. Cơ chế nguy hiểm là lóa sáng cửa hầm: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rời hầm với tốc độ cao khi mắt bị chói. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "터널에서 나올 때 바깥의 강한 빛에 운전자의 눈이 부셔, 입구 근처의 사람이나 차를 발견하기 어렵습니다. 위험의 원인은 터널 입구의 눈부심입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “눈이 부신 채 빠른 속도로 터널에서 나오기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô ra khỏi hầm bị chói mạnh, xe phía trước có thể bị chìm trong vùng sáng.": "터널에서 나와 눈이 매우 부신 자동차. 앞차가 밝은 빛에 묻힐 수 있습니다.",
  "Cửa ra hầm hướng về phía mặt trời hoặc trời nắng gắt.": "햇볕이나 강한 햇살을 향한 터널 출구.",
  "Ô tô ra hầm; xe máy/ô tô phía trước nếu loại hầm cho phép; vách hầm.": "터널에서 나오는 자동차, 터널 종류가 허용하면 앞의 오토바이나 자동차, 터널 벽.",
  "Giả định: Trung bình, thường xe chạy liên tục nên không có thời gian điều chỉnh mắt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통이며, 차가 보통 계속 달려 눈을 맞출 시간이 없습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển tốc độ, biển đường hầm W.240 theo tuyến; không cần biển nắng riêng.":
    "어울릴 수 있는 표지: 도로에 따라 속도 표지와 터널 W.240. 눈부심을 위한 별도 표지는 필요 없습니다.",
  "Từ tối ra sáng gây lóa tạm thời, khác BM106 vào tối; giữ tốc độ kiểm soát trước khi ra và tránh phanh/đánh lái bất ngờ. Phương án an toàn đề xuất: Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "어두운 곳에서 밝은 곳으로 나오면 잠시 눈이 부셔, 어두운 곳으로 들어가는 BM106과 다릅니다. 출구 앞에서 속도를 다스리고, 갑자기 브레이크를 잡거나 핸들을 꺾지 마세요. 제안하는 안전한 방법: 출구 앞에서 속도를 줄이고, 올바른 차로와 거리를 지키며, 속도를 올리기 전에 빛 상태에 맞춰 살피세요.",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn.":
    "고장 난 오토바이나 자동차가 터널 안에 서 있고, 앞의 큰 차가 멈춘 차를 뒤따르는 사람에게서 가려 발견할 거리가 짧아집니다.",
  "Xe lớn chạy phía trước che chiếc xe hỏng đang dừng trong hầm. Khi xe lớn tránh sang làn khác, xe hỏng hiện ra rất gần với người đi sau. Giảm tốc và giữ khoảng cách đủ dừng; nếu mình là xe gặp sự cố thì bật cảnh báo và báo đơn vị quản lý hầm.":
    "앞의 큰 차가 터널 안에 선 고장 난 차를 가립니다. 큰 차가 다른 차로로 비키면, 고장 난 차가 뒤따르는 사람 바로 가까이에 나타납니다. 속도를 줄이고 멈출 거리를 두세요. 내 차가 고장 났다면 경고등을 켜고 터널 관리 기관에 알리세요.",
  "Xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm.": "큰 차가 터널 안의 고장 난 차를 가리는데도 뒤차가 계속 빠르게 가기.",
  "Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "속도를 줄이고, 거리를 두고, 멈출 준비를 하세요. 내 차가 고장 났다면 경고등을 켜고, 규정대로 터널 관리 기관에 알리세요.",
  "Trong hầm, bạn chạy ≈ 58 km/h và bám sát sau một xe tải. Phía trước có ô tô chết máy, đã bật đèn khẩn cấp và đặt biển báo, nhưng thùng xe tải che kín nên bạn không hề biết. Xe tải lách sang làn trái, chiếc xe hỏng hiện ra ngay trước mặt. Làn trái đang có xe, bạn phanh không kịp.":
    "터널 안에서 나는 ≈ 58 km/h로 트럭 뒤에 바짝 붙는다. 앞의 시동 꺼진 자동차는 비상등을 켜고 경고판도 놓았지만, 트럭 짐칸이 완전히 가려 나는 전혀 모른다. 트럭이 왼쪽 차로로 비키자 고장 난 차가 바로 앞에 나타난다. 왼쪽 차로에는 차가 있어 브레이크가 늦다.",
  "Đi sau xe tải trong hầm, bạn giảm tốc để giãn khoảng cách. Xe tải vừa chuyển làn, bạn thấy đèn khẩn cấp và biển cảnh báo từ xa, dừng hẳn trước biển. Chờ xe ở làn trái đi qua hết, bạn nhìn gương, bật xi nhan trái rồi mới chạy chậm vòng qua.":
    "터널에서 트럭 뒤를 따르는 나는 속도를 줄여 간격을 벌린다. 트럭이 차로를 바꾸자마자 멀리서 비상등과 경고판이 보여 판 앞에 완전히 멈춘다. 왼쪽 차로의 차가 다 지나가기를 기다린 뒤, 거울을 보고 왼쪽 방향지시등을 켜고 천천히 돌아간다.",
  "Điều 26 khoản 2 là việc người lái xe hỏng phải làm: đưa xe vào vị trí dừng khẩn cấp; nếu không di chuyển được thì bật đèn khẩn cấp, đặt biển hoặc đèn cảnh báo phía sau xe và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý hầm.":
    "제26조 제2항은 고장 난 차 운전자가 해야 할 일입니다. 비상 정차 위치로 차를 옮기고, 움직일 수 없으면 비상등을 켜고, 차 뒤에 경고판이나 경고등을 놓고, 교통경찰이나 터널 관리 기관에 바로 알려야 합니다.",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "고장 난 오토바이나 자동차가 터널 안에 서 있고, 앞의 큰 차가 멈춘 차를 뒤따르는 사람에게서 가려 발견할 거리가 짧아집니다. 위험의 원인은 도로 터널 안에서 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “큰 차가 터널 안의 고장 난 차를 가리는데도 뒤차가 계속 빠르게 가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô gặp phương tiện hỏng trong hầm bị xe tải đi trước chắn.": "터널에서 고장 난 차를 만나는 자동차, 시야를 가리는 앞 트럭.",
  "Đoạn hầm đường bộ có một hoặc nhiều làn cùng chiều, không gian né hạn chế.": "같은 방향 차로가 하나 이상인 도로 터널로, 피할 공간이 제한됩니다.",
  "Xe tải đi phía trước; ô tô người chơi; ô tô bị hỏng dừng phía trước.": "앞에서 가는 트럭, 플레이어의 자동차, 더 앞에 멈춘 고장 난 자동차.",
  "Giả định: Trung bình, tốc độ trong hầm tạo quãng phanh cần thiết. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 터널 안 속도가 필요한 제동거리를 결정합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.240 và biển tốc độ trong hầm; tín hiệu làn và cảnh báo sự cố nếu có.":
    "어울릴 수 있는 표지: 터널 안의 W.240과 속도 표지, 있다면 차로 신호와 고장 경고.",
  "Xe tải che xe dừng, môi trường hầm hạn chế đường thoát; phải duy trì khoảng cách nhìn đủ mặt đường, tuân thủ điều khiển hầm. Phương án an toàn đề xuất: Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "트럭이 멈춘 차를 가리고 터널은 피할 곳이 제한됩니다. 도로가 충분히 보이는 거리를 지키고 터널 교통 통제에 따르세요. 제안하는 안전한 방법: 속도를 줄이고, 거리를 두고, 멈출 준비를 하세요. 내 차가 고장 났다면 경고등을 켜고, 규정대로 터널 관리 기관에 알리세요.",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong.":
    "굽은 구간이 이어지는 터널에서 벽이 관찰 각도를 가립니다. 오는 차는 굽은 구간을 지난 뒤에야 앞의 느린 차나 멈춘 차를 발견합니다.",
  "Vách hầm ở đoạn cong che xe đang đi chậm hay dừng phía trước. Người lái chỉ thấy xe đó sau khi qua khúc cong, lúc quãng phanh còn rất ngắn. Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng và không vượt trong hầm.":
    "굽은 곳의 터널 벽이 앞에서 느리게 가거나 멈춘 차를 가립니다. 운전자는 굽은 곳을 지난 뒤에야 보고, 그때는 제동거리가 아주 짧습니다. 보이는 범위와 속도 표지에 맞춰 천천히 가고, 멈출 거리를 두고, 터널 안에서 앞지르지 마세요.",
  "Ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng.": "터널 안에서 빠르게 굽은 길을 돌고 멈춘 차 앞에서 급브레이크 잡기.",
  "Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "보이는 범위와 속도 표지에 맞춰 천천히 가고, 멈출 거리를 두고, 터널 안에서 앞지르지 마세요.",
  "Biển trong hầm ghi tốc độ tối đa 50 km/h nhưng bạn vẫn ôm cua ≈ 65 km/h. Vách hầm phía trong khúc cong che kín đoạn đường phía trước. Qua khúc cong, bạn mới thấy dòng xe đang ùn, dừng ở cả hai làn. Bạn phanh gấp nhưng không còn đủ chỗ.":
    "터널 안 표지는 최고 50 km/h인데, 나는 ≈ 65 km/h로 굽은 길을 돈다. 굽은 길 안쪽 벽이 앞 도로를 완전히 가린다. 돌고 나서야 두 차로 모두 밀려 멈춘 차들이 보인다. 급브레이크를 잡지만 자리가 부족하다.",
  "Thấy biển tốc độ và khúc cong, bạn giảm còn ≈ 36 km/h, giữ đúng làn, không vượt. Đi chậm vừa với quãng nhìn thấy được, bạn nhận ra dòng xe đang dừng và còn đủ chỗ phanh nhẹ. Khi dòng xe nhích đi, bạn đi theo và giữ khoảng cách.":
    "속도 표지와 굽은 길을 보고, 나는 ≈ 36 km/h로 줄이고, 올바른 차로를 지키고, 앞지르지 않는다. 보이는 거리에 맞게 천천히 가니 멈춘 차들을 알아보고 부드럽게 브레이크를 잡을 자리가 충분하다. 차들이 움직이면 거리를 두고 따라간다.",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "굽은 구간이 이어지는 터널에서 벽이 관찰 각도를 가립니다. 오는 차는 굽은 구간을 지난 뒤에야 앞의 느린 차나 멈춘 차를 발견합니다. 위험의 원인은 도로 터널 안에서 잘 보이지 않는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “터널 안에서 빠르게 굽은 길을 돌고 멈춘 차 앞에서 급브레이크 잡기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô đi qua đoạn hầm cong không thấy xe dừng sau góc.": "굽은 터널 구간을 지나는 자동차가 모퉁이 너머에 멈춘 차를 보지 못한다.",
  "Hầm có đường cong, vách bê tông che đường nhìn dọc làn.": "굽은 터널로, 콘크리트 벽이 차로를 따라 보는 시야를 가립니다.",
  "Ô tô người chơi; xe phía trước dừng/đi chậm; vách hầm chắn.": "플레이어의 자동차, 앞의 멈춘 차나 느린 차, 시야를 가리는 터널 벽.",
  "Giả định: Thấp đến trung bình; nguy cơ không phụ thuộc đông vì tầm nhìn hình học cố định. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 적거나 보통. 터널 모양이 시야를 정하므로, 위험은 차가 많은지와 관계없습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.240, biển tốc độ và biển/cảnh báo điện tử nếu hệ thống có.":
    "어울릴 수 있는 표지: W.240, 속도 표지, 시설이 있다면 전광 표지나 경고.",
  "Vách hầm che tầm nhìn tự nhiên, không phải xe lớn; tốc độ phải phù hợp với khoảng cách nhìn thấy được trong đường cong. Phương án an toàn đề xuất: Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "시야를 가리는 것은 큰 차가 아니라 터널 벽입니다. 굽은 곳에서 보이는 거리에 맞는 속도로 가야 합니다. 제안하는 안전한 방법: 보이는 범위와 속도 표지에 맞춰 천천히 가고, 멈출 거리를 두고, 터널 안에서 앞지르지 마세요.",
  "Trong hầm đường bộ, ô tô xanh không bật đèn đang tới gần đuôi xe tải chở nặng chạy chậm cùng làn.":
    "도로 터널에서 불을 켜지 않은 파란 차가, 같은 차로를 천천히 가는 짐 많이 실은 트럭 뒤에 가까워지고 있다.",
  "Vừa từ nắng vào hầm, mắt chưa quen tối thì xe tải chạy chậm đã ở ngay trước.":
    "막 햇볕에서 터널로 들어와 눈이 어둠에 익숙하지 않은데, 느린 트럭이 벌써 바로 앞에 있다.",
  "Ô tô xanh vừa ra khỏi cửa hầm, phía trước là hàng ô tô đang dừng chờ đèn đỏ ở ngã tư.":
    "파란 차가 막 터널을 나왔고, 앞 사거리에는 빨간불을 기다리는 자동차들이 줄지어 서 있다.",
  "Ra khỏi hầm bị chói nắng, hàng xe chờ đèn đỏ đã kéo về gần cửa hầm.":
    "터널에서 나오며 햇볕에 눈이 부신데, 빨간불을 기다리는 줄이 터널 입구 가까이 늘어나 있다.",
  "Trong hầm, xe tải vừa lách sang làn trái, trước ô tô xanh lộ ra ô tô vàng bị hỏng, cọc tiêu và biển cảnh báo.":
    "터널 안에서 트럭이 막 왼쪽 차로로 비키자, 파란 차 앞에 고장 난 노란 차와 표지 기둥, 경고판이 드러난다.",
  "Xe tải lách ra, ô tô xanh bám sát phía sau mới thấy xe hỏng nằm giữa làn.": "트럭이 비키자 바짝 뒤따르던 파란 차가 차로 가운데의 고장 난 차를 그제야 본다.",
  "Ô tô xanh ôm khúc cong trong hầm, phía trước ô tô và xe tải đang dừng kín cả hai làn.":
    "파란 차가 터널의 굽은 곳을 도는데, 앞에는 자동차와 트럭이 두 차로를 모두 막고 서 있다.",
  "Vách hầm cong che mất dòng xe đang ùn lại phía trước.": "굽은 터널 벽이 앞에서 밀린 차들을 가린다.",
};
export default dict;
