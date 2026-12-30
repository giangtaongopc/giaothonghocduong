// Từ điển Thoát Điểm Mù – nhóm 5 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe.":
    "오토바이가 골목에서 큰길로 나옵니다. 모퉁이 집 때문에 차 앞부분을 내밀기 전까지 다가오는 차가 보이지 않습니다.",
  "Góc nhà sát hẻm che kín đường lớn, nên người từ hẻm ra không thấy xe đang tới, và xe trên đường lớn cũng không thấy họ. Hai bên chỉ thấy nhau khi đầu xe đã nhô ra lòng đường. Giảm tốc, dừng ở mép hẻm, nhích chậm để nhìn hai phía rồi nhường xe đường lớn.":
    "골목에 바짝 붙은 모퉁이 집이 큰길을 완전히 가려, 골목에서 나오는 사람은 다가오는 차를 볼 수 없고 큰길의 차도 그 사람을 볼 수 없습니다. 차 앞부분이 이미 차도로 나온 뒤에야 서로 보입니다. 속도를 줄이고 골목 끝에 멈춘 뒤, 조금씩 나가 양쪽을 보고 큰길 차에 양보하세요.",
  "Phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín.": "시야가 막힌 골목이나 샛길에서 튀어나오기.",
  "Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "교차로 가장자리 가까이에서 속도를 줄이고 살피기 좋은 자리에 멈추세요. 양쪽을 보고 큰길 차에 양보하세요.",
  "Bạn chạy 20 km/h trong hẻm, ra thẳng đường lớn để rẽ trái; dãy nhà xây sát mép vỉa hè che ô tô đang tới từ bên trái – hai bên thấy nhau khi chỉ còn vài mét.":
    "나는 골목에서 20 km/h로 달리다가 좌회전하려고 그대로 큰길로 나간다. 인도에 바짝 붙은 집들이 왼쪽에서 오는 자동차를 가려, 몇 미터만 남았을 때 서로를 본다.",
  "Bạn giảm tốc, dừng hẳn ở miệng hẻm – ô tô vụt qua ngay trước mặt; nhích đầu xe ra sát mép đường nhìn hai phía, thấy ô tô thứ hai đang tới thì chờ nó qua rồi mới rẽ trái.":
    "나는 속도를 줄여 골목 어귀에서 완전히 멈춘다. 자동차가 바로 앞을 휙 지나간다. 길가까지 조금씩 나가 양쪽을 보고, 두 번째 자동차가 오는 것을 보고 지나가기를 기다렸다가 좌회전한다.",
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 골목에서 큰길로 나옵니다. 모퉁이 집 때문에 차 앞부분을 내밀기 전까지 다가오는 차가 보이지 않습니다. 위험의 원인은 교차로에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “시야가 막힌 골목이나 샛길에서 튀어나오기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp điện và ô tô từ hẻm ra đường chính.": "골목에서 큰길로 나오는 오토바이, 전기자전거, 자동차.",
  "Đường hẻm nhỏ có góc nhà xây kín, giao với trục đường lớn.": "모퉁이에 집이 꽉 들어선 좁은 골목이 큰길과 만납니다.",
  "Xe máy đi từ hẻm; tường góc nhà; xe chạy trên đường lớn.": "골목에서 나오는 오토바이, 모퉁이 집의 벽, 큰길을 달리는 차량.",
  "Giả định: Ban ngày trung bình; xe trên trục chính có thể xuất hiện nhanh dù hẻm vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 낮에는 보통. 골목이 비어 있어도 큰길의 차는 빠르게 나타날 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 nếu thực tế có; không mặc định mọi hẻm đều có biển.":
    "어울릴 수 있는 표지: 실제로 있으면 W.208 또는 R.122. 모든 골목에 표지가 있다고 단정하지 마세요.",
  "Khác xe đỗ che góc BM003, đây là tường nhà cố định; đi rất chậm, dừng trước mép xung đột và quan sát đến khi đủ tầm nhìn. Phương án an toàn đề xuất: Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "주차된 차가 모퉁이를 가리는 BM003과 달리, 여기서는 고정된 집 벽입니다. 아주 천천히 가고, 충돌할 수 있는 선 앞에서 멈추고, 충분히 보일 때까지 살피세요. 제안하는 안전한 방법: 교차로 가장자리 가까이에서 속도를 줄이고 살피기 좋은 자리에 멈추세요. 양쪽을 보고 큰길 차에 양보하세요.",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ.":
    "신호등 없는 사거리 모퉁이에 높은 담이 있습니다. 두 차는 교차로로 다가갈 때 멀리서 서로를 볼 수 없습니다.",
  "Tường cao ở góc ngã tư không đèn che hai hướng đường khỏi nhau. Mỗi xe đều nghĩ hướng kia đang trống, nên cả hai cùng đi vào giao lộ. Giảm tốc từ xa, xem biển báo và nhường đường theo quy tắc thì một trong hai xe dừng kịp.":
    "신호등 없는 사거리 모퉁이의 높은 담이 두 방향의 도로를 서로 가립니다. 각자 다른 쪽이 비었다고 생각해 둘 다 교차로에 들어갑니다. 멀리서부터 속도를 줄이고, 표지를 보고 규칙대로 양보하면 한쪽이 제때 멈출 수 있습니다.",
  "Hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn.": "신호등 없는 사거리에서 두 차가 모두 모퉁이 담을 지나 들어가기.",
  "Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "교차로에 이르기 전부터 속도를 줄이고 조심해서 다가가, 살피고, 표지와 교차로 규칙에 따라 양보하세요.",
  "Bạn giữ nguyên ≈ 30 km/h đi thẳng qua ngã tư không đèn; tường rào cao ở góc che ô tô đang tới từ bên phải – cả hai thấy nhau khi chỉ còn vài mét.":
    "나는 ≈ 30 km/h를 그대로 유지하며 신호등 없는 사거리를 직진한다. 모퉁이의 높은 담장이 오른쪽에서 오는 자동차를 가려, 몇 미터만 남았을 때 서로를 본다.",
  "Bạn giảm tốc từ xa, dừng ở mép giao lộ chỗ nhìn được hai phía, nhường ô tô đến từ bên phải qua hẳn rồi mới đi.":
    "나는 멀리서부터 속도를 줄여 양쪽이 보이는 교차로 가장자리에 멈추고, 오른쪽에서 온 자동차가 다 지나간 뒤에 간다.",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "신호등 없는 사거리 모퉁이에 높은 담이 있습니다. 두 차는 교차로로 다가갈 때 멀리서 서로를 볼 수 없습니다. 위험의 원인은 교차로에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “신호등 없는 사거리에서 두 차가 모두 모퉁이 담을 지나 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô hoặc xe máy qua ngã tư không đèn, tầm nhìn bị tường hai góc che.": "신호등 없는 사거리를 지나는 자동차나 오토바이로, 모퉁이 담이 시야를 가립니다.",
  "Ngã tư trong khu dân cư có hàng rào/tường cao và góc vuông.": "주택가의 사거리로, 울타리나 높은 담이 있고 모퉁이가 직각입니다.",
  "Hai xe từ hai nhánh vuông góc; tường hoặc hàng rào che cả hai đường nhìn.": "직각으로 만나는 두 길에서 오는 두 차, 양쪽 시선을 가리는 담이나 울타리.",
  "Giả định: Ít xe nhưng hai phương tiện có thể đồng thời tới giao lộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차는 적지만 두 대가 동시에 교차로에 이를 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.205 ở nơi đường cùng cấp nếu bố trí; W.208/R.122 khi có phân cấp ưu tiên.":
    "어울릴 수 있는 표지: 같은 등급의 도로가 만나는 곳에는 설치되어 있다면 W.205, 우선순위가 있으면 W.208/R.122.",
  "Không thể kết luận đường nào ưu tiên chỉ theo độ rộng; cần giải tình huống theo biển báo và quy tắc nhường đường thực tế. Phương án an toàn đề xuất: Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "도로 폭만으로 어느 길이 우선인지 정할 수 없습니다. 표지와 실제 양보 규칙에 따라 판단해야 합니다. 제안하는 안전한 방법: 교차로에 이르기 전부터 속도를 줄이고 조심해서 다가가, 살피고, 표지와 교차로 규칙에 따라 양보하세요.",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống.":
    "좌회전을 기다리는 자동차가 뒤 차로의 직진 차량을 가립니다. 좌회전하는 오토바이는 빈틈을 잘못 판단합니다.",
  "Ô tô đang chờ rẽ trái che làn xe đi thẳng phía sau nó. Người đi xe máy rẽ trái thấy khoảng trống trước ô tô nên tưởng rẽ được, trong khi xe đi thẳng ở làn bị che vẫn đang tới. Dừng chờ, chỉ rẽ khi nhìn được cả làn bị che và đã nhường xe đi thẳng, người đi bộ.":
    "좌회전을 기다리는 자동차가 그 뒤 직진 차로를 가립니다. 좌회전하는 오토바이 운전자는 자동차 앞의 빈틈을 보고 돌 수 있다고 생각하지만, 가려진 차로에서는 직진 차량이 계속 오고 있습니다. 멈춰 기다리고, 가려진 차로까지 보이고 직진 차량과 보행자에게 양보한 뒤에만 도세요.",
  "Rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che.": "가려진 직진 차로를 확인하지 않고 앞차를 따라 좌회전하기.",
  "Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "멈춰 기다리고, 안전할 때 장애물 너머를 살피세요. 맞은편 직진 차량과 보행자에게 양보한 뒤 도세요.",
  "Ô tô phía trước bạn chờ rẽ trái vì xe ngược chiều chạy liên tục. Vừa có khoảng trống, ô tô rẽ; bạn bám theo rẽ luôn mà không nhìn lại làn đối diện – xe máy đi thẳng nãy giờ bị thân ô tô che, lao tới đúng lúc bạn cắt ngang.":
    "앞의 자동차는 맞은편 차가 계속 와서 좌회전을 기다린다. 틈이 생기자마자 자동차가 돌고, 나는 맞은편 차로를 다시 보지 않고 바로 따라 돈다. 그때까지 자동차에 가려져 있던 직진 오토바이가 내가 가로지르는 순간 다가온다.",
  "Ô tô rẽ rồi, bạn không bám theo: chạy chậm lên mép giao lộ, dừng, nhìn lại cả hai làn ngược chiều, thấy xe máy đi thẳng đang tới nên nhường hết rồi mới rẽ.":
    "자동차가 돌아도 나는 바로 따라가지 않는다. 교차로 가장자리까지 천천히 가서 멈추고, 맞은편 두 차로를 다시 살피고, 직진 오토바이가 오는 것을 보고 모두 양보한 뒤 돈다.",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "좌회전을 기다리는 자동차가 뒤 차로의 직진 차량을 가립니다. 좌회전하는 오토바이는 빈틈을 잘못 판단합니다. 위험의 원인은 교차로에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “가려진 직진 차로를 확인하지 않고 앞차를 따라 좌회전하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô và xe máy rẽ trái; phương tiện ngược chiều đi thẳng.": "좌회전하는 자동차와 오토바이, 직진하는 맞은편 차량.",
  "Ngã tư hai chiều có nhiều làn, ô tô chờ rẽ trái làm tường chắn di động.":
    "여러 차로가 있는 양방향 교차로에서 좌회전을 기다리는 자동차가 움직이는 벽이 됩니다.",
  "Xe máy cần rẽ trái; ô tô lớn chờ rẽ; xe ngược chiều khuất phía sau ô tô.":
    "좌회전해야 하는 오토바이, 회전을 기다리는 큰 자동차, 자동차 뒤에 가려진 맞은편 차.",
  "Giả định: Giờ cao điểm, dòng xe ngược chiều liên tục làm khoảng trống ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 출퇴근 시간에는 맞은편 차가 계속 이어져 빈틈이 짧습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng đi, biển R.411/R.412 chỉ khi có tổ chức làn phù hợp.":
    "어울릴 수 있는 표지: 신호등, 진행 방향 화살표. R.411/R.412 표지는 차로가 그렇게 나뉜 경우에만.",
  "Xe đang chờ rẽ trái không bảo đảm làn sau đã trống; quan sát đủ làn đối diện và nhường xe đi thẳng đúng quy tắc. Phương án an toàn đề xuất: Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "좌회전을 기다리는 차가 있다고 뒤 차로가 비었다는 뜻은 아닙니다. 맞은편 차로를 모두 살피고 규칙대로 직진 차에 양보하세요. 제안하는 안전한 방법: 멈춰 기다리고, 안전할 때 장애물 너머를 살피세요. 맞은편 직진 차량과 보행자에게 양보한 뒤 도세요.",
  "Xe máy tới miệng hẻm khi đầu ô tô xanh ló ra từ bên trái, sau góc nhà có mái đỏ.":
    "오토바이가 골목 어귀에 이르렀을 때, 빨간 지붕 집 모퉁이 뒤 왼쪽에서 파란 차의 앞부분이 나타난다.",
  "Góc nhà sát cửa hẻm che ô tô trên đường lớn cho đến khi xe máy gần ra tới mép đường.":
    "골목 어귀에 바짝 붙은 집이, 오토바이가 길가에 거의 다다를 때까지 큰길의 자동차를 가린다.",
  "Xe máy đi thẳng và ô tô đỏ từ đường bên phải tiến tới giao lộ có tường xám cao ở góc.":
    "직진하는 오토바이와 오른쪽 길에서 오는 빨간 차가, 모퉁이에 높은 회색 담이 있는 교차로로 다가간다.",
  "Bức tường cao chắn đường nhìn giữa hai hướng xe đang tiến tới ngã tư.": "높은 담이 사거리로 다가오는 두 방향 사이의 시선을 막는다.",
  "Xe máy của Bạn nghiêng rẽ trái khi một xe máy khác đi thẳng tới, cạnh ô tô đen ở giao lộ.":
    "나의 오토바이가 기울어 좌회전할 때 다른 오토바이가 직진해 온다. 교차로에는 검은 자동차가 있다.",
  "Ô tô rẽ phía trước đã che xe máy đi thẳng ở làn đối diện cho tới khi hai hướng tiến gần nhau.":
    "앞에서 도는 자동차가, 두 방향이 가까워질 때까지 맞은편 차로의 직진 오토바이를 가리고 있었다.",
};
export default dict;
