// Từ điển Thoát Điểm Mù – nhóm 18 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần.":
    "A car has broken down near the edge of the road just after a blind bend; drivers coming from behind cannot see it until they are close.",
  "Ô tô hỏng đậu gần mép đường ngay sau cua gấp, bị khúc cua che khỏi người đi tới. Vào cua nhanh thì khi thấy xe hỏng đã không còn quãng để dừng hay tránh. Giảm tốc trước cua, đi với tốc độ dừng được trong quãng mình nhìn thấy và tránh xe hỏng ở khoảng cách rộng.":
    "The broken-down car is parked near the edge of the road just after a sharp bend, hidden from people approaching. If you enter the bend fast, there is no distance left to stop or avoid it when you see it. Slow down before the bend, go at a speed that lets you stop within the distance you can see and leave plenty of space around the car.",
  "Vào cua nhanh đâm xe hỏng nằm khuất sau cua.": "Entering a bend fast and hitting a broken-down car hidden beyond it.",
  "Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "Slow down before the bend and be ready to stop within the distance you can see; keep enough space when going around the scene.",
  "Bạn đi qua biển chỗ ngoặt nguy hiểm mà vẫn vào cua khoảng 40 km/h, ôm sát mép trong. Tường rào và nhà che kín phía sau cua. Ra gần hết cua bạn mới thấy ô tô chết máy nép bên phải, biển cảnh báo và dây rào lại đặt quá sát xe. Bạn phanh nhưng không đủ quãng để dừng, xe tông đứt dây rào rồi đâm vào ô tô.":
    "You pass the dangerous bend sign but still enter at about 40 km/h, close to the inside edge. A wall and house completely hide what is beyond the bend. Only when nearly out of it do you see the broken-down car on the right, with the warning sign and tape set too close to it. You brake but there is not enough distance; you break the tape and hit the car.",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h và bật xi nhan phải trước khi vào cua, đi đúng phần đường của mình. Ô tô hỏng hiện ra khi bạn còn đủ quãng để xử lý. Bạn giảm thêm tốc độ, xi nhan trái rồi tránh ra, cách xe hỏng khoảng 1 mét mà không đè vạch liền. Nếu có xe ngược chiều lấn sang hoặc không đủ chỗ thì dừng lại chờ.":
    "Seeing the dangerous bend sign, you slow to about 18 km/h, signal right before the bend and keep to your own side. The broken-down car appears while you still have enough distance to react. You slow down further, signal left and go around about 1 metre away without crossing the solid line. If an oncoming vehicle moves over or there is not enough room, stop and wait.",
  "Điều 18 khoản 7 là việc người lái ô tô hỏng phải làm: bật đèn khẩn cấp hoặc đặt biển cảnh báo phía sau xe để người khác biết.":
    "Article 18, clause 7 is what the driver of the broken-down car must do: turn on the hazard lights or place a warning sign behind the vehicle so others know.",
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh đâm xe hỏng nằm khuất sau cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car has broken down near the edge of the road just after a blind bend; drivers coming from behind cannot see it until they are close. The hazard here is an incident hidden from view: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Entering a bend fast and hitting a broken-down car hidden beyond it”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/ô tô gặp ô tô bị hỏng dừng ngay sau khúc cua.": "A motorbike or car meeting a broken-down car just after a bend.",
  "Đường đèo hoặc đường phố cong khuất, xe hỏng nằm phần làn lưu thông.":
    "A mountain road or city street with a blind bend, with a broken-down vehicle in the traffic lane.",
  "Ô tô hỏng bật cảnh báo nếu còn hoạt động; xe máy đang tiến tới.":
    "A broken-down car with its warning lights on if they still work; an approaching motorbike.",
  "Giả định: Mật độ thấp đến trung bình; xe phía sau đến không thấy chướng ngại từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Low to medium traffic; vehicles behind cannot see the obstacle from far away. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201 cảnh báo cua nếu có; biển/cọc cảnh báo sự cố tạm thời khi được bố trí.":
    "Signs that may fit: W.201 bend warning if present; temporary incident signs or posts when provided.",
  "Xe dừng bất thường sau cua khuất là vật cản tĩnh; giữ tốc độ cho phép dừng trong phạm vi thấy rõ, không lách sang làn đối diện thiếu quan sát. Phương án an toàn đề xuất: Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "A vehicle stopped unexpectedly after a blind bend is a fixed obstacle; keep a speed that lets you stop within your clear view and do not move into the opposite lane without looking. Suggested safe approach: Slow down before the bend and be ready to stop within the distance you can see; keep enough space when going around the scene.",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất.":
    "Someone changing a tyre or repairing a car stands close to its outer side; approaching vehicles can hardly see them because the broken-down car hides them.",
  "Người thay lốp đứng ở hông phía ngoài của xe hỏng, bị chính chiếc xe đó che khỏi các xe đang tới. Đi sát thân xe hỏng là đi qua chỗ người thợ mà không thấy họ. Giảm tốc, nhìn hai bên xe hỏng và giữ khoảng cách rộng khi đi qua.":
    "The person changing the tyre stands on the outer side of the broken-down car, hidden by it from approaching vehicles. Going close past the car means going right by them without seeing them. Slow down, look on both sides of the car and leave plenty of space when passing.",
  "Tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia.": "Going close to a vehicle being repaired without seeing the person on the other side.",
  "Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "Slow down, look on both sides of the broken-down car and keep your distance from the people helping; do not go close to its side.",
  "Ô tô nổ lốp nép bên phải, có đèn khẩn cấp, biển cảnh báo và cọc tiêu căng dây rào phía sau. Bạn không giảm tốc mà lách qua dây rào rồi đi sát thân xe. Người thay lốp ở phía trước đầu xe đang ôm lốp bước ra, thân xe che kín nên bạn chỉ thấy khi đã quá gần, phanh không kịp.":
    "A car with a burst tyre is on the right with hazard lights, a warning sign and marker posts with tape behind it. You do not slow down but slip past the tape and ride close beside the car. The person changing the tyre steps out from in front of it carrying the tyre; the car hides them, so you see them only when too close to brake in time.",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng trước dây rào, nhường ô tô ngược chiều. Trong lúc chờ, bạn thấy người thay lốp ôm lốp ra bánh trước. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng rộng, cách xa thân xe và người thay lốp, đi thật chậm.":
    "Seeing the warning sign and hazard lights, you slow down, stop before the tape and give way to an oncoming car. While waiting, you see the person carry the tyre to the front wheel. When the road is clear, you signal left, look over your shoulder and go around widely and very slowly, away from the car and the person.",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Someone changing a tyre or repairing a car stands close to its outer side; approaching vehicles can hardly see them because the broken-down car hides them. The hazard here is an incident hidden from view: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Going close to a vehicle being repaired without seeing the person on the other side”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô hỏng che người đứng thay lốp phía sát làn xe chạy.": "A broken-down car hiding a person changing a tyre close to moving traffic.",
  "Lề quốc lộ hoặc đường đô thị có xe sự cố dừng sát mép.": "The side of a national highway or city street with a broken-down vehicle at the edge.",
  "Ô tô hỏng; người sửa bánh; xe máy/ô tô đi ngang.": "A broken-down car; a person repairing a wheel; motorbikes or cars passing.",
  "Giả định: Trung bình, dòng xe liên tục còn người sửa tập trung thao tác. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with continuous traffic while the person concentrates on the repair. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Cảnh báo sự cố/thiết bị đặt cảnh giới phù hợp; không gán biển cố định.":
    "Signs that may fit: Suitable incident warnings or warning devices; do not add fixed signs.",
  "Cơ thể người sửa xe thấp hơn thân xe hỏng và bất ngờ xuất hiện ở mép làn; đi qua với tốc độ và khoảng cách ngang bảo đảm. Phương án an toàn đề xuất: Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "The person repairing is lower than the car and may suddenly appear at the edge of the lane; pass at a safe speed with enough space to the side. Suggested safe approach: Slow down, look on both sides of the broken-down car and keep your distance from the people helping; do not go close to its side.",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều.":
    "A recovery truck is parked on a narrow road to tow a broken-down car; a motorbike tries to pass on the hidden side without clearly seeing the tow rope, workers or oncoming traffic.",
  "Xe cứu hộ và ô tô đang được kéo che dây kéo, công nhân và xe ngược chiều ở phía bên kia. Người vượt ở phía bị khuất không biết đoàn xe dài bao nhiêu và có ai đứng giữa. Giữ sau đoàn xe cứu hộ, chỉ vượt ở đoạn được phép khi đã nhìn rõ cả đoàn xe.":
    "The recovery truck and the car being towed hide the tow rope, workers and oncoming vehicles on the far side. Someone passing on the hidden side does not know how long the vehicles are or whether anyone is between them. Stay behind them and pass only where it is allowed, once you can clearly see the whole group.",
  "Xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo.":
    "A motorbike passes a recovery truck that is towing without clearly seeing the trailer or towed vehicle.",
  "Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "Stay behind the recovery vehicles, look at the full size of what is being towed and pass only where it is allowed and safe.",
  "Xe cứu hộ đang đỗ kéo ô tô hỏng trên phố hẹp. Bạn không giảm tốc mà lách sang trái để vượt cả cụm xe. Xe cứu hộ cao che kín phía trước, tới lúc bạn sang phần đường bên kia mới thấy xe máy ngược chiều. Bên phải là dây kéo và thợ cứu hộ nên không còn chỗ tránh.":
    "A recovery truck is parked, pulling a broken-down car on a narrow street. You do not slow down but move left to pass the whole group. The tall truck hides everything ahead, and you see an oncoming motorbike only when you are on the other side of the road. On your right are the tow rope and a recovery worker, so there is nowhere to go.",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng phía sau cụm xe. Bạn nhường xe máy ngược chiều đi qua. Khi đã nhìn rõ cả xe cứu hộ, dây kéo, thợ cứu hộ và đường phía trước trống, bạn xi nhan trái, quay đầu nhìn rồi đi chậm qua, giữ khoảng cách với dây kéo. Không chui qua giữa xe cứu hộ và ô tô đang được kéo.":
    "Seeing the warning sign and hazard lights, you slow down and stop behind the vehicles. You let the oncoming motorbike pass. When you can clearly see the recovery truck, tow rope and workers and the road ahead is clear, you signal left, look over your shoulder and go past slowly, keeping away from the rope. Do not go between the recovery truck and the car being towed.",
  "Xe cứu hộ đang đỗ nên đây vừa là vượt xe (Điều 14) vừa là tránh chướng ngại vật (Điều 17 khoản 2 điểm c); cần chuyên gia luật xem nên dẫn điều nào trước.":
    "The recovery truck is parked, so this is both overtaking (Article 14) and going around an obstacle (Article 17, clause 2, point c); a legal expert needs to decide which article to cite first.",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A recovery truck is parked on a narrow road to tow a broken-down car; a motorbike tries to pass on the hidden side without clearly seeing the tow rope, workers or oncoming traffic. The hazard here is an incident hidden from view: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike passes a recovery truck that is towing without clearly seeing the trailer or towed vehicle”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy muốn vượt xe cứu hộ có công nhân, dây cáp kéo khuất.": "A motorbike that wants to pass a recovery truck, with workers and a tow cable hidden.",
  "Đường hẹp có xe cứu hộ đang kéo ô tô bị hỏng ở lề.": "A narrow road with a recovery truck towing a broken-down car at the edge.",
  "Xe cứu hộ, ô tô sự cố, dây kéo, công nhân, xe máy đi qua.": "A recovery truck, a broken-down car, a tow rope, workers and a passing motorbike.",
  "Giả định: Mật độ trung bình, xe phải đi luân phiên qua khu vực cứu hộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium; vehicles have to take turns through the recovery area. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.227 nếu tổ chức công trường tạm; biển/cọc cảnh báo khu vực cứu hộ nếu có.":
    "Signs that may fit: W.227 if temporary works are set up; warning signs or posts at the recovery area if present.",
  "Dây kéo gần sát mặt đường rất khó nhìn; không đi xuyên giữa hai xe cứu hộ hoặc vượt khi chưa có tín hiệu an toàn. Phương án an toàn đề xuất: Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "A tow rope close to the ground is very hard to see; do not go between the two vehicles or pass until it is clearly safe. Suggested safe approach: Stay behind the recovery vehicles, look at the full size of what is being towed and pass only where it is allowed and safe.",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường.":
    "Parked vehicles and people gathered around an accident scene block the view of a pedestrian stepping from the crowd into the road.",
  "Xe đỗ và đám đông quanh hiện trường che người đang bước từ giữa đám đông ra đường. Người đi qua nhanh không thấy họ, còn họ đang mải nhìn hiện trường nên cũng không để ý xe. Giảm tốc, tránh xa đám đông, nhường người đi bộ và theo phân luồng tại chỗ.":
    "Parked vehicles and the crowd hide a person stepping out of the crowd into the road. Someone passing fast cannot see them, and they are watching the scene and not paying attention to traffic. Slow down, keep away from the crowd, give way to pedestrians and follow the traffic directions there.",
  "Đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường.":
    "Riding fast past a crowd watching an accident and not seeing someone step into the road.",
  "Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "Slow down, keep your distance from the crowd, give way to pedestrians and follow the traffic directions at the scene.",
  "Phía bên kia đường vừa có va chạm giao thông, một ô tô dừng lại xem và nhiều người đứng trên vỉa hè. Bạn đi qua ở tốc độ hơn 30 km/h, mải nhìn vụ va chạm. Ô tô dừng xem và đám đông che người đi bộ vừa bước xuống đường. Bạn thấy người đó quá muộn, phanh không kịp.":
    "There has just been a collision on the other side; a car has stopped to look and many people stand on the pavement. You pass at over 30 km/h, busy watching the collision. The stopped car and the crowd hide a pedestrian who has just stepped into the road. You see them too late and cannot brake in time.",
  "Từ xa thấy đông người và xe dừng, bạn giảm còn khoảng 10 km/h, đi cách xa ô tô dừng xem và không dừng lại xem. Người đi bộ bước ra từ phía trước ô tô, bạn dừng hẳn, nhường người đó qua. Đường trống, bạn đi tiếp theo hướng dẫn của cảnh sát giao thông. Khi chưa có lực lượng chức năng mà có người bị thương, hãy đứng ở chỗ an toàn và gọi cấp cứu 115.":
    "From far away you see a crowd and stopped vehicles, so you slow to about 10 km/h, keep well away from the car that has stopped to look and do not stop to watch. A pedestrian steps out from in front of the car; you stop completely and let them cross. When the road is clear, you continue as the traffic police direct. If someone is hurt and no officers have arrived yet, stand in a safe place and call an ambulance on 115.",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Parked vehicles and people gathered around an accident scene block the view of a pedestrian stepping from the crowd into the road. The hazard here is an incident hidden from view: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding fast past a crowd watching an accident and not seeing someone step into the road”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/ô tô đi ngang nơi tai nạn có đám đông che người đi bộ.": "A motorbike or car passing an accident scene where a crowd hides a pedestrian.",
  "Đường dân cư hoặc tỉnh lộ tại vị trí đang tập trung người xem tai nạn.": "A residential or provincial road where people are gathering to watch an accident.",
  "Ô tô/xe máy đỗ tại hiện trường; đám đông; một người đi ra lòng đường.": "Cars or motorbikes parked at the scene; a crowd; one person walking into the road.",
  "Giả định: Lưu lượng bị ùn cục bộ; người đi bộ đi lại khó dự đoán. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Local congestion; pedestrians move unpredictably. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển/cọc cảnh báo sự cố tạm nếu được đặt; không tạo biển đường bộ không có.":
    "Signs that may fit: Temporary incident signs or posts if placed; do not invent road signs.",
  "Đám đông là màn che di động; giảm tốc, tránh dừng xem gây cản trở và không lách qua người đang đứng tại hiện trường. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "A crowd is a moving screen; slow down, avoid stopping to watch and blocking traffic, and do not slip through people standing at the scene. Suggested safe approach: Slow down, keep your distance from the crowd, give way to pedestrians and follow the traffic directions at the scene.",
  "Từ xe máy thấy ô tô xanh hỏng bật đèn bên tường khuất, có tam giác cảnh báo và dải chắn trước xe.":
    "From the motorbike, a broken-down blue car with its lights on beside a wall that hides it, with a warning triangle and tape in front of it.",
  "Ô tô hỏng bật đèn ở khúc cua khuất sau tường.": "A broken-down car with its lights on at a blind bend behind a wall.",
  "Người cầm lốp đứng phía trước ô tô nổ lốp, xe máy tiến tới bên ngoài dải rào.":
    "A person holding a tyre stands in front of a car with a burst tyre as a motorbike approaches outside the tape.",
  "Người thay lốp vừa xuất hiện cạnh ô tô dừng.": "The person changing the tyre has just appeared beside the stopped car.",
  "Xe máy đi vòng ô tô hỏng có xe cứu hộ phía trước, một xe máy khác đi tới ở chiều ngược lại.":
    "A motorbike goes around a broken-down car with a recovery truck in front, as another motorbike comes from the opposite direction.",
  "Xe máy ngược chiều xuất hiện bên khu vực cứu hộ.": "An oncoming motorbike appears beside the recovery area.",
  "Từ xe máy thấy người áo cam vừa bước ra cạnh ô tô xanh đỗ gần chỗ phong tỏa, hai vỉa hè có người đứng xem.":
    "From the motorbike, a person in an orange shirt has just stepped out beside a blue car parked near the closed-off area, with people watching from both pavements.",
  "Người đi bộ bước ra cạnh xe đỗ ở đoạn phong tỏa.": "A pedestrian steps out beside a parked car near the closed-off area.",
};
export default dict;
