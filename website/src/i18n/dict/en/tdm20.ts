// Từ điển Thoát Điểm Mù – nhóm 20 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ. Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên người đi xe máy không thấy tàu đang tới.":
    "The red lights are flashing, the bell is ringing and the barrier is coming down. Houses built right beside the level crossing block the view along the railway, so the rider cannot see the train coming.",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên không thấy tàu không có nghĩa là không có tàu. Đèn đỏ nhấp nháy, chuông kêu, cần chắn bắt đầu hạ là báo tàu sắp tới, mà tàu không thể dừng nhanh như xe. Dừng trước vạch, chờ tàu qua, đèn tắt và cần chắn mở hẳn mới đi.":
    "Houses built right beside the level crossing block the view along the railway, so not seeing a train does not mean there is none. Flashing red lights, a bell and a barrier starting to come down mean a train is about to arrive, and it cannot stop as quickly as a road vehicle. Stop before the line and go only when the train has passed, the lights are off and the barrier is fully open.",
  "Thấy đèn đỏ nhấp nháy, cần chắn đang hạ mà vẫn cố lách qua.": "Trying to slip through when the red lights are flashing and the barrier is coming down.",
  "Dừng trước vạch ngay khi đèn đỏ nhấp nháy, chuông kêu; theo hiệu lệnh của người gác chắn; tàu qua hết, cần chắn mở hẳn, nhìn hai phía rồi mới đi.":
    "Stop before the line as soon as the red lights flash and the bell rings; follow the crossing keeper's signals; go only when the whole train has passed, the barrier is fully open and you have looked both ways.",
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ xuống. Nhà hai bên che kín đường ray, bạn không thấy tàu nên tăng tốc lách qua dưới cần chắn. Người gác chắn chạy ra dang tay chặn, bạn phanh gấp và dừng ngay trước đường ray. Vừa dừng thì đoàn tàu lao qua. Không có người gác ngăn lại thì bạn đã bị tàu tông. Nhiều đường ngang dùng cần chắn tự động, không có ai ra ngăn.":
    "The red lights are flashing, the bell is ringing and the barrier is coming down. Houses on both sides hide the tracks; you see no train and speed up to slip under the barrier. The crossing keeper runs out with arms spread to block you, and you brake hard and stop right before the tracks. Just then the train rushes past. Without the keeper you would have been hit. Many level crossings have automatic barriers and no one there to stop you.",
  "Đèn đỏ vừa nhấp nháy, chuông vừa kêu là bạn giảm tốc và dừng hẳn trước vạch, dù chưa thấy tàu vì nhà che khuất. Cần chắn hạ xuống, người gác giơ cờ đỏ, đoàn tàu chạy qua. Khi tàu qua hết, đèn tắt, cần chắn mở hẳn, bạn nhìn cả hai phía rồi mới đi.":
    "As soon as the red lights flash and the bell rings, you slow down and stop completely before the line, even though you cannot see the train because of the houses. The barrier comes down, the keeper raises a red flag and the train goes past. When it has passed, the lights are off and the barrier is fully open, you look both ways and only then go.",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt; người đi xe máy chỉ thấy đoàn tàu khi đã tiến rất gần đường ray. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: qua đường ngang không rào chắn dù nhà che hướng tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Houses built right beside the level crossing block the view along the railway; the rider sees the train only when already very close to the tracks. The danger is the blocked view at the crossing: road users do not fully recognise the hazard or the gap ahead before reaching the conflict point. Mistake to prevent: going over a level crossing without a barrier although houses hide the direction of the train. Noticing late shortens the time to look, give way or stop.",
  "Xe máy/xe đạp điện qua đường ngang, tàu hỏa bị nhà cửa che.": "A motorbike or electric bike at a level crossing; a train hidden by houses.",
  "Đường khu dân cư cắt ngang đường sắt, có người gác, đèn, chuông và cần chắn; nhà xây sát hai bên.":
    "A residential road crossing a railway, with a keeper, lights, a bell and a barrier; houses built close on both sides.",
  "Xe máy tới đường ngang; đoàn tàu đang tới; người gác chắn; nhà che dọc đường ray.":
    "A motorbike arriving at the level crossing; an approaching train; a crossing keeper; houses hiding the tracks.",
  "Giả định: Ít phương tiện đường bộ nhưng tàu chạy có lịch riêng, không thể dựa vào đường vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Few road vehicles, but trains have their own timetable; an empty road is no guarantee. This is a suggested teaching scenario, not accident statistics.",
  "Biển W.210 “Giao nhau với đường sắt có rào chắn”, đèn đỏ nhấp nháy, chuông báo, cần chắn, vạch dừng xe.":
    'Sign W.210 "Level crossing with barrier", flashing red lights, a warning bell, a barrier and a stop line.',
  "Đường ngang có nơi do người gác đóng chắn, có nơi chắn tự động hạ. Nơi nào cũng vậy: đèn nháy, chuông kêu hoặc chắn đang hạ là phải dừng trước vạch, không cố lách qua.":
    "Some level crossings have barriers closed by a keeper, others have automatic ones. Everywhere the rule is the same: if the lights flash, the bell rings or the barrier is coming down, stop before the line and do not try to slip through.",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí.":
    "A truck waiting for a train ahead makes it hard for a motorbike behind to see the warning lights or barrier, so the rider may move up to the wrong place.",
  "Xe tải chờ tàu phía trước che đèn báo và chắn của đường ngang. Người đi xe máy phía sau không biết tín hiệu đang báo gì nên dễ tiến lên theo xe khác. Giữ khoảng cách để thấy đèn và vạch dừng, chỉ đi khi đã tự xác nhận đường ngang an toàn.":
    "The truck waiting ahead hides the warning lights and barrier of the level crossing. The rider behind does not know what the signals show and may simply follow other vehicles. Keep enough distance to see the lights and stop line, and go only when you have checked for yourself that the crossing is safe.",
  "Đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo.": "Following a truck over a level crossing without seeing the warning lights.",
  "Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "Keep enough distance to see the signals and stop line; do not follow the vehicle ahead until you have confirmed that the crossing is safe.",
  "Xe tải phía trước đang dừng, bạn không hiểu vì sao và sốt ruột. Thân xe tải che mất đèn đỏ đang nhấp nháy, cần chắn tự động đã hạ và cả phía tàu tới. Bạn vòng lên bên trái xe tải, đè lên vạch liền rồi lách qua đầu cần chắn. Qua khỏi đầu xe tải mới thấy tàu thì đã quá gần.":
    "The truck ahead has stopped; you do not understand why and become impatient. Its body hides the flashing red lights, the lowered automatic barrier and the direction the train is coming from. You go around its left side, cross the solid line and slip past the end of the barrier. Only beyond the front of the truck do you see the train, already too close.",
  "Xe tải dừng thì bạn cũng dừng, cách đuôi xe khoảng 7 mét và đứng chếch sang phải để nhìn thấy đèn báo. Đèn đỏ còn nhấp nháy, bạn đứng yên chờ. Tàu qua hết, đèn tắt, cần chắn mở, xe tải đi trước. Bạn lên tới vạch, tự nhìn hai phía rồi mới qua, không đi theo đuôi xe tải.":
    "When the truck stops, you stop too, about 7 metres behind it and slightly to the right so you can see the warning lights. While they are flashing you stay still. When the train has passed, the lights are off and the barrier is open, the truck goes first. You move up to the line, look both ways yourself and only then cross instead of just following the truck.",
  "Khoản 1 Điều 24 áp dụng khi đèn đỏ còn nhấp nháy, chuông kêu hoặc chắn chưa mở xong. Khi đèn đã tắt vẫn nên tự nhìn hai phía.":
    "Article 24, clause 1 applies while the red lights are flashing, the bell is ringing or the barrier has not fully opened. Even when the lights are off, you should still look both ways yourself.",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A truck waiting for a train ahead makes it hard for a motorbike behind to see the warning lights or barrier, so the rider may move up to the wrong place. The hazard here is a blocked view at a level crossing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Following a truck over a level crossing without seeing the warning lights”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy phía sau xe tải chờ đường ngang, đèn/chắn bị thân tải che.":
    "A motorbike behind a truck waiting at a level crossing, with the lights and barrier hidden by the truck.",
  "Đường ngang có tín hiệu, hàng xe chờ nhiều phương tiện.": "A level crossing with signals and a queue of waiting vehicles.",
  "Xe tải đỗ trước vạch; xe máy phía sau; đèn báo, cần chắn và tàu.":
    "A truck stopped before the line; a motorbike behind; warning lights, a barrier and a train.",
  "Giả định: Hàng chờ đông đúng giờ tàu tới; xe máy dễ tìm khe vượt lên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: A crowded queue when a train is due; motorbikes tend to look for a gap to get ahead. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.210/W.211 tùy dạng đường ngang, tín hiệu đèn và chắn thực tế.":
    "Signs that may fit: W.210/W.211 depending on the type of level crossing; the actual lights and barrier.",
  "Không vượt qua hàng xe chờ hoặc đi qua khi không nhìn thấy tín hiệu; đứng đúng vị trí chờ đến khi có hiệu lệnh cho phép. Phương án an toàn đề xuất: Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "Do not pass the waiting queue or cross when you cannot see the signals; wait in the correct place until you are allowed to go. Suggested safe approach: Keep enough distance to see the signals and stop line; do not follow the vehicle ahead until you have confirmed that the crossing is safe.",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên.":
    "A car or bus parked near a level crossing hides a pedestrian walking over the rails from vehicles coming from the side road.",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua ray, đối với xe tới từ đường bên. Đi sát xe lớn thì gặp người đi bộ ở khoảng cách rất gần. Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ.":
    "A car or bus parked near a level crossing hides a pedestrian walking over the rails from vehicles coming from the side road. Someone passing close to the large vehicle meets the pedestrian at a very short distance. Slow down, do not overtake, stop at the line and give way to pedestrians.",
  "Đi sát xe lớn che người đi bộ tại khu vực ray tàu.": "Passing close to a large vehicle that hides a pedestrian in the railway area.",
  "Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "Slow down, do not overtake, stop at the line and give way to pedestrians crossing correctly; watch the level crossing signals.",
  "Bạn từ đường bên rẽ phải vào đường có đường sắt cắt ngang. Xe buýt đang dừng trước vạch, bạn tưởng xe đậu nên vượt sát bên trái, đè lên vạch liền. Thân xe buýt che người đi bộ đang qua đường ngay trước đầu xe. Bạn vừa lên tới đầu xe buýt thì người đó bước ra, phanh không kịp.":
    "You turn right from a side road into a road crossed by a railway. A bus has stopped before the line; you think it is parked and pass close on its left, crossing the solid line. The bus hides a pedestrian crossing right in front of it. Just as you reach the front of the bus the person steps out and you cannot brake in time.",
  "Thấy xe buýt dừng trước đường ray, bạn dừng lại phía sau, không vượt. Người đi bộ qua hết, xe buýt đi rồi bạn mới lên tới vạch dừng. Đèn báo tắt, cần chắn đang mở nhưng bạn vẫn dừng hẳn, nhìn cả hai phía đường ray, không có tàu và không có người qua đường mới đi tiếp.":
    "Seeing the bus stopped before the tracks, you stop behind it and do not overtake. When the pedestrian has crossed and the bus has gone, you move up to the stop line. The warning lights are off and the barrier is opening, but you still stop completely and look both ways along the tracks; only when there is no train and no one crossing do you continue.",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe lớn che người đi bộ tại khu vực ray tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car or bus parked near a level crossing hides a pedestrian walking over the rails from vehicles coming from the side road. The hazard here is a blocked view at a level crossing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Passing close to a large vehicle that hides a pedestrian in the railway area”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/ô tô đi gần ray, người đi bộ bị ô tô đỗ che.": "A motorbike or car near the rails, with a pedestrian hidden by a parked car.",
  "Đường khu dân cư cắt ngang đường sắt có rào chắn, có xe lớn dừng gần lối qua.":
    "A residential road crossing a railway with a barrier, and a large vehicle stopped near the crossing.",
  "Ô tô/xe buýt đứng gần đường ray; người đi bộ; xe máy đi ngang.": "A car or bus standing near the tracks; a pedestrian; a passing motorbike.",
  "Giả định: Trung bình tại khu dân cư có đường ray cắt qua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium in a residential area crossed by a railway. This is a suggested teaching scenario, not accident statistics.",
  "Cả người đi bộ và xe đường bộ cần quan sát từ vị trí trống, không đi sát đầu hoặc đuôi xe lớn ở lối qua ray. Phương án an toàn đề xuất: Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "Both pedestrians and drivers need to look from a clear position; do not go close to the front or rear of a large vehicle at the way over the rails. Suggested safe approach: Slow down, do not overtake, stop at the line and give way to pedestrians crossing correctly; watch the level crossing signals.",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn.":
    "At a level crossing with several tracks, a train that has just passed hides another coming from the opposite direction; people crossing may think it is already safe.",
  "Ở đường ngang nhiều ray, đoàn tàu thứ nhất che đoàn tàu thứ hai đang chạy ngược hướng trên ray bên cạnh. Tàu thứ nhất vừa qua, đường trông như trống trong khi tàu thứ hai sắp tới. Tiếp tục đứng chờ, nhìn lại tất cả các ray và chỉ qua khi tín hiệu cho phép.":
    "At a level crossing with several tracks, the first train hides a second one running the other way on the next track. Just after the first has passed the way looks clear, but the second is about to arrive. Keep waiting, look at all the tracks again and cross only when the signals allow it.",
  "Vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai.": "Crossing the second track as soon as the first train has passed.",
  "Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "Stay stopped and watch all the tracks; go only when the whole crossing is safe and the signals allow it.",
  "Đường ngang có hai đường ray, cần chắn đang đóng, đèn đỏ còn nhấp nháy. Đuôi tàu thứ nhất vừa đi qua là bạn chạy vội sang. Đoàn tàu đó vẫn đang che đường ray phía bên kia. Khi nó dạt ra thì tàu thứ hai chạy ngược chiều đã tới ngay trước mặt.":
    "The level crossing has two tracks; the barrier is closed and the red lights are still flashing. As soon as the rear of the first train has passed, you hurry across. That train is still hiding the far track. When it moves away, a second train from the opposite direction is right in front of you.",
  "Tàu thứ nhất qua rồi nhưng đèn đỏ còn nhấp nháy, cần chắn chưa mở, nên bạn vẫn đứng sau vạch. Quả nhiên còn tàu thứ hai chạy trên đường ray bên kia. Khi cả hai tàu đã qua, đèn tắt và cần chắn mở, bạn nhìn hai phía cả hai đường ray rồi mới đi bộ sang.":
    "The first train has passed, but the red lights are still flashing and the barrier has not opened, so you stay behind the line. Sure enough, a second train runs on the far track. When both have passed, the lights are off and the barrier is open, you look both ways along both tracks and only then walk across.",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "At a level crossing with several tracks, a train that has just passed hides another coming from the opposite direction; people crossing may think it is already safe. The hazard here is a blocked view at a level crossing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Crossing the second track as soon as the first train has passed”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ/xe máy qua đường ngang nhiều đường ray gặp tàu thứ hai.":
    "A pedestrian or motorbike meeting a second train at a level crossing with several tracks.",
  "Đường ngang có từ hai tuyến ray hoạt động, tầm nhìn bị đoàn tàu vừa đi qua.":
    "A level crossing with two or more tracks in use, the view blocked by a train that has just passed.",
  "Đoàn tàu thứ nhất vừa qua; tàu thứ hai từ hướng khác; người muốn qua.":
    "A first train that has just passed; a second from another direction; a person who wants to cross.",
  "Giả định: Không phụ thuộc mật độ đường bộ; tàu thứ hai có thể xuất hiện ngay sau tàu trước. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Does not depend on road traffic; a second train may appear right after the first. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Đèn, chuông, cần chắn và biển đường ngang nhiều đường ray theo hiện trường.":
    "Signs that may fit: Lights, a bell, a barrier and signs for a level crossing with several tracks, according to the site.",
  "Thấy tàu thứ nhất đã khuất không có nghĩa được qua; chỉ qua khi tín hiệu cho phép và bảo đảm tất cả đường ray đều an toàn. Phương án an toàn đề xuất: Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "The first train being out of sight does not mean you may cross; cross only when the signals allow it and you are sure all the tracks are safe. Suggested safe approach: Stay stopped and watch all the tracks; go only when the whole crossing is safe and the signals allow it.",
  "Người gác chắn áo xanh dang tay cầm cờ đỏ chặn xe máy trước đường ray, đèn đỏ sáng, cần chắn đang hạ, tàu xanh sắp tới.":
    "A crossing keeper in blue spreads both arms, holding a red flag, to block a motorbike before the tracks; the red lights are on, the barrier is coming down and a blue train is about to arrive.",
  "Lách qua lúc cần chắn đang hạ, người gác phải chạy ra ngăn khi tàu đã tới gần.":
    "Slipping through as the barrier comes down: the keeper has to run out to stop the rider when the train is already near.",
  "Tàu hỏa đỏ tới đường ngang từ phía xe tải đang dừng chờ, xe máy đã lên gần thanh chắn.":
    "A red train reaches the level crossing from the side where a truck is waiting; the motorbike has moved up close to the barrier.",
  "Xe tải dừng che hướng tàu đỏ đang tiến đến.": "The stopped truck hides the direction from which the red train is coming.",
  "Từ tay lái thấy người đi bộ vừa lộ ra cạnh đầu xe buýt vàng trên vạch trắng, trước cần chắn đường sắt đang mở.":
    "From the handlebars, a pedestrian has just appeared beside the front of a yellow bus on the white lines, before the railway barrier, which is opening.",
  "Người đi bộ xuất hiện từ trước đầu xe buýt vàng.": "A pedestrian appears from in front of a yellow bus.",
  "Người đi bộ đứng ở lối qua hai đường ray khi đầu máy đỏ thứ hai ló ra bên cạnh đoàn tàu trắng xanh.":
    "A pedestrian stands at the way across two tracks as a second, red locomotive appears beside a white and blue train.",
  "Đoàn tàu trắng xanh vừa qua, đầu máy đỏ xuất hiện trên đường ray bên cạnh.":
    "The white and blue train has just passed when a red locomotive appears on the next track.",
};
export default dict;
