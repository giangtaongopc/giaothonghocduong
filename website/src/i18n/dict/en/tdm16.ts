// Từ điển Thoát Điểm Mù – nhóm 16 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua.":
    "Two vehicles from opposite directions enter a hairpin bend with a rock face right at its inside edge; they can hardly see each other before they meet, especially when a large vehicle needs room to take the bend.",
  "Vách núi sát mép trong cua tay áo che hai xe ngược chiều khỏi nhau đến tận điểm gặp. Xe lớn còn phải chiếm thêm đường để ôm cua. Giảm tốc từ trước cua, đi đúng phần đường và nhường xe ngược chiều thì còn chỗ cho cả hai.":
    "The rock face at the inside edge of the hairpin hides two oncoming vehicles from each other right up to the meeting point. A large vehicle also needs extra road to take the bend. Slow down before the bend, keep to your side and give way to oncoming traffic, and there is room for both.",
  "Ôm cua tay áo lấn sang làn ngược vì không thấy xe.": "Cutting into the opposite lane on a hairpin bend because you see no vehicle.",
  "Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "Slow down before the bend, keep to your side and give way to oncoming traffic according to the rules for narrow and sloping roads.",
  "Đường đèo cua tay áo, vách núi sát mép trong che kín phía bên kia cua. Bạn không giảm tốc, cắt cua sang phần đường ngược chiều. Xe tải đang ôm cua hiện ra khi hai xe đã ở rất gần, bạn không kịp quay về phần đường của mình.":
    "A hairpin on a mountain pass, with a rock face at its inside edge completely hiding the far side. You do not slow down but cut across onto the oncoming side. A truck taking the bend appears when the two are already very close, and you cannot get back to your side in time.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h trước khi vào cua, bật xi nhan, bấm còi và đi sát phần đường bên phải. Xe tải hiện ra, thân dài phải lấn nhẹ qua vạch giữa để ôm cua: bạn đi thật chậm, nhường chỗ cho xe tải qua rồi mới đi tiếp.":
    "Seeing the dangerous bend sign, you slow to about 15 km/h before the bend, signal, sound your horn and keep close to the right. A truck appears; its long body has to cross the centre line slightly to take the bend: you ride very slowly, leave it room to pass and only then continue.",
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua tay áo lấn sang làn ngược vì không thấy xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Two vehicles from opposite directions enter a hairpin bend with a rock face right at its inside edge; they can hardly see each other before they meet, especially when a large vehicle needs room to take the bend. The hazard here is a limited view on a mountain pass: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Cutting into the opposite lane on a hairpin bend because you see no vehicle”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy và ô tô gặp nhau ở cua tay áo trên đèo.": "A motorbike and a car meeting on a hairpin bend on a mountain pass.",
  "Đường đèo hai chiều có vách đá sát mép trong, góc cua rất gắt.": "A two-way mountain road with rock right at the inside edge and a very tight bend.",
  "Hai phương tiện ngược chiều; vách đá che góc; xe lớn có thể chiếm nhiều mặt đường.":
    "Two oncoming vehicles; rock hiding the corner; a large vehicle that may take up much of the road.",
  "Giả định: Lưu lượng trung bình mùa du lịch; xe xuất hiện theo từng cụm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium in the tourist season; vehicles arrive in groups. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201a/b, W.202 và W.223a/b tại vị trí phù hợp.": "Signs that may fit: W.201a/b, W.202 and W.223a/b where suitable.",
  "Cua tay áo cần vào chậm trước khi nhìn thấy xe kia; giữ đúng phần đường, chủ động nhường phương tiện lớn nếu điều kiện đường yêu cầu. Phương án an toàn đề xuất: Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "Enter a hairpin slowly before you can see the other vehicle; keep to your side and be ready to give way to a large vehicle when the road requires it. Suggested safe approach: Slow down before the bend, keep to your side and give way to oncoming traffic according to the rules for narrow and sloping roads.",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường.":
    "A motorbike overtakes a truck on a two-way mountain road; the truck's body and the curve hide an oncoming car until the motorbike has crossed the centre line.",
  "Thân xe tải và đường cong cùng che ô tô ngược chiều trên đường đèo hai chiều. Người vượt chỉ thấy ô tô khi đã lấn qua tim đường. Tiếp tục đi sau xe tải ở khoảng cách an toàn cho đến đoạn được vượt và nhìn rõ phía trước.":
    "The truck's body and the curve together hide the oncoming car on a two-way mountain road. The overtaking rider sees it only after crossing the centre line. Stay behind the truck at a safe distance until a stretch where overtaking is allowed and you can see clearly ahead.",
  "Vượt tải ở cua đèo khuất khi không thấy xe ngược.": "Overtaking a truck on a blind mountain bend when you cannot see oncoming traffic.",
  "Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "Wait for a stretch where overtaking is allowed and you can see far enough; if it is not clear, stay behind the truck at a safe distance.",
  "Xe tải lên đèo chậm, bạn sốt ruột vượt ngay đầu khúc cua, lấn qua vạch liền. Thân xe tải và vách núi cùng che ô tô ngược chiều. Khi ô tô hiện ra, bạn đang ở phần đường của ô tô, bên phải là xe tải nên không còn chỗ tránh.":
    "The truck climbs slowly and you impatiently overtake right at the start of the bend, crossing the solid line. The truck and the rock face together hide the oncoming car. When it appears you are on its side of the road with the truck on your right, so there is nowhere to go.",
  "Thấy biển chỗ ngoặt nguy hiểm và vạch liền, bạn không vượt mà giảm tốc, giữ khoảng cách sau xe tải suốt đoạn cong. Ô tô ngược chiều đi qua an toàn. Chỉ vượt khi đã qua cua, tới đoạn được phép vượt và nhìn rõ phía trước không có xe.":
    "Seeing the dangerous bend sign and the solid line, you do not overtake but slow down and keep your distance behind the truck through the whole curve. The oncoming car passes safely. You overtake only after the bend, where it is allowed and you can clearly see no vehicle ahead.",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt tải ở cua đèo khuất khi không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike overtakes a truck on a two-way mountain road; the truck's body and the curve hide an oncoming car until the motorbike has crossed the centre line. The hazard here is a limited view on a mountain pass: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Overtaking a truck on a blind mountain bend when you cannot see oncoming traffic”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy vượt xe tải trên đèo, ô tô ngược chiều khuất qua đường cong.":
    "A motorbike overtaking a truck on a mountain pass; an oncoming car hidden by the curve.",
  "Đèo hai chiều có dốc và cua liên tục, tầm nhìn bị vách núi và thân tải.":
    "A two-way pass with continuous slopes and bends, the view blocked by the rock face and the truck.",
  "Xe máy định vượt; xe tải phía trước; ô tô đối diện đi sau khúc cua.": "A motorbike about to overtake; a truck ahead; an oncoming car beyond the bend.",
  "Giả định: Lưu lượng ít đến trung bình, việc vượt xe chậm tạo quyết định nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light to medium traffic; overtaking slow vehicles leads to dangerous decisions. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: P.125 cấm vượt ở nơi có đặt; W.201 cảnh báo cua gấp; vạch tim đường.":
    "Signs that may fit: P.125 no overtaking where posted; W.201 sharp bend warning; the centre line.",
  "Cả xe tải và đường cong che làn đối diện; tuyệt đối không vượt khi không nhìn hết quãng đường đủ an toàn. Phương án an toàn đề xuất: Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "Both the truck and the curve hide the opposite lane; never overtake unless you can see the whole distance needed to be safe. Suggested safe approach: Wait for a stretch where overtaking is allowed and you can see far enough; if it is not clear, stay behind the truck at a safe distance.",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất.":
    "A long coach has to swing wide on a sharp bend, and its body or rear sweeps towards an oncoming motorbike hidden by the hillside.",
  "Xe khách dài phải mở rộng góc khi qua cua gấp, thân và đuôi xe quét sang làn ngược chiều. Sườn núi che xe khách khỏi người đi xe máy cho đến khi đã gần, còn đầu xe cao che xe máy khỏi tài xế. Giảm tốc hoặc dừng ở chỗ an toàn, nhường chỗ cho xe khách qua cua.":
    "A long coach has to swing wide on a sharp bend, and its body and rear sweep into the opposite lane. The hillside hides the coach from the rider until it is close, and its high front hides the motorbike from the driver. Slow down or stop in a safe place and leave the coach room to take the bend.",
  "Xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp.":
    "A motorbike tries to squeeze past the front of a coach that is taking up the road on a sharp bend.",
  "Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "Slow down or stop in a safe place and leave the coach room to take the bend; do not slip into the path of a large vehicle.",
  "Bạn vào cua tay áo hẹp mà không giảm tốc. Vách núi che nên tới gần mới thấy xe khách dài đang ôm cua. Bạn tưởng còn đủ chỗ, cố chui qua khe giữa xe khách và vách núi; bánh sau xe khách chạy lết vào phía trong, thân xe quét sang đúng phần đường của bạn.":
    "You enter a narrow hairpin without slowing down. The rock face blocks the view, so only when close do you see a long coach taking the bend. You think there is enough room and try to squeeze between the coach and the rock face; its rear wheels cut to the inside and its body sweeps onto your side of the road.",
  "Bạn giảm tốc từ xa, bật xi nhan phải và bấm còi. Vừa thấy xe khách ôm cua, bạn dừng lại trước cua, sát bên phải, nhường hết khoảng trống cho xe khách. Khi đuôi xe khách đã ra khỏi cua và đi qua hẳn, bạn mới đi tiếp.":
    "You slow down early, signal right and sound your horn. As soon as you see the coach taking the bend, you stop before it, close to the right, and leave all the space for the coach. When its rear has left the bend and passed completely, you continue.",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A long coach has to swing wide on a sharp bend, and its body or rear sweeps towards an oncoming motorbike hidden by the hillside. The hazard here is a limited view on a mountain pass: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike tries to squeeze past the front of a coach that is taking up the road on a sharp bend”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe khách dài ôm cua khuất, xe máy đi chiều ngược lại.": "A long coach taking a blind bend; a motorbike coming the other way.",
  "Đường đèo cua gấp hẹp khiến xe khách cần không gian quay đầu xe lớn.": "A mountain road with a narrow sharp bend where a coach needs a lot of room to turn.",
  "Xe khách đường dài; xe máy đối diện; vách núi bên trong cua.": "A long-distance coach; an oncoming motorbike; a rock face on the inside of the bend.",
  "Giả định: Đông theo đợt xe khách liên tỉnh, tốc độ phải hạ ở góc cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Busy when groups of intercity coaches pass; speeds must drop at the bend. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201a/b, W.223a/b nếu vách núi nguy hiểm, W.203 nếu đường thu hẹp.":
    "Signs that may fit: W.201a/b, W.223a/b if the rock face is dangerous, W.203 if the road narrows.",
  "Mô phỏng phần thân/đuôi xe khách quét ra phần đường đối diện; người đi xe máy đi chậm, không áp sát tim đường ở cua khuất. Phương án an toàn đề xuất: Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "Show the coach's body and rear sweeping onto the opposite side; the rider goes slowly and keeps away from the centre line on a blind bend. Suggested safe approach: Slow down or stop in a safe place and leave the coach room to take the bend; do not slip into the path of a large vehicle.",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận.":
    "A vehicle from a local road on the hillside joins a mountain road; a retaining wall, rock or trees hide main-road vehicles where it approaches.",
  "Tường chắn, vách đá và cây cối che xe đang chạy trên đường đèo khỏi người từ đường nhánh sườn núi. Xe trên đèo cũng không thấy họ cho đến khi họ đã ra giữa đường. Tiếp cận chậm, dừng ở chỗ nhìn được rồi nhường xe đường chính.":
    "A retaining wall, rock and trees hide vehicles on the mountain road from someone on the hillside road. Vehicles on the pass cannot see them either until they are already in the middle. Approach slowly, stop where you can see and give way to main-road traffic.",
  "Từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua.": "Rushing from a hillside road onto the pass because you see no vehicle at the bend.",
  "Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "Approach slowly and stop to look in a safe place; give way to vehicles on the main road before joining.",
  "Bạn từ đường nhánh trên sườn núi chạy thẳng ra đường đèo, không dừng ở miệng nhánh. Vách đất hai bên che kín đường chính. Khi thấy ô tô thì xe bạn đã ra tới giữa làn, ô tô phanh không kịp.":
    "You ride from a hillside side road straight out onto the pass without stopping at its mouth. The earth banks on both sides completely hide the main road. When you see the car you are already in the middle of the lane and it cannot brake in time.",
  "Thấy biển giao nhau với đường ưu tiên, bạn giảm tốc và dừng ở miệng đường nhánh, chỗ vừa đủ nhìn ra hai phía. Có ô tô đang tới, bạn chờ xe qua hẳn, nhìn lại cả hai bên rồi mới rẽ ra đường chính.":
    "Seeing the sign for a junction with a priority road, you slow down and stop at the mouth of the side road, just where you can see both ways. A car is coming, so you wait until it has passed completely, look both ways again and only then turn onto the main road.",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A vehicle from a local road on the hillside joins a mountain road; a retaining wall, rock or trees hide main-road vehicles where it approaches. The hazard here is a limited view on a mountain pass: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Rushing from a hillside road onto the pass because you see no vehicle at the bend”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy từ đường nhánh sườn núi nhập đường đèo.": "A motorbike joining a mountain road from a hillside side road.",
  "Đường dân sinh nối vào đèo ngay sau vách đá hoặc tường chắn cao.": "A local road joining the pass right after a rock face or high retaining wall.",
  "Xe máy đường nhánh; ô tô/xe tải đường đèo; sườn núi che tầm nhìn.":
    "A motorbike on the side road; a car or truck on the pass; a hillside blocking the view.",
  "Giả định: Rất ít xe nhánh, nhưng trên đường đèo xe chính tuyến đi thành đoàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Very few vehicles on the side road, but those on the pass travel in groups. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.201 ở cua nguy hiểm.":
    "Signs that may fit: W.208 or R.122 on the non-priority road if present; W.201 at a dangerous bend.",
  "Đường nhánh thường dốc, khó dừng nếu vào nhanh; đến vị trí an toàn trước mép giao, quan sát cả hai hướng và nhường đúng quy tắc. Phương án an toàn đề xuất: Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "Side roads are often steep and it is hard to stop if you go fast; reach a safe position before the edge of the junction, look both ways and give way according to the rules. Suggested safe approach: Approach slowly and stop to look in a safe place; give way to vehicles on the main road before joining.",
  "Xe máy ôm cua trên đèo khi đầu xe tải ngược chiều vừa ló sau vách đá phía trong.":
    "A motorbike takes a mountain bend as the front of an oncoming truck has just appeared from behind the rock on the inside.",
  "Đầu xe tải vừa ló sau vách đá ở khúc cua.": "The front of a truck has just appeared from behind the rock at the bend.",
  "Xe máy vượt lên bên trái xe tải trên đường đèo cong, phía trước là ô tô xanh đi ngược chiều.":
    "A motorbike overtakes on the left of a truck on a curving mountain road, facing an oncoming blue car.",
  "Ô tô xanh xuất hiện khi xe máy vượt trong cua.": "A blue car appears while the motorbike is overtaking on the bend.",
  "Xe khách xanh đi ngược chiều vừa ló khỏi vách đá, thân xe nằm ngang trước xe máy ở cua gấp.":
    "An oncoming green coach has just appeared from behind the rock, its body across the road in front of the motorbike on a sharp bend.",
  "Thân xe khách quét qua cua trước xe máy.": "The body of the coach sweeps across the bend in front of the motorbike.",
  "Xe máy từ đường nhánh giữa hai vách đá gặp ô tô xanh vừa xuất hiện bên trái trên đường đèo.":
    "A motorbike from a side road between two rock faces meets a blue car that has just appeared on the left on the mountain road.",
  "Ô tô trên đường đèo ló ra sau vách đá.": "A car on the mountain road appears from behind the rock face.",
};
export default dict;
