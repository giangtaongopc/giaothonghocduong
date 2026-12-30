// Từ điển Thoát Điểm Mù – nhóm 1 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng.":
    "길가에 주차된 차가 차로 일부를 차지하고 있습니다. 뒤에서 오던 오토바이가 피하려고 갑자기 왼쪽으로 핸들을 꺾는데, 다른 차가 뒤에서 다가오고 있습니다. 방향을 바꿀 때 충돌할 위험이 있습니다.",
  "Ô tô đỗ chiếm một phần làn buộc xe máy phải tránh sang trái. Ô tô phía sau đang đi lên đúng vùng mà người đi xe máy không thấy nếu chỉ nhìn về trước. Giảm tốc, nhìn gương, ngoảnh kiểm tra và bật xi nhan giúp người lái thấy xe sau, còn xe sau biết xe máy sắp tránh.":
    "주차된 차가 차로 일부를 막아 오토바이는 왼쪽으로 피해야 합니다. 뒤차는 앞만 보면 알 수 없는 바로 그 자리로 다가옵니다. 속도를 줄이고, 거울을 보고, 고개를 돌려 확인하고, 방향지시등을 켜면 운전자는 뒤차를 볼 수 있고 뒤차도 오토바이가 피하려는 것을 알 수 있습니다.",
  "Giật lái tránh xe đỗ khi chưa nhìn phía sau.": "뒤를 보지 않고 급하게 핸들을 꺾어 주차된 차를 피하기.",
  "Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "속도를 줄이세요. 앞뒤를 살피고 거울과 사각지대를 확인하세요. 차로를 바꿀 때는 신호를 켜고, 공간이 충분할 때만 피해 가세요.",
  "Xe máy giật lái tránh xe đỗ, không nhìn gương: ô tô ở làn trái đang nằm trong vùng khuất sau trái.":
    "오토바이가 거울을 보지 않고 급히 핸들을 꺾어 주차된 차를 피한다. 왼쪽 차로의 차는 왼쪽 뒤 사각지대에 있다.",
  "Xe máy giảm tốc, dừng sau xe đỗ, nhìn gương và ngoảnh kiểm tra, đợi ô tô qua rồi mới tránh.":
    "오토바이는 속도를 줄여 주차된 차 뒤에 멈추고, 거울을 보고 고개를 돌려 확인한 뒤, 차가 지나가고 나서 피해 간다.",
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: giật lái tránh xe đỗ khi chưa nhìn phía sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "길가에 주차된 차가 차로 일부를 차지하고 있습니다. 뒤에서 오던 오토바이가 피하려고 갑자기 왼쪽으로 핸들을 꺾는데, 다른 차가 뒤에서 다가오고 있습니다. 방향을 바꿀 때 충돌할 위험이 있습니다. 위험의 원인은 주차 차량이 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “뒤를 보지 않고 급하게 핸들을 꺾어 주차된 차를 피하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp và xe đạp điện cần đổi quỹ đạo tránh vật cản; ô tô cũng có nguy cơ tương tự.":
    "오토바이, 자전거, 전기자전거는 장애물을 피하려고 진로를 바꿔야 합니다. 자동차도 비슷한 위험이 있습니다.",
  "Đường đô thị hai chiều có ô tô đỗ sát lề, làn bên trái vẫn có xe cùng chiều đi lên.":
    "길가에 차가 주차된 도시의 양방향 도로이며, 왼쪽 차로로 같은 방향의 차가 계속 옵니다.",
  "Xe máy người chơi; ô tô đỗ sát mép phải; ô tô từ phía sau đang đi lên bên trái.":
    "플레이어의 오토바이, 오른쪽 가장자리에 주차된 차, 뒤에서 왼쪽으로 다가오는 차.",
  "Giả định: Giờ đi làm hoặc tan học, lưu lượng trung bình; chỉ cần một xe phía sau là đủ tạo xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 출퇴근이나 하교 시간, 교통량은 보통. 뒤에 차가 한 대만 있어도 충돌 위험이 생깁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Không cần biển bắt buộc; P.130 hoặc P.131a chỉ đưa vào nếu tuyến đường thực sự cấm dừng/đỗ.":
    "어울릴 수 있는 표지: 반드시 필요한 표지는 없습니다. P.130이나 P.131a는 실제로 주정차가 금지된 도로일 때만 사용합니다.",
  "Đây là xung đột đổi hướng với xe phía sau, không phải xe đỗ trực tiếp che ô tô; phải kiểm tra gương và ngoảnh nhìn vùng khuất bên trái trước khi đánh lái. Phương án an toàn đề xuất: Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "이것은 방향을 바꿀 때 뒤차와 부딪칠 수 있는 상황이며, 주차된 차가 상대 차를 직접 가리는 상황이 아닙니다. 핸들을 꺾기 전에 거울을 보고 고개를 돌려 왼쪽 사각지대를 확인해야 합니다. 제안하는 안전한 방법: 속도를 줄이세요. 앞뒤를 살피고 거울과 사각지대를 확인하세요. 차로를 바꿀 때는 신호를 켜고, 공간이 충분할 때만 피해 가세요.",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất.":
    "보행자가 길가에 주차된 두 차 사이로 빠져나와 차도로 내려섭니다. 주차된 차 때문에 보행자와 다가오는 운전자는 서로를 볼 수 없습니다.",
  "Hai ô tô đỗ che người đi bộ khỏi tầm mắt người lái xe đang tới, và che luôn chiếc xe đó khỏi tầm mắt người đi bộ. Bước ra từ khe xe thì hai bên chỉ thấy nhau khi đã quá gần. Ra chỗ thông thoáng, dừng lại nhìn hai phía rồi mới qua thì hai bên thấy nhau từ xa.":
    "주차된 두 차가 다가오는 운전자에게서 보행자를 가리고, 보행자에게서도 그 차를 가립니다. 차 틈에서 나오면 서로 보았을 때 이미 너무 가깝습니다. 트인 곳으로 가서 멈추고 양쪽을 본 뒤 건너면 멀리서부터 서로를 볼 수 있습니다.",
  "Bước ngay từ khe xe đỗ xuống phần đường có xe chạy.": "주차된 차 틈에서 차가 다니는 도로로 바로 발을 내딛기.",
  "Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "주차된 차 사이로 건너지 마세요. 시야가 트인 곳으로 가서 멈추고 양쪽을 본 뒤, 건널 수 있는 곳에서 안전할 때 건너세요.",
  "Người đi bộ len khe hai xe đỗ rồi bước thẳng xuống đường; người lái xe máy chỉ thấy người đó khi đã quá gần.":
    "보행자가 주차된 두 차의 틈을 지나 곧장 도로로 내려선다. 오토바이 운전자는 이미 너무 가까워졌을 때에야 본다.",
  "Người đi bộ đi tới chỗ thông thoáng, dừng ở mép đường, nhìn hai phía, chờ xe máy qua rồi mới sang.":
    "보행자는 트인 곳까지 가서 길가에 멈추고 양쪽을 살핀 뒤, 오토바이가 지나가고 나서 건넌다.",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bước ngay từ khe xe đỗ xuống phần đường có xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "보행자가 길가에 주차된 두 차 사이로 빠져나와 차도로 내려섭니다. 주차된 차 때문에 보행자와 다가오는 운전자는 서로를 볼 수 없습니다. 위험의 원인은 주차 차량이 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “주차된 차 틈에서 차가 다니는 도로로 바로 발을 내딛기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ, đặc biệt người đi bộ nhỏ tuổi; phương tiện có thể va chạm gồm xe máy, xe đạp điện và ô tô.":
    "보행자, 특히 어린 보행자. 부딪칠 수 있는 차량은 오토바이, 전기자전거, 자동차입니다.",
  "Đường trước cổng trường hoặc đường dân cư có hai ô tô đỗ nối tiếp cùng một lề.": "학교 앞이나 주택가 도로의 같은 쪽에 차 두 대가 앞뒤로 주차되어 있습니다.",
  "Hai ô tô đứng yên; người đi bộ lọt giữa hai xe; xe máy đang tới ngoài làn lưu thông.": "서 있는 차 두 대, 그 사이의 보행자, 차로를 따라 다가오는 오토바이.",
  "Giả định: Tan học hoặc giờ phụ huynh đưa đón thường đông; cũng nguy hiểm khi đường ít xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하교 시간이나 학부모가 데려다주고 데려가는 시간에 보통 붐빕니다. 차가 적을 때도 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.225 gần trường; W.224 hoặc I.423a/b và vạch qua đường tại vị trí có bố trí lối sang đường.":
    "어울릴 수 있는 표지: 학교 근처에는 W.225, 건너는 곳이 있는 자리에는 W.224 또는 I.423a/b와 횡단보도.",
  "Hai bên không thấy nhau cho đến khi trẻ vượt mép đầu hoặc đuôi xe; không được chọn khe giữa hai xe làm lối sang đường. Phương án an toàn đề xuất: Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "아이가 차의 앞이나 뒤 끝을 지날 때까지 서로 보이지 않습니다. 두 차 사이 틈을 건너는 길로 고르면 안 됩니다. 제안하는 안전한 방법: 주차된 차 사이로 건너지 마세요. 시야가 트인 곳으로 가서 멈추고 양쪽을 본 뒤, 건널 수 있는 곳에서 안전할 때 건너세요.",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột.":
    "교차로 모퉁이에 바짝 세운 차가 샛길에서 오는 오토바이의 시야를 가려, 두 차량은 충돌 구역 가까이 와서야 서로를 봅니다.",
  "Ô tô dừng sát góc ngã tư che kín tầm nhìn từ đường nhánh ra đường chính. Người ở đường nhánh không thấy xe trên đường chính, và xe kia cũng không thấy họ. Giảm tốc, dừng ở chỗ nhìn rõ hai phía rồi nhường xe đường chính thì hai xe không gặp nhau giữa giao lộ.":
    "교차로 모퉁이에 바짝 세운 차가 샛길에서 큰길을 보는 시야를 완전히 가립니다. 샛길에서는 큰길의 차가 보이지 않고, 그 차에서도 샛길의 사람이 보이지 않습니다. 속도를 줄이고 양쪽이 잘 보이는 곳에 멈춰 큰길 차에 양보하면 교차로 한가운데서 만나지 않습니다.",
  "Lao khỏi đường nhánh vì nghĩ đường chính đang vắng.": "큰길이 비어 있다고 생각하고 샛길에서 튀어나오기.",
  "Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "양쪽이 잘 보이는 자리까지 속도를 줄여 가고, 필요하면 멈추세요. 우선도로의 차량에 양보한 뒤 교차로에 들어가세요.",
  "Xe máy lao ra khỏi đường nhánh vì tưởng đường chính vắng; ô tô bị xe đỗ ở góc che khuất.":
    "오토바이가 큰길이 비었다고 생각하고 샛길에서 튀어나온다. 자동차는 모퉁이에 주차된 차에 가려져 있다.",
  "Xe máy dừng ở mép đường nhánh, nhích đầu xe tới chỗ nhìn rõ, nhường ô tô trên đường chính rồi mới rẽ.":
    "오토바이는 샛길 끝에 멈추고, 잘 보이는 곳까지 조금씩 앞으로 나가, 큰길의 자동차에 양보한 뒤 회전한다.",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao khỏi đường nhánh vì nghĩ đường chính đang vắng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "교차로 모퉁이에 바짝 세운 차가 샛길에서 오는 오토바이의 시야를 가려, 두 차량은 충돌 구역 가까이 와서야 서로를 봅니다. 위험의 원인은 주차 차량이 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “큰길이 비어 있다고 생각하고 샛길에서 튀어나오기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp điện từ đường nhánh và ô tô/xe máy chạy trên trục chính.": "샛길에서 나오는 오토바이와 전기자전거, 그리고 큰길을 달리는 자동차나 오토바이.",
  "Ngã ba, ngã tư khu dân cư hoặc hẻm thông ra đường chính, xe đỗ ngay gần góc.":
    "주택가의 삼거리와 사거리, 또는 큰길로 이어지는 골목에서 모퉁이 바로 옆에 차가 주차되어 있습니다.",
  "Ô tô đỗ che góc quan sát; xe máy từ đường nhánh; ô tô chạy trên đường chính.":
    "모퉁이 시야를 가리는 주차 차량, 샛길에서 오는 오토바이, 큰길을 달리는 자동차.",
  "Giả định: Trung bình, nhiều chuyến xe nối nhau trên trục chính; đường vắng vẫn không đồng nghĩa an toàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통이며, 큰길에는 차가 잇따라 지나갑니다. 길이 비어 있다고 안전한 것은 아닙니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.207 trên đường ưu tiên; chọn đúng hướng biển, không ghép tùy tiện.":
    "어울릴 수 있는 표지: 우선이 아닌 샛길에 있으면 W.208 또는 R.122, 우선도로에는 W.207. 방향에 맞는 표지를 고르고 함부로 섞지 마세요.",
  "Thiết kế góc nhìn từ đầu hẻm; vị trí quan sát an toàn không được lấn sâu vào quỹ đạo xe trên đường chính. Phương án an toàn đề xuất: Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "골목 어귀에서 본 시점으로 설계합니다. 안전하게 살피는 자리가 큰길 차량의 진로 안으로 깊이 들어가면 안 됩니다. 제안하는 안전한 방법: 양쪽이 잘 보이는 자리까지 속도를 줄여 가고, 필요하면 멈추세요. 우선도로의 차량에 양보한 뒤 교차로에 들어가세요.",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn.":
    "배달 트럭이나 승합차가 길가에 서 있습니다. 보행자가 그 차 앞쪽에서 나타나고, 옆 차로의 운전자는 늦게 알아차립니다.",
  "Xe van giao hàng đỗ ven đường che khoảng đường ngay trước đầu xe. Người đi bộ bước ra từ đó không thấy xe đang tới, còn người lái chỉ thấy họ khi đã sát. Giảm tốc và đi cách xa thân xe van giúp có thêm thời gian để dừng kịp.":
    "길가에 주차된 배달차가 바로 앞쪽 도로를 가립니다. 거기서 나온 보행자는 다가오는 차량을 볼 수 없고, 운전자도 바로 앞에 와서야 봅니다. 속도를 줄이고 배달차에서 떨어져 달리면 제때 멈출 시간이 늘어납니다.",
  "Vượt sát xe van mà không dự phòng người đi bộ bất ngờ.": "보행자가 갑자기 나올 것을 대비하지 않고 배달차 옆을 바짝 지나가기.",
  "Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "속도를 줄이고 옆 간격을 넓히며, 배달차 앞에서 사람이 나타나면 멈출 준비를 하세요. 시야가 부족하면 앞지르지 마세요.",
  "Xe máy giữ 32 km/h sát thân xe giao hàng; người đi bộ khuất sau đầu xe, phát hiện thì không kịp dừng.":
    "오토바이가 배달차 옆에 바짝 붙어 32 km/h를 유지한다. 보행자는 차 앞쪽에 가려져 있어, 발견했을 때는 멈출 수 없다.",
  "Xe máy giảm còn khoảng 15 km/h khi đi ngang xe đỗ, giữ cách thân xe, nên kịp dừng nhường người đi bộ.":
    "오토바이는 주차된 차 옆을 지날 때 약 15 km/h로 줄이고 차체에서 떨어져 달려, 제때 멈춰 보행자에게 양보한다.",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát xe van mà không dự phòng người đi bộ bất ngờ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "배달 트럭이나 승합차가 길가에 서 있습니다. 보행자가 그 차 앞쪽에서 나타나고, 옆 차로의 운전자는 늦게 알아차립니다. 위험의 원인은 주차 차량이 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “보행자가 갑자기 나올 것을 대비하지 않고 배달차 옆을 바짝 지나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp, xe đạp điện và ô tô đi ngang xe tải giao hàng; người đi bộ là đối tượng bị khuất.":
    "배달 트럭 옆을 지나는 오토바이, 자전거, 전기자전거, 자동차. 가려지는 쪽은 보행자입니다.",
  "Đường phố có cửa hàng hoặc chợ, xe van giao hàng dừng ven đường sát luồng xe chạy.":
    "가게나 시장이 있는 거리에서 배달차가 차량 흐름 바로 옆 길가에 서 있습니다.",
  "Xe van hoặc xe tải giao hàng đỗ; người đi bộ xuất hiện từ trước mũi xe; xe máy đi sát bên xe giao hàng.":
    "주차된 배달차나 트럭, 그 앞에서 나타나는 보행자, 배달차 옆을 바짝 지나는 오토바이.",
  "Giả định: Cao trong khung giờ giao nhận hàng hoặc giờ chợ; có thể chỉ một xe máy đang tới. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 물건을 주고받는 시간이나 장이 서는 시간에 많습니다. 다가오는 차가 오토바이 한 대뿐일 수도 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.224 ở đoạn có người đi bộ cắt ngang; P.130/P.131a nếu vị trí có lệnh cấm; không tự thêm biển.":
    "어울릴 수 있는 표지: 보행자가 가로지르는 구간에는 W.224, 금지 규정이 있는 자리에는 P.130/P.131a. 임의로 표지를 더하지 마세요.",
  "Người đi bộ ló ra từ đầu xe giao hàng chứ không đi giữa hai xe đỗ. Giữ khoảng cách ngang với xe van để còn thời gian xử lý. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "보행자는 두 주차 차량 사이가 아니라 배달차 앞쪽에서 나타납니다. 대처할 시간을 두려면 배달차와 옆 간격을 유지하세요. 제안하는 안전한 방법: 속도를 줄이고 옆 간격을 넓히며, 배달차 앞에서 사람이 나타나면 멈출 준비를 하세요. 시야가 부족하면 앞지르지 마세요.",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện.":
    "오토바이가 주차된 차를 피하려고 반대 차로로 넘어가지만, 주차된 차와 굽은 길 때문에 맞은편 차가 잘 보이지 않습니다.",
  "Ô tô đỗ và khúc cong cùng che phần đường ngược chiều. Người lấn trái để tránh xe đỗ không thấy xe đối diện, và xe đối diện cũng không thấy họ cho đến khi đã gần. Dừng sau xe đỗ, nhìn hết đoạn cần tránh rồi nhường xe ngược chiều thì không bị kẹt giữa đường.":
    "주차된 차와 굽은 길이 함께 맞은편 도로를 가립니다. 왼쪽으로 넘어가 피하는 사람은 맞은편 차를 볼 수 없고, 그 차도 가까워질 때까지 그 사람을 볼 수 없습니다. 주차된 차 뒤에 멈춰 지나야 할 구간을 끝까지 살피고 맞은편 차에 양보하면 도로 한가운데에 갇히지 않습니다.",
  "Lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều.": "맞은편이 잘 보이지 않는데 왼쪽으로 넘어가 주차된 차를 지나가기.",
  "Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "주차된 차 뒤에서 멈추거나 속도를 줄이고, 지나야 할 구간을 끝까지 살피세요. 장애물이 내 쪽에 있으면 맞은편 차에 양보하세요.",
  "Xe máy lấn trái vượt xe đỗ ngay trước khúc cua; nhà và cây che ô tô đang tới.":
    "오토바이가 굽은 길 바로 앞에서 왼쪽으로 넘어가 주차된 차를 지나간다. 집과 나무가 다가오는 자동차를 가린다.",
  "Xe máy dừng sau xe đỗ, chờ ô tô ngược chiều qua hết, rồi mới tránh khi phần đường trống.":
    "오토바이는 주차된 차 뒤에 멈춰 맞은편 자동차가 다 지나가기를 기다리고, 도로가 비었을 때 피해 간다.",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 주차된 차를 피하려고 반대 차로로 넘어가지만, 주차된 차와 굽은 길 때문에 맞은편 차가 잘 보이지 않습니다. 위험의 원인은 주차 차량이 시야를 가리는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “맞은편이 잘 보이지 않는데 왼쪽으로 넘어가 주차된 차를 지나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy, xe đạp điện và ô tô phải tránh xe đang đỗ trên phần đường hẹp.": "좁은 도로에 주차된 차를 피해야 하는 오토바이, 전기자전거, 자동차.",
  "Đường hai chiều nhỏ, hơi cong; ô tô đỗ chiếm một phần làn khiến xe hai bánh phải tránh sang trái.":
    "조금 굽은 좁은 양방향 도로. 주차된 차가 차로 일부를 막아 두 바퀴 차는 왼쪽으로 피해야 합니다.",
  "Một ô tô đứng yên; xe máy tìm cách vượt qua; xe ngược chiều ở sau khúc cong.": "서 있는 자동차 한 대, 지나가려는 오토바이, 굽은 길 너머의 맞은편 차.",
  "Giả định: Lưu lượng thấp đến trung bình nhưng không thể thấy hết xe đối diện từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 교통량은 적거나 보통이지만, 맞은편 차를 멀리서 모두 볼 수는 없습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201a/b nếu có đoạn cua nguy hiểm; W.203 nếu đường thực sự thu hẹp; không bắt buộc biển riêng.":
    "어울릴 수 있는 표지: 위험한 굽은 길이 있으면 W.201a/b, 도로가 실제로 좁아지면 W.203. 별도 표지는 필수가 아닙니다.",
  "Cần đợi tầm nhìn đủ xa về phía đối diện trước khi tránh; không đánh đồng với BM001 vì nguy cơ chính ở đây là xe ngược chiều. Phương án an toàn đề xuất: Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "피해 가기 전에 맞은편이 충분히 멀리 보일 때까지 기다려야 합니다. 여기서는 맞은편 차가 주된 위험이므로 BM001과 같은 상황으로 보지 마세요. 제안하는 안전한 방법: 주차된 차 뒤에서 멈추거나 속도를 줄이고, 지나야 할 구간을 끝까지 살피세요. 장애물이 내 쪽에 있으면 맞은편 차에 양보하세요.",
  "Nhiều ô tô đậu hàng dài trên đường Alexandre de Rhodes, quận 1, TP.HCM - Ảnh: THANH HIỆP":
    "호찌민시 1군 알렉상드르 드 로드(Alexandre de Rhodes) 거리에 길게 줄지어 주차된 차들 - 사진: THANH HIỆP",
  "Xe máy ở làn phải giữa ô tô xám đỗ sát lề và ô tô xanh đang tiến lên ở làn bên trái.":
    "오른쪽 차로의 오토바이가 길가에 주차된 회색 차와 왼쪽 차로로 다가오는 파란 차 사이에 있다.",
  "Chiếc ô tô đỗ chiếm chỗ phía trước, còn ô tô xanh đang tiến lên từ phía sau.": "주차된 차가 앞쪽 자리를 막고 있고, 파란 차가 뒤에서 다가온다.",
  "Người áo xanh đứng trong khe giữa hai ô tô đỗ, một xe máy đỏ đang đến ở phía sau ô tô xám.":
    "파란 옷을 입은 사람이 주차된 두 차 사이 틈에 서 있고, 회색 차 뒤에서 빨간 오토바이가 다가온다.",
  "Thân ô tô xám che người sắp bước ra đường khỏi tầm nhìn của người đi xe máy.": "회색 차의 차체가 곧 도로로 나올 사람을 오토바이 운전자의 시야에서 가린다.",
  "Xe máy ra từ đường nhánh, cạnh ô tô xám đỗ sát góc và ô tô xanh đang đi trên đường chính.":
    "샛길에서 나오는 오토바이 옆에 모퉁이에 바짝 주차된 회색 차가 있고, 큰길에는 파란 차가 달리고 있다.",
  "Ô tô đỗ sát góc làm người ở đường nhánh khó thấy xe đang chạy trên đường chính.":
    "모퉁이에 바짝 주차된 차 때문에 샛길에 있는 사람은 큰길을 달리는 차를 보기 어렵다.",
  "Từ tay lái xe máy, thấy một người áo xanh bước ra giữa đường cạnh đầu xe giao hàng màu kem.":
    "오토바이 핸들 너머로, 파란 옷을 입은 사람이 크림색 배달차 앞쪽 옆에서 도로로 나오는 것이 보인다.",
  "Người đi bộ vừa bước ra khỏi phần đường bị thân xe giao hàng che khuất.": "보행자가 배달차 차체에 가려져 있던 곳에서 막 나왔다.",
  "Xe máy đi về phía đoạn đường hẹp có ô tô xám đỗ bên phải và ô tô đỏ vừa ra khỏi khúc cua.":
    "오토바이가 오른쪽에 회색 차가 주차된 좁은 구간으로 가고, 빨간 차가 굽은 길에서 막 나왔다.",
  "Ô tô đỗ và khúc cua làm người đi xe máy khó thấy ô tô đang tới từ chiều ngược lại.":
    "주차된 차와 굽은 길 때문에 오토바이 운전자는 반대편에서 오는 차를 보기 어렵다.",
  "Ô tô dừng, đỗ sát lề đường chiếm một phần không gian lưu thông. Người điều khiển xe máy không giảm tốc, không quan sát gương chiếu hậu và không kiểm tra vùng khuất phía sau trước khi đánh lái sang trái để tránh xe đỗ. Trong khi đó, ô tô phía sau đang tiến đến, tạo nguy cơ va chạm ngang hoặc va chạm từ phía sau.":
    "길가에 정차하거나 주차한 차가 통행 공간의 일부를 차지합니다. 오토바이 운전자는 주차된 차를 피하려고 왼쪽으로 핸들을 꺾기 전에 속도를 줄이지 않고, 거울을 보지 않으며, 뒤쪽 사각지대도 확인하지 않습니다. 그때 뒤에서 차가 다가와 옆이나 뒤에서 충돌할 위험이 생깁니다.",
  "Xe đạp, xe đạp điện, xe gắn máy, xe máy điện và xe mô tô. Tình huống cũng có thể xảy ra đối với ô tô khi tránh phương tiện đang dừng, đỗ bên đường.":
    "자전거, 전기자전거, 원동기 자전거, 전기 오토바이, 오토바이. 길가에 정차하거나 주차한 차량을 피하는 자동차에도 일어날 수 있습니다.",
  "Đường đô thị hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ hoặc đường có mặt cắt ngang hẹp. Thường gặp tại những tuyến đường không có khu vực đỗ xe riêng biệt và xe dừng, đỗ chiếm một phần không gian lưu thông.":
    "도시의 양방향 도로, 주택가 도로, 학교 앞 도로, 시장 옆 도로, 폭이 좁은 도로. 별도의 주차 구역이 없고 서 있는 차가 통행 공간 일부를 차지하는 곳에서 흔합니다.",
  "Ba phương tiện chính: xe máy do người chơi điều khiển; ô tô đang đỗ sát lề phải; ô tô đang lưu thông cùng chiều từ phía sau. Phương tiện bổ sung có thể gồm xe đạp, xe máy khác hoặc ô tô đi ngược chiều để tăng độ khó.":
    "주요 차량은 세 대입니다. 플레이어가 운전하는 오토바이, 오른쪽 길가에 주차된 차, 뒤에서 같은 방향으로 달리는 차. 난도를 높이려면 자전거, 다른 오토바이, 맞은편 차를 더할 수 있습니다.",
  "Mật độ giao thông trung bình đến cao, thường có nhiều xe máy và ô tô lưu thông cùng chiều. Tình huống vẫn có thể xảy ra khi đường vắng. Nguy cơ tăng vào giờ đi học, tan trường, giờ đi làm và tan ca.":
    "교통량은 보통에서 많은 편이며, 같은 방향의 오토바이와 자동차가 많습니다. 길이 비어 있어도 일어날 수 있습니다. 등교, 하교, 출근, 퇴근 시간에 위험이 커집니다.",
  "Tình huống không bắt buộc có biển báo. Các biển trên là những lựa chọn tùy theo bối cảnh thực tế, không nhất thiết xuất hiện đồng thời. Không mặc định ô tô đỗ xe trái phép.":
    "이 상황에 표지가 꼭 필요하지는 않습니다. 위 표지는 실제 환경에 따라 고를 수 있는 것으로, 모두 함께 나올 필요는 없습니다. 차가 불법 주차라고 단정하지 마세요.",
  "Nguy cơ chính là người đi xe máy không quan sát đầy đủ phía sau trước khi thay đổi quỹ đạo. Ô tô đang đỗ tạo ra nhu cầu tránh xe nhưng không nhất thiết trực tiếp che khuất ô tô phía sau.\n\nCần mô phỏng vùng quan sát qua gương chiếu hậu, vùng mù bên trái, tín hiệu chuyển hướng và quỹ đạo của hai phương tiện. Không kết hợp tình huống mở cửa ô tô đột ngột vì đó là một cơ chế nguy hiểm khác.":
    "주된 위험은 오토바이 운전자가 진로를 바꾸기 전에 뒤를 충분히 살피지 않는 것입니다. 주차된 차 때문에 피해 가야 하지만, 그 차가 뒤차를 직접 가리는 것은 아닐 수 있습니다.\n\n거울로 보이는 범위, 왼쪽 사각지대, 방향 신호, 두 차량의 궤적을 보여 주어야 합니다. 차 문이 갑자기 열리는 상황과 합치지 마세요. 그것은 다른 종류의 위험입니다.",
  "Ô tô dừng, đỗ quá gần góc giao lộ, che khuất tầm nhìn giữa người điều khiển xe máy từ đường nhánh và phương tiện đang lưu thông trên đường chính. Người đi xe máy không giảm tốc hoặc không quan sát đầy đủ trước khi tiến vào giao lộ. Hai phương tiện chỉ phát hiện được nhau khi đã đến gần khu vực xung đột, làm tăng nguy cơ va chạm.":
    "교차로 모퉁이에 너무 가까이 정차하거나 주차한 차가 샛길의 오토바이 운전자와 큰길을 달리는 차량 사이의 시야를 가립니다. 오토바이 운전자는 속도를 줄이지 않거나 충분히 살피지 않고 교차로에 들어갑니다. 두 차량은 충돌 구역 가까이 와서야 서로를 발견해 충돌 위험이 커집니다.",
  "Thường xảy ra đối với xe đạp, xe đạp điện, xe gắn máy, xe máy điện, xe mô tô và ô tô đi từ đường nhánh ra đường chính. Các phương tiện đỗ có kích thước lớn như SUV, xe bán tải, xe tải, xe khách và xe buýt có thể làm tăng phạm vi che khuất tầm nhìn.":
    "샛길에서 큰길로 나오는 자전거, 전기자전거, 원동기 자전거, 전기 오토바이, 오토바이, 자동차에서 자주 일어납니다. SUV, 픽업트럭, 트럭, 대형버스, 시내버스처럼 큰 차가 주차되어 있으면 가려지는 범위가 더 넓어집니다.",
  "Đường đô thị, đường nội khu dân cư, đường hẻm nối với đường chính, ngã ba, ngã tư và các giao lộ không có đèn tín hiệu. Đặc biệt nguy hiểm tại những nơi có mặt đường hẹp, phương tiện đỗ sát góc giao lộ hoặc tầm nhìn từ đường nhánh bị hạn chế.":
    "도시 도로, 주택가 도로, 큰길로 이어지는 골목, 삼거리, 사거리, 신호등이 없는 교차로. 도로가 좁거나, 모퉁이에 바짝 주차된 차가 있거나, 샛길에서의 시야가 제한된 곳이 특히 위험합니다.",
  "Ba phương tiện chính gồm một ô tô đang đỗ sát góc giao lộ, một xe máy do người chơi điều khiển từ đường nhánh và một xe máy hoặc ô tô đang lưu thông trên đường chính. Có thể bổ sung phương tiện đi từ hướng đối diện ở các cấp độ khó hơn.":
    "주요 차량은 세 대입니다. 교차로 모퉁이에 바짝 주차된 자동차, 플레이어가 샛길에서 운전하는 오토바이, 큰길을 달리는 오토바이나 자동차. 더 어려운 단계에서는 반대 방향의 차량을 더할 수 있습니다.",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng vào giờ cao điểm, giờ đi học, tan trường và tại các khu dân cư đông đúc. Đề xuất mật độ giao thông trung bình cho kịch bản mô phỏng cơ bản.":
    "길이 비어 있을 때를 포함해 어떤 교통량에서도 일어날 수 있습니다. 출퇴근 시간, 등하교 시간, 붐비는 주택가에서 위험이 커집니다. 기본 시뮬레이션에는 보통 교통량을 제안합니다.",
  "Tùy tổ chức giao thông thực tế, có thể xuất hiện biển W.208 – Giao nhau với đường ưu tiên; R.122 – Dừng lại; W.207 – Giao nhau với đường không ưu tiên; W.205 – Đường giao nhau; I.401 – Bắt đầu đường ưu tiên; P.130 – Cấm dừng xe và đỗ xe; P.131a – Cấm đỗ xe. Có thể bố trí vạch dừng xe 7.1 hoặc vạch nhường đường 7.2 phù hợp. Không bố trí đồng thời các biển có nội dung mâu thuẫn.":
    "실제 교통 체계에 따라 표지 W.208 – 우선도로와 교차, R.122 – 정지, W.207 – 우선이 아닌 도로와 교차, W.205 – 도로 교차, I.401 – 우선도로 시작, P.130 – 주정차 금지, P.131a – 주차 금지가 나올 수 있습니다. 알맞은 곳에 정지선 7.1이나 양보선 7.2를 둘 수 있습니다. 뜻이 서로 어긋나는 표지를 함께 두지 마세요.",
  "Đây là tình huống khuất tầm nhìn hai chiều tại giao lộ. Kích thước ô tô đỗ, khoảng cách từ xe đỗ đến mép đường giao nhau, góc giao lộ và tốc độ phương tiện ảnh hưởng trực tiếp đến khả năng phát hiện nguy hiểm. Người điều khiển xe máy cần giảm tốc, quan sát hai hướng, dừng nếu cần và nhường đường theo biển báo, tín hiệu và quy tắc giao nhau. Không được tiến sâu vào làn xe đang lưu thông chỉ để quan sát. Không mặc định đường rộng hơn luôn là đường ưu tiên.":
    "교차로에서 양쪽 모두 시야가 가려지는 상황입니다. 주차된 차의 크기, 교차하는 도로 가장자리까지의 거리, 교차로의 각도, 차량 속도가 위험을 발견하는 시점에 직접 영향을 줍니다. 오토바이 운전자는 속도를 줄이고 양쪽을 살피며, 필요하면 멈추고, 표지와 신호, 교차로 규칙에 따라 양보해야 합니다. 살펴보려고 차가 달리는 차로 안으로 깊이 들어가면 안 됩니다. 넓은 도로가 항상 우선도로라고 단정하지 마세요.",
  "Hai ô tô đỗ ven đường che khuất tầm nhìn giữa học sinh đi bộ và người điều khiển phương tiện đang lưu thông. Học sinh len qua khoảng trống giữa hai xe rồi bước xuống lòng đường khi chưa quan sát đầy đủ. Hai bên chỉ phát hiện được nhau khi khoảng cách đã quá gần, làm tăng nguy cơ va chạm.":
    "길가에 주차된 차 두 대가 걸어가는 학생과 달리는 차량 운전자 사이의 시야를 가립니다. 학생은 두 차 사이 틈을 지나 충분히 살피지 않고 차도로 내려섭니다. 서로 너무 가까워졌을 때에야 발견해 충돌 위험이 커집니다.",
  "Tình huống thường xảy ra giữa người đi bộ và các phương tiện đang lưu thông như xe đạp, xe đạp điện, xe gắn máy, xe mô tô, ô tô con, xe tải và xe buýt. Các phương tiện có thân xe cao như SUV, xe bán tải, xe tải và xe khách khi đỗ ven đường có thể làm tăng mức độ che khuất học sinh.":
    "보행자와 자전거, 전기자전거, 원동기 자전거, 오토바이, 승용차, 트럭, 버스 같은 달리는 차량 사이에서 주로 일어납니다. SUV, 픽업트럭, 트럭, 대형버스처럼 차체가 높은 차가 길가에 주차되어 있으면 학생이 더 잘 가려집니다.",
  "Đường đô thị một chiều hoặc hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ và các tuyến đường có nhiều ô tô đỗ nối tiếp sát lề. Nguy cơ tăng tại những đoạn đường có tầm nhìn hạn chế hoặc thiếu vị trí sang đường thuận tiện cho người đi bộ.":
    "도시의 일방통행이나 양방향 도로, 주택가 도로, 학교 앞 도로, 시장 옆 도로, 많은 차가 길가에 줄지어 주차된 도로. 시야가 제한되거나 보행자가 편하게 건널 곳이 없는 구간에서 위험이 커집니다.",
  "Hai ô tô đang đỗ nối tiếp nhau sát lề đường; một xe máy hoặc ô tô đang lưu thông trên đường; một học sinh đi bộ chuẩn bị sang đường từ khoảng trống giữa hai ô tô. Có thể bổ sung phương tiện đi ngược chiều ở các cấp độ khó hơn.":
    "길가에 앞뒤로 주차된 자동차 두 대, 도로를 달리는 오토바이나 자동차, 두 차 사이 틈에서 건너려는 학생. 더 어려운 단계에서는 맞은편 차량을 더할 수 있습니다.",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng tại khu vực có nhiều xe dừng, đỗ vào giờ đưa đón học sinh, giờ tan trường và giờ cao điểm. Mật độ giao thông trung bình được đề xuất cho kịch bản mô phỏng cơ bản.":
    "길이 비어 있을 때를 포함해 어떤 교통량에서도 일어날 수 있습니다. 학생을 데려다주고 데려가는 시간, 하교 시간, 출퇴근 시간에 주정차가 많은 곳에서 위험이 커집니다. 기본 시뮬레이션에는 보통 교통량을 제안합니다.",
  "Các biển báo trên được lựa chọn tùy theo hiện trường. Không bắt buộc xuất hiện đồng thời và không mặc định hai ô tô đang đỗ trái phép. Cần đối chiếu quy chuẩn báo hiệu đường bộ hiện hành trước khi dựng chính thức.":
    "위 표지는 현장에 맞게 고릅니다. 모두 함께 나올 필요는 없으며, 두 차가 불법 주차라고 단정하지 마세요. 정식으로 만들기 전에 현행 도로 표지 기준과 대조해야 합니다.",
  "Đây là tình huống khuất tầm nhìn hai chiều. Học sinh không nhìn thấy phương tiện đang tới và người lái xe cũng không nhìn thấy học sinh do thân ô tô đang đỗ che khuất. Chiều cao của học sinh, chiều cao phương tiện đỗ, khoảng cách giữa hai xe và tốc độ phương tiện đang lưu thông ảnh hưởng đến khả năng phát hiện nguy hiểm.\n\nHọc sinh cần tránh sang đường giữa hai xe đỗ, lựa chọn vị trí thông thoáng, dừng lại quan sát hai hướng và chỉ qua đường tại nơi được phép khi an toàn. Người điều khiển phương tiện cần giảm tốc khi đi qua khu vực có tầm nhìn hạn chế.":
    "양쪽 모두 시야가 가려지는 상황입니다. 주차된 차의 차체에 가려 학생은 다가오는 차량을 볼 수 없고, 운전자도 학생을 볼 수 없습니다. 학생의 키, 주차된 차의 높이, 두 차 사이 간격, 달리는 차량의 속도가 위험을 발견하는 시점에 영향을 줍니다.\n\n학생은 주차된 차 사이로 건너지 말고, 트인 곳을 골라 멈춰서 양쪽을 살핀 뒤, 건널 수 있는 곳에서 안전할 때만 건너야 합니다. 운전자는 시야가 제한된 곳을 지날 때 속도를 줄여야 합니다.",
};
export default dict;
