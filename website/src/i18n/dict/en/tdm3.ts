// Từ điển Thoát Điểm Mù – nhóm 3 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước.":
    "A motorbike stops right in front of a tall truck; the truck driver may find it hard to notice a low vehicle close to the front bumper.",
  "Cabin xe tải rất cao, nên khoảng sát cản trước nằm dưới tầm mắt tài xế. Xe máy dừng ở đó gần như vô hình với người lái xe tải khi đèn chuyển xanh. Lùi về chỗ tài xế nhìn thấy qua kính hoặc gương thì xe tải biết có xe máy trước khi chạy.":
    "A truck cab is very high, so the area right by the front bumper is below the driver's line of sight. A motorbike stopped there is almost invisible to the truck driver when the light turns green. Move back to where the driver can see you through the windscreen or mirrors, and the truck driver knows you are there before setting off.",
  "Đặt xe máy sát cản trước xe tải đang chờ đèn.": "Putting your motorbike right at the front bumper of a truck waiting at the lights.",
  "Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "Do not stop right in front of a truck; stay where the driver can see you, keep your distance and wait for the correct signal.",
  "Xe máy luồn lên đứng sát đầu xe tải; đèn xanh, xe máy chậm nổ máy, tài xế không thấy nên xe tải lăn bánh.":
    "The motorbike squeezes up to stand right in front of the truck; the light turns green, the motorbike is slow to start, the driver does not see it and the truck moves off.",
  "Xe máy dừng ở làn bên, lùi về sau ngang cửa cabin, nơi tài xế nhìn thấy qua gương, đợi xe tải đi rồi mới chạy.":
    "The motorbike stops in the next lane, back level with the cab door where the driver can see it in the mirror, and sets off only after the truck has gone.",
  "Khoản này là trách nhiệm của tài xế xe tải khi cho xe chạy. Trong các điều đã đối chiếu của Luật 36 chưa thấy khoản riêng cấm xe máy dừng sát đầu xe tải; đây là lời khuyên an toàn.":
    "This clause is the truck driver's responsibility when setting off. In the articles of Law 36 checked so far, no separate clause was found that bans a motorbike from stopping right in front of a truck; this is safety advice.",
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đặt xe máy sát cản trước xe tải đang chờ đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A motorbike stops right in front of a tall truck; the truck driver may find it hard to notice a low vehicle close to the front bumper. The hazard here is the blind spot in front of a vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Putting your motorbike right at the front bumper of a truck waiting at the lights”. Noticing each other late leaves less time to look, give way or stop.",
  "Xe máy, xe đạp điện ở sát mũi xe tải hoặc xe buýt cao.": "Motorbikes and electric bicycles right at the front of a truck or tall bus.",
  "Ngã tư có đèn tín hiệu, các phương tiện xếp hàng chờ cùng chiều.": "A junction with traffic lights where vehicles queue in the same direction.",
  "Xe tải thùng cao; một xe máy dừng ngay trước cản xe tải; các xe xếp hàng đèn đỏ.":
    "A tall box truck; a motorbike stopped right in front of its bumper; vehicles queuing at the red light.",
  "Giả định: Mật độ đông vào giờ cao điểm, khoảng cách xếp hàng ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Heavy traffic at rush hour, with short gaps in the queue. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu và vạch dừng xe; biển P.127 nếu có, không tự đặt biển về điểm mù.":
    "Signs that may fit: Traffic lights and a stop line; P.127 if present; do not add your own sign about blind spots.",
  "Điểm mù ngay trước mũi xe lớn khác điểm mù bên hông; xe máy không được dừng trong khoảng sát cản trước của xe tải. Phương án an toàn đề xuất: Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "The blind spot right in front of a large vehicle is different from the one beside it; motorbikes must not stop close to a truck's front bumper. Suggested safe approach: Do not stop right in front of a truck; stay where the driver can see you, keep your distance and wait for the correct signal.",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ.":
    "A pedestrian walks right in front of a stopped bus; the bus driver or other vehicles can hardly see the person who appears suddenly.",
  "Xe buýt đang dừng che người đi bộ khỏi xe chạy ở làn bên, còn đầu xe cao che họ khỏi tài xế xe buýt. Băng ngay trước đầu xe, người đi bộ xuất hiện bất ngờ với cả hai xe. Chờ xe buýt đi hoặc ra điểm qua đường thông thoáng thì người đi bộ thấy xe và xe cũng thấy họ.":
    "The stopped bus hides the pedestrian from vehicles in the next lane, and its tall front hides them from the bus driver. By crossing right in front of it, the pedestrian appears suddenly to both. Wait for the bus to leave or go to an open crossing point, so you can see the vehicles and they can see you.",
  "Băng qua ngay trước đầu xe buýt sau khi xuống xe.": "Crossing right in front of the bus after getting off.",
  "Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "Stand in a safe waiting place; do not cross close to the front or back of the bus; go to a suitable crossing point, look clearly both ways and cross only when it is safe.",
  "Người đi bộ vòng trước đầu xe buýt sang đường ngay; ô tô làn trái bị thân xe buýt che, thấy người đó khi đã quá gần.":
    "The pedestrian walks around the front of the bus and crosses at once; the car in the left lane, its view blocked by the bus, sees them only when already too close.",
  "Người đi bộ đứng trên hè chờ xe buýt chạy đi, nhìn rõ hai phía, đợi ô tô qua rồi mới sang đường.":
    "The pedestrian stands on the pavement and waits for the bus to leave, looks clearly both ways, lets the car pass and only then crosses.",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng qua ngay trước đầu xe buýt sau khi xuống xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A pedestrian walks right in front of a stopped bus; the bus driver or other vehicles can hardly see the person who appears suddenly. The hazard here is the blind spot in front of a vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Crossing right in front of the bus after getting off”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ; xe buýt đưa đón và xe máy/ô tô đi qua.": "Pedestrians; a passenger bus and passing motorbikes or cars.",
  "Trước cổng trường hoặc điểm dừng xe buýt có lối đi bộ và làn xe kế bên.":
    "Outside a school gate or at a bus stop with a footpath and a traffic lane beside it.",
  "Xe buýt dừng đón trả khách; người đi bộ đi sát phía trước; phương tiện ở làn bên.":
    "A bus stopped to pick up and drop off passengers; a pedestrian walking close in front of it; a vehicle in the next lane.",
  "Giả định: Tan trường đông người và xe; lưu lượng thay đổi khi xe buýt vừa trả khách. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Crowded with people and vehicles after school; traffic changes when the bus has just dropped off passengers. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: W.225, W.224 và I.423 nếu có lối qua đường; biển bến xe buýt theo bố trí thật.":
    "Signs that may fit: W.225, W.224 and I.423 if there is a crossing; bus stop signs according to the real layout.",
  "Trẻ sát mũi xe buýt có thể khuất đối với tài xế và xe ở làn khác; phải tách hành trình qua đường khỏi khu vực sát đầu xe buýt. Phương án an toàn đề xuất: Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "A child close to the front of a bus may be hidden from the driver and from vehicles in other lanes; the crossing route must be kept away from the area close to the front of the bus. Suggested safe approach: Stand in a safe waiting place; do not cross close to the front or back of the bus; go to a suitable crossing point, look clearly both ways and cross only when it is safe.",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp.":
    "A small child stands or sits right in front of an SUV; the high bonnet creates an area that cannot be seen directly.",
  "Nắp ca-pô SUV cao che kín khoảng sát mũi xe, nên trẻ nhỏ đứng hay ngồi ở đó không hiện trong tầm nhìn của tài xế. Ngồi trong xe nhìn ra, phía trước trông như trống. Đưa trẻ ra xa và kiểm tra quanh đầu xe trước khi chạy thì không còn ai trong vùng khuất.":
    "The high bonnet of an SUV completely hides the area right in front, so a small child standing or sitting there does not appear in the driver's view. From inside the car, the space ahead looks empty. Take the child well away and check around the front before setting off, so nobody is left in the blind spot.",
  "Để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát.": "Letting a child play right in front of an SUV and then setting off.",
  "Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "Take the child out of the vehicle area; the driver checks the whole area right in front of the car before setting off.",
  "Tài xế lên xe, nhìn qua kính thấy sân trống và cho xe tiến; trẻ ngồi sát mũi xe nằm khuất dưới nắp ca-pô.":
    "The driver gets in, sees an empty yard through the windscreen and drives forward; the child sitting right in front is hidden below the bonnet.",
  "Tài xế đi một vòng quanh xe trước khi lên, thấy trẻ, đưa trẻ vào chỗ an toàn rồi mới cho xe chạy chậm.":
    "The driver walks around the car before getting in, sees the child, takes the child to a safe place and only then drives off slowly.",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A small child stands or sits right in front of an SUV; the high bonnet creates an area that cannot be seen directly. The hazard here is the blind spot in front of a vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Letting a child play right in front of an SUV and then setting off”. Noticing each other late leaves less time to look, give way or stop.",
  "Trẻ đi bộ hoặc chơi gần ô tô SUV, bán tải; tài xế xe lớn là chủ thể quan sát.":
    "Children walking or playing near an SUV or pickup; the driver of the large vehicle is the one who must look.",
  "Sân gia đình, bãi xe trường học hoặc khu nhà ở có xe thân cao.": "A family yard, school car park or residential area with tall vehicles.",
  "Một SUV hoặc bán tải chuẩn bị tiến; trẻ đứng sát cản trước; người lái trên ghế cao.":
    "An SUV or pickup about to move forward; a child standing close to the front bumper; a driver in a high seat.",
  "Giả định: Lưu lượng phương tiện gần bằng không, nhưng nguy cơ do bố trí không gian và chiều cao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Almost no traffic, but the risk comes from the layout of the space and the difference in height. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Không yêu cầu biển đường bộ; có thể có cảnh báo nội bộ khu vui chơi hoặc bãi xe.":
    "Signs that may fit: No road sign is required; there may be internal warnings in a play area or car park.",
  "Nắp ca-pô cao che khu vực sát đầu xe; kiểm tra quanh xe trước khi khởi hành, quản lý trẻ ở khu vực tách biệt đường xe. Phương án an toàn đề xuất: Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "The high bonnet hides the area right in front; check around the vehicle before setting off and keep children in an area separate from vehicle paths. Suggested safe approach: Take the child out of the vehicle area; the driver checks the whole area right in front of the car before setting off.",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế.":
    "A person bends down to pick up something dropped in front of a truck about to set off, below the driver's direct line of sight.",
  "Người cúi nhặt đồ trước đầu xe tải ở thấp hơn tầm mắt tài xế. Từ cabin cao, tài xế thấy mặt đường phía trước trống và cho xe chạy. Ra hiệu cho tài xế, lùi ra xa và chờ xe đứng yên rồi mới lấy đồ thì tài xế luôn biết có người trước xe.":
    "A person bending down in front of a truck is lower than the driver's line of sight. From the high cab the driver sees an empty road ahead and sets off. Signal to the driver, step well back and wait until the truck is standing still before picking the item up, so the driver always knows someone is in front.",
  "Cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy.": "Bending down to pick something up right in front of a truck about to move.",
  "Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "Do not go near the front of a vehicle about to move; ask the driver to stop, and pick the item up once you are sure the vehicle is standing still.",
  "Người đi bộ chui ra trước đầu xe tải cúi nhặt đồ; tài xế nhìn gương, thấy đường trống và cho xe chạy.":
    "The pedestrian slips in front of the truck to pick something up; the driver checks the mirrors, sees an empty road and sets off.",
  "Người đi bộ đứng trên hè, ra hiệu và đợi xe tải đi hẳn rồi mới nhặt đồ.":
    "The pedestrian stands on the pavement, signals, waits until the truck has gone and only then picks the item up.",
  "Khoản về quan sát là trách nhiệm của tài xế xe tải.": "The clause on observation is the truck driver's responsibility.",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A person bends down to pick up something dropped in front of a truck about to set off, below the driver's direct line of sight. The hazard here is the blind spot in front of a vehicle: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Bending down to pick something up right in front of a truck about to move”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ cúi người trước xe tải; tài xế xe tải hoặc container.":
    "A pedestrian bending down in front of a truck; the driver of a truck or container truck.",
  "Khu bốc hàng, điểm giao nhận, phố có xe tải đỗ chuẩn bị xuất phát.": "A loading area, a delivery point or a street with a parked truck about to leave.",
  "Xe tải đang đứng yên; người cúi nhặt vật sát đầu xe; tài xế lên cabin.":
    "A stationary truck; a person bending down to pick something up right at the front; the driver getting into the cab.",
  "Giả định: Lưu lượng thưa tại kho nhưng người đi bộ xuất hiện gần đầu xe; khu phố có thể đông. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Light traffic at a warehouse, but a pedestrian appears near the front of the truck; a town street may be busy. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển nội quy kho hoặc vùng cấm đi bộ nếu có; không suy diễn có biển đường bộ.":
    "Signs that may fit: Warehouse rules or a no-walking area sign if present; do not assume there is a road sign.",
  "Khi người cúi thấp, vùng mù trước đầu xe lớn tăng lên; phải bảo đảm trước xe hoàn toàn trống trước khi cho xe chuyển bánh. Phương án an toàn đề xuất: Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "When a person bends down low, more of them falls into the blind spot in front of a large vehicle; make sure the area in front is completely empty before the vehicle moves. Suggested safe approach: Do not go near the front of a vehicle about to move; ask the driver to stop, and pick the item up once you are sure the vehicle is standing still.",
  "Xe máy đỏ nằm trong vòng đỏ ngay trước đầu xe tải trắng tại vạch dừng của giao lộ.":
    "A red motorbike inside a red circle right in front of a white truck at the stop line of a junction.",
  "Cabin xe tải cao khiến tài xế khó thấy xe máy vừa chen sát ngay trước mũi.":
    "The high truck cab makes it hard for the driver to see the motorbike that has just squeezed in at the front.",
  "Người vừa xuống xe đi ra trước xe buýt vàng, trong làn có ô tô xanh đang đi lên.":
    "A person who has just got off walks in front of the yellow bus, into the lane where a blue car is coming up.",
  "Xe buýt đang dừng che người đi bộ khỏi tầm nhìn của ô tô vượt ở làn bên.": "The stopped bus hides the pedestrian from the car passing in the next lane.",
  "Một trẻ nhỏ ở trong vòng đỏ ngay trước mũi chiếc SUV xám đang ở trong sân.": "A small child inside a red circle right in front of a grey SUV in a yard.",
  "Nắp ca-pô cao che phần sân sát mũi xe, đúng chỗ trẻ đang đứng.":
    "The high bonnet hides the part of the yard right in front, exactly where the child is standing.",
  "Người áo xanh và một hộp nhỏ nằm trong vòng đỏ ngay trước cabin xe tải trắng.":
    "A person in a blue shirt and a small box inside a red circle right in front of the white truck's cab.",
  "Chiếc cabin cao làm tài xế khó nhìn thấy người ở sát cản trước.": "The high cab makes it hard for the driver to see someone close to the front bumper.",
};
export default dict;
