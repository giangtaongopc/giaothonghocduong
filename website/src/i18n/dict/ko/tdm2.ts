// Từ điển Thoát Điểm Mù – nhóm 2 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau.":
    "어린아이가 후진하려는 SUV 바로 뒤에 앉아 있거나 놀고 있습니다. 운전자는 거울이나 뒷유리로 아이를 보지 못할 수 있습니다.",
  "Trẻ nhỏ ngồi chơi sát đuôi xe SUV thấp hơn kính sau, nên tài xế không thấy trẻ qua gương hay kính. Chỉ nhìn gương rồi lùi là đưa xe vào đúng chỗ trẻ ngồi. Dừng lại, kiểm tra trực tiếp quanh đuôi xe và chờ trẻ ra xa rồi mới lùi chậm.":
    "SUV 바로 뒤에서 노는 어린아이는 뒷유리보다 낮아서 운전자가 거울이나 유리로 볼 수 없습니다. 거울만 보고 후진하면 차는 아이가 앉은 자리로 곧장 갑니다. 멈춰서 차 뒤쪽을 직접 확인하고, 아이가 멀리 떨어진 뒤 천천히 후진하세요.",
  "Cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em.": "차 바로 뒤에 아이가 있는지 확인하지 않고 후진하기.",
  "Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "차를 멈추세요. 직접 살피고 거울과 카메라를 보며, 필요하면 도움을 받으세요. 아이가 후진 구역에서 벗어난 것을 확인한 뒤 움직이세요.",
  "Tài xế lên xe lùi ngay, chỉ nhìn gương; trẻ ngồi sát đuôi xe nằm hoàn toàn trong vùng khuất.":
    "운전자가 차에 타자마자 거울만 보고 후진한다. 차 바로 뒤에 앉은 아이는 완전히 사각지대 안에 있다.",
  "Tài xế đi một vòng quanh xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm.":
    "운전자가 차 주위를 한 바퀴 돌다가 아이를 보고, 안으로 데려다준 뒤 천천히 후진한다.",
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "어린아이가 후진하려는 SUV 바로 뒤에 앉아 있거나 놀고 있습니다. 운전자는 거울이나 뒷유리로 아이를 보지 못할 수 있습니다. 위험의 원인은 후진할 때의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “차 바로 뒤에 아이가 있는지 확인하지 않고 후진하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ là trẻ nhỏ; phương tiện gây nguy cơ chính là SUV hoặc bán tải đang lùi.":
    "보행자는 어린아이이고, 주된 위험을 만드는 차량은 후진하는 SUV나 픽업트럭입니다.",
  "Sân nhà, sân trường hoặc bãi đỗ có trẻ chơi gần mũi và đuôi xe.": "집 마당, 학교 운동장, 주차장에서 아이들이 차 앞뒤 가까이에서 놀고 있습니다.",
  "Trẻ nhỏ thấp hơn mép kính; SUV chuẩn bị lùi; người lái và người trông trẻ.": "창문 아래 끝보다 키가 작은 아이, 후진하려는 SUV, 운전자와 아이를 돌보는 사람.",
  "Giả định: Giao thông rất thưa; nguy cơ vẫn nghiêm trọng ngay trong sân kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차는 매우 적습니다. 그래도 막힌 마당 안에서조차 위험은 심각합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Không có biển báo đường bộ bắt buộc; biển cảnh báo trẻ em nội bộ nếu cơ sở có sử dụng.":
    "어울릴 수 있는 표지: 반드시 필요한 도로 표지는 없습니다. 시설에서 쓰고 있다면 내부용 어린이 주의 표지.",
  "Thấp hơn đường nhìn qua kính và gương; trước khi lùi phải kiểm tra trực tiếp quanh xe, không xem camera lùi là bảo đảm tuyệt đối. Phương án an toàn đề xuất: Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "아이는 창문과 거울로 보는 시선보다 낮은 곳에 있습니다. 후진하기 전에 차 주위를 직접 확인하고, 후방 카메라를 완벽한 보장으로 여기지 마세요. 제안하는 안전한 방법: 차를 멈추세요. 직접 살피고 거울과 카메라를 보며, 필요하면 도움을 받으세요. 아이가 후진 구역에서 벗어난 것을 확인한 뒤 움직이세요.",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế.":
    "트럭이 좁은 골목으로 천천히 후진합니다. 보행자가 짐칸 뒤로 건너려 하지만 운전자의 시야는 제한되어 있습니다.",
  "Thùng xe tải dài che người đi bộ khỏi tài xế đang lùi vào hẻm. Người băng ngang sau thùng xe đi đúng vào đường lùi mà tài xế không thấy. Đứng ngoài đường lùi và chờ xe dừng hẳn thì người đi bộ không ở trong vùng nguy hiểm lúc nào.":
    "긴 짐칸이 골목으로 후진하는 운전자에게서 보행자를 가립니다. 짐칸 뒤로 건너는 사람은 운전자가 볼 수 없는 후진 진로로 들어가게 됩니다. 진로 밖에 서서 트럭이 완전히 멈추기를 기다리면 위험 구역에 있을 일이 없습니다.",
  "Người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát.":
    "보행자가 후진하는 트럭 뒤로 건너거나, 운전자가 사각지대를 확인하지 않고 후진하기.",
  "Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "후진 진로에서 떨어져 트럭이 멈추기를 기다리세요. 운전자는 차 뒤쪽을 확인하고 신호를 보내며, 필요하면 안내하는 사람을 두어야 합니다.",
  "Người đi bộ băng qua sau thùng xe tải đang lùi; tài xế không nhìn thấy, người đi bộ lại tưởng xe sẽ dừng.":
    "보행자가 후진하는 트럭 뒤로 건넌다. 운전자는 보지 못하고, 보행자는 차가 멈출 것이라고 생각한다.",
  "Người đi bộ đứng cách xa, đợi xe tải lùi hẳn vào hẻm rồi mới đi qua.": "보행자는 멀리 서서 트럭이 골목 안으로 다 들어가기를 기다렸다가 지나간다.",
  "Khoản về lùi xe là trách nhiệm của tài xế xe tải.": "후진에 관한 항은 트럭 운전자의 책임입니다.",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "트럭이 좁은 골목으로 천천히 후진합니다. 보행자가 짐칸 뒤로 건너려 하지만 운전자의 시야는 제한되어 있습니다. 위험의 원인은 후진할 때의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “보행자가 후진하는 트럭 뒤로 건너거나, 운전자가 사각지대를 확인하지 않고 후진하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ, xe máy và xe đạp điện gần xe tải lùi.": "후진하는 트럭 근처의 보행자, 오토바이, 전기자전거.",
  "Đường hẻm nhỏ nhận hàng, phía sau xe tải ít diện tích quan sát.": "물건을 받는 좁은 골목으로, 트럭 뒤쪽은 볼 수 있는 공간이 좁습니다.",
  "Xe tải thùng lùi vào hẻm; người đi bộ cố băng ngang phía sau; người cảnh giới nếu có.":
    "골목으로 후진하는 화물 트럭, 뒤로 건너려는 보행자, 있다면 주변을 살피는 사람.",
  "Giả định: Lưu thông ít nhưng người và xe cùng dùng một không gian rất hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차는 적지만 사람과 차가 아주 좁은 공간을 함께 씁니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Có thể bố trí biển hạn chế xe tải hoặc biển công trường tùy nơi; không bắt buộc.":
    "어울릴 수 있는 표지: 장소에 따라 트럭 제한 표지나 공사 표지를 둘 수 있습니다. 필수는 아닙니다.",
  "Thùng xe tải che người phía sau; tài xế phải lùi khi điều kiện bảo đảm, có người hướng dẫn khi cần, người đi bộ chờ xe hoàn tất. Phương án an toàn đề xuất: Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "트럭 짐칸이 뒤에 있는 사람을 가립니다. 운전자는 안전한 조건일 때만 후진하고 필요하면 안내하는 사람을 두며, 보행자는 후진이 끝나기를 기다립니다. 제안하는 안전한 방법: 후진 진로에서 떨어져 트럭이 멈추기를 기다리세요. 운전자는 차 뒤쪽을 확인하고 신호를 보내며, 필요하면 안내하는 사람을 두어야 합니다.",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế.":
    "마주 보고 주차된 두 차가 동시에 공용 통로로 후진합니다. 주차된 차와 기둥이 각 운전자의 옆쪽 시야를 가립니다.",
  "Hai xe đỗ đối diện cùng lùi ra một lối đi, trong khi xe bên cạnh và cột đỗ che tầm nhìn ngang của cả hai tài xế. Mỗi người đều nghĩ lối đi đang trống. Dừng ngay khi thấy xe kia cũng lùi, nhường lượt rồi kiểm tra hai bên thì mỗi lúc chỉ một xe di chuyển.":
    "마주 보고 주차된 두 차가 같은 통로로 후진하는데, 옆의 차와 기둥이 두 운전자의 옆쪽 시야를 가립니다. 둘 다 통로가 비었다고 생각합니다. 상대 차도 후진하는 것을 보면 바로 멈추고, 차례를 양보하고, 양쪽을 확인하면 한 번에 한 대만 움직입니다.",
  "Hai xe cùng lùi mà không nhường và không nhìn chéo hai bên.": "두 차가 동시에 후진하면서 양보하지 않고 양옆을 비스듬히 살피지도 않기.",
  "Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "맞은편 차도 후진하는 것을 알면 바로 멈추세요. 서로 알리고 차례를 양보하며, 양쪽을 확인한 뒤 계속하세요.",
  "Hai tài xế cùng lùi ra lối đi, xe đỗ hai bên và cột che tầm nhìn ngang, hai đuôi xe va nhau.":
    "두 운전자가 동시에 통로로 후진한다. 양옆에 주차된 차와 기둥이 옆쪽 시야를 가려 두 차의 뒷부분이 부딪친다.",
  "Bạn lùi rất chậm từng chút, thấy xe đối diện đang lùi thì dừng, nhường xe kia ra trước.":
    "나는 아주 조금씩 천천히 후진하다가 맞은편 차가 후진하는 것을 보고 멈춰, 그 차가 먼저 나가게 한다.",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng lùi mà không nhường và không nhìn chéo hai bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "마주 보고 주차된 두 차가 동시에 공용 통로로 후진합니다. 주차된 차와 기둥이 각 운전자의 옆쪽 시야를 가립니다. 위험의 원인은 후진할 때의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “두 차가 동시에 후진하면서 양보하지 않고 양옆을 비스듬히 살피지도 않기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô trong bãi xe; người đi bộ và xe máy đi ngang lối chung cũng bị ảnh hưởng.": "주차장의 자동차. 공용 통로를 지나는 보행자와 오토바이도 영향을 받습니다.",
  "Bãi xe có hai ô đỗ đối diện và lối chạy chung ở giữa, có thể có cột bê tông.":
    "마주 보는 주차 칸 두 개와 그 사이의 공용 통로가 있는 주차장. 콘크리트 기둥이 있을 수 있습니다.",
  "Hai ô tô cùng bắt đầu lùi; cột và xe đỗ ở bên cạnh; người điều khiển từng xe.":
    "동시에 후진을 시작하는 자동차 두 대, 옆의 기둥과 주차된 차, 각 차의 운전자.",
  "Giả định: Tốc độ bãi xe rất chậm, lưu lượng tăng vào lúc trả xe hoặc tan ca. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 주차장 안 속도는 매우 느리고, 차를 찾거나 퇴근하는 시간에 차가 늘어납니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn một chiều và tốc độ nội bộ bãi xe nếu có; không cần biển đường bộ cố định.":
    "어울릴 수 있는 표지: 있다면 주차장 안의 일방통행 표시와 내부 속도 표시. 고정된 도로 표지는 필요 없습니다.",
  "Hai xe lùi có thể cùng vào một điểm giao; phải quan sát chéo, nhường nhau theo tổ chức bãi xe và dừng nếu mất tầm nhìn. Phương án an toàn đề xuất: Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "후진하는 두 차가 같은 지점에 들어갈 수 있습니다. 비스듬히 살피고, 주차장 체계에 따라 서로 양보하며, 보이지 않으면 멈추세요. 제안하는 안전한 방법: 맞은편 차도 후진하는 것을 알면 바로 멈추세요. 서로 알리고 차례를 양보하며, 양쪽을 확인한 뒤 계속하세요.",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang.":
    "자동차가 집 마당이나 막힌 대문에서 도로로 후진합니다. 담장이 지나가는 자전거와 오토바이를 가립니다.",
  "Tường rào cổng nhà che kín hai bên đường, nên tài xế lùi ra không thấy xe đạp, xe máy đang đi ngang. Người đi đường cũng chỉ thấy đuôi xe khi nó đã nhô ra. Lùi thật chậm, dừng ở mép cổng để nhìn hai phía, nhờ người cảnh giới khi cần thì hai bên có thời gian thấy nhau.":
    "대문 옆 담장이 도로 양쪽을 완전히 가려, 후진해 나오는 운전자는 지나가는 자전거와 오토바이를 볼 수 없습니다. 도로 위의 사람도 차 뒷부분이 나온 뒤에야 봅니다. 아주 천천히 후진하고, 대문 끝에서 멈춰 양쪽을 보고, 필요하면 안내를 받으면 서로 볼 시간이 생깁니다.",
  "Lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới.": "오는 차가 없다고 믿고 막힌 대문에서 도로로 빠르게 후진하기.",
  "Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "뒤와 양옆을 확인하고, 필요하면 안내를 받으세요. 아주 천천히, 뒤쪽 도로가 안전할 때만 후진하세요.",
  "Ô tô lùi thẳng ra đường; tường rào cao che xe đạp đang đi sát cổng, hai bên chỉ thấy nhau khi đuôi xe đã ra lòng đường.":
    "자동차가 곧장 도로로 후진한다. 높은 담장이 대문 가까이 지나는 자전거를 가려, 차 뒷부분이 차도에 나온 뒤에야 서로를 본다.",
  "Ô tô dừng ở mép cổng, nhích đuôi xe thật chậm (tốt nhất có người đứng ngoài hướng dẫn), chờ xe đạp qua rồi mới lùi ra.":
    "자동차는 대문 끝에서 멈추고, 아주 천천히 뒷부분을 내밀며(밖에서 안내하는 사람이 있으면 가장 좋다), 자전거가 지나간 뒤 후진해 나온다.",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 집 마당이나 막힌 대문에서 도로로 후진합니다. 담장이 지나가는 자전거와 오토바이를 가립니다. 위험의 원인은 후진할 때의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “오는 차가 없다고 믿고 막힌 대문에서 도로로 빠르게 후진하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô lùi từ nhà; xe đạp, xe máy và người đi bộ chạy dọc phố.": "집에서 후진하는 자동차, 길을 따라 지나는 자전거, 오토바이, 보행자.",
  "Cổng nhà kín, tường rào cao sát ranh đường, xe phải lùi ngang lối đi bộ.":
    "막힌 대문과 경계에 바짝 붙은 높은 담장. 차는 사람이 다니는 길을 가로질러 후진해야 합니다.",
  "Ô tô từ sân nhà; xe đạp hoặc xe máy đi ngang ngoài cổng; tường chắn hai bên.": "마당에서 나오는 자동차, 대문 밖을 지나는 자전거나 오토바이, 양쪽의 담장.",
  "Giả định: Sáng đi học và chiều tan tầm có nhiều xe hai bánh; nguy hiểm cả khi ít người. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 아침 등교 시간과 저녁 퇴근 시간에 두 바퀴 차가 많습니다. 사람이 적을 때도 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển khu dân cư hoặc giới hạn tốc độ có thể có; không đặt biển bắt buộc riêng tại từng cổng.":
    "어울릴 수 있는 표지: 주택가 표지나 제한 속도 표지가 있을 수 있습니다. 대문마다 따로 표지를 둘 필요는 없습니다.",
  "Tường cổng che cả hai phía; ưu tiên bố trí người quan sát ngoài cổng hoặc dừng kiểm tra, không lùi mù qua vỉa hè. Phương án an toàn đề xuất: Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "대문 담장이 양쪽을 가립니다. 대문 밖에서 살펴 줄 사람을 두거나 멈춰서 확인하는 것이 좋고, 보이지 않는 채로 인도를 가로질러 후진하지 마세요. 제안하는 안전한 방법: 뒤와 양옆을 확인하고, 필요하면 안내를 받으세요. 아주 천천히, 뒤쪽 도로가 안전할 때만 후진하세요.",
  "Một trẻ nhỏ ở trong vòng đỏ phía sau chiếc SUV màu xám trước cửa ga-ra.": "차고 문 앞 회색 SUV 뒤, 빨간 원 안에 어린아이가 있다.",
  "Trẻ ở ngay vùng mù phía sau SUV, nơi tài xế khó thấy trước khi lùi.": "아이가 SUV 뒤 사각지대 안에 있어, 운전자가 후진하기 전에 보기 어렵다.",
  "Người áo xanh đứng trong vòng đỏ ở miệng hẻm, cạnh phía sau xe tải thùng trắng đang lùi.":
    "파란 옷을 입은 사람이 골목 어귀의 빨간 원 안, 후진하는 흰색 화물 트럭 뒤쪽 옆에 서 있다.",
  "Thùng xe tải che người đi bộ đang đứng sát phía xe lùi vào hẻm.": "트럭 짐칸이 골목으로 후진하는 쪽 가까이에 서 있는 보행자를 가린다.",
  "Hai ô tô xanh và đỏ cùng lùi vào lối đi giữa hai dãy xe đỗ đối diện.": "파란 차와 빨간 차가 마주 보는 주차 줄 사이 통로로 함께 후진한다.",
  "Xe đỗ và cột trong bãi hạn chế góc nhìn khi hai ô tô cùng lùi ra lối chung.": "두 차가 함께 공용 통로로 후진할 때 주차된 차와 기둥이 시야를 좁힌다.",
  "Ô tô xanh lùi chéo qua cổng tường xám khi một người đi xe đạp tới sát bờ đường.":
    "파란 차가 회색 담장 대문에서 비스듬히 후진해 나올 때 자전거를 탄 사람이 길가에 다다른다.",
  "Tường cạnh cổng che xe đạp cho tới khi ô tô đã lùi ra gần lòng đường.": "차가 차도 가까이 후진할 때까지 대문 옆 담장이 자전거를 가린다.",
};
export default dict;
