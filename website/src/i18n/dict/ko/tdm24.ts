// Từ điển Thoát Điểm Mù – nhóm 24 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại.":
    "굽은 구간이 있는 같은 지하 경사로를 오토바이가 올라가고 자동차가 내려옵니다. 천장, 벽, 경사가 나머지 길을 보는 각도를 제한합니다.",
  "Trần thấp, vách và độ dốc của lối xuống tầng hầm che phần đường phía sau khúc cong. Xe máy đi lên và ô tô đi xuống chỉ thấy nhau khi đã gần. Giảm tốc trước góc dốc, đi đúng làn, nhìn gương cầu lồi và nhường lượt khi lối hẹp.":
    "낮은 천장, 벽, 지하로 가는 경사가 굽은 길 너머의 도로를 가립니다. 올라가는 오토바이와 내려오는 자동차는 가까워져서야 서로를 봅니다. 경사로 모퉁이 앞에서 속도를 줄이고, 올바른 차로로 가고, 볼록거울을 보고, 길이 좁으면 차례로 양보하세요.",
  "Tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược.": "맞은편 차를 보지 못한 채 지하 경사로에서 속도를 올려 굽은 길로 들어가기.",
  "Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "급한 모퉁이나 경사 앞에서 속도를 줄이고, 올바른 차로로 가고, 볼록거울과 표지를 살피고, 길이 좁으면 차례로 양보하세요.",
  "Bạn từ tầng hầm đi lên và tăng tốc ngay trước khúc cong. Vách hầm che kín dốc phía bên phải nên bạn không biết có ô tô đang xuống. Xe chạy nhanh nên cua rộng, lấn qua vạch liền sang làn bên kia, đúng lúc ô tô vừa xuống hết dốc.":
    "나는 지하에서 올라오며 굽은 길 바로 앞에서 속도를 올린다. 지하 벽이 오른쪽 경사로를 완전히 가려, 자동차가 내려오는 줄 모른다. 빠른 속도 때문에 넓게 돌아 실선을 넘어 반대쪽 차로로 들어가는데, 마침 자동차가 경사로를 다 내려온다.",
  "Bạn giảm tốc trước khúc cong và nhìn gương cầu lồi ở góc vách. Trong gương có ô tô đang xuống dốc. Bạn dừng lại bên phải, trong làn của mình, chờ ô tô qua hẳn rồi mới đi chậm lên dốc.":
    "나는 굽은 길 앞에서 속도를 줄이고 벽 모퉁이의 볼록거울을 본다. 거울에 자동차가 경사로를 내려오는 것이 보인다. 나는 내 차로 안 오른쪽에 멈춰, 자동차가 완전히 지나가기를 기다린 뒤 천천히 올라간다.",
  "Bãi giữ xe tầng hầm là lối đi nội bộ của toà nhà: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi; nội quy bãi xe cũng phải tuân theo.":
    "지하 주차장은 건물 안의 내부 통로입니다. 도로교통 질서·안전법이 적용되는지는 적용 범위를 더 확인해야 합니다. 주차장 내부 규칙도 지켜야 합니다.",
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "굽은 구간이 있는 같은 지하 경사로를 오토바이가 올라가고 자동차가 내려옵니다. 천장, 벽, 경사가 나머지 길을 보는 각도를 제한합니다. 위험의 원인은 지하나 주차장에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “맞은편 차를 보지 못한 채 지하 경사로에서 속도를 올려 굽은 길로 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy lên dốc và ô tô xuống dốc tầng hầm gặp nhau ở đoạn cong.": "지하 경사로를 올라가는 오토바이와 내려오는 자동차가 굽은 구간에서 만난다.",
  "Dốc lên xuống bãi xe ngầm có cua gấp, tường cao và trần thấp.": "급하게 굽고 벽이 높고 천장이 낮은, 지하 주차장으로 오르내리는 경사로.",
  "Xe máy đang lên; ô tô đang xuống; vách ngăn hoặc cột hầm.": "올라가는 오토바이, 내려오는 자동차, 칸막이벽이나 지하 기둥.",
  "Giả định: Mật độ tăng vào giờ cao điểm ra vào bãi; xe chậm nhưng góc nhìn ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 주차장에 드나드는 붐비는 시간에 늘어납니다. 차는 느리지만 볼 수 있는 거리가 짧습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ, chiều đi, gương cầu và tín hiệu nội bộ nếu có.":
    "어울릴 수 있는 표지: 속도 제한 표지, 가는 방향, 볼록거울, 있다면 내부 신호.",
  "Hai xe có thể bị khuất sau đoạn cong; bám đúng làn, nhường theo tổ chức bãi xe, không cắt cua. Phương án an toàn đề xuất: Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "두 차가 굽은 곳 너머에 가려질 수 있습니다. 올바른 차로를 지키고, 주차장 배치에 따라 양보하고, 굽은 곳을 가로지르지 마세요. 제안하는 안전한 방법: 급한 모퉁이나 경사 앞에서 속도를 줄이고, 올바른 차로로 가고, 볼록거울과 표지를 살피고, 길이 좁으면 차례로 양보하세요.",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi.":
    "오토바이가 차가 많은 주차 줄에서 나옵니다. 양쪽 차나 지하 기둥이 통로를 달리는 자동차를 가립니다.",
  "Xe đỗ hai bên và cột hầm che ô tô đang chạy dọc lối đi chung. Xe máy lao ra từ hàng đỗ thì tài xế ô tô không thấy, và người đi xe máy cũng không thấy ô tô. Dừng ở đầu hàng đỗ, nhìn hai phía lối đi, báo hiệu rồi nhường xe đang chạy trong lối.":
    "양쪽에 선 차와 지하 기둥이 공용 통로를 달리는 자동차를 가립니다. 오토바이가 주차 줄에서 튀어나오면 자동차 운전자는 볼 수 없고, 오토바이 운전자도 자동차를 보지 못합니다. 주차 줄 끝에 멈춰 통로 양쪽을 보고, 신호한 뒤, 통로를 달리는 차에 양보하세요.",
  "Xe máy lao khỏi hàng đỗ vào lối đi chung.": "오토바이가 주차 줄에서 공용 통로로 튀어나가기.",
  "Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "들어가기 전에 통로 양쪽을 살피고, 가는 방향을 신호하고, 이미 공용 통로를 가는 차에 양보하세요.",
  "Bạn lấy xe trong bãi giữ xe tầng hầm rồi rồ ga ra ngay, không dừng, không xi nhan. Xe van và cột hầm bên trái che chiếc ô tô đang chạy dọc lối đi chung. Bạn vừa ló đầu xe ra thì ô tô đã tới sát.":
    "나는 지하 주차장에서 오토바이를 꺼내, 멈추지도 방향지시등을 켜지도 않고 바로 가속해 나온다. 왼쪽 승합차와 지하 기둥이 공용 통로를 달리는 자동차를 가린다. 앞바퀴를 막 내밀자 자동차가 바로 옆에 와 있다.",
  "Bạn đi chậm ra đầu hàng đỗ, xi nhan phải và dừng khi đầu xe chưa ra khỏi ô đỗ. Bạn nhìn sang trái, thấy ô tô đang tới nên nhường. Ô tô qua rồi, bạn nhìn lại hai phía, thấy trống mới nhập vào lối đi chung.":
    "나는 주차 줄 끝까지 천천히 가서 오른쪽 방향지시등을 켜고, 앞부분이 아직 주차 칸을 벗어나기 전에 멈춘다. 왼쪽을 보니 자동차가 오고 있어 양보한다. 자동차가 지나간 뒤 양쪽을 다시 보고 비었을 때만 공용 통로로 들어간다.",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lao khỏi hàng đỗ vào lối đi chung. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 차가 많은 주차 줄에서 나옵니다. 양쪽 차나 지하 기둥이 통로를 달리는 자동차를 가립니다. 위험의 원인은 지하나 주차장에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “오토바이가 주차 줄에서 공용 통로로 튀어나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy rời dãy đỗ bị xe hai bên/cột hầm che ô tô trên lối chung.": "주차 줄에서 나오는 오토바이, 양쪽 차나 지하 기둥에 가려진 공용 통로의 자동차.",
  "Bãi xe tầng hầm có nhiều hàng đỗ và đường chạy ngang.": "주차 줄이 여러 개이고 가로지르는 통로가 있는 지하 주차장.",
  "Xe máy từ ô đỗ; hai ô tô đỗ kế bên; ô tô đi trên lối chung.": "주차 칸에서 나오는 오토바이, 바로 옆에 선 자동차 두 대, 공용 통로를 가는 자동차.",
  "Giả định: Thấp tới trung bình, xe có thể xuất hiện bất chợt sau cột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 적거나 보통이며, 차가 기둥 뒤에서 갑자기 나타날 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển dừng/nhường nội bộ bãi xe và mũi tên một chiều nếu có.":
    "어울릴 수 있는 표지: 주차장 내부의 정지/양보 표지, 있다면 일방통행 화살표.",
  "Đầu xe máy chỉ nhô ra khi quan sát đủ, không lao khỏi vị trí đỗ; chú ý các xe khác cũng lùi hoặc rẽ. Phương án an toàn đề xuất: Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "충분히 살핀 뒤에만 앞부분을 내밀고, 주차 자리에서 튀어나가지 마세요. 다른 차도 후진하거나 돌 수 있음을 살피세요. 제안하는 안전한 방법: 들어가기 전에 통로 양쪽을 살피고, 가는 방향을 신호하고, 이미 공용 통로를 가는 차에 양보하세요.",
  "Xe máy đang ôm khúc cong trong tầng hầm sát tim đường, ô tô đỏ từ dốc đi xuống ở chiều ngược lại đã tới gần.":
    "오토바이가 지하의 굽은 길을 중앙선 가까이로 돌고, 반대 방향의 경사로를 내려오는 빨간 차가 이미 가깝다.",
  "Khúc cong dưới hầm che khuất, thấy ô tô xuống dốc thì đã quá gần.": "지하의 굽은 길이 가려, 경사로를 내려오는 자동차를 보았을 때는 너무 가깝다.",
  "Xe máy sắp ra khỏi chỗ để xe trong tầng hầm, ô tô đỏ trên lối đi chung bị xe van trắng và cột che khuất.":
    "오토바이가 지하 주차 자리에서 막 나가려는데, 공용 통로의 빨간 차가 흰 승합차와 기둥에 가려져 있다.",
  "Xe van và cột nhà che mất ô tô đang chạy tới trên lối đi chung.": "승합차와 건물 기둥이 공용 통로로 오는 자동차를 가린다.",
};
export default dict;
