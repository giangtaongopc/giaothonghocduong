// Từ điển Thoát Điểm Mù – nhóm 10 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn.":
    "자동차가 방향을 바꿀 때 앞유리와 옆 창문 사이의 A필러가 한동안 보행자를 가릴 수 있습니다. 운전자가 보는 위치를 옮기지 않으면 늦게 발견합니다.",
  "Cột A, phần khung giữa kính trước và kính bên, đủ rộng để che một người đi bộ khi ô tô đang rẽ. Người đi bộ và cột A cùng dịch chuyển nên họ có thể bị che suốt vài giây. Nghiêng đầu nhìn quanh cột A và giảm tốc giúp tài xế thấy người qua đường kịp nhường.":
    "A필러는 앞유리와 옆 창문 사이의 차체 기둥으로, 차가 회전할 때 보행자 한 명을 가릴 만큼 넓습니다. 보행자와 A필러가 함께 움직여 몇 초 동안 계속 가려질 수 있습니다. 몸을 기울여 A필러 주위를 살피고 속도를 줄이면 건너는 사람을 제때 보고 양보할 수 있습니다.",
  "Chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A.": "회전할 때 앞만 보다가 A필러 뒤의 보행자를 놓치기.",
  "Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "안전하게 보는 위치를 옮겨 A필러 양쪽을 확인하세요. 속도를 줄이고 건너는 사람에게 양보하세요.",
  "Bạn rẽ trái, mắt chỉ nhìn thẳng theo hướng đầu xe. Cột A – thanh đứng giữa kính trước và kính cửa – che đúng người đang đi trên vạch. Xe và người tiến cùng nhịp nên người nằm mãi sau cột A, bạn không hề thấy. Tới sát người mới ló ra khỏi cột thì đã không còn kịp phanh.":
    "나는 좌회전하면서 차가 향하는 쪽만 본다. A필러, 곧 앞유리와 문 창문 사이의 기둥이 횡단보도를 걷는 사람을 정확히 가린다. 차와 사람이 같은 박자로 움직여 그 사람은 계속 A필러 뒤에 있고, 나는 전혀 보지 못한다. 바로 앞에서 기둥 뒤로 나왔을 때는 이미 브레이크가 늦다.",
  "Vừa rẽ chậm, bạn vừa nghiêng người nhìn cả hai phía cột A nên thấy người đang sang đường. Bạn dừng trước vạch, chờ người đi qua hẳn đầu xe rồi mới đi tiếp.":
    "천천히 돌면서 몸을 기울여 A필러 양쪽을 살폈기 때문에 건너는 사람을 본다. 나는 횡단보도 앞에 멈춰, 그 사람이 차 앞을 완전히 지나간 뒤에 계속 간다.",
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn. Cơ chế nguy hiểm là điểm mù cột a: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 방향을 바꿀 때 앞유리와 옆 창문 사이의 A필러가 한동안 보행자를 가릴 수 있습니다. 운전자가 보는 위치를 옮기지 않으면 늦게 발견합니다. 위험의 원인은 A필러 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “회전할 때 앞만 보다가 A필러 뒤의 보행자를 놓치기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô rẽ; người đi bộ hoặc người đạp xe đi vào vùng cột A.": "회전하는 자동차, A필러 구역으로 들어가는 보행자나 자전거 탄 사람.",
  "Đường phố có giao lộ và vạch qua đường, ô tô đang rẽ trái hoặc phải.": "교차로와 횡단보도가 있는 거리에서 자동차가 좌회전이나 우회전을 하고 있습니다.",
  "Ô tô có cột A kính trước; người đi bộ tại lối sang; người điều khiển ô tô.": "앞유리에 A필러가 있는 자동차, 건너는 곳의 보행자, 자동차 운전자.",
  "Giả định: Trung bình, ngay cả một người đi bộ cũng có thể khuất đúng khoảnh khắc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 보행자가 한 명뿐이어도 바로 그 순간에 가려질 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.224, I.423 và vạch sang đường ở nơi được bố trí; không phải biển cột A.":
    "어울릴 수 있는 표지: 설치된 곳에서는 W.224, I.423와 횡단보도. A필러 표지라는 것은 없습니다.",
  "Cột A di chuyển theo góc quay xe, có thể che liên tục một người cùng vận tốc tương đối; người lái cần dịch góc nhìn kiểm tra. Phương án an toàn đề xuất: Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "A필러는 차가 도는 각도에 따라 움직여, 상대 속도가 같은 사람을 계속 가릴 수 있습니다. 운전자는 보는 위치를 옮겨 확인해야 합니다. 제안하는 안전한 방법: 안전하게 보는 위치를 옮겨 A필러 양쪽을 확인하세요. 속도를 줄이고 건너는 사람에게 양보하세요.",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng.":
    "높이 쌓은 짐이나 부피 큰 물건이 뒷유리를 가려, 후진하거나 방향을 바꿀 때 뒤쪽을 보기 어렵습니다.",
  "Hành lý chất cao che kín kính sau, nên gương trong xe chỉ còn thấy đồ đạc. Khi lùi hay chuyển hướng, tài xế không thấy người và xe phía sau. Xếp lại hành lý cho thoáng kính, dùng gương hai bên và nhờ người hỗ trợ khi lùi thì phía sau không còn là vùng mù.":
    "높이 쌓은 짐이 뒷유리를 완전히 가려 실내 거울에는 짐만 보입니다. 후진하거나 방향을 바꿀 때 운전자는 뒤쪽의 사람과 차를 볼 수 없습니다. 유리가 드러나게 짐을 다시 정리하고, 양쪽 거울을 쓰고, 후진할 때 도움을 받으면 뒤쪽은 더는 사각지대가 아닙니다.",
  "Chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường.": "짐으로 뒷유리를 모두 가리고 평소처럼 운전하기.",
  "Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "시야가 확보되게 짐을 다시 정리하세요. 거울을 확인하고 잘 살피며, 필요하면 후진할 때 도움을 받으세요.",
  "Nhà bạn đi chơi xa, ghé trạm dừng nghỉ. Vali chất kín kính sau nên gương giữa chỉ thấy vali, vậy mà bạn không nhìn kỹ hai gương ngoài, cứ lùi ngay vào ô đỗ. Một người từ nhà hàng đi ra, vòng sau đuôi xe để tới xe của mình. Bạn không hề thấy, đuôi xe chạm vào người đó.":
    "가족이 멀리 놀러 가다가 휴게소에 들른다. 여행 가방이 뒷유리를 막아 실내 거울에는 가방만 보이는데도, 나는 양쪽 바깥 거울을 자세히 보지 않고 바로 주차 칸으로 후진한다. 식당에서 나온 사람이 자기 차로 가려고 내 차 뒤를 돌아간다. 나는 전혀 보지 못하고 차 뒷부분이 그 사람에게 닿는다.",
  "Trước chuyến đi, vali đã được xếp thấp hơn mép kính nên bạn nhìn được phía sau. Bạn nhìn đủ các gương và kính sau rồi mới lùi thật chậm. Thấy người đang vòng sau đuôi xe, bạn dừng lại nhường; người đó tới xe của mình rồi, bạn mới lùi tiếp vào ô.":
    "떠나기 전에 가방을 유리 끝보다 낮게 실어서 뒤쪽이 보인다. 나는 모든 거울과 뒷유리를 본 뒤 아주 천천히 후진한다. 차 뒤를 돌아가는 사람을 보고 멈춰 양보하고, 그 사람이 자기 차에 이른 뒤 칸으로 계속 후진한다.",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng. Cơ chế nguy hiểm là giới hạn quan sát kính sau: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "높이 쌓은 짐이나 부피 큰 물건이 뒷유리를 가려, 후진하거나 방향을 바꿀 때 뒤쪽을 보기 어렵습니다. 위험의 원인은 뒷유리로 볼 수 있는 범위의 한계입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “짐으로 뒷유리를 모두 가리고 평소처럼 운전하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô chất đầy hành lý phía sau, người/xe nằm sau xe khi lùi.": "뒤에 짐을 가득 실은 자동차, 후진할 때 뒤에 있는 사람이나 차.",
  "Bãi đỗ, đường nội bộ hoặc trước cổng nhà nơi ô tô chuẩn bị lùi.": "주차장, 구내 도로, 집 앞에서 자동차가 후진하려 합니다.",
  "Ô tô có hành lý che kín kính sau; người đi bộ/xe đạp phía sau.": "짐이 뒷유리를 막은 자동차, 뒤쪽의 보행자나 자전거.",
  "Giả định: Lưu lượng thấp, nguy hiểm khi lùi tại nơi có người qua lại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 교통량은 적지만, 사람이 다니는 곳에서 후진하면 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Không cần biển đường bộ; nội quy bãi đỗ nếu có.": "어울릴 수 있는 표지: 도로 표지는 필요 없습니다. 있다면 주차장 규칙.",
  "Không được chất hành lý cản kính hậu; trước thao tác lùi cần dọn tầm nhìn, kiểm tra trực tiếp khu vực sau xe. Phương án an toàn đề xuất: Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "뒷유리를 막게 짐을 쌓으면 안 됩니다. 후진하기 전에 시야를 확보하고 차 뒤쪽을 직접 확인하세요. 제안하는 안전한 방법: 시야가 확보되게 짐을 다시 정리하세요. 거울을 확인하고 잘 살피며, 필요하면 후진할 때 도움을 받으세요.",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn.":
    "오토바이 거울이 운전자의 어깨만 보이거나 너무 먼 쪽을 향해 있어, 차로를 바꿀 때 보이지 않는 구역이 생깁니다.",
  "Gương lệch chỉ thấy vai người lái hoặc nhìn quá xa, bỏ trống đúng khoảng phía sau có xe đang vượt. Người lái nhìn gương thấy trống nên chuyển làn. Chỉnh gương trước khi đi và ngoảnh đầu kiểm tra trước khi chuyển làn thì xe đang vượt hiện ra kịp.":
    "틀어진 거울은 운전자의 어깨나 너무 먼 곳만 비춰, 뒤에서 앞지르는 차가 있는 바로 그 구간이 빠집니다. 운전자는 거울이 비어 보여 차로를 바꿉니다. 타기 전에 거울을 맞추고 차로를 바꾸기 전에 고개를 돌려 확인하면 앞지르는 차가 제때 보입니다.",
  "Để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn.": "오토바이 거울이 틀어진 채 거울만 보고 차로 바꾸기.",
  "Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "떠나기 전에 거울을 맞추세요. 앞뒤와 사각지대를 살피고, 신호를 켜고, 안전할 때 방향을 바꾸세요.",
  "Gương trái lệch ra ngoài, chỉ thấy nhà bên đường. Tới sau xe đạp chạy chậm, bạn liếc gương thấy trống nên xi nhan rồi sang làn ngay. Ô tô đang chạy tới ở làn bên trái – bạn sang đúng trước đầu xe.":
    "왼쪽 거울이 바깥으로 틀어져 길가 집만 보인다. 천천히 가는 자전거 뒤에 이르러, 나는 거울을 힐끗 보고 비었다고 생각해 신호를 켜고 바로 차로를 바꾼다. 왼쪽 차로로 자동차가 달려오고 있다. 나는 바로 그 앞으로 들어간다.",
  "Trước khi đi, bạn chỉnh gương cho thấy làn đường phía sau. Tới sau xe đạp, nhìn gương thấy ô tô đang tới nên bạn giảm tốc, chờ ô tô qua. Quay đầu nhìn lại chỗ gương không thấy, xi nhan, rồi mới sang làn vượt xe đạp.":
    "떠나기 전에 뒤쪽 차로가 보이게 거울을 맞춘다. 자전거 뒤에 이르러 거울로 자동차가 오는 것을 보고, 속도를 줄여 지나가기를 기다린다. 거울에 보이지 않는 곳을 고개 돌려 살피고, 방향지시등을 켠 뒤 차로를 바꿔 자전거를 앞지른다.",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn. Cơ chế nguy hiểm là gương chỉnh sai / góc mù: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이 거울이 운전자의 어깨만 보이거나 너무 먼 쪽을 향해 있어, 차로를 바꿀 때 보이지 않는 구역이 생깁니다. 위험의 원인은 잘못 맞춘 거울과 그로 인한 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “오토바이 거울이 틀어진 채 거울만 보고 차로 바꾸기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy có gương hậu chỉnh sai, bỏ sót ô tô đang vượt.": "거울을 잘못 맞춰 앞지르는 자동차를 놓치는 오토바이.",
  "Đường nhiều làn cùng chiều, xe máy dự định đổi vị trí làn.": "같은 방향으로 여러 차로가 있는 도로에서 오토바이가 차로를 바꾸려 합니다.",
  "Xe máy người chơi; ô tô từ phía sau bên trái; gương chiếu hậu lệch góc.": "플레이어의 오토바이, 왼쪽 뒤에서 오는 자동차, 각도가 틀어진 거울.",
  "Giả định: Trung bình, ô tô phía sau đi nhanh hơn xe máy. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 뒤쪽 자동차가 오토바이보다 빠릅니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Vạch phân làn và P.127 theo tuyến; không có biển cảnh báo gương chỉnh sai.":
    "어울릴 수 있는 표지: 차로 구분선과 P.127은 도로에 따릅니다. 잘못 맞춘 거울을 알리는 표지는 없습니다.",
  "Bài kiểm tra đúng sai về góc gương và ngoảnh kiểm tra; gương chỉ thấy vai người lái không phản ánh đủ vùng đường phía sau. Phương án an toàn đề xuất: Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "거울 각도와 고개 돌려 확인하기에 관한 맞고 틀림 문제. 운전자 어깨만 보이는 거울은 뒤쪽 도로를 충분히 보여 주지 못합니다. 제안하는 안전한 방법: 떠나기 전에 거울을 맞추세요. 앞뒤와 사각지대를 살피고, 신호를 켜고, 안전할 때 방향을 바꾸세요.",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển.":
    "오토바이에 높거나 넓게 묶은 짐이 거울과 운전자의 시야를 막습니다.",
  "Hàng buộc cao, rộng che gương chiếu hậu và một phần tầm nhìn hai bên của người lái. Người khác cũng khó thấy đèn xi nhan của xe. Sắp xếp, buộc lại hàng cho gọn trước khi chạy thì người lái nhìn được và người khác thấy được tín hiệu.":
    "높고 넓게 묶은 짐이 거울과 운전자의 양옆 시야 일부를 가립니다. 다른 사람도 이 차의 방향지시등을 보기 어렵습니다. 달리기 전에 짐을 가지런히 정리해 다시 묶으면 운전자는 잘 보고 다른 사람은 신호를 볼 수 있습니다.",
  "Chở hàng che mắt người lái hoặc che gương, đèn tín hiệu.": "운전자의 눈이나 거울, 신호등을 가리는 짐 싣기.",
  "Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "시야와 등을 가리거나 균형을 잃지 않게 짐을 다시 정리해 고정하세요. 안전이 확실하지 않으면 출발하지 마세요.",
  "Kiện hàng buộc cao quá đầu, rộng ra hai bên, che kín cả hai gương và đèn phía sau. Bạn bật xi nhan rồi cho xe rời lề đường luôn. Bạn không thấy xe máy đang chạy tới phía sau, người đi xe đó cũng không thấy xi nhan của bạn nên phanh không kịp.":
    "짐이 머리보다 높고 양옆으로 넓게 묶여 두 거울과 뒤쪽 등을 완전히 가린다. 나는 방향지시등을 켜고 바로 길가를 떠난다. 뒤에서 오는 오토바이를 보지 못하고, 그 운전자도 내 신호를 보지 못해 브레이크가 늦는다.",
  "Trước khi đi, bạn xếp lại hàng cho gọn và buộc chắc: hai gương thoáng, đèn sau không bị che. Lên xe, bạn bật xi nhan, nhìn gương rồi quay đầu nhìn phía sau, thấy xe máy đang tới nên chờ xe đó qua hẳn mới từ từ ra làn.":
    "떠나기 전에 짐을 가지런히 다시 쌓고 단단히 묶어 두 거울이 트이고 뒤쪽 등도 가려지지 않는다. 올라타서 방향지시등을 켜고, 거울을 보고 고개를 돌려 뒤를 살핀다. 오토바이가 오는 것을 보고 다 지나간 뒤 천천히 차로로 나간다.",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển. Cơ chế nguy hiểm là hàng hóa che tầm nhìn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chở hàng che mắt người lái hoặc che gương, đèn tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이에 높거나 넓게 묶은 짐이 거울과 운전자의 시야를 막습니다. 위험의 원인은 짐이 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “운전자의 눈이나 거울, 신호등을 가리는 짐 싣기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy chở hàng cồng kềnh; xe chạy phía sau khó được quan sát.": "부피 큰 짐을 실은 오토바이. 뒤에서 달리는 차를 보기 어렵습니다.",
  "Đường dân sinh hoặc tuyến giao hàng có xe hai bánh chở kiện hàng rộng.": "생활도로나 배달 길에서 두 바퀴 차가 넓은 짐을 싣고 다닙니다.",
  "Xe máy chở thùng hàng cao/rộng; ô tô hoặc xe máy đi phía sau.": "높거나 넓은 상자를 실은 오토바이, 뒤에서 달리는 자동차나 오토바이.",
  "Giả định: Giờ giao hàng mật độ trung bình, khó nhìn gương ngay khi xe còn đi thẳng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 배달 시간에는 보통 교통량. 곧게 갈 때조차 거울을 보기 어렵습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển hạn chế tải trọng/kích thước nếu có; trọng tâm là xếp hàng an toàn.":
    "어울릴 수 있는 표지: 있다면 무게나 크기 제한 표지. 핵심은 안전하게 짐 싣기입니다.",
  "Hàng buộc cao che gương và cản điều khiển; chỉnh lại cách chở hoặc từ chối hành trình khi không bảo đảm tầm nhìn. Phương án an toàn đề xuất: Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "높이 묶은 짐은 거울을 가리고 조작을 방해합니다. 싣는 방법을 고치거나, 시야를 확보할 수 없으면 운행하지 마세요. 제안하는 안전한 방법: 시야와 등을 가리거나 균형을 잃지 않게 짐을 다시 정리해 고정하세요. 안전이 확실하지 않으면 출발하지 마세요.",
  "Từ ghế lái nhìn ra, cột dọc kính chắn gần hết người áo xanh trên vạch qua đường.":
    "운전석에서 보면 앞유리 옆 기둥이 횡단보도의 파란 옷 입은 사람을 거의 다 가린다.",
  "Cột A chắn đúng phần kính mà tài xế cần nhìn qua để thấy người đi bộ khi rẽ.": "회전할 때 보행자를 보려면 내다보아야 하는 바로 그 부분을 A필러가 가린다.",
  "Ba kiện hành lý lấp kính hậu ô tô xanh, một người áo xanh đang đứng phía sau xe.":
    "짐 세 개가 파란 차의 뒷유리를 막고, 차 뒤에 파란 옷을 입은 사람이 서 있다.",
  "Hành lý che kín kính hậu nên tài xế khó thấy người đi bộ phía sau.": "짐이 뒷유리를 완전히 가려 운전자가 뒤쪽 보행자를 보기 어렵다.",
  "Góc nhìn từ xe máy với hai gương hậu và một khung nhìn trên cao cho thấy ô tô xanh đang vượt từ phía sau.":
    "두 거울이 있는 오토바이에서 본 시점과, 파란 차가 뒤에서 앞지르는 것을 보여 주는 위에서 본 작은 화면.",
  "Ô tô xanh đang vượt, hiện trong khung nhìn trên cao và nằm ngoài phần đường thấy trong gương xe máy.":
    "앞지르는 파란 차가 위에서 본 화면에 나타나며, 오토바이 거울에 보이는 도로 범위 밖에 있다.",
  "Xe máy chở nhiều thùng giấy sát lề, ngay phía sau là một xe máy khác trong vòng đỏ.":
    "길가에서 종이 상자를 많이 실은 오토바이, 바로 뒤 빨간 원 안에 다른 오토바이가 있다.",
  "Hàng buộc cao phía sau làm người lái khó thấy xe máy từ phía sau đi lên.": "뒤에 높이 묶은 짐 때문에 운전자가 뒤에서 오는 오토바이를 보기 어렵다.",
};
export default dict;
