// Từ điển Thoát Điểm Mù – nhóm 14 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người.":
    "A loaded truck goes down the ramp to a ferry landing and its body hides a pedestrian moving close beside it; the driver or vehicles behind may not see them.",
  "Xe tải xuống dốc cầu dẫn bến phà, thân xe che người đi bộ sát bên khỏi tài xế và các xe phía sau. Người đi sát đuôi hay hông xe tải nằm ở chỗ không ai nhìn thấy. Đứng ngoài lối xe chạy và chờ xe lên xuống xong theo hướng dẫn của nhân viên phà.":
    "A truck going down the ferry ramp hides a pedestrian close beside it from its driver and from the vehicles behind. Someone walking close to the back or side of the truck is where nobody can see them. Stand outside the vehicle path and wait until vehicles have finished getting on and off, following the ferry staff's directions.",
  "Đi bộ sát đuôi xe tải đang lên/xuống phà.": "Walking close behind a truck getting on or off the ferry.",
  "Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "Follow the ferry staff's directions; wait until motor vehicles have got on or off in order and stand outside the area where they move.",
  "Bạn đi bộ xuống phà cùng lúc với xe tải, sát hông phải của xe. Chỗ này là điểm mù, tài xế không thấy bạn. Vừa xuống tới sàn phà, xe đánh lái sang phải để vào hàng đỗ và ép trúng bạn.":
    "You walk down to the ferry at the same time as a truck, close to its right side. This is a blind spot and the driver cannot see you. As it reaches the deck, the truck steers right to join the parking row and hits you.",
  "Bạn đứng ở khu chờ trên bờ, cách xa lối xe chạy. Xe tải xuống phà trước và dừng hẳn. Nhân viên bến phà ra hiệu, bạn nhìn lại hai bên rồi mới đi bộ xuống, vào lối dành cho hành khách.":
    "You stand in the waiting area on shore, well away from the vehicle path. The truck goes down first and stops completely. The ferry staff signal, you look both ways again and only then walk down into the passenger lane.",
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ sát đuôi xe tải đang lên/xuống phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A loaded truck goes down the ramp to a ferry landing and its body hides a pedestrian moving close beside it; the driver or vehicles behind may not see them. The hazard here is the blind spot combined with crossing movements at a ferry landing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Walking close behind a truck getting on or off the ferry”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe tải xuống phà, người đi bộ đi sát cạnh bị thân xe che.": "A truck going down to the ferry; a pedestrian close beside it, hidden by its body.",
  "Dốc cầu dẫn bến phà, mặt đường hẹp, khu vực xếp hàng và hành khách.": "A ferry ramp with a narrow surface, a queuing area and passengers.",
  "Xe tải đang xuống dốc; hành khách đi bộ; nhân viên bến phà.": "A truck going down the ramp; passengers on foot; ferry staff.",
  "Giả định: Dồn đông theo chuyến phà, hành khách đi bộ xen lẫn xe hàng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Crowds with each ferry, passengers on foot mixed with goods vehicles. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.217 bến phà trên đường tiếp cận; biển nội quy và hiệu lệnh nhân viên.":
    "Signs that may fit: W.217 ferry landing on the approach road; rules signs and staff directions.",
  "Giữ hành lang người đi bộ tách khỏi xe tải trên dốc, tuân theo điều phối tại bến, không đi sát bên thân xe lớn. Phương án an toàn đề xuất: Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "Keep the pedestrian path separate from trucks on the ramp, follow the directions at the landing and do not walk close beside a large vehicle. Suggested safe approach: Follow the ferry staff's directions; wait until motor vehicles have got on or off in order and stand outside the area where they move.",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính.":
    "A motorbike goes from a ferry approach road onto a provincial road; vehicles queuing for the ferry or stalls block the view of main-road traffic.",
  "Hàng xe chờ phà và quầy bán hàng che tầm nhìn từ đường dẫn bến phà ra tỉnh lộ. Người đi xe máy ra không thấy xe trên đường chính, và xe đó cũng không thấy họ. Dừng ở mép đường, nhìn hai phía rồi nhường xe đường chính trước khi lên.":
    "The ferry queue and stalls block the view from the approach road to the provincial road. A rider coming out cannot see vehicles on the main road, and those vehicles cannot see them. Stop at the edge of the road, look both ways and give way to main-road traffic before going on.",
  "Xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát.": "A motorbike goes from the ferry landing straight onto the main road without looking.",
  "Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "Stop at the edge where you join, look both ways, give way to main-road traffic and go on when it is safe.",
  "Vừa rời bến phà, bạn chạy thẳng ra tỉnh lộ để rẽ phải. Hàng xe chờ phà và quầy bán hàng ở góc đường che hết phía bên trái. Ló ra khỏi quầy hàng mới thấy ô tô đang tới, cả hai đều phanh không kịp.":
    "Just off the ferry, you ride straight out to the provincial road to turn right. The ferry queue and a stall at the corner hide the whole left side. You see the approaching car only as you come out past the stall, and neither of you can brake in time.",
  "Tới gần tỉnh lộ, bạn giảm tốc, xi nhan phải và dừng trước vạch. Quầy hàng còn che bên trái nên bạn nhích lên từng chút tới mép đường, nhìn cả hai phía. Có ô tô đang tới, bạn nhường cho xe đi qua rồi mới rẽ phải.":
    "Near the provincial road, you slow down, signal right and stop before the line. The stall still blocks the left, so you edge forward to the side of the road and look both ways. A car is coming, so you let it pass and only then turn right.",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike goes from a ferry approach road onto a provincial road; vehicles queuing for the ferry or stalls block the view of main-road traffic. The hazard here is the blind spot combined with crossing movements at a ferry landing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike goes from the ferry landing straight onto the main road without looking”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy từ bến phà nhập tỉnh lộ, xe đường chính bị hàng chờ phà che.":
    "A motorbike joining a provincial road from a ferry landing; a main-road vehicle hidden by the ferry queue.",
  "Nút giao đường dẫn phà và tỉnh lộ, có hàng ô tô chờ sát lề.": "The junction of a ferry approach road and a provincial road, with cars queuing at the kerb.",
  "Xe máy rời phà; ô tô chờ phà; xe máy/ô tô trên tỉnh lộ.":
    "A motorbike leaving the ferry; cars waiting for the ferry; motorbikes or cars on the provincial road.",
  "Giả định: Đông từng đợt khi phà cập bến, ngoài thời điểm có thể rất thưa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Busy in waves when a ferry arrives, and possibly very quiet at other times. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.217 bến phà; W.208 hoặc R.122 ở đường phụ nếu có.":
    "Signs that may fit: W.217 ferry landing; W.208 or R.122 on the side road if present.",
  "Hàng xe chờ tạo màn che tĩnh, không thể dùng khoảng trống giữa hàng chờ để suy luận đường chính an toàn. Phương án an toàn đề xuất: Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "The queue forms a still screen; a gap in it does not tell you that the main road is safe. Suggested safe approach: Stop at the edge where you join, look both ways, give way to main-road traffic and go on when it is safe.",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần.":
    "A pedestrian moves between rows of vehicles and stops right in front of a tall vehicle about to get on or off the ferry; the driver may not see someone so close.",
  "Đầu ô tô cao che người đứng sát mũi xe khỏi tầm mắt tài xế. Trên phà chật, ô tô có thể bắt đầu chạy khi được lệnh mà tài xế không biết có người ngay trước xe. Đứng đúng chỗ dành cho hành khách theo hướng dẫn thuyền viên, tránh xa đầu và đuôi xe.":
    "The front of a tall vehicle hides someone standing right in front from the driver. On a crowded ferry the vehicle may start when told to, without the driver knowing someone is just ahead. Stand in the passenger area as the crew directs, well away from the front and back of vehicles.",
  "Đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà.": "Standing right in front of a vehicle about to move on the ferry.",
  "Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "Stay in the passenger area as the crew directs, away from the front and back of vehicles in use.",
  "Phà vừa cập bến, bạn rời lối hành khách, len qua giữa các xe rồi đứng ngay trước đầu xe tải để nhìn lên bờ. Đầu xe cao che mất bạn. Tới lượt lên bờ, tài xế cho xe chạy mà không biết có người đứng sát mũi xe.":
    "The ferry has just landed. You leave the passenger lane, squeeze between the vehicles and stand right in front of a truck to look at the shore. Its high front hides you. When it is its turn to go ashore, the driver sets off without knowing someone is standing right at the front.",
  "Bạn đứng ở lối dành cho hành khách, xa đầu và đuôi xe. Phà cập bến, nhân viên ra hiệu, người đi bộ lên bờ trước. Bạn đi hẳn về khu chờ, xe tải mới bắt đầu chạy lên.":
    "You stand in the passenger lane, away from the front and back of vehicles. The ferry lands, the staff signal and pedestrians go ashore first. Only when you have reached the waiting area does the truck start up the ramp.",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A pedestrian moves between rows of vehicles and stops right in front of a tall vehicle about to get on or off the ferry; the driver may not see someone so close. The hazard here is the blind spot combined with crossing movements at a ferry landing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Standing right in front of a vehicle about to move on the ferry”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ đứng sát đầu ô tô trên phà.": "A pedestrian standing right in front of a vehicle on a ferry.",
  "Sàn phà hoặc đường dẫn với hàng ô tô đỗ sát nhau, diện tích di chuyển hẹp.":
    "A ferry deck or ramp with rows of closely parked vehicles and little room to move.",
  "Ô tô SUV chuẩn bị tiến; hành khách đang đứng sát mũi; nhân viên điều phối.":
    "An SUV about to move forward; a passenger standing right at its front; staff directing traffic.",
  "Giả định: Mật độ người và xe đông vào lúc rời phà nhưng vận tốc xe rất thấp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Crowded with people and vehicles when leaving the ferry, but vehicle speeds are very low. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển nội quy trên phà và hướng dẫn nhân viên, không áp dụng tùy tiện biển đường bộ.":
    "Signs that may fit: Rules signs on the ferry and staff directions; do not use road signs at random.",
  "Trên phà có chuyển động mặt sàn và khoảng trống nhỏ; chỉ đứng ở vùng hành khách quy định, không len giữa hàng xe. Phương án an toàn đề xuất: Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "A ferry deck moves and the gaps are small; stand only in the marked passenger area and do not squeeze between rows of vehicles. Suggested safe approach: Stay in the passenger area as the crew directs, away from the front and back of vehicles in use.",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu.":
    "A small boat wants to cross where river channels meet, but the hull of a large cargo ship hides another vessel coming from behind it or from its far side.",
  "Thân tàu hàng lớn che ghe nhỏ khỏi các phương tiện đang tới từ phía sau hoặc bên kia tàu. Ghe cắt ngang trước mũi tàu thì không thấy phương tiện đó, còn tàu lớn cũng khó thấy ghe nhỏ sát mũi. Ghe cần giữ xa luồng tàu lớn, chờ tàu qua và nhìn hết các hướng rồi mới qua luồng theo quy tắc đường thủy.":
    "The hull of a large cargo ship hides a small boat from vessels coming from behind it or from its far side. If the boat cuts across the bow it cannot see them, and the ship can hardly see a small boat close to its bow. The boat should keep away from the ship's channel, wait for it to pass and look in every direction before crossing according to waterway rules.",
  "Ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn.": "A small boat cuts right across the bow of a large ship without checking the view.",
  "Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "Keep away from the large ship's channel and look in every direction vessels may come from; wait for a safe gap according to waterway rules.",
  "Ghe của bạn từ kênh nhánh ra sông, thấy tàu hàng còn cách một đoạn nên cắt ngang trước mũi tàu. Thân tàu cao che kín phía bên kia. Vừa qua khỏi mũi tàu thì gặp ghe máy đang vượt lên ở bên đó, ghe không dừng gấp được nên hai ghe đâm nhau.":
    "Your boat comes out of a side canal into the river, sees the cargo ship still some distance away and cuts across its bow. The high hull completely hides the other side. Just past the bow you meet a motorboat overtaking on that side; boats cannot stop suddenly, so the two collide.",
  "Bạn cho ghe chậm lại, chờ trong miệng kênh, không cắt trước mũi tàu lớn. Tàu hàng và chiếc ghe máy bị tàu che đều đi qua hết. Bạn nhìn cả hai phía thấy sông trống rồi mới cho ghe qua, ở phía sau tàu.":
    "You slow your boat and wait in the canal mouth instead of cutting across the bow of the large ship. The cargo ship and the motorboat it was hiding both pass. You look both ways, see the river is clear and only then cross behind the ship.",
  "Hành trình của ghe, tàu trên sông không thuộc Luật Trật tự, an toàn giao thông đường bộ. Cần đối chiếu pháp luật về giao thông đường thủy nội địa và quy định về luồng chạy; hiện chưa có văn bản này trong kho căn cứ.":
    "The movement of boats and ships on a river is not covered by the Law on Road Traffic Order and Safety. It must be checked against inland waterway traffic law and channel rules; those documents are not in our set of sources yet.",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu. Cơ chế nguy hiểm là che khuất tầm nhìn trên đường thủy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A small boat wants to cross where river channels meet, but the hull of a large cargo ship hides another vessel coming from behind it or from its far side. The hazard here is a blocked view on the waterway: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A small boat cuts right across the bow of a large ship without checking the view”. Noticing each other late leaves less time to look, give way or stop.",
  "Ghe nhỏ bị tàu hàng che tàu khác khi cắt luồng sông.": "A small boat crossing the channel while a cargo ship hides another vessel.",
  "Ngã ba sông hoặc tuyến vận tải thủy có tàu hàng lớn đi qua.": "A river junction or transport channel with a large cargo ship passing.",
  "Ghe hoặc xuồng nhỏ; tàu hàng phía trước; phương tiện thủy khác bị che.": "A small boat; a cargo ship ahead; another vessel hidden from view.",
  "Giả định: Luồng ít đến trung bình, nhưng ghe nhỏ khó nhận rõ qua tàu lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Little to medium traffic, but a small boat is hard to notice beside a large ship. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Hệ thống báo hiệu đường thủy nội địa tương ứng, KHÔNG gán biển đường bộ QCVN 41.":
    "Signs that may fit: The matching inland waterway signs; do NOT apply road signs from QCVN 41.",
  "Khác 100 tình huống đường bộ: phải tách quy tắc an toàn giao thông thủy nội địa, không đi vào phía khuất thân tàu lớn khi chưa quan sát được luồng. Phương án an toàn đề xuất: Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "Unlike the 100 road situations: inland waterway safety rules must be kept separate; do not go to the hidden side of a large ship until you can see the channel. Suggested safe approach: Keep away from the large ship's channel and look in every direction vessels may come from; wait for a safe gap according to waterway rules.",
  "Một hành khách đứng trong vòng đỏ ngay bên phải thùng xe tải lớn trên sàn phà, sát cabin xe.":
    "A passenger stands in a red circle right beside the right side of a large truck's cargo box on the ferry deck, close to its cab.",
  "Hành khách đi bộ lọt vào vùng mù của xe tải xuống phà.": "A passenger on foot falls into the blind spot of a truck going down to the ferry.",
  "Xe máy từ bến phà tới vạch dừng, ô tô xanh trên tỉnh lộ vừa ló ra sau thùng xe tải ở góc trái.":
    "A motorbike from the ferry landing reaches the stop line as a blue car on the provincial road appears from behind a truck's cargo box in the left corner.",
  "Ô tô trên tỉnh lộ ló ra sau xe tải ở lối ra bến phà.": "A car on the provincial road appears from behind a truck at the ferry exit.",
  "Hành khách đứng trong hình tròn đỏ ngay trước mũi xe tải đang chờ lên bờ từ sàn phà.":
    "A passenger stands in a red circle right in front of a truck waiting to go ashore from the deck.",
  "Hành khách đứng ngay trước đầu xe tải trên phà.": "A passenger stands right in front of a truck on the ferry.",
  "Hai ghe nhỏ màu nâu hội tụ gần mũi tàu lớn, một ghe vừa vượt lên từ phía bên kia thân tàu.":
    "Two small brown boats meet near the bow of a large ship, one having just come up from the far side of its hull.",
  "Ghe máy vừa xuất hiện từ phía bên kia tàu lớn.": "A motorboat has just appeared from the far side of the large ship.",
};
export default dict;
