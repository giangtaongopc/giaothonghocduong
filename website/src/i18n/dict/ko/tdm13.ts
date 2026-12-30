// Từ điển Thoát Điểm Mù – nhóm 13 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh.":
    "반대 방향의 오토바이 두 대가 한 대만 지날 수 있는 시골 다리로 올라갑니다. 다리 양 끝의 경사가 건너편 차를 가려, 꼭대기에 이르러서야 서로를 발견하고 피할 공간이 부족합니다.",
  "Dốc ở hai đầu cầu nông thôn che xe đang lên từ bên kia, và mặt cầu chỉ đủ cho một xe. Hai xe cùng tăng tốc lên dốc chỉ thấy nhau ở đỉnh cầu, khi không còn chỗ tránh. Giảm tốc trước dốc, đi sát phần đường mình và sẵn sàng nhường lượt thì một xe chờ, một xe qua.":
    "시골 다리 양 끝의 경사가 건너편에서 올라오는 차를 가리고, 다리는 한 대만 지날 너비입니다. 두 차가 모두 속도를 높여 오르면 꼭대기에서야 서로 보이고, 피할 곳이 없습니다. 경사 앞에서 속도를 줄이고, 내 쪽 도로로 붙고, 차례를 양보할 준비를 하면 한 대는 기다리고 한 대는 건넙니다.",
  "Hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường.": "두 오토바이가 먼저 가려고 한 차로 다리 꼭대기로 함께 속도 높이기.",
  "Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "다리 경사 앞에서 속도를 줄이고, 내 쪽 도로를 지키고, 교통 체계에 따라 차례로 건너세요. 안전하게 비켜 지나가세요.",
  "Cầu nhỏ chỉ đủ một làn nên ai cũng chạy giữa cầu. Bạn tăng ga lên dốc để qua trước, người đi xe máy bên kia cũng làm y như vậy. Dốc cầu che nên hai người không biết có nhau. Lên gần tới đỉnh mới thấy thì chỉ còn chừng một giây, lan can hai bên, không kịp tránh nhau.":
    "작은 다리는 한 차로라서 모두 다리 가운데로 달린다. 나는 먼저 건너려고 속도를 높여 오르고, 건너편 오토바이 운전자도 똑같이 한다. 다리 경사가 가려 서로 있는 줄 모른다. 꼭대기 가까이에서야 보았을 때는 1초쯤 남았고, 양쪽은 난간이라 피하지 못한다.",
  "Thấy biển cầu hẹp, bạn giảm tốc từ xa, tấp vào chỗ tránh trước chân cầu, bấm còi và nhìn lên đỉnh cầu. Có xe đã lên cầu trước, bạn chờ xe đó qua hẳn. Mặt cầu trống bạn mới lên, đi chậm qua đỉnh dốc.":
    "좁은 다리 표지를 보고 나는 멀리서부터 속도를 줄여, 다리 앞 비켜서는 곳에 붙고, 경적을 울리고 다리 꼭대기를 본다. 먼저 올라온 차가 있어 다 지나가기를 기다린다. 다리가 비자 올라가 꼭대기를 천천히 넘는다.",
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "반대 방향의 오토바이 두 대가 한 대만 지날 수 있는 시골 다리로 올라갑니다. 다리 양 끝의 경사가 건너편 차를 가려, 꼭대기에 이르러서야 서로를 발견하고 피할 공간이 부족합니다. 위험의 원인은 좁은 다리에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “두 오토바이가 먼저 가려고 한 차로 다리 꼭대기로 함께 속도 높이기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Hai xe máy ngược chiều trên cầu bê tông nông thôn hẹp.": "좁은 시골 콘크리트 다리 위, 반대 방향의 오토바이 두 대.",
  "Cầu nhỏ qua kênh có mặt cầu chỉ đủ một xe, độ dốc hai đầu lớn.": "수로를 건너는 작은 다리로, 한 대만 지날 너비이고 양 끝 경사가 가파릅니다.",
  "Hai xe máy; lan can cầu; đỉnh cầu che đầu xe phía đối diện.": "오토바이 두 대, 다리 난간, 상대 차 앞부분을 가리는 다리 꼭대기.",
  "Giả định: Lưu lượng thấp, nhịp xe ngẫu nhiên; hai xe tới cùng lúc là nguy cơ chính. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 교통량은 적고 차가 오는 때가 일정하지 않습니다. 두 대가 동시에 오는 것이 주된 위험입니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp nếu có; biển nhường đường qua nơi hẹp nếu thực địa sử dụng.":
    "어울릴 수 있는 표지: 있다면 좁은 다리 표지 W.212. 현장에서 쓴다면 좁은 곳 양보 표지.",
  "Phải dừng/nhường trước khi lên cầu khi không nhìn được bên kia, không tranh lên đỉnh cầu cùng xe đối diện. Phương án an toàn đề xuất: Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "건너편이 보이지 않으면 다리에 오르기 전에 멈추거나 양보하고, 맞은편 차와 꼭대기를 다투지 마세요. 제안하는 안전한 방법: 다리 경사 앞에서 속도를 줄이고, 내 쪽 도로를 지키고, 교통 체계에 따라 차례로 건너세요. 안전하게 비켜 지나가세요.",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn.":
    "자동차가 작은 다리를 건너는데, 난간과 다리 폭이 한정되어 있는데도 오토바이가 옆으로 앞지르려 합니다. 운전자는 옆에 바짝 붙은 오토바이를 보기 어렵고, 안전하게 비킬 차로도 없습니다.",
  "Cầu nhỏ chỉ đủ cho một xe, lan can sát hai bên nên không có chỗ tránh. Xe máy chen sát hông ô tô nằm trong vùng tài xế khó thấy và bị kẹp giữa ô tô với lan can. Chờ ô tô qua hết cầu rồi mới đi thì mỗi lúc chỉ có một xe trên mặt cầu hẹp.":
    "작은 다리는 한 대만 지날 너비이고 난간이 양쪽에 바짝 있어 비킬 곳이 없습니다. 자동차 옆으로 바짝 끼어든 오토바이는 운전자가 보기 어려운 구역에 있고, 자동차와 난간 사이에 끼입니다. 자동차가 다리를 다 건넌 뒤에 가면 좁은 다리 위에는 언제나 한 대만 있습니다.",
  "Xe máy chen sát hông ô tô khi cầu chỉ đủ một xe.": "한 대만 지날 수 있는 다리에서 오토바이가 자동차 옆으로 바짝 끼어들기.",
  "Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "한 차로의 좁은 다리에서 앞지르거나 끼어들지 마세요. 큰 차가 다리를 건너기를 기다리고 안전거리를 두세요.",
  "Ô tô đang đi giữa cầu hẹp, bạn thấy bên phải còn một khe nhỏ nên luồn lên. Lúc này bạn ở trong điểm mù gương phải của ô tô. Gần hết cầu, tài xế lái dần về bên phải đường mà không biết có bạn. Bạn bị ép vào lan can, không còn chỗ thoát.":
    "자동차가 좁은 다리 가운데를 달린다. 나는 오른쪽에 작은 틈을 보고 비집고 들어간다. 이제 나는 자동차 오른쪽 거울의 사각지대에 있다. 다리 끝 가까이에서 운전자는 내가 있는 줄 모르고 점점 오른쪽으로 간다. 나는 난간에 밀려 빠져나갈 곳이 없다.",
  "Cầu chỉ đủ một ô tô, bạn giảm tốc và dừng ở đầu cầu. Ô tô qua hết cầu, mặt cầu trống, bạn mới lên và đi giữa phần đường. Chờ vài giây thì không ai bị ép vào lan can.":
    "다리는 자동차 한 대만 지날 수 있어, 나는 속도를 줄여 다리 앞에 멈춘다. 자동차가 다 건너고 다리가 비자, 나는 올라가 도로 가운데로 간다. 몇 초만 기다리면 아무도 난간에 밀리지 않는다.",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy chen sát hông ô tô khi cầu chỉ đủ một xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 작은 다리를 건너는데, 난간과 다리 폭이 한정되어 있는데도 오토바이가 옆으로 앞지르려 합니다. 운전자는 옆에 바짝 붙은 오토바이를 보기 어렵고, 안전하게 비킬 차로도 없습니다. 위험의 원인은 좁은 다리에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “한 대만 지날 수 있는 다리에서 오토바이가 자동차 옆으로 바짝 끼어들기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy cố vượt song song ô tô trên cầu hẹp.": "좁은 다리에서 자동차와 나란히 앞지르려는 오토바이.",
  "Cầu nông thôn một làn, lan can cứng và không có lề thoát.": "한 차로의 시골 다리로, 난간이 단단하고 피할 가장자리가 없습니다.",
  "Ô tô con đang qua cầu; xe máy ép sát hông; lan can cầu.": "다리를 건너는 승용차, 옆에 바짝 붙은 오토바이, 다리 난간.",
  "Giả định: Ít xe nhưng không gian ngang luôn hạn chế bất kể lưu lượng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차는 적지만, 교통량과 관계없이 옆 공간은 늘 좁습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp, biển giới hạn chiều rộng nếu có.": "어울릴 수 있는 표지: 좁은 다리 표지 W.212, 있다면 너비 제한 표지.",
  "Lan can loại bỏ đường tránh, ô tô có vùng quan sát hông; xe máy cần đi sau chờ hết cầu, không luồn cạnh xe. Phương án an toàn đề xuất: Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "난간 때문에 피할 길이 없고 자동차 옆에는 보이지 않는 구역이 있습니다. 오토바이는 뒤에서 다리가 끝나기를 기다리고, 옆으로 비집고 들어가지 마세요. 제안하는 안전한 방법: 한 차로의 좁은 다리에서 앞지르거나 끼어들지 마세요. 큰 차가 다리를 건너기를 기다리고 안전거리를 두세요.",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ.":
    "오토바이가 다리 경사를 내려옵니다. 교대나 높은 난간이 다리 바로 아래 작은 길에서 나오는 자전거를 가려, 두 차가 갑자기 서로 앞에 나타납니다.",
  "Mố cầu và lan can cao che đoạn đường nhỏ sát chân cầu. Người đổ dốc rồi rẽ vào đó không thấy xe đạp đang đi ra, và xe đạp cũng không thấy họ. Giảm tốc từ trên cầu, nhìn qua mố cầu rồi mới rẽ thì còn đủ quãng để dừng hoặc nhường.":
    "교대와 높은 난간이 다리 바로 아래 작은 길을 가립니다. 내려와 그 길로 도는 사람은 나오는 자전거를 볼 수 없고, 자전거도 그 사람을 볼 수 없습니다. 다리 위에서부터 속도를 줄이고 교대 너머를 본 뒤 돌면 멈추거나 양보할 거리가 충분합니다.",
  "Đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu.": "다리 경사를 빠르게 내려와 교대 뒤를 확인하지 않고 샛길로 들어가기.",
  "Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "다리 위에서부터 속도를 줄이세요. 교대 뒤를 살피고, 큰길 차에 양보하고, 안전할 때만 방향을 바꾸세요.",
  "Bạn thả dốc cầu nhanh, tới sát chân cầu mới xi nhan rồi ôm cua vào đường nhỏ. Mố cầu và bụi cây rậm che đường nhỏ nên bạn không biết có xe đạp đang đi ra. Cua rộng làm bạn lấn sang phần đường của xe đạp, thấy nhau thì đã ở ngay trước mặt.":
    "나는 다리 경사를 빠르게 내려와 바로 아래에서야 방향지시등을 켜고 작은 길로 크게 돈다. 교대와 우거진 덤불이 길을 가려 자전거가 나오는 줄 모른다. 크게 돌아 자전거 쪽 도로로 들어가고, 서로 보았을 때는 바로 눈앞이다.",
  "Từ trên cầu bạn đã giảm tốc và bật xi nhan phải. Tới chân cầu, bạn đi thật chậm, nhìn qua mố cầu thì thấy xe đạp, dừng nhường cho xe đạp ra hẳn. Đường trống, bạn rẽ chậm, đi sát bên phải.":
    "나는 다리 위에서 이미 속도를 줄이고 오른쪽 방향지시등을 켠다. 다리 아래에서 아주 천천히 가며 교대 너머를 보다가 자전거를 보고, 멈춰 다 나오게 양보한다. 길이 비자 오른쪽으로 붙어 천천히 돈다.",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 다리 경사를 내려옵니다. 교대나 높은 난간이 다리 바로 아래 작은 길에서 나오는 자전거를 가려, 두 차가 갑자기 서로 앞에 나타납니다. 위험의 원인은 좁은 다리에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “다리 경사를 빠르게 내려와 교대 뒤를 확인하지 않고 샛길로 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy xuống dốc cầu; xe đạp từ đường nhỏ chân cầu.": "다리 경사를 내려오는 오토바이, 다리 아래 작은 길에서 오는 자전거.",
  "Đầu cầu cao với mố cầu và đường dân sinh giao sát dốc xuống.": "높은 다리의 끝으로 교대가 있고, 생활도로가 내리막 바로 아래에서 만납니다.",
  "Xe máy xuống dốc; xe đạp từ đường nhỏ; mố cầu chắn tầm nhìn.": "내려오는 오토바이, 작은 길에서 오는 자전거, 시야를 막는 교대.",
  "Giả định: Thưa trên đường nông thôn, góc nhìn chỉ mở khi xe đến gần chân cầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 시골길이라 차가 드물고, 다리 아래에 가까워져야 시야가 열립니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh phụ tùy tổ chức; W.212 nếu cầu hẹp.":
    "어울릴 수 있는 표지: 샛길에는 교통 체계에 따라 W.208/R.122, 다리가 좁으면 W.212.",
  "Xe xuống dốc khó phanh hơn và mố cầu chắn xe đạp; giảm tốc từ trên cầu, không đợi tới sát chân cầu. Phương án an toàn đề xuất: Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "내리막에서는 브레이크가 더 어렵고 교대가 자전거를 가립니다. 다리 아래에 이르기를 기다리지 말고 다리 위에서부터 속도를 줄이세요. 제안하는 안전한 방법: 다리 위에서부터 속도를 줄이세요. 교대 뒤를 살피고, 큰길 차에 양보하고, 안전할 때만 방향을 바꾸세요.",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước.":
    "앞에서 높은 짐을 실은 차가 좁은 다리 위의 보행자나 자전거를 가립니다. 뒤차는 앞에 사람이 있는 것을 알아보지 못한 채 앞지르려 합니다.",
  "Xe chở hàng cao phía trước che người đi bộ và xe đạp trên mặt cầu hẹp. Người phía sau định vượt mà không biết có người ngay trước xe hàng. Giữ khoảng cách, giảm tốc và không vượt khi chưa thấy rõ phía trước thì không bất ngờ gặp người trên cầu.":
    "앞의 높은 짐 실은 차가 좁은 다리 위의 보행자와 자전거를 가립니다. 뒷사람은 짐 실은 차 바로 앞에 사람이 있는 줄 모르고 앞지르려 합니다. 거리를 두고, 속도를 줄이고, 앞이 분명히 보이기 전에는 앞지르지 않으면 다리 위에서 갑자기 사람을 만나지 않습니다.",
  "Đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu.": "짐 실은 차에 바짝 붙어 다리 위 보행자를 보지 못하기.",
  "Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "살필 수 있는 거리를 두고 좁은 다리에서 속도를 줄이세요. 앞쪽 사람과 도로가 분명히 보이기 전에는 앞지르지 마세요.",
  "Bạn bám sát đuôi xe tải chở hàng cao, trước mắt chỉ thấy thùng xe. Sốt ruột vì xe tải chạy chậm, bạn lách sang trái để vượt ngay trên cầu hẹp. Người đi xe đạp ngược chiều bị thùng hàng che nãy giờ hiện ra ngay trước mặt, hai bên là xe tải và lan can.":
    "나는 높은 짐을 실은 트럭 뒤에 바짝 붙어 눈앞에 짐칸만 보인다. 트럭이 느려 조급해진 나는 좁은 다리 위에서 왼쪽으로 비켜 앞지른다. 짐칸에 가려져 있던 맞은편 자전거 탄 사람이 바로 앞에 나타나고, 양쪽은 트럭과 난간이다.",
  "Bạn giảm tốc, giữ khoảng cách khoảng 14 m với xe tải. Nhờ lùi xa ra, bạn nhìn được mặt cầu bên cạnh xe tải và thấy người đi xe đạp từ sớm. Bạn không vượt trên cầu hẹp, đi chậm sau xe tải, qua hết cầu và nhìn rõ phía trước rồi mới tính chuyện vượt.":
    "나는 속도를 줄여 트럭과 약 14 m 거리를 둔다. 멀리 물러나니 트럭 옆 다리 위가 보여 자전거 탄 사람을 일찍 발견한다. 좁은 다리에서 앞지르지 않고 트럭 뒤를 천천히 가다가, 다리를 다 건너 앞이 잘 보일 때 앞지르기를 생각한다.",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "앞에서 높은 짐을 실은 차가 좁은 다리 위의 보행자나 자전거를 가립니다. 뒤차는 앞에 사람이 있는 것을 알아보지 못한 채 앞지르려 합니다. 위험의 원인은 좁은 다리에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “짐 실은 차에 바짝 붙어 다리 위 보행자를 보지 못하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy theo sau xe chở hàng cao trên cầu hẹp, người đi bộ ở phía trước.": "좁은 다리에서 높은 짐을 실은 차를 따라가는 오토바이, 앞쪽의 보행자.",
  "Cầu nông thôn không có vỉa hè riêng, luồng người và xe chung mặt cầu.": "따로 인도가 없는 시골 다리로, 사람과 차가 같은 다리 위를 씁니다.",
  "Xe ba gác/xe tải chở hàng; xe máy phía sau; người đi bộ/xe đạp phía trước.": "짐을 실은 삼륜차나 트럭, 뒤의 오토바이, 앞쪽의 보행자나 자전거.",
  "Giả định: Trung bình vào lúc chở nông sản, không gian hẹp làm vượt xe khó. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 농산물을 나르는 때에는 보통. 공간이 좁아 앞지르기 어렵습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.212 khi cầu hẹp; biển cấm vượt nếu có; không thêm biển không phù hợp.":
    "어울릴 수 있는 표지: 다리가 좁으면 W.212, 있다면 앞지르기 금지 표지. 맞지 않는 표지를 더하지 마세요.",
  "Hàng hóa che người đi bộ ở phía đầu cầu, phải giữ sau xe chở hàng và không vượt khi chưa xác định luồng đối diện. Phương án an toàn đề xuất: Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "짐이 다리 끝의 보행자를 가립니다. 짐 실은 차 뒤에 머물고, 맞은편 흐름을 확인하기 전에는 앞지르지 마세요. 제안하는 안전한 방법: 살필 수 있는 거리를 두고 좁은 다리에서 속도를 줄이세요. 앞쪽 사람과 도로가 분명히 보이기 전에는 앞지르지 마세요.",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp.":
    "오토바이 한 대가 고장 나 경사진 다리 꼭대기 바로 너머에 서 있습니다. 반대편에서 오는 사람은 꼭대기 가까이 오를 때까지 장애물을 볼 수 없어 급제동할 위험이 있습니다.",
  "Xe máy hỏng dừng ngay sau đỉnh cầu, và độ dốc che nó khỏi người đang lên từ phía bên kia. Lên dốc nhanh thì khi thấy xe hỏng đã không còn quãng để dừng. Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng kịp khi vật cản hiện ra.":
    "고장 난 오토바이가 다리 꼭대기 바로 너머에 서 있고, 경사가 건너편에서 올라오는 사람에게서 그것을 가립니다. 빠르게 오르면 보았을 때 이미 멈출 거리가 없습니다. 꼭대기 앞에서 속도를 줄이고, 장애물이 나타나면 멈출 만큼 천천히 가세요.",
  "Lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu.": "다리 가운데의 고장 난 차가 보이지 않는데 꼭대기를 빠르게 넘기.",
  "Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "다리 꼭대기 앞에서 속도를 줄이고, 고장 난 차가 나타나면 멈출 만큼 천천히 가세요. 양보하고 현장 표지에 따르세요.",
  "Bạn lên dốc cầu gần 50 km/h. Ngay bên kia đỉnh cầu có xe máy bị hỏng, chủ xe chưa kịp đặt gì để cảnh báo. Đỉnh dốc che kín nên khi bạn thấy xe hỏng thì khoảng trống không còn đủ để dừng.":
    "나는 거의 50 km/h로 다리를 오른다. 꼭대기 바로 너머에 고장 난 오토바이가 있고, 주인은 아직 아무 경고도 두지 못했다. 꼭대기가 완전히 가려, 고장 난 차를 보았을 때는 멈출 거리가 부족하다.",
  "Không nhìn được bên kia đỉnh cầu, bạn giảm tốc từ chân dốc, qua đỉnh ở mức dừng kịp. Thấy xe hỏng, bạn dừng lại, nhường xe máy ngược chiều đi qua, xi nhan trái rồi đi vòng chậm mà không đè vạch liền. Xe hỏng phải dừng trên cầu thì bật đèn khẩn cấp hoặc đặt cảnh báo phía sau xe.":
    "꼭대기 너머가 보이지 않아 나는 경사 아래에서부터 속도를 줄이고, 멈출 수 있는 속도로 꼭대기를 넘는다. 고장 난 차를 보고 멈춰, 맞은편 오토바이에 양보하고, 왼쪽 방향지시등을 켜고 실선을 밟지 않으며 천천히 돌아간다. 고장 난 차가 다리 위에 서야 한다면 비상등을 켜거나 차 뒤에 경고 표시를 둔다.",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이 한 대가 고장 나 경사진 다리 꼭대기 바로 너머에 서 있습니다. 반대편에서 오는 사람은 꼭대기 가까이 오를 때까지 장애물을 볼 수 없어 급제동할 위험이 있습니다. 위험의 원인은 좁은 다리에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “다리 가운데의 고장 난 차가 보이지 않는데 꼭대기를 빠르게 넘기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy gặp xe hỏng ngay sau đỉnh cầu.": "다리 꼭대기 바로 너머에서 고장 난 차를 만나는 오토바이.",
  "Cầu bê tông dốc hai bên, xe hỏng đứng ở nửa bên kia gần đỉnh.": "양쪽이 경사진 콘크리트 다리로, 고장 난 차가 건너편 꼭대기 가까이에 서 있습니다.",
  "Xe máy đang lên cầu; xe máy hỏng dừng; người dẫn xe nếu có.": "다리를 오르는 오토바이, 멈춰 있는 고장 난 오토바이, 있다면 차를 끄는 사람.",
  "Giả định: Thưa, tình huống do một xe dừng sai vị trí khuất tầm nhìn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 드묾. 보이지 않는 자리에 선 차 한 대가 만드는 상황입니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; cảnh báo sự cố tạm thời nếu cơ quan quản lý bố trí.":
    "어울릴 수 있는 표지: 다리가 좁으면 W.212, 관리 기관이 설치했다면 임시 고장 경고.",
  "Đỉnh cầu che xe hỏng đang đứng yên; giữ tốc độ cho phép dừng trong tầm nhìn, không vượt đỉnh cầu bằng tốc độ cao. Phương án an toàn đề xuất: Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "다리 꼭대기가 서 있는 고장 난 차를 가립니다. 보이는 범위에서 멈출 수 있는 속도를 지키고, 빠르게 꼭대기를 넘지 마세요. 제안하는 안전한 방법: 다리 꼭대기 앞에서 속도를 줄이고, 고장 난 차가 나타나면 멈출 만큼 천천히 가세요. 양보하고 현장 표지에 따르세요.",
  "Từ tay lái xe máy thấy xe đối diện ngay sau đỉnh cầu hẹp, ô góc trái cho thấy hai xe đang tiến lại gần.":
    "오토바이 핸들 너머로 좁은 다리 꼭대기 바로 뒤의 맞은편 차가 보이고, 왼쪽 작은 화면은 두 차가 가까워지는 것을 보여 준다.",
  "Hai xe máy gặp nhau gần đỉnh cầu hẹp.": "두 오토바이가 좁은 다리 꼭대기 가까이에서 만난다.",
  "Ô tô xanh và xe máy đi sát nhau giữa hai lan can cầu hẹp, xe máy nằm trong vòng đỏ bên phải ô tô.":
    "파란 차와 오토바이가 좁은 다리의 두 난간 사이에서 바짝 붙어 있고, 오토바이는 자동차 오른쪽 빨간 원 안에 있다.",
  "Xe máy ở sát hông ô tô trên cầu hẹp.": "좁은 다리에서 오토바이가 자동차 옆에 바짝 붙어 있다.",
  "Người đi xe máy chuẩn bị rẽ vào đường nhỏ, nơi xe đạp vừa xuất hiện sau bụi cây cạnh lan can.":
    "오토바이 운전자가 작은 길로 돌려는데, 난간 옆 덤불 뒤에서 자전거가 막 나타났다.",
  "Xe đạp vừa ló ra ở góc đường nhánh.": "샛길 모퉁이에 자전거가 막 드러났다.",
  "Từ tay lái xe máy thấy xe đạp đi ngược chiều vừa ló bên trái thùng xe tải trên cầu hẹp.":
    "오토바이 핸들 너머로, 좁은 다리 위 트럭 짐칸 왼쪽에서 맞은편 자전거가 막 나타나는 것이 보인다.",
  "Xe đạp xuất hiện sau thùng xe tải trên cầu.": "다리 위 트럭 짐칸 뒤에서 자전거가 나타난다.",
  "Từ tay lái xe máy nhìn thấy xe hỏng và chủ xe sát lan can phải gần đỉnh dốc cầu, xa hơn có xe đi ngược chiều.":
    "오토바이 핸들 너머로, 다리 꼭대기 가까이 오른쪽 난간 옆에 고장 난 차와 주인이 보이고, 더 멀리 맞은편 차가 있다.",
  "Xe hỏng nằm sát lan can ngay sau dốc cầu.": "고장 난 차가 다리 경사 바로 너머 난간 옆에 있다.",
};
export default dict;
