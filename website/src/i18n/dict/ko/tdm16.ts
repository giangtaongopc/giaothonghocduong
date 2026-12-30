// Từ điển Thoát Điểm Mù – nhóm 16 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua.":
    "반대 방향의 두 차가 산벽이 안쪽에 바짝 붙은 급커브로 들어갑니다. 특히 큰 차가 돌 공간이 필요할 때, 만나기 전에는 서로를 보기 어렵습니다.",
  "Vách núi sát mép trong cua tay áo che hai xe ngược chiều khỏi nhau đến tận điểm gặp. Xe lớn còn phải chiếm thêm đường để ôm cua. Giảm tốc từ trước cua, đi đúng phần đường và nhường xe ngược chiều thì còn chỗ cho cả hai.":
    "급커브 안쪽에 바짝 붙은 산벽이 만나는 지점까지 반대 방향의 두 차를 서로에게서 가립니다. 큰 차는 돌기 위해 도로를 더 차지해야 합니다. 굽은 길 앞에서부터 속도를 줄이고, 내 쪽 도로를 지키고, 맞은편 차에 양보하면 두 차 모두 지나갈 공간이 있습니다.",
  "Ôm cua tay áo lấn sang làn ngược vì không thấy xe.": "차가 보이지 않는다고 급커브에서 맞은편 차로로 넘어가기.",
  "Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "굽은 길 앞에서부터 속도를 줄이고, 내 쪽 도로를 지키며, 좁고 경사진 길의 규칙에 따라 맞은편 차에 양보하세요.",
  "Đường đèo cua tay áo, vách núi sát mép trong che kín phía bên kia cua. Bạn không giảm tốc, cắt cua sang phần đường ngược chiều. Xe tải đang ôm cua hiện ra khi hai xe đã ở rất gần, bạn không kịp quay về phần đường của mình.":
    "고갯길의 급커브, 안쪽에 붙은 산벽이 건너편을 완전히 가린다. 나는 속도를 줄이지 않고 가로질러 맞은편 도로로 들어간다. 도는 트럭이 나타났을 때는 이미 매우 가까워 내 쪽으로 돌아올 수 없다.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h trước khi vào cua, bật xi nhan, bấm còi và đi sát phần đường bên phải. Xe tải hiện ra, thân dài phải lấn nhẹ qua vạch giữa để ôm cua: bạn đi thật chậm, nhường chỗ cho xe tải qua rồi mới đi tiếp.":
    "위험한 굽은 길 표지를 보고, 나는 들어가기 전에 약 15 km/h로 줄이고, 방향지시등을 켜고, 경적을 울리고, 오른쪽에 붙어 간다. 긴 트럭이 나타나 돌면서 중앙선을 조금 넘는다. 나는 아주 천천히 가며 트럭이 지나갈 자리를 양보한 뒤 계속 간다.",
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua tay áo lấn sang làn ngược vì không thấy xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "반대 방향의 두 차가 산벽이 안쪽에 바짝 붙은 급커브로 들어갑니다. 특히 큰 차가 돌 공간이 필요할 때, 만나기 전에는 서로를 보기 어렵습니다. 위험의 원인은 고갯길에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “차가 보이지 않는다고 급커브에서 맞은편 차로로 넘어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy và ô tô gặp nhau ở cua tay áo trên đèo.": "고갯길 급커브에서 만나는 오토바이와 자동차.",
  "Đường đèo hai chiều có vách đá sát mép trong, góc cua rất gắt.": "바위벽이 안쪽에 바짝 붙은 양방향 고갯길로, 굽은 각도가 매우 급합니다.",
  "Hai phương tiện ngược chiều; vách đá che góc; xe lớn có thể chiếm nhiều mặt đường.":
    "반대 방향의 두 차, 모퉁이를 가리는 바위벽. 큰 차가 노면을 많이 차지할 수 있습니다.",
  "Giả định: Lưu lượng trung bình mùa du lịch; xe xuất hiện theo từng cụm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 관광철에는 보통이며, 차가 무리 지어 나타납니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201a/b, W.202 và W.223a/b tại vị trí phù hợp.": "어울릴 수 있는 표지: 알맞은 위치에 W.201a/b, W.202, W.223a/b.",
  "Cua tay áo cần vào chậm trước khi nhìn thấy xe kia; giữ đúng phần đường, chủ động nhường phương tiện lớn nếu điều kiện đường yêu cầu. Phương án an toàn đề xuất: Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "급커브는 상대 차가 보이기 전부터 천천히 들어가야 합니다. 내 쪽 도로를 지키고, 도로 조건이 필요하면 먼저 큰 차에 양보하세요. 제안하는 안전한 방법: 굽은 길 앞에서부터 속도를 줄이고, 내 쪽 도로를 지키며, 좁고 경사진 길의 규칙에 따라 맞은편 차에 양보하세요.",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường.":
    "오토바이 운전자가 양방향 고갯길에서 트럭을 앞지릅니다. 트럭 차체와 굽은 길이, 중앙선을 넘을 때까지 맞은편 자동차를 가립니다.",
  "Thân xe tải và đường cong cùng che ô tô ngược chiều trên đường đèo hai chiều. Người vượt chỉ thấy ô tô khi đã lấn qua tim đường. Tiếp tục đi sau xe tải ở khoảng cách an toàn cho đến đoạn được vượt và nhìn rõ phía trước.":
    "트럭 차체와 굽은 길이 함께 양방향 고갯길의 맞은편 자동차를 가립니다. 앞지르는 사람은 중앙선을 넘은 뒤에야 자동차를 봅니다. 앞지르기가 허용되고 앞이 잘 보이는 구간까지 안전거리를 두고 트럭 뒤를 계속 가세요.",
  "Vượt tải ở cua đèo khuất khi không thấy xe ngược.": "맞은편 차가 보이지 않는데 보이지 않는 고갯길 굽은 곳에서 트럭 앞지르기.",
  "Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "앞지르기가 허용되고 충분히 멀리 보이는 구간을 기다리세요. 분명하지 않으면 안전거리를 두고 트럭 뒤를 계속 가세요.",
  "Xe tải lên đèo chậm, bạn sốt ruột vượt ngay đầu khúc cua, lấn qua vạch liền. Thân xe tải và vách núi cùng che ô tô ngược chiều. Khi ô tô hiện ra, bạn đang ở phần đường của ô tô, bên phải là xe tải nên không còn chỗ tránh.":
    "트럭이 천천히 고개를 오르고, 조급해진 나는 굽은 길 어귀에서 실선을 넘어 앞지른다. 트럭 차체와 산벽이 맞은편 자동차를 가린다. 자동차가 나타났을 때 나는 그 차 쪽 도로에 있고, 오른쪽은 트럭이라 피할 곳이 없다.",
  "Thấy biển chỗ ngoặt nguy hiểm và vạch liền, bạn không vượt mà giảm tốc, giữ khoảng cách sau xe tải suốt đoạn cong. Ô tô ngược chiều đi qua an toàn. Chỉ vượt khi đã qua cua, tới đoạn được phép vượt và nhìn rõ phía trước không có xe.":
    "위험한 굽은 길 표지와 실선을 보고, 나는 앞지르지 않고 속도를 줄여 굽은 구간 내내 트럭 뒤에서 거리를 둔다. 맞은편 자동차가 안전하게 지나간다. 굽은 길을 지나 앞지르기가 허용된 구간에서 앞에 차가 없는 것이 분명히 보일 때만 앞지른다.",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt tải ở cua đèo khuất khi không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이 운전자가 양방향 고갯길에서 트럭을 앞지릅니다. 트럭 차체와 굽은 길이, 중앙선을 넘을 때까지 맞은편 자동차를 가립니다. 위험의 원인은 고갯길에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “맞은편 차가 보이지 않는데 보이지 않는 고갯길 굽은 곳에서 트럭 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy vượt xe tải trên đèo, ô tô ngược chiều khuất qua đường cong.": "고갯길에서 트럭을 앞지르는 오토바이, 굽은 길에 가려진 맞은편 자동차.",
  "Đèo hai chiều có dốc và cua liên tục, tầm nhìn bị vách núi và thân tải.": "경사와 굽은 곳이 이어지는 양방향 고갯길로, 산벽과 트럭 차체가 시야를 막습니다.",
  "Xe máy định vượt; xe tải phía trước; ô tô đối diện đi sau khúc cua.": "앞지르려는 오토바이, 앞의 트럭, 굽은 길 너머의 맞은편 자동차.",
  "Giả định: Lưu lượng ít đến trung bình, việc vượt xe chậm tạo quyết định nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 적거나 보통. 느린 차를 앞지르려다 위험한 결정을 하게 됩니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: P.125 cấm vượt ở nơi có đặt; W.201 cảnh báo cua gấp; vạch tim đường.":
    "어울릴 수 있는 표지: 설치된 곳에는 앞지르기 금지 P.125, 급하게 굽은 길 주의 W.201, 도로 중앙선.",
  "Cả xe tải và đường cong che làn đối diện; tuyệt đối không vượt khi không nhìn hết quãng đường đủ an toàn. Phương án an toàn đề xuất: Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "트럭과 굽은 길이 모두 맞은편 차로를 가립니다. 안전에 필요한 거리가 다 보이지 않으면 절대 앞지르지 마세요. 제안하는 안전한 방법: 앞지르기가 허용되고 충분히 멀리 보이는 구간을 기다리세요. 분명하지 않으면 안전거리를 두고 트럭 뒤를 계속 가세요.",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất.":
    "긴 대형버스는 급하게 굽은 길을 지날 때 크게 돌아야 하고, 차체나 뒷부분이 산비탈에 가려져 있던 맞은편 오토바이 쪽으로 쓸고 옵니다.",
  "Xe khách dài phải mở rộng góc khi qua cua gấp, thân và đuôi xe quét sang làn ngược chiều. Sườn núi che xe khách khỏi người đi xe máy cho đến khi đã gần, còn đầu xe cao che xe máy khỏi tài xế. Giảm tốc hoặc dừng ở chỗ an toàn, nhường chỗ cho xe khách qua cua.":
    "긴 대형버스는 급하게 굽은 길에서 크게 돌아야 해서 차체와 뒷부분이 맞은편 차로로 쓸고 옵니다. 산비탈이 가까워질 때까지 오토바이 운전자에게서 버스를 가리고, 높은 앞부분은 버스 운전자에게서 오토바이를 가립니다. 속도를 줄이거나 안전한 곳에 멈춰 버스가 돌 자리를 양보하세요.",
  "Xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp.": "급하게 굽은 곳에서 자리를 차지한 대형버스 앞을 오토바이가 비집고 지나가려 하기.",
  "Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "속도를 줄이거나 안전한 자리에 멈춰, 대형버스가 굽은 길을 돌 공간을 양보하세요. 큰 차의 궤적으로 끼어들지 마세요.",
  "Bạn vào cua tay áo hẹp mà không giảm tốc. Vách núi che nên tới gần mới thấy xe khách dài đang ôm cua. Bạn tưởng còn đủ chỗ, cố chui qua khe giữa xe khách và vách núi; bánh sau xe khách chạy lết vào phía trong, thân xe quét sang đúng phần đường của bạn.":
    "나는 속도를 줄이지 않고 좁은 급커브로 들어간다. 산벽이 가려 가까이 가서야 긴 대형버스가 도는 것을 본다. 아직 자리가 있다고 생각해 버스와 산벽 사이 틈으로 지나가려 한다. 버스 뒷바퀴가 안쪽으로 끌려오고 차체가 바로 내 쪽 도로로 쓸고 온다.",
  "Bạn giảm tốc từ xa, bật xi nhan phải và bấm còi. Vừa thấy xe khách ôm cua, bạn dừng lại trước cua, sát bên phải, nhường hết khoảng trống cho xe khách. Khi đuôi xe khách đã ra khỏi cua và đi qua hẳn, bạn mới đi tiếp.":
    "나는 멀리서부터 속도를 줄이고 오른쪽 방향지시등을 켜고 경적을 울린다. 대형버스가 도는 것을 보자마자 굽은 길 앞 오른쪽에 붙어 멈춰, 자리를 모두 버스에 양보한다. 버스 뒷부분이 굽은 길을 벗어나 다 지나간 뒤 계속 간다.",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "긴 대형버스는 급하게 굽은 길을 지날 때 크게 돌아야 하고, 차체나 뒷부분이 산비탈에 가려져 있던 맞은편 오토바이 쪽으로 쓸고 옵니다. 위험의 원인은 고갯길에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “급하게 굽은 곳에서 자리를 차지한 대형버스 앞을 오토바이가 비집고 지나가려 하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe khách dài ôm cua khuất, xe máy đi chiều ngược lại.": "보이지 않는 굽은 길을 도는 긴 대형버스, 반대편에서 오는 오토바이.",
  "Đường đèo cua gấp hẹp khiến xe khách cần không gian quay đầu xe lớn.": "급하게 굽은 좁은 고갯길로, 대형버스가 돌려면 넓은 공간이 필요합니다.",
  "Xe khách đường dài; xe máy đối diện; vách núi bên trong cua.": "장거리 대형버스, 맞은편 오토바이, 굽은 길 안쪽의 산벽.",
  "Giả định: Đông theo đợt xe khách liên tỉnh, tốc độ phải hạ ở góc cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 도시 간 버스가 몰릴 때 붐비며, 굽은 곳에서는 속도를 낮춰야 합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201a/b, W.223a/b nếu vách núi nguy hiểm, W.203 nếu đường thu hẹp.":
    "어울릴 수 있는 표지: W.201a/b, 산벽이 위험하면 W.223a/b, 도로가 좁아지면 W.203.",
  "Mô phỏng phần thân/đuôi xe khách quét ra phần đường đối diện; người đi xe máy đi chậm, không áp sát tim đường ở cua khuất. Phương án an toàn đề xuất: Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "대형버스의 차체와 뒷부분이 맞은편 도로로 쓸고 나오는 모습을 보여 줍니다. 오토바이 운전자는 천천히 가고, 보이지 않는 굽은 길에서 중앙선에 붙지 마세요. 제안하는 안전한 방법: 속도를 줄이거나 안전한 자리에 멈춰, 대형버스가 굽은 길을 돌 공간을 양보하세요. 큰 차의 궤적으로 끼어들지 마세요.",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận.":
    "산비탈 생활도로에서 온 차가 고갯길로 들어갑니다. 옹벽, 바위벽, 나무가 다가가는 각도에서 큰길의 차를 가립니다.",
  "Tường chắn, vách đá và cây cối che xe đang chạy trên đường đèo khỏi người từ đường nhánh sườn núi. Xe trên đèo cũng không thấy họ cho đến khi họ đã ra giữa đường. Tiếp cận chậm, dừng ở chỗ nhìn được rồi nhường xe đường chính.":
    "옹벽과 바위벽, 나무가 산비탈 샛길에 있는 사람에게서 고갯길을 달리는 차를 가립니다. 고갯길의 차도 그 사람이 도로 가운데로 나올 때까지 볼 수 없습니다. 천천히 다가가 보이는 곳에 멈추고, 큰길 차에 양보하세요.",
  "Từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua.": "굽은 곳에 차가 보이지 않는다고 산비탈 샛길에서 고갯길로 튀어나오기.",
  "Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "천천히 다가가 안전한 자리에 멈춰 살피세요. 큰길의 차량에 양보한 뒤 들어가세요.",
  "Bạn từ đường nhánh trên sườn núi chạy thẳng ra đường đèo, không dừng ở miệng nhánh. Vách đất hai bên che kín đường chính. Khi thấy ô tô thì xe bạn đã ra tới giữa làn, ô tô phanh không kịp.":
    "나는 산비탈 샛길에서 어귀에 멈추지 않고 곧장 고갯길로 나간다. 양쪽 흙벽이 큰길을 완전히 가린다. 자동차를 보았을 때 내 오토바이는 이미 차로 가운데이고, 자동차는 브레이크가 늦다.",
  "Thấy biển giao nhau với đường ưu tiên, bạn giảm tốc và dừng ở miệng đường nhánh, chỗ vừa đủ nhìn ra hai phía. Có ô tô đang tới, bạn chờ xe qua hẳn, nhìn lại cả hai bên rồi mới rẽ ra đường chính.":
    "우선도로와 만난다는 표지를 보고, 나는 속도를 줄여 샛길 어귀에서 양쪽이 겨우 보이는 곳에 멈춘다. 자동차가 오고 있어 다 지나가기를 기다리고, 양쪽을 다시 본 뒤 큰길로 돈다.",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "산비탈 생활도로에서 온 차가 고갯길로 들어갑니다. 옹벽, 바위벽, 나무가 다가가는 각도에서 큰길의 차를 가립니다. 위험의 원인은 고갯길에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “굽은 곳에 차가 보이지 않는다고 산비탈 샛길에서 고갯길로 튀어나오기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy từ đường nhánh sườn núi nhập đường đèo.": "산비탈 샛길에서 고갯길로 들어가는 오토바이.",
  "Đường dân sinh nối vào đèo ngay sau vách đá hoặc tường chắn cao.": "바위벽이나 높은 옹벽 바로 뒤에서 생활도로가 고갯길과 이어집니다.",
  "Xe máy đường nhánh; ô tô/xe tải đường đèo; sườn núi che tầm nhìn.": "샛길의 오토바이, 고갯길의 자동차나 트럭, 시야를 가리는 산비탈.",
  "Giả định: Rất ít xe nhánh, nhưng trên đường đèo xe chính tuyến đi thành đoàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 샛길의 차는 매우 적지만, 고갯길 본선의 차는 줄지어 다닙니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.201 ở cua nguy hiểm.":
    "어울릴 수 있는 표지: 우선이 아닌 샛길에 있다면 W.208 또는 R.122, 위험한 굽은 길에는 W.201.",
  "Đường nhánh thường dốc, khó dừng nếu vào nhanh; đến vị trí an toàn trước mép giao, quan sát cả hai hướng và nhường đúng quy tắc. Phương án an toàn đề xuất: Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "샛길은 대개 경사가 있어 빠르게 들어가면 멈추기 어렵습니다. 교차 지점 가장자리 앞의 안전한 자리까지 가서 양쪽을 모두 살피고 규칙대로 양보하세요. 제안하는 안전한 방법: 천천히 다가가 안전한 자리에 멈춰 살피세요. 큰길의 차량에 양보한 뒤 들어가세요.",
  "Xe máy ôm cua trên đèo khi đầu xe tải ngược chiều vừa ló sau vách đá phía trong.":
    "고갯길에서 오토바이가 굽은 길을 도는데, 안쪽 바위벽 뒤에서 맞은편 트럭의 앞부분이 막 나타났다.",
  "Đầu xe tải vừa ló sau vách đá ở khúc cua.": "굽은 길의 바위벽 뒤에서 트럭 앞부분이 막 드러났다.",
  "Xe máy vượt lên bên trái xe tải trên đường đèo cong, phía trước là ô tô xanh đi ngược chiều.":
    "굽은 고갯길에서 오토바이가 트럭 왼쪽으로 앞지르고, 앞에서 파란 차가 마주 온다.",
  "Ô tô xanh xuất hiện khi xe máy vượt trong cua.": "굽은 길에서 오토바이가 앞지를 때 파란 차가 나타난다.",
  "Xe khách xanh đi ngược chiều vừa ló khỏi vách đá, thân xe nằm ngang trước xe máy ở cua gấp.":
    "초록색 대형버스가 바위벽에서 막 나와 마주 오며, 급하게 굽은 곳에서 차체가 오토바이 앞을 가로지른다.",
  "Thân xe khách quét qua cua trước xe máy.": "대형버스 차체가 오토바이 앞에서 굽은 길을 쓸고 지나간다.",
  "Xe máy từ đường nhánh giữa hai vách đá gặp ô tô xanh vừa xuất hiện bên trái trên đường đèo.":
    "두 바위벽 사이 샛길에서 나온 오토바이가 고갯길 왼쪽에 막 나타난 파란 차를 만난다.",
  "Ô tô trên đường đèo ló ra sau vách đá.": "고갯길의 자동차가 바위벽 뒤에서 나타난다.",
};
export default dict;
