// Từ điển Thoát Điểm Mù – nhóm 25 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao.":
    "Containers stacked high hide both directions at a T-junction inside a port; a tractor unit and a yard vehicle see each other only when close to the crossing point.",
  "Container xếp chồng cao che cả hai hướng tại ngã ba trong bãi cảng. Xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi đã sát điểm giao, trong khi cả hai đều cần quãng dài để dừng. Đi thật chậm, theo biển báo nội bộ và kiểm tra giao cắt trước khi qua.":
    "High stacks of containers hide both directions at a T-junction in the port yard. The tractor unit and yard vehicle see each other only when close to the crossing point, yet both need a long distance to stop. Go very slowly, follow the internal signs and check the junction before crossing.",
  "Đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn.":
    "Going through an internal T-junction in a container yard while the cargo stacks block the view.",
  "Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "Slow down to a very low speed, follow the internal roads and warning signs, and check the junction before crossing.",
  "Bạn lái xe đầu kéo trong bãi cảng, giữ nguyên tốc độ khi tới ngã ba. Container xếp cao ở góc che kín đường nhánh bên phải. Xe phục vụ bãi từ đó đi ra, hai bên chỉ thấy nhau khi đã sát điểm giao, xe đầu kéo nặng không dừng kịp.":
    "You drive a tractor unit in a port yard and keep the same speed as you reach a T-junction. Containers stacked high at the corner completely hide the side road on the right. A yard vehicle comes out of it; you see each other only when close to the crossing point, and the heavy tractor unit cannot stop in time.",
  "Gặp biển báo đường giao nhau, bạn giảm tốc rất thấp và bấm còi. Bạn dừng trước ngã ba, thấy xe phục vụ bãi đi ra từ bên phải nên nhường. Xe đó qua rồi, bạn nhìn lại hai phía, thấy trống mới đi chậm qua.":
    "Seeing the junction sign, you slow down to a very low speed and sound the horn. You stop before the T-junction, see a yard vehicle coming from the right and give way. When it has passed, you look both ways again and go slowly across only when it is clear.",
  "Đây là đường nội bộ (cảng, nhà máy): Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của khu vực.":
    "This is an internal road (port, factory): whether the Law on Road Traffic Order and Safety applies still has to be checked, together with the rules of the site.",
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Containers stacked high hide both directions at a T-junction inside a port; a tractor unit and a yard vehicle see each other only when close to the crossing point. The hazard here is the blind spot in a container yard: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Going through an internal T-junction in a container yard while the cargo stacks block the view”. Noticing each other late leaves less time to look, give way or stop.",
  "Đầu kéo và xe nội bộ bị các khối container che tại ngã ba cảng.":
    "A tractor unit and an internal vehicle hidden from each other by containers at a port T-junction.",
  "Ngã ba trong bãi container, hàng container xếp cao sát góc giao.": "A T-junction in a container yard, with containers stacked high right at the corner.",
  "Đầu kéo container; xe phục vụ bãi; container xếp chồng.": "A container tractor unit; a yard vehicle; stacked containers.",
  "Giả định: Lưu lượng thiết bị liên tục theo ca xếp dỡ, tốc độ hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Equipment moves constantly during loading shifts, at limited speed. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển tốc độ và ưu tiên nội bộ cảng, gương cầu nếu có; không tự gán biển công cộng.":
    "Signs that may fit: The port's own speed and priority signs, convex mirrors if present; do not add public road signs yourself.",
  "Chỉ huấn luyện trong bối cảnh khu vực hạn chế, người đi bộ quan sát mô phỏng chứ không tự vào cảng; giảm tốc, tuân theo điều phối. Phương án an toàn đề xuất: Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "This is training in the setting of a restricted area only; pedestrians watch the simulation and must not enter a port themselves; slow down and follow the traffic controller. Suggested safe approach: Slow down to a very low speed, follow the internal roads and warning signs, and check the junction before crossing.",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên.":
    "A forklift or reach stacker moves among the containers; the load, cabin pillars and large body hide a pedestrian or small service vehicle close beside it.",
  "Kiện hàng, cột cabin và thân máy của xe nâng container che người đi bộ hay xe nhỏ ngay sát bên. Người điều khiển ngồi cao nên vùng sát thân máy gần như không nhìn thấy. Người đi bộ không bước vào vùng xe nâng làm việc, đi đúng lối dành riêng và liên lạc với người điều khiển khi cần.":
    "The load, cabin pillars and body of a container handler hide a pedestrian or small vehicle right beside it. The operator sits high, so the area close to the machine is almost invisible. Pedestrians must not step into its working area, should use the walkway provided and contact the operator when needed.",
  "Đi bộ vào vùng mù thân xe nâng container đang làm việc.": "Walking into the blind spot beside a container handler at work.",
  "Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "Do not enter the area where the handler works; use the walkway provided, follow the warnings and contact the operator when needed.",
  "Bạn thấy xe nâng đang chạy tới nhưng nghĩ người lái cũng thấy mình, nên rời lối đi bộ, đi tắt chéo sang văn phòng bãi. Thùng container đang nâng nằm ngang trước mũi che kín người lái. Bạn đi vào đúng chỗ không ai nhìn thấy.":
    "You see the container handler coming but think its driver can see you too, so you leave the walkway and cut diagonally across to the yard office. The container it is lifting lies across the front and completely blocks the driver's view. You walk into exactly the place no one can see.",
  "Bạn đi hết lối đi bộ tới vạch sang ngang, dừng lại và gọi bộ đàm báo người lái xe nâng. Bạn chờ xe nâng qua hẳn, nhìn hai phía rồi mới đi trong vạch sang văn phòng bãi.":
    "You follow the walkway to the crossing, stop and call the operator by radio. You wait until the container handler has passed completely, look both ways and only then walk along the crossing to the yard office.",
  "Khu vực xe nâng, thiết bị cảng: chưa xác định được điều luật đường bộ phù hợp. Cần đối chiếu quy tắc an toàn của cảng và chuyên gia.":
    "Container handlers and port equipment: no suitable road law article has been identified. The port's safety rules need to be checked with experts.",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên. Cơ chế nguy hiểm là điểm mù xe nâng chuyên dụng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ vào vùng mù thân xe nâng container đang làm việc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A forklift or reach stacker moves among the containers; the load, cabin pillars and large body hide a pedestrian or small service vehicle close beside it. The hazard here is the blind spot of a container handler: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Walking into the blind spot beside a container handler at work”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ hoặc xe chuyên dụng nhỏ sát xe nâng container.": "A pedestrian or small service vehicle close beside a container handler.",
  "Bãi xếp container có reach stacker nâng kiện hàng cao.": "A container storage yard where a reach stacker lifts high loads.",
  "Xe nâng container lớn; người đi bộ hoặc xe kỹ thuật bên cạnh; chồng container.":
    "A large container handler; a pedestrian or service vehicle beside it; stacks of containers.",
  "Giả định: Lưu lượng hoạt động máy cao trong ca bốc xếp, người đi bộ phải bị hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Machine activity is high during loading shifts, so pedestrian access must be limited. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển an toàn lao động, lối đi bộ cấm vào vùng máy hoạt động; không áp dụng biển đường phố.":
    "Signs that may fit: Workplace safety signs and walkways barred from the machine area; street signs do not apply.",
  "Cột cabin, khối container và tầm với nâng tạo nhiều vùng mù; phải giữ vùng cách ly an toàn quanh máy nâng. Phương án an toàn đề xuất: Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "The cabin pillars, container and lifting reach create many blind spots; keep a safe exclusion zone around the machine. Suggested safe approach: Do not enter the area where the handler works; use the walkway provided, follow the warnings and contact the operator when needed.",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp.":
    "A tractor unit reverses its trailer into a yard bay; a person or small vehicle entering the area behind the long box cannot be seen directly by the driver.",
  "Rơ-moóc dài che hoàn toàn vùng phía sau khỏi tài xế đầu kéo đang lùi vào bãi. Người hoặc xe nhỏ đi vào đó nằm đúng trong đường lùi mà không ai thấy. Người đi bộ đứng ngoài hành lang lùi và theo người cảnh giới; tài xế chỉ lùi khi đã biết chắc phía sau trống.":
    "The long trailer completely hides the area behind it from the driver reversing into the bay. A person or small vehicle entering there is right in its path and no one can see them. Pedestrians stand outside the reversing corridor and follow the banksman; the driver reverses only when certain the area behind is clear.",
  "Đi bộ phía sau rơ-moóc đang lùi trong bãi cảng.": "Walking behind a reversing trailer in a port yard.",
  "Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "Stand outside the reversing corridor and follow the banksman and signs; the driver reverses only when the people and objects behind are under control.",
  "Bạn rời lối đi bộ, đi tắt ngay sau đuôi các ô container. Container bên cạnh che chiếc rơ-moóc đang lùi vào ô trống. Thùng dài che hết phía sau nên người lái không thấy bạn, xe vẫn lùi.":
    "You leave the walkway and take a short cut right behind the container bays. The container next to you hides a trailer reversing into an empty bay. The long box hides everything behind it, so the driver cannot see you and keeps reversing.",
  "Người cảnh giới đứng ngoài vùng xe lùi, chỗ người lái thấy trong gương, và ra hiệu dừng. Bạn đứng chờ trên lối đi bộ. Xe vào chỗ và dừng hẳn, người cảnh giới vẫy tay thì bạn mới đi qua.":
    "The banksman stands outside the reversing area, where the driver can see them in the mirror, and signals you to stop. You wait on the walkway. When the vehicle is in its bay and has stopped completely, the banksman waves and only then do you cross.",
  "Khoản luật trích là trách nhiệm của người lái khi lùi xe. Bãi container là đường nội bộ: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của cảng.":
    "The clause quoted is the driver's responsibility when reversing. A container yard has internal roads: whether the Law on Road Traffic Order and Safety applies still has to be checked, together with the port's rules.",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ phía sau rơ-moóc đang lùi trong bãi cảng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A tractor unit reverses its trailer into a yard bay; a person or small vehicle entering the area behind the long box cannot be seen directly by the driver. The hazard here is the blind spot in a container yard: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Walking behind a reversing trailer in a port yard”. Noticing each other late leaves less time to look, give way or stop.",
  "Đầu kéo lùi rơ-moóc, người hoặc xe nhỏ ở sau đuôi bị khuất.": "A tractor unit reversing a trailer; a person or small vehicle hidden behind its rear.",
  "Bãi chờ cảng có ô container và đường thao tác lùi.": "A port waiting yard with container bays and a reversing lane.",
  "Đầu kéo đang lùi; rơ-moóc dài; nhân viên bãi/xe kỹ thuật nhỏ phía sau.":
    "A reversing tractor unit; a long trailer; a yard worker or small service vehicle behind.",
  "Giả định: Thiết bị di chuyển theo từng chuyến, có nhiều người hướng dẫn đỗ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Equipment moves trip by trip, with several people guiding the parking. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ nội bộ, vạch ô đỗ; tín hiệu người hướng dẫn nếu có.":
    "Signs that may fit: Internal speed limit signs, bay markings and a banksman's signals if present.",
  "Đuôi rơ-moóc quét rộng khi lùi; cấm đi vào phần sau đầu kéo, ưu tiên người cảnh giới và vùng cấm. Phương án an toàn đề xuất: Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "The rear of the trailer sweeps wide when reversing; never enter the area behind it, and follow the banksman and restricted area first. Suggested safe approach: Stand outside the reversing corridor and follow the banksman and signs; the driver reverses only when the people and objects behind are under control.",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra.":
    "A long line of containers on the port access road hides a pedestrian or motorbike from a side gate; vehicles in the outer lane can hardly notice someone who steps out suddenly.",
  "Hàng container chờ vào cảng che người đi bộ và xe máy từ cổng phụ khỏi xe chạy ở làn ngoài. Người bước ra từ khe giữa hai xe lớn thì xe làn ngoài chỉ thấy họ khi đã quá gần. Chờ ở điểm sang đường nhìn rõ, nhìn qua giữa các xe rồi mới đi.":
    "A line of container trucks waiting to enter the port hides pedestrians and motorbikes from the side gate from vehicles in the outer lane. When someone steps out between two large vehicles, those in the outer lane see them only when too close. Wait at a crossing point with a clear view, look between the vehicles and only then go.",
  "Băng từ khe hàng xe container chờ cổng cảng ra đường.": "Crossing onto the road through a gap in the line of container trucks waiting at the port gate.",
  "Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "Wait at a crossing point with a clear view and look between the large vehicles; do not rush out from a gap in the queue.",
  "Bạn từ cổng phụ ra, thấy hàng xe container đứng yên nên len qua khe giữa hai xe để sang đường cho nhanh. Thùng xe cao che kín làn trong. Bạn vừa ló ra thì xe máy đã tới sát, hai bên không kịp tránh.":
    "You come out of the side gate, see the container trucks standing still and slip through the gap between two of them to cross quickly. Their tall boxes completely hide the inner lane. Just as you come out, a motorbike is right there and neither of you can avoid the other.",
  "Bạn đi trên vỉa hè tới vạch qua đường phía sau đuôi hàng xe, chỗ không có xe nào che. Bạn thấy xe máy đang tới nên dừng chờ. Xe qua rồi, bạn nhìn hai phía, thấy trống mới đi trong vạch.":
    "You walk along the pavement to the pedestrian crossing behind the end of the queue, where no vehicle hides you. You see a motorbike coming and wait. When it has passed you look both ways and walk along the crossing only when it is clear.",
  "Mô phỏng dựng trên đường dẫn vào cảng. Nếu đoạn đường do cảng quản lý thì còn phải kiểm tra phạm vi áp dụng của luật và nội quy của khu vực.":
    "The simulation is set on a port access road. If the road is managed by the port, the scope of the law and the rules of the site still have to be checked.",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng từ khe hàng xe container chờ cổng cảng ra đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A long line of containers on the port access road hides a pedestrian or motorbike from a side gate; vehicles in the outer lane can hardly notice someone who steps out suddenly. The hazard here is the blind spot in a container yard: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Crossing onto the road through a gap in the line of container trucks waiting at the port gate”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy hoặc người đi bộ từ cổng phụ bị dãy container chờ cảng che.":
    "A motorbike or pedestrian from a side gate hidden by a line of containers waiting at the port.",
  "Đường dẫn cảng có nhiều xe container nối đuôi sát lề và đường nhỏ cắt ngang.":
    "A port access road with many container trucks nose to tail along the kerb and a small road crossing it.",
  "Dãy container đứng chờ; xe máy từ cổng phụ; ô tô ở làn ngoài.": "A line of waiting containers; a motorbike from the side gate; a car in the outer lane.",
  "Giả định: Đông theo giờ mở cổng cảng, xe xếp hàng tạo hành lang nhìn hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Busy at port gate opening times; the queue leaves only a narrow view. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208/R.122 tại đường nhánh nếu thực tế có; biển cấm dừng, đỗ theo tuyến.":
    "Signs that may fit: W.208/R.122 on the side road if really present; no stopping or parking signs along the route.",
  "Dãy xe đỗ như bức tường dài, khác một xe đỗ đơn lẻ; không băng ngang hàng xe chờ rồi lao sang làn ngoài. Phương án an toàn đề xuất: Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "A line of parked trucks is like a long wall, unlike a single parked vehicle; do not cross through the queue and rush into the outer lane. Suggested safe approach: Wait at a crossing point with a clear view and look between the large vehicles; do not rush out from a gap in the queue.",
  "Xe đầu kéo container tới ngã ba trong bãi cảng, xe phục vụ bãi từ đường nhánh đi ra sau góc container xếp cao.":
    "A container tractor unit reaches a T-junction in a port yard as a yard vehicle comes out of the side road behind a corner of high containers.",
  "Container xếp chồng che đường nhánh, hai xe chỉ thấy nhau khi đã sát ngã ba.":
    "Stacked containers hide the side road; the two vehicles see each other only when close to the T-junction.",
  "Xe nâng đang giữ một container ngang trước mũi, công nhân đi bộ ngay phía trước trong vùng người lái không nhìn thấy.":
    "A container handler holds a container across its front as a worker walks directly ahead in the area the driver cannot see.",
  "Thùng container đang nâng che kín người đi bộ phía trước xe.": "The container being lifted completely hides the pedestrian in front of the vehicle.",
  "Xe đầu kéo đang lùi rơ-moóc vào ô trống giữa hai dãy container, công nhân đi bộ sắp băng qua ngay phía sau.":
    "A tractor unit reverses a trailer into an empty bay between two rows of containers as a worker is about to walk right behind it.",
  "Phía sau rơ-moóc dài là chỗ người lái không nhìn thấy.": "Behind the long trailer is a place the driver cannot see.",
  "Công nhân len qua khe giữa hai xe container đang xếp hàng, xe máy chạy tới ở làn bên trong bị thùng xe che khuất.":
    "A worker slips through the gap between two queueing container trucks; a motorbike coming in the inner lane is hidden by their boxes.",
  "Hàng xe container che xe máy đang chạy tới.": "The line of container trucks hides an approaching motorbike.",
};
export default dict;
