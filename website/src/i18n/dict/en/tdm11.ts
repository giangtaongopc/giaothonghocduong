// Từ điển Thoát Điểm Mù – nhóm 11 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau.":
    "A motorbike joins traffic from the kerb, but a crowd of parents and parked vehicles blocks the rider's view behind.",
  "Đám đông phụ huynh và xe đỗ ở điểm đón che hướng nhìn ra phía sau và dòng xe đang chạy. Người rời lề lúc đó không thấy xe đang tới, và xe đó cũng không thấy họ giữa đám đông. Dừng lại quan sát, nhường người đi bộ và chỉ nhập dòng khi có khoảng trống.":
    "The crowd of parents and parked vehicles at the pick-up point block the view behind and of moving traffic. Someone leaving the kerb then cannot see approaching vehicles, and those vehicles cannot see them among the crowd. Stop and look, give way to pedestrians and join traffic only when there is a gap.",
  "Xe máy rời điểm đón lúc đám đông đang che tầm nhìn.": "A motorbike leaves the pick-up point while the crowd is blocking the view.",
  "Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "Stop and look, give way to pedestrians and moving traffic; join only when there is a safe gap.",
  "Giờ tan học, phụ huynh đứng chờ kín vỉa hè trước cổng trường. Bạn bật xi nhan rồi cho xe xuống đường luôn mà không nhìn phía sau. Đám đông sau lưng che mất xe máy đang tới, người đi xe đó cũng không thấy bạn. Hai bên thấy nhau thì đã quá gần.":
    "After school, parents fill the pavement in front of the school gate. You signal and ride straight down onto the road without looking behind. The crowd behind you hides an approaching motorbike, and its rider cannot see you either. When you see each other it is already too close.",
  "Bạn chờ hai mẹ con đi ngang trước đầu xe, bật xi nhan rồi nhích ra thật chậm tới chỗ nhìn được phía sau đám đông thì dừng. Quay đầu nhìn, thấy xe máy đang tới, bạn chờ xe đó qua hẳn mới nhập vào dòng xe.":
    "You wait for a mother and child to walk past in front, signal, then edge out very slowly and stop where you can see past the crowd. You look over your shoulder, see a motorbike coming, wait until it has passed completely and only then join traffic.",
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy rời điểm đón lúc đám đông đang che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike joins traffic from the kerb, but a crowd of parents and parked vehicles blocks the rider's view behind. The hazard here is a view blocked in a crowded place: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A motorbike leaves the pick-up point while the crowd is blocking the view”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy phụ huynh từ điểm đón nhập dòng xe; đám đông che tầm nhìn.": "A parent's motorbike joining traffic from a pick-up point; a crowd blocking the view.",
  "Lề đường trước trường có phụ huynh chờ, xe đỗ và xe đi qua.": "The roadside in front of a school with waiting parents, parked vehicles and passing traffic.",
  "Xe máy đang đỗ muốn chạy ra; phụ huynh/người đi bộ; xe cùng chiều phía sau.":
    "A parked motorbike that wants to leave; parents and pedestrians; a vehicle going the same way behind.",
  "Giả định: Rất đông vào giờ tan học, xe người đi bộ di chuyển hỗn hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Very crowded after school, with vehicles and pedestrians moving together. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.225, P.127 hoặc biển tổ chức khu vực trường nếu thực địa có.":
    "Signs that may fit: W.225, P.127 or school area signs if they are really there.",
  "Đám đông là màn che di động, khác tường xe cố định; phải chờ hành lang trống, nhìn phía sau trước khi nhập làn. Phương án an toàn đề xuất: Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "A crowd is a moving screen, unlike a fixed wall of vehicles; wait for a clear path and look behind before joining the lane. Suggested safe approach: Stop and look, give way to pedestrians and moving traffic; join only when there is a safe gap.",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường.":
    "A vendor's cart or market stall hides a small pedestrian; an approaching vehicle cannot see the child crossing in time.",
  "Xe đẩy hàng và sạp chợ che kín trẻ nhỏ đang chuẩn bị băng đường. Người đi xe qua chợ không thấy trẻ, và trẻ cũng không thấy xe sau xe hàng. Đi thật chậm, nhìn cả hai bên xe hàng thì có thể dừng ngay khi trẻ xuất hiện.":
    "A goods cart and market stalls completely hide a small child about to cross. A rider going through the market cannot see the child, and the child cannot see the vehicle behind the cart. Ride very slowly and look on both sides of the cart, and you can stop as soon as a child appears.",
  "Đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát.":
    "Riding past a cart that may hide a small child in the market without controlling your speed.",
  "Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "Slow right down, look ahead and on both sides of the cart; give way to pedestrians and stop at once when a child appears.",
  "Bạn chạy ≈ 30 km/h qua chợ, đi sát xe đẩy hàng. Em nhỏ đứng khuất ngay trước xe đẩy bỗng chạy sang với mẹ. Xe đẩy cao hơn người đó nên bạn không hề thấy người đó, tới lúc người đó ló ra thì phanh không kịp.":
    "You ride at ≈ 30 km/h through the market, close to a cart. A small child standing hidden just in front of the cart suddenly runs across to their mother. The cart is taller than the child, so you do not see them at all, and when they appear it is too late to brake.",
  "Vào chợ, bạn giảm còn ≈ 8 km/h, đi cách xa xe đẩy hàng và nhìn cả hai bên. Em nhỏ chạy ra từ sau xe đẩy, bạn dừng lại kịp, chờ người đó sang hẳn với mẹ rồi mới đi tiếp.":
    "Entering the market, you slow to ≈ 8 km/h, keep well away from the cart and look on both sides. A small child runs out from behind it; you stop in time, wait until they have reached their mother and only then continue.",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A vendor's cart or market stall hides a small pedestrian; an approaching vehicle cannot see the child crossing in time. The hazard here is a view blocked in a crowded place: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Riding past a cart that may hide a small child in the market without controlling your speed”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy/xe đạp gần chợ; trẻ em đi bộ xuất hiện sau xe đẩy.": "A motorbike or bicycle near a market; a child on foot appearing from behind a cart.",
  "Đường ven chợ, sạp hàng lấn sát lòng đường, lối ngang nhỏ.": "A road beside a market with stalls right up to the road and small side passages.",
  "Xe đẩy bán hàng cao; trẻ nhỏ từ sau sạp; xe máy đi ngang.": "A tall vendor's cart; a small child from behind the stall; a motorbike passing by.",
  "Giả định: Đông vào buổi sáng họp chợ, người đi bộ đổi hướng liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Crowded in the morning at market time, with pedestrians changing direction all the time. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.224 nếu có vị trí qua đường; biển khu vực chợ/tốc độ theo thực tế.":
    "Signs that may fit: W.224 if there is a crossing; market area or speed signs according to the real place.",
  "Hàng trên xe đẩy che cơ thể trẻ; tốc độ người đi bộ bất ngờ, nên giảm tốc từ trước khi tới sạp hàng khuất. Phương án an toàn đề xuất: Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "Goods on the cart hide the child's body; pedestrians can move suddenly, so slow down before you reach a stall that blocks the view. Suggested safe approach: Slow right down, look ahead and on both sides of the cart; give way to pedestrians and stop at once when a child appears.",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn.":
    "A student cycles out of the parking area gate past a row of parked vehicles; the view left and right is blocked, so there is a risk of collision when joining the lane.",
  "Hàng xe đỗ ở cổng bãi trường che tầm nhìn trái phải ra đường. Người đạp xe ra không thấy xe trên đường chính, và xe đó cũng không thấy xe đạp đang ra. Dừng ở mép đường, nhìn hai hướng từ chỗ không bị che rồi nhường xe đường chính.":
    "A row of vehicles parked at the school parking gate blocks the view left and right to the road. A cyclist coming out cannot see vehicles on the main road, and those vehicles cannot see the bicycle coming out. Stop at the edge of the road, look both ways from a spot that is not blocked and give way to main-road traffic.",
  "Xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che.":
    "Cycling fast out of the school parking gate onto the main road while hidden by parked vehicles.",
  "Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "Stop before joining the road, look both ways from a spot that is not blocked; give way to vehicles on the main road.",
  "Tan học, bạn đạp xe từ bãi giữ xe ra đường mà không dừng lại. Hàng ô tô đỗ sát lề che kín phía bên trái: bạn không thấy xe máy đang tới, người đi xe máy cũng không thấy bạn. Bạn vừa ló ra thì hai xe đã sát nhau.":
    "After school, you cycle out of the parking area onto the road without stopping. A row of cars parked at the kerb hides the left side: you cannot see the approaching motorbike and its rider cannot see you. As you come out, the two are already close together.",
  "Tới mép vỉa hè bạn dừng lại. Hàng ô tô đỗ còn che bên trái nên bạn nhích đầu xe từ từ tới chỗ nhìn rõ cả hai phía, thấy xe máy đang tới thì nhường. Xe máy qua hẳn, bạn mới ra đường và rẽ sát lề bên phải.":
    "At the edge of the pavement you stop. The row of parked cars still blocks the left, so you edge forward slowly to where you can see both ways, see a motorbike coming and give way. After it has passed completely, you go onto the road and turn along the right-hand kerb.",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A student cycles out of the parking area gate past a row of parked vehicles; the view left and right is blocked, so there is a risk of collision when joining the lane. The hazard here is a view blocked in a crowded place: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Cycling fast out of the school parking gate onto the main road while hidden by parked vehicles”. Noticing each other late leaves less time to look, give way or stop.",
  "Học sinh đi xe đạp/xe đạp điện từ bãi xe trường ra đường chính.":
    "A student on a bicycle or electric bicycle going from the school parking area onto the main road.",
  "Cổng trường và lối bãi giữ xe, hai bên có hàng xe đang đỗ.":
    "A school gate and the way out of the parking area, with rows of parked vehicles on both sides.",
  "Xe đạp học sinh; xe máy/ô tô ngoài đường; hàng xe đỗ che trái phải.":
    "A student's bicycle; a motorbike or car on the road; rows of parked vehicles blocking left and right.",
  "Giả định: Đông vào giờ tan trường, học sinh xuất phát gần như cùng lúc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Crowded after school, with students leaving almost at the same time. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.225 gần trường; biển nhường đường hoặc R.122 nếu có tổ chức tại cổng.":
    "Signs that may fit: W.225 near the school; a give-way sign or R.122 if provided at the gate.",
  "Dừng trước mép đường để nhìn cả hai phía, không lao từ bãi xe qua hàng xe đỗ và nhập vào dòng đang chạy. Phương án an toàn đề xuất: Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "Stop before the edge of the road to look both ways; do not rush out past the row of parked vehicles and join moving traffic. Suggested safe approach: Stop before joining the road, look both ways from a spot that is not blocked; give way to vehicles on the main road.",
  "Hai xe máy đang tiến sát nhau cạnh cổng trường, nơi phụ huynh và xe đỗ dọc vỉa hè.":
    "Two motorbikes come close together beside the school gate, where parents and vehicles line the pavement.",
  "Đám đông ở điểm đón che hướng nhìn từ lề đường về phía xe đang tới.":
    "The crowd at the pick-up point blocks the view from the kerb towards approaching vehicles.",
  "Một em nhỏ hiện ra cạnh xe đẩy nhiều màu ở bên phải, nhìn từ tay lái xe máy trong chợ.":
    "A small child appears beside a colourful cart on the right, seen from a motorbike's handlebars in a market.",
  "Xe đẩy cao che em nhỏ cho đến khi em bước ra lối xe máy đang đi.": "The tall cart hides the child until they step into the path of the motorbike.",
  "Học sinh đạp xe tới mép cổng trường trong lúc xe máy chạy qua cạnh hai ô tô đỗ sát lề.":
    "A student cycles to the edge of the school gate as a motorbike passes beside two cars parked at the kerb.",
  "Hàng xe đỗ ngay cạnh cổng làm học sinh khó nhìn xe máy trên đường chính.":
    "The row of vehicles parked right beside the gate makes it hard for the student to see the motorbike on the main road.",
};
export default dict;
