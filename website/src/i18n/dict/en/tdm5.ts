// Từ điển Thoát Điểm Mù – nhóm 5 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe.":
    "A motorbike comes out of an alley onto a main road; the corner house hides approaching vehicles until the front of the motorbike has poked out.",
  "Góc nhà sát hẻm che kín đường lớn, nên người từ hẻm ra không thấy xe đang tới, và xe trên đường lớn cũng không thấy họ. Hai bên chỉ thấy nhau khi đầu xe đã nhô ra lòng đường. Giảm tốc, dừng ở mép hẻm, nhích chậm để nhìn hai phía rồi nhường xe đường lớn.":
    "The house right at the alley corner completely hides the main road, so a person coming out of the alley cannot see approaching vehicles, and vehicles on the main road cannot see them. The two sides see each other only when the front of the motorbike is already on the road. Slow down, stop at the edge of the alley, edge forward to look both ways and give way to main-road traffic.",
  "Phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín.": "Dashing out of an alley or side road where the corner is blocked.",
  "Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "Slow down near the edge of the junction, stop where you can see; look both ways and give way to vehicles on the main road.",
  "Bạn chạy 20 km/h trong hẻm, ra thẳng đường lớn để rẽ trái; dãy nhà xây sát mép vỉa hè che ô tô đang tới từ bên trái – hai bên thấy nhau khi chỉ còn vài mét.":
    "You ride at 20 km/h in the alley and go straight out onto the main road to turn left; the row of houses built right up to the pavement hides a car coming from the left – you see each other only when a few metres apart.",
  "Bạn giảm tốc, dừng hẳn ở miệng hẻm – ô tô vụt qua ngay trước mặt; nhích đầu xe ra sát mép đường nhìn hai phía, thấy ô tô thứ hai đang tới thì chờ nó qua rồi mới rẽ trái.":
    "You slow down and stop completely at the mouth of the alley – a car flashes past right in front of you; you edge forward to the side of the road, look both ways, see a second car coming, wait for it to pass and only then turn left.",
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike comes out of an alley onto a main road; the corner house hides approaching vehicles until the front of the motorbike has poked out. The hazard here is a blocked view at a junction: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Dashing out of an alley or side road where the corner is blocked”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp điện và ô tô từ hẻm ra đường chính.": "Motorbikes, electric bicycles and cars coming from an alley onto a main road.",
  "Đường hẻm nhỏ có góc nhà xây kín, giao với trục đường lớn.": "A small alley with houses built right at the corner, meeting a main road.",
  "Xe máy đi từ hẻm; tường góc nhà; xe chạy trên đường lớn.": "A motorbike coming from the alley; the wall of the corner house; a vehicle on the main road.",
  "Giả định: Ban ngày trung bình; xe trên trục chính có thể xuất hiện nhanh dù hẻm vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium traffic in the daytime; vehicles on the main road can appear quickly even when the alley is empty. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 nếu thực tế có; không mặc định mọi hẻm đều có biển.":
    "Signs that may fit: W.208 or R.122 if really present; do not assume every alley has a sign.",
  "Khác xe đỗ che góc BM003, đây là tường nhà cố định; đi rất chậm, dừng trước mép xung đột và quan sát đến khi đủ tầm nhìn. Phương án an toàn đề xuất: Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "Unlike the parked car at the corner in BM003, this is a fixed house wall; go very slowly, stop before the conflict line and look until you can see far enough. Suggested safe approach: Slow down near the edge of the junction, stop where you can see; look both ways and give way to vehicles on the main road.",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ.":
    "A junction without traffic lights has a high wall at the corner; two vehicles cannot see each other from a distance as they approach.",
  "Tường cao ở góc ngã tư không đèn che hai hướng đường khỏi nhau. Mỗi xe đều nghĩ hướng kia đang trống, nên cả hai cùng đi vào giao lộ. Giảm tốc từ xa, xem biển báo và nhường đường theo quy tắc thì một trong hai xe dừng kịp.":
    "The high wall at the corner of a junction without lights hides the two roads from each other. Each side thinks the other is empty, so both enter the junction. Slow down early, look at the signs and give way according to the rules, so that one of the two can stop in time.",
  "Hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn.": "Two vehicles both drive past the wall at the corner of a junction without lights.",
  "Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "Slow down before the junction, approach carefully, look and give way according to signs and junction rules.",
  "Bạn giữ nguyên ≈ 30 km/h đi thẳng qua ngã tư không đèn; tường rào cao ở góc che ô tô đang tới từ bên phải – cả hai thấy nhau khi chỉ còn vài mét.":
    "You keep going at ≈ 30 km/h straight through a junction without lights; the high wall at the corner hides a car coming from the right – you see each other only when a few metres apart.",
  "Bạn giảm tốc từ xa, dừng ở mép giao lộ chỗ nhìn được hai phía, nhường ô tô đến từ bên phải qua hẳn rồi mới đi.":
    "You slow down early, stop at the edge of the junction where you can see both ways, let the car from the right pass completely and only then go.",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A junction without traffic lights has a high wall at the corner; two vehicles cannot see each other from a distance as they approach. The hazard here is a blocked view at a junction: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Two vehicles both drive past the wall at the corner of a junction without lights”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô hoặc xe máy qua ngã tư không đèn, tầm nhìn bị tường hai góc che.":
    "Cars or motorbikes crossing a junction without lights where walls at the corners block the view.",
  "Ngã tư trong khu dân cư có hàng rào/tường cao và góc vuông.": "A junction in a residential area with fences or high walls and right-angled corners.",
  "Hai xe từ hai nhánh vuông góc; tường hoặc hàng rào che cả hai đường nhìn.":
    "Two vehicles from two roads at right angles; a wall or fence blocking both lines of sight.",
  "Giả định: Ít xe nhưng hai phương tiện có thể đồng thời tới giao lộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Few vehicles, but two may reach the junction at the same time. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.205 ở nơi đường cùng cấp nếu bố trí; W.208/R.122 khi có phân cấp ưu tiên.":
    "Signs that may fit: W.205 where the roads are of equal rank if provided; W.208/R.122 where one road has priority.",
  "Không thể kết luận đường nào ưu tiên chỉ theo độ rộng; cần giải tình huống theo biển báo và quy tắc nhường đường thực tế. Phương án an toàn đề xuất: Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "You cannot tell which road has priority only by its width; work out the situation from the signs and the actual give-way rules. Suggested safe approach: Slow down before the junction, approach carefully, look and give way according to signs and junction rules.",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống.":
    "A car waiting to turn left hides a vehicle going straight in the lane behind it; a motorbike turning left misjudges the gap.",
  "Ô tô đang chờ rẽ trái che làn xe đi thẳng phía sau nó. Người đi xe máy rẽ trái thấy khoảng trống trước ô tô nên tưởng rẽ được, trong khi xe đi thẳng ở làn bị che vẫn đang tới. Dừng chờ, chỉ rẽ khi nhìn được cả làn bị che và đã nhường xe đi thẳng, người đi bộ.":
    "A car waiting to turn left hides the lane of straight-on traffic behind it. The rider turning left sees a gap in front of the car and thinks it is possible to turn, while a vehicle going straight in the hidden lane is still coming. Stop and wait, and turn only when you can see the hidden lane too and have given way to straight-on traffic and pedestrians.",
  "Rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che.":
    "Turning left by following the vehicle ahead without checking the hidden straight-on lane.",
  "Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "Stop and wait, look past the obstacle when safe; give way to oncoming straight-on traffic and pedestrians before turning.",
  "Ô tô phía trước bạn chờ rẽ trái vì xe ngược chiều chạy liên tục. Vừa có khoảng trống, ô tô rẽ; bạn bám theo rẽ luôn mà không nhìn lại làn đối diện – xe máy đi thẳng nãy giờ bị thân ô tô che, lao tới đúng lúc bạn cắt ngang.":
    "The car ahead of you waits to turn left because oncoming traffic keeps coming. As soon as there is a gap, the car turns; you follow at once without looking again at the opposite lanes – the motorbike going straight, hidden behind the car until now, arrives just as you cut across.",
  "Ô tô rẽ rồi, bạn không bám theo: chạy chậm lên mép giao lộ, dừng, nhìn lại cả hai làn ngược chiều, thấy xe máy đi thẳng đang tới nên nhường hết rồi mới rẽ.":
    "After the car has turned, you do not follow it: you roll slowly to the edge of the junction, stop, look at both oncoming lanes again, see a motorbike going straight, give way to everything and only then turn.",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car waiting to turn left hides a vehicle going straight in the lane behind it; a motorbike turning left misjudges the gap. The hazard here is a blocked view at a junction: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Turning left by following the vehicle ahead without checking the hidden straight-on lane”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô và xe máy rẽ trái; phương tiện ngược chiều đi thẳng.": "Cars and motorbikes turning left; oncoming vehicles going straight.",
  "Ngã tư hai chiều có nhiều làn, ô tô chờ rẽ trái làm tường chắn di động.":
    "A two-way junction with several lanes, where a car waiting to turn left acts as a moving wall.",
  "Xe máy cần rẽ trái; ô tô lớn chờ rẽ; xe ngược chiều khuất phía sau ô tô.":
    "A motorbike that needs to turn left; a large car waiting to turn; an oncoming vehicle hidden behind the car.",
  "Giả định: Giờ cao điểm, dòng xe ngược chiều liên tục làm khoảng trống ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Rush hour, with continuous oncoming traffic leaving only short gaps. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng đi, biển R.411/R.412 chỉ khi có tổ chức làn phù hợp.":
    "Signs that may fit: Traffic lights, direction arrows, signs R.411/R.412 only where the lanes are organised that way.",
  "Xe đang chờ rẽ trái không bảo đảm làn sau đã trống; quan sát đủ làn đối diện và nhường xe đi thẳng đúng quy tắc. Phương án an toàn đề xuất: Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "A vehicle waiting to turn left does not mean the lane behind it is empty; look at all the opposite lanes and give way to straight-on traffic according to the rules. Suggested safe approach: Stop and wait, look past the obstacle when safe; give way to oncoming straight-on traffic and pedestrians before turning.",
  "Xe máy tới miệng hẻm khi đầu ô tô xanh ló ra từ bên trái, sau góc nhà có mái đỏ.":
    "A motorbike reaches the mouth of the alley as the front of a blue car appears from the left, behind the corner house with a red roof.",
  "Góc nhà sát cửa hẻm che ô tô trên đường lớn cho đến khi xe máy gần ra tới mép đường.":
    "The house at the alley corner hides the car on the main road until the motorbike is almost at the edge of the road.",
  "Xe máy đi thẳng và ô tô đỏ từ đường bên phải tiến tới giao lộ có tường xám cao ở góc.":
    "A motorbike going straight and a red car from the road on the right approach a junction with a high grey wall at the corner.",
  "Bức tường cao chắn đường nhìn giữa hai hướng xe đang tiến tới ngã tư.":
    "The high wall blocks the line of sight between the two directions approaching the junction.",
  "Xe máy của Bạn nghiêng rẽ trái khi một xe máy khác đi thẳng tới, cạnh ô tô đen ở giao lộ.":
    "Your motorbike leans into a left turn as another motorbike comes straight on, beside a black car at the junction.",
  "Ô tô rẽ phía trước đã che xe máy đi thẳng ở làn đối diện cho tới khi hai hướng tiến gần nhau.":
    "The car turning ahead hid the motorbike going straight in the opposite lane until the two came close.",
};
export default dict;
