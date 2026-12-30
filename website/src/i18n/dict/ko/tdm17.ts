// Từ điển Thoát Điểm Mù – nhóm 17 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Sau mưa, đá lớn lăn xuống phần làn xe phía sau một khúc cua đèo; người lái chỉ phát hiện khi thoát cua và có ít khoảng cách phanh.":
    "비가 온 뒤 큰 바위가 고갯길 굽은 곳 너머의 차로로 굴러떨어졌습니다. 운전자는 굽은 길을 벗어날 때에야 발견하고 제동거리가 얼마 없습니다.",
  "Đá rơi nằm ngay sau khúc cua, bị sườn núi che cho đến khi người lái ra khỏi cua. Vào cua nhanh thì quãng còn lại quá ngắn để phanh. Giảm tốc ở cua khuất, chú ý biển cảnh báo sạt lở và giữ tốc độ đủ để dừng trước vật cản.":
    "떨어진 돌은 굽은 길 바로 너머에 있고, 굽은 길을 벗어날 때까지 산비탈에 가려져 있습니다. 빠르게 들어가면 남은 거리가 너무 짧아 브레이크를 잡을 수 없습니다. 보이지 않는 굽은 길에서 속도를 줄이고, 낙석 주의표지를 살피고, 장애물 앞에서 멈출 수 있는 속도를 지키세요.",
  "Vào cua nhanh, không dự phòng đá rơi chắn làn.": "낙석이 차로를 막을 수 있다고 대비하지 않고 굽은 길로 빠르게 들어가기.",
  "Giảm tốc ở cua khuất, nhận diện biển cảnh báo sạt lở và giữ tốc độ đủ dừng trước vật cản.":
    "보이지 않는 굽은 길에서 속도를 줄이고, 낙석 주의표지를 알아보고, 장애물 앞에서 멈출 수 있는 속도를 지키세요.",
  'Trời vừa tạnh mưa, mặt đường còn ướt. Bạn đi qua biển "Đá lở" và biển chỗ ngoặt nguy hiểm mà vẫn vào cua hơn 40 km/h. Đá vừa lăn từ vách núi xuống đúng phần đường của bạn, vách núi che nên gần hết cua bạn mới thấy. Bạn phanh nhưng không đủ quãng để dừng.':
    "비가 막 그쳐 노면이 아직 젖어 있다. 나는 ‘낙석’ 표지와 위험한 굽은 길 표지를 지나고도 40 km/h 넘게 굽은 길로 들어간다. 산벽에서 돌이 막 굴러 내 쪽 도로에 떨어졌는데, 산벽에 가려 굽은 길을 거의 벗어날 때에야 본다. 브레이크를 잡지만 멈출 거리가 부족하다.",
  'Thấy biển "Đá lở" và biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h trước khi vào cua, bật xi nhan và bấm còi. Thấy đá nằm trên đường, bạn còn đủ quãng để dừng lại từ xa. Bạn nhường xe máy ngược chiều, nhìn lên vách núi và nhìn quanh, rồi đi chậm qua phần đường còn trống mà không đè vạch liền. Đừng dừng lâu dưới vách núi: đá có thể rơi tiếp. Nếu đá chắn hết đường thì quay lại và báo cho người lớn.':
    "‘낙석’ 표지와 위험한 굽은 길 표지를 보고, 나는 들어가기 전에 약 18 km/h로 줄이고 방향지시등을 켜고 경적을 울린다. 도로에 돌이 있는 것을 보고도 멀리서 멈출 거리가 충분하다. 맞은편 오토바이에 양보하고, 산벽을 올려다보고 주위를 살핀 뒤, 실선을 밟지 않고 빈 도로로 천천히 지나간다. 산벽 아래에 오래 멈추지 않는다. 돌이 더 떨어질 수 있다. 돌이 길을 모두 막았으면 돌아가 어른에게 알린다.",
  "Sau mưa, đá lớn lăn xuống phần làn xe phía sau một khúc cua đèo; người lái chỉ phát hiện khi thoát cua và có ít khoảng cách phanh. Cơ chế nguy hiểm là vật cản sau cua khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh, không dự phòng đá rơi chắn làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "비가 온 뒤 큰 바위가 고갯길 굽은 곳 너머의 차로로 굴러떨어졌습니다. 운전자는 굽은 길을 벗어날 때에야 발견하고 제동거리가 얼마 없습니다. 위험의 원인은 보이지 않는 굽은 길 너머의 장애물입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “낙석이 차로를 막을 수 있다고 대비하지 않고 굽은 길로 빠르게 들어가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy gặp đá rơi ngay sau cua khuất trên đèo.": "보이지 않는 고갯길 굽은 곳 바로 너머에서 낙석을 만나는 오토바이.",
  "Đường đèo sau mưa có đá tảng rơi xuống phần đường vừa qua cua.": "비가 온 뒤의 고갯길로, 굽은 곳을 지난 도로에 큰 바위가 떨어져 있습니다.",
  "Xe máy; tảng đá; ô tô hoặc xe máy phía sau.": "오토바이, 큰 바위, 뒤쪽의 자동차나 오토바이.",
  "Giả định: Rất thưa sau mưa, nguy cơ vì đá không phát hiện từ trước cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 비 온 뒤라 매우 드뭅니다. 굽은 길 앞에서 돌을 발견할 수 없는 것이 위험합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.228a/b đá lở nếu đoạn có nguy cơ; W.201 nếu cua nguy hiểm.":
    "어울릴 수 있는 표지: 위험이 있는 구간이면 낙석 표지 W.228a/b, 굽은 길이 위험하면 W.201.",
  "Giảm tốc trước đoạn cua đã cảnh báo sạt lở; nếu thấy đá, dừng trong khoảng trống sẵn có, không đánh lái sang chiều ngược lại tùy tiện. Phương án an toàn đề xuất: Giảm tốc ở cua khuất, nhận diện biển cảnh báo sạt lở và giữ tốc độ đủ dừng trước vật cản.":
    "산사태 경고가 있는 굽은 길 앞에서 속도를 줄이세요. 돌이 보이면 있는 공간 안에서 멈추고, 함부로 맞은편으로 핸들을 꺾지 마세요. 제안하는 안전한 방법: 보이지 않는 굽은 길에서 속도를 줄이고, 낙석 주의표지를 알아보고, 장애물 앞에서 멈출 수 있는 속도를 지키세요.",
  "Đất đá lấn một phần mặt đường đèo, xe tải chạy trước che khuất chướng ngại; xe máy bám theo sát bất ngờ phải chuyển hướng khi xe tải tránh vật cản.":
    "흙과 돌이 고갯길 일부를 덮고, 앞을 달리는 트럭이 장애물을 가립니다. 바짝 뒤따르던 오토바이는 트럭이 피할 때 갑자기 방향을 바꿔야 합니다.",
  "Xe tải chạy trước che đống đất đá lấn ra mặt đường đèo. Xe máy bám sát chỉ thấy vật cản khi xe tải tránh sang bên, buộc phải đánh lái gấp, có khi sang cả làn ngược chiều. Giãn khoảng cách và giảm tốc khi có cảnh báo sạt lở để dừng được trước vật cản.":
    "앞의 트럭이 고갯길로 밀려 나온 흙과 돌 더미를 가립니다. 바짝 붙은 오토바이는 트럭이 비킨 뒤에야 장애물을 보고 급히 핸들을 꺾게 되며, 맞은편 차로로 넘어가기도 합니다. 산사태 경고가 있으면 간격을 벌리고 속도를 줄여 장애물 앞에서 멈출 수 있게 하세요.",
  "Bám xe lớn rồi đánh lái tránh đất đá vừa lộ ra.": "큰 차에 바짝 붙었다가 막 드러난 흙과 돌을 피해 급히 핸들 꺾기.",
  "Nới khoảng cách, giảm tốc khi có cảnh báo sạt lở; dừng trước vật cản, không lấn đường ngược khi không rõ phía trước.":
    "산사태 경고가 있으면 거리를 벌리고 속도를 줄이세요. 장애물 앞에서 멈추고, 앞이 분명히 보이지 않으면 맞은편으로 넘어가지 마세요.",
  'Bạn đi qua biển "Đá lở" mà vẫn bám sát xe tải, thùng xe che kín phía trước. Xe tải tránh sang trái, lúc đó bạn mới thấy dây rào và đống đất đá sạt từ vách núi xuống. Bạn vừa phanh vừa đánh lái gấp nhưng quá gần, xe tông đứt dây rào và đâm vào đống đất.':
    "나는 ‘낙석’ 표지를 지나고도 트럭에 바짝 붙고, 짐칸이 앞을 완전히 가린다. 트럭이 왼쪽으로 비키자 그제야 안전줄과 산벽에서 무너진 흙과 돌 더미가 보인다. 브레이크를 잡으며 급히 핸들을 꺾지만 너무 가까워, 줄을 끊고 흙더미를 들이받는다.",
  'Thấy biển "Đá lở", bạn giữ khoảng cách gần 3 giây sau xe tải nên khi xe tải tránh sang trái, bạn thấy đống đất đá từ xa. Bạn giảm tốc, dừng trước dây rào và nhường xe máy ngược chiều. Đường trống, bạn xi nhan, quay đầu nhìn rồi đi chậm bên ngoài dây rào. Nếu đất đá còn rơi hoặc không nhìn rõ phía trước thì không đi qua: quay lại và báo cho người lớn.':
    "‘낙석’ 표지를 보고 나는 트럭 뒤에서 3초 가까이 간격을 둔다. 트럭이 왼쪽으로 비키자 멀리서 흙과 돌 더미가 보인다. 속도를 줄여 안전줄 앞에 멈추고 맞은편 오토바이에 양보한다. 길이 비자 방향지시등을 켜고 고개를 돌려 살핀 뒤 줄 바깥으로 천천히 지나간다. 흙과 돌이 계속 떨어지거나 앞이 잘 보이지 않으면 지나가지 말고 돌아가 어른에게 알린다.",
  "Đất đá lấn một phần mặt đường đèo, xe tải chạy trước che khuất chướng ngại; xe máy bám theo sát bất ngờ phải chuyển hướng khi xe tải tránh vật cản. Cơ chế nguy hiểm là vật cản bị địa hình/xe khác che: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe lớn rồi đánh lái tránh đất đá vừa lộ ra. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "흙과 돌이 고갯길 일부를 덮고, 앞을 달리는 트럭이 장애물을 가립니다. 바짝 뒤따르던 오토바이는 트럭이 피할 때 갑자기 방향을 바꿔야 합니다. 위험의 원인은 지형이나 다른 차에 가려진 장애물입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “큰 차에 바짝 붙었다가 막 드러난 흙과 돌을 피해 급히 핸들 꺾기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy bị xe tải phía trước che đất đá sạt lở.": "앞의 트럭에 산사태 흙과 돌이 가려진 오토바이.",
  "Đường đèo một làn mỗi chiều sau mưa, đất đá lấn một phần mặt đường.": "비 온 뒤 한쪽에 한 차로씩인 고갯길로, 흙과 돌이 노면 일부를 덮고 있습니다.",
  "Xe tải đi trước; xe máy bám sau; đống bùn đất sau cua.": "앞에서 가는 트럭, 바짝 붙은 오토바이, 굽은 길 너머의 진흙 더미.",
  "Giả định: Lưu lượng thấp do thời tiết, phương tiện nối đuôi để vượt chướng ngại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 날씨 때문에 차가 적고, 장애물을 지나려고 차들이 줄지어 갑니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.228a/b đá lở, W.227 công trường nếu có thi công khắc phục.":
    "어울릴 수 있는 표지: 낙석 W.228a/b, 복구 공사를 하고 있다면 공사 중 W.227.",
  "Không bám tải để 'dò đường'; giữ khoảng cách để nhìn thấy đường và chuẩn bị dừng khi tải đột ngột tránh vật cản. Phương án an toàn đề xuất: Nới khoảng cách, giảm tốc khi có cảnh báo sạt lở; dừng trước vật cản, không lấn đường ngược khi không rõ phía trước.":
    "‘길을 알아보려고’ 트럭에 바짝 붙지 마세요. 길이 보이게 거리를 두고, 트럭이 갑자기 장애물을 피할 때 멈출 준비를 하세요. 제안하는 안전한 방법: 산사태 경고가 있으면 거리를 벌리고 속도를 줄이세요. 장애물 앞에서 멈추고, 앞이 분명히 보이지 않으면 맞은편으로 넘어가지 마세요.",
  "Một phần mặt đường đèo hoặc dốc cầu bị sụt, nằm ngay sau đỉnh dốc; tầm nhìn bị cao độ đường che làm xe tới phát hiện muộn.":
    "고갯길이나 다리 경사의 노면 일부가 내려앉았는데, 바로 언덕마루 너머에 있습니다. 도로 높이가 시야를 가려 오는 차가 늦게 발견합니다.",
  "Đỉnh dốc che đoạn mặt đường bị sụt ngay phía sau nó. Người vượt dốc nhanh chỉ thấy chỗ sụt khi đã quá gần. Giảm tốc ở đoạn có biển cảnh báo hư hỏng, dừng trước chỗ sụt và tránh xa mép nền yếu.":
    "언덕마루가 바로 너머의 내려앉은 노면을 가립니다. 빠르게 넘어가는 사람은 너무 가까워져서야 내려앉은 곳을 봅니다. 파손 경고가 있는 구간에서 속도를 줄이고, 내려앉은 곳 앞에서 멈추고, 약한 노반 가장자리를 피하세요.",
  "Vượt đỉnh dốc nhanh, gặp đoạn mặt đường sụt.": "언덕마루를 빠르게 넘어 내려앉은 노면을 만나기.",
  "Giảm tốc trên đoạn có cảnh báo hư hỏng, giữ khoảng cách và dừng trước chỗ sụt; không đi qua mép nền yếu.":
    "파손 경고가 있는 구간에서 속도를 줄이고, 거리를 두고, 내려앉은 곳 앞에서 멈추세요. 약한 노반 가장자리로 가지 마세요.",
  'Bạn đi qua biển "Nền đường yếu" ở chân dốc mà vẫn lên dốc gần 50 km/h. Đỉnh dốc che kín phía bên kia. Qua gần tới đỉnh bạn mới thấy dây rào và chỗ mặt đường sụt ngay trước mặt, phanh khi đang xuống dốc nên không kịp dừng, xe tông đứt dây rào và lao xuống chỗ sụt.':
    "나는 경사 아래 ‘노반 약함’ 표지를 지나고도 거의 50 km/h로 오른다. 언덕마루가 건너편을 완전히 가린다. 거의 꼭대기에 이르러서야 안전줄과 바로 앞의 내려앉은 노면이 보인다. 내리막에서 브레이크를 잡지만 멈추지 못해 줄을 끊고 내려앉은 곳으로 떨어진다.",
  'Thấy biển "Nền đường yếu", bạn giảm còn khoảng 18 km/h từ chân dốc. Tới gần đỉnh, bạn thấy dây rào và chỗ sụt, còn đủ quãng để dừng hẳn. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, sát tim đường mà không đè vạch liền, tránh xa mép nền yếu. Nếu mặt đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    "‘노반 약함’ 표지를 보고, 나는 경사 아래에서부터 약 18 km/h로 줄인다. 꼭대기 가까이에서 안전줄과 내려앉은 곳이 보이고, 완전히 멈출 거리가 있다. 맞은편 오토바이에 양보한 뒤 방향지시등을 켜고 고개를 돌려 살피고, 줄 바깥으로 실선을 밟지 않게 중앙선에 붙어 약한 노반 가장자리를 피해 아주 천천히 간다. 노면이 더 갈라지거나 내려앉고 있으면 지나가지 말고 돌아가 어른에게 알린다.",
  "Quy định quản lý, ứng cứu sự cố hạ tầng đường bộ cần được đối chiếu thêm.": "도로 시설의 관리와 사고 대응 규정은 더 대조해야 합니다.",
  "Một phần mặt đường đèo hoặc dốc cầu bị sụt, nằm ngay sau đỉnh dốc; tầm nhìn bị cao độ đường che làm xe tới phát hiện muộn. Cơ chế nguy hiểm là sự cố nền đường sau đỉnh dốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt đỉnh dốc nhanh, gặp đoạn mặt đường sụt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "고갯길이나 다리 경사의 노면 일부가 내려앉았는데, 바로 언덕마루 너머에 있습니다. 도로 높이가 시야를 가려 오는 차가 늦게 발견합니다. 위험의 원인은 언덕마루 너머의 도로 파손입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “언덕마루를 빠르게 넘어 내려앉은 노면을 만나기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Ô tô/xe máy gặp sụt nền đường ngay sau đỉnh dốc.": "언덕마루 바로 너머에서 노반 침하를 만나는 자동차나 오토바이.",
  "Đèo hoặc dốc cầu có đỉnh lồi, hố sụt nằm khuất sau phần dốc.": "솟은 꼭대기가 있는 고갯길이나 다리 경사로, 내려앉은 구덩이가 경사 너머에 가려져 있습니다.",
  "Xe máy đang lên dốc; phần nền đường hỏng; xe khác phía sau.": "오르는 오토바이, 망가진 노반, 뒤쪽의 다른 차.",
  "Giả định: Ít xe nhưng phát hiện sự cố rất muộn nếu đi nhanh qua đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 차는 적지만, 빠르게 넘으면 매우 늦게 발견합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nguy hiểm khác nếu được cảnh báo; W.219/220 tùy dốc.":
    "어울릴 수 있는 표지: 노반 약함 W.228d 또는 경고가 있다면 그 밖의 위험 W.233. 경사에 따라 W.219/220.",
  "Đỉnh dốc che bề mặt hư hỏng, không phải xe khác che; giảm tốc trước đỉnh và tránh phanh/đánh lái đột ngột khi xuống dốc. Phương án an toàn đề xuất: Giảm tốc trên đoạn có cảnh báo hư hỏng, giữ khoảng cách và dừng trước chỗ sụt; không đi qua mép nền yếu.":
    "망가진 노면을 가리는 것은 언덕마루이지 다른 차가 아닙니다. 꼭대기 앞에서 속도를 줄이고, 내리막에서 갑자기 브레이크를 잡거나 핸들을 꺾지 마세요. 제안하는 안전한 방법: 파손 경고가 있는 구간에서 속도를 줄이고, 거리를 두고, 내려앉은 곳 앞에서 멈추세요. 약한 노반 가장자리로 가지 마세요.",
  "Máy xúc và xe tải đang thu dọn đất đá chắn góc nhìn công nhân hướng dẫn giao thông và phương tiện ngược chiều tại khu vực thi công hẹp.":
    "흙과 돌을 치우는 굴착기와 트럭이 좁은 공사 구간에서 교통을 안내하는 작업자와 맞은편 차를 보는 시야를 가립니다.",
  "Máy xúc và xe tải dọn sạt lở che công nhân điều tiết giao thông và xe ngược chiều ở đoạn thi công hẹp. Người lách sát máy công trình không thấy công nhân, và người điều khiển máy cũng khó thấy họ. Giảm tốc, theo rào chắn và hiệu lệnh phân luồng, không đi vào vùng máy làm việc.":
    "산사태를 치우는 굴착기와 트럭이 좁은 공사 구간에서 교통을 안내하는 작업자와 맞은편 차를 가립니다. 공사 차량 옆을 바짝 지나는 사람은 작업자를 볼 수 없고, 기계 조종자도 그 사람을 보기 어렵습니다. 속도를 줄이고, 가림막과 안내에 따르며, 기계가 일하는 구역에 들어가지 마세요.",
  "Lách sát xe máy công trình đang dọn sạt lở, không thấy công nhân.": "산사태를 치우는 공사 차량 옆을 바짝 지나며 작업자를 보지 못하기.",
  "Giảm tốc và tuân thủ rào chắn, hướng dẫn phân luồng; không vào vùng hoạt động máy móc và công nhân.":
    "속도를 줄이고 가림막과 교통 안내에 따르세요. 기계와 작업자가 일하는 구역에 들어가지 마세요.",
  "Xe tải và máy xúc đang dọn đất sạt, chiếm hết phần đường bên phải. Công nhân cầm cờ dang hai tay báo dừng nhưng bạn không dừng, lách sát dây rào để đi tiếp. Thân xe tải che một công nhân khác vừa bước ra từ khoảng trống giữa hai xe. Bạn thấy người đó khi đã quá gần, phanh không kịp.":
    "트럭과 굴착기가 무너진 흙을 치우며 오른쪽 도로를 모두 차지하고 있다. 깃발을 든 작업자가 두 팔을 벌려 멈추라고 하지만, 나는 멈추지 않고 안전줄 옆을 바짝 지나 계속 간다. 트럭 차체가 두 차 사이에서 막 나온 다른 작업자를 가린다. 그 사람을 보았을 때는 너무 가까워 브레이크가 늦다.",
  'Thấy biển "Công trường", bạn giảm tốc và dừng trước công nhân cầm cờ. Xe máy ngược chiều đi qua đoạn hẹp trước. Khi công nhân hạ cờ và vẫy cho đi, bạn xi nhan, nhìn lại rồi đi chậm bên ngoài dây rào, chừa khoảng trống với xe tải và máy xúc vì có thể có người ở giữa hai xe.':
    "‘공사 중’ 표지를 보고, 나는 속도를 줄여 깃발을 든 작업자 앞에 멈춘다. 맞은편 오토바이가 좁은 구간을 먼저 지난다. 작업자가 깃발을 내리고 가라고 손짓하면, 나는 방향지시등을 켜고 다시 살핀 뒤, 두 차 사이에 사람이 있을 수 있으므로 트럭과 굴착기에서 떨어져 줄 바깥으로 천천히 간다.",
  "Điều 2 khoản 10: người điều khiển giao thông gồm cả người được giao nhiệm vụ hướng dẫn giao thông trên đường bộ. Ở đây coi công nhân cầm cờ là người được giao nhiệm vụ đó.":
    "제2조 제10항: 교통을 지휘하는 사람에는 도로에서 교통을 안내하는 임무를 맡은 사람도 포함됩니다. 여기서는 깃발을 든 작업자를 그 임무를 맡은 사람으로 봅니다.",
  "Máy xúc và xe tải đang thu dọn đất đá chắn góc nhìn công nhân hướng dẫn giao thông và phương tiện ngược chiều tại khu vực thi công hẹp. Cơ chế nguy hiểm là vật cản bị địa hình/xe khác che: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lách sát xe máy công trình đang dọn sạt lở, không thấy công nhân. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "흙과 돌을 치우는 굴착기와 트럭이 좁은 공사 구간에서 교통을 안내하는 작업자와 맞은편 차를 보는 시야를 가립니다. 위험의 원인은 지형이나 다른 차에 가려진 장애물입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “산사태를 치우는 공사 차량 옆을 바짝 지나며 작업자를 보지 못하기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Máy xúc/xe tải thu dọn sạt lở che công nhân và xe đối diện.": "산사태를 치우는 굴착기나 트럭, 가려진 작업자와 맞은편 차.",
  "Đường đèo đang khắc phục sạt lở, lối đi tạm chỉ còn một phần.": "산사태를 복구 중인 고갯길로, 임시 통로가 일부만 남아 있습니다.",
  "Máy xúc, xe tải chở đất, công nhân điều tiết và phương tiện ngược chiều.": "굴착기, 흙을 나르는 트럭, 교통을 안내하는 작업자, 맞은편 차량.",
  "Giả định: Lưu lượng bị dồn ứ quanh đoạn thi công, đi theo lượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 공사 구간 주위에 차가 몰리고 차례로 지나갑니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.227 công trường, W.245 đi chậm hoặc biển điều tiết tạm theo tổ chức có thật.":
    "어울릴 수 있는 표지: 공사 중 W.227, 천천히 W.245, 또는 실제로 마련된 임시 교통 안내 표지.",
  "Xe máy không được vượt máy xúc hoặc phớt lờ nhân viên điều tiết; cần kiểm soát xung đột với người làm đường bị máy móc che. Phương án an toàn đề xuất: Giảm tốc và tuân thủ rào chắn, hướng dẫn phân luồng; không vào vùng hoạt động máy móc và công nhân.":
    "오토바이는 굴착기를 앞지르거나 안내하는 사람을 무시하면 안 됩니다. 기계에 가려진 도로 작업자와의 충돌을 막아야 합니다. 제안하는 안전한 방법: 속도를 줄이고 가림막과 교통 안내에 따르세요. 기계와 작업자가 일하는 구역에 들어가지 마세요.",
  "Từ tay lái xe máy thấy các tảng đá nhô ra làn phải ngay sau vách núi ở cua đèo.":
    "오토바이 핸들 너머로, 고갯길 굽은 곳 산벽 바로 뒤 오른쪽 차로에 바위들이 튀어나온 것이 보인다.",
  "Đá rơi chắn một phần làn ở góc khuất.": "보이지 않는 모퉁이에서 낙석이 차로 일부를 막고 있다.",
  "Xe máy tới gần dải chắn và đống đất đá sạt lở ven vách núi, bên trái có xe tải.": "오토바이가 산벽 옆 띠와 산사태 흙더미에 다가가고, 왼쪽에 트럭이 있다.",
  "Đống sạt lở hiện cạnh thùng xe tải trên đèo.": "고갯길에서 트럭 짐칸 옆으로 산사태 더미가 드러난다.",
  "Từ xe máy nhìn thấy mặt đường sụt trong làn phải sau dây rào và chóp nón, phía trước là dốc.":
    "오토바이에서 오른쪽 차로의 안전줄과 원뿔 뒤로 내려앉은 노면이 보이고, 앞은 경사다.",
  "Mặt đường sụt hiện ra ngay sau dải rào cảnh báo.": "경고 띠 바로 뒤에 내려앉은 노면이 드러난다.",
  "Từ xe máy thấy công nhân áo cam vừa lộ ra bên máy xúc và đầu xe tải ở đoạn đèo thi công.":
    "오토바이에서, 공사 중인 고갯길의 굴착기와 트럭 앞부분 옆에 주황색 옷 작업자가 막 드러난 것이 보인다.",
  "Công nhân hiện sát làn xe ở đoạn đường thi công.": "공사 구간에서 작업자가 차로 바로 옆에 나타난다.",
};
export default dict;
