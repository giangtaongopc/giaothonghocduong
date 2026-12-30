// Từ điển Thoát Điểm Mù – nhóm 15 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước.":
    "A concrete canal-side road has a sharp bend; plants and houses on the bank block the view of oncoming vehicles, while the road is narrow and right at the water's edge.",
  "Cây cỏ và nhà ven bờ che khúc cua gấp, nên hai xe ngược chiều chỉ thấy nhau khi đã vào cua. Đường hẹp sát mép nước, cắt cua thì không còn chỗ tránh. Giảm tốc trước cua và đi sát phần đường của mình để kịp dừng khi gặp xe.":
    "Plants and houses on the bank hide the sharp bend, so two vehicles from opposite directions see each other only when already in it. The road is narrow and right at the water's edge, so if you cut the bend there is nowhere to go. Slow down before the bend and keep to your own side so you can stop in time when you meet someone.",
  "Hai xe cắt cua ven kênh bị hàng cây che.": "Two vehicles cut a canal-side bend hidden by a row of trees.",
  "Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "Slow down before the bend, keep to your own side and do not cross to the other; be ready to stop.",
  "Đường bê tông ven kênh cua trái gấp, bụi cây rậm và ngôi nhà che kín phía trong cua. Bạn không giảm tốc mà cắt cua, lấn sang phần đường bên kia. Xe máy ngược chiều hiện ra khi hai xe đã ở giữa cua, đường hẹp nên không kịp tránh.":
    "The concrete canal-side road bends sharply left, and thick bushes and a house hide the inside of the bend. You do not slow down but cut the corner onto the other side of the road. An oncoming motorbike appears when both are already in the middle of the bend, and the narrow road leaves no time to avoid it.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h và bật xi nhan trái trước khi vào cua, bấm còi và đi về phần đường bên phải của mình. Xe máy ngược chiều hiện ra sau bụi cây, mỗi xe một bên nên qua nhau an toàn.":
    "Seeing the dangerous bend sign, you slow to about 15 km/h and signal left before the bend, sound your horn and keep to the right. An oncoming motorbike appears from behind the bushes, each of you on your own side, and you pass safely.",
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cắt cua ven kênh bị hàng cây che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A concrete canal-side road has a sharp bend; plants and houses on the bank block the view of oncoming vehicles, while the road is narrow and right at the water's edge. The hazard here is a limited view on a riverside road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Two vehicles cut a canal-side bend hidden by a row of trees”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy và ô tô đi ngược chiều trên đường ven kênh có cây che cua.":
    "Motorbikes and cars travelling in opposite directions on a canal-side road where trees hide the bend.",
  "Đường bê tông ven kênh rộng một làn, khúc cua sát cây dừa/bụi cây.":
    "A one-lane-wide concrete canal-side road with a bend close to coconut trees or bushes.",
  "Hai xe ngược chiều; hàng cây ven nước; mép đường không có lề thoát.":
    "Two oncoming vehicles; a row of trees by the water; a road edge with nowhere to escape.",
  "Giả định: Ít xe vùng quê, nhưng mỗi lần tránh ở cua hẹp đều cần phối hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Few vehicles in the countryside, but every meeting in a narrow bend needs cooperation. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201a/b nếu cua gấp nguy hiểm; W.215b/c nếu có nguy cơ vực/mép nước phù hợp.":
    "Signs that may fit: W.201a/b if the bend is sharp and dangerous; W.215b/c if there is a matching risk of a drop or water's edge.",
  "Cây cỏ che điểm gặp, mép kênh giảm đường tránh; giảm tốc và nhường trên đoạn rộng trước khi vào cua. Phương án an toàn đề xuất: Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "Plants hide the meeting point and the canal edge leaves less room; slow down and give way at a wider stretch before entering the bend. Suggested safe approach: Slow down before the bend, keep to your own side and do not cross to the other; be ready to stop.",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn.":
    "A motorbike has to go around a small truck parked on a canal-side road. The parked vehicle hides the opposite direction, and the other side is near the water with no safe place to move over.",
  "Xe tải nhỏ đỗ trên đường ven kênh che xe đang tới từ phía ngược lại. Phía bên kia là mép nước, không có chỗ né nếu gặp xe giữa chừng. Chậm lại hoặc dừng, chọn đoạn đủ rộng và nhường xe đối diện rồi mới vòng qua.":
    "A small truck parked on the canal-side road hides a vehicle coming from the opposite direction. On the other side is the water's edge, with nowhere to go if you meet someone halfway. Slow down or stop, choose a wide enough stretch and give way to the oncoming vehicle before going around.",
  "Xe máy lách xe đỗ ven sông sát mép nước.": "A motorbike squeezes past a parked vehicle right at the water's edge.",
  "Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "Slow down or stop and choose a stretch wide enough to pass; give way to oncoming vehicles and keep away from a weak edge.",
  "Xe tải nhỏ chết máy đứng sát mép phải đường ven kênh, có đèn khẩn cấp và biển cảnh báo. Bạn không giảm tốc mà lách ra ngay. Thùng xe che ô tô đang tới từ phía trước, bên trái lại là mép nước nên không còn chỗ tránh.":
    "A small truck has broken down at the right edge of the canal-side road with hazard lights and a warning sign. You do not slow down but pull out at once. The cargo box hides a car coming from ahead, and the water's edge is on the left, so there is nowhere to go.",
  "Thấy biển cảnh báo, bạn giảm tốc rồi dừng lại phía sau xe tải. Chướng ngại vật nằm bên phần đường của bạn nên bạn nhường ô tô ngược chiều đi qua. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng qua thật chậm, không đi sát mép bờ.":
    "Seeing the warning sign, you slow down and stop behind the truck. The obstacle is on your side of the road, so you give way to the oncoming car. When the road is clear, you signal left, look over your shoulder and go around very slowly, keeping away from the edge.",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách xe đỗ ven sông sát mép nước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike has to go around a small truck parked on a canal-side road. The parked vehicle hides the opposite direction, and the other side is near the water with no safe place to move over. The hazard here is a limited view on a riverside road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike squeezes past a parked vehicle right at the water's edge”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy tránh xe tải đỗ cạnh bờ kênh, xe ngược chiều bị che.":
    "A motorbike going around a truck parked beside a canal; an oncoming vehicle hidden from view.",
  "Đường ven sông hẹp, một mép sát nước không có rào chắn đáng kể.": "A narrow riverside road with one edge right at the water and no real barrier.",
  "Xe tải nhỏ đỗ; xe máy cần đi qua; xe ngược chiều; mép kênh.": "A parked small truck; a motorbike that needs to pass; an oncoming vehicle; the canal edge.",
  "Giả định: Thưa trên tuyến quê, nhưng không gian tránh rất ít. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light traffic on a country road, but very little room to move over. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.215b/c tại đoạn sát vực/nước nguy hiểm nếu phù hợp; W.203 nếu thật sự bị thu hẹp.":
    "Signs that may fit: W.215b/c at a dangerous stretch beside a drop or water if suitable; W.203 if the road really narrows.",
  "Không ép xe về phía mép nước để vượt; chờ đoạn trống nhìn rõ xe ngược chiều và giữ khoảng cách khỏi mép kênh. Phương án an toàn đề xuất: Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "Do not push towards the water's edge to get past; wait for a clear stretch where you can see oncoming vehicles and keep away from the canal edge. Suggested safe approach: Slow down or stop and choose a stretch wide enough to pass; give way to oncoming vehicles and keep away from a weak edge.",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên.":
    "Part of the edge of a riverside road has sunk; the car ahead blocks the view and a motorbike following too closely notices the damaged road only when the car moves aside.",
  "Ô tô phía trước che đoạn mép đường bị sụt lún. Xe máy bám sát chỉ thấy chỗ hỏng khi ô tô tránh sang bên, lúc đó phải đánh lái gấp sát mép sông. Giãn khoảng cách để nhìn được mặt đường, giảm tốc và dừng trước đoạn nghi sạt.":
    "The car ahead hides the sunken edge of the road. A motorbike close behind sees the damage only when the car moves aside, and then has to swerve right next to the river. Leave more distance so you can see the road surface, slow down and stop before a stretch that may collapse.",
  "Bám xe trước trên đường ven sông bị sạt lở.": "Following closely on a riverside road that is collapsing.",
  "Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "Leave more distance to see the road surface, slow down and stop before a stretch that may collapse; do not swerve near the river's edge.",
  'Bạn đi qua biển "Nền đường yếu" mà không giảm tốc, vẫn bám sát xe van nên không thấy mặt đường phía trước. Xe van tránh sang trái, lúc đó bạn mới thấy cọc tiêu và dây rào quanh đoạn mép đường đã sụt xuống sông. Khoảng cách quá ngắn, bạn phanh không kịp, tông đứt dây rào và lao xuống chỗ sụt.':
    'You pass the "Weak road base" sign without slowing down and stay close behind a van, so you cannot see the road ahead. The van moves left, and only then do you see the marker posts and barrier tape around the edge that has sunk into the river. The distance is too short; you cannot brake in time, break the tape and fall into the hole.',
  'Thấy biển "Nền đường yếu", bạn chú ý quan sát và giữ khoảng cách hơn 2 giây sau xe van nên thấy cọc tiêu, dây rào quanh chỗ sụt từ xa, giảm tốc và dừng hẳn trước đó. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, phía xa mép sông, nơi mặt đường còn chắc. Nếu đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    'Seeing the "Weak road base" sign, you pay attention and keep more than 2 seconds behind the van, so you see the marker posts and tape around the hole from far away, slow down and stop completely before it. After giving way to an oncoming motorbike, you signal, look over your shoulder and go very slowly outside the tape, away from the river\'s edge, where the road is still firm. If the road is still cracking or sinking, do not go past: turn back and tell an adult.',
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe trước trên đường ven sông bị sạt lở. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Part of the edge of a riverside road has sunk; the car ahead blocks the view and a motorbike following too closely notices the damaged road only when the car moves aside. The hazard here is a limited view on a riverside road: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Following closely on a riverside road that is collapsing”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy bám ô tô phía trước, mặt đường ven sông sụt sau xe bị che.": "A motorbike close behind a car; the sunken riverside road hidden by the car.",
  "Đường ven sông có đoạn sạt mép, lối xe đi chỉ còn một phần mặt đường.": "A riverside road with a collapsed edge, leaving only part of the road to use.",
  "Ô tô phía trước; xe máy bám sát; hố sụt ven mép nước.": "A car ahead; a motorbike close behind; a hole at the water's edge.",
  "Giả định: Thưa, vật cản có thể xuất hiện đột ngột sau mưa, triều cường. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light; obstacles may appear suddenly after rain or high tide. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nếu được cắm cảnh báo phù hợp.":
    "Signs that may fit: W.228d weak road base, or W.233 if a suitable warning has been put up.",
  "Xe trước đổi hướng bất ngờ mới làm lộ đoạn sạt; tạo khoảng quan sát, không né gấp về phía nước. Phương án an toàn đề xuất: Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "The collapsed stretch shows only when the vehicle ahead suddenly changes direction; keep a viewing distance and do not swerve towards the water. Suggested safe approach: Leave more distance to see the road surface, slow down and stop before a stretch that may collapse; do not swerve near the river's edge.",
  "Từ tay lái xe máy thấy xe ngược chiều vừa ló sau bụi cây phía trong khúc cua ven kênh.":
    "From the motorbike's handlebars, an oncoming vehicle has just appeared from behind bushes on the inside of a canal-side bend.",
  "Xe ngược chiều vừa ló sau bụi cây ở cua ven kênh.": "An oncoming vehicle has just appeared from behind bushes at a canal-side bend.",
  "Xe máy định đi vòng qua xe tải chết máy bên kênh khi ô tô đỏ tiến tới từ chiều ngược lại.":
    "A motorbike is about to go around a broken-down truck beside the canal as a red car comes from the opposite direction.",
  "Ô tô đỏ đi tới khi xe máy chuẩn bị vòng qua xe hỏng.": "A red car approaches as the motorbike is about to go around the broken-down vehicle.",
  "Từ xe máy thấy xe tải cạnh hố sụt và dải rào cấm vào trên phần đường sát bờ kênh.":
    "From the motorbike, a truck beside a hole and no-entry tape on the part of the road next to the canal.",
  "Hố sụt ven kênh hiện ra cạnh xe tải.": "A hole at the canal edge appears beside the truck.",
};
export default dict;
