// Từ điển Thoát Điểm Mù – nhóm 2 (en). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau.":
    "A small child sits or plays right behind an SUV that is about to reverse; the driver may not see the child in the mirrors or through the rear window.",
  "Trẻ nhỏ ngồi chơi sát đuôi xe SUV thấp hơn kính sau, nên tài xế không thấy trẻ qua gương hay kính. Chỉ nhìn gương rồi lùi là đưa xe vào đúng chỗ trẻ ngồi. Dừng lại, kiểm tra trực tiếp quanh đuôi xe và chờ trẻ ra xa rồi mới lùi chậm.":
    "A small child playing right behind an SUV is lower than the rear window, so the driver cannot see the child in the mirrors or through the glass. Reversing after only checking the mirrors takes the car straight to where the child is sitting. Stop, check around the back of the car in person and wait until the child is well away before reversing slowly.",
  "Cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em.": "Reversing before checking for children right behind the car.",
  "Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "Stop the car; look directly, use the mirrors or camera and ask for help if needed; make sure the child has left the reversing area before moving.",
  "Tài xế lên xe lùi ngay, chỉ nhìn gương; trẻ ngồi sát đuôi xe nằm hoàn toàn trong vùng khuất.":
    "The driver gets in and reverses at once, only checking the mirrors; the child sitting right behind the car is completely in the blind spot.",
  "Tài xế đi một vòng quanh xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm.":
    "The driver walks once around the car, sees the child, takes the child inside and only then reverses slowly.",
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A small child sits or plays right behind an SUV that is about to reverse; the driver may not see the child in the mirrors or through the rear window. The hazard here is the blind spot when reversing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Reversing before checking for children right behind the car”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ là trẻ nhỏ; phương tiện gây nguy cơ chính là SUV hoặc bán tải đang lùi.":
    "The person on foot is a small child; the vehicle causing the main risk is an SUV or pickup that is reversing.",
  "Sân nhà, sân trường hoặc bãi đỗ có trẻ chơi gần mũi và đuôi xe.":
    "A home yard, school yard or car park where children play near the front and back of vehicles.",
  "Trẻ nhỏ thấp hơn mép kính; SUV chuẩn bị lùi; người lái và người trông trẻ.":
    "A small child lower than the window edge; an SUV about to reverse; the driver and the person looking after the child.",
  "Giả định: Giao thông rất thưa; nguy cơ vẫn nghiêm trọng ngay trong sân kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Very little traffic; the danger is still serious even inside an enclosed yard. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Không có biển báo đường bộ bắt buộc; biển cảnh báo trẻ em nội bộ nếu cơ sở có sử dụng.":
    "Signs that may fit: No road sign is required; an internal children warning sign if the place uses one.",
  "Thấp hơn đường nhìn qua kính và gương; trước khi lùi phải kiểm tra trực tiếp quanh xe, không xem camera lùi là bảo đảm tuyệt đối. Phương án an toàn đề xuất: Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "The child is below the line of sight through the window and mirrors; check around the vehicle in person before reversing, and do not treat a reversing camera as a full guarantee. Suggested safe approach: Stop the car; look directly, use the mirrors or camera and ask for help if needed; make sure the child has left the reversing area before moving.",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế.":
    "A truck reverses slowly into a small alley; a pedestrian tries to cross behind it while the driver's view is limited.",
  "Thùng xe tải dài che người đi bộ khỏi tài xế đang lùi vào hẻm. Người băng ngang sau thùng xe đi đúng vào đường lùi mà tài xế không thấy. Đứng ngoài đường lùi và chờ xe dừng hẳn thì người đi bộ không ở trong vùng nguy hiểm lúc nào.":
    "The long cargo box hides the pedestrian from the driver reversing into the alley. Someone crossing behind the truck walks right into its reversing path where the driver cannot see. If the pedestrian stays outside that path and waits for the truck to stop completely, they are never in the danger area.",
  "Người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát.":
    "A pedestrian crosses behind a reversing truck, or the driver reverses before the blind spot has been checked.",
  "Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "Keep people out of the reversing path and wait for the truck to stop; the driver must check the area behind, signal, and use a guide when needed.",
  "Người đi bộ băng qua sau thùng xe tải đang lùi; tài xế không nhìn thấy, người đi bộ lại tưởng xe sẽ dừng.":
    "The pedestrian crosses behind the reversing truck; the driver cannot see them, while the pedestrian thinks the truck will stop.",
  "Người đi bộ đứng cách xa, đợi xe tải lùi hẳn vào hẻm rồi mới đi qua.":
    "The pedestrian stands well away, waits until the truck has finished reversing into the alley and only then walks past.",
  "Khoản về lùi xe là trách nhiệm của tài xế xe tải.": "The clause on reversing is the truck driver's responsibility.",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A truck reverses slowly into a small alley; a pedestrian tries to cross behind it while the driver's view is limited. The hazard here is the blind spot when reversing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “A pedestrian crosses behind a reversing truck, or the driver reverses before the blind spot has been checked”. Noticing each other late leaves less time to look, give way or stop.",
  "Người đi bộ, xe máy và xe đạp điện gần xe tải lùi.": "Pedestrians, motorbikes and electric bicycles near a reversing truck.",
  "Đường hẻm nhỏ nhận hàng, phía sau xe tải ít diện tích quan sát.": "A small alley used for deliveries, with little room to see behind the truck.",
  "Xe tải thùng lùi vào hẻm; người đi bộ cố băng ngang phía sau; người cảnh giới nếu có.":
    "A box truck reversing into the alley; a pedestrian trying to cross behind it; a person guiding the truck, if there is one.",
  "Giả định: Lưu thông ít nhưng người và xe cùng dùng một không gian rất hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Little traffic, but people and vehicles share a very narrow space. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Có thể bố trí biển hạn chế xe tải hoặc biển công trường tùy nơi; không bắt buộc.":
    "Signs that may fit: A truck restriction sign or a roadworks sign may be placed depending on the site; not required.",
  "Thùng xe tải che người phía sau; tài xế phải lùi khi điều kiện bảo đảm, có người hướng dẫn khi cần, người đi bộ chờ xe hoàn tất. Phương án an toàn đề xuất: Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "The cargo box hides anyone behind; the driver may reverse only when conditions are safe, with a guide when needed, and pedestrians wait until the truck has finished. Suggested safe approach: Keep people out of the reversing path and wait for the truck to stop; the driver must check the area behind, signal, and use a guide when needed.",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế.":
    "Two cars parked opposite each other reverse into the shared aisle at the same time; parked cars and pillars block each driver's sideways view.",
  "Hai xe đỗ đối diện cùng lùi ra một lối đi, trong khi xe bên cạnh và cột đỗ che tầm nhìn ngang của cả hai tài xế. Mỗi người đều nghĩ lối đi đang trống. Dừng ngay khi thấy xe kia cũng lùi, nhường lượt rồi kiểm tra hai bên thì mỗi lúc chỉ một xe di chuyển.":
    "Two cars parked opposite each other reverse into the same aisle while the cars beside them and the pillars block both drivers' sideways view. Each thinks the aisle is empty. Stop as soon as you see the other car reversing too, take turns and check both sides, so that only one car moves at a time.",
  "Hai xe cùng lùi mà không nhường và không nhìn chéo hai bên.": "Two cars reverse at the same time without giving way or looking diagonally to both sides.",
  "Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "Stop as soon as you notice the car opposite is reversing too; communicate and take turns; check both sides before continuing.",
  "Hai tài xế cùng lùi ra lối đi, xe đỗ hai bên và cột che tầm nhìn ngang, hai đuôi xe va nhau.":
    "Both drivers reverse into the aisle, the parked cars and pillars block the sideways view, and the backs of the two cars hit each other.",
  "Bạn lùi rất chậm từng chút, thấy xe đối diện đang lùi thì dừng, nhường xe kia ra trước.":
    "You reverse very slowly, bit by bit, stop when you see the car opposite reversing, and let it leave first.",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng lùi mà không nhường và không nhìn chéo hai bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "Two cars parked opposite each other reverse into the shared aisle at the same time; parked cars and pillars block each driver's sideways view. The hazard here is the blind spot when reversing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Two cars reverse at the same time without giving way or looking diagonally to both sides”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô trong bãi xe; người đi bộ và xe máy đi ngang lối chung cũng bị ảnh hưởng.":
    "Cars in the car park; pedestrians and motorbikes crossing the shared aisle are also affected.",
  "Bãi xe có hai ô đỗ đối diện và lối chạy chung ở giữa, có thể có cột bê tông.":
    "A car park with two spaces facing each other and a shared aisle between them, possibly with concrete pillars.",
  "Hai ô tô cùng bắt đầu lùi; cột và xe đỗ ở bên cạnh; người điều khiển từng xe.":
    "Two cars starting to reverse at the same time; pillars and parked cars beside them; the driver of each car.",
  "Giả định: Tốc độ bãi xe rất chậm, lưu lượng tăng vào lúc trả xe hoặc tan ca. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Very low car park speeds, with more traffic when people collect their vehicles or finish work. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn một chiều và tốc độ nội bộ bãi xe nếu có; không cần biển đường bộ cố định.":
    "Signs that may fit: One-way and internal speed signs in the car park if present; no fixed road sign is needed.",
  "Hai xe lùi có thể cùng vào một điểm giao; phải quan sát chéo, nhường nhau theo tổ chức bãi xe và dừng nếu mất tầm nhìn. Phương án an toàn đề xuất: Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "Two reversing cars may enter the same point; look diagonally, take turns according to the car park layout and stop if you lose your view. Suggested safe approach: Stop as soon as you notice the car opposite is reversing too; communicate and take turns; check both sides before continuing.",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang.":
    "A car reverses out of a home yard or a solid gate onto the road; the wall hides bicycles and motorbikes going past.",
  "Tường rào cổng nhà che kín hai bên đường, nên tài xế lùi ra không thấy xe đạp, xe máy đang đi ngang. Người đi đường cũng chỉ thấy đuôi xe khi nó đã nhô ra. Lùi thật chậm, dừng ở mép cổng để nhìn hai phía, nhờ người cảnh giới khi cần thì hai bên có thời gian thấy nhau.":
    "The wall by the gate completely hides both sides of the road, so a driver reversing out cannot see bicycles and motorbikes going past. Road users also see the back of the car only once it has come out. Reverse very slowly, stop at the gate to look both ways and ask someone to guide you when needed, so both sides have time to see each other.",
  "Lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới.": "Reversing quickly out of a solid gate and assuming nothing is coming.",
  "Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "Check behind and to both sides, and ask someone to guide you if needed; reverse very slowly and only when the road behind is safe.",
  "Ô tô lùi thẳng ra đường; tường rào cao che xe đạp đang đi sát cổng, hai bên chỉ thấy nhau khi đuôi xe đã ra lòng đường.":
    "The car reverses straight onto the road; the high wall hides a bicycle passing close to the gate, and the two see each other only when the back of the car is already on the road.",
  "Ô tô dừng ở mép cổng, nhích đuôi xe thật chậm (tốt nhất có người đứng ngoài hướng dẫn), chờ xe đạp qua rồi mới lùi ra.":
    "The car stops at the gate, edges back very slowly (best with someone outside guiding), waits for the bicycle to pass and only then reverses out.",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "A car reverses out of a home yard or a solid gate onto the road; the wall hides bicycles and motorbikes going past. The hazard here is the blind spot when reversing: road users do not get a full view of the other person or vehicle, or of the space ahead, before they reach the conflict point. The mistake to prevent: “Reversing quickly out of a solid gate and assuming nothing is coming”. Noticing each other late leaves less time to look, give way or stop.",
  "Ô tô lùi từ nhà; xe đạp, xe máy và người đi bộ chạy dọc phố.":
    "A car reversing out of a house; bicycles, motorbikes and pedestrians going along the street.",
  "Cổng nhà kín, tường rào cao sát ranh đường, xe phải lùi ngang lối đi bộ.":
    "A solid gate with high walls right at the boundary, so the car must reverse across the footpath.",
  "Ô tô từ sân nhà; xe đạp hoặc xe máy đi ngang ngoài cổng; tường chắn hai bên.":
    "A car coming from the yard; a bicycle or motorbike passing outside the gate; walls on both sides.",
  "Giả định: Sáng đi học và chiều tan tầm có nhiều xe hai bánh; nguy hiểm cả khi ít người. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "Assumed: Many two-wheelers when students go to school in the morning and people go home in the afternoon; dangerous even when few people are around. This is a suggested teaching scenario, not accident statistics.",
  "Báo hiệu có thể phù hợp: Biển khu dân cư hoặc giới hạn tốc độ có thể có; không đặt biển bắt buộc riêng tại từng cổng.":
    "Signs that may fit: There may be a residential area or speed limit sign; no separate sign is required at each gate.",
  "Tường cổng che cả hai phía; ưu tiên bố trí người quan sát ngoài cổng hoặc dừng kiểm tra, không lùi mù qua vỉa hè. Phương án an toàn đề xuất: Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "The gate walls hide both sides; it is best to have someone watching outside the gate, or to stop and check; do not reverse blind across the pavement. Suggested safe approach: Check behind and to both sides, and ask someone to guide you if needed; reverse very slowly and only when the road behind is safe.",
  "Một trẻ nhỏ ở trong vòng đỏ phía sau chiếc SUV màu xám trước cửa ga-ra.": "A small child inside a red circle behind a grey SUV in front of a garage door.",
  "Trẻ ở ngay vùng mù phía sau SUV, nơi tài xế khó thấy trước khi lùi.":
    "The child is right in the blind spot behind the SUV, where the driver can hardly see before reversing.",
  "Người áo xanh đứng trong vòng đỏ ở miệng hẻm, cạnh phía sau xe tải thùng trắng đang lùi.":
    "A person in a blue shirt stands inside a red circle at the mouth of the alley, beside the back of a white box truck that is reversing.",
  "Thùng xe tải che người đi bộ đang đứng sát phía xe lùi vào hẻm.":
    "The cargo box hides the pedestrian standing close to the side where the truck is reversing into the alley.",
  "Hai ô tô xanh và đỏ cùng lùi vào lối đi giữa hai dãy xe đỗ đối diện.":
    "A blue car and a red car reverse into the aisle between two facing rows of parked cars.",
  "Xe đỗ và cột trong bãi hạn chế góc nhìn khi hai ô tô cùng lùi ra lối chung.":
    "Parked cars and the pillars limit the view when both cars reverse into the shared aisle.",
  "Ô tô xanh lùi chéo qua cổng tường xám khi một người đi xe đạp tới sát bờ đường.":
    "A blue car reverses at an angle through a gate with grey walls as a cyclist reaches the edge of the road.",
  "Tường cạnh cổng che xe đạp cho tới khi ô tô đã lùi ra gần lòng đường.":
    "The wall beside the gate hides the bicycle until the car has reversed almost onto the road.",
};
export default dict;
