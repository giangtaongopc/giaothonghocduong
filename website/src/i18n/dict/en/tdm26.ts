// Từ điển Thoát Điểm Mù – nhóm 26 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra.":
    "A truck leaves a factory gate with high walls; its front has to stick out before the driver can clearly see motorbikes on the main road, creating a conflict point at the exit.",
  "Tường rào cao ở cổng nhà máy che đường chính, tài xế xe tải phải nhô đầu xe ra mới thấy xe máy đang chạy. Người đi xe máy trên đường chính cũng không thấy xe tải sau tường. Xe tải cần giảm tốc trước cổng, dừng nhìn hai phía, có người cảnh giới khi cần và nhường xe đường chính.":
    "The high walls at the factory gate hide the main road, so the truck driver must let the front stick out before seeing a motorbike coming. The rider on the main road cannot see the truck behind the wall either. The truck should slow down before the gate, stop and look both ways, have someone keep watch when needed and give way to main-road traffic.",
  "Xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính.": "A truck leaving a factory gate without checking for vehicles on the main road.",
  "Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "Slow down before the gate, look both ways past the walls, have someone keep watch when needed and give way to main-road traffic.",
  "Bạn lái xe tải ra cổng nhà máy, không giảm tốc. Tường rào cao che kín đường chính ở cả hai phía. Đầu xe nhô ra khỏi tường thì bạn mới thấy xe máy đang chạy tới, hai bên phanh không kịp.":
    "You drive a truck out of a factory gate without slowing down. High walls completely hide the main road on both sides. Only when the front sticks out past the wall do you see a motorbike coming; neither of you can brake in time.",
  "Bạn giảm tốc và dừng ở cổng, nhường xe máy đang chạy trên đường chính. Bạn cho đầu xe nhích thật chậm tới sát mép đường, dừng lại nhìn hai phía. Đường trống, bạn mới rẽ phải ra.":
    "You slow down and stop at the gate, giving way to a motorbike on the main road. You move the front very slowly up to the edge of the road and stop to look both ways. When the road is clear, you turn right out.",
  "Lối ra cổng nhà máy có được coi là đường nhánh để áp dụng quy tắc nhường đường tại nơi giao nhau hay không còn chờ thầy cô, chuyên gia xác nhận.":
    "Whether a factory gate exit counts as a side road for applying the rule on giving way at junctions still needs to be confirmed by teachers and experts.",
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A truck leaves a factory gate with high walls; its front has to stick out before the driver can clearly see motorbikes on the main road, creating a conflict point at the exit. The hazard here is the blind spot in an industrial area: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A truck leaving a factory gate without checking for vehicles on the main road”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe tải từ nhà máy ra cổng, xe máy ngoài đường bị tường che.": "A truck leaving a factory gate; a motorbike on the road hidden by a wall.",
  "Cổng khu công nghiệp xây tường kín, tiếp giáp đường có xe hai bánh.": "The gate of an industrial zone with solid walls, beside a road used by two-wheelers.",
  "Xe tải ra cổng; xe máy đường chính; tường rào cổng.": "A truck leaving the gate; a motorbike on the main road; the gate walls.",
  "Giả định: Cao vào giờ giao nhận hàng; xe tải cần nhô mũi để quan sát. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Heavy at delivery times; a truck has to stick its front out to look. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở cổng phụ nếu được bố trí; biển tốc độ nội bộ nhà máy.":
    "Signs that may fit: W.208 or R.122 at a side gate if provided; the factory's internal speed signs.",
  "Xe tải dài cần lùi/tiến nhiều nhịp; không nhô đầu xe vào đường đang chạy trước khi xác định khoảng trống an toàn. Phương án an toàn đề xuất: Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "A long truck may need several small movements forward and back; do not let its front enter a road in use before confirming a safe gap. Suggested safe approach: Slow down before the gate, look both ways past the walls, have someone keep watch when needed and give way to main-road traffic.",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp.":
    "A forklift carrying a tall load has its whole forward view blocked; the driver cannot directly see a pedestrian at the crossing.",
  "Kiện hàng cao trên càng xe nâng che hết tầm nhìn phía trước của người điều khiển. Người đi bộ ở lối giao cắt không được nhìn thấy dù đang ở ngay trước xe. Người đi bộ tránh xa lối xe nâng; người điều khiển cần đổi cách di chuyển hoặc nhờ người hướng dẫn khi hàng che tầm nhìn.":
    "The tall load on the forks blocks the operator's whole forward view. A pedestrian at the crossing is not seen even when directly in front. Pedestrians must keep away from the forklift lane; the operator should change the way of moving or ask someone to guide them when the load blocks the view.",
  "Xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước.": "A forklift carrying a large load moves forward without a view ahead.",
  "Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "Do not enter the forklift lane; when the load blocks the view, the operator changes the way of moving or asks for guidance and keeps a safe corridor.",
  "Kiện hàng trên càng cao hơn tầm mắt người lái, che kín phía trước mà xe nâng vẫn chạy tiến. Bạn thấy xe nên tưởng người lái cũng thấy mình, bước vào lối xe nâng. Người lái không hề biết có người ngay trước kiện hàng.":
    "The load on the forks is higher than the operator's eyes and completely blocks the front, yet the forklift keeps moving forward. You see it and think the operator can see you too, so you step into its lane. The operator has no idea anyone is right in front of the load.",
  "Vì hàng che phía trước, người lái cho xe chạy lùi thật chậm, quay đầu nhìn đường và có người hướng dẫn. Bạn đứng chờ ngoài lối xe nâng. Xe qua hẳn, người hướng dẫn vẫy tay, bạn nhìn hai bên rồi mới sang.":
    "Because the load blocks the front, the operator drives backwards very slowly, turning to look at the way, with someone guiding. You wait outside the forklift lane. When it has passed completely and the guide waves, you look both ways and only then cross.",
  "Quy tắc vận hành xe nâng và an toàn nơi làm việc: ngoài Luật Trật tự, an toàn giao thông đường bộ, cần chuyên gia đối chiếu.":
    "Forklift operation and workplace safety rules: outside the Law on Road Traffic Order and Safety, to be checked by experts.",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp. Cơ chế nguy hiểm là hàng hóa chắn tầm nhìn xe nâng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A forklift carrying a tall load has its whole forward view blocked; the driver cannot directly see a pedestrian at the crossing. The hazard here is the load blocking the forklift driver's view: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A forklift carrying a large load moves forward without a view ahead”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe nâng chở hàng cao che người ở lối đi bộ trong xưởng.": "A forklift with a tall load hides a person on a walkway in a workshop.",
  "Đường nội bộ kho xưởng có giao cắt giữa lối xe nâng và người đi bộ.": "An internal warehouse lane where the forklift route crosses a walkway.",
  "Xe nâng forklift; pallet hàng chất cao; công nhân đi bộ.": "A forklift; a pallet stacked high; a worker on foot.",
  "Giả định: Nhộn nhịp theo ca sản xuất, tốc độ xe nâng thấp nhưng tầm nhìn phía trước bị che kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Busy during production shifts; the forklift is slow but its forward view is completely blocked. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển an toàn kho xưởng, vạch lối đi bộ và điểm dừng nội bộ.":
    "Signs that may fit: Warehouse safety signs, walkway markings and internal stopping points.",
  "Khi kiện hàng che tầm nhìn trước, xe nâng phải áp dụng quy trình vận hành an toàn chuyên biệt; người đi bộ chỉ quan sát mô phỏng. Phương án an toàn đề xuất: Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "When the load blocks the forward view, a forklift must follow a special safe operating procedure; pedestrians only watch the simulation. Suggested safe approach: Do not enter the forklift lane; when the load blocks the view, the operator changes the way of moving or asks for guidance and keeps a safe corridor.",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn.":
    "A dense stream of motorbikes after the end of a shift, a workers' bus and a parked car hide vehicles joining the main road from a side gate.",
  "Giờ tan ca, dòng xe máy dày, xe buýt công nhân và ô tô đỗ che xe đang ra từ cổng phụ nhà máy. Người bám đám đông nhập ra không nhìn hai phía và cũng không được xe trên đường lớn thấy. Giảm tốc, nhìn qua giữa dòng xe, giữ khoảng cách và theo điều tiết ở cổng.":
    "At the end of a shift, the dense stream of motorbikes, a workers' bus and a parked car hide vehicles coming out of the factory's side gate. Someone who joins by following the crowd without looking both ways cannot be seen by vehicles on the main road either. Slow down, look between the vehicles, keep your distance and follow the traffic control at the gate.",
  "Xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía.":
    "A motorbike at the end of a shift following the crowd out of a side gate without looking both ways.",
  "Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "Slow down, look between the vehicles, keep your distance and follow the lanes and traffic control at the factory gate.",
  "Giờ tan ca, bạn bám theo hai xe phía trước ra cổng phụ, không nhìn hai phía. Xe buýt công nhân và ô tô đỗ sát lề che xe đang chạy trên đường lớn. Bạn ôm cua rộng ra ngoài, gặp xe máy vừa vượt qua xe buýt.":
    "At the end of the shift, you follow two vehicles out of the side gate without looking both ways. A workers' bus and a car parked at the kerb hide vehicles on the main road. You swing wide and meet a motorbike that has just come past the bus.",
  "Bạn giảm tốc, giữ khoảng cách với xe trước và dừng theo hiệu của bảo vệ. Xe trên đường lớn qua rồi, bạn nhích ra chỗ nhìn được qua mũi xe buýt, nhìn hai phía rồi mới nhập vào, đi sát lề phải.":
    "You slow down, keep your distance from the vehicle ahead and stop when the guard signals. When vehicles on the main road have passed, you edge out to where you can see past the front of the bus, look both ways and only then join, keeping close to the right.",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A dense stream of motorbikes after the end of a shift, a workers' bus and a parked car hide vehicles joining the main road from a side gate. The hazard here is the blind spot in an industrial area: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike at the end of a shift following the crowd out of a side gate without looking both ways”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy và xe buýt công nhân chen dòng tại cổng phụ khi tan ca.": "Motorbikes and a workers' bus crowding a side gate at the end of a shift.",
  "Đường trước khu công nghiệp, hàng rào và xe buýt đỗ che cổng phụ.":
    "The road in front of an industrial zone, with a fence and parked bus hiding a side gate.",
  "Xe máy tan ca; xe buýt công nhân; ô tô đỗ; xe từ cổng phụ.": "Motorbikes at the end of a shift; a workers' bus; a parked car; a vehicle from the side gate.",
  "Giả định: Rất đông trong 15–30 phút sau tan ca, xung đột do các luồng nhập đồng thời. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Very crowded in the 15–30 minutes after a shift; conflicts arise as several streams join at the same time. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh nếu có; P.127 và biển tổ chức cổng nhà máy.":
    "Signs that may fit: W.208/R.122 on the side road if present; P.127 and signs organising the factory gate.",
  "Xe buýt cùng đám đông tạo vùng che liên tục; không đi theo xe trước không quan sát, giảm tốc trước cổng phụ và nhường xe theo quy tắc. Phương án an toàn đề xuất: Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "The bus and crowd create a constant screen; do not follow the vehicle ahead without looking, slow down before the side gate and give way according to the rules. Suggested safe approach: Slow down, look between the vehicles, keep your distance and follow the lanes and traffic control at the factory gate.",
  "Xe tải đang ra cổng nhà máy có tường rào cao, xe máy trên đường chính chạy tới ngay trước cổng.":
    "A truck comes out of a factory gate with high walls as a motorbike on the main road approaches right in front of the gate.",
  "Tường rào cao che đường chính, đầu xe nhô ra mới thấy xe máy.": "High walls hide the main road; only when the front sticks out can the motorbike be seen.",
  "Xe nâng chở kiện hàng cao đang chạy tiến, công nhân đi bộ trên lối sang ngang nằm trong vùng người lái không nhìn thấy.":
    "A forklift with a tall load moves forward while a worker walking on the crossing is in the area the driver cannot see.",
  "Kiện hàng cao che kín người đi bộ ngay trước xe nâng.": "The tall load completely hides the pedestrian right in front of the forklift.",
  "Xe máy ra cổng phụ nhà máy giờ tan ca, xe buýt công nhân đỗ sát lề che xe máy đang chạy tới trên đường lớn.":
    "A motorbike leaves the factory's side gate at the end of a shift; a workers' bus parked at the kerb hides a motorbike coming along the main road.",
  "Xe buýt đỗ che xe máy đang chạy trên đường lớn.": "A parked bus hides a motorbike on the main road.",
};
export default dict;
