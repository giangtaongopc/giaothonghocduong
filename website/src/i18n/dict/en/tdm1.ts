// Từ điển Thoát Điểm Mù – nhóm 1 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng.":
    "A car parked at the kerb takes up part of the lane. A motorbike coming from behind suddenly swerves left to avoid it while another car is coming up from behind. There is a risk of collision when changing direction.",
  "Ô tô đỗ chiếm một phần làn buộc xe máy phải tránh sang trái. Ô tô phía sau đang đi lên đúng vùng mà người đi xe máy không thấy nếu chỉ nhìn về trước. Giảm tốc, nhìn gương, ngoảnh kiểm tra và bật xi nhan giúp người lái thấy xe sau, còn xe sau biết xe máy sắp tránh.":
    "The parked car takes up part of the lane, so the motorbike has to move left. The car behind is coming up exactly where the rider cannot see it by only looking ahead. Slowing down, checking the mirror, looking over the shoulder and signalling let the rider see the car behind, and let that car know the motorbike is about to move out.",
  "Giật lái tránh xe đỗ khi chưa nhìn phía sau.": "Swerving around a parked car without looking behind.",
  "Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "Slow down; look ahead and behind, check the mirror and the blind spot; signal when you need to change lanes; go around the car only when there is enough room.",
  "Xe máy giật lái tránh xe đỗ, không nhìn gương: ô tô ở làn trái đang nằm trong vùng khuất sau trái.":
    "The motorbike swerves around the parked car without checking the mirror: the car in the left lane is in the blind spot behind on the left.",
  "Xe máy giảm tốc, dừng sau xe đỗ, nhìn gương và ngoảnh kiểm tra, đợi ô tô qua rồi mới tránh.":
    "The motorbike slows down, stops behind the parked car, checks the mirror and looks over the shoulder, waits for the car to pass and only then goes around.",
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: giật lái tránh xe đỗ khi chưa nhìn phía sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car parked at the kerb takes up part of the lane. A motorbike coming from behind suddenly swerves left to avoid it while another car is coming up from behind. There is a risk of collision when changing direction. The hazard here is a view blocked by parked vehicles: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Swerving around a parked car without looking behind”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp và xe đạp điện cần đổi quỹ đạo tránh vật cản; ô tô cũng có nguy cơ tương tự.":
    "Motorbikes, bicycles and electric bicycles have to change their path to avoid the obstacle; cars face a similar risk.",
  "Đường đô thị hai chiều có ô tô đỗ sát lề, làn bên trái vẫn có xe cùng chiều đi lên.":
    "A two-way city street with a car parked at the kerb, while vehicles going the same way are still coming up in the left lane.",
  "Xe máy người chơi; ô tô đỗ sát mép phải; ô tô từ phía sau đang đi lên bên trái.":
    "The player's motorbike; a car parked at the right edge; a car coming up from behind on the left.",
  "Giả định: Giờ đi làm hoặc tan học, lưu lượng trung bình; chỉ cần một xe phía sau là đủ tạo xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Rush hour or after school, medium traffic; one vehicle behind is enough to create a conflict. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Không cần biển bắt buộc; P.130 hoặc P.131a chỉ đưa vào nếu tuyến đường thực sự cấm dừng/đỗ.":
    "Signs that may fit: No sign is required; use P.130 or P.131a only if stopping or parking really is banned on that road.",
  "Đây là xung đột đổi hướng với xe phía sau, không phải xe đỗ trực tiếp che ô tô; phải kiểm tra gương và ngoảnh nhìn vùng khuất bên trái trước khi đánh lái. Phương án an toàn đề xuất: Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "This is a conflict with a vehicle behind while changing direction, not a parked car directly hiding the other car; check the mirror and look over the left shoulder before steering. Suggested safe approach: Slow down; look ahead and behind, check the mirror and the blind spot; signal when you need to change lanes; go around the car only when there is enough room.",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất.":
    "A pedestrian squeezes between two cars parked at the roadside and steps down onto the road; the parked cars hide the pedestrian and the approaching rider from each other.",
  "Hai ô tô đỗ che người đi bộ khỏi tầm mắt người lái xe đang tới, và che luôn chiếc xe đó khỏi tầm mắt người đi bộ. Bước ra từ khe xe thì hai bên chỉ thấy nhau khi đã quá gần. Ra chỗ thông thoáng, dừng lại nhìn hai phía rồi mới qua thì hai bên thấy nhau từ xa.":
    "Two parked cars hide the pedestrian from the approaching rider, and also hide that vehicle from the pedestrian. If you step out from the gap, the two sides see each other only when they are already too close. Go to an open spot, stop and look both ways before crossing, and both sides see each other from far away.",
  "Bước ngay từ khe xe đỗ xuống phần đường có xe chạy.": "Stepping straight from the gap between parked cars onto the part of the road where vehicles travel.",
  "Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "Do not cross between parked cars; go to a place with a clear view, stop, look both ways and cross where it is allowed and when it is safe.",
  "Người đi bộ len khe hai xe đỗ rồi bước thẳng xuống đường; người lái xe máy chỉ thấy người đó khi đã quá gần.":
    "The pedestrian squeezes through the gap between two parked cars and steps straight onto the road; the motorbike rider sees them only when already too close.",
  "Người đi bộ đi tới chỗ thông thoáng, dừng ở mép đường, nhìn hai phía, chờ xe máy qua rồi mới sang.":
    "The pedestrian walks to an open spot, stops at the edge of the road, looks both ways, waits for the motorbike to pass and only then crosses.",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bước ngay từ khe xe đỗ xuống phần đường có xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A pedestrian squeezes between two cars parked at the roadside and steps down onto the road; the parked cars hide the pedestrian and the approaching rider from each other. The hazard here is a view blocked by parked vehicles: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Stepping straight from the gap between parked cars onto the part of the road where vehicles travel”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ, đặc biệt người đi bộ nhỏ tuổi; phương tiện có thể va chạm gồm xe máy, xe đạp điện và ô tô.":
    "Pedestrians, especially young ones; vehicles that could hit them include motorbikes, electric bicycles and cars.",
  "Đường trước cổng trường hoặc đường dân cư có hai ô tô đỗ nối tiếp cùng một lề.":
    "A road outside a school gate or in a residential area with two cars parked one behind the other on the same side.",
  "Hai ô tô đứng yên; người đi bộ lọt giữa hai xe; xe máy đang tới ngoài làn lưu thông.":
    "Two stationary cars; a pedestrian between them; a motorbike approaching in the traffic lane.",
  "Giả định: Tan học hoặc giờ phụ huynh đưa đón thường đông; cũng nguy hiểm khi đường ít xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Usually busy after school or at pick-up and drop-off times; also dangerous when there are few vehicles. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.225 gần trường; W.224 hoặc I.423a/b và vạch qua đường tại vị trí có bố trí lối sang đường.":
    "Signs that may fit: W.225 near a school; W.224 or I.423a/b and a pedestrian crossing where a crossing is provided.",
  "Hai bên không thấy nhau cho đến khi trẻ vượt mép đầu hoặc đuôi xe; không được chọn khe giữa hai xe làm lối sang đường. Phương án an toàn đề xuất: Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "The two sides cannot see each other until the child passes the front or rear edge of the car; never choose the gap between two cars as a crossing point. Suggested safe approach: Do not cross between parked cars; go to a place with a clear view, stop, look both ways and cross where it is allowed and when it is safe.",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột.":
    "A car stopped right at the corner of a junction blocks the view of a motorbike coming from a side road, so the two vehicles see each other only when they are already near the conflict area.",
  "Ô tô dừng sát góc ngã tư che kín tầm nhìn từ đường nhánh ra đường chính. Người ở đường nhánh không thấy xe trên đường chính, và xe kia cũng không thấy họ. Giảm tốc, dừng ở chỗ nhìn rõ hai phía rồi nhường xe đường chính thì hai xe không gặp nhau giữa giao lộ.":
    "A car stopped right at the corner completely blocks the view from the side road to the main road. People on the side road cannot see vehicles on the main road, and those vehicles cannot see them either. Slow down, stop where you can see clearly both ways and give way to main-road traffic, and the two vehicles will not meet in the middle of the junction.",
  "Lao khỏi đường nhánh vì nghĩ đường chính đang vắng.": "Rushing out of a side road because you think the main road is empty.",
  "Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "Slow down to a point where you can see clearly both ways and stop if needed; give way to vehicles on the priority road before entering the junction.",
  "Xe máy lao ra khỏi đường nhánh vì tưởng đường chính vắng; ô tô bị xe đỗ ở góc che khuất.":
    "The motorbike rushes out of the side road, thinking the main road is empty; the car is hidden by the vehicle parked at the corner.",
  "Xe máy dừng ở mép đường nhánh, nhích đầu xe tới chỗ nhìn rõ, nhường ô tô trên đường chính rồi mới rẽ.":
    "The motorbike stops at the edge of the side road, edges forward until the view is clear, gives way to the car on the main road and only then turns.",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao khỏi đường nhánh vì nghĩ đường chính đang vắng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car stopped right at the corner of a junction blocks the view of a motorbike coming from a side road, so the two vehicles see each other only when they are already near the conflict area. The hazard here is a view blocked by parked vehicles: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Rushing out of a side road because you think the main road is empty”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp điện từ đường nhánh và ô tô/xe máy chạy trên trục chính.":
    "Motorbikes and electric bicycles from the side road, and cars or motorbikes on the main road.",
  "Ngã ba, ngã tư khu dân cư hoặc hẻm thông ra đường chính, xe đỗ ngay gần góc.":
    "T-junctions and crossroads in residential areas, or alleys leading to a main road, with a vehicle parked right near the corner.",
  "Ô tô đỗ che góc quan sát; xe máy từ đường nhánh; ô tô chạy trên đường chính.":
    "A parked car blocking the view at the corner; a motorbike from the side road; a car travelling on the main road.",
  "Giả định: Trung bình, nhiều chuyến xe nối nhau trên trục chính; đường vắng vẫn không đồng nghĩa an toàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with vehicles following one another on the main road; an empty road still does not mean a safe one. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.207 trên đường ưu tiên; chọn đúng hướng biển, không ghép tùy tiện.":
    "Signs that may fit: W.208 or R.122 on the non-priority branch if present; W.207 on the priority road; choose the sign for the right direction and do not combine signs at random.",
  "Thiết kế góc nhìn từ đầu hẻm; vị trí quan sát an toàn không được lấn sâu vào quỹ đạo xe trên đường chính. Phương án an toàn đề xuất: Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "Design the view from the mouth of the alley; the safe viewing position must not reach deep into the path of vehicles on the main road. Suggested safe approach: Slow down to a point where you can see clearly both ways and stop if needed; give way to vehicles on the priority road before entering the junction.",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn.":
    "A delivery truck or van stops at the roadside; a pedestrian appears from in front of it and the rider in the next lane notices them late.",
  "Xe van giao hàng đỗ ven đường che khoảng đường ngay trước đầu xe. Người đi bộ bước ra từ đó không thấy xe đang tới, còn người lái chỉ thấy họ khi đã sát. Giảm tốc và đi cách xa thân xe van giúp có thêm thời gian để dừng kịp.":
    "A delivery van parked at the roadside hides the stretch of road just in front of it. A pedestrian stepping out from there cannot see the approaching vehicle, and the rider sees them only when very close. Slowing down and keeping well away from the side of the van gives more time to stop.",
  "Vượt sát xe van mà không dự phòng người đi bộ bất ngờ.": "Passing close to the van without expecting a pedestrian to appear suddenly.",
  "Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "Slow down, leave more space to the side and be ready to stop if someone appears from in front of the delivery vehicle; do not pass when you cannot see far enough.",
  "Xe máy giữ 32 km/h sát thân xe giao hàng; người đi bộ khuất sau đầu xe, phát hiện thì không kịp dừng.":
    "The motorbike stays at 32 km/h right beside the delivery van; the pedestrian is hidden in front of the van and is noticed too late to stop.",
  "Xe máy giảm còn khoảng 15 km/h khi đi ngang xe đỗ, giữ cách thân xe, nên kịp dừng nhường người đi bộ.":
    "The motorbike slows to about 15 km/h when passing the parked van and keeps away from its side, so it can stop in time for the pedestrian.",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát xe van mà không dự phòng người đi bộ bất ngờ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A delivery truck or van stops at the roadside; a pedestrian appears from in front of it and the rider in the next lane notices them late. The hazard here is a view blocked by parked vehicles: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Passing close to the van without expecting a pedestrian to appear suddenly”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp, xe đạp điện và ô tô đi ngang xe tải giao hàng; người đi bộ là đối tượng bị khuất.":
    "Motorbikes, bicycles, electric bicycles and cars passing a delivery truck; the pedestrian is the one hidden from view.",
  "Đường phố có cửa hàng hoặc chợ, xe van giao hàng dừng ven đường sát luồng xe chạy.":
    "A street with shops or a market, with a delivery van stopped at the roadside close to moving traffic.",
  "Xe van hoặc xe tải giao hàng đỗ; người đi bộ xuất hiện từ trước mũi xe; xe máy đi sát bên xe giao hàng.":
    "A parked delivery van or truck; a pedestrian appearing from in front of it; a motorbike passing close beside it.",
  "Giả định: Cao trong khung giờ giao nhận hàng hoặc giờ chợ; có thể chỉ một xe máy đang tới. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: High during delivery or market hours; there may be only one motorbike approaching. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.224 ở đoạn có người đi bộ cắt ngang; P.130/P.131a nếu vị trí có lệnh cấm; không tự thêm biển.":
    "Signs that may fit: W.224 where pedestrians cross; P.130/P.131a if a ban applies there; do not add signs on your own.",
  "Người đi bộ ló ra từ đầu xe giao hàng chứ không đi giữa hai xe đỗ. Giữ khoảng cách ngang với xe van để còn thời gian xử lý. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "The pedestrian appears from in front of the delivery vehicle, not from between two parked cars. Keep space to the side of the van so that you have time to react. Suggested safe approach: Slow down, leave more space to the side and be ready to stop if someone appears from in front of the delivery vehicle; do not pass when you cannot see far enough.",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện.":
    "A motorbike moves onto the oncoming side to get around a parked car, but the parked car and the bend limit the view of oncoming vehicles.",
  "Ô tô đỗ và khúc cong cùng che phần đường ngược chiều. Người lấn trái để tránh xe đỗ không thấy xe đối diện, và xe đối diện cũng không thấy họ cho đến khi đã gần. Dừng sau xe đỗ, nhìn hết đoạn cần tránh rồi nhường xe ngược chiều thì không bị kẹt giữa đường.":
    "The parked car and the bend together hide the oncoming side of the road. A rider who moves left to pass the parked car cannot see the oncoming vehicle, and that vehicle cannot see the rider until they are close. Stop behind the parked car, look along the whole stretch you need and give way to oncoming traffic, and you will not be stuck in the middle of the road.",
  "Lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều.": "Moving left past a parked car before you can see the oncoming side clearly.",
  "Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "Stop or slow down behind the parked car, look along the whole stretch you need and give way to oncoming traffic when the obstacle is on your side.",
  "Xe máy lấn trái vượt xe đỗ ngay trước khúc cua; nhà và cây che ô tô đang tới.":
    "The motorbike moves left to pass the parked car just before the bend; houses and trees hide the approaching car.",
  "Xe máy dừng sau xe đỗ, chờ ô tô ngược chiều qua hết, rồi mới tránh khi phần đường trống.":
    "The motorbike stops behind the parked car, waits for the oncoming car to pass completely, and goes around only when the road is clear.",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike moves onto the oncoming side to get around a parked car, but the parked car and the bend limit the view of oncoming vehicles. The hazard here is a view blocked by parked vehicles: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Moving left past a parked car before you can see the oncoming side clearly”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp điện và ô tô phải tránh xe đang đỗ trên phần đường hẹp.":
    "Motorbikes, electric bicycles and cars that must go around a vehicle parked on a narrow road.",
  "Đường hai chiều nhỏ, hơi cong; ô tô đỗ chiếm một phần làn khiến xe hai bánh phải tránh sang trái.":
    "A small two-way road with a slight bend; a parked car takes up part of the lane, so two-wheelers have to move left.",
  "Một ô tô đứng yên; xe máy tìm cách vượt qua; xe ngược chiều ở sau khúc cong.":
    "One stationary car; a motorbike trying to get past; an oncoming vehicle beyond the bend.",
  "Giả định: Lưu lượng thấp đến trung bình nhưng không thể thấy hết xe đối diện từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Low to medium traffic, but oncoming vehicles cannot all be seen from far away. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.201a/b nếu có đoạn cua nguy hiểm; W.203 nếu đường thực sự thu hẹp; không bắt buộc biển riêng.":
    "Signs that may fit: W.201a/b if there is a dangerous bend; W.203 if the road really narrows; no special sign is required.",
  "Cần đợi tầm nhìn đủ xa về phía đối diện trước khi tránh; không đánh đồng với BM001 vì nguy cơ chính ở đây là xe ngược chiều. Phương án an toàn đề xuất: Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "Wait until you can see far enough towards oncoming traffic before going around; this is not the same as BM001, because the main risk here is the oncoming vehicle. Suggested safe approach: Stop or slow down behind the parked car, look along the whole stretch you need and give way to oncoming traffic when the obstacle is on your side.",
  "Nhiều ô tô đậu hàng dài trên đường Alexandre de Rhodes, quận 1, TP.HCM - Ảnh: THANH HIỆP":
    "Many cars parked in a long line on Alexandre de Rhodes Street, District 1, Ho Chi Minh City - Photo: THANH HIỆP",
  "Xe máy ở làn phải giữa ô tô xám đỗ sát lề và ô tô xanh đang tiến lên ở làn bên trái.":
    "A motorbike in the right lane between a grey car parked at the kerb and a blue car coming up in the left lane.",
  "Chiếc ô tô đỗ chiếm chỗ phía trước, còn ô tô xanh đang tiến lên từ phía sau.":
    "The parked car takes up the space ahead, while the blue car is coming up from behind.",
  "Người áo xanh đứng trong khe giữa hai ô tô đỗ, một xe máy đỏ đang đến ở phía sau ô tô xám.":
    "A person in a blue shirt stands in the gap between two parked cars while a red motorbike approaches behind the grey car.",
  "Thân ô tô xám che người sắp bước ra đường khỏi tầm nhìn của người đi xe máy.":
    "The body of the grey car hides the person about to step out from the motorbike rider's view.",
  "Xe máy ra từ đường nhánh, cạnh ô tô xám đỗ sát góc và ô tô xanh đang đi trên đường chính.":
    "A motorbike coming out of a side road, next to a grey car parked at the corner, with a blue car travelling on the main road.",
  "Ô tô đỗ sát góc làm người ở đường nhánh khó thấy xe đang chạy trên đường chính.":
    "The car parked at the corner makes it hard for someone on the side road to see traffic on the main road.",
  "Từ tay lái xe máy, thấy một người áo xanh bước ra giữa đường cạnh đầu xe giao hàng màu kem.":
    "Seen from the motorbike's handlebars: a person in a blue shirt steps into the road beside the front of a cream delivery van.",
  "Người đi bộ vừa bước ra khỏi phần đường bị thân xe giao hàng che khuất.":
    "The pedestrian has just stepped out of the area hidden by the body of the delivery van.",
  "Xe máy đi về phía đoạn đường hẹp có ô tô xám đỗ bên phải và ô tô đỏ vừa ra khỏi khúc cua.":
    "A motorbike heads towards a narrow stretch with a grey car parked on the right and a red car just coming out of the bend.",
  "Ô tô đỗ và khúc cua làm người đi xe máy khó thấy ô tô đang tới từ chiều ngược lại.":
    "The parked car and the bend make it hard for the rider to see the car coming from the opposite direction.",
  "Ô tô dừng, đỗ sát lề đường chiếm một phần không gian lưu thông. Người điều khiển xe máy không giảm tốc, không quan sát gương chiếu hậu và không kiểm tra vùng khuất phía sau trước khi đánh lái sang trái để tránh xe đỗ. Trong khi đó, ô tô phía sau đang tiến đến, tạo nguy cơ va chạm ngang hoặc va chạm từ phía sau.":
    "A car stopped or parked at the kerb takes up part of the road space. The motorbike rider does not slow down, check the mirrors or check the blind spot behind before steering left to avoid it. Meanwhile a car is coming up from behind, creating a risk of a side or rear collision.",
  "Xe đạp, xe đạp điện, xe gắn máy, xe máy điện và xe mô tô. Tình huống cũng có thể xảy ra đối với ô tô khi tránh phương tiện đang dừng, đỗ bên đường.":
    "Bicycles, electric bicycles, mopeds, electric motorbikes and motorcycles. It can also happen to cars avoiding a vehicle stopped or parked at the roadside.",
  "Đường đô thị hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ hoặc đường có mặt cắt ngang hẹp. Thường gặp tại những tuyến đường không có khu vực đỗ xe riêng biệt và xe dừng, đỗ chiếm một phần không gian lưu thông.":
    "Two-way city streets, residential roads, roads outside school gates, roads beside markets, or narrow roads. Common where there is no separate parking area and stopped or parked vehicles take up part of the road space.",
  "Ba phương tiện chính: xe máy do người chơi điều khiển; ô tô đang đỗ sát lề phải; ô tô đang lưu thông cùng chiều từ phía sau. Phương tiện bổ sung có thể gồm xe đạp, xe máy khác hoặc ô tô đi ngược chiều để tăng độ khó.":
    "Three main vehicles: a motorbike controlled by the player; a car parked at the right kerb; a car travelling the same way from behind. Bicycles, other motorbikes or oncoming cars can be added to raise the difficulty.",
  "Mật độ giao thông trung bình đến cao, thường có nhiều xe máy và ô tô lưu thông cùng chiều. Tình huống vẫn có thể xảy ra khi đường vắng. Nguy cơ tăng vào giờ đi học, tan trường, giờ đi làm và tan ca.":
    "Medium to high traffic, usually with many motorbikes and cars going the same way. It can still happen on an empty road. The risk rises when students go to and leave school and when people go to and leave work.",
  "Tình huống không bắt buộc có biển báo. Các biển trên là những lựa chọn tùy theo bối cảnh thực tế, không nhất thiết xuất hiện đồng thời. Không mặc định ô tô đỗ xe trái phép.":
    "This situation does not require a sign. The signs above are options that depend on the real setting and need not all appear together. Do not assume the car is parked illegally.",
  "Nguy cơ chính là người đi xe máy không quan sát đầy đủ phía sau trước khi thay đổi quỹ đạo. Ô tô đang đỗ tạo ra nhu cầu tránh xe nhưng không nhất thiết trực tiếp che khuất ô tô phía sau.\n\nCần mô phỏng vùng quan sát qua gương chiếu hậu, vùng mù bên trái, tín hiệu chuyển hướng và quỹ đạo của hai phương tiện. Không kết hợp tình huống mở cửa ô tô đột ngột vì đó là một cơ chế nguy hiểm khác.":
    "The main risk is that the rider does not look behind properly before changing path. The parked car creates the need to move around it but does not necessarily hide the car behind.\n\nThe simulation should show the view in the mirrors, the blind spot on the left, the turn signal and the paths of both vehicles. Do not combine this with a car door opening suddenly, because that is a different hazard.",
  "Ô tô dừng, đỗ quá gần góc giao lộ, che khuất tầm nhìn giữa người điều khiển xe máy từ đường nhánh và phương tiện đang lưu thông trên đường chính. Người đi xe máy không giảm tốc hoặc không quan sát đầy đủ trước khi tiến vào giao lộ. Hai phương tiện chỉ phát hiện được nhau khi đã đến gần khu vực xung đột, làm tăng nguy cơ va chạm.":
    "A car stopped or parked too close to the corner of a junction blocks the view between a rider from the side road and a vehicle on the main road. The rider does not slow down or look properly before entering the junction. The two vehicles notice each other only when they are near the conflict area, which raises the risk of a collision.",
  "Thường xảy ra đối với xe đạp, xe đạp điện, xe gắn máy, xe máy điện, xe mô tô và ô tô đi từ đường nhánh ra đường chính. Các phương tiện đỗ có kích thước lớn như SUV, xe bán tải, xe tải, xe khách và xe buýt có thể làm tăng phạm vi che khuất tầm nhìn.":
    "Often happens to bicycles, electric bicycles, mopeds, electric motorbikes, motorcycles and cars going from a side road onto a main road. Large parked vehicles such as SUVs, pickups, trucks, coaches and buses can block even more of the view.",
  "Đường đô thị, đường nội khu dân cư, đường hẻm nối với đường chính, ngã ba, ngã tư và các giao lộ không có đèn tín hiệu. Đặc biệt nguy hiểm tại những nơi có mặt đường hẹp, phương tiện đỗ sát góc giao lộ hoặc tầm nhìn từ đường nhánh bị hạn chế.":
    "City streets, residential roads, alleys joining a main road, T-junctions, crossroads and junctions without traffic lights. Especially dangerous where the road is narrow, a vehicle is parked right at the corner or the view from the side road is limited.",
  "Ba phương tiện chính gồm một ô tô đang đỗ sát góc giao lộ, một xe máy do người chơi điều khiển từ đường nhánh và một xe máy hoặc ô tô đang lưu thông trên đường chính. Có thể bổ sung phương tiện đi từ hướng đối diện ở các cấp độ khó hơn.":
    "Three main vehicles: a car parked right at the corner, a motorbike controlled by the player from the side road, and a motorbike or car on the main road. Vehicles from the opposite direction can be added at harder levels.",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng vào giờ cao điểm, giờ đi học, tan trường và tại các khu dân cư đông đúc. Đề xuất mật độ giao thông trung bình cho kịch bản mô phỏng cơ bản.":
    "It can happen at any traffic level, even on an empty road. The risk rises at rush hour, when students go to and leave school, and in crowded residential areas. Medium traffic is suggested for the basic simulation.",
  "Tùy tổ chức giao thông thực tế, có thể xuất hiện biển W.208 – Giao nhau với đường ưu tiên; R.122 – Dừng lại; W.207 – Giao nhau với đường không ưu tiên; W.205 – Đường giao nhau; I.401 – Bắt đầu đường ưu tiên; P.130 – Cấm dừng xe và đỗ xe; P.131a – Cấm đỗ xe. Có thể bố trí vạch dừng xe 7.1 hoặc vạch nhường đường 7.2 phù hợp. Không bố trí đồng thời các biển có nội dung mâu thuẫn.":
    "Depending on how traffic is really organised, there may be signs W.208 – Junction with a priority road; R.122 – Stop; W.207 – Junction with a non-priority road; W.205 – Crossroads; I.401 – Start of priority road; P.130 – No stopping or parking; P.131a – No parking. A stop line 7.1 or a give-way line 7.2 can be placed where suitable. Do not place signs with conflicting meanings together.",
  "Đây là tình huống khuất tầm nhìn hai chiều tại giao lộ. Kích thước ô tô đỗ, khoảng cách từ xe đỗ đến mép đường giao nhau, góc giao lộ và tốc độ phương tiện ảnh hưởng trực tiếp đến khả năng phát hiện nguy hiểm. Người điều khiển xe máy cần giảm tốc, quan sát hai hướng, dừng nếu cần và nhường đường theo biển báo, tín hiệu và quy tắc giao nhau. Không được tiến sâu vào làn xe đang lưu thông chỉ để quan sát. Không mặc định đường rộng hơn luôn là đường ưu tiên.":
    "This is a junction where the view is blocked both ways. The size of the parked car, its distance from the edge of the crossing road, the angle of the junction and vehicle speeds directly affect how early danger can be noticed. The rider needs to slow down, look both ways, stop if necessary and give way according to signs, signals and junction rules. Do not move deep into a lane with moving traffic just to look. Do not assume the wider road always has priority.",
  "Hai ô tô đỗ ven đường che khuất tầm nhìn giữa học sinh đi bộ và người điều khiển phương tiện đang lưu thông. Học sinh len qua khoảng trống giữa hai xe rồi bước xuống lòng đường khi chưa quan sát đầy đủ. Hai bên chỉ phát hiện được nhau khi khoảng cách đã quá gần, làm tăng nguy cơ va chạm.":
    "Two cars parked at the roadside block the view between a student on foot and the driver of an approaching vehicle. The student squeezes through the gap between them and steps onto the road without looking properly. The two sides notice each other only when they are already too close, which raises the risk of a collision.",
  "Tình huống thường xảy ra giữa người đi bộ và các phương tiện đang lưu thông như xe đạp, xe đạp điện, xe gắn máy, xe mô tô, ô tô con, xe tải và xe buýt. Các phương tiện có thân xe cao như SUV, xe bán tải, xe tải và xe khách khi đỗ ven đường có thể làm tăng mức độ che khuất học sinh.":
    "It usually happens between pedestrians and moving vehicles such as bicycles, electric bicycles, mopeds, motorcycles, cars, trucks and buses. Tall vehicles such as SUVs, pickups, trucks and coaches parked at the roadside can hide students even more.",
  "Đường đô thị một chiều hoặc hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ và các tuyến đường có nhiều ô tô đỗ nối tiếp sát lề. Nguy cơ tăng tại những đoạn đường có tầm nhìn hạn chế hoặc thiếu vị trí sang đường thuận tiện cho người đi bộ.":
    "One-way or two-way city streets, residential roads, roads outside school gates, roads beside markets and roads with many cars parked nose to tail at the kerb. The risk rises where the view is limited or there is no convenient place for pedestrians to cross.",
  "Hai ô tô đang đỗ nối tiếp nhau sát lề đường; một xe máy hoặc ô tô đang lưu thông trên đường; một học sinh đi bộ chuẩn bị sang đường từ khoảng trống giữa hai ô tô. Có thể bổ sung phương tiện đi ngược chiều ở các cấp độ khó hơn.":
    "Two cars parked one behind the other at the kerb; a motorbike or car travelling on the road; a student on foot about to cross from the gap between the two cars. Oncoming vehicles can be added at harder levels.",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng tại khu vực có nhiều xe dừng, đỗ vào giờ đưa đón học sinh, giờ tan trường và giờ cao điểm. Mật độ giao thông trung bình được đề xuất cho kịch bản mô phỏng cơ bản.":
    "It can happen at any traffic level, even on an empty road. The risk rises where many vehicles stop or park at pick-up and drop-off times, after school and at rush hour. Medium traffic is suggested for the basic simulation.",
  "Các biển báo trên được lựa chọn tùy theo hiện trường. Không bắt buộc xuất hiện đồng thời và không mặc định hai ô tô đang đỗ trái phép. Cần đối chiếu quy chuẩn báo hiệu đường bộ hiện hành trước khi dựng chính thức.":
    "The signs above are chosen according to the actual place. They need not all appear together, and do not assume the two cars are parked illegally. Check the current road sign standard before building the final version.",
  "Đây là tình huống khuất tầm nhìn hai chiều. Học sinh không nhìn thấy phương tiện đang tới và người lái xe cũng không nhìn thấy học sinh do thân ô tô đang đỗ che khuất. Chiều cao của học sinh, chiều cao phương tiện đỗ, khoảng cách giữa hai xe và tốc độ phương tiện đang lưu thông ảnh hưởng đến khả năng phát hiện nguy hiểm.\n\nHọc sinh cần tránh sang đường giữa hai xe đỗ, lựa chọn vị trí thông thoáng, dừng lại quan sát hai hướng và chỉ qua đường tại nơi được phép khi an toàn. Người điều khiển phương tiện cần giảm tốc khi đi qua khu vực có tầm nhìn hạn chế.":
    "This is a situation where the view is blocked both ways. The student cannot see the approaching vehicle and the driver cannot see the student, because the parked cars hide them. The student's height, the height of the parked vehicles, the gap between them and the speed of moving vehicles all affect how early danger can be noticed.\n\nStudents should avoid crossing between parked cars, choose an open spot, stop and look both ways, and cross only where it is allowed and when it is safe. Drivers and riders need to slow down in places with a limited view.",
};
export default dict;
