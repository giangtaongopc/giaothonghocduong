// Từ điển Thoát Điểm Mù – nhóm 15 (ko). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước.":
    "물길 옆 콘크리트 길에 급한 굽은 곳이 있습니다. 풀과 나무, 물가의 집이 맞은편 차를 가리고, 길은 좁고 물가에 바짝 붙어 있습니다.",
  "Cây cỏ và nhà ven bờ che khúc cua gấp, nên hai xe ngược chiều chỉ thấy nhau khi đã vào cua. Đường hẹp sát mép nước, cắt cua thì không còn chỗ tránh. Giảm tốc trước cua và đi sát phần đường của mình để kịp dừng khi gặp xe.":
    "풀과 나무, 물가의 집이 급한 굽은 길을 가려, 반대 방향의 두 차는 굽은 길에 들어선 뒤에야 서로 보입니다. 길이 좁고 물가에 붙어 있어 가로질러 돌면 피할 곳이 없습니다. 굽은 길 앞에서 속도를 줄이고 내 쪽 도로로 붙어 가면 차를 만났을 때 제때 멈출 수 있습니다.",
  "Hai xe cắt cua ven kênh bị hàng cây che.": "나무 줄에 가려진 물길 옆 굽은 길에서 두 차가 가로질러 돌기.",
  "Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "굽은 길 앞에서 속도를 줄이고, 내 쪽 도로로 가고, 반대쪽으로 넘어가지 마세요. 멈출 준비를 하세요.",
  "Đường bê tông ven kênh cua trái gấp, bụi cây rậm và ngôi nhà che kín phía trong cua. Bạn không giảm tốc mà cắt cua, lấn sang phần đường bên kia. Xe máy ngược chiều hiện ra khi hai xe đã ở giữa cua, đường hẹp nên không kịp tránh.":
    "물길 옆 콘크리트 길이 왼쪽으로 급하게 굽고, 우거진 덤불과 집이 안쪽을 완전히 가린다. 나는 속도를 줄이지 않고 가로질러 반대쪽 도로로 넘어간다. 맞은편 오토바이가 나타났을 때는 두 차가 이미 굽은 길 가운데에 있고, 길이 좁아 피하지 못한다.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h và bật xi nhan trái trước khi vào cua, bấm còi và đi về phần đường bên phải của mình. Xe máy ngược chiều hiện ra sau bụi cây, mỗi xe một bên nên qua nhau an toàn.":
    "위험한 굽은 길 표지를 보고, 나는 들어가기 전에 약 15 km/h로 줄이고 왼쪽 방향지시등을 켜고, 경적을 울리고 오른쪽 내 쪽 도로로 간다. 맞은편 오토바이가 덤불 뒤에서 나타나지만, 각자 자기 쪽에 있어 안전하게 지나친다.",
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cắt cua ven kênh bị hàng cây che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "물길 옆 콘크리트 길에 급한 굽은 곳이 있습니다. 풀과 나무, 물가의 집이 맞은편 차를 가리고, 길은 좁고 물가에 바짝 붙어 있습니다. 위험의 원인은 강변도로에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “나무 줄에 가려진 물길 옆 굽은 길에서 두 차가 가로질러 돌기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy và ô tô đi ngược chiều trên đường ven kênh có cây che cua.": "나무가 굽은 길을 가리는 물길 옆 도로에서 반대 방향으로 달리는 오토바이와 자동차.",
  "Đường bê tông ven kênh rộng một làn, khúc cua sát cây dừa/bụi cây.": "너비가 한 차로인 물길 옆 콘크리트 길로, 굽은 곳이 야자나무나 덤불에 붙어 있습니다.",
  "Hai xe ngược chiều; hàng cây ven nước; mép đường không có lề thoát.": "반대 방향의 두 차, 물가의 나무 줄, 피할 곳 없는 길 가장자리.",
  "Giả định: Ít xe vùng quê, nhưng mỗi lần tránh ở cua hẹp đều cần phối hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 시골이라 차는 적지만, 좁은 굽은 길에서 비킬 때마다 서로 협력해야 합니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.201a/b nếu cua gấp nguy hiểm; W.215b/c nếu có nguy cơ vực/mép nước phù hợp.":
    "어울릴 수 있는 표지: 급하고 위험한 굽은 길이면 W.201a/b, 낭떠러지나 물가 위험에 맞으면 W.215b/c.",
  "Cây cỏ che điểm gặp, mép kênh giảm đường tránh; giảm tốc và nhường trên đoạn rộng trước khi vào cua. Phương án an toàn đề xuất: Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "풀과 나무가 만나는 지점을 가리고, 물길 가장자리 때문에 피할 곳이 줄어듭니다. 굽은 길에 들어가기 전에 넓은 구간에서 속도를 줄이고 양보하세요. 제안하는 안전한 방법: 굽은 길 앞에서 속도를 줄이고, 내 쪽 도로로 가고, 반대쪽으로 넘어가지 마세요. 멈출 준비를 하세요.",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn.":
    "오토바이가 물길 옆 도로에 세워진 작은 트럭을 돌아가야 합니다. 서 있는 차체가 맞은편을 가리고, 다른 쪽은 물가에 가까워 안전하게 피할 곳이 없습니다.",
  "Xe tải nhỏ đỗ trên đường ven kênh che xe đang tới từ phía ngược lại. Phía bên kia là mép nước, không có chỗ né nếu gặp xe giữa chừng. Chậm lại hoặc dừng, chọn đoạn đủ rộng và nhường xe đối diện rồi mới vòng qua.":
    "물길 옆 도로에 세워진 작은 트럭이 반대편에서 오는 차를 가립니다. 건너편은 물가라서 중간에 차를 만나면 피할 곳이 없습니다. 속도를 줄이거나 멈추고, 충분히 넓은 구간을 골라, 맞은편 차에 양보한 뒤 돌아가세요.",
  "Xe máy lách xe đỗ ven sông sát mép nước.": "오토바이가 물가에 바짝 붙어 강가에 세워진 차 옆으로 비집고 가기.",
  "Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "속도를 줄이거나 멈추고, 피할 만큼 넓은 구간을 고르세요. 맞은편 차에 양보하고, 약한 가장자리에 붙지 마세요.",
  "Xe tải nhỏ chết máy đứng sát mép phải đường ven kênh, có đèn khẩn cấp và biển cảnh báo. Bạn không giảm tốc mà lách ra ngay. Thùng xe che ô tô đang tới từ phía trước, bên trái lại là mép nước nên không còn chỗ tránh.":
    "작은 트럭이 물길 옆 도로 오른쪽 가장자리에 고장 나 서 있고, 비상등과 경고판이 있다. 나는 속도를 줄이지 않고 바로 비켜 나간다. 짐칸이 앞에서 오는 자동차를 가리고, 왼쪽은 물가라 피할 곳이 없다.",
  "Thấy biển cảnh báo, bạn giảm tốc rồi dừng lại phía sau xe tải. Chướng ngại vật nằm bên phần đường của bạn nên bạn nhường ô tô ngược chiều đi qua. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng qua thật chậm, không đi sát mép bờ.":
    "경고판을 보고 나는 속도를 줄여 트럭 뒤에 멈춘다. 장애물이 내 쪽 도로에 있으므로 맞은편 자동차에 양보한다. 길이 비자 왼쪽 방향지시등을 켜고 고개를 돌려 살핀 뒤, 물가에 붙지 않고 아주 천천히 돌아간다.",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách xe đỗ ven sông sát mép nước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "오토바이가 물길 옆 도로에 세워진 작은 트럭을 돌아가야 합니다. 서 있는 차체가 맞은편을 가리고, 다른 쪽은 물가에 가까워 안전하게 피할 곳이 없습니다. 위험의 원인은 강변도로에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “오토바이가 물가에 바짝 붙어 강가에 세워진 차 옆으로 비집고 가기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy tránh xe tải đỗ cạnh bờ kênh, xe ngược chiều bị che.": "물길 옆에 세워진 트럭을 피하는 오토바이, 가려진 맞은편 차.",
  "Đường ven sông hẹp, một mép sát nước không có rào chắn đáng kể.": "좁은 강변도로로, 한쪽이 물에 바짝 붙어 있고 이렇다 할 울타리가 없습니다.",
  "Xe tải nhỏ đỗ; xe máy cần đi qua; xe ngược chiều; mép kênh.": "세워진 작은 트럭, 지나가야 하는 오토바이, 맞은편 차, 물길 가장자리.",
  "Giả định: Thưa trên tuyến quê, nhưng không gian tránh rất ít. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 시골길이라 차는 드물지만 피할 공간이 매우 적습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.215b/c tại đoạn sát vực/nước nguy hiểm nếu phù hợp; W.203 nếu thật sự bị thu hẹp.":
    "어울릴 수 있는 표지: 낭떠러지나 물가의 위험한 구간에 맞으면 W.215b/c, 실제로 좁아지면 W.203.",
  "Không ép xe về phía mép nước để vượt; chờ đoạn trống nhìn rõ xe ngược chiều và giữ khoảng cách khỏi mép kênh. Phương án an toàn đề xuất: Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "앞지르려고 물가 쪽으로 밀어붙이지 마세요. 맞은편 차가 분명히 보이고 길이 빌 때까지 기다리며, 물길 가장자리에서 떨어지세요. 제안하는 안전한 방법: 속도를 줄이거나 멈추고, 피할 만큼 넓은 구간을 고르세요. 맞은편 차에 양보하고, 약한 가장자리에 붙지 마세요.",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên.":
    "강변도로 가장자리 한 구간이 내려앉아 있습니다. 앞 자동차가 시야를 가리고, 너무 바짝 붙은 오토바이는 앞차가 옆으로 피한 뒤에야 망가진 도로를 발견합니다.",
  "Ô tô phía trước che đoạn mép đường bị sụt lún. Xe máy bám sát chỉ thấy chỗ hỏng khi ô tô tránh sang bên, lúc đó phải đánh lái gấp sát mép sông. Giãn khoảng cách để nhìn được mặt đường, giảm tốc và dừng trước đoạn nghi sạt.":
    "앞 자동차가 내려앉은 길 가장자리를 가립니다. 바짝 붙은 오토바이는 자동차가 옆으로 피한 뒤에야 망가진 곳을 보고, 강가 바로 옆에서 급히 핸들을 꺾게 됩니다. 노면이 보이게 간격을 벌리고, 속도를 줄이고, 무너질 듯한 구간 앞에서 멈추세요.",
  "Bám xe trước trên đường ven sông bị sạt lở.": "무너진 강변도로에서 앞차에 바짝 붙기.",
  "Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "노면을 볼 수 있게 거리를 늘리고, 속도를 줄이고, 무너질 듯한 구간 앞에서 멈추세요. 강가에서 갑자기 핸들을 꺾지 마세요.",
  'Bạn đi qua biển "Nền đường yếu" mà không giảm tốc, vẫn bám sát xe van nên không thấy mặt đường phía trước. Xe van tránh sang trái, lúc đó bạn mới thấy cọc tiêu và dây rào quanh đoạn mép đường đã sụt xuống sông. Khoảng cách quá ngắn, bạn phanh không kịp, tông đứt dây rào và lao xuống chỗ sụt.':
    "나는 ‘노반 약함’ 표지를 지나면서도 속도를 줄이지 않고 승합차에 바짝 붙어 앞쪽 노면을 보지 못한다. 승합차가 왼쪽으로 피하자, 그제야 강으로 내려앉은 길 가장자리를 두른 표지 기둥과 안전줄이 보인다. 거리가 너무 짧아 브레이크가 늦고, 줄을 끊고 내려앉은 곳으로 떨어진다.",
  'Thấy biển "Nền đường yếu", bạn chú ý quan sát và giữ khoảng cách hơn 2 giây sau xe van nên thấy cọc tiêu, dây rào quanh chỗ sụt từ xa, giảm tốc và dừng hẳn trước đó. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, phía xa mép sông, nơi mặt đường còn chắc. Nếu đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    "‘노반 약함’ 표지를 보고, 나는 주의하며 승합차 뒤에서 2초 넘게 간격을 둔다. 그래서 내려앉은 곳 주위의 표지 기둥과 안전줄을 멀리서 보고 속도를 줄여 그 앞에서 완전히 멈춘다. 맞은편 오토바이에 양보한 뒤, 방향지시등을 켜고 고개를 돌려 살피고, 줄 바깥 강가에서 먼 쪽, 아직 단단한 노면으로 아주 천천히 간다. 도로가 더 갈라지거나 내려앉고 있으면 지나가지 말고 돌아가 어른에게 알린다.",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe trước trên đường ven sông bị sạt lở. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "강변도로 가장자리 한 구간이 내려앉아 있습니다. 앞 자동차가 시야를 가리고, 너무 바짝 붙은 오토바이는 앞차가 옆으로 피한 뒤에야 망가진 도로를 발견합니다. 위험의 원인은 강변도로에서 시야가 제한되는 것입니다. 도로 이용자가 충돌 지점에 이르기 전에 상대방이나 앞쪽 공간을 충분히 알아차리지 못합니다. 막아야 할 실수: “무너진 강변도로에서 앞차에 바짝 붙기”. 늦게 발견하면 살피고 양보하거나 멈출 시간이 줄어듭니다.",
  "Xe máy bám ô tô phía trước, mặt đường ven sông sụt sau xe bị che.": "앞 자동차에 바짝 붙은 오토바이, 차 뒤에 가려진 내려앉은 강변도로.",
  "Đường ven sông có đoạn sạt mép, lối xe đi chỉ còn một phần mặt đường.": "가장자리가 무너진 강변도로로, 다닐 수 있는 곳이 노면 일부뿐입니다.",
  "Ô tô phía trước; xe máy bám sát; hố sụt ven mép nước.": "앞 자동차, 바짝 붙은 오토바이, 물가의 내려앉은 구덩이.",
  "Giả định: Thưa, vật cản có thể xuất hiện đột ngột sau mưa, triều cường. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "가정: 드묾. 비나 밀물 뒤에 장애물이 갑자기 나타날 수 있습니다. 이는 교육용으로 제안한 상황이며 사고 통계가 아닙니다.",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nếu được cắm cảnh báo phù hợp.":
    "어울릴 수 있는 표지: 노반 약함 표지 W.228d, 또는 알맞은 경고가 설치되었다면 W.233.",
  "Xe trước đổi hướng bất ngờ mới làm lộ đoạn sạt; tạo khoảng quan sát, không né gấp về phía nước. Phương án an toàn đề xuất: Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "앞차가 갑자기 방향을 바꿔야 무너진 구간이 드러납니다. 살필 거리를 두고, 물가 쪽으로 급히 피하지 마세요. 제안하는 안전한 방법: 노면을 볼 수 있게 거리를 늘리고, 속도를 줄이고, 무너질 듯한 구간 앞에서 멈추세요. 강가에서 갑자기 핸들을 꺾지 마세요.",
  "Từ tay lái xe máy thấy xe ngược chiều vừa ló sau bụi cây phía trong khúc cua ven kênh.":
    "오토바이 핸들 너머로, 물길 옆 굽은 길 안쪽 덤불 뒤에서 맞은편 차가 막 나타나는 것이 보인다.",
  "Xe ngược chiều vừa ló sau bụi cây ở cua ven kênh.": "물길 옆 굽은 길의 덤불 뒤에서 맞은편 차가 막 나타났다.",
  "Xe máy định đi vòng qua xe tải chết máy bên kênh khi ô tô đỏ tiến tới từ chiều ngược lại.":
    "오토바이가 물길 옆 고장 난 트럭을 돌아가려는데 빨간 차가 반대 방향에서 다가온다.",
  "Ô tô đỏ đi tới khi xe máy chuẩn bị vòng qua xe hỏng.": "오토바이가 고장 난 차를 돌아가려 할 때 빨간 차가 다가온다.",
  "Từ xe máy thấy xe tải cạnh hố sụt và dải rào cấm vào trên phần đường sát bờ kênh.":
    "오토바이에서 보면, 물길 쪽 도로에 내려앉은 구덩이와 출입 금지 띠가 있고 그 옆에 트럭이 있다.",
  "Hố sụt ven kênh hiện ra cạnh xe tải.": "트럭 옆으로 물길 가장자리의 내려앉은 구덩이가 드러난다.",
};
export default dict;
