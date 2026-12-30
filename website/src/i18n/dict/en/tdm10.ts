// Từ điển Thoát Điểm Mù – nhóm 10 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn.":
    "When a car changes direction, the A-pillar between the windscreen and the side window can hide a pedestrian for a while; if the driver does not move their viewpoint they will notice too late.",
  "Cột A, phần khung giữa kính trước và kính bên, đủ rộng để che một người đi bộ khi ô tô đang rẽ. Người đi bộ và cột A cùng dịch chuyển nên họ có thể bị che suốt vài giây. Nghiêng đầu nhìn quanh cột A và giảm tốc giúp tài xế thấy người qua đường kịp nhường.":
    "The A-pillar, the part of the frame between the windscreen and the side window, is wide enough to hide a pedestrian when the car is turning. The pedestrian and the A-pillar move together, so the person can stay hidden for several seconds. Leaning to look around the A-pillar and slowing down let the driver see the person crossing in time to give way.",
  "Chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A.": "Only looking straight ahead when turning and missing a pedestrian behind the A-pillar.",
  "Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "Move your viewpoint safely to check both sides of the A-pillar; slow down and give way to people crossing.",
  "Bạn rẽ trái, mắt chỉ nhìn thẳng theo hướng đầu xe. Cột A – thanh đứng giữa kính trước và kính cửa – che đúng người đang đi trên vạch. Xe và người tiến cùng nhịp nên người nằm mãi sau cột A, bạn không hề thấy. Tới sát người mới ló ra khỏi cột thì đã không còn kịp phanh.":
    "You turn left with your eyes only on the direction the car is pointing. The A-pillar – the upright between the windscreen and the door window – hides exactly the person on the crossing. The car and the person move at the same pace, so they stay behind the A-pillar and you never see them. By the time they come out from behind it, it is too late to brake.",
  "Vừa rẽ chậm, bạn vừa nghiêng người nhìn cả hai phía cột A nên thấy người đang sang đường. Bạn dừng trước vạch, chờ người đi qua hẳn đầu xe rồi mới đi tiếp.":
    "While turning slowly, you lean to look on both sides of the A-pillar, so you see the person crossing. You stop before the crossing, wait until they have passed the front of the car completely and only then continue.",
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn. Cơ chế nguy hiểm là điểm mù cột a: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "When a car changes direction, the A-pillar between the windscreen and the side window can hide a pedestrian for a while; if the driver does not move their viewpoint they will notice too late. The hazard here is the A-pillar blind spot: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Only looking straight ahead when turning and missing a pedestrian behind the A-pillar”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô rẽ; người đi bộ hoặc người đạp xe đi vào vùng cột A.": "A turning car; a pedestrian or cyclist entering the A-pillar area.",
  "Đường phố có giao lộ và vạch qua đường, ô tô đang rẽ trái hoặc phải.":
    "A street with a junction and a pedestrian crossing, with a car turning left or right.",
  "Ô tô có cột A kính trước; người đi bộ tại lối sang; người điều khiển ô tô.":
    "A car with a windscreen A-pillar; a pedestrian at the crossing; the car driver.",
  "Giả định: Trung bình, ngay cả một người đi bộ cũng có thể khuất đúng khoảnh khắc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium; even a single pedestrian can be hidden at exactly the wrong moment. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.224, I.423 và vạch sang đường ở nơi được bố trí; không phải biển cột A.":
    "Signs that may fit: W.224, I.423 and a pedestrian crossing where provided; there is no A-pillar sign.",
  "Cột A di chuyển theo góc quay xe, có thể che liên tục một người cùng vận tốc tương đối; người lái cần dịch góc nhìn kiểm tra. Phương án an toàn đề xuất: Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "The A-pillar moves with the turning angle of the car and can keep hiding someone moving at a matching speed; the driver must move their viewpoint to check. Suggested safe approach: Move your viewpoint safely to check both sides of the A-pillar; slow down and give way to people crossing.",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng.":
    "Luggage piled high or bulky items cover the rear window, limiting the driver's view behind when reversing or changing direction.",
  "Hành lý chất cao che kín kính sau, nên gương trong xe chỉ còn thấy đồ đạc. Khi lùi hay chuyển hướng, tài xế không thấy người và xe phía sau. Xếp lại hành lý cho thoáng kính, dùng gương hai bên và nhờ người hỗ trợ khi lùi thì phía sau không còn là vùng mù.":
    "Luggage piled high covers the rear window, so the inside mirror shows only bags. When reversing or changing direction, the driver cannot see people and vehicles behind. Rearrange the luggage to clear the window, use both side mirrors and ask for help when reversing, and the area behind is no longer a blind spot.",
  "Chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường.": "Piling luggage over the whole rear window and then driving as usual.",
  "Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "Rearrange the luggage to keep your view; check the mirrors, look around and get help when reversing if needed.",
  "Nhà bạn đi chơi xa, ghé trạm dừng nghỉ. Vali chất kín kính sau nên gương giữa chỉ thấy vali, vậy mà bạn không nhìn kỹ hai gương ngoài, cứ lùi ngay vào ô đỗ. Một người từ nhà hàng đi ra, vòng sau đuôi xe để tới xe của mình. Bạn không hề thấy, đuôi xe chạm vào người đó.":
    "Your family is on a long trip and stops at a rest area. Suitcases cover the rear window, so the inside mirror shows only suitcases, yet you do not look carefully in the two outside mirrors and reverse straight into the parking space. Someone comes out of the restaurant and walks behind your car to reach their own. You do not see them at all and the back of the car touches them.",
  "Trước chuyến đi, vali đã được xếp thấp hơn mép kính nên bạn nhìn được phía sau. Bạn nhìn đủ các gương và kính sau rồi mới lùi thật chậm. Thấy người đang vòng sau đuôi xe, bạn dừng lại nhường; người đó tới xe của mình rồi, bạn mới lùi tiếp vào ô.":
    "Before the trip the suitcases were packed lower than the edge of the window, so you can see behind. You check all the mirrors and the rear window and only then reverse very slowly. You see someone walking behind the car, stop and give way; when they have reached their own car you continue reversing into the space.",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng. Cơ chế nguy hiểm là giới hạn quan sát kính sau: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Luggage piled high or bulky items cover the rear window, limiting the driver's view behind when reversing or changing direction. The hazard here is the limited view through the rear window: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Piling luggage over the whole rear window and then driving as usual”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô chất đầy hành lý phía sau, người/xe nằm sau xe khi lùi.": "A car full of luggage in the back; a person or vehicle behind it when reversing.",
  "Bãi đỗ, đường nội bộ hoặc trước cổng nhà nơi ô tô chuẩn bị lùi.": "A car park, internal road or the front of a house where a car is about to reverse.",
  "Ô tô có hành lý che kín kính sau; người đi bộ/xe đạp phía sau.": "A car with luggage covering the rear window; a pedestrian or bicycle behind it.",
  "Giả định: Lưu lượng thấp, nguy hiểm khi lùi tại nơi có người qua lại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Little traffic; dangerous when reversing where people pass. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Không cần biển đường bộ; nội quy bãi đỗ nếu có.": "Signs that may fit: No road sign is needed; car park rules if there are any.",
  "Không được chất hành lý cản kính hậu; trước thao tác lùi cần dọn tầm nhìn, kiểm tra trực tiếp khu vực sau xe. Phương án an toàn đề xuất: Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "Do not pile luggage over the rear window; before reversing, clear your view and check the area behind the car in person. Suggested safe approach: Rearrange the luggage to keep your view; check the mirrors, look around and get help when reversing if needed.",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn.":
    "The motorbike's mirrors are set so that they show only the rider's shoulder or point too far away, leaving part of the view missing when changing lanes.",
  "Gương lệch chỉ thấy vai người lái hoặc nhìn quá xa, bỏ trống đúng khoảng phía sau có xe đang vượt. Người lái nhìn gương thấy trống nên chuyển làn. Chỉnh gương trước khi đi và ngoảnh đầu kiểm tra trước khi chuyển làn thì xe đang vượt hiện ra kịp.":
    "A badly set mirror shows only the rider's shoulder or something too far away, and leaves out exactly the area behind where a vehicle is passing. The rider sees an empty mirror and changes lanes. Set the mirrors before riding and look over your shoulder before changing lanes, and the passing vehicle appears in time.",
  "Để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn.": "Leaving motorbike mirrors badly set and changing lanes after only looking at the mirror.",
  "Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "Set the mirrors before the trip; look ahead, behind and into the blind spot, signal, and change direction when it is safe.",
  "Gương trái lệch ra ngoài, chỉ thấy nhà bên đường. Tới sau xe đạp chạy chậm, bạn liếc gương thấy trống nên xi nhan rồi sang làn ngay. Ô tô đang chạy tới ở làn bên trái – bạn sang đúng trước đầu xe.":
    "The left mirror points outward and shows only houses beside the road. Coming up behind a slow bicycle, you glance at the mirror, see nothing, signal and change lanes at once. A car is coming up in the left lane – you move right in front of it.",
  "Trước khi đi, bạn chỉnh gương cho thấy làn đường phía sau. Tới sau xe đạp, nhìn gương thấy ô tô đang tới nên bạn giảm tốc, chờ ô tô qua. Quay đầu nhìn lại chỗ gương không thấy, xi nhan, rồi mới sang làn vượt xe đạp.":
    "Before leaving, you set the mirror to show the lane behind. Coming up behind the bicycle, you see a car approaching in the mirror, so you slow down and let it pass. You look over your shoulder at the area the mirror does not show, signal and only then change lanes to pass the bicycle.",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn. Cơ chế nguy hiểm là gương chỉnh sai / góc mù: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "The motorbike's mirrors are set so that they show only the rider's shoulder or point too far away, leaving part of the view missing when changing lanes. The hazard here is badly adjusted mirrors and the blind spot they leave: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Leaving motorbike mirrors badly set and changing lanes after only looking at the mirror”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy có gương hậu chỉnh sai, bỏ sót ô tô đang vượt.": "A motorbike with badly set mirrors, missing a car that is passing.",
  "Đường nhiều làn cùng chiều, xe máy dự định đổi vị trí làn.": "A road with several lanes in the same direction where a motorbike wants to change lanes.",
  "Xe máy người chơi; ô tô từ phía sau bên trái; gương chiếu hậu lệch góc.":
    "The player's motorbike; a car from behind on the left; a mirror set at the wrong angle.",
  "Giả định: Trung bình, ô tô phía sau đi nhanh hơn xe máy. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium, with the car behind going faster than the motorbike. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Vạch phân làn và P.127 theo tuyến; không có biển cảnh báo gương chỉnh sai.":
    "Signs that may fit: Lane lines and P.127 according to the road; there is no sign warning about badly set mirrors.",
  "Bài kiểm tra đúng sai về góc gương và ngoảnh kiểm tra; gương chỉ thấy vai người lái không phản ánh đủ vùng đường phía sau. Phương án an toàn đề xuất: Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "A right-or-wrong exercise on mirror angles and looking over the shoulder; a mirror that shows only the rider's shoulder does not show enough of the road behind. Suggested safe approach: Set the mirrors before the trip; look ahead, behind and into the blind spot, signal, and change direction when it is safe.",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển.":
    "Goods tied high or wide on a motorbike block the mirrors and the rider's view.",
  "Hàng buộc cao, rộng che gương chiếu hậu và một phần tầm nhìn hai bên của người lái. Người khác cũng khó thấy đèn xi nhan của xe. Sắp xếp, buộc lại hàng cho gọn trước khi chạy thì người lái nhìn được và người khác thấy được tín hiệu.":
    "Goods tied high and wide cover the mirrors and part of the rider's view to both sides. Others also find it hard to see the motorbike's turn signals. Arrange and tie the goods neatly before riding, so the rider can see and others can see the signals.",
  "Chở hàng che mắt người lái hoặc che gương, đèn tín hiệu.": "Carrying goods that block the rider's view or cover the mirrors and lights.",
  "Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "Arrange and secure the goods again so they do not block the view or lights or upset the balance; do not set off until it is safe.",
  "Kiện hàng buộc cao quá đầu, rộng ra hai bên, che kín cả hai gương và đèn phía sau. Bạn bật xi nhan rồi cho xe rời lề đường luôn. Bạn không thấy xe máy đang chạy tới phía sau, người đi xe đó cũng không thấy xi nhan của bạn nên phanh không kịp.":
    "The load is tied higher than your head and sticks out on both sides, completely covering both mirrors and the rear lights. You signal and leave the kerb at once. You do not see the motorbike coming up behind, and its rider cannot see your signal, so they cannot brake in time.",
  "Trước khi đi, bạn xếp lại hàng cho gọn và buộc chắc: hai gương thoáng, đèn sau không bị che. Lên xe, bạn bật xi nhan, nhìn gương rồi quay đầu nhìn phía sau, thấy xe máy đang tới nên chờ xe đó qua hẳn mới từ từ ra làn.":
    "Before leaving, you repack the goods neatly and tie them firmly: both mirrors are clear and the rear lights are not covered. You signal, check the mirrors and look over your shoulder, see a motorbike coming, wait until it has passed completely and only then slowly pull out.",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển. Cơ chế nguy hiểm là hàng hóa che tầm nhìn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chở hàng che mắt người lái hoặc che gương, đèn tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Goods tied high or wide on a motorbike block the mirrors and the rider's view. The hazard here is a view blocked by cargo: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Carrying goods that block the rider's view or cover the mirrors and lights”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy chở hàng cồng kềnh; xe chạy phía sau khó được quan sát.": "A motorbike carrying bulky goods; the vehicle behind it is hard to see.",
  "Đường dân sinh hoặc tuyến giao hàng có xe hai bánh chở kiện hàng rộng.": "A local road or delivery route with two-wheelers carrying wide packages.",
  "Xe máy chở thùng hàng cao/rộng; ô tô hoặc xe máy đi phía sau.": "A motorbike carrying a tall or wide load; a car or motorbike behind it.",
  "Giả định: Giờ giao hàng mật độ trung bình, khó nhìn gương ngay khi xe còn đi thẳng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Medium traffic at delivery times; the mirrors are hard to use even when riding straight ahead. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển hạn chế tải trọng/kích thước nếu có; trọng tâm là xếp hàng an toàn.":
    "Signs that may fit: Weight or size limit signs if present; the main point is loading safely.",
  "Hàng buộc cao che gương và cản điều khiển; chỉnh lại cách chở hoặc từ chối hành trình khi không bảo đảm tầm nhìn. Phương án an toàn đề xuất: Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "A load tied high covers the mirrors and affects handling; change how it is carried, or refuse the trip if a clear view cannot be ensured. Suggested safe approach: Arrange and secure the goods again so they do not block the view or lights or upset the balance; do not set off until it is safe.",
  "Từ ghế lái nhìn ra, cột dọc kính chắn gần hết người áo xanh trên vạch qua đường.":
    "Seen from the driver's seat, the upright beside the windscreen hides almost all of a person in a blue shirt on the crossing.",
  "Cột A chắn đúng phần kính mà tài xế cần nhìn qua để thấy người đi bộ khi rẽ.":
    "The A-pillar covers exactly the part of the view the driver needs in order to see a pedestrian when turning.",
  "Ba kiện hành lý lấp kính hậu ô tô xanh, một người áo xanh đang đứng phía sau xe.":
    "Three pieces of luggage cover the rear window of a blue car, with a person in a blue shirt standing behind it.",
  "Hành lý che kín kính hậu nên tài xế khó thấy người đi bộ phía sau.":
    "Luggage covers the rear window completely, so the driver can hardly see a pedestrian behind.",
  "Góc nhìn từ xe máy với hai gương hậu và một khung nhìn trên cao cho thấy ô tô xanh đang vượt từ phía sau.":
    "A view from the motorbike with its two mirrors, and an overhead inset showing a blue car passing from behind.",
  "Ô tô xanh đang vượt, hiện trong khung nhìn trên cao và nằm ngoài phần đường thấy trong gương xe máy.":
    "The passing blue car appears in the overhead inset, outside the part of the road seen in the motorbike's mirrors.",
  "Xe máy chở nhiều thùng giấy sát lề, ngay phía sau là một xe máy khác trong vòng đỏ.":
    "A motorbike carrying many cardboard boxes near the kerb, with another motorbike right behind it inside a red circle.",
  "Hàng buộc cao phía sau làm người lái khó thấy xe máy từ phía sau đi lên.":
    "Goods tied high at the back make it hard for the rider to see a motorbike coming up from behind.",
};
export default dict;
