// Từ điển Thoát Điểm Mù – nhóm 8 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua.":
    "A sharp bend on a mountain pass where the hillside blocks the view; the oncoming vehicle appears only near the middle of the bend.",
  "Sườn núi ở phía trong khúc cua che xe ngược chiều cho đến khi hai xe đã vào gần đỉnh cua. Đi nhanh hoặc cắt cua sang làn ngược thì không còn đủ quãng để dừng hay tránh. Giảm tốc trước cua và đi sát phần đường của mình thì khi gặp xe vẫn còn chỗ và thời gian.":
    "The hillside on the inside of the bend hides the oncoming vehicle until both are near the middle of the bend. If you go fast or cut the corner into the opposite lane, there is not enough distance left to stop or avoid it. Slow down before the bend and keep to your own side, and there is still room and time when you meet a vehicle.",
  "Ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược.": "Taking a mountain bend at high speed or cutting across to the opposite side.",
  "Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "Slow down before the bend, stay on your side of the road, look as far as the view allows and be ready to stop when you meet an oncoming vehicle.",
  "Khúc cua tay áo ôm quanh mỏm núi, vạch tim liền. Bạn vào cua 40 km/h, ôm cua cắt góc lấn hẳn sang làn bên kia. Mỏm núi che ô tô đang đi lên ở làn sát vách – tới khi thấy nhau thì cả hai đã ở giữa cua, không còn quãng để dừng.":
    "A hairpin bend around a rocky spur with a solid centre line. You enter at 40 km/h and cut the corner right into the other lane. The rock hides a car coming up in the lane beside the rock face – by the time you see each other both are in the middle of the bend with no distance left to stop.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 25 km/h trước khi vào cua, bấm còi báo hiệu và giữ phần đường bên phải. Ô tô hiện ra sau mỏm núi nhưng hai xe đi đúng làn của mình nên qua nhau an toàn.":
    "Seeing the dangerous bend sign, you slow to about 25 km/h before the bend, sound your horn and keep to the right. The car appears from behind the rock, but both of you are in your own lanes, so you pass each other safely.",
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A sharp bend on a mountain pass where the hillside blocks the view; the oncoming vehicle appears only near the middle of the bend. The hazard here is a view limited by the terrain: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Taking a mountain bend at high speed or cutting across to the opposite side”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, ô tô và xe khách đi ngược chiều tại cua đèo khuất.": "Motorbikes, cars and coaches travelling in opposite directions on a blind mountain bend.",
  "Đường đèo hai chiều, sườn núi sát mép trong cua gấp.": "A two-way mountain road with the hillside right at the inside edge of a sharp bend.",
  "Hai xe ngược chiều; vách núi chắn đường nhìn; có thể có xe tải đi trong cua.":
    "Two vehicles in opposite directions; a rock face blocking the view; possibly a truck in the bend.",
  "Giả định: Lưu lượng thấp đến trung bình nhưng tốc độ không phù hợp vẫn nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Low to medium traffic, but an unsuitable speed is still dangerous. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201a/b hoặc W.202 tại cua nguy hiểm; W.223a/b khi đường sát vách núi thực tế.":
    "Signs that may fit: W.201a/b or W.202 at a dangerous bend; W.223a/b where the road really runs beside a rock face.",
  "Không vượt ở cua khuất; bám đúng phần đường, giảm tốc trước cua chứ không chờ tới khi đã gặp xe. Phương án an toàn đề xuất: Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "Do not overtake on a blind bend; keep to your side and slow down before the bend, not only once you have met a vehicle. Suggested safe approach: Slow down before the bend, stay on your side of the road, look as far as the view allows and be ready to stop when you meet an oncoming vehicle.",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện.":
    "A motorbike overtakes just before the top of a bridge; the slope hides everything coming up from the other side.",
  "Đỉnh dốc cầu che toàn bộ xe đang lên từ phía bên kia. Vượt ở đó là lấn sang làn ngược chiều mà không thể thấy ai đang tới, và xe kia cũng không thấy mình. Giữ sau xe trước qua hết đỉnh dốc, đến đoạn nhìn rõ mới tính chuyện vượt.":
    "The top of the bridge hides every vehicle coming up from the other side. Overtaking there means moving into the opposite lane without being able to see who is coming, and they cannot see you either. Stay behind the vehicle ahead until you are over the top and reach a stretch with a clear view before thinking about overtaking.",
  "Vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều.": "Overtaking near the top of a bridge when you cannot see oncoming traffic.",
  "Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "Do not overtake at the top of a slope with a limited view; slow down and stay behind the vehicle ahead until the road is suitable.",
  "Bạn bám sát đuôi xe tải chở nặng leo dốc cầu chỉ 25 km/h – lọt vào vùng mù phía sau, tài xế xe tải không thấy bạn. Sốt ruột, bạn xi nhan trái rồi lấn qua vạch liền để vượt ngay khi lên dốc. Đỉnh cầu che ô tô đang lên từ phía bên kia – khi hai bên thấy nhau thì đã quá gần, không kịp dừng.":
    "You follow close behind a heavily loaded truck climbing the bridge at only 25 km/h – in the blind spot behind it, where the truck driver cannot see you. Impatient, you signal left and cross the solid line to overtake while still going uphill. The top of the bridge hides a car coming up from the other side – when you see each other it is too close to stop.",
  "Đỉnh dốc cầu che phía bên kia, vạch tim liền: bạn giữ khoảng cách sau xe tải qua hết cầu (ô tô bên kia đi qua đúng lúc đó). Tới đoạn đường thẳng vạch đứt, nhìn rõ không có xe ngược chiều, bạn bấm còi, xi nhan trái, vượt rồi xi nhan phải trở về làn.":
    "The top of the bridge hides the other side and the centre line is solid: you keep your distance behind the truck until you are over the bridge (a car from the other side passes just then). On a straight stretch with a broken line and clearly no oncoming traffic, you sound your horn, signal left, overtake, then signal right and return to your lane.",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike overtakes just before the top of a bridge; the slope hides everything coming up from the other side. The hazard here is a view limited by the terrain: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Overtaking near the top of a bridge when you cannot see oncoming traffic”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy vượt ô tô gần đỉnh cầu, xe ngược chiều bị dốc che.":
    "A motorbike overtaking a car near the top of a bridge; an oncoming vehicle hidden by the slope.",
  "Cầu có độ dốc hai phía và đỉnh lồi giới hạn tầm nhìn xa.": "A bridge that slopes on both sides, with a raised top that limits the view ahead.",
  "Xe máy định vượt; ô tô cùng chiều phía trước; ô tô ngược chiều lên từ dốc bên kia.":
    "A motorbike about to overtake; a car ahead going the same way; an oncoming car climbing from the other side.",
  "Giả định: Ít xe vẫn có nguy cơ vì xe đối diện xuất hiện đột ngột sau đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Even with few vehicles there is danger, because an oncoming one appears suddenly over the top. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; biển cảnh báo dốc nếu phù hợp; không mặc định cầu nào cũng có.":
    "Signs that may fit: W.212 if the bridge is narrow; a slope warning sign if suitable; do not assume every bridge has one.",
  "Đỉnh cầu làm mất tầm nhìn dọc theo chiều đường; không vượt xe khi chưa nhìn hết phần đường đối diện sau đỉnh. Phương án an toàn đề xuất: Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "The top of the bridge cuts off the view along the road; do not overtake until you can see the whole opposite side beyond the top. Suggested safe approach: Do not overtake at the top of a slope with a limited view; slow down and stay behind the vehicle ahead until the road is suitable.",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu.":
    "Bridge pillars or other structures block the view when a motorbike turns or joins traffic under a bridge.",
  "Trụ cầu to che hướng nhìn của người đang rẽ hoặc nhập dòng dưới gầm cầu. Xe chạy trên hướng ưu tiên bị trụ che cho đến lúc rất gần, và cũng không thấy xe máy. Giảm tốc, dịch ra chỗ nhìn được qua trụ rồi nhường xe ưu tiên trước khi rẽ.":
    "A large bridge pillar blocks the view of someone turning or joining traffic under the bridge. A vehicle on the priority road is hidden by the pillar until it is very close, and it cannot see the motorbike either. Slow down, move to where you can see past the pillar and give way to priority traffic before turning.",
  "Rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác.": "Turning across from behind a bridge pillar without checking for other vehicles.",
  "Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "Slow down, improve your view past the pillar and give way to vehicles on the priority road before turning.",
  "Bạn ra từ đường nhánh dưới gầm cầu vượt, muốn rẽ trái. Dừng ở vạch, nhìn bên trái trống, bạn băng qua nửa đường bên này rồi rẽ luôn qua khe dải phân cách – hàng trụ cầu và bồn cây che kín chiều xe bên kia. Ô tô đang tới ở làn trong chỉ hiện ra khi bạn đã ra giữa làn.":
    "You come out of a side road under an overpass and want to turn left. You stop at the line, see nothing on the left, cross the near half of the road and turn straight through the gap in the divider – the row of pillars and planters completely hides the other direction. A car in the inner lane appears only when you are already in the middle of it.",
  "Qua nửa đường bên này, bạn dừng hẳn ở mép khe dải phân cách (đầu xe chưa ra làn), nhìn qua khe giữa các trụ cầu sang chiều bên kia. Thấy ô tô đang tới, bạn nhường cho ô tô qua hẳn rồi mới rẽ trái vào làn ngoài.":
    "After crossing the near half, you stop completely at the edge of the gap in the divider (the front of the motorbike not yet in the lane) and look between the pillars at the other direction. You see a car coming, let it pass completely and only then turn left into the outer lane.",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Bridge pillars or other structures block the view when a motorbike turns or joins traffic under a bridge. The hazard here is a view limited by the terrain: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Turning across from behind a bridge pillar without checking for other vehicles”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy rẽ/nhập dòng dưới cầu, ô tô đi ngang bị trụ cầu che.": "A motorbike turning or joining traffic under a bridge; a car crossing, hidden by a pillar.",
  "Đường gom bên dưới cầu vượt có trụ cầu lớn sát khu vực rẽ.": "A service road under an overpass with large pillars close to the turning area.",
  "Xe máy từ nhánh rẽ; ô tô đi trên đường gom; trụ bê tông chắn tầm nhìn.":
    "A motorbike from the side road; a car on the service road; a concrete pillar blocking the view.",
  "Giả định: Trung bình, xe nối nhau qua nút giao nhiều nhánh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with vehicles following one another through a junction with several branches. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển chỉ hướng làn, W.205/W.208 tùy phân cấp giao lộ; vạch dừng nếu có.":
    "Signs that may fit: Lane direction signs, W.205/W.208 depending on road priority; a stop line if present.",
  "Trụ cầu là vật che cố định rất rộng; dừng tại vị trí nhìn được dòng xe nhưng không lấn vào dòng đang chạy. Phương án an toàn đề xuất: Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "A bridge pillar is a very wide fixed obstacle; stop where you can see the traffic without entering the moving flow. Suggested safe approach: Slow down, improve your view past the pillar and give way to vehicles on the priority road before turning.",
  "Xe máy vào khúc cua sát vách núi, đối diện ô tô xanh vừa ló ra bên kia mỏm đá.":
    "A motorbike enters a bend beside a rock face, facing a blue car that has just appeared from the other side of the rock.",
  "Mỏm núi che ô tô ngược chiều cho tới khi cả hai xe đã vào khúc cua.": "The rock hides the oncoming car until both vehicles are already in the bend.",
  "Xe máy vượt bên trái xe tải gần đỉnh cầu, đối diện ô tô xanh vừa hiện ra ở dốc bên kia.":
    "A motorbike overtakes a truck on the left near the top of a bridge, facing a blue car that has just appeared on the other slope.",
  "Đỉnh dốc che xe từ phía đối diện cho tới khi xe máy đã lấn sang để vượt.":
    "The top of the slope hides the oncoming vehicle until the motorbike has already moved out to overtake.",
  "Xe máy rẽ dưới gầm cầu khi ô tô cam xuất hiện cạnh một trụ cầu xám lớn.":
    "A motorbike turns under a bridge as an orange car appears beside a large grey pillar.",
  "Trụ cầu che ô tô đang tới cho đến khi xe máy đã bắt đầu rẽ.": "The bridge pillar hides the approaching car until the motorbike has already started to turn.",
};
export default dict;
