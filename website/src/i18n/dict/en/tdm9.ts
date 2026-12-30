// Từ điển Thoát Điểm Mù – nhóm 9 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới.":
    "The truck ahead completely blocks the view of the opposite lane; as soon as the motorbike moves out to overtake, it meets an oncoming car.",
  "Thân xe tải phía trước che kín làn ngược chiều. Người lấn làn để vượt chỉ thấy ô tô đối diện khi đã ra giữa đường, lúc đó không còn đường lui. Giữ khoảng cách sau xe tải và chỉ vượt ở đoạn được phép, khi nhìn rõ làn đối diện.":
    "The body of the truck ahead completely hides the opposite lane. Someone who moves out to overtake sees the oncoming car only when already in the middle of the road, with no way back. Keep your distance behind the truck and overtake only where it is allowed and you can clearly see the opposite lane.",
  "Vượt xe tải khi không quan sát được xe đối diện.": "Overtaking a truck when you cannot see oncoming traffic.",
  "Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "Do not overtake when the truck's cargo box blocks your view; keep your distance and overtake only where it is allowed and conditions are safe.",
  "Bạn bám sát đuôi xe tải chỉ còn 5 m – thùng xe che kín làn ngược chiều, bạn cũng nằm trong vùng tài xế xe tải không thấy. Sốt ruột, bạn xi nhan trái rồi lấn ngay sang làn ngược chiều để vượt. Ô tô đang tới chỉ hiện ra khi bạn đã ra giữa đường, ngang hông xe tải – không còn chỗ lùi.":
    "You follow only 5 m behind the truck – its cargo box completely hides the opposite lane, and you are in the area the truck driver cannot see. Impatient, you signal left and move at once into the opposite lane to overtake. The oncoming car appears only when you are already in the middle of the road beside the truck – with no room to go back.",
  "Bạn lùi xa xe tải 20 m và đi lệch về bên trái trong làn của mình để nhìn dọc hông xe tải: thấy ô tô ngược chiều đang tới nên chờ. Ô tô qua hẳn, đường phía trước trống – bạn bấm còi, xi nhan trái, quay đầu quan sát rồi mới vượt. Xe tải giảm tốc, xi nhan phải cho bạn vượt; vượt qua đầu xe tải đủ xa bạn mới xi nhan phải trở về làn.":
    "You drop back 20 m behind the truck and ride towards the left of your lane to look along its side: you see an oncoming car, so you wait. Once it has passed and the road ahead is clear, you sound your horn, signal left, look over your shoulder and only then overtake. The truck slows and signals right to let you pass; when you are far enough past its front, you signal right and return to your lane.",
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe tải khi không quan sát được xe đối diện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "The truck ahead completely blocks the view of the opposite lane; as soon as the motorbike moves out to overtake, it meets an oncoming car. The hazard here is a view blocked by a moving vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Overtaking a truck when you cannot see oncoming traffic”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy vượt xe tải, ô tô ngược chiều đi phía sau thân tải.": "A motorbike overtaking a truck; an oncoming car behind the body of the truck.",
  "Đường hai chiều không có dải phân cách cứng, xe tải chạy chậm.": "A two-way road without a hard divider, with a slow truck.",
  "Xe tải lớn cùng chiều; xe máy phía sau muốn vượt; ô tô ở làn đối diện.":
    "A large truck going the same way; a motorbike behind it that wants to overtake; a car in the opposite lane.",
  "Giả định: Trung bình; xe tải che dòng ngược chiều ngay khi người lái định vượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium; the truck hides oncoming traffic just when the rider wants to overtake. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển cấm vượt P.125 nếu áp dụng; vạch tim liền/đứt theo hiện trường.":
    "Signs that may fit: No-overtaking sign P.125 if it applies; solid or broken centre line according to the site.",
  "Thân xe tải che xe ngược chiều; phải bỏ ý định vượt khi không quan sát trọn quãng đường đối diện đủ an toàn. Phương án an toàn đề xuất: Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "The body of the truck hides oncoming vehicles; give up overtaking when you cannot see the whole opposite stretch clearly enough to be safe. Suggested safe approach: Do not overtake when the truck's cargo box blocks your view; keep your distance and overtake only where it is allowed and conditions are safe.",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất.":
    "A car in one lane stops to let someone cross; a motorbike or car in the next lane cannot see the pedestrian hidden by the stopped car.",
  "Ô tô dừng nhường ở làn gần che người đi bộ khỏi xe đang chạy ở làn bên cạnh. Người đi bộ thấy một xe dừng nên tưởng mọi làn đều dừng, trong khi xe làn kế bên không thấy họ. Dừng lại ở mép xe đang nhường, nhìn từng làn rồi mới đi tiếp.":
    "The car giving way in the near lane hides the pedestrian from vehicles in the next lane. The pedestrian sees one vehicle stopped and thinks every lane has stopped, while the vehicle in the next lane cannot see them. Stop at the edge of the car that is giving way and check each lane before going on.",
  "Thấy xe làn gần đã nhường nên đi ngay qua làn kế bên.": "Seeing that the near lane has given way and walking straight across the next lane.",
  "Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "Stop and check each lane separately; cross only when you can clearly see vehicles in all the lanes and it is safe.",
  "Bạn chờ ở mép vỉa hè, thấy ô tô làn trong dừng lại trước vạch để nhường nên đi thẳng một mạch qua đầu ô tô. Thân ô tô gầm cao che bạn khỏi người lái xe máy đang chạy ở làn xe máy bên cạnh – và che xe máy khỏi bạn. Bước ra khỏi đầu ô tô là gặp xe máy, không kịp tránh.":
    "You wait at the edge of the pavement, see the car in the inner lane stop before the line to give way, and walk straight across in front of it without a pause. The tall car hides you from the rider in the motorbike lane beside it – and hides the motorbike from you. As you step out past the car you meet the motorbike, too late to avoid it.",
  "Ô tô dừng nhường, bạn đi qua đầu ô tô nhưng dừng lại ở mép thân xe, nhìn sang làn xe máy. Xe máy thấy bạn ló ra nên giảm tốc; bạn chờ xe máy qua hẳn rồi mới đi tiếp sang vỉa hè.":
    "The car stops to give way. You walk in front of it but stop at the edge of its body and look into the motorbike lane. The rider sees you appear and slows down; you wait until the motorbike has passed completely and only then continue to the pavement.",
  "Bạn đi trên vạch dành cho người đi bộ nên không sai luật. Khoản dưới đây là trách nhiệm của người đi xe máy: phải quan sát, giảm tốc độ hoặc dừng lại. Dù vậy, bạn vẫn nên dừng nhìn từng làn để tự bảo vệ mình.":
    "You are walking on the pedestrian crossing, so you are not breaking the law. The clause below is the rider's responsibility: they must look, slow down or stop. Even so, you should still stop and check each lane to protect yourself.",
  "Khoản này là trách nhiệm của người đi xe máy. Bạn dừng nhìn từng làn là để tự bảo vệ mình.":
    "This clause is the rider's responsibility. Stopping to check each lane is how you protect yourself.",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe làn gần đã nhường nên đi ngay qua làn kế bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car in one lane stops to let someone cross; a motorbike or car in the next lane cannot see the pedestrian hidden by the stopped car. The hazard here is a view blocked by a moving vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Seeing that the near lane has given way and walking straight across the next lane”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô/xe máy đi làn kế bên xe đang nhường; người đi bộ qua vạch.":
    "Cars or motorbikes in the lane beside the vehicle giving way; a pedestrian on the crossing.",
  "Đường phố nhiều làn cùng chiều có vạch người đi bộ qua đường.": "A street with several lanes in the same direction and a pedestrian crossing.",
  "Ô tô ở một làn dừng nhường; người đi bộ phía trước; xe máy làn kế bên tiếp tục chạy.":
    "A car in one lane stopped to give way; a pedestrian in front; a motorbike in the next lane that keeps going.",
  "Giả định: Đông người qua đường vào giờ học, xe trên nhiều làn liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Many people crossing at school times, with continuous traffic in several lanes. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.224, I.423a/b và vạch 7.3 nếu bố trí lối qua đường.":
    "Signs that may fit: W.224, I.423a/b and marking 7.3 if a crossing is provided.",
  "Một làn dừng có thể che người đã bước vào vạch; xe làn bên phải giảm tốc/dừng để bảo đảm an toàn, không lách vượt qua vạch. Phương án an toàn đề xuất: Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "One stopped lane can hide someone who has already stepped onto the crossing; vehicles in the lane on the right must slow down or stop for safety and not slip past across the crossing. Suggested safe approach: Stop and check each lane separately; cross only when you can clearly see vehicles in all the lanes and it is safe.",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn.":
    "A motorbike follows close behind a large truck that blocks the view ahead; when the truck changes direction, an obstacle or stopped vehicle appears far too late.",
  "Xe tải lớn phía trước che toàn bộ đoạn đường trước mặt. Khi xe tải tránh sang bên, vật cản hay đoàn xe đang dừng hiện ra quá gần để phanh kịp. Lùi xa khỏi xe tải giúp nhìn được qua bên hông nó và có đủ quãng để dừng mà không phải đánh lái gấp.":
    "The large truck ahead hides the whole road in front of you. When it moves aside, an obstacle or a line of stopped vehicles appears too close to brake for. Dropping back lets you see past its side and gives enough distance to stop without swerving.",
  "Bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt.": "Following a truck so closely that you cannot see an obstacle or line of vehicles ahead.",
  "Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "Leave a larger viewing distance and slow down; do not suddenly pull out to avoid an obstacle that has just appeared.",
  "Bạn bám sát đuôi xe tải, khoảng cách chưa tới 1 giây – thùng xe tải che hết đoạn đường phía trước. Xe tải bất ngờ đánh lái lấn trái tránh một ô tô chết máy. Ô tô hỏng đã nháy đèn khẩn cấp và đặt biển cảnh báo phía sau, nhưng bạn bị xe tải che nên không thấy kịp; xe tải vừa dịch sang thì chiếc ô tô hiện ra ngay trước mặt bạn, phanh không kịp.":
    "You follow less than 1 second behind the truck – its cargo box hides the whole road ahead. The truck suddenly swerves left to avoid a broken-down car. That car already has its hazard lights on and a warning sign behind it, but you do not see them in time because the truck blocks your view; as soon as the truck moves aside, the car is right in front of you and you cannot brake in time.",
  "Bạn giữ khoảng cách khoảng 2 giây (gần 30 m) sau xe tải. Xe tải tránh sang là bạn thấy ngay ô tô chết máy còn ở xa, đang nháy đèn khẩn cấp, phía sau có biển cảnh báo: giảm tốc còn 15 km/h, xi nhan trái, quay đầu quan sát rồi lách sang nửa trái làn của mình đi qua, sau đó xi nhan phải trở về.":
    "You keep about 2 seconds (nearly 30 m) behind the truck. As soon as it moves aside you see the broken-down car still far away, with its hazard lights on and a warning sign behind it: you slow to 15 km/h, signal left, look over your shoulder and go past in the left half of your own lane, then signal right and return.",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike follows close behind a large truck that blocks the view ahead; when the truck changes direction, an obstacle or stopped vehicle appears far too late. The hazard here is a view blocked by a moving vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Following a truck so closely that you cannot see an obstacle or line of vehicles ahead”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy bám sát xe tải lớn, không thấy xe dừng/vật cản phía trước.":
    "A motorbike close behind a large truck, unable to see a stopped vehicle or obstacle ahead.",
  "Đường đô thị hoặc quốc lộ, hai xe chạy cùng chiều nối đuôi.":
    "A city street or national highway with two vehicles going the same way, one behind the other.",
  "Xe tải phía trước; xe máy bám sát; vật cản hay xe dừng đột ngột lộ ra.":
    "A truck ahead; a motorbike close behind; an obstacle or stopped vehicle that suddenly appears.",
  "Giả định: Trung bình, tốc độ đều rồi thay đổi đột ngột khi tải tránh vật cản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with steady speed and then a sudden change when the truck avoids the obstacle. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: P.127 và biển cảnh báo vật cản chỉ khi thực địa có; quy tắc khoảng cách mới là trọng tâm.":
    "Signs that may fit: P.127 and obstacle warning signs only if they are really there; the main point is the following distance.",
  "Khoảng bám quá gần cắt mất đường nhìn và cự ly phanh; tạo đủ khoảng cách để tự nhìn thấy mặt đường phía trước. Phương án an toàn đề xuất: Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "Following too closely cuts off both your view and your braking distance; keep enough distance to see the road ahead for yourself. Suggested safe approach: Leave a larger viewing distance and slow down; do not suddenly pull out to avoid an obstacle that has just appeared.",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ.":
    "A motorbike rides close behind a tall bus, cannot see the traffic lights at the junction and reacts late when the bus changes speed.",
  "Xe buýt cao chạy phía trước che đèn tín hiệu ở giao lộ. Người bám sát phía sau không biết đèn đang đỏ hay xanh, chỉ còn cách đi theo xe buýt. Giảm tốc, giãn khoảng cách để nhìn thấy đèn rồi mới quyết định có vào giao lộ hay không.":
    "The tall bus ahead hides the traffic lights at the junction. Someone close behind does not know whether the light is red or green and can only follow the bus. Slow down and leave a bigger gap so you can see the light before deciding whether to enter the junction.",
  "Vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu.":
    "Going through the junction without checking the lights because the bus hides them.",
  "Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "Slow down and look at the signal from a lawful position; do not enter the junction until you are sure you may go.",
  "Xe buýt giảm tốc khi tới ngã tư và qua vạch lúc đèn xanh. Bạn chạy phía sau, không thấy cột đèn nhưng thấy xe buýt vẫn đi nên tưởng còn đèn xanh, cứ chạy đều áp sát đuôi xe: từ khoảng 33 m chỉ còn khoảng 8 m. Thân xe buýt cao che kín cột đèn: đèn đã chuyển vàng mà bạn không biết. Khi cột đèn lộ ra thì đèn vàng sắp hết, bạn chỉ còn cách vạch khoảng 11 m – không dừng kịp – và qua vạch khi đèn đã đỏ, đúng lúc ô tô bên trái được đèn xanh chạy tới.":
    "The bus slows as it reaches the junction and crosses the line on green. Behind it, you cannot see the light but see the bus still going, so you think it is still green and keep a steady speed, closing in on the bus: from about 33 m to only about 8 m. The tall bus completely hides the light: it has already turned yellow and you do not know. When the light appears, the yellow is nearly over and you are only about 11 m from the line – too late to stop – and you cross on red just as a car from the left gets a green light.",
  "Bạn giữ khoảng cách khoảng 3 giây sau xe buýt và đi lệch về bên phải trong làn nên nhìn thấy cột đèn. Xe buýt qua vạch lúc đèn xanh; đèn chuyển vàng khi bạn còn xa vạch: bạn giảm tốc, dừng trước vạch dừng, chờ hết đèn đỏ. Đèn xanh, bạn quay đầu nhìn hai phía rồi mới đi.":
    "You keep about 3 seconds behind the bus and ride towards the right of your lane, so you can see the light. The bus crosses the line on green; the light turns yellow when you are still far from it: you slow down, stop before the stop line and wait for the red light to end. On green, you look both ways and only then go.",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike rides close behind a tall bus, cannot see the traffic lights at the junction and reacts late when the bus changes speed. The hazard here is a view blocked by a moving vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Going through the junction without checking the lights because the bus hides them”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy ở sau xe lớn chuyển hướng; ô tô đi từ nhánh khuất.": "A motorbike behind a large vehicle changing direction; a car coming from a hidden side road.",
  "Nút giao đường chính và đường nhánh có xe lớn vừa đi qua.": "A junction of a main road and a side road that a large vehicle has just passed.",
  "Xe tải hoặc xe buýt đi trước che khu vực giao lộ; xe máy phía sau; ô tô từ bên cạnh.":
    "A truck or bus ahead hiding the junction; a motorbike behind; a car from the side.",
  "Giả định: Trung bình, phương tiện nối đuôi qua nút giao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with vehicles following one another through the junction. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.205, W.208, R.122 hay đèn tín hiệu tùy tổ chức giao thông cụ thể.":
    "Signs that may fit: W.205, W.208, R.122 or traffic lights depending on how the junction is organised.",
  "Đừng lấy việc xe lớn phía trước đã đi qua làm bằng chứng giao lộ trống; nhìn lại cả hai phía trước khi tự đi qua. Phương án an toàn đề xuất: Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "Do not take the large vehicle ahead having passed as proof that the junction is empty; look both ways again before you go through. Suggested safe approach: Slow down and look at the signal from a lawful position; do not enter the junction until you are sure you may go.",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối.":
    "A motorbike comes out from behind a bus or truck into the junction; the driver of a turning car cannot see it until the last moment.",
  "Xe buýt hoặc xe tải lớn che xe máy khỏi tài xế ô tô đang rẽ, và che ô tô khỏi người đi xe máy. Xe máy vừa lộ ra từ hông xe lớn đã cắt ngay qua đầu ô tô. Giảm tốc khi ra khỏi hông xe lớn, nhìn rõ rồi nhường xe có quyền đi trước.":
    "The large bus or truck hides the motorbike from the driver of the turning car, and hides the car from the rider. As soon as the motorbike appears from beside the large vehicle, it cuts right across in front of the car. Slow down when coming out from beside a large vehicle, look clearly and give way to vehicles that have the right to go first.",
  "Cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này.": "Cutting in front of a large vehicle just as you appear from beside it.",
  "Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.":
    "Wait until you can see clearly enough, slow down and give way to vehicles on the part of the road that has priority.",
  "Xe buýt đi làn ô tô chậm lại rồi dừng ở đầu ngã tư để nhường ô tô ngược chiều đang bật xi nhan rẽ trái. Bạn đi làn xe máy bên phải, thấy xe buýt dừng liền giữ nguyên 30 km/h vượt lên dọc hông xe. Thân xe buýt che kín: tài xế ô tô không thấy bạn, bạn cũng không thấy ô tô đang cắt ngang trước đầu xe buýt. Bạn vừa ló ra khỏi đầu xe buýt thì ô tô đã ở ngay trước mặt.":
    "A bus in the car lane slows and stops at the start of the junction to give way to an oncoming car signalling left. You are in the motorbike lane on the right, see the bus stop and keep going at 30 km/h past its side. The bus completely blocks the view: the car driver cannot see you, and you cannot see the car crossing in front of the bus. As you come out past the front of the bus, the car is right in front of you.",
  "Xe buýt dừng ở đầu ngã tư mà phía trước trống – dấu hiệu đang có xe cắt ngang mà bạn không nhìn thấy. Bạn giảm tốc, dừng ngang đuôi xe buýt, không vượt lên. Ô tô rẽ xong, xe buýt đi tiếp; bạn quay đầu nhìn hai bên đường ngang rồi mới đi.":
    "The bus stops at the start of the junction although the road ahead looks empty – a sign that a vehicle you cannot see is crossing. You slow down and stop level with the back of the bus instead of passing it. When the car has turned, the bus moves on; you look both ways along the crossing road and only then go.",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike comes out from behind a bus or truck into the junction; the driver of a turning car cannot see it until the last moment. The hazard here is a view blocked by a moving vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Cutting in front of a large vehicle just as you appear from beside it”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy từ sau xe buýt/xe tải xuất hiện trước ô tô đang rẽ.": "A motorbike appearing from behind a bus or truck in front of a turning car.",
  "Ngã tư đông xe, ô tô rẽ còn xe buýt hoặc xe tải lớn đang đi ngang.": "A busy junction with a car turning while a bus or large truck passes.",
  "Ô tô chuẩn bị rẽ; xe buýt/xe tải che xe máy cùng chiều phía sau.": "A car about to turn; a bus or truck hiding a motorbike going the same way behind it.",
  "Giả định: Trung bình đến đông, các luồng đan xen tạo che khuất di động. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium to heavy, with streams of traffic crossing and creating moving blocked views. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng rẽ và biển ưu tiên theo hiện trường.":
    "Signs that may fit: Traffic lights, turn markings and priority signs according to the site.",
  "Không rẽ theo khoảng trống giả phía sau xe lớn; chờ quan sát hết luồng xe máy bị che sau thân phương tiện lớn. Phương án an toàn đề xuất: Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.":
    "Do not turn into a false gap behind a large vehicle; wait until you have checked for all the motorbikes hidden behind it. Suggested safe approach: Wait until you can see clearly enough, slow down and give way to vehicles on the part of the road that has priority.",
  "Xe máy lấn sang trái xe tải trắng trên đường thẳng, trước mặt là ô tô xanh đi ngược chiều.":
    "A motorbike moves out to the left of a white truck on a straight road, facing an oncoming blue car.",
  "Thùng xe tải che làn đối diện, nên ô tô xanh chỉ lộ ra khi xe máy đã lệch sang bên.":
    "The truck's cargo box hides the opposite lane, so the blue car appears only when the motorbike has already moved out.",
  "Người áo xanh trên vạch sang đường trước ô tô dừng, trong khi xe máy tiếp tục đi ở làn phải.":
    "A person in a blue shirt on the crossing in front of a stopped car, while a motorbike keeps going in the right lane.",
  "Ô tô dừng nhường che người đi bộ khỏi tầm nhìn của xe máy ở làn kế bên.":
    "The car that has stopped to give way hides the pedestrian from the motorbike in the next lane.",
  "Xe máy tới gần ô tô xám dừng sát mép phải khi xe tải thùng vừa lách sang trái.":
    "A motorbike gets close to a grey car stopped at the right edge as a box truck has just moved out to the left.",
  "Xe tải phía trước đã che chiếc ô tô chết máy cho đến khi chuyển sang bên trái.": "The truck ahead hid the broken-down car until it moved out to the left.",
  "Xe máy đi sát phía sau xe buýt vàng qua giao lộ, cạnh cột đèn đỏ bên phải.":
    "A motorbike rides close behind a yellow bus through a junction, beside a red traffic light on the right.",
  "Thân xe buýt che cụm đèn phía trước theo hướng xe máy đang đi.": "The body of the bus hides the lights ahead in the direction the motorbike is going.",
  "Xe máy đỏ đi sát hông phải xe buýt vàng khi ô tô màu cam rẽ cắt ngang ở đầu xe buýt.":
    "A red motorbike rides close to the right side of a yellow bus as an orange car turns across in front of the bus.",
  "Xe buýt che xe máy khỏi tầm nhìn của tài xế ô tô đang rẽ trái.": "The bus hides the motorbike from the driver of the car turning left.",
};
export default dict;
