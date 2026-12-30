// Từ điển Thoát Điểm Mù – nhóm 25 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao.":
    "항만 내부 도로의 삼거리에서 높이 쌓인 컨테이너가 양쪽 시야를 모두 가립니다. 트랙터와 야적장 작업차는 교차 지점에 바짝 다가가서야 서로를 봅니다.",
  "Container xếp chồng cao che cả hai hướng tại ngã ba trong bãi cảng. Xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi đã sát điểm giao, trong khi cả hai đều cần quãng dài để dừng. Đi thật chậm, theo biển báo nội bộ và kiểm tra giao cắt trước khi qua.":
    "높이 쌓인 컨테이너가 항만 야적장 삼거리의 양쪽을 가립니다. 트랙터와 야적장 작업차는 교차 지점 가까이에서야 서로를 보는데, 두 차 모두 멈추려면 긴 거리가 필요합니다. 아주 천천히 가고, 내부 표지에 따르고, 지나가기 전에 교차하는 곳을 확인하세요.",
  "Đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn.": "쌓인 화물이 시야를 가리는데 컨테이너 야적장 내부 삼거리 지나가기.",
  "Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "속도를 아주 낮게 줄이고, 내부 도로와 주의표지에 따르며, 지나가기 전에 교차하는 곳을 확인하세요.",
  "Bạn lái xe đầu kéo trong bãi cảng, giữ nguyên tốc độ khi tới ngã ba. Container xếp cao ở góc che kín đường nhánh bên phải. Xe phục vụ bãi từ đó đi ra, hai bên chỉ thấy nhau khi đã sát điểm giao, xe đầu kéo nặng không dừng kịp.":
    "나는 항만 야적장에서 트랙터를 운전하며 삼거리에 이르러도 속도를 그대로 둔다. 모퉁이에 높이 쌓인 컨테이너가 오른쪽 샛길을 완전히 가린다. 야적장 작업차가 거기서 나오는데, 서로 교차 지점에 바짝 다가가서야 보이고 무거운 트랙터는 제때 멈추지 못한다.",
  "Gặp biển báo đường giao nhau, bạn giảm tốc rất thấp và bấm còi. Bạn dừng trước ngã ba, thấy xe phục vụ bãi đi ra từ bên phải nên nhường. Xe đó qua rồi, bạn nhìn lại hai phía, thấy trống mới đi chậm qua.":
    "교차로 표지를 보고, 나는 속도를 아주 낮게 줄이고 경적을 울린다. 삼거리 앞에 멈춰 오른쪽에서 작업차가 나오는 것을 보고 양보한다. 그 차가 지나가면 양쪽을 다시 보고, 비었을 때만 천천히 지나간다.",
  "Đây là đường nội bộ (cảng, nhà máy): Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của khu vực.":
    "이곳은 내부 도로(항만, 공장)입니다. 도로교통 질서·안전법이 적용되는지는 적용 범위와 그 구역의 내부 규칙을 더 확인해야 합니다.",
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "항만 내부 도로의 삼거리에서 높이 쌓인 컨테이너가 양쪽 시야를 모두 가립니다. 트랙터와 야적장 작업차는 교차 지점에 바짝 다가가서야 서로를 봅니다. 위험의 원인은 컨테이너 야드의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “쌓인 화물이 시야를 가리는데 컨테이너 야적장 내부 삼거리 지나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Đầu kéo và xe nội bộ bị các khối container che tại ngã ba cảng.": "항만 삼거리에서 컨테이너에 가려진 트랙터와 내부 차량.",
  "Ngã ba trong bãi container, hàng container xếp cao sát góc giao.": "컨테이너 야적장의 삼거리로, 교차하는 모퉁이에 컨테이너가 높이 쌓여 있습니다.",
  "Đầu kéo container; xe phục vụ bãi; container xếp chồng.": "컨테이너 트랙터, 야적장 작업차, 쌓인 컨테이너.",
  "Giả định: Lưu lượng thiết bị liên tục theo ca xếp dỡ, tốc độ hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하역 작업 시간에는 장비가 계속 다니며, 속도가 제한됩니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển tốc độ và ưu tiên nội bộ cảng, gương cầu nếu có; không tự gán biển công cộng.":
    "어울릴 수 있는 표지: 항만 내부의 속도와 우선 표지, 있다면 볼록거울. 공공도로 표지를 함부로 붙이지 마세요.",
  "Chỉ huấn luyện trong bối cảnh khu vực hạn chế, người đi bộ quan sát mô phỏng chứ không tự vào cảng; giảm tốc, tuân theo điều phối. Phương án an toàn đề xuất: Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "제한 구역을 배경으로 한 연습입니다. 보행자는 시뮬레이션으로만 보고, 직접 항만에 들어가지 마세요. 속도를 줄이고 안내에 따르세요. 제안하는 안전한 방법: 속도를 아주 낮게 줄이고, 내부 도로와 주의표지에 따르며, 지나가기 전에 교차하는 곳을 확인하세요.",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên.":
    "지게차나 리치스태커가 컨테이너 사이를 움직입니다. 짐, 운전석 기둥, 큰 차체가 바로 옆의 보행자나 작은 특수차를 가립니다.",
  "Kiện hàng, cột cabin và thân máy của xe nâng container che người đi bộ hay xe nhỏ ngay sát bên. Người điều khiển ngồi cao nên vùng sát thân máy gần như không nhìn thấy. Người đi bộ không bước vào vùng xe nâng làm việc, đi đúng lối dành riêng và liên lạc với người điều khiển khi cần.":
    "컨테이너 지게차의 짐, 운전석 기둥, 차체가 바로 옆의 보행자나 작은 차를 가립니다. 운전자는 높이 앉아 차체 가까이는 거의 볼 수 없습니다. 보행자는 작업 구역으로 들어가지 말고, 정해진 통로로 다니고, 필요하면 운전자와 연락하세요.",
  "Đi bộ vào vùng mù thân xe nâng container đang làm việc.": "작업 중인 컨테이너 지게차 옆 사각지대로 걸어 들어가기.",
  "Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "지게차가 일하는 구역에 들어가지 마세요. 정해진 통로와 경고에 따르고, 필요하면 운전자와 연락하세요.",
  "Bạn thấy xe nâng đang chạy tới nhưng nghĩ người lái cũng thấy mình, nên rời lối đi bộ, đi tắt chéo sang văn phòng bãi. Thùng container đang nâng nằm ngang trước mũi che kín người lái. Bạn đi vào đúng chỗ không ai nhìn thấy.":
    "나는 지게차가 다가오는 것을 보지만, 운전자도 나를 볼 것이라고 생각해 보행 통로를 벗어나 야적장 사무실로 비스듬히 가로질러 간다. 들고 있는 컨테이너가 앞에 가로놓여 운전자 시야를 완전히 가린다. 나는 바로 아무도 볼 수 없는 곳으로 들어간다.",
  "Bạn đi hết lối đi bộ tới vạch sang ngang, dừng lại và gọi bộ đàm báo người lái xe nâng. Bạn chờ xe nâng qua hẳn, nhìn hai phía rồi mới đi trong vạch sang văn phòng bãi.":
    "나는 보행 통로를 따라 건너는 선까지 가서 멈추고 무전기로 지게차 운전자에게 알린다. 지게차가 다 지나가기를 기다린 뒤 양쪽을 보고, 선 안으로 야적장 사무실까지 걸어간다.",
  "Khu vực xe nâng, thiết bị cảng: chưa xác định được điều luật đường bộ phù hợp. Cần đối chiếu quy tắc an toàn của cảng và chuyên gia.":
    "지게차와 항만 장비 구역: 알맞은 도로 법 조항을 아직 정하지 못했습니다. 항만 안전 규칙과 전문가의 대조가 필요합니다.",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên. Cơ chế nguy hiểm là điểm mù xe nâng chuyên dụng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ vào vùng mù thân xe nâng container đang làm việc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "지게차나 리치스태커가 컨테이너 사이를 움직입니다. 짐, 운전석 기둥, 큰 차체가 바로 옆의 보행자나 작은 특수차를 가립니다. 위험의 원인은 컨테이너 지게차의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “작업 중인 컨테이너 지게차 옆 사각지대로 걸어 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ hoặc xe chuyên dụng nhỏ sát xe nâng container.": "컨테이너 지게차 옆에 바짝 붙은 보행자나 작은 특수차.",
  "Bãi xếp container có reach stacker nâng kiện hàng cao.": "리치스태커가 짐을 높이 드는 컨테이너 야적장.",
  "Xe nâng container lớn; người đi bộ hoặc xe kỹ thuật bên cạnh; chồng container.": "큰 컨테이너 지게차, 옆의 보행자나 작업차, 컨테이너 더미.",
  "Giả định: Lưu lượng hoạt động máy cao trong ca bốc xếp, người đi bộ phải bị hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 하역 시간에는 기계가 많이 움직이므로 보행자의 접근을 제한해야 합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển an toàn lao động, lối đi bộ cấm vào vùng máy hoạt động; không áp dụng biển đường phố.":
    "어울릴 수 있는 표지: 작업장 안전 표지, 기계 작업 구역으로 들어갈 수 없는 보행 통로. 거리 표지는 적용하지 않습니다.",
  "Cột cabin, khối container và tầm với nâng tạo nhiều vùng mù; phải giữ vùng cách ly an toàn quanh máy nâng. Phương án an toàn đề xuất: Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "운전석 기둥, 컨테이너, 들어 올리는 범위가 많은 사각지대를 만듭니다. 기계 주위에 안전한 출입 금지 구역을 두어야 합니다. 제안하는 안전한 방법: 지게차가 일하는 구역에 들어가지 마세요. 정해진 통로와 경고에 따르고, 필요하면 운전자와 연락하세요.",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp.":
    "트랙터가 트레일러를 야적장 칸으로 후진합니다. 긴 짐칸 뒤쪽으로 들어가는 사람이나 작은 차는 운전자가 직접 볼 수 없습니다.",
  "Rơ-moóc dài che hoàn toàn vùng phía sau khỏi tài xế đầu kéo đang lùi vào bãi. Người hoặc xe nhỏ đi vào đó nằm đúng trong đường lùi mà không ai thấy. Người đi bộ đứng ngoài hành lang lùi và theo người cảnh giới; tài xế chỉ lùi khi đã biết chắc phía sau trống.":
    "긴 트레일러가 야적장으로 후진하는 운전자에게서 뒤쪽을 완전히 가립니다. 거기에 들어간 사람이나 작은 차는 후진하는 길에 있지만 아무도 보지 못합니다. 보행자는 후진 통로 밖에 서서 유도원의 지시에 따르고, 운전자는 뒤가 비었다는 것을 확실히 알 때만 후진해야 합니다.",
  "Đi bộ phía sau rơ-moóc đang lùi trong bãi cảng.": "항만 야적장에서 후진하는 트레일러 뒤로 걷기.",
  "Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "후진 통로 밖에 서서 유도원과 표지에 따르세요. 운전자는 뒤의 사람과 물체를 파악할 수 있을 때만 후진하세요.",
  "Bạn rời lối đi bộ, đi tắt ngay sau đuôi các ô container. Container bên cạnh che chiếc rơ-moóc đang lùi vào ô trống. Thùng dài che hết phía sau nên người lái không thấy bạn, xe vẫn lùi.":
    "나는 보행 통로를 벗어나 컨테이너 칸들 바로 뒤로 질러간다. 옆 컨테이너가 빈 칸으로 후진하는 트레일러를 가린다. 긴 짐칸이 뒤를 모두 가려 운전자는 나를 보지 못하고, 차는 계속 후진한다.",
  "Người cảnh giới đứng ngoài vùng xe lùi, chỗ người lái thấy trong gương, và ra hiệu dừng. Bạn đứng chờ trên lối đi bộ. Xe vào chỗ và dừng hẳn, người cảnh giới vẫy tay thì bạn mới đi qua.":
    "유도원은 차가 후진하는 구역 밖, 운전자가 거울로 볼 수 있는 곳에 서서 멈추라고 손짓한다. 나는 보행 통로에서 기다린다. 차가 칸에 들어가 완전히 멈추고 유도원이 손짓한 뒤에야 지나간다.",
  "Khoản luật trích là trách nhiệm của người lái khi lùi xe. Bãi container là đường nội bộ: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của cảng.":
    "인용한 조항은 후진할 때 운전자의 책임입니다. 컨테이너 야적장은 내부 도로이므로, 도로교통 질서·안전법이 적용되는지는 적용 범위와 항만 내부 규칙을 더 확인해야 합니다.",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ phía sau rơ-moóc đang lùi trong bãi cảng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "트랙터가 트레일러를 야적장 칸으로 후진합니다. 긴 짐칸 뒤쪽으로 들어가는 사람이나 작은 차는 운전자가 직접 볼 수 없습니다. 위험의 원인은 컨테이너 야드의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “항만 야적장에서 후진하는 트레일러 뒤로 걷기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Đầu kéo lùi rơ-moóc, người hoặc xe nhỏ ở sau đuôi bị khuất.": "트레일러를 후진하는 트랙터, 뒷부분 뒤에 가려진 사람이나 작은 차.",
  "Bãi chờ cảng có ô container và đường thao tác lùi.": "컨테이너 칸과 후진 작업 통로가 있는 항만 대기장.",
  "Đầu kéo đang lùi; rơ-moóc dài; nhân viên bãi/xe kỹ thuật nhỏ phía sau.": "후진하는 트랙터, 긴 트레일러, 뒤쪽의 야적장 작업자나 작은 작업차.",
  "Giả định: Thiết bị di chuyển theo từng chuyến, có nhiều người hướng dẫn đỗ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 장비가 한 대씩 움직이며, 주차를 안내하는 사람이 여러 명입니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ nội bộ, vạch ô đỗ; tín hiệu người hướng dẫn nếu có.":
    "어울릴 수 있는 표지: 내부 속도 제한 표지, 주차 칸 선, 있다면 유도원의 신호.",
  "Đuôi rơ-moóc quét rộng khi lùi; cấm đi vào phần sau đầu kéo, ưu tiên người cảnh giới và vùng cấm. Phương án an toàn đề xuất: Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "후진할 때 트레일러 뒷부분이 넓게 쓸고 갑니다. 트랙터 뒤로 들어가지 말고, 유도원과 출입 금지 구역을 우선하세요. 제안하는 안전한 방법: 후진 통로 밖에 서서 유도원과 표지에 따르세요. 운전자는 뒤의 사람과 물체를 파악할 수 있을 때만 후진하세요.",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra.":
    "항만으로 가는 길에 길게 늘어선 컨테이너가 쪽문에서 나오는 보행자나 오토바이를 가립니다. 바깥 차로의 차는 갑자기 나오는 사람을 발견하기 어렵습니다.",
  "Hàng container chờ vào cảng che người đi bộ và xe máy từ cổng phụ khỏi xe chạy ở làn ngoài. Người bước ra từ khe giữa hai xe lớn thì xe làn ngoài chỉ thấy họ khi đã quá gần. Chờ ở điểm sang đường nhìn rõ, nhìn qua giữa các xe rồi mới đi.":
    "항만에 들어가려고 기다리는 컨테이너 줄이, 쪽문에서 나오는 보행자와 오토바이를 바깥 차로의 차에게서 가립니다. 사람이 큰 차 두 대 사이로 나오면, 바깥 차로의 차는 너무 가까워져서야 봅니다. 잘 보이는 건너는 곳에서 기다리고, 차들 사이로 살핀 뒤 가세요.",
  "Băng từ khe hàng xe container chờ cổng cảng ra đường.": "항만 문 앞에서 기다리는 컨테이너 차 줄 틈으로 도로 건너기.",
  "Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "잘 보이는 건너는 곳에서 기다리고, 큰 차들 사이를 살피세요. 줄 선 차 틈에서 튀어나가지 마세요.",
  "Bạn từ cổng phụ ra, thấy hàng xe container đứng yên nên len qua khe giữa hai xe để sang đường cho nhanh. Thùng xe cao che kín làn trong. Bạn vừa ló ra thì xe máy đã tới sát, hai bên không kịp tránh.":
    "나는 쪽문에서 나와 컨테이너 차 줄이 멈춘 것을 보고, 빨리 건너려고 두 차 사이 틈으로 비집고 나간다. 높은 짐칸이 안쪽 차로를 완전히 가린다. 막 나서자 오토바이가 바로 옆에 와 있어 서로 피하지 못한다.",
  "Bạn đi trên vỉa hè tới vạch qua đường phía sau đuôi hàng xe, chỗ không có xe nào che. Bạn thấy xe máy đang tới nên dừng chờ. Xe qua rồi, bạn nhìn hai phía, thấy trống mới đi trong vạch.":
    "나는 인도를 따라 줄 끝 뒤쪽, 차에 가리지 않는 횡단보도까지 간다. 오토바이가 오는 것이 보여 멈춰 기다린다. 지나간 뒤 양쪽을 보고 비었을 때만 선 안으로 건넌다.",
  "Mô phỏng dựng trên đường dẫn vào cảng. Nếu đoạn đường do cảng quản lý thì còn phải kiểm tra phạm vi áp dụng của luật và nội quy của khu vực.":
    "항만으로 가는 길을 배경으로 한 시뮬레이션입니다. 항만이 관리하는 도로라면 법의 적용 범위와 그 구역의 내부 규칙을 더 확인해야 합니다.",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng từ khe hàng xe container chờ cổng cảng ra đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "항만으로 가는 길에 길게 늘어선 컨테이너가 쪽문에서 나오는 보행자나 오토바이를 가립니다. 바깥 차로의 차는 갑자기 나오는 사람을 발견하기 어렵습니다. 위험의 원인은 컨테이너 야드의 사각지대입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “항만 문 앞에서 기다리는 컨테이너 차 줄 틈으로 도로 건너기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy hoặc người đi bộ từ cổng phụ bị dãy container chờ cảng che.": "쪽문에서 나온 오토바이나 보행자가 항만을 기다리는 컨테이너 줄에 가려진다.",
  "Đường dẫn cảng có nhiều xe container nối đuôi sát lề và đường nhỏ cắt ngang.":
    "컨테이너 차가 길가에 꼬리를 물고 늘어서 있고, 작은 길이 가로지르는 항만 진입로.",
  "Dãy container đứng chờ; xe máy từ cổng phụ; ô tô ở làn ngoài.": "서서 기다리는 컨테이너 줄, 쪽문에서 나오는 오토바이, 바깥 차로의 자동차.",
  "Giả định: Đông theo giờ mở cổng cảng, xe xếp hàng tạo hành lang nhìn hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 항만 문이 열리는 시간에 붐비며, 줄 선 차들이 시야를 좁힙니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208/R.122 tại đường nhánh nếu thực tế có; biển cấm dừng, đỗ theo tuyến.":
    "어울릴 수 있는 표지: 실제로 있다면 샛길에 W.208/R.122. 도로를 따라 정차·주차 금지 표지.",
  "Dãy xe đỗ như bức tường dài, khác một xe đỗ đơn lẻ; không băng ngang hàng xe chờ rồi lao sang làn ngoài. Phương án an toàn đề xuất: Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "서 있는 차들의 줄은 긴 벽 같아, 한 대만 주차한 차와 다릅니다. 기다리는 줄을 가로질러 바깥 차로로 튀어나가지 마세요. 제안하는 안전한 방법: 잘 보이는 건너는 곳에서 기다리고, 큰 차들 사이를 살피세요. 줄 선 차 틈에서 튀어나가지 마세요.",
  "Xe đầu kéo container tới ngã ba trong bãi cảng, xe phục vụ bãi từ đường nhánh đi ra sau góc container xếp cao.":
    "컨테이너 트랙터가 항만 야적장 삼거리에 다다르고, 높이 쌓인 컨테이너 모퉁이 뒤 샛길에서 작업차가 나온다.",
  "Container xếp chồng che đường nhánh, hai xe chỉ thấy nhau khi đã sát ngã ba.": "쌓인 컨테이너가 샛길을 가려, 두 차는 삼거리에 바짝 다가가서야 서로를 본다.",
  "Xe nâng đang giữ một container ngang trước mũi, công nhân đi bộ ngay phía trước trong vùng người lái không nhìn thấy.":
    "지게차가 앞에서 컨테이너를 가로로 들고 있고, 작업자가 운전자가 볼 수 없는 바로 앞을 걸어간다.",
  "Thùng container đang nâng che kín người đi bộ phía trước xe.": "들어 올린 컨테이너가 차 앞의 보행자를 완전히 가린다.",
  "Xe đầu kéo đang lùi rơ-moóc vào ô trống giữa hai dãy container, công nhân đi bộ sắp băng qua ngay phía sau.":
    "트랙터가 두 줄의 컨테이너 사이 빈 칸으로 트레일러를 후진하고, 작업자가 바로 뒤를 가로지르려 한다.",
  "Phía sau rơ-moóc dài là chỗ người lái không nhìn thấy.": "긴 트레일러 뒤쪽은 운전자가 볼 수 없는 곳이다.",
  "Công nhân len qua khe giữa hai xe container đang xếp hàng, xe máy chạy tới ở làn bên trong bị thùng xe che khuất.":
    "작업자가 줄 선 컨테이너 차 두 대 사이로 비집고 나오는데, 안쪽 차로로 달려오는 오토바이가 짐칸에 가려져 있다.",
  "Hàng xe container che xe máy đang chạy tới.": "컨테이너 차 줄이 달려오는 오토바이를 가린다.",
};
export default dict;
