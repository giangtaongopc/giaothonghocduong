// Từ điển Thoát Điểm Mù – nhóm 3 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước.":
    "오토바이가 높은 트럭 바로 앞에 멈춰 있습니다. 트럭 운전자는 앞 범퍼 가까이에 있는 낮은 차량을 알아차리기 어려울 수 있습니다.",
  "Cabin xe tải rất cao, nên khoảng sát cản trước nằm dưới tầm mắt tài xế. Xe máy dừng ở đó gần như vô hình với người lái xe tải khi đèn chuyển xanh. Lùi về chỗ tài xế nhìn thấy qua kính hoặc gương thì xe tải biết có xe máy trước khi chạy.":
    "트럭 운전석은 매우 높아서 앞 범퍼 바로 앞은 운전자의 시선보다 아래에 있습니다. 초록불이 켜질 때 그곳에 멈춘 오토바이는 트럭 운전자에게 거의 보이지 않습니다. 앞유리나 거울로 보이는 자리까지 물러나면 트럭 운전자가 출발하기 전에 오토바이가 있는 것을 압니다.",
  "Đặt xe máy sát cản trước xe tải đang chờ đèn.": "신호를 기다리는 트럭의 앞 범퍼 바로 앞에 오토바이를 세우기.",
  "Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "트럭 바로 앞에 멈추지 마세요. 운전자가 볼 수 있는 자리에서 거리를 두고 알맞은 신호를 기다리세요.",
  "Xe máy luồn lên đứng sát đầu xe tải; đèn xanh, xe máy chậm nổ máy, tài xế không thấy nên xe tải lăn bánh.":
    "오토바이가 비집고 나가 트럭 바로 앞에 선다. 초록불이 켜졌지만 오토바이의 출발이 늦고, 보지 못한 운전자가 트럭을 움직인다.",
  "Xe máy dừng ở làn bên, lùi về sau ngang cửa cabin, nơi tài xế nhìn thấy qua gương, đợi xe tải đi rồi mới chạy.":
    "오토바이는 옆 차로에서 운전석 문과 나란한 곳까지 물러나, 운전자가 거울로 볼 수 있는 자리에 멈추고, 트럭이 간 뒤에 출발한다.",
  "Khoản này là trách nhiệm của tài xế xe tải khi cho xe chạy. Trong các điều đã đối chiếu của Luật 36 chưa thấy khoản riêng cấm xe máy dừng sát đầu xe tải; đây là lời khuyên an toàn.":
    "이 항은 트럭을 출발시키는 운전자의 책임입니다. 대조한 36호 법의 조항에서는 오토바이가 트럭 바로 앞에 멈추는 것을 금지하는 별도의 항을 아직 찾지 못했습니다. 이것은 안전을 위한 조언입니다.",
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đặt xe máy sát cản trước xe tải đang chờ đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 높은 트럭 바로 앞에 멈춰 있습니다. 트럭 운전자는 앞 범퍼 가까이에 있는 낮은 차량을 알아차리기 어려울 수 있습니다. 위험의 원인은 차량 앞쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “신호를 기다리는 트럭의 앞 범퍼 바로 앞에 오토바이를 세우기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp điện ở sát mũi xe tải hoặc xe buýt cao.": "트럭이나 높은 버스 바로 앞에 있는 오토바이와 전기자전거.",
  "Ngã tư có đèn tín hiệu, các phương tiện xếp hàng chờ cùng chiều.": "신호등이 있는 교차로에서 같은 방향의 차량이 줄지어 기다립니다.",
  "Xe tải thùng cao; một xe máy dừng ngay trước cản xe tải; các xe xếp hàng đèn đỏ.":
    "높은 화물 트럭, 그 범퍼 바로 앞에 멈춘 오토바이, 빨간불에 줄지어 선 차량.",
  "Giả định: Mật độ đông vào giờ cao điểm, khoảng cách xếp hàng ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 출퇴근 시간에 붐비고 줄의 간격이 짧습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu và vạch dừng xe; biển P.127 nếu có, không tự đặt biển về điểm mù.":
    "어울릴 수 있는 표지: 신호등과 정지선, 있다면 P.127. 사각지대에 관한 표지를 임의로 두지 마세요.",
  "Điểm mù ngay trước mũi xe lớn khác điểm mù bên hông; xe máy không được dừng trong khoảng sát cản trước của xe tải. Phương án an toàn đề xuất: Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "큰 차 바로 앞의 사각지대는 옆쪽 사각지대와 다릅니다. 오토바이는 트럭 앞 범퍼 가까이에 멈추면 안 됩니다. 제안하는 안전한 방법: 트럭 바로 앞에 멈추지 마세요. 운전자가 볼 수 있는 자리에서 거리를 두고 알맞은 신호를 기다리세요.",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ.":
    "보행자가 서 있는 버스 바로 앞을 지나갑니다. 버스 운전자나 다른 차량은 갑자기 나타나는 보행자를 보기 어렵습니다.",
  "Xe buýt đang dừng che người đi bộ khỏi xe chạy ở làn bên, còn đầu xe cao che họ khỏi tài xế xe buýt. Băng ngay trước đầu xe, người đi bộ xuất hiện bất ngờ với cả hai xe. Chờ xe buýt đi hoặc ra điểm qua đường thông thoáng thì người đi bộ thấy xe và xe cũng thấy họ.":
    "서 있는 버스가 옆 차로의 차에게서 보행자를 가리고, 높은 앞부분은 버스 운전자에게서도 보행자를 가립니다. 버스 바로 앞을 건너면 두 차 모두에게 갑자기 나타나게 됩니다. 버스가 떠나기를 기다리거나 시야가 트인 건너는 곳으로 가면 보행자도 차를 보고 차도 보행자를 볼 수 있습니다.",
  "Băng qua ngay trước đầu xe buýt sau khi xuống xe.": "버스에서 내린 뒤 버스 바로 앞을 건너기.",
  "Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "안전하게 기다리는 곳에 서세요. 버스 바로 앞이나 뒤로 건너지 말고, 알맞은 건너는 곳으로 가서 양쪽을 잘 보고 안전할 때만 건너세요.",
  "Người đi bộ vòng trước đầu xe buýt sang đường ngay; ô tô làn trái bị thân xe buýt che, thấy người đó khi đã quá gần.":
    "보행자가 버스 앞으로 돌아 바로 길을 건넌다. 왼쪽 차로의 자동차는 버스 차체에 가려, 보행자를 보았을 때 이미 너무 가깝다.",
  "Người đi bộ đứng trên hè chờ xe buýt chạy đi, nhìn rõ hai phía, đợi ô tô qua rồi mới sang đường.":
    "보행자는 인도에서 버스가 떠나기를 기다리고, 양쪽을 잘 살핀 뒤, 자동차가 지나가고 나서 건넌다.",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng qua ngay trước đầu xe buýt sau khi xuống xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "보행자가 서 있는 버스 바로 앞을 지나갑니다. 버스 운전자나 다른 차량은 갑자기 나타나는 보행자를 보기 어렵습니다. 위험의 원인은 차량 앞쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “버스에서 내린 뒤 버스 바로 앞을 건너기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ; xe buýt đưa đón và xe máy/ô tô đi qua.": "보행자, 승객을 태우는 버스, 지나가는 오토바이나 자동차.",
  "Trước cổng trường hoặc điểm dừng xe buýt có lối đi bộ và làn xe kế bên.": "학교 앞이나 버스 정류장으로, 걷는 길과 바로 옆 차로가 있습니다.",
  "Xe buýt dừng đón trả khách; người đi bộ đi sát phía trước; phương tiện ở làn bên.":
    "승객을 태우고 내리려고 멈춘 버스, 바로 앞을 걷는 보행자, 옆 차로의 차량.",
  "Giả định: Tan trường đông người và xe; lưu lượng thay đổi khi xe buýt vừa trả khách. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하교 시간에는 사람과 차가 많습니다. 버스가 승객을 막 내려 준 때에는 흐름이 바뀝니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.225, W.224 và I.423 nếu có lối qua đường; biển bến xe buýt theo bố trí thật.":
    "어울릴 수 있는 표지: 건너는 곳이 있으면 W.225, W.224, I.423. 버스 정류장 표지는 실제 배치에 따릅니다.",
  "Trẻ sát mũi xe buýt có thể khuất đối với tài xế và xe ở làn khác; phải tách hành trình qua đường khỏi khu vực sát đầu xe buýt. Phương án an toàn đề xuất: Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "버스 바로 앞의 아이는 운전자와 다른 차로의 차에게 보이지 않을 수 있습니다. 건너는 길은 버스 바로 앞에서 떨어뜨려야 합니다. 제안하는 안전한 방법: 안전하게 기다리는 곳에 서세요. 버스 바로 앞이나 뒤로 건너지 말고, 알맞은 건너는 곳으로 가서 양쪽을 잘 보고 안전할 때만 건너세요.",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp.":
    "어린아이가 SUV 바로 앞에 서 있거나 앉아 있습니다. 높은 보닛 때문에 직접 볼 수 없는 구역이 생깁니다.",
  "Nắp ca-pô SUV cao che kín khoảng sát mũi xe, nên trẻ nhỏ đứng hay ngồi ở đó không hiện trong tầm nhìn của tài xế. Ngồi trong xe nhìn ra, phía trước trông như trống. Đưa trẻ ra xa và kiểm tra quanh đầu xe trước khi chạy thì không còn ai trong vùng khuất.":
    "SUV의 높은 보닛이 바로 앞을 완전히 가려, 그곳에 서거나 앉은 어린아이는 운전자의 시야에 나타나지 않습니다. 차 안에서 보면 앞이 비어 보입니다. 출발하기 전에 아이를 멀리 데려가고 차 앞쪽 주위를 확인하면 보이지 않는 구역에 아무도 남지 않습니다.",
  "Để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát.": "아이가 SUV 바로 앞에서 놀게 둔 채 출발하기.",
  "Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "아이를 차가 있는 구역에서 데리고 나가세요. 운전자는 출발하기 전에 차 바로 앞을 모두 확인하세요.",
  "Tài xế lên xe, nhìn qua kính thấy sân trống và cho xe tiến; trẻ ngồi sát mũi xe nằm khuất dưới nắp ca-pô.":
    "운전자가 차에 타서 유리창 너머로 빈 마당을 보고 앞으로 간다. 차 바로 앞에 앉은 아이는 보닛 아래에 가려져 있다.",
  "Tài xế đi một vòng quanh xe trước khi lên, thấy trẻ, đưa trẻ vào chỗ an toàn rồi mới cho xe chạy chậm.":
    "운전자는 타기 전에 차 주위를 한 바퀴 돌다가 아이를 보고, 안전한 곳으로 데려다준 뒤 천천히 출발한다.",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "어린아이가 SUV 바로 앞에 서 있거나 앉아 있습니다. 높은 보닛 때문에 직접 볼 수 없는 구역이 생깁니다. 위험의 원인은 차량 앞쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “아이가 SUV 바로 앞에서 놀게 둔 채 출발하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Trẻ đi bộ hoặc chơi gần ô tô SUV, bán tải; tài xế xe lớn là chủ thể quan sát.":
    "SUV나 픽업트럭 가까이에서 걷거나 노는 아이. 살펴야 하는 쪽은 큰 차의 운전자입니다.",
  "Sân gia đình, bãi xe trường học hoặc khu nhà ở có xe thân cao.": "집 마당, 학교 주차장, 차체가 높은 차가 있는 주거 지역.",
  "Một SUV hoặc bán tải chuẩn bị tiến; trẻ đứng sát cản trước; người lái trên ghế cao.":
    "앞으로 가려는 SUV나 픽업트럭, 앞 범퍼 바로 앞에 선 아이, 높은 좌석의 운전자.",
  "Giả định: Lưu lượng phương tiện gần bằng không, nhưng nguy cơ do bố trí không gian và chiều cao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 교통량은 거의 없지만, 공간 배치와 높이 차이 때문에 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Không yêu cầu biển đường bộ; có thể có cảnh báo nội bộ khu vui chơi hoặc bãi xe.":
    "어울릴 수 있는 표지: 도로 표지는 필요하지 않습니다. 놀이터나 주차장에 내부 경고가 있을 수 있습니다.",
  "Nắp ca-pô cao che khu vực sát đầu xe; kiểm tra quanh xe trước khi khởi hành, quản lý trẻ ở khu vực tách biệt đường xe. Phương án an toàn đề xuất: Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "높은 보닛이 차 바로 앞을 가립니다. 출발하기 전에 차 주위를 확인하고, 아이는 차가 다니는 길과 분리된 곳에서 돌보세요. 제안하는 안전한 방법: 아이를 차가 있는 구역에서 데리고 나가세요. 운전자는 출발하기 전에 차 바로 앞을 모두 확인하세요.",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế.":
    "곧 출발할 트럭 앞에서 한 사람이 떨어진 물건을 주우려고 몸을 숙입니다. 운전자의 직접 시선보다 아래에 있습니다.",
  "Người cúi nhặt đồ trước đầu xe tải ở thấp hơn tầm mắt tài xế. Từ cabin cao, tài xế thấy mặt đường phía trước trống và cho xe chạy. Ra hiệu cho tài xế, lùi ra xa và chờ xe đứng yên rồi mới lấy đồ thì tài xế luôn biết có người trước xe.":
    "트럭 앞에서 몸을 숙인 사람은 운전자의 시선보다 낮습니다. 높은 운전석에서는 앞쪽 길이 비어 보여 트럭을 출발시킵니다. 운전자에게 신호하고 멀리 물러나, 트럭이 멈춰 있는 것을 확인한 뒤 물건을 주우면 운전자는 앞에 사람이 있는 것을 늘 압니다.",
  "Cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy.": "곧 움직일 트럭 바로 앞에서 몸을 숙여 물건 줍기.",
  "Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "곧 움직일 차 앞으로 다가가지 마세요. 운전자에게 멈춰 달라고 알리고, 차가 서 있는 것을 확인한 뒤 물건을 주우세요.",
  "Người đi bộ chui ra trước đầu xe tải cúi nhặt đồ; tài xế nhìn gương, thấy đường trống và cho xe chạy.":
    "보행자가 트럭 앞으로 들어가 몸을 숙여 물건을 줍는다. 운전자는 거울을 보고 길이 비었다고 생각해 출발한다.",
  "Người đi bộ đứng trên hè, ra hiệu và đợi xe tải đi hẳn rồi mới nhặt đồ.": "보행자는 인도에 서서 신호하고, 트럭이 완전히 떠난 뒤에 물건을 줍는다.",
  "Khoản về quan sát là trách nhiệm của tài xế xe tải.": "살피기에 관한 항은 트럭 운전자의 책임입니다.",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "곧 출발할 트럭 앞에서 한 사람이 떨어진 물건을 주우려고 몸을 숙입니다. 운전자의 직접 시선보다 아래에 있습니다. 위험의 원인은 차량 앞쪽의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “곧 움직일 트럭 바로 앞에서 몸을 숙여 물건 줍기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ cúi người trước xe tải; tài xế xe tải hoặc container.": "트럭 앞에서 몸을 숙인 보행자, 트럭이나 컨테이너 트럭의 운전자.",
  "Khu bốc hàng, điểm giao nhận, phố có xe tải đỗ chuẩn bị xuất phát.": "짐을 싣는 곳, 물건을 주고받는 곳, 출발하려는 트럭이 서 있는 거리.",
  "Xe tải đang đứng yên; người cúi nhặt vật sát đầu xe; tài xế lên cabin.": "서 있는 트럭, 바로 앞에서 몸을 숙여 물건을 줍는 사람, 운전석에 오르는 운전자.",
  "Giả định: Lưu lượng thưa tại kho nhưng người đi bộ xuất hiện gần đầu xe; khu phố có thể đông. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 창고에는 차가 적지만 트럭 앞 가까이에 보행자가 나타납니다. 거리는 붐빌 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển nội quy kho hoặc vùng cấm đi bộ nếu có; không suy diễn có biển đường bộ.":
    "어울릴 수 있는 표지: 있다면 창고 규칙이나 보행 금지 구역 표시. 도로 표지가 있다고 짐작하지 마세요.",
  "Khi người cúi thấp, vùng mù trước đầu xe lớn tăng lên; phải bảo đảm trước xe hoàn toàn trống trước khi cho xe chuyển bánh. Phương án an toàn đề xuất: Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "사람이 몸을 낮추면 큰 차 앞의 사각지대에 더 쉽게 들어갑니다. 차가 움직이기 전에 앞이 완전히 비어 있는지 확인해야 합니다. 제안하는 안전한 방법: 곧 움직일 차 앞으로 다가가지 마세요. 운전자에게 멈춰 달라고 알리고, 차가 서 있는 것을 확인한 뒤 물건을 주우세요.",
  "Xe máy đỏ nằm trong vòng đỏ ngay trước đầu xe tải trắng tại vạch dừng của giao lộ.": "교차로 정지선에서 흰 트럭 바로 앞 빨간 원 안에 빨간 오토바이가 있다.",
  "Cabin xe tải cao khiến tài xế khó thấy xe máy vừa chen sát ngay trước mũi.":
    "트럭 운전석이 높아서 바로 앞으로 비집고 들어온 오토바이를 운전자가 보기 어렵다.",
  "Người vừa xuống xe đi ra trước xe buýt vàng, trong làn có ô tô xanh đang đi lên.":
    "막 내린 사람이 노란 버스 앞으로 나와, 파란 차가 다가오는 차로에 들어섰다.",
  "Xe buýt đang dừng che người đi bộ khỏi tầm nhìn của ô tô vượt ở làn bên.": "서 있는 버스가 옆 차로로 앞지르는 자동차의 시야에서 보행자를 가린다.",
  "Một trẻ nhỏ ở trong vòng đỏ ngay trước mũi chiếc SUV xám đang ở trong sân.": "마당에 있는 회색 SUV 바로 앞 빨간 원 안에 어린아이가 있다.",
  "Nắp ca-pô cao che phần sân sát mũi xe, đúng chỗ trẻ đang đứng.": "높은 보닛이 차 바로 앞 마당 바닥을 가리는데, 바로 그곳에 아이가 서 있다.",
  "Người áo xanh và một hộp nhỏ nằm trong vòng đỏ ngay trước cabin xe tải trắng.":
    "파란 옷을 입은 사람과 작은 상자가 흰 트럭 운전석 바로 앞 빨간 원 안에 있다.",
  "Chiếc cabin cao làm tài xế khó nhìn thấy người ở sát cản trước.": "높은 운전석 때문에 앞 범퍼 가까이에 있는 사람을 운전자가 보기 어렵다.",
};
export default dict;
