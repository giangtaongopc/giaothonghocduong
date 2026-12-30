// Từ điển Thoát Điểm Mù – nhóm 22 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm.":
    "A car goes from bright sunlight into a dim tunnel; for a moment the driver is less able to recognise a slow vehicle or obstacle in its first section.",
  "Từ ngoài nắng gắt vào hầm tối, mắt người lái cần vài giây để quen. Trong lúc đó xe đang đi chậm hay vật cản ở đầu hầm gần như không nhìn thấy. Giảm tốc trước cửa hầm, bật đèn chiếu gần và giãn khoảng cách để bù cho mấy giây mắt chưa quen.":
    "Going from bright sunlight into a dark tunnel, a driver's eyes need a few seconds to adjust. Meanwhile a slow vehicle or obstacle near the entrance is almost invisible. Slow down before the entrance, turn on low beam and leave more distance to make up for those seconds.",
  "Vào hầm tốc độ cao, không bật đèn chiếu gần.": "Entering a tunnel at high speed without low beam.",
  "Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "Slow down suitably, turn on low beam, increase your distance and let your eyes adapt to the change of light when entering a tunnel.",
  "Trưa nắng gắt, bạn lái ô tô vào hầm với tốc độ ≈ 60 km/h và không bật đèn. Từ ngoài nắng nhìn vào, đầu hầm chỉ là một khoảng đen. Mắt chưa kịp quen thì đuôi chiếc xe tải chở nặng đang đi chậm đã hiện ra ngay trước mặt, phanh không kịp.":
    "At noon in bright sun, you drive a car into a tunnel at ≈ 60 km/h without lights. Seen from the sunlight, the tunnel entrance is just a black space. Before your eyes adjust, the rear of a slow, heavily loaded truck appears right in front of you and you cannot brake in time.",
  "Thấy biển “Đường hầm”, bạn giảm tốc và bật đèn chiếu gần từ trước cửa hầm. Vào hầm chậm lại, mắt có thêm mấy giây để quen với bóng tối, bạn nhận ra xe tải từ xa rồi đi phía sau, giữ khoảng cách.":
    'Seeing the "Tunnel" sign, you slow down and turn on low beam before the entrance. Going in more slowly gives your eyes a few more seconds to adjust to the dark; you notice the truck from far away and follow it, keeping your distance.',
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm. Cơ chế nguy hiểm là khả năng thích nghi ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào hầm tốc độ cao, không bật đèn chiếu gần. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car goes from bright sunlight into a dim tunnel; for a moment the driver is less able to recognise a slow vehicle or obstacle in its first section. The hazard here is the time eyes need to adapt to a change of light: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Entering a tunnel at high speed without low beam”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô đi từ ngoài nắng vào hầm, vật cản và xe đi chậm khó thấy.":
    "A car going from sunlight into a tunnel; an obstacle and a slow vehicle that are hard to see.",
  "Cửa hầm đường bộ có vùng chuyển tiếp sáng tối rõ rệt.": "A road tunnel entrance with a sharp change from light to dark.",
  "Ô tô vào hầm; xe phía trước đi chậm; tường và đèn hầm.": "A car entering a tunnel; a slow vehicle ahead; tunnel walls and lights.",
  "Giả định: Trung bình, xe có xu hướng dồn khi vào cửa hầm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium; vehicles tend to bunch up at the tunnel entrance. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.240 đường hầm khi có bố trí, biển giới hạn tốc độ và khoảng cách.":
    "Signs that may fit: W.240 tunnel where provided; speed limit and distance signs.",
  "Mắt mất thời gian thích nghi vùng tối; bật đèn phù hợp, giảm tốc trước cửa hầm, giữ khoảng cách an toàn. Phương án an toàn đề xuất: Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "Eyes take time to adapt to the dark; turn on suitable lights, slow down before the entrance and keep a safe distance. Suggested safe approach: Slow down suitably, turn on low beam, increase your distance and let your eyes adapt to the change of light when entering a tunnel.",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm.":
    "When leaving a tunnel, strong outside light dazzles the driver and makes it hard to notice people or vehicles right at the exit.",
  "Ra khỏi hầm, ánh sáng ngoài trời đột ngột làm người lái bị chói. Người hoặc xe ngay ở cửa hầm bị luồng sáng đó che mất. Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, chỉ tăng tốc khi mắt đã nhìn rõ.":
    "Leaving a tunnel, the sudden outside light dazzles the driver. A person or vehicle right at the exit is hidden by the glare. Slow down before the exit, keep your lane and distance and speed up only when your eyes can see clearly.",
  "Rời hầm với tốc độ cao khi mắt bị chói.": "Leaving a tunnel at high speed while dazzled.",
  "Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "Slow down before the exit, keep your lane and distance, and look according to the light before speeding up.",
  "Sắp ra khỏi hầm, ánh nắng ở cửa hầm hắt thẳng vào mắt nhưng bạn vẫn giữ ≈ 54 km/h. Phía ngoài, hàng xe chờ đèn đỏ đã kéo dài về gần cửa hầm, chìm trong quầng sáng. Khi bạn nhận ra ô tô cuối hàng thì đã quá gần.":
    "Near the end of the tunnel, sunlight at the exit shines straight into your eyes but you keep going at ≈ 54 km/h. Outside, the queue at the red light has stretched back near the exit and is lost in the glare. When you notice the last car it is already too close.",
  "Còn trong hầm, bạn đã giảm tốc, hạ tấm chắn nắng và giữ đúng làn. Ra tới cửa hầm, tốc độ chỉ ≈ 29 km/h nên bạn kịp nhìn ra hàng xe chờ đèn đỏ, dừng lại phía sau. Đèn xanh, mắt đã nhìn rõ, bạn mới tăng tốc dần.":
    "While still in the tunnel you slow down, lower the sun visor and keep your lane. At the exit you are going only ≈ 29 km/h, so you notice the queue at the red light in time and stop behind it. When the light is green and your eyes can see clearly, you speed up gradually.",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm. Cơ chế nguy hiểm là lóa sáng cửa hầm: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rời hầm với tốc độ cao khi mắt bị chói. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "When leaving a tunnel, strong outside light dazzles the driver and makes it hard to notice people or vehicles right at the exit. The hazard here is glare at the tunnel mouth: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Leaving a tunnel at high speed while dazzled”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô ra khỏi hầm bị chói mạnh, xe phía trước có thể bị chìm trong vùng sáng.":
    "A car leaving a tunnel in strong glare; a vehicle ahead may be lost in the bright area.",
  "Cửa ra hầm hướng về phía mặt trời hoặc trời nắng gắt.": "A tunnel exit facing the sun or bright sunlight.",
  "Ô tô ra hầm; xe máy/ô tô phía trước nếu loại hầm cho phép; vách hầm.":
    "A car leaving a tunnel; a motorbike or car ahead if the tunnel type allows it; tunnel walls.",
  "Giả định: Trung bình, thường xe chạy liên tục nên không có thời gian điều chỉnh mắt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, usually with continuous traffic, so there is no time for eyes to adjust. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển tốc độ, biển đường hầm W.240 theo tuyến; không cần biển nắng riêng.":
    "Signs that may fit: Speed signs and tunnel sign W.240 along the route; no separate sun glare sign is needed.",
  "Từ tối ra sáng gây lóa tạm thời, khác BM106 vào tối; giữ tốc độ kiểm soát trước khi ra và tránh phanh/đánh lái bất ngờ. Phương án an toàn đề xuất: Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "Going from dark to light causes temporary glare, unlike BM106 where you enter the dark; control your speed before the exit and avoid sudden braking or steering. Suggested safe approach: Slow down before the exit, keep your lane and distance, and look according to the light before speeding up.",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn.":
    "A broken-down motorbike or car has stopped in a tunnel, and a large vehicle ahead hides it from the driver behind, shortening the distance at which it is noticed.",
  "Xe lớn chạy phía trước che chiếc xe hỏng đang dừng trong hầm. Khi xe lớn tránh sang làn khác, xe hỏng hiện ra rất gần với người đi sau. Giảm tốc và giữ khoảng cách đủ dừng; nếu mình là xe gặp sự cố thì bật cảnh báo và báo đơn vị quản lý hầm.":
    "A large vehicle ahead hides a broken-down vehicle stopped in the tunnel. When it moves into another lane, the broken-down one appears very close to the driver behind. Slow down and keep enough distance to stop; if yours is the vehicle in trouble, turn on the warning lights and inform the tunnel operator.",
  "Xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm.":
    "The vehicle behind keeps going fast although a large one hides a broken-down vehicle in the tunnel.",
  "Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "Slow down, keep your distance and be ready to stop; if yours is the vehicle in trouble, turn on the warning lights and inform the tunnel operator as required.",
  "Trong hầm, bạn chạy ≈ 58 km/h và bám sát sau một xe tải. Phía trước có ô tô chết máy, đã bật đèn khẩn cấp và đặt biển báo, nhưng thùng xe tải che kín nên bạn không hề biết. Xe tải lách sang làn trái, chiếc xe hỏng hiện ra ngay trước mặt. Làn trái đang có xe, bạn phanh không kịp.":
    "In a tunnel you drive at ≈ 58 km/h, close behind a truck. A stalled car ahead has its hazard lights on and a warning sign placed, but the truck's cargo box completely hides it and you have no idea it is there. The truck moves into the left lane and the broken-down car appears right in front of you. There are vehicles in the left lane and you cannot brake in time.",
  "Đi sau xe tải trong hầm, bạn giảm tốc để giãn khoảng cách. Xe tải vừa chuyển làn, bạn thấy đèn khẩn cấp và biển cảnh báo từ xa, dừng hẳn trước biển. Chờ xe ở làn trái đi qua hết, bạn nhìn gương, bật xi nhan trái rồi mới chạy chậm vòng qua.":
    "Behind a truck in a tunnel, you slow down to leave more distance. As soon as it changes lane, you see the hazard lights and warning sign from far away and stop completely before the sign. After all the vehicles in the left lane have passed, you check the mirror, signal left and go around slowly.",
  "Điều 26 khoản 2 là việc người lái xe hỏng phải làm: đưa xe vào vị trí dừng khẩn cấp; nếu không di chuyển được thì bật đèn khẩn cấp, đặt biển hoặc đèn cảnh báo phía sau xe và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý hầm.":
    "Article 26, clause 2 is what the driver of the broken-down vehicle must do: move it to an emergency stopping place; if it cannot be moved, turn on the hazard lights, place a warning sign or light behind it and at once inform the traffic police or tunnel authority.",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A broken-down motorbike or car has stopped in a tunnel, and a large vehicle ahead hides it from the driver behind, shortening the distance at which it is noticed. The hazard here is poorer visibility inside a road tunnel: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “The vehicle behind keeps going fast although a large one hides a broken-down vehicle in the tunnel”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô gặp phương tiện hỏng trong hầm bị xe tải đi trước chắn.": "A car meeting a broken-down vehicle in a tunnel, hidden by the truck ahead.",
  "Đoạn hầm đường bộ có một hoặc nhiều làn cùng chiều, không gian né hạn chế.":
    "A road tunnel section with one or more lanes in the same direction and little room to avoid obstacles.",
  "Xe tải đi phía trước; ô tô người chơi; ô tô bị hỏng dừng phía trước.": "A truck ahead; the player's car; a broken-down car stopped further ahead.",
  "Giả định: Trung bình, tốc độ trong hầm tạo quãng phanh cần thiết. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium; the speed in a tunnel determines the braking distance needed. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.240 và biển tốc độ trong hầm; tín hiệu làn và cảnh báo sự cố nếu có.":
    "Signs that may fit: W.240 and speed signs in the tunnel; lane signals and incident warnings if present.",
  "Xe tải che xe dừng, môi trường hầm hạn chế đường thoát; phải duy trì khoảng cách nhìn đủ mặt đường, tuân thủ điều khiển hầm. Phương án an toàn đề xuất: Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "The truck hides the stopped vehicle and a tunnel leaves few ways out; keep a distance that lets you see enough of the road and follow the tunnel's traffic control. Suggested safe approach: Slow down, keep your distance and be ready to stop; if yours is the vehicle in trouble, turn on the warning lights and inform the tunnel operator as required.",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong.":
    "A tunnel has a series of bends whose walls limit the view. An approaching vehicle notices a slow or stopped one ahead only after coming around the bend.",
  "Vách hầm ở đoạn cong che xe đang đi chậm hay dừng phía trước. Người lái chỉ thấy xe đó sau khi qua khúc cong, lúc quãng phanh còn rất ngắn. Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng và không vượt trong hầm.":
    "The tunnel wall at a bend hides a slow or stopped vehicle ahead. The driver sees it only after the bend, when very little braking distance is left. Go slowly according to what you can see and the speed sign, keep enough distance to stop and do not overtake in a tunnel.",
  "Ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng.": "Taking a bend fast in a tunnel, then braking hard in front of a stopped vehicle.",
  "Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "Go slowly according to what you can see and the speed sign, keep enough distance to stop and do not overtake in a tunnel.",
  "Biển trong hầm ghi tốc độ tối đa 50 km/h nhưng bạn vẫn ôm cua ≈ 65 km/h. Vách hầm phía trong khúc cong che kín đoạn đường phía trước. Qua khúc cong, bạn mới thấy dòng xe đang ùn, dừng ở cả hai làn. Bạn phanh gấp nhưng không còn đủ chỗ.":
    "The sign in the tunnel gives a maximum speed of 50 km/h, but you take the bend at ≈ 65 km/h. The wall on the inside of the bend completely hides the road ahead. Only after the bend do you see traffic stopped in both lanes. You brake hard but there is not enough room.",
  "Thấy biển tốc độ và khúc cong, bạn giảm còn ≈ 36 km/h, giữ đúng làn, không vượt. Đi chậm vừa với quãng nhìn thấy được, bạn nhận ra dòng xe đang dừng và còn đủ chỗ phanh nhẹ. Khi dòng xe nhích đi, bạn đi theo và giữ khoảng cách.":
    "Seeing the speed sign and the bend, you slow to ≈ 36 km/h, keep your lane and do not overtake. At a speed that suits the distance you can see, you notice the stopped traffic with enough room to brake gently. When it moves on, you follow and keep your distance.",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A tunnel has a series of bends whose walls limit the view. An approaching vehicle notices a slow or stopped one ahead only after coming around the bend. The hazard here is poorer visibility inside a road tunnel: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Taking a bend fast in a tunnel, then braking hard in front of a stopped vehicle”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô đi qua đoạn hầm cong không thấy xe dừng sau góc.": "A car going through a curved tunnel section without seeing a stopped vehicle around the corner.",
  "Hầm có đường cong, vách bê tông che đường nhìn dọc làn.": "A curved tunnel with concrete walls hiding the view along the lane.",
  "Ô tô người chơi; xe phía trước dừng/đi chậm; vách hầm chắn.": "The player's car; a stopped or slow vehicle ahead; a tunnel wall blocking the view.",
  "Giả định: Thấp đến trung bình; nguy cơ không phụ thuộc đông vì tầm nhìn hình học cố định. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light to medium; the danger does not depend on traffic because the shape of the tunnel fixes the view. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.240, biển tốc độ và biển/cảnh báo điện tử nếu hệ thống có.":
    "Signs that may fit: W.240, speed signs and electronic signs or warnings if the system has them.",
  "Vách hầm che tầm nhìn tự nhiên, không phải xe lớn; tốc độ phải phù hợp với khoảng cách nhìn thấy được trong đường cong. Phương án an toàn đề xuất: Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "The tunnel wall, not a large vehicle, blocks the view; your speed must suit the distance you can see in the bend. Suggested safe approach: Go slowly according to what you can see and the speed sign, keep enough distance to stop and do not overtake in a tunnel.",
  "Trong hầm đường bộ, ô tô xanh không bật đèn đang tới gần đuôi xe tải chở nặng chạy chậm cùng làn.":
    "In a road tunnel, a blue car without lights nears the rear of a slow, heavily loaded truck in the same lane.",
  "Vừa từ nắng vào hầm, mắt chưa quen tối thì xe tải chạy chậm đã ở ngay trước.":
    "Just in from the sunlight, with eyes not yet used to the dark, the slow truck is already right ahead.",
  "Ô tô xanh vừa ra khỏi cửa hầm, phía trước là hàng ô tô đang dừng chờ đèn đỏ ở ngã tư.":
    "A blue car has just left a tunnel; ahead, a line of cars is stopped at a red light at the crossroads.",
  "Ra khỏi hầm bị chói nắng, hàng xe chờ đèn đỏ đã kéo về gần cửa hầm.":
    "Dazzled by the sun when leaving the tunnel; the queue at the red light has stretched back near the exit.",
  "Trong hầm, xe tải vừa lách sang làn trái, trước ô tô xanh lộ ra ô tô vàng bị hỏng, cọc tiêu và biển cảnh báo.":
    "In a tunnel, a truck has just moved into the left lane, revealing a broken-down yellow car, marker posts and a warning sign in front of a blue car.",
  "Xe tải lách ra, ô tô xanh bám sát phía sau mới thấy xe hỏng nằm giữa làn.":
    "Only when the truck moves away does the blue car close behind see the broken-down car in the middle of the lane.",
  "Ô tô xanh ôm khúc cong trong hầm, phía trước ô tô và xe tải đang dừng kín cả hai làn.":
    "A blue car takes a bend in a tunnel; ahead, a car and a truck are stopped, filling both lanes.",
  "Vách hầm cong che mất dòng xe đang ùn lại phía trước.": "The curved tunnel wall hides the traffic queue ahead.",
};
export default dict;
