// Từ điển Thoát Điểm Mù – nhóm 14 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người.":
    "짐을 실은 트럭이 선착장 경사로를 내려가고, 차체가 바로 옆을 걷는 사람을 가립니다. 운전자나 뒤차가 사람을 보지 못할 수 있습니다.",
  "Xe tải xuống dốc cầu dẫn bến phà, thân xe che người đi bộ sát bên khỏi tài xế và các xe phía sau. Người đi sát đuôi hay hông xe tải nằm ở chỗ không ai nhìn thấy. Đứng ngoài lối xe chạy và chờ xe lên xuống xong theo hướng dẫn của nhân viên phà.":
    "선착장 경사로를 내려가는 트럭의 차체가 바로 옆 보행자를 운전자와 뒤차 모두에게서 가립니다. 트럭 뒤나 옆에 바짝 붙어 걷는 사람은 아무도 볼 수 없는 자리에 있습니다. 차가 다니는 길 밖에 서서, 선착장 직원의 안내에 따라 차가 다 타고 내리기를 기다리세요.",
  "Đi bộ sát đuôi xe tải đang lên/xuống phà.": "배에 타거나 내리는 트럭 바로 뒤에서 걷기.",
  "Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "선착장 직원의 안내에 따르세요. 차들이 차례로 다 타고 내리기를 기다리고, 차가 움직이는 구역 밖에 서세요.",
  "Bạn đi bộ xuống phà cùng lúc với xe tải, sát hông phải của xe. Chỗ này là điểm mù, tài xế không thấy bạn. Vừa xuống tới sàn phà, xe đánh lái sang phải để vào hàng đỗ và ép trúng bạn.":
    "나는 트럭과 동시에 차 오른쪽 바로 옆을 걸어 배로 내려간다. 이곳은 사각지대라 운전자는 나를 보지 못한다. 갑판에 닿자마자 차가 주차 줄로 들어가려고 오른쪽으로 핸들을 꺾어 나를 친다.",
  "Bạn đứng ở khu chờ trên bờ, cách xa lối xe chạy. Xe tải xuống phà trước và dừng hẳn. Nhân viên bến phà ra hiệu, bạn nhìn lại hai bên rồi mới đi bộ xuống, vào lối dành cho hành khách.":
    "나는 차가 다니는 길에서 멀리 떨어진 기슭의 대기 구역에 선다. 트럭이 먼저 내려가 완전히 멈춘다. 선착장 직원이 신호하면 나는 양쪽을 다시 살핀 뒤 걸어 내려가 승객 통로로 들어간다.",
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ sát đuôi xe tải đang lên/xuống phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "짐을 실은 트럭이 선착장 경사로를 내려가고, 차체가 바로 옆을 걷는 사람을 가립니다. 운전자나 뒤차가 사람을 보지 못할 수 있습니다. 위험의 원인은 사각지대와 선착장에서의 동선 충돌입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “배에 타거나 내리는 트럭 바로 뒤에서 걷기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe tải xuống phà, người đi bộ đi sát cạnh bị thân xe che.": "배로 내려가는 트럭, 바로 옆에서 걷다가 차체에 가려진 보행자.",
  "Dốc cầu dẫn bến phà, mặt đường hẹp, khu vực xếp hàng và hành khách.": "선착장 경사로로, 노면이 좁고 줄 서는 구역과 승객이 있습니다.",
  "Xe tải đang xuống dốc; hành khách đi bộ; nhân viên bến phà.": "경사로를 내려가는 트럭, 걷는 승객, 선착장 직원.",
  "Giả định: Dồn đông theo chuyến phà, hành khách đi bộ xen lẫn xe hàng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 배편마다 몰리며, 걷는 승객과 화물차가 섞입니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.217 bến phà trên đường tiếp cận; biển nội quy và hiệu lệnh nhân viên.":
    "어울릴 수 있는 표지: 다가가는 도로에 선착장 표지 W.217. 규칙 안내판과 직원의 지시.",
  "Giữ hành lang người đi bộ tách khỏi xe tải trên dốc, tuân theo điều phối tại bến, không đi sát bên thân xe lớn. Phương án an toàn đề xuất: Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "경사로에서 보행자 길을 트럭과 분리하고, 선착장 안내에 따르며, 큰 차 옆에 바짝 붙어 걷지 마세요. 제안하는 안전한 방법: 선착장 직원의 안내에 따르세요. 차들이 차례로 다 타고 내리기를 기다리고, 차가 움직이는 구역 밖에 서세요.",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính.":
    "오토바이가 선착장 진입로에서 지방도로로 나갑니다. 배를 기다리는 차 줄이나 매점이 큰길의 차량 흐름을 가립니다.",
  "Hàng xe chờ phà và quầy bán hàng che tầm nhìn từ đường dẫn bến phà ra tỉnh lộ. Người đi xe máy ra không thấy xe trên đường chính, và xe đó cũng không thấy họ. Dừng ở mép đường, nhìn hai phía rồi nhường xe đường chính trước khi lên.":
    "배를 기다리는 차 줄과 매점이 선착장 진입로에서 지방도로를 보는 시야를 가립니다. 나오는 오토바이 운전자는 큰길의 차를 볼 수 없고, 그 차도 그 사람을 볼 수 없습니다. 길가에서 멈춰 양쪽을 보고, 큰길 차에 양보한 뒤 나가세요.",
  "Xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát.": "오토바이가 선착장에서 살피지 않고 큰길로 바로 달려 나가기.",
  "Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "도로에 들어가는 끝에서 멈춰 양쪽을 보고, 큰길 차에 양보하고, 안전할 때 나가세요.",
  "Vừa rời bến phà, bạn chạy thẳng ra tỉnh lộ để rẽ phải. Hàng xe chờ phà và quầy bán hàng ở góc đường che hết phía bên trái. Ló ra khỏi quầy hàng mới thấy ô tô đang tới, cả hai đều phanh không kịp.":
    "선착장을 막 떠난 나는 우회전하려고 바로 지방도로로 나간다. 배를 기다리는 차 줄과 모퉁이의 매점이 왼쪽을 모두 가린다. 매점을 벗어나서야 오는 자동차가 보이고, 둘 다 브레이크가 늦다.",
  "Tới gần tỉnh lộ, bạn giảm tốc, xi nhan phải và dừng trước vạch. Quầy hàng còn che bên trái nên bạn nhích lên từng chút tới mép đường, nhìn cả hai phía. Có ô tô đang tới, bạn nhường cho xe đi qua rồi mới rẽ phải.":
    "지방도로 가까이에서 나는 속도를 줄이고 오른쪽 방향지시등을 켜고 선 앞에 멈춘다. 매점이 아직 왼쪽을 가려, 조금씩 길가까지 나가 양쪽을 본다. 자동차가 오고 있어 지나가게 한 뒤 우회전한다.",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 선착장 진입로에서 지방도로로 나갑니다. 배를 기다리는 차 줄이나 매점이 큰길의 차량 흐름을 가립니다. 위험의 원인은 사각지대와 선착장에서의 동선 충돌입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “오토바이가 선착장에서 살피지 않고 큰길로 바로 달려 나가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy từ bến phà nhập tỉnh lộ, xe đường chính bị hàng chờ phà che.": "선착장에서 지방도로로 들어가는 오토바이, 배를 기다리는 줄에 가려진 큰길의 차.",
  "Nút giao đường dẫn phà và tỉnh lộ, có hàng ô tô chờ sát lề.": "선착장 진입로와 지방도로가 만나는 곳으로, 자동차가 길가에 줄지어 기다립니다.",
  "Xe máy rời phà; ô tô chờ phà; xe máy/ô tô trên tỉnh lộ.": "배에서 나온 오토바이, 배를 기다리는 자동차, 지방도로의 오토바이나 자동차.",
  "Giả định: Đông từng đợt khi phà cập bến, ngoài thời điểm có thể rất thưa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 배가 닿을 때마다 한꺼번에 붐비고, 다른 때는 매우 한산할 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.217 bến phà; W.208 hoặc R.122 ở đường phụ nếu có.": "어울릴 수 있는 표지: 선착장 표지 W.217. 샛길에 있다면 W.208 또는 R.122.",
  "Hàng xe chờ tạo màn che tĩnh, không thể dùng khoảng trống giữa hàng chờ để suy luận đường chính an toàn. Phương án an toàn đề xuất: Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "기다리는 차 줄은 움직이지 않는 막입니다. 줄 사이의 틈을 보고 큰길이 안전하다고 짐작하면 안 됩니다. 제안하는 안전한 방법: 도로에 들어가는 끝에서 멈춰 양쪽을 보고, 큰길 차에 양보하고, 안전할 때 나가세요.",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần.":
    "보행자가 차 줄 사이를 걷다가 배에 타거나 내리려는 높은 차 바로 앞에 멈춥니다. 운전자는 가까이 있는 사람을 보지 못할 수 있습니다.",
  "Đầu ô tô cao che người đứng sát mũi xe khỏi tầm mắt tài xế. Trên phà chật, ô tô có thể bắt đầu chạy khi được lệnh mà tài xế không biết có người ngay trước xe. Đứng đúng chỗ dành cho hành khách theo hướng dẫn thuyền viên, tránh xa đầu và đuôi xe.":
    "높은 차의 앞부분이 바로 앞에 선 사람을 운전자의 시야에서 가립니다. 좁은 배 위에서는 지시가 나면 차가 움직일 수 있는데, 운전자는 바로 앞에 사람이 있는 줄 모릅니다. 선원의 안내에 따라 승객 자리에 서고, 차의 앞과 뒤에서 멀리 떨어지세요.",
  "Đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà.": "배 위에서 차가 곧 움직일 때 바로 앞에 서 있기.",
  "Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "선원의 안내에 따라 승객 자리에 있고, 움직이는 차의 앞뒤 구역을 피하세요.",
  "Phà vừa cập bến, bạn rời lối hành khách, len qua giữa các xe rồi đứng ngay trước đầu xe tải để nhìn lên bờ. Đầu xe cao che mất bạn. Tới lượt lên bờ, tài xế cho xe chạy mà không biết có người đứng sát mũi xe.":
    "배가 막 닿자 나는 승객 통로를 떠나 차 사이로 비집고 가서, 기슭을 보려고 트럭 바로 앞에 선다. 높은 앞부분이 나를 가린다. 올라갈 차례가 되자 운전자는 바로 앞에 사람이 있는 줄 모르고 차를 움직인다.",
  "Bạn đứng ở lối dành cho hành khách, xa đầu và đuôi xe. Phà cập bến, nhân viên ra hiệu, người đi bộ lên bờ trước. Bạn đi hẳn về khu chờ, xe tải mới bắt đầu chạy lên.":
    "나는 차의 앞과 뒤에서 떨어진 승객 통로에 선다. 배가 닿고 직원이 신호하면 걷는 사람이 먼저 올라간다. 내가 대기 구역까지 다 간 뒤에야 트럭이 올라가기 시작한다.",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "보행자가 차 줄 사이를 걷다가 배에 타거나 내리려는 높은 차 바로 앞에 멈춥니다. 운전자는 가까이 있는 사람을 보지 못할 수 있습니다. 위험의 원인은 사각지대와 선착장에서의 동선 충돌입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “배 위에서 차가 곧 움직일 때 바로 앞에 서 있기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ đứng sát đầu ô tô trên phà.": "배 위에서 자동차 바로 앞에 선 보행자.",
  "Sàn phà hoặc đường dẫn với hàng ô tô đỗ sát nhau, diện tích di chuyển hẹp.": "차가 바짝 줄지어 선 갑판이나 진입로로, 움직일 공간이 좁습니다.",
  "Ô tô SUV chuẩn bị tiến; hành khách đang đứng sát mũi; nhân viên điều phối.": "앞으로 가려는 SUV, 앞부분에 바짝 선 승객, 안내하는 직원.",
  "Giả định: Mật độ người và xe đông vào lúc rời phà nhưng vận tốc xe rất thấp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 배에서 내릴 때 사람과 차가 많지만 차의 속도는 매우 낮습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển nội quy trên phà và hướng dẫn nhân viên, không áp dụng tùy tiện biển đường bộ.":
    "어울릴 수 있는 표지: 배 위의 규칙 안내판과 직원의 안내. 도로 표지를 함부로 적용하지 마세요.",
  "Trên phà có chuyển động mặt sàn và khoảng trống nhỏ; chỉ đứng ở vùng hành khách quy định, không len giữa hàng xe. Phương án an toàn đề xuất: Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "배에서는 갑판이 움직이고 틈이 좁습니다. 정해진 승객 구역에만 서고, 차 줄 사이로 비집고 들어가지 마세요. 제안하는 안전한 방법: 선원의 안내에 따라 승객 자리에 있고, 움직이는 차의 앞뒤 구역을 피하세요.",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu.":
    "작은 배가 강의 뱃길이 만나는 곳을 지나려 하지만, 큰 화물선의 선체가 뒤나 건너편에서 오는 다른 배를 가립니다.",
  "Thân tàu hàng lớn che ghe nhỏ khỏi các phương tiện đang tới từ phía sau hoặc bên kia tàu. Ghe cắt ngang trước mũi tàu thì không thấy phương tiện đó, còn tàu lớn cũng khó thấy ghe nhỏ sát mũi. Ghe cần giữ xa luồng tàu lớn, chờ tàu qua và nhìn hết các hướng rồi mới qua luồng theo quy tắc đường thủy.":
    "큰 화물선의 선체가 뒤나 건너편에서 오는 배들에게서 작은 배를 가립니다. 작은 배가 뱃머리 앞을 가로지르면 그 배들을 볼 수 없고, 큰 배도 뱃머리에 바짝 붙은 작은 배를 보기 어렵습니다. 작은 배는 큰 배의 뱃길에서 떨어져 지나가기를 기다리고, 모든 방향을 본 뒤 물길 규칙에 따라 건너야 합니다.",
  "Ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn.": "작은 배가 시야를 확인하지 않고 큰 배의 뱃머리 바로 앞을 가로지르기.",
  "Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "큰 배의 뱃길과 거리를 두고, 배가 올 수 있는 모든 방향을 살피세요. 물길 규칙에 따라 안전한 틈을 기다리세요.",
  "Ghe của bạn từ kênh nhánh ra sông, thấy tàu hàng còn cách một đoạn nên cắt ngang trước mũi tàu. Thân tàu cao che kín phía bên kia. Vừa qua khỏi mũi tàu thì gặp ghe máy đang vượt lên ở bên đó, ghe không dừng gấp được nên hai ghe đâm nhau.":
    "내 배가 샛수로에서 강으로 나와, 화물선이 아직 조금 멀다고 보고 뱃머리 앞을 가로지른다. 높은 선체가 건너편을 완전히 가린다. 뱃머리를 막 지나자 그쪽에서 앞질러 오던 모터배를 만난다. 배는 급히 멈출 수 없어 두 배가 부딪친다.",
  "Bạn cho ghe chậm lại, chờ trong miệng kênh, không cắt trước mũi tàu lớn. Tàu hàng và chiếc ghe máy bị tàu che đều đi qua hết. Bạn nhìn cả hai phía thấy sông trống rồi mới cho ghe qua, ở phía sau tàu.":
    "나는 배를 늦추고 수로 어귀에서 기다리며, 큰 배의 뱃머리 앞을 가로지르지 않는다. 화물선과 그 뒤에 가려져 있던 모터배가 모두 지나간다. 양쪽을 보고 강이 빈 것을 확인한 뒤 큰 배 뒤쪽으로 건넌다.",
  "Hành trình của ghe, tàu trên sông không thuộc Luật Trật tự, an toàn giao thông đường bộ. Cần đối chiếu pháp luật về giao thông đường thủy nội địa và quy định về luồng chạy; hiện chưa có văn bản này trong kho căn cứ.":
    "강에서 배가 다니는 일은 도로교통 질서·안전법의 대상이 아닙니다. 내륙 물길 교통 법률과 뱃길 규정과 대조해야 하며, 현재 근거 자료에는 이 문서가 없습니다.",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu. Cơ chế nguy hiểm là che khuất tầm nhìn trên đường thủy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "작은 배가 강의 뱃길이 만나는 곳을 지나려 하지만, 큰 화물선의 선체가 뒤나 건너편에서 오는 다른 배를 가립니다. 위험의 원인은 물길에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “작은 배가 시야를 확인하지 않고 큰 배의 뱃머리 바로 앞을 가로지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ghe nhỏ bị tàu hàng che tàu khác khi cắt luồng sông.": "강의 뱃길을 건널 때 화물선에 다른 배가 가려지는 작은 배.",
  "Ngã ba sông hoặc tuyến vận tải thủy có tàu hàng lớn đi qua.": "강이 만나는 곳이나 수운 뱃길로, 큰 화물선이 지나갑니다.",
  "Ghe hoặc xuồng nhỏ; tàu hàng phía trước; phương tiện thủy khác bị che.": "작은 배, 앞의 화물선, 가려진 다른 배.",
  "Giả định: Luồng ít đến trung bình, nhưng ghe nhỏ khó nhận rõ qua tàu lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 배는 적거나 보통이지만, 큰 배 옆의 작은 배는 분명히 알아보기 어렵습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Hệ thống báo hiệu đường thủy nội địa tương ứng, KHÔNG gán biển đường bộ QCVN 41.":
    "어울릴 수 있는 표지: 그에 맞는 내륙 물길 표지. QCVN 41 도로 표지를 적용하지 마세요.",
  "Khác 100 tình huống đường bộ: phải tách quy tắc an toàn giao thông thủy nội địa, không đi vào phía khuất thân tàu lớn khi chưa quan sát được luồng. Phương án an toàn đề xuất: Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "도로 상황 100개와 달리, 내륙 물길 교통안전 규칙으로 따로 다루어야 합니다. 뱃길이 보이지 않는데 큰 배 선체의 가려진 쪽으로 들어가지 마세요. 제안하는 안전한 방법: 큰 배의 뱃길과 거리를 두고, 배가 올 수 있는 모든 방향을 살피세요. 물길 규칙에 따라 안전한 틈을 기다리세요.",
  "Một hành khách đứng trong vòng đỏ ngay bên phải thùng xe tải lớn trên sàn phà, sát cabin xe.":
    "갑판에서 한 승객이 큰 트럭 짐칸 오른쪽 바로 옆, 운전석 가까이의 빨간 원 안에 서 있다.",
  "Hành khách đi bộ lọt vào vùng mù của xe tải xuống phà.": "걷는 승객이 배로 내려가는 트럭의 사각지대에 들어간다.",
  "Xe máy từ bến phà tới vạch dừng, ô tô xanh trên tỉnh lộ vừa ló ra sau thùng xe tải ở góc trái.":
    "선착장에서 온 오토바이가 정지선에 이르렀을 때, 지방도로의 파란 차가 왼쪽 모퉁이 트럭 짐칸 뒤에서 막 나타났다.",
  "Ô tô trên tỉnh lộ ló ra sau xe tải ở lối ra bến phà.": "선착장 출구에서 지방도로의 자동차가 트럭 뒤에서 나타난다.",
  "Hành khách đứng trong hình tròn đỏ ngay trước mũi xe tải đang chờ lên bờ từ sàn phà.":
    "갑판에서 기슭으로 올라가기를 기다리는 트럭 바로 앞 빨간 원 안에 승객이 서 있다.",
  "Hành khách đứng ngay trước đầu xe tải trên phà.": "승객이 배 위의 트럭 바로 앞에 서 있다.",
  "Hai ghe nhỏ màu nâu hội tụ gần mũi tàu lớn, một ghe vừa vượt lên từ phía bên kia thân tàu.":
    "갈색 작은 배 두 척이 큰 배의 뱃머리 가까이에서 만나고, 한 척은 선체 건너편에서 막 나온 참이다.",
  "Ghe máy vừa xuất hiện từ phía bên kia tàu lớn.": "모터배가 큰 배 건너편에서 막 나타났다.",
};
export default dict;
