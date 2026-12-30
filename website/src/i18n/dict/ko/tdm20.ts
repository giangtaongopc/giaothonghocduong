// Từ điển Thoát Điểm Mù – nhóm 20 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ. Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên người đi xe máy không thấy tàu đang tới.":
    "빨간불이 깜빡이고 종이 울리며 차단기가 내려오고 있습니다. 건널목에 바짝 붙은 집들이 철길 쪽 시야를 가려 오토바이 운전자는 오는 열차를 볼 수 없습니다.",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên không thấy tàu không có nghĩa là không có tàu. Đèn đỏ nhấp nháy, chuông kêu, cần chắn bắt đầu hạ là báo tàu sắp tới, mà tàu không thể dừng nhanh như xe. Dừng trước vạch, chờ tàu qua, đèn tắt và cần chắn mở hẳn mới đi.":
    "건널목에 바짝 붙은 집들이 철길 쪽 시야를 가리므로, 열차가 보이지 않는다고 열차가 없는 것은 아닙니다. 빨간불이 깜빡이고 종이 울리고 차단기가 내려오기 시작하면 열차가 곧 온다는 뜻이며, 열차는 자동차처럼 빨리 멈출 수 없습니다. 정지선 앞에 멈추고, 열차가 지나가고 불이 꺼지고 차단기가 완전히 열린 뒤 가세요.",
  "Thấy đèn đỏ nhấp nháy, cần chắn đang hạ mà vẫn cố lách qua.": "빨간불이 깜빡이고 차단기가 내려오는데도 억지로 빠져나가려 하기.",
  "Dừng trước vạch ngay khi đèn đỏ nhấp nháy, chuông kêu; theo hiệu lệnh của người gác chắn; tàu qua hết, cần chắn mở hẳn, nhìn hai phía rồi mới đi.":
    "빨간불이 깜빡이고 종이 울리면 바로 정지선 앞에 멈추세요. 건널목 관리원의 지시에 따르세요. 열차가 다 지나가고 차단기가 완전히 열리면 양쪽을 본 뒤 가세요.",
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ xuống. Nhà hai bên che kín đường ray, bạn không thấy tàu nên tăng tốc lách qua dưới cần chắn. Người gác chắn chạy ra dang tay chặn, bạn phanh gấp và dừng ngay trước đường ray. Vừa dừng thì đoàn tàu lao qua. Không có người gác ngăn lại thì bạn đã bị tàu tông. Nhiều đường ngang dùng cần chắn tự động, không có ai ra ngăn.":
    "빨간불이 깜빡이고 종이 울리며 차단기가 내려온다. 양쪽 집이 철길을 완전히 가려 열차가 보이지 않자, 나는 속도를 올려 차단기 아래로 빠져나가려 한다. 관리원이 뛰어나와 두 팔을 벌려 막고, 나는 급브레이크를 잡아 철길 바로 앞에 멈춘다. 멈추자마자 열차가 지나간다. 관리원이 막지 않았다면 나는 열차에 치였을 것이다. 많은 건널목은 자동 차단기만 있고 막아 줄 사람이 없다.",
  "Đèn đỏ vừa nhấp nháy, chuông vừa kêu là bạn giảm tốc và dừng hẳn trước vạch, dù chưa thấy tàu vì nhà che khuất. Cần chắn hạ xuống, người gác giơ cờ đỏ, đoàn tàu chạy qua. Khi tàu qua hết, đèn tắt, cần chắn mở hẳn, bạn nhìn cả hai phía rồi mới đi.":
    "빨간불이 깜빡이고 종이 울리자마자, 집에 가려 열차가 아직 보이지 않아도 나는 속도를 줄여 정지선 앞에 완전히 멈춘다. 차단기가 내려오고 관리원이 빨간 깃발을 들고 열차가 지나간다. 열차가 다 지나가고 불이 꺼지고 차단기가 완전히 열리면, 양쪽을 모두 본 뒤 간다.",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt; người đi xe máy chỉ thấy đoàn tàu khi đã tiến rất gần đường ray. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: qua đường ngang không rào chắn dù nhà che hướng tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "건널목에 바짝 붙은 집들이 철길 쪽 시야를 가려, 오토바이 운전자는 철길에 아주 가까워져서야 열차를 봅니다. 위험한 이유는 건널목의 시야가 막히는 것입니다. 도로 이용자는 충돌 지점에 이를 때까지 앞의 대상이나 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: 집들이 열차 방향을 가리는데 차단기 없는 건널목을 건너기. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/xe đạp điện qua đường ngang, tàu hỏa bị nhà cửa che.": "건널목을 건너는 오토바이나 전기자전거, 집에 가려진 열차.",
  "Đường khu dân cư cắt ngang đường sắt, có người gác, đèn, chuông và cần chắn; nhà xây sát hai bên.":
    "철길과 만나는 주택가 도로로, 관리원과 경고등, 종, 차단기가 있고 양쪽에 집이 바짝 붙어 있습니다.",
  "Xe máy tới đường ngang; đoàn tàu đang tới; người gác chắn; nhà che dọc đường ray.":
    "건널목에 다다른 오토바이, 다가오는 열차, 건널목 관리원, 철길을 가리는 집들.",
  "Giả định: Ít phương tiện đường bộ nhưng tàu chạy có lịch riêng, không thể dựa vào đường vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 도로 차량은 적지만 열차는 자기 시간표대로 다니므로, 길이 비었다고 믿으면 안 됩니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Biển W.210 “Giao nhau với đường sắt có rào chắn”, đèn đỏ nhấp nháy, chuông báo, cần chắn, vạch dừng xe.":
    "W.210 ‘차단기 있는 철길 건널목’ 표지, 깜빡이는 빨간불, 경고 종, 차단기, 정지선.",
  "Đường ngang có nơi do người gác đóng chắn, có nơi chắn tự động hạ. Nơi nào cũng vậy: đèn nháy, chuông kêu hoặc chắn đang hạ là phải dừng trước vạch, không cố lách qua.":
    "건널목에는 관리원이 차단기를 닫는 곳도, 자동으로 내려오는 곳도 있습니다. 어디나 같습니다. 불이 깜빡이거나 종이 울리거나 차단기가 내려오면 정지선 앞에 멈추고, 억지로 빠져나가지 마세요.",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí.":
    "앞에서 열차를 기다리며 선 트럭 때문에, 뒤의 오토바이는 건널목 경고등이나 차단기를 보기 어려워 잘못된 자리까지 나아갈 수 있습니다.",
  "Xe tải chờ tàu phía trước che đèn báo và chắn của đường ngang. Người đi xe máy phía sau không biết tín hiệu đang báo gì nên dễ tiến lên theo xe khác. Giữ khoảng cách để thấy đèn và vạch dừng, chỉ đi khi đã tự xác nhận đường ngang an toàn.":
    "앞에서 열차를 기다리는 트럭이 건널목의 경고등과 차단기를 가립니다. 뒤의 오토바이 운전자는 어떤 신호가 나오는지 몰라 다른 차를 따라 나아가기 쉽습니다. 불과 정지선이 보이게 거리를 두고, 건널목이 안전한지 스스로 확인한 뒤에만 가세요.",
  "Đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo.": "경고등을 보지 못한 채 트럭을 따라 건널목 건너기.",
  "Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "신호와 정지선이 보이게 거리를 두고, 건널목이 안전한지 확인하기 전에는 앞차를 따라가지 마세요.",
  "Xe tải phía trước đang dừng, bạn không hiểu vì sao và sốt ruột. Thân xe tải che mất đèn đỏ đang nhấp nháy, cần chắn tự động đã hạ và cả phía tàu tới. Bạn vòng lên bên trái xe tải, đè lên vạch liền rồi lách qua đầu cần chắn. Qua khỏi đầu xe tải mới thấy tàu thì đã quá gần.":
    "앞의 트럭이 서 있는데 나는 이유를 몰라 조급해진다. 트럭 차체가 깜빡이는 빨간불, 내려온 자동 차단기, 열차가 오는 쪽까지 가린다. 나는 트럭 왼쪽으로 돌아 실선을 밟고 차단기 끝을 비집고 나간다. 트럭 앞을 지나서야 열차가 보이는데 이미 너무 가깝다.",
  "Xe tải dừng thì bạn cũng dừng, cách đuôi xe khoảng 7 mét và đứng chếch sang phải để nhìn thấy đèn báo. Đèn đỏ còn nhấp nháy, bạn đứng yên chờ. Tàu qua hết, đèn tắt, cần chắn mở, xe tải đi trước. Bạn lên tới vạch, tự nhìn hai phía rồi mới qua, không đi theo đuôi xe tải.":
    "트럭이 멈추면 나도 뒤에서 약 7미터 떨어져 멈추고, 경고등이 보이도록 오른쪽으로 조금 비켜 선다. 빨간불이 깜빡이는 동안 그대로 기다린다. 열차가 다 지나가고 불이 꺼지고 차단기가 열리면 트럭이 먼저 간다. 나는 정지선까지 가서 스스로 양쪽을 본 뒤 건너며, 트럭 뒤만 따라가지 않는다.",
  "Khoản 1 Điều 24 áp dụng khi đèn đỏ còn nhấp nháy, chuông kêu hoặc chắn chưa mở xong. Khi đèn đã tắt vẫn nên tự nhìn hai phía.":
    "제24조 제1항은 빨간불이 아직 깜빡이거나, 종이 울리거나, 차단기가 완전히 열리지 않았을 때 적용됩니다. 불이 꺼진 뒤에도 스스로 양쪽을 봐야 합니다.",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "앞에서 열차를 기다리며 선 트럭 때문에, 뒤의 오토바이는 건널목 경고등이나 차단기를 보기 어려워 잘못된 자리까지 나아갈 수 있습니다. 위험의 원인은 건널목에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “경고등을 보지 못한 채 트럭을 따라 건널목 건너기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy phía sau xe tải chờ đường ngang, đèn/chắn bị thân tải che.": "건널목에서 기다리는 트럭 뒤의 오토바이, 트럭 차체에 가려진 불과 차단기.",
  "Đường ngang có tín hiệu, hàng xe chờ nhiều phương tiện.": "신호가 있는 건널목으로, 여러 차가 줄지어 기다립니다.",
  "Xe tải đỗ trước vạch; xe máy phía sau; đèn báo, cần chắn và tàu.": "정지선 앞에 선 트럭, 뒤의 오토바이, 경고등, 차단기, 열차.",
  "Giả định: Hàng chờ đông đúng giờ tàu tới; xe máy dễ tìm khe vượt lên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 열차가 올 때는 기다리는 줄이 붐비며, 오토바이가 틈을 찾아 앞서기 쉽습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.210/W.211 tùy dạng đường ngang, tín hiệu đèn và chắn thực tế.":
    "어울릴 수 있는 표지: 건널목 종류에 따라 W.210/W.211, 실제 신호등과 차단기.",
  "Không vượt qua hàng xe chờ hoặc đi qua khi không nhìn thấy tín hiệu; đứng đúng vị trí chờ đến khi có hiệu lệnh cho phép. Phương án an toàn đề xuất: Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "신호가 보이지 않을 때 기다리는 줄을 앞지르거나 건너지 마세요. 가도 된다는 신호가 날 때까지 올바른 자리에서 기다리세요. 제안하는 안전한 방법: 신호와 정지선이 보이게 거리를 두고, 건널목이 안전한지 확인하기 전에는 앞차를 따라가지 마세요.",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên.":
    "건널목 근처에 선 자동차나 버스가, 샛길에서 다가오는 차에게서 철길을 건너는 보행자를 가립니다.",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua ray, đối với xe tới từ đường bên. Đi sát xe lớn thì gặp người đi bộ ở khoảng cách rất gần. Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ.":
    "건널목 근처에 선 자동차나 버스가, 샛길에서 오는 차에게서 철길을 건너는 보행자를 가립니다. 큰 차에 바짝 붙어 가면 매우 가까운 거리에서 보행자를 만납니다. 속도를 줄이고, 앞지르지 말고, 정지선에 맞게 멈추고, 보행자에게 양보하세요.",
  "Đi sát xe lớn che người đi bộ tại khu vực ray tàu.": "철길 구역에서 보행자를 가리는 큰 차 옆을 바짝 지나기.",
  "Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "속도를 줄이고, 앞지르지 말고, 정지선에 맞게 멈추고, 규칙대로 건너는 보행자에게 양보하세요. 건널목 신호를 살피세요.",
  "Bạn từ đường bên rẽ phải vào đường có đường sắt cắt ngang. Xe buýt đang dừng trước vạch, bạn tưởng xe đậu nên vượt sát bên trái, đè lên vạch liền. Thân xe buýt che người đi bộ đang qua đường ngay trước đầu xe. Bạn vừa lên tới đầu xe buýt thì người đó bước ra, phanh không kịp.":
    "나는 샛길에서 오른쪽으로 돌아 철길이 가로지르는 도로로 들어간다. 버스가 정지선 앞에 멈춰 있는데, 나는 주차한 줄 알고 실선을 밟으며 왼쪽으로 바짝 앞지른다. 버스 차체가 바로 앞을 건너는 보행자를 가린다. 버스 앞에 이르자마자 그 사람이 나와 브레이크가 늦다.",
  "Thấy xe buýt dừng trước đường ray, bạn dừng lại phía sau, không vượt. Người đi bộ qua hết, xe buýt đi rồi bạn mới lên tới vạch dừng. Đèn báo tắt, cần chắn đang mở nhưng bạn vẫn dừng hẳn, nhìn cả hai phía đường ray, không có tàu và không có người qua đường mới đi tiếp.":
    "철길 앞에 멈춘 버스를 보고, 나는 뒤에 멈춰 앞지르지 않는다. 보행자가 다 건너고 버스가 간 뒤 정지선으로 올라간다. 경고등은 꺼지고 차단기가 열리고 있지만, 나는 다시 완전히 멈춰 철길 양쪽을 보고, 열차도 건너는 사람도 없을 때 계속 간다.",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe lớn che người đi bộ tại khu vực ray tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "건널목 근처에 선 자동차나 버스가, 샛길에서 다가오는 차에게서 철길을 건너는 보행자를 가립니다. 위험의 원인은 건널목에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “철길 구역에서 보행자를 가리는 큰 차 옆을 바짝 지나기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/ô tô đi gần ray, người đi bộ bị ô tô đỗ che.": "철길 가까이 가는 오토바이나 자동차, 서 있는 차에 가려진 보행자.",
  "Đường khu dân cư cắt ngang đường sắt có rào chắn, có xe lớn dừng gần lối qua.":
    "철길과 만나는 주택가 도로로, 차단기가 있고 건너는 길 가까이에 큰 차가 서 있습니다.",
  "Ô tô/xe buýt đứng gần đường ray; người đi bộ; xe máy đi ngang.": "철길 가까이에 선 자동차나 버스, 보행자, 지나가는 오토바이.",
  "Giả định: Trung bình tại khu dân cư có đường ray cắt qua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 철길이 가로지르는 주택가에서는 보통입니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Cả người đi bộ và xe đường bộ cần quan sát từ vị trí trống, không đi sát đầu hoặc đuôi xe lớn ở lối qua ray. Phương án an toàn đề xuất: Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "보행자도 도로의 차도 트인 자리에서 살펴야 합니다. 철길을 건너는 곳에서 큰 차 앞이나 뒤에 바짝 붙어 가지 마세요. 제안하는 안전한 방법: 속도를 줄이고, 앞지르지 말고, 정지선에 맞게 멈추고, 규칙대로 건너는 보행자에게 양보하세요. 건널목 신호를 살피세요.",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn.":
    "철길이 여러 개인 건널목에서, 막 지나간 열차가 반대 방향에서 오는 다른 열차를 가립니다. 건너는 사람은 이제 안전하다고 생각할 수 있습니다.",
  "Ở đường ngang nhiều ray, đoàn tàu thứ nhất che đoàn tàu thứ hai đang chạy ngược hướng trên ray bên cạnh. Tàu thứ nhất vừa qua, đường trông như trống trong khi tàu thứ hai sắp tới. Tiếp tục đứng chờ, nhìn lại tất cả các ray và chỉ qua khi tín hiệu cho phép.":
    "철길이 여러 개인 건널목에서, 첫 열차가 옆 철길을 반대로 달리는 두 번째 열차를 가립니다. 첫 열차가 막 지나가면 길이 빈 듯 보이지만 두 번째 열차가 곧 옵니다. 계속 서서 기다리며 모든 철길을 다시 보고, 신호가 허용할 때만 건너세요.",
  "Vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai.": "첫 열차가 지나가는 것을 보자마자 두 번째 철길 건너기.",
  "Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "계속 멈춰 모든 철길을 살피세요. 건널목 전체가 안전하고 신호가 허용할 때만 가세요.",
  "Đường ngang có hai đường ray, cần chắn đang đóng, đèn đỏ còn nhấp nháy. Đuôi tàu thứ nhất vừa đi qua là bạn chạy vội sang. Đoàn tàu đó vẫn đang che đường ray phía bên kia. Khi nó dạt ra thì tàu thứ hai chạy ngược chiều đã tới ngay trước mặt.":
    "철길이 두 개인 건널목, 차단기는 닫혀 있고 빨간불이 아직 깜빡인다. 첫 열차의 뒷부분이 막 지나가자 나는 서둘러 뛰어 건넌다. 그 열차가 아직 건너편 철길을 가리고 있다. 열차가 비키자 반대 방향의 두 번째 열차가 바로 앞에 와 있다.",
  "Tàu thứ nhất qua rồi nhưng đèn đỏ còn nhấp nháy, cần chắn chưa mở, nên bạn vẫn đứng sau vạch. Quả nhiên còn tàu thứ hai chạy trên đường ray bên kia. Khi cả hai tàu đã qua, đèn tắt và cần chắn mở, bạn nhìn hai phía cả hai đường ray rồi mới đi bộ sang.":
    "첫 열차가 지나갔지만 빨간불이 아직 깜빡이고 차단기가 열리지 않아, 나는 계속 정지선 뒤에 서 있다. 과연 건너편 철길로 두 번째 열차가 지나간다. 두 열차가 모두 지나가고 불이 꺼지고 차단기가 열리면, 두 철길의 양쪽을 모두 본 뒤 걸어서 건넌다.",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "철길이 여러 개인 건널목에서, 막 지나간 열차가 반대 방향에서 오는 다른 열차를 가립니다. 건너는 사람은 이제 안전하다고 생각할 수 있습니다. 위험의 원인은 건널목에서 시야가 가려지는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “첫 열차가 지나가는 것을 보자마자 두 번째 철길 건너기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Người đi bộ/xe máy qua đường ngang nhiều đường ray gặp tàu thứ hai.": "철길이 여러 개인 건널목에서 두 번째 열차를 만나는 보행자나 오토바이.",
  "Đường ngang có từ hai tuyến ray hoạt động, tầm nhìn bị đoàn tàu vừa đi qua.": "쓰이는 철길이 두 개 이상인 건널목으로, 막 지나간 열차가 시야를 가립니다.",
  "Đoàn tàu thứ nhất vừa qua; tàu thứ hai từ hướng khác; người muốn qua.": "막 지나간 첫 열차, 다른 방향에서 오는 두 번째 열차, 건너려는 사람.",
  "Giả định: Không phụ thuộc mật độ đường bộ; tàu thứ hai có thể xuất hiện ngay sau tàu trước. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 도로 교통량과 관계없습니다. 앞 열차 바로 뒤에 두 번째 열차가 나타날 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Đèn, chuông, cần chắn và biển đường ngang nhiều đường ray theo hiện trường.":
    "어울릴 수 있는 표지: 현장에 따른 신호등, 종, 차단기, 철길이 여러 개인 건널목 표지.",
  "Thấy tàu thứ nhất đã khuất không có nghĩa được qua; chỉ qua khi tín hiệu cho phép và bảo đảm tất cả đường ray đều an toàn. Phương án an toàn đề xuất: Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "첫 열차가 보이지 않는다고 건너도 되는 것은 아닙니다. 신호가 허용하고 모든 철길이 안전할 때만 건너세요. 제안하는 안전한 방법: 계속 멈춰 모든 철길을 살피세요. 건널목 전체가 안전하고 신호가 허용할 때만 가세요.",
  "Người gác chắn áo xanh dang tay cầm cờ đỏ chặn xe máy trước đường ray, đèn đỏ sáng, cần chắn đang hạ, tàu xanh sắp tới.":
    "파란 옷의 건널목 관리원이 두 팔을 벌리고 빨간 깃발을 들어 철길 앞에서 오토바이를 막는다. 빨간불이 켜지고 차단기가 내려오며 파란 열차가 곧 온다.",
  "Lách qua lúc cần chắn đang hạ, người gác phải chạy ra ngăn khi tàu đã tới gần.":
    "차단기가 내려올 때 빠져나가려 하자, 열차가 이미 가까워 관리원이 뛰어나와 막는다.",
  "Tàu hỏa đỏ tới đường ngang từ phía xe tải đang dừng chờ, xe máy đã lên gần thanh chắn.":
    "기다리는 트럭 쪽에서 빨간 열차가 건널목에 다다르고, 오토바이는 이미 차단기 가까이 올라와 있다.",
  "Xe tải dừng che hướng tàu đỏ đang tiến đến.": "멈춘 트럭이 다가오는 빨간 열차 쪽을 가린다.",
  "Từ tay lái thấy người đi bộ vừa lộ ra cạnh đầu xe buýt vàng trên vạch trắng, trước cần chắn đường sắt đang mở.":
    "핸들 너머로, 열리고 있는 철길 차단기 앞 흰 선 위에서 노란 버스 앞부분 옆으로 막 드러난 보행자가 보인다.",
  "Người đi bộ xuất hiện từ trước đầu xe buýt vàng.": "보행자가 노란 버스 앞부분에서 나타난다.",
  "Người đi bộ đứng ở lối qua hai đường ray khi đầu máy đỏ thứ hai ló ra bên cạnh đoàn tàu trắng xanh.":
    "두 철길을 건너는 곳에 보행자가 서 있고, 희고 파란 열차 옆으로 두 번째 빨간 기관차가 드러난다.",
  "Đoàn tàu trắng xanh vừa qua, đầu máy đỏ xuất hiện trên đường ray bên cạnh.": "희고 파란 열차가 막 지나갔는데, 옆 철길에 빨간 기관차가 나타난다.",
};
export default dict;
