// Từ điển Thoát Điểm Mù – nhóm 4 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng.":
    "오토바이가 컨테이너 트럭 오른쪽 바로 옆을 오래 달립니다. 운전자가 보기 어려운 구역에 들어가 있어, 트럭이 방향을 바꾸면 끼이기 쉽습니다.",
  "Hông phải container dài là chỗ tài xế khó quan sát nhất, kể cả khi đã nhìn gương. Xe máy chạy lâu ở đó không được tài xế thấy, nên khi container rẽ hay dịch làn, xe máy bị ép vào giữa. Giảm tốc lùi về phía sau, nơi tài xế thấy được qua gương, thì xe máy ra khỏi vùng kẹp.":
    "긴 컨테이너 트럭의 오른쪽은 거울을 보아도 운전자가 가장 보기 어려운 곳입니다. 오토바이가 그곳을 오래 달리면 운전자가 보지 못해, 트럭이 회전하거나 옆으로 옮길 때 끼이게 됩니다. 속도를 줄여 운전자가 거울로 볼 수 있는 뒤쪽으로 물러나면 끼이는 구역에서 벗어납니다.",
  "Đi xe máy lâu sát hông phải container.": "컨테이너 트럭 오른쪽 바로 옆을 오토바이로 오래 달리기.",
  "Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "큰 차 옆 사각지대에서 달리지 마세요. 속도를 줄여 안전하게 뒤로 물러나거나, 조건이 될 때 규칙에 맞게 앞지르세요.",
  "Xe máy chạy song song sát hông phải container suốt đoạn dài; container rẽ phải, xe máy nằm trong vùng tài xế không thấy.":
    "오토바이가 컨테이너 트럭 오른쪽에 바짝 붙어 긴 구간을 나란히 달린다. 트럭이 우회전할 때 오토바이는 운전자가 볼 수 없는 구역에 있다.",
  "Xe máy giảm tốc, lùi lại phía sau container, thấy xe xi nhan rẽ thì dừng chờ xe rẽ xong.":
    "오토바이는 속도를 줄여 컨테이너 트럭 뒤로 물러나고, 방향지시등을 보고 멈춰 회전이 끝나기를 기다린다.",
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi xe máy lâu sát hông phải container. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 컨테이너 트럭 오른쪽 바로 옆을 오래 달립니다. 운전자가 보기 어려운 구역에 들어가 있어, 트럭이 방향을 바꾸면 끼이기 쉽습니다. 위험의 원인은 대형차 옆쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “컨테이너 트럭 오른쪽 바로 옆을 오토바이로 오래 달리기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp điện chạy sát hông container hoặc sơ-mi rơ-moóc.": "컨테이너 트럭이나 세미트레일러 바로 옆을 달리는 오토바이와 전기자전거.",
  "Đường lớn có xe container cùng chiều, đặc biệt gần lối rẽ phải.": "같은 방향으로 컨테이너 트럭이 달리는 큰 도로, 특히 우회전하는 곳 근처.",
  "Xe đầu kéo kéo rơ-moóc; xe máy chạy song song sát hông phải; phương tiện phía trước.":
    "트레일러를 끄는 트랙터, 오른쪽에 바짝 붙어 나란히 달리는 오토바이, 앞쪽의 차량.",
  "Giả định: Trung bình đến cao trên tuyến logistics; xe lớn tạo chuỗi che khuất kéo dài. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 물류 도로에서는 보통에서 많은 편. 큰 차들이 길게 이어지는 가림을 만듭니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển phân làn R.412 theo thực tế; biển cấm xe máy trên tuyến nếu áp dụng.":
    "어울릴 수 있는 표지: 실제에 맞는 차로 표지 R.412. 그 도로에 적용된다면 오토바이 통행금지 표지.",
  "Vùng mù dọc hông phải cùng quỹ đạo bánh sau khi rẽ; không cố đi kề xe container và không tạt vào góc trong. Phương án an toàn đề xuất: Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "오른쪽 옆 사각지대에 회전할 때 뒷바퀴의 궤적이 겹칩니다. 컨테이너 트럭과 나란히 가려 하지 말고, 회전하는 안쪽으로 끼어들지 마세요. 제안하는 안전한 방법: 큰 차 옆 사각지대에서 달리지 마세요. 속도를 줄여 안전하게 뒤로 물러나거나, 조건이 될 때 규칙에 맞게 앞지르세요.",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn.":
    "오토바이가 자동차의 왼쪽이나 오른쪽 뒤 모서리 가까이에 있습니다. 운전자는 거울을 충분히 확인하지 않고 차로를 바꿉니다.",
  "Xe máy chạy ở góc sau bên hông ô tô nằm ngoài tầm gương chiếu hậu. Tài xế nhìn gương một lần thấy làn trống nên chuyển làn, cắt ngang đường xe máy. Ngoảnh đầu kiểm tra vùng khuất và bật xi nhan sớm giúp tài xế thấy xe máy, còn xe máy biết ô tô sắp chuyển làn.":
    "자동차 옆 뒤 모서리에서 달리는 오토바이는 거울에 비치는 범위 밖에 있습니다. 운전자는 거울을 한 번 보고 차로가 비었다고 생각해 차로를 바꾸며 오토바이의 길을 가로막습니다. 고개를 돌려 사각지대를 확인하고 방향지시등을 일찍 켜면 운전자는 오토바이를 보고, 오토바이도 자동차가 차로를 바꿀 것을 압니다.",
  "Ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau.": "자동차가 거울을 한 번만 보고 차로를 바꾸다가 옆 뒤쪽 오토바이를 놓치기.",
  "Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "거울과 양쪽 사각지대를 확인하고 먼저 신호를 켜세요. 공간이 충분할 때 한 차로씩 옮기고, 다른 차를 밀어붙이지 마세요.",
  "Tài xế chỉ liếc gương rồi đánh lái sang trái; xe máy nằm trong góc sau trái mà gương không bao quát.":
    "운전자가 거울을 힐끗 보기만 하고 왼쪽으로 핸들을 꺾는다. 오토바이는 거울에 비치지 않는 왼쪽 뒤 모서리에 있다.",
  "Tài xế bật xi nhan, nhìn gương và ngoảnh đầu kiểm tra góc mù, thấy xe máy nên giảm tốc chờ xe máy vượt qua rồi mới chuyển làn.":
    "운전자는 방향지시등을 켜고, 거울을 보고, 고개를 돌려 사각지대를 확인한다. 오토바이를 보고 속도를 줄여 먼저 보낸 뒤 차로를 바꾼다.",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 자동차의 왼쪽이나 오른쪽 뒤 모서리 가까이에 있습니다. 운전자는 거울을 충분히 확인하지 않고 차로를 바꿉니다. 위험의 원인은 대형차 옆쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “자동차가 거울을 한 번만 보고 차로를 바꾸다가 옆 뒤쪽 오토바이를 놓치기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô đổi làn; xe máy hoặc xe đạp điện chạy ở góc sau hai bên.": "차로를 바꾸는 자동차, 양쪽 뒤 모서리에서 달리는 오토바이나 전기자전거.",
  "Đường nhiều làn cùng chiều, không có vật cản tĩnh.": "같은 방향으로 여러 차로가 있고 고정된 장애물이 없는 도로.",
  "Ô tô chuyển làn; xe máy đang chạy sát góc sau bên trái hoặc phải; các xe ở làn bên.":
    "차로를 바꾸는 자동차, 왼쪽이나 오른쪽 뒤 모서리 가까이 달리는 오토바이, 옆 차로의 차들.",
  "Giả định: Trung bình, tốc độ khác nhau giữa các làn là nguyên nhân xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 차로마다 속도가 달라 충돌 위험이 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Vạch phân làn và R.412 nếu có; P.127 theo tuyến; không cần biển cảnh báo riêng.":
    "어울릴 수 있는 표지: 있다면 차로 구분선과 R.412. P.127은 도로에 따라 다릅니다. 별도의 주의표지는 필요 없습니다.",
  "Gương có thể bỏ sót xe ở góc sau; người lái ô tô phải kiểm tra trực tiếp điểm mù, người đi xe máy tránh lưu lại ở vị trí này. Phương án an toàn đề xuất: Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "거울은 뒤 모서리의 차량을 놓칠 수 있습니다. 자동차 운전자는 사각지대를 직접 확인하고, 오토바이 운전자는 이 자리에 머무르지 않아야 합니다. 제안하는 안전한 방법: 거울과 양쪽 사각지대를 확인하고 먼저 신호를 켜세요. 공간이 충분할 때 한 차로씩 옮기고, 다른 차를 밀어붙이지 마세요.",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào.":
    "트럭이 교차로에서 우회전하려 합니다. 자전거가 회전하는 안쪽에 바짝 붙어 있어 뒷바퀴에 말려들 위험이 있습니다.",
  "Khi xe tải rẽ phải, bánh sau đi lẹm vào phía trong góc cua hơn bánh trước, và hông phải xe là chỗ tài xế khó thấy. Xe đạp chờ sát phía trong nằm đúng đường quét của bánh sau. Dừng phía sau xe tải và chờ xe rẽ xong thì xe đạp ở ngoài quỹ đạo đó.":
    "트럭이 우회전하면 뒷바퀴는 앞바퀴보다 더 안쪽으로 지나가고, 오른쪽 옆은 운전자가 보기 어려운 곳입니다. 안쪽에 바짝 붙어 기다리는 자전거는 뒷바퀴가 쓸고 가는 길 위에 있습니다. 트럭 뒤에 멈춰 회전이 끝나기를 기다리면 그 궤적 밖에 있게 됩니다.",
  "Xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải.": "자전거나 오토바이가 우회전하는 트럭 안쪽으로 끼어들기.",
  "Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "회전하는 안쪽이나 뒷바퀴가 쓸고 가는 길에 들어가지 마세요. 트럭 뒤에 멈추고, 회전이 끝난 뒤에 움직이세요.",
  "Xe đạp đi thẳng sát mép phải, cạnh hông xe tải; xe tải rẽ phải, bánh sau cắt vào trong cua.":
    "자전거가 오른쪽 가장자리에서 트럭 옆으로 직진한다. 트럭이 우회전하고 뒷바퀴가 안쪽으로 파고든다.",
  "Xe đạp dừng lại phía sau xe tải khi thấy xi nhan rẽ phải, đợi xe tải rẽ xong mới đi tiếp.":
    "자전거는 우회전 신호를 보고 트럭 뒤에 멈춰, 트럭이 다 돌고 난 뒤에 계속 간다.",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "트럭이 교차로에서 우회전하려 합니다. 자전거가 회전하는 안쪽에 바짝 붙어 있어 뒷바퀴에 말려들 위험이 있습니다. 위험의 원인은 대형차 옆쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “자전거나 오토바이가 우회전하는 트럭 안쪽으로 끼어들기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe đạp, xe máy đi sát phía trong xe tải rẽ phải.": "우회전하는 트럭 안쪽에 바짝 붙어 달리는 자전거와 오토바이.",
  "Ngã tư có góc cua hẹp, xe tải phải đánh lái rộng.": "모퉁이가 좁아 트럭이 크게 돌아야 하는 교차로.",
  "Xe tải thùng hoặc đầu kéo đang rẽ; xe đạp ở sát góc trong; người đi đường gần giao lộ.":
    "회전하는 화물 트럭이나 트랙터, 안쪽 모퉁이에 있는 자전거, 교차로 근처의 도로 이용자.",
  "Giả định: Giờ đông xe hai bánh làm tăng khả năng xe nằm cạnh bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 두 바퀴 차가 많은 시간에는 뒷바퀴 옆에 차가 있을 가능성이 커집니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu rẽ, vạch dừng và phân làn theo hiện trường; không cần thêm biển giả.":
    "어울릴 수 있는 표지: 현장에 맞는 회전 신호등, 정지선, 차로 표시. 가짜 표지를 더할 필요는 없습니다.",
  "Bánh sau cắt góc cua khác đường đi bánh trước; xe đạp phải chờ xe tải rẽ xong, không chen vào khoảng hẹp bên phải. Phương án an toàn đề xuất: Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "뒷바퀴는 앞바퀴와 다른 길로 모퉁이를 지나갑니다. 자전거는 트럭이 다 돌 때까지 기다리고, 오른쪽 좁은 공간으로 끼어들지 마세요. 제안하는 안전한 방법: 회전하는 안쪽이나 뒷바퀴가 쓸고 가는 길에 들어가지 마세요. 트럭 뒤에 멈추고, 회전이 끝난 뒤에 움직이세요.",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn.":
    "오토바이가 인도 가까이에서 버스 오른쪽으로 앞지르려 합니다. 버스가 정류장에 붙거나 우회전하면 안전한 공간이 사라집니다.",
  "Khi xe buýt tấp vào trạm hoặc rẽ phải, khoảng trống giữa xe buýt và vỉa hè hẹp dần. Xe máy đi trong khe đó nằm sát hông phải, nơi tài xế xe buýt khó thấy. Giảm tốc, ở phía sau xe buýt và chờ xe đón trả khách xong thì không bị kẹp vào lề.":
    "버스가 정류장에 붙거나 우회전하면 버스와 인도 사이가 점점 좁아집니다. 그 틈에 있는 오토바이는 오른쪽 바로 옆에 있어 버스 운전자가 보기 어렵습니다. 속도를 줄여 버스 뒤에 머물고 승객이 다 타고 내리기를 기다리면 길가에 끼이지 않습니다.",
  "Vượt sát mép phải xe buýt khi xe đang tấp trạm.": "정류장에 붙고 있는 버스의 오른쪽을 바짝 붙어 앞지르기.",
  "Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "버스와 인도 사이로 끼어들지 마세요. 속도를 줄이고 거리를 두며, 승객이 다 타고 내리기를 기다리세요.",
  "Xe máy lách lên bên phải xe buýt sát vỉa hè; xe buýt tấp vào trạm, khe hở khép lại.":
    "오토바이가 인도 쪽에서 버스 오른쪽으로 비집고 들어간다. 버스가 정류장에 붙으면서 틈이 닫힌다.",
  "Xe máy giữ khoảng cách sau xe buýt, đợi xe dừng hẳn rồi vượt bên trái khi phía trước và ngược chiều an toàn.":
    "오토바이는 버스 뒤에서 거리를 두고, 완전히 멈추기를 기다린 뒤, 앞쪽과 맞은편이 안전할 때 왼쪽으로 앞지른다.",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát mép phải xe buýt khi xe đang tấp trạm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 인도 가까이에서 버스 오른쪽으로 앞지르려 합니다. 버스가 정류장에 붙거나 우회전하면 안전한 공간이 사라집니다. 위험의 원인은 대형차 옆쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “정류장에 붙고 있는 버스의 오른쪽을 바짝 붙어 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/xe đạp điện đi bên phải xe buýt ở sát lề.": "버스 오른쪽 길가에 붙어 달리는 오토바이나 전기자전거.",
  "Làn xe buýt hoặc tuyến phố có trạm dừng ven vỉa hè.": "버스 차로 또는 인도 옆에 정류장이 있는 거리.",
  "Xe buýt chuẩn bị tấp bến; xe máy đi lọt giữa xe và vỉa hè; hành khách đang chờ.":
    "정류장에 붙으려는 버스, 버스와 인도 사이를 달리는 오토바이, 기다리는 승객.",
  "Giả định: Mật độ trung bình quanh trạm, có người đi bộ lên xuống liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 정류장 주위는 보통 교통량이며, 타고 내리는 보행자가 계속 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch kẻ bến nếu có; không đặt giả biển khác.":
    "어울릴 수 있는 표지: 버스 정류장 표지, 있다면 정류장 노면 표시. 다른 가짜 표지는 두지 마세요.",
  "Khoảng hở bên phải bị thu hẹp khi xe buýt áp lề; giữ sau xe, không chen giữa thân xe lớn và vỉa hè. Phương án an toàn đề xuất: Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "버스가 길가로 붙으면 오른쪽 틈이 좁아집니다. 버스 뒤에 머물고, 큰 차와 인도 사이로 끼어들지 마세요. 제안하는 안전한 방법: 버스와 인도 사이로 끼어들지 마세요. 속도를 줄이고 거리를 두며, 승객이 다 타고 내리기를 기다리세요.",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn.":
    "오토바이가 두 트럭 사이의 좁은 틈에서 달립니다. 차로를 바꿀 때 두 운전자 모두 오토바이의 위치를 알기 어렵습니다.",
  "Xe máy chạy giữa hai xe tải nằm trong vùng hông của cả hai tài xế, nên không ai theo dõi được vị trí của nó. Khi một xe dịch làn, khe hẹp khép lại, và tăng tốc chỉ làm xe máy kẹt sâu hơn. Giảm tốc để tụt ra phía sau thì cả hai tài xế thấy được xe máy qua gương.":
    "두 트럭 사이를 달리는 오토바이는 두 운전자 모두의 옆쪽 사각지대에 있어, 아무도 위치를 알 수 없습니다. 한 대가 옆으로 옮기면 틈이 닫히고, 속도를 높이면 더 깊이 끼일 뿐입니다. 속도를 줄여 뒤로 빠지면 두 운전자 모두 거울로 오토바이를 볼 수 있습니다.",
  "Đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn.": "두 큰 차 사이를 달리다가 한 대가 옆으로 옮기기 시작할 때 속도 높이기.",
  "Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "속도를 줄이고 안전거리를 만들어 틈에서 빠져나오세요. 두 큰 차 사이로 끼어들지 마세요.",
  "Bạn muốn rẽ trái ở ngã tư nên tăng tốc chạy trên vạch, len vào khe giữa đuôi xe tải và hông trái ô tô; ô tô xi nhan trái nhập làn mà không thấy bạn.":
    "나는 교차로에서 좌회전하려고 속도를 높여 차선 위를 달리며, 트럭 뒷부분과 자동차 왼쪽 사이 틈으로 끼어든다. 자동차는 왼쪽 방향지시등을 켜고 차로로 들어오지만 나를 보지 못한다.",
  "Bạn giảm tốc ở làn xe máy, chờ ô tô nhập làn xong mới xi nhan sang làn trái phía sau, dừng chờ đèn rồi rẽ trái theo sau ô tô.":
    "나는 오토바이 차로에서 속도를 줄이고, 자동차가 다 들어간 뒤 방향지시등을 켜고 그 뒤 왼쪽 차로로 옮긴다. 신호에서 멈췄다가 자동차를 따라 좌회전한다.",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 두 트럭 사이의 좁은 틈에서 달립니다. 차로를 바꿀 때 두 운전자 모두 오토바이의 위치를 알기 어렵습니다. 위험의 원인은 대형차 옆쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “두 큰 차 사이를 달리다가 한 대가 옆으로 옮기기 시작할 때 속도 높이기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy ở giữa hai xe tải, xe khách hoặc container.": "두 트럭, 대형버스 또는 컨테이너 트럭 사이의 오토바이.",
  "Đường có nhiều làn cùng chiều, phương tiện lớn di chuyển song song.": "같은 방향으로 여러 차로가 있고 큰 차들이 나란히 달리는 도로.",
  "Hai xe tải ở hai phía; một xe máy bị kẹp ở khe giữa; lái xe lớn hai bên.": "양쪽의 트럭 두 대, 가운데 틈에 끼인 오토바이 한 대, 양쪽 큰 차의 운전자.",
  "Giả định: Giờ cao điểm công nghiệp, tốc độ có thể không cao nhưng không gian ngang rất nhỏ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 산업 지역의 붐비는 시간. 속도는 높지 않을 수 있지만 옆 공간이 매우 좁습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Vạch chia làn và biển phân làn tại tuyến có bố trí; không có biển điểm mù riêng.":
    "어울릴 수 있는 표지: 설치된 도로에서는 차로 구분선과 차로 표지. 사각지대 전용 표지는 없습니다.",
  "Hai vùng mù chồng lên nhau làm xe máy không còn đường thoát; giảm tốc để ra khỏi khe hẹp an toàn, không tăng tốc chen giữa. Phương án an toàn đề xuất: Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "두 사각지대가 겹쳐 오토바이가 빠져나갈 길이 없습니다. 속도를 줄여 안전하게 틈에서 나오고, 속도를 높여 끼어들지 마세요. 제안하는 안전한 방법: 속도를 줄이고 안전거리를 만들어 틈에서 빠져나오세요. 두 큰 차 사이로 끼어들지 마세요.",
  "Xe máy đi vào vòng đỏ sát bên phải rơ-moóc container khi đầu kéo đỏ đến góc rẽ.":
    "빨간 트랙터가 회전 지점에 이르렀을 때, 오토바이가 컨테이너 트레일러 오른쪽 바로 옆 빨간 원 안으로 들어간다.",
  "Thân container che xe máy đang đi sát bên phải, ngay phía trong góc rẽ.": "컨테이너 차체가 오른쪽에 바짝 붙어 회전하는 안쪽을 달리는 오토바이를 가린다.",
  "Xe máy đi trong vòng đỏ chếch sau góc phải của ô tô xanh đang đi gần vạch chia làn.":
    "차선 가까이 달리는 파란 차의 오른쪽 모서리 비스듬히 뒤, 빨간 원 안에서 오토바이가 달린다.",
  "Xe máy ở góc sau phải dễ lọt khỏi tầm quan sát của tài xế khi ô tô sắp rẽ.":
    "자동차가 회전하려 할 때 오른쪽 뒤 모서리의 오토바이는 운전자의 시야에서 벗어나기 쉽다.",
  "Người đi xe đạp áp sát bên phải xe tải trắng ở góc giao lộ có dải cỏ.": "잔디가 있는 교차로 모퉁이에서 자전거를 탄 사람이 흰 트럭 오른쪽에 바짝 붙어 있다.",
  "Hông xe tải che người đi xe đạp ở phía trong hướng rẽ phải.": "트럭 옆면이 우회전하는 안쪽에 있는 자전거 탄 사람을 가린다.",
  "Xe máy ở giữa hông xe buýt màu vàng và vỉa hè, phía trước có biển bến xe buýt.":
    "오토바이가 노란 버스 옆면과 인도 사이에 있고, 앞에 버스 정류장 표지가 있다.",
  "Người đi xe máy lọt vào vùng mù bên phải khi xe buýt đang tấp vào bến.": "버스가 정류장에 붙을 때 오토바이 운전자가 오른쪽 사각지대에 들어가 있다.",
  "Xe máy đi cạnh ô tô xanh đang áp sang, với một xe tải thùng ở phía trước làn trái.":
    "옆으로 붙어 오는 파란 차 옆에 오토바이가 있고, 왼쪽 차로 앞에는 화물 트럭이 있다.",
  "Xe máy ở sát ô tô đang đổi làn nên tài xế khó theo dõi vị trí xe nhỏ.":
    "오토바이가 차로를 바꾸는 자동차에 너무 가까워 운전자가 작은 차의 위치를 알기 어렵다.",
};
export default dict;
