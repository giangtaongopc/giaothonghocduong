// Từ điển Thoát Điểm Mù – nhóm 4 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng.":
    "A motorbike rides for a long time right beside the right side of a container truck, in an area the driver can hardly see, and can easily be trapped when the truck changes direction.",
  "Hông phải container dài là chỗ tài xế khó quan sát nhất, kể cả khi đã nhìn gương. Xe máy chạy lâu ở đó không được tài xế thấy, nên khi container rẽ hay dịch làn, xe máy bị ép vào giữa. Giảm tốc lùi về phía sau, nơi tài xế thấy được qua gương, thì xe máy ra khỏi vùng kẹp.":
    "The long right side of a container truck is the area hardest for the driver to see, even when checking the mirrors. A motorbike that stays there is not seen, so when the truck turns or drifts across, the motorbike is squeezed. Slow down and drop back to where the driver can see you in the mirror, and you are out of the trap.",
  "Đi xe máy lâu sát hông phải container.": "Riding for a long time right beside the right side of a container truck.",
  "Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "Do not ride in the blind spot beside a large vehicle; slow down and drop back safely, or overtake according to the rules when conditions allow.",
  "Xe máy chạy song song sát hông phải container suốt đoạn dài; container rẽ phải, xe máy nằm trong vùng tài xế không thấy.":
    "The motorbike rides alongside the right side of the container truck for a long stretch; the truck turns right while the motorbike is in the area the driver cannot see.",
  "Xe máy giảm tốc, lùi lại phía sau container, thấy xe xi nhan rẽ thì dừng chờ xe rẽ xong.":
    "The motorbike slows down, drops back behind the container truck, sees its turn signal and stops to wait until it has finished turning.",
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi xe máy lâu sát hông phải container. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike rides for a long time right beside the right side of a container truck, in an area the driver can hardly see, and can easily be trapped when the truck changes direction. The hazard here is the blind spot beside a large vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding for a long time right beside the right side of a container truck”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp điện chạy sát hông container hoặc sơ-mi rơ-moóc.": "Motorbikes and electric bicycles riding close beside a container truck or semi-trailer.",
  "Đường lớn có xe container cùng chiều, đặc biệt gần lối rẽ phải.": "A main road with a container truck going the same way, especially near a right turn.",
  "Xe đầu kéo kéo rơ-moóc; xe máy chạy song song sát hông phải; phương tiện phía trước.":
    "A tractor unit pulling a trailer; a motorbike riding alongside close to its right side; a vehicle ahead.",
  "Giả định: Trung bình đến cao trên tuyến logistics; xe lớn tạo chuỗi che khuất kéo dài. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium to high on freight routes; large vehicles create a long chain of blocked views. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển phân làn R.412 theo thực tế; biển cấm xe máy trên tuyến nếu áp dụng.":
    "Signs that may fit: Lane sign R.412 according to the real layout; a no-motorbikes sign if it applies on that road.",
  "Vùng mù dọc hông phải cùng quỹ đạo bánh sau khi rẽ; không cố đi kề xe container và không tạt vào góc trong. Phương án an toàn đề xuất: Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "The blind spot along the right side combines with the path of the rear wheels when turning; do not try to ride beside a container truck or cut into the inside of the turn. Suggested safe approach: Do not ride in the blind spot beside a large vehicle; slow down and drop back safely, or overtake according to the rules when conditions allow.",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn.":
    "A motorbike is close to the rear left or right corner of a car; the driver does not check the mirrors well enough and then changes lanes.",
  "Xe máy chạy ở góc sau bên hông ô tô nằm ngoài tầm gương chiếu hậu. Tài xế nhìn gương một lần thấy làn trống nên chuyển làn, cắt ngang đường xe máy. Ngoảnh đầu kiểm tra vùng khuất và bật xi nhan sớm giúp tài xế thấy xe máy, còn xe máy biết ô tô sắp chuyển làn.":
    "A motorbike riding at the rear corner beside a car is outside the range of the mirrors. The driver glances at the mirror once, sees an empty lane and changes lanes, cutting across the motorbike. Looking over the shoulder and signalling early let the driver see the motorbike and let the rider know the car is about to change lanes.",
  "Ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau.":
    "The car changes lanes after one glance at the mirror and misses the motorbike just behind.",
  "Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "Check the mirrors and the blind spots on both sides, signal first; change one lane at a time when there is enough room, and do not force other vehicles.",
  "Tài xế chỉ liếc gương rồi đánh lái sang trái; xe máy nằm trong góc sau trái mà gương không bao quát.":
    "The driver only glances at the mirror and steers left; the motorbike is in the rear left corner that the mirror does not cover.",
  "Tài xế bật xi nhan, nhìn gương và ngoảnh đầu kiểm tra góc mù, thấy xe máy nên giảm tốc chờ xe máy vượt qua rồi mới chuyển làn.":
    "The driver signals, checks the mirror and looks over the shoulder, sees the motorbike, slows down to let it pass and only then changes lanes.",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike is close to the rear left or right corner of a car; the driver does not check the mirrors well enough and then changes lanes. The hazard here is the blind spot beside a large vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “The car changes lanes after one glance at the mirror and misses the motorbike just behind”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô đổi làn; xe máy hoặc xe đạp điện chạy ở góc sau hai bên.": "A car changing lanes; a motorbike or electric bicycle at the rear corner on either side.",
  "Đường nhiều làn cùng chiều, không có vật cản tĩnh.": "A road with several lanes in the same direction and no fixed obstacles.",
  "Ô tô chuyển làn; xe máy đang chạy sát góc sau bên trái hoặc phải; các xe ở làn bên.":
    "A car changing lanes; a motorbike close to its rear left or right corner; vehicles in the next lane.",
  "Giả định: Trung bình, tốc độ khác nhau giữa các làn là nguyên nhân xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium; different speeds between lanes cause the conflict. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Vạch phân làn và R.412 nếu có; P.127 theo tuyến; không cần biển cảnh báo riêng.":
    "Signs that may fit: Lane markings and R.412 if present; P.127 depending on the road; no special warning sign is needed.",
  "Gương có thể bỏ sót xe ở góc sau; người lái ô tô phải kiểm tra trực tiếp điểm mù, người đi xe máy tránh lưu lại ở vị trí này. Phương án an toàn đề xuất: Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "Mirrors can miss a vehicle at the rear corner; car drivers must check the blind spot directly, and riders should avoid staying in this position. Suggested safe approach: Check the mirrors and the blind spots on both sides, signal first; change one lane at a time when there is enough room, and do not force other vehicles.",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào.":
    "A truck is about to turn right at a junction; a bicycle is close on the inside of the turn and could be caught by the rear wheels.",
  "Khi xe tải rẽ phải, bánh sau đi lẹm vào phía trong góc cua hơn bánh trước, và hông phải xe là chỗ tài xế khó thấy. Xe đạp chờ sát phía trong nằm đúng đường quét của bánh sau. Dừng phía sau xe tải và chờ xe rẽ xong thì xe đạp ở ngoài quỹ đạo đó.":
    "When a truck turns right, the rear wheels cut further into the inside of the turn than the front wheels, and the right side is hard for the driver to see. A bicycle waiting close on the inside is right in the path swept by the rear wheels. Stop behind the truck and wait until it has turned, and you stay outside that path.",
  "Xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải.": "A bicycle or motorbike squeezes onto the inside of a truck turning right.",
  "Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "Do not enter the inside of the turn or the path swept by the rear wheels; stop behind the truck and move only when it has finished turning.",
  "Xe đạp đi thẳng sát mép phải, cạnh hông xe tải; xe tải rẽ phải, bánh sau cắt vào trong cua.":
    "The bicycle goes straight along the right edge beside the truck; the truck turns right and its rear wheels cut into the inside of the turn.",
  "Xe đạp dừng lại phía sau xe tải khi thấy xi nhan rẽ phải, đợi xe tải rẽ xong mới đi tiếp.":
    "The bicycle stops behind the truck when it sees the right turn signal, waits until the truck has turned and only then continues.",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A truck is about to turn right at a junction; a bicycle is close on the inside of the turn and could be caught by the rear wheels. The hazard here is the blind spot beside a large vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A bicycle or motorbike squeezes onto the inside of a truck turning right”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe đạp, xe máy đi sát phía trong xe tải rẽ phải.": "Bicycles and motorbikes close on the inside of a truck turning right.",
  "Ngã tư có góc cua hẹp, xe tải phải đánh lái rộng.": "A junction with a tight corner where the truck has to swing wide.",
  "Xe tải thùng hoặc đầu kéo đang rẽ; xe đạp ở sát góc trong; người đi đường gần giao lộ.":
    "A box truck or tractor-trailer turning; a bicycle close on the inside corner; road users near the junction.",
  "Giả định: Giờ đông xe hai bánh làm tăng khả năng xe nằm cạnh bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Many two-wheelers at busy times make it more likely that one is beside the rear wheels. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu rẽ, vạch dừng và phân làn theo hiện trường; không cần thêm biển giả.":
    "Signs that may fit: Turn signals at the lights, a stop line and lane markings according to the site; do not add made-up signs.",
  "Bánh sau cắt góc cua khác đường đi bánh trước; xe đạp phải chờ xe tải rẽ xong, không chen vào khoảng hẹp bên phải. Phương án an toàn đề xuất: Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "The rear wheels cut the corner on a different path from the front wheels; the bicycle must wait until the truck has turned and not squeeze into the narrow space on the right. Suggested safe approach: Do not enter the inside of the turn or the path swept by the rear wheels; stop behind the truck and move only when it has finished turning.",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn.":
    "A motorbike tries to pass a bus on the right near the pavement; the bus pulls in to a stop or turns right and the safe space disappears.",
  "Khi xe buýt tấp vào trạm hoặc rẽ phải, khoảng trống giữa xe buýt và vỉa hè hẹp dần. Xe máy đi trong khe đó nằm sát hông phải, nơi tài xế xe buýt khó thấy. Giảm tốc, ở phía sau xe buýt và chờ xe đón trả khách xong thì không bị kẹp vào lề.":
    "When a bus pulls in to a stop or turns right, the space between it and the pavement gets narrower. A motorbike in that gap is right beside the bus, where the driver can hardly see it. Slow down, stay behind the bus and wait until passengers have finished getting on and off, and you will not be trapped against the kerb.",
  "Vượt sát mép phải xe buýt khi xe đang tấp trạm.": "Passing close to the right side of a bus that is pulling in to a stop.",
  "Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "Do not squeeze between a bus and the pavement; slow down, keep your distance and wait until passengers have finished getting on and off.",
  "Xe máy lách lên bên phải xe buýt sát vỉa hè; xe buýt tấp vào trạm, khe hở khép lại.":
    "The motorbike slips up on the right of the bus next to the pavement; the bus pulls in to the stop and the gap closes.",
  "Xe máy giữ khoảng cách sau xe buýt, đợi xe dừng hẳn rồi vượt bên trái khi phía trước và ngược chiều an toàn.":
    "The motorbike keeps its distance behind the bus, waits until it has fully stopped and passes on the left when the road ahead and the oncoming side are safe.",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát mép phải xe buýt khi xe đang tấp trạm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike tries to pass a bus on the right near the pavement; the bus pulls in to a stop or turns right and the safe space disappears. The hazard here is the blind spot beside a large vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Passing close to the right side of a bus that is pulling in to a stop”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/xe đạp điện đi bên phải xe buýt ở sát lề.": "Motorbikes or electric bicycles on the right of a bus, close to the kerb.",
  "Làn xe buýt hoặc tuyến phố có trạm dừng ven vỉa hè.": "A bus lane or a street with a bus stop beside the pavement.",
  "Xe buýt chuẩn bị tấp bến; xe máy đi lọt giữa xe và vỉa hè; hành khách đang chờ.":
    "A bus about to pull in; a motorbike between the bus and the pavement; passengers waiting.",
  "Giả định: Mật độ trung bình quanh trạm, có người đi bộ lên xuống liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium traffic around the stop, with pedestrians getting on and off all the time. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch kẻ bến nếu có; không đặt giả biển khác.":
    "Signs that may fit: Bus stop sign and bus stop markings if present; do not add any other made-up signs.",
  "Khoảng hở bên phải bị thu hẹp khi xe buýt áp lề; giữ sau xe, không chen giữa thân xe lớn và vỉa hè. Phương án an toàn đề xuất: Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "The gap on the right narrows as the bus moves to the kerb; stay behind it and do not squeeze between a large vehicle and the pavement. Suggested safe approach: Do not squeeze between a bus and the pavement; slow down, keep your distance and wait until passengers have finished getting on and off.",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn.":
    "A motorbike rides in the narrow gap between two trucks; both drivers find it hard to keep track of it when changing lanes.",
  "Xe máy chạy giữa hai xe tải nằm trong vùng hông của cả hai tài xế, nên không ai theo dõi được vị trí của nó. Khi một xe dịch làn, khe hẹp khép lại, và tăng tốc chỉ làm xe máy kẹt sâu hơn. Giảm tốc để tụt ra phía sau thì cả hai tài xế thấy được xe máy qua gương.":
    "A motorbike riding between two trucks is in the side blind spot of both drivers, so neither can keep track of it. When one truck moves across, the gap closes, and speeding up only traps the motorbike deeper. Slow down and drop back, and both drivers can see the motorbike in their mirrors.",
  "Đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn.": "Riding between two large vehicles and speeding up when one starts to move across.",
  "Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "Leave the gap by slowing down and making a safe distance; do not squeeze between two large vehicles.",
  "Bạn muốn rẽ trái ở ngã tư nên tăng tốc chạy trên vạch, len vào khe giữa đuôi xe tải và hông trái ô tô; ô tô xi nhan trái nhập làn mà không thấy bạn.":
    "You want to turn left at the junction, so you speed up along the lane line and squeeze into the gap between the back of the truck and the left side of the car; the car signals left and moves in without seeing you.",
  "Bạn giảm tốc ở làn xe máy, chờ ô tô nhập làn xong mới xi nhan sang làn trái phía sau, dừng chờ đèn rồi rẽ trái theo sau ô tô.":
    "You slow down in the motorbike lane, wait until the car has moved in, then signal and move to the left lane behind it, stop at the lights and turn left after the car.",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike rides in the narrow gap between two trucks; both drivers find it hard to keep track of it when changing lanes. The hazard here is the blind spot beside a large vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding between two large vehicles and speeding up when one starts to move across”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy ở giữa hai xe tải, xe khách hoặc container.": "A motorbike between two trucks, coaches or container trucks.",
  "Đường có nhiều làn cùng chiều, phương tiện lớn di chuyển song song.":
    "A road with several lanes in the same direction and large vehicles moving side by side.",
  "Hai xe tải ở hai phía; một xe máy bị kẹp ở khe giữa; lái xe lớn hai bên.":
    "Two trucks on either side; a motorbike trapped in the gap; the drivers of the large vehicles on both sides.",
  "Giả định: Giờ cao điểm công nghiệp, tốc độ có thể không cao nhưng không gian ngang rất nhỏ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Industrial rush hour; speeds may not be high but the sideways space is very small. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Vạch chia làn và biển phân làn tại tuyến có bố trí; không có biển điểm mù riêng.":
    "Signs that may fit: Lane lines and lane signs where provided; there is no special sign for blind spots.",
  "Hai vùng mù chồng lên nhau làm xe máy không còn đường thoát; giảm tốc để ra khỏi khe hẹp an toàn, không tăng tốc chen giữa. Phương án an toàn đề xuất: Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "The two blind spots overlap and leave the motorbike no way out; slow down to leave the gap safely, and do not speed up to squeeze through. Suggested safe approach: Leave the gap by slowing down and making a safe distance; do not squeeze between two large vehicles.",
  "Xe máy đi vào vòng đỏ sát bên phải rơ-moóc container khi đầu kéo đỏ đến góc rẽ.":
    "A motorbike enters a red circle right beside the right side of the container trailer as the red tractor unit reaches the turn.",
  "Thân container che xe máy đang đi sát bên phải, ngay phía trong góc rẽ.":
    "The container body hides the motorbike riding close on the right, just inside the turn.",
  "Xe máy đi trong vòng đỏ chếch sau góc phải của ô tô xanh đang đi gần vạch chia làn.":
    "A motorbike rides inside a red circle diagonally behind the right corner of a blue car near the lane line.",
  "Xe máy ở góc sau phải dễ lọt khỏi tầm quan sát của tài xế khi ô tô sắp rẽ.":
    "A motorbike at the rear right corner easily falls out of the driver's view when the car is about to turn.",
  "Người đi xe đạp áp sát bên phải xe tải trắng ở góc giao lộ có dải cỏ.":
    "A cyclist is close to the right side of a white truck at a junction corner with a strip of grass.",
  "Hông xe tải che người đi xe đạp ở phía trong hướng rẽ phải.": "The side of the truck hides the cyclist on the inside of the right turn.",
  "Xe máy ở giữa hông xe buýt màu vàng và vỉa hè, phía trước có biển bến xe buýt.":
    "A motorbike between the side of a yellow bus and the pavement, with a bus stop sign ahead.",
  "Người đi xe máy lọt vào vùng mù bên phải khi xe buýt đang tấp vào bến.": "The rider falls into the blind spot on the right as the bus pulls in to the stop.",
  "Xe máy đi cạnh ô tô xanh đang áp sang, với một xe tải thùng ở phía trước làn trái.":
    "A motorbike beside a blue car moving across, with a box truck ahead in the left lane.",
  "Xe máy ở sát ô tô đang đổi làn nên tài xế khó theo dõi vị trí xe nhỏ.":
    "The motorbike is so close to the car changing lanes that the driver can hardly keep track of it.",
};
export default dict;
