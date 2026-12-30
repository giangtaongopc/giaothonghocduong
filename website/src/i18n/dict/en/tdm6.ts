// Từ điển Thoát Điểm Mù – nhóm 6 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới.":
    "A student gets off the school bus and crosses the road from behind it; the school bus blocks the view of an approaching vehicle.",
  "Xe đưa đón đang đỗ che người đi vòng sau đuôi xe khỏi xe đang tới, và che luôn xe đó khỏi người đi bộ. Bước thẳng xuống đường từ sau đuôi xe thì hai bên chỉ thấy nhau khi đã quá gần. Chờ xe đưa đón đi hoặc ra chỗ thông thoáng rồi quan sát thì cả hai thấy nhau từ xa.":
    "The parked school bus hides a person walking around its back from approaching vehicles, and hides those vehicles from the person. Step straight onto the road from behind the bus and the two sides see each other only when already too close. Wait for the bus to leave, or go to an open spot and look, and both see each other from far away.",
  "Đi vòng sau xe đưa đón rồi bước thẳng xuống đường.": "Walking around the back of the school bus and stepping straight onto the road.",
  "Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "Stay in a safe waiting place; do not cross close behind the bus; use a crossing point with a good view and look carefully before crossing.",
  "Buổi sáng, xe buýt đưa đón dừng ở trạm bên này đường, cổng trường ở bên kia. Sắp tới giờ vào lớp, bạn xuống xe không ra vạch người đi bộ mà đi dọc hông xe ra sau đuôi rồi chạy vội sang cổng – thân xe buýt che: bạn không thấy ô tô ngược chiều đang tới, ô tô cũng không thấy bạn; hai bên chỉ thấy nhau khi bạn đã ló ra giữa đường.":
    "In the morning the school bus stops on this side of the road and the school gate is on the other side. It is almost time for class. You get off, do not go to the pedestrian crossing, walk along the bus to the back and run across to the gate – the bus blocks the view: you cannot see the oncoming car and the car cannot see you; you see each other only when you have come out into the middle of the road.",
  "Xuống xe buýt, bạn đi dọc vỉa hè tới vạch người đi bộ đối diện cổng trường và đứng chờ – xe buýt còn đỗ ở trạm thì che tầm nhìn về phía sau. Xe đi khỏi, bạn nhìn hai phía, chờ ô tô ngược chiều qua hẳn rồi giơ tay qua đường trên vạch, vào cổng trường.":
    "After getting off the bus, you walk along the pavement to the pedestrian crossing opposite the school gate and wait – while the bus is still at the stop it blocks the view behind. After it leaves, you look both ways, wait for the oncoming car to pass completely, then raise your hand and cross on the crossing to the school gate.",
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi vòng sau xe đưa đón rồi bước thẳng xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A student gets off the school bus and crosses the road from behind it; the school bus blocks the view of an approaching vehicle. The hazard here is a view blocked by a bus or school bus: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Walking around the back of the school bus and stepping straight onto the road”. Noticing each other late leaves less time to look, give way or stop.",
  "Học sinh đi bộ sau xe đưa đón; xe máy/ô tô đi qua đoạn đường.": "A student walking behind a school bus; motorbikes or cars passing along the road.",
  "Đường sát trường có xe đưa đón dừng ven lề hoặc điểm đón cố định.":
    "A road beside a school with a school bus stopped at the kerb or at a fixed pick-up point.",
  "Xe đưa đón học sinh; trẻ vừa xuống; xe lưu thông từ hướng sau đuôi xe.": "A school bus; a child who has just got off; a vehicle coming from behind the bus.",
  "Giả định: Cao ở khung giờ tan trường, có phụ huynh đứng cạnh xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: High after school, with parents standing beside the bus. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.225, W.224, I.423 nếu có vị trí sang đường; biển điểm dừng đón trả theo thực tế.":
    "Signs that may fit: W.225, W.224, and I.423 if there is a crossing; a pick-up and drop-off sign according to the real layout.",
  "Trẻ bước vòng ra phía đuôi xe, khác BM012 đi trước mũi xe buýt; không sang đường sát sau xe vì xe khác không nhìn thấy. Phương án an toàn đề xuất: Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "The child walks around the back of the bus, unlike BM012 where the person walks in front; do not cross close behind the bus because other vehicles cannot see you. Suggested safe approach: Stay in a safe waiting place; do not cross close behind the bus; use a crossing point with a good view and look carefully before crossing.",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt.":
    "A motorbike passes a bus that is picking up and dropping off passengers; a pedestrian suddenly appears from the front or back edge of the bus.",
  "Xe buýt đang đón trả khách che những người có thể bước ra từ đầu hoặc đuôi xe. Người vượt nhanh không thấy họ, và họ cũng không thấy xe máy sau thân xe buýt. Giảm tốc và cách xa thân xe buýt giúp có đủ quãng để dừng khi có người xuất hiện.":
    "A bus picking up and dropping off passengers hides people who may step out from its front or back. A rider passing quickly cannot see them, and they cannot see the motorbike behind the bus. Slowing down and keeping away from the side of the bus gives enough distance to stop when someone appears.",
  "Xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường.": "Passing a stopped bus at high speed without expecting passengers to cross.",
  "Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "Slow down and keep your distance from the bus, watch for passengers at both ends, and continue only when the way is safe.",
  "Xe buýt xi nhan phải vào bến, dừng trả khách. Bạn xi nhan sang làn ô tô vượt lên nhưng giữ ≈ 40 km/h và đi sát hông xe buýt – hành khách vừa xuống đi vòng ra trước đầu xe để sang đường, hai bên chỉ thấy nhau khi còn vài mét.":
    "The bus signals right, pulls in to the stop and lets passengers off. You signal and move into the car lane to pass, but keep going at ≈ 40 km/h close beside the bus – a passenger who has just got off walks around the front to cross, and you see each other only when a few metres apart.",
  "Thấy xe buýt dừng có khách lên xuống, bạn giảm còn ≈ 16 km/h, vượt cách hông xe buýt ≈ 1 m và nhìn cả hai đầu xe; hành khách bước ra trước đầu xe, bạn còn đủ xa để phanh chậm lại, nhường khách qua hết nửa đường rồi mới đi tiếp.":
    "Seeing the bus stopped with passengers getting on and off, you slow to ≈ 16 km/h, pass ≈ 1 m away from the bus and watch both ends; when a passenger steps out in front of the bus you are still far enough away to brake, let them cross that half of the road and only then continue.",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike passes a bus that is picking up and dropping off passengers; a pedestrian suddenly appears from the front or back edge of the bus. The hazard here is a view blocked by a bus or school bus: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Passing a stopped bus at high speed without expecting passengers to cross”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/ô tô vượt xe buýt dừng trạm; hành khách đi bộ.": "Motorbikes or cars passing a bus at a stop; passengers on foot.",
  "Đường phố có trạm xe buýt bên phải và ít nhất một làn còn lưu thông.": "A street with a bus stop on the right and at least one lane still open to traffic.",
  "Xe buýt đang mở cửa; người đi bộ từ đầu hoặc đuôi xe; xe máy muốn vượt.":
    "A bus with its doors open; a pedestrian from its front or back; a motorbike that wants to pass.",
  "Giả định: Giờ hành khách lên xuống đông; lưu lượng xe chạy qua trạm trung bình. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Busy times for passengers getting on and off; medium traffic passing the stop. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch khu vực trạm nếu có; W.224 tại lối qua đường.":
    "Signs that may fit: Bus stop sign, stop area markings if present; W.224 at the crossing.",
  "Dù xe buýt không di chuyển, hành khách có thể xuất hiện bất chợt trước xe; giảm tốc và chỉ vượt khi nhìn rõ khoảng trống. Phương án an toàn đề xuất: Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "Even when the bus is not moving, passengers may suddenly appear in front of it; slow down and pass only when you can clearly see the space. Suggested safe approach: Slow down and keep your distance from the bus, watch for passengers at both ends, and continue only when the way is safe.",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện.":
    "A motorbike enters the area close to the left side of a bus as it is about to move into the lane, so the bus driver can hardly notice it.",
  "Khi xe buýt chuẩn bị rời trạm, hông trái xe là chỗ tài xế khó thấy, và xe máy chạy sát ở đó không hiện rõ trong gương. Nhập làn ngay là đưa xe buýt vào đúng chỗ xe máy. Tài xế nhìn gương, bật xi nhan và nhường xe trong làn; người đi xe máy thì không chạy sát hông xe buýt.":
    "When a bus is about to leave a stop, its left side is hard for the driver to see, and a motorbike close beside it does not show clearly in the mirror. Moving into the lane at once takes the bus straight to where the motorbike is. The driver should check the mirror, signal and give way to vehicles in the lane; the rider should not ride close beside the bus.",
  "Xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông.": "The bus leaves the stop without checking for a motorbike close beside it.",
  "Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "The bus driver checks the mirrors and blind spot, signals before moving into the lane and gives way to vehicles already in it; motorbikes avoid riding close beside the bus.",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Xong, tài xế bật xi nhan trái rồi một giây sau đã lăn bánh nhập làn, không nhìn gương và vùng hông trái – xe máy đang vượt sát hông bị đầu xe buýt xoay ra kẹp vào.":
    "The bus signals right, pulls in to the stop and lets passengers off. Then the driver signals left and one second later is already moving into the lane, without checking the mirror or the blind spot on the left – the motorbike passing close beside is squeezed by the front of the bus as it swings out.",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Rời bến: tài xế xi nhan trái sớm, nhìn gương trái thấy xe máy đang tới nên chờ; xe máy thấy xi nhan thì giảm tốc, đi cách hông xe buýt ≈ 1 m. Xe máy qua hẳn đầu xe, xe buýt mới rời bến, giữ xi nhan trái tới khi nhập hẳn làn ô tô.":
    "The bus signals right, pulls in to the stop and lets passengers off. When leaving, the driver signals left early, sees the motorbike in the left mirror and waits; the rider sees the signal, slows down and passes ≈ 1 m away from the bus. Only after the motorbike has passed the front does the bus leave, keeping its left signal on until it is fully in the car lane.",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike enters the area close to the left side of a bus as it is about to move into the lane, so the bus driver can hardly notice it. The hazard here is a view blocked by a bus or school bus: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “The bus leaves the stop without checking for a motorbike close beside it”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy đi kề bên trái xe buýt đang rời trạm.": "A motorbike riding beside the left side of a bus leaving the stop.",
  "Làn phố có trạm buýt, xe buýt chuyển từ sát lề nhập làn chính.": "A street lane with a bus stop, where the bus moves from the kerb into the main lane.",
  "Xe buýt chuẩn bị ra trạm; xe máy trong vùng hông trái; các xe trên đường.":
    "A bus about to leave the stop; a motorbike in the blind spot on its left; other vehicles on the road.",
  "Giả định: Trung bình đến cao ngay khung giờ xe buýt rời bến. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium to high right when buses leave the stop. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt và vạch phân làn nếu có; không cần cảnh báo riêng.":
    "Signs that may fit: Bus stop sign and lane markings if present; no special warning is needed.",
  "Vùng mù hông trái khi xe buýt nhập làn; nhận biết xi nhan xe buýt và không cố vượt ở đúng thời điểm xe lớn đang chuyển làn. Phương án an toàn đề xuất: Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "The blind spot on the left when a bus moves into the lane; notice the bus's turn signal and do not try to pass just as the large vehicle is changing lanes. Suggested safe approach: The bus driver checks the mirrors and blind spot, signals before moving into the lane and gives way to vehicles already in it; motorbikes avoid riding close beside the bus.",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống.":
    "A bus is stopped near the kerb; a motorbike tries to go through the narrow gap on the right just as passengers step down.",
  "Xe buýt dừng sát lề che hành khách đang bước xuống ở cửa bên phải. Người chen vào khe giữa xe buýt và vỉa hè không thấy cửa đang mở, còn khách xuống xe cũng không thấy xe máy tới. Dừng phía sau và nhường khách lên xuống xong thì không ai gặp nhau ở khe hẹp đó.":
    "A bus stopped near the kerb hides passengers stepping down at its right door. Someone squeezing into the gap between the bus and the pavement cannot see the door opening, and passengers cannot see the motorbike coming. Stop behind and let everyone get on and off first, and nobody meets in that narrow gap.",
  "Chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống.":
    "Squeezing a motorbike past the right side of the bus just as the door opens and passengers get off.",
  "Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "Stop and let passengers get on and off; do not enter the gap between the bus and the pavement.",
  "Xe buýt xi nhan phải vào bến nhưng cách lề hơn 1 m; bên trái dòng ô tô đang lách qua. Bạn không chờ mà chen vào khe hẹp bên phải xe buýt – đúng lúc hành khách bước xuống từ cửa giữa, thân xe buýt che tới khi khách ló ra.":
    "The bus signals right and pulls in but stops more than 1 m from the kerb; on its left, a line of cars is squeezing past. Instead of waiting, you go into the narrow gap on the right of the bus – just as passengers step down from the middle door, hidden by the bus until they appear.",
  "Xe buýt xi nhan phải vào bến, dừng cách lề hơn 1 m. Bạn dừng sau đuôi xe buýt, chờ khách xuống hết lên vỉa hè và dòng ô tô qua, rồi xi nhan trái vượt xe buýt bên trái, cách hông xe ≈ 1 m, qua đầu xe mới xi nhan phải về làn.":
    "The bus signals right and pulls in, stopping more than 1 m from the kerb. You stop behind it, wait until all the passengers have reached the pavement and the line of cars has passed, then signal left and pass the bus on the left ≈ 1 m away, and signal right to return to your lane only after passing its front.",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A bus is stopped near the kerb; a motorbike tries to go through the narrow gap on the right just as passengers step down. The hazard here is a view blocked by a bus or school bus: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Squeezing a motorbike past the right side of the bus just as the door opens and passengers get off”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy đi bên phải xe buýt; hành khách vừa bước xuống.": "A motorbike on the right of a bus; passengers who have just stepped down.",
  "Khu vực trạm buýt sát vỉa hè, khoảng hở mép đường rất hẹp.": "A bus stop area right beside the pavement, with a very narrow gap at the edge of the road.",
  "Xe buýt đã dừng, cửa xuống mở; người đi bộ bước xuống; xe máy chen phải.":
    "A stopped bus with its exit door open; a pedestrian stepping down; a motorbike squeezing past on the right.",
  "Giả định: Đông người vào giờ tan học, tan ca; xe đi chậm nhưng xung đột bất ngờ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Crowded after school and after work; vehicles move slowly but conflicts come suddenly. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt; vạch phạm vi trạm theo tổ chức giao thông thực tế.":
    "Signs that may fit: Bus stop sign; stop area markings according to the real traffic layout.",
  "Nguy cơ va chạm trực tiếp với khách vừa xuống xe, không chỉ xung đột đổi làn BM029; cấm tạo đường đi xe máy qua luồng lên xuống. Phương án an toàn đề xuất: Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "The risk is hitting passengers who have just got off, not only the lane-change conflict in BM029; never make a motorbike path through the flow of people getting on and off. Suggested safe approach: Stop and let passengers get on and off; do not enter the gap between the bus and the pavement.",
  "Học sinh đã bước từ phía sau xe đưa đón vàng ra đường, phía dưới khung có ô tô xanh đi tới.":
    "A student has already stepped onto the road from behind the yellow school bus, while a blue car approaches at the bottom of the picture.",
  "Thân xe đưa đón che học sinh khi em vòng từ đuôi xe để sang đường.": "The school bus hides the student walking around its back to cross the road.",
  "Xe máy màu đỏ đang vượt cạnh xe buýt vàng, ngay trước đầu xe có một người áo xanh.":
    "A red motorbike is passing beside a yellow bus, with a person in a blue shirt right in front of the bus.",
  "Xe buýt đang dừng che hành khách vừa xuống và đi vòng ra trước mũi xe.":
    "The stopped bus hides a passenger who has just got off and is walking around the front.",
  "Xe máy đỏ vượt sát sườn trái xe buýt vàng đang ở cạnh nhà chờ có mái xanh.":
    "A red motorbike passes close to the left side of a yellow bus next to a shelter with a green roof.",
  "Tài xế xe buýt khó thấy xe máy ở sát hông trái khi chuẩn bị rời bến.":
    "The bus driver can hardly see a motorbike close to the left side when about to leave the stop.",
  "Từ tay lái xe máy nhìn thấy một hành khách trong khe giữa xe buýt vàng và nhà chờ bên vỉa hè.":
    "Seen from the motorbike's handlebars: a passenger in the gap between the yellow bus and the shelter on the pavement.",
  "Cửa bên xe buýt che hành khách cho tới khi họ bước xuống đúng chỗ xe máy đang luồn qua.":
    "The side door of the bus hides the passenger until they step down exactly where the motorbike is squeezing through.",
};
export default dict;
