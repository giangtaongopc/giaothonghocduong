// Từ điển Thoát Điểm Mù – nhóm 18 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần.":
    "자동차가 고장 나 보이지 않는 굽은 길 바로 너머 길가에 서 있습니다. 뒤에서 오는 운전자는 가까워질 때까지 볼 수 없습니다.",
  "Ô tô hỏng đậu gần mép đường ngay sau cua gấp, bị khúc cua che khỏi người đi tới. Vào cua nhanh thì khi thấy xe hỏng đã không còn quãng để dừng hay tránh. Giảm tốc trước cua, đi với tốc độ dừng được trong quãng mình nhìn thấy và tránh xe hỏng ở khoảng cách rộng.":
    "고장 난 자동차가 급하게 굽은 길 바로 너머 길가에 서 있고, 굽은 길에 가려 오는 사람에게 보이지 않습니다. 빠르게 들어가면 고장 난 차를 보았을 때 멈추거나 피할 거리가 없습니다. 굽은 길 앞에서 속도를 줄이고, 보이는 거리 안에서 멈출 수 있는 속도로 가며, 고장 난 차를 넓은 간격으로 피하세요.",
  "Vào cua nhanh đâm xe hỏng nằm khuất sau cua.": "굽은 길로 빠르게 들어가 그 너머에 가려진 고장 난 차를 들이받기.",
  "Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "굽은 길 앞에서 속도를 줄이고, 보이는 범위 안에서 멈출 준비를 하세요. 현장을 피해 갈 때 충분한 거리를 두세요.",
  "Bạn đi qua biển chỗ ngoặt nguy hiểm mà vẫn vào cua khoảng 40 km/h, ôm sát mép trong. Tường rào và nhà che kín phía sau cua. Ra gần hết cua bạn mới thấy ô tô chết máy nép bên phải, biển cảnh báo và dây rào lại đặt quá sát xe. Bạn phanh nhưng không đủ quãng để dừng, xe tông đứt dây rào rồi đâm vào ô tô.":
    "나는 위험한 굽은 길 표지를 지나고도 약 40 km/h로 안쪽에 바짝 붙어 들어간다. 담장과 집이 굽은 길 너머를 완전히 가린다. 거의 벗어날 때에야 오른쪽에 붙은 고장 난 자동차가 보이는데, 경고판과 안전줄은 차에 너무 가깝다. 브레이크를 잡지만 멈출 거리가 부족해 줄을 끊고 자동차를 들이받는다.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h và bật xi nhan phải trước khi vào cua, đi đúng phần đường của mình. Ô tô hỏng hiện ra khi bạn còn đủ quãng để xử lý. Bạn giảm thêm tốc độ, xi nhan trái rồi tránh ra, cách xe hỏng khoảng 1 mét mà không đè vạch liền. Nếu có xe ngược chiều lấn sang hoặc không đủ chỗ thì dừng lại chờ.":
    "위험한 굽은 길 표지를 보고, 나는 들어가기 전에 약 18 km/h로 줄이고 오른쪽 방향지시등을 켜고 내 쪽 도로를 지킨다. 고장 난 자동차가 나타나도 대처할 거리가 충분하다. 속도를 더 줄이고 왼쪽 방향지시등을 켜, 실선을 밟지 않고 약 1미터 떨어져 피해 간다. 맞은편 차가 넘어오거나 자리가 부족하면 멈춰 기다린다.",
  "Điều 18 khoản 7 là việc người lái ô tô hỏng phải làm: bật đèn khẩn cấp hoặc đặt biển cảnh báo phía sau xe để người khác biết.":
    "제18조 제7항은 고장 난 자동차의 운전자가 해야 할 일입니다. 비상등을 켜거나 차 뒤에 경고판을 두어 다른 사람이 알게 해야 합니다.",
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh đâm xe hỏng nằm khuất sau cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "자동차가 고장 나 보이지 않는 굽은 길 바로 너머 길가에 서 있습니다. 뒤에서 오는 운전자는 가까워질 때까지 볼 수 없습니다. 위험의 원인은 가려져 보이지 않는 사고나 고장입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “굽은 길로 빠르게 들어가 그 너머에 가려진 고장 난 차를 들이받기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/ô tô gặp ô tô bị hỏng dừng ngay sau khúc cua.": "굽은 길 바로 너머에 선 고장 난 자동차를 만나는 오토바이나 자동차.",
  "Đường đèo hoặc đường phố cong khuất, xe hỏng nằm phần làn lưu thông.": "보이지 않는 굽은 고갯길이나 거리로, 고장 난 차가 차로에 서 있습니다.",
  "Ô tô hỏng bật cảnh báo nếu còn hoạt động; xe máy đang tiến tới.": "아직 작동하면 경고등을 켠 고장 난 자동차, 다가오는 오토바이.",
  "Giả định: Mật độ thấp đến trung bình; xe phía sau đến không thấy chướng ngại từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 적거나 보통. 뒤에서 오는 차는 멀리서 장애물을 볼 수 없습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201 cảnh báo cua nếu có; biển/cọc cảnh báo sự cố tạm thời khi được bố trí.":
    "어울릴 수 있는 표지: 있다면 굽은 길 주의 W.201, 마련되었다면 임시 고장 경고판이나 기둥.",
  "Xe dừng bất thường sau cua khuất là vật cản tĩnh; giữ tốc độ cho phép dừng trong phạm vi thấy rõ, không lách sang làn đối diện thiếu quan sát. Phương án an toàn đề xuất: Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "보이지 않는 굽은 길 너머에 뜻밖에 선 차는 고정된 장애물입니다. 잘 보이는 범위에서 멈출 속도를 지키고, 살피지 않은 채 맞은편 차로로 비켜 가지 마세요. 제안하는 안전한 방법: 굽은 길 앞에서 속도를 줄이고, 보이는 범위 안에서 멈출 준비를 하세요. 현장을 피해 갈 때 충분한 거리를 두세요.",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất.":
    "타이어를 갈거나 차를 고치는 사람이 고장 난 자동차 바깥쪽에 바짝 서 있습니다. 고장 난 차가 가려 오는 차들이 사람을 보기 어렵습니다.",
  "Người thay lốp đứng ở hông phía ngoài của xe hỏng, bị chính chiếc xe đó che khỏi các xe đang tới. Đi sát thân xe hỏng là đi qua chỗ người thợ mà không thấy họ. Giảm tốc, nhìn hai bên xe hỏng và giữ khoảng cách rộng khi đi qua.":
    "타이어를 가는 사람은 고장 난 차 바깥쪽에 서 있고, 바로 그 차에 가려 오는 차들에 보이지 않습니다. 고장 난 차에 바짝 붙어 지나가면 사람을 보지 못한 채 그 자리를 지나게 됩니다. 속도를 줄이고, 고장 난 차 양쪽을 살피고, 넓은 거리를 두고 지나가세요.",
  "Tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia.": "고치는 차에 바짝 다가가면서 건너편의 정비하는 사람을 보지 못하기.",
  "Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "속도를 줄이고, 고장 난 차 양쪽을 살피고, 구조하는 사람과 거리를 두세요. 차체에 바짝 붙지 마세요.",
  "Ô tô nổ lốp nép bên phải, có đèn khẩn cấp, biển cảnh báo và cọc tiêu căng dây rào phía sau. Bạn không giảm tốc mà lách qua dây rào rồi đi sát thân xe. Người thay lốp ở phía trước đầu xe đang ôm lốp bước ra, thân xe che kín nên bạn chỉ thấy khi đã quá gần, phanh không kịp.":
    "타이어가 터진 자동차가 오른쪽에 붙어 있고, 비상등, 경고판, 뒤쪽 기둥에 친 안전줄이 있다. 나는 속도를 줄이지 않고 줄을 비켜 차체에 바짝 붙어 간다. 차 앞에서 타이어를 갈던 사람이 타이어를 안고 나오는데, 차체에 완전히 가려 너무 가까워졌을 때에야 보여 브레이크가 늦다.",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng trước dây rào, nhường ô tô ngược chiều. Trong lúc chờ, bạn thấy người thay lốp ôm lốp ra bánh trước. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng rộng, cách xa thân xe và người thay lốp, đi thật chậm.":
    "경고판과 비상등을 보고 나는 속도를 줄여 안전줄 앞에 멈추고 맞은편 자동차에 양보한다. 기다리는 동안 타이어를 가는 사람이 타이어를 안고 앞바퀴로 가는 것이 보인다. 길이 비자 왼쪽 방향지시등을 켜고 고개를 돌려 살핀 뒤, 차체와 그 사람에게서 멀리 떨어져 크게 아주 천천히 돌아간다.",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "타이어를 갈거나 차를 고치는 사람이 고장 난 자동차 바깥쪽에 바짝 서 있습니다. 고장 난 차가 가려 오는 차들이 사람을 보기 어렵습니다. 위험의 원인은 가려져 보이지 않는 사고나 고장입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “고치는 차에 바짝 다가가면서 건너편의 정비하는 사람을 보지 못하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô hỏng che người đứng thay lốp phía sát làn xe chạy.": "달리는 차로 바로 옆에서 타이어를 가는 사람을 가리는 고장 난 자동차.",
  "Lề quốc lộ hoặc đường đô thị có xe sự cố dừng sát mép.": "국도 갓길이나 도시 도로로, 고장 난 차가 가장자리에 붙어 서 있습니다.",
  "Ô tô hỏng; người sửa bánh; xe máy/ô tô đi ngang.": "고장 난 자동차, 바퀴를 고치는 사람, 옆을 지나는 오토바이나 자동차.",
  "Giả định: Trung bình, dòng xe liên tục còn người sửa tập trung thao tác. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 차들이 이어지는데 고치는 사람은 작업에 집중합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Cảnh báo sự cố/thiết bị đặt cảnh giới phù hợp; không gán biển cố định.":
    "어울릴 수 있는 표지: 알맞은 고장 경고나 경계 장비. 고정된 표지로 정하지 마세요.",
  "Cơ thể người sửa xe thấp hơn thân xe hỏng và bất ngờ xuất hiện ở mép làn; đi qua với tốc độ và khoảng cách ngang bảo đảm. Phương án an toàn đề xuất: Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "고치는 사람의 몸은 고장 난 차체보다 낮아 갑자기 차로 끝에 나타날 수 있습니다. 안전한 속도와 옆 간격으로 지나가세요. 제안하는 안전한 방법: 속도를 줄이고, 고장 난 차 양쪽을 살피고, 구조하는 사람과 거리를 두세요. 차체에 바짝 붙지 마세요.",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều.":
    "구난차가 좁은 도로에 서서 고장 난 자동차를 끌고 있습니다. 오토바이 운전자가 끄는 줄, 작업자, 맞은편 차가 잘 보이지 않는 가려진 쪽으로 앞지르려 합니다.",
  "Xe cứu hộ và ô tô đang được kéo che dây kéo, công nhân và xe ngược chiều ở phía bên kia. Người vượt ở phía bị khuất không biết đoàn xe dài bao nhiêu và có ai đứng giữa. Giữ sau đoàn xe cứu hộ, chỉ vượt ở đoạn được phép khi đã nhìn rõ cả đoàn xe.":
    "구난차와 끌려가는 자동차가 건너편의 줄, 작업자, 맞은편 차를 가립니다. 가려진 쪽으로 앞지르는 사람은 차 무리가 얼마나 긴지, 사이에 누가 서 있는지 모릅니다. 구난차 무리 뒤에 머물고, 전체가 잘 보인 뒤 허용된 구간에서만 앞지르세요.",
  "Xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo.": "오토바이가 트레일러나 끌려가는 차를 분명히 보지 않고 차를 끄는 구난차 앞지르기.",
  "Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "구난차 무리 뒤에 머물며 끌려가는 차까지 전체 크기를 살피고, 허용되고 안전한 곳에서만 앞지르세요.",
  "Xe cứu hộ đang đỗ kéo ô tô hỏng trên phố hẹp. Bạn không giảm tốc mà lách sang trái để vượt cả cụm xe. Xe cứu hộ cao che kín phía trước, tới lúc bạn sang phần đường bên kia mới thấy xe máy ngược chiều. Bên phải là dây kéo và thợ cứu hộ nên không còn chỗ tránh.":
    "좁은 거리에서 구난차가 서서 고장 난 자동차를 끌고 있다. 나는 속도를 줄이지 않고 왼쪽으로 비켜 전체를 앞지르려 한다. 높은 구난차가 앞을 완전히 가려, 반대쪽 도로로 들어간 뒤에야 맞은편 오토바이가 보인다. 오른쪽에는 줄과 구난 작업자가 있어 피할 곳이 없다.",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng phía sau cụm xe. Bạn nhường xe máy ngược chiều đi qua. Khi đã nhìn rõ cả xe cứu hộ, dây kéo, thợ cứu hộ và đường phía trước trống, bạn xi nhan trái, quay đầu nhìn rồi đi chậm qua, giữ khoảng cách với dây kéo. Không chui qua giữa xe cứu hộ và ô tô đang được kéo.":
    "경고판과 비상등을 보고 나는 속도를 줄여 차 무리 뒤에 멈춘다. 맞은편 오토바이에 양보한다. 구난차, 줄, 작업자가 모두 분명히 보이고 앞길이 비면, 왼쪽 방향지시등을 켜고 고개를 돌려 살핀 뒤 줄과 거리를 두고 천천히 지나간다. 구난차와 끌려가는 자동차 사이로 지나가지 않는다.",
  "Xe cứu hộ đang đỗ nên đây vừa là vượt xe (Điều 14) vừa là tránh chướng ngại vật (Điều 17 khoản 2 điểm c); cần chuyên gia luật xem nên dẫn điều nào trước.":
    "구난차가 서 있으므로 이것은 앞지르기(제14조)이면서 장애물 피하기(제17조 제2항 c호)이기도 합니다. 어느 조항을 먼저 인용할지는 법률 전문가의 확인이 필요합니다.",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "구난차가 좁은 도로에 서서 고장 난 자동차를 끌고 있습니다. 오토바이 운전자가 끄는 줄, 작업자, 맞은편 차가 잘 보이지 않는 가려진 쪽으로 앞지르려 합니다. 위험의 원인은 가려져 보이지 않는 사고나 고장입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “오토바이가 트레일러나 끌려가는 차를 분명히 보지 않고 차를 끄는 구난차 앞지르기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy muốn vượt xe cứu hộ có công nhân, dây cáp kéo khuất.": "작업자와 끄는 줄이 가려진 구난차를 앞지르려는 오토바이.",
  "Đường hẹp có xe cứu hộ đang kéo ô tô bị hỏng ở lề.": "좁은 도로 가장자리에서 구난차가 고장 난 자동차를 끌고 있습니다.",
  "Xe cứu hộ, ô tô sự cố, dây kéo, công nhân, xe máy đi qua.": "구난차, 고장 난 자동차, 끄는 줄, 작업자, 지나가는 오토바이.",
  "Giả định: Mật độ trung bình, xe phải đi luân phiên qua khu vực cứu hộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 보통. 차들이 차례로 구난 구역을 지나야 합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.227 nếu tổ chức công trường tạm; biển/cọc cảnh báo khu vực cứu hộ nếu có.":
    "어울릴 수 있는 표지: 임시 공사 구역이면 W.227, 있다면 구난 구역의 경고판이나 기둥.",
  "Dây kéo gần sát mặt đường rất khó nhìn; không đi xuyên giữa hai xe cứu hộ hoặc vượt khi chưa có tín hiệu an toàn. Phương án an toàn đề xuất: Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "노면 가까이의 끄는 줄은 매우 보기 어렵습니다. 두 차 사이로 지나가거나 안전 신호 없이 앞지르지 마세요. 제안하는 안전한 방법: 구난차 무리 뒤에 머물며 끌려가는 차까지 전체 크기를 살피고, 허용되고 안전한 곳에서만 앞지르세요.",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường.":
    "서 있는 차와 사고 현장에 모인 사람들이, 무리 가운데서 도로로 나오는 보행자를 가립니다.",
  "Xe đỗ và đám đông quanh hiện trường che người đang bước từ giữa đám đông ra đường. Người đi qua nhanh không thấy họ, còn họ đang mải nhìn hiện trường nên cũng không để ý xe. Giảm tốc, tránh xa đám đông, nhường người đi bộ và theo phân luồng tại chỗ.":
    "서 있는 차와 현장의 사람들이 무리 속에서 도로로 나오는 사람을 가립니다. 빠르게 지나는 사람은 그를 볼 수 없고, 현장을 보느라 정신없는 그 사람도 차를 살피지 않습니다. 속도를 줄이고, 무리에서 떨어지고, 보행자에게 양보하고, 현장 안내에 따르세요.",
  "Đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường.": "사고를 구경하는 무리 옆을 빠르게 지나며 도로로 내려오는 사람을 보지 못하기.",
  "Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "속도를 줄이고, 무리와 거리를 두고, 보행자에게 양보하고, 현장의 교통 안내에 따르세요.",
  "Phía bên kia đường vừa có va chạm giao thông, một ô tô dừng lại xem và nhiều người đứng trên vỉa hè. Bạn đi qua ở tốc độ hơn 30 km/h, mải nhìn vụ va chạm. Ô tô dừng xem và đám đông che người đi bộ vừa bước xuống đường. Bạn thấy người đó quá muộn, phanh không kịp.":
    "길 건너편에서 막 충돌 사고가 나 자동차 한 대가 멈춰 구경하고 많은 사람이 인도에 서 있다. 나는 사고를 보느라 정신이 팔린 채 30 km/h 넘게 지나간다. 구경하느라 선 자동차와 무리가 막 도로로 내려온 보행자를 가린다. 너무 늦게 보아 브레이크가 늦다.",
  "Từ xa thấy đông người và xe dừng, bạn giảm còn khoảng 10 km/h, đi cách xa ô tô dừng xem và không dừng lại xem. Người đi bộ bước ra từ phía trước ô tô, bạn dừng hẳn, nhường người đó qua. Đường trống, bạn đi tiếp theo hướng dẫn của cảnh sát giao thông. Khi chưa có lực lượng chức năng mà có người bị thương, hãy đứng ở chỗ an toàn và gọi cấp cứu 115.":
    "멀리서 많은 사람과 멈춘 차를 보고, 나는 약 10 km/h로 줄이고, 구경하느라 선 자동차에서 떨어져 가며 멈춰 구경하지 않는다. 자동차 앞에서 보행자가 나오면 완전히 멈춰 양보한다. 길이 비면 교통경찰의 안내에 따라 계속 간다. 담당자가 아직 오지 않았는데 다친 사람이 있으면, 안전한 곳에 서서 구급 전화 115에 건다.",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "서 있는 차와 사고 현장에 모인 사람들이, 무리 가운데서 도로로 나오는 보행자를 가립니다. 위험의 원인은 가려져 보이지 않는 사고나 고장입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “사고를 구경하는 무리 옆을 빠르게 지나며 도로로 내려오는 사람을 보지 못하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy/ô tô đi ngang nơi tai nạn có đám đông che người đi bộ.": "무리가 보행자를 가리는 사고 현장을 지나는 오토바이나 자동차.",
  "Đường dân cư hoặc tỉnh lộ tại vị trí đang tập trung người xem tai nạn.": "사고를 구경하는 사람이 모이는 주택가 도로나 지방도로.",
  "Ô tô/xe máy đỗ tại hiện trường; đám đông; một người đi ra lòng đường.": "현장에 선 자동차나 오토바이, 사람들, 차도로 나오는 한 사람.",
  "Giả định: Lưu lượng bị ùn cục bộ; người đi bộ đi lại khó dự đoán. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 한곳에 정체가 생기고, 보행자의 움직임을 예측하기 어렵습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: Biển/cọc cảnh báo sự cố tạm nếu được đặt; không tạo biển đường bộ không có.":
    "어울릴 수 있는 표지: 놓여 있다면 임시 사고 경고판이나 기둥. 없는 도로 표지를 만들지 마세요.",
  "Đám đông là màn che di động; giảm tốc, tránh dừng xem gây cản trở và không lách qua người đang đứng tại hiện trường. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "사람 무리는 움직이는 막입니다. 속도를 줄이고, 멈춰 구경해 통행을 막지 말고, 현장에 서 있는 사람들 사이로 비집고 가지 마세요. 제안하는 안전한 방법: 속도를 줄이고, 무리와 거리를 두고, 보행자에게 양보하고, 현장의 교통 안내에 따르세요.",
  "Từ xe máy thấy ô tô xanh hỏng bật đèn bên tường khuất, có tam giác cảnh báo và dải chắn trước xe.":
    "오토바이에서, 시야를 가리는 담 옆에 등을 켠 고장 난 파란 차가 보이고, 앞에 세모 경고판과 띠가 있다.",
  "Ô tô hỏng bật đèn ở khúc cua khuất sau tường.": "담 뒤 보이지 않는 굽은 길에서 고장 난 자동차가 등을 켜고 있다.",
  "Người cầm lốp đứng phía trước ô tô nổ lốp, xe máy tiến tới bên ngoài dải rào.":
    "타이어를 든 사람이 바퀴 터진 자동차 앞에 서 있고, 오토바이가 띠 바깥으로 다가온다.",
  "Người thay lốp vừa xuất hiện cạnh ô tô dừng.": "서 있는 자동차 옆에 타이어를 가는 사람이 막 나타났다.",
  "Xe máy đi vòng ô tô hỏng có xe cứu hộ phía trước, một xe máy khác đi tới ở chiều ngược lại.":
    "오토바이가 앞에 구난차가 있는 고장 난 자동차를 돌아가고, 다른 오토바이가 반대 방향에서 온다.",
  "Xe máy ngược chiều xuất hiện bên khu vực cứu hộ.": "구난 구역 옆에 맞은편 오토바이가 나타난다.",
  "Từ xe máy thấy người áo cam vừa bước ra cạnh ô tô xanh đỗ gần chỗ phong tỏa, hai vỉa hè có người đứng xem.":
    "오토바이에서, 통제 구역 가까이에 선 파란 차 옆으로 주황색 옷을 입은 사람이 막 나오는 것이 보이고, 양쪽 인도에 구경하는 사람들이 서 있다.",
  "Người đi bộ bước ra cạnh xe đỗ ở đoạn phong tỏa.": "통제된 구간에서 보행자가 서 있는 차 옆으로 나온다.",
};
export default dict;
