// Từ điển Thoát Điểm Mù – nhóm 1 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng.":
    "靠边停放的汽车占用了部分车道；后方驶来的摩托车突然向左打方向避让，而另一辆汽车正从后方驶来。改变方向时有碰撞的危险。",
  "Ô tô đỗ chiếm một phần làn buộc xe máy phải tránh sang trái. Ô tô phía sau đang đi lên đúng vùng mà người đi xe máy không thấy nếu chỉ nhìn về trước. Giảm tốc, nhìn gương, ngoảnh kiểm tra và bật xi nhan giúp người lái thấy xe sau, còn xe sau biết xe máy sắp tránh.":
    "停放的汽车占用部分车道，摩托车只能向左避让。后方汽车正好驶来，而骑车人如果只看前方就看不到它。减速、看后视镜、回头确认并打转向灯，骑车人就能看见后车，后车也知道摩托车要避让。",
  "Giật lái tránh xe đỗ khi chưa nhìn phía sau.": "没看后方就猛打方向避让停放的车辆。",
  "Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "减速；观察前后，检查后视镜和盲区；需要变道时打转向灯；有足够空间才绕过停放的车辆。",
  "Xe máy giật lái tránh xe đỗ, không nhìn gương: ô tô ở làn trái đang nằm trong vùng khuất sau trái.":
    "摩托车猛打方向避让停放的车辆，没有看后视镜：左侧车道的汽车正处在左后方盲区里。",
  "Xe máy giảm tốc, dừng sau xe đỗ, nhìn gương và ngoảnh kiểm tra, đợi ô tô qua rồi mới tránh.":
    "摩托车减速，停在停放车辆后面，看后视镜并回头确认，等汽车过去后才绕行。",
  "Ô tô đỗ sát lề chiếm một phần làn đường; người đi xe máy từ phía sau bất ngờ đánh lái trái để tránh, trong khi ô tô khác đang đi lên từ phía sau. Nguy cơ va chạm khi đổi hướng. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: giật lái tránh xe đỗ khi chưa nhìn phía sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "靠边停放的汽车占用了部分车道；后方驶来的摩托车突然向左打方向避让，而另一辆汽车正从后方驶来。改变方向时有碰撞的危险。危险的成因是停放车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“没看后方就猛打方向避让停放的车辆”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp và xe đạp điện cần đổi quỹ đạo tránh vật cản; ô tô cũng có nguy cơ tương tự.":
    "摩托车、自行车和电动自行车需要改变路线避让障碍物；汽车也有类似风险。",
  "Đường đô thị hai chiều có ô tô đỗ sát lề, làn bên trái vẫn có xe cùng chiều đi lên.": "双向城市道路，有汽车靠边停放，左侧车道仍有同向车辆驶来。",
  "Xe máy người chơi; ô tô đỗ sát mép phải; ô tô từ phía sau đang đi lên bên trái.": "玩家的摩托车；靠右边停放的汽车；从后方沿左侧驶来的汽车。",
  "Giả định: Giờ đi làm hoặc tan học, lưu lượng trung bình; chỉ cần một xe phía sau là đủ tạo xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：上下班或放学时间，车流中等；后方只要有一辆车就足以产生冲突。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Không cần biển bắt buộc; P.130 hoặc P.131a chỉ đưa vào nếu tuyến đường thực sự cấm dừng/đỗ.":
    "可能适用的标志：不需要强制设置标志；只有该路段确实禁止停车时，才使用 P.130 或 P.131a。",
  "Đây là xung đột đổi hướng với xe phía sau, không phải xe đỗ trực tiếp che ô tô; phải kiểm tra gương và ngoảnh nhìn vùng khuất bên trái trước khi đánh lái. Phương án an toàn đề xuất: Giảm tốc; quan sát trước–sau, kiểm tra gương và vùng khuất; phát tín hiệu khi cần đổi làn; chỉ tránh xe khi đủ khoảng trống.":
    "这是改变方向时与后车的冲突，并不是停放车辆直接挡住汽车；打方向前必须看后视镜，并回头确认左侧盲区。建议的安全做法：减速；观察前后，检查后视镜和盲区；需要变道时打转向灯；有足够空间才绕过停放的车辆。",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất.":
    "行人从路边两辆停放的汽车之间穿出，走到车行道上；停放的车辆让行人和驶来的骑车人互相看不见。",
  "Hai ô tô đỗ che người đi bộ khỏi tầm mắt người lái xe đang tới, và che luôn chiếc xe đó khỏi tầm mắt người đi bộ. Bước ra từ khe xe thì hai bên chỉ thấy nhau khi đã quá gần. Ra chỗ thông thoáng, dừng lại nhìn hai phía rồi mới qua thì hai bên thấy nhau từ xa.":
    "两辆停放的汽车让驶来的骑车人看不到行人，也让行人看不到那辆车。从车缝中走出来，双方看见对方时已经太近。走到开阔处，停下来看清两边再过马路，双方就能从远处看见对方。",
  "Bước ngay từ khe xe đỗ xuống phần đường có xe chạy.": "从停放车辆的缝隙直接走到车辆行驶的路面上。",
  "Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "不要从停放的车辆之间穿过；走到视线开阔的地方，停下，看两边，在允许的地方、安全时再过马路。",
  "Người đi bộ len khe hai xe đỗ rồi bước thẳng xuống đường; người lái xe máy chỉ thấy người đó khi đã quá gần.":
    "行人从两辆停放车辆的缝隙中挤出，直接走上路面；摩托车骑车人看到时已经太近。",
  "Người đi bộ đi tới chỗ thông thoáng, dừng ở mép đường, nhìn hai phía, chờ xe máy qua rồi mới sang.":
    "行人走到开阔处，停在路边，看两边，等摩托车过去后才过马路。",
  "Người đi bộ len giữa hai ô tô đỗ ven đường rồi bước xuống lòng đường; cả người đó và người lái xe đang tới đều bị xe đỗ che khuất. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bước ngay từ khe xe đỗ xuống phần đường có xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "行人从路边两辆停放的汽车之间穿出，走到车行道上；停放的车辆让行人和驶来的骑车人互相看不见。危险的成因是停放车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“从停放车辆的缝隙直接走到车辆行驶的路面上”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ, đặc biệt người đi bộ nhỏ tuổi; phương tiện có thể va chạm gồm xe máy, xe đạp điện và ô tô.":
    "行人，尤其是年龄小的行人；可能发生碰撞的车辆有摩托车、电动自行车和汽车。",
  "Đường trước cổng trường hoặc đường dân cư có hai ô tô đỗ nối tiếp cùng một lề.": "校门前的道路或居民区道路，同一侧有两辆汽车前后停放。",
  "Hai ô tô đứng yên; người đi bộ lọt giữa hai xe; xe máy đang tới ngoài làn lưu thông.": "两辆静止的汽车；行人在两车之间；摩托车正沿行车道驶来。",
  "Giả định: Tan học hoặc giờ phụ huynh đưa đón thường đông; cũng nguy hiểm khi đường ít xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：放学或家长接送时间通常人车较多；车少时同样危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.225 gần trường; W.224 hoặc I.423a/b và vạch qua đường tại vị trí có bố trí lối sang đường.":
    "可能适用的标志：学校附近用 W.225；设有过街处的地方用 W.224 或 I.423a/b 及人行横道线。",
  "Hai bên không thấy nhau cho đến khi trẻ vượt mép đầu hoặc đuôi xe; không được chọn khe giữa hai xe làm lối sang đường. Phương án an toàn đề xuất: Không băng qua giữa xe đỗ; đến vị trí quan sát thông thoáng, dừng, nhìn hai hướng và qua đường tại nơi được phép khi an toàn.":
    "孩子走过车头或车尾边缘之前，双方都看不见对方；不能选择两车之间的缝隙作为过街通道。建议的安全做法：不要从停放的车辆之间穿过；走到视线开阔的地方，停下，看两边，在允许的地方、安全时再过马路。",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột.":
    "停在路口拐角的汽车挡住了从支路驶来的摩托车的视线，两车接近冲突区域时才看见对方。",
  "Ô tô dừng sát góc ngã tư che kín tầm nhìn từ đường nhánh ra đường chính. Người ở đường nhánh không thấy xe trên đường chính, và xe kia cũng không thấy họ. Giảm tốc, dừng ở chỗ nhìn rõ hai phía rồi nhường xe đường chính thì hai xe không gặp nhau giữa giao lộ.":
    "停在路口拐角的汽车完全挡住了从支路看主路的视线。支路上的人看不见主路的车，那辆车也看不见他们。减速，在能看清两边的地方停下，让主路车辆先行，两车就不会在路口中间相遇。",
  "Lao khỏi đường nhánh vì nghĩ đường chính đang vắng.": "以为主路没车，就从支路冲出来。",
  "Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "减速驶到能看清两边的位置，必要时停车；让优先道路上的车辆先行，再进入路口。",
  "Xe máy lao ra khỏi đường nhánh vì tưởng đường chính vắng; ô tô bị xe đỗ ở góc che khuất.": "摩托车以为主路没车，从支路冲出；汽车被停在拐角的车辆挡住了。",
  "Xe máy dừng ở mép đường nhánh, nhích đầu xe tới chỗ nhìn rõ, nhường ô tô trên đường chính rồi mới rẽ.":
    "摩托车停在支路边缘，车头慢慢向前探到能看清的位置，让主路的汽车先行，然后才转弯。",
  "Ô tô dừng sát góc ngã tư che tầm nhìn của xe máy từ đường nhánh, khiến hai xe chỉ nhìn thấy nhau khi đã tiến gần khu vực xung đột. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao khỏi đường nhánh vì nghĩ đường chính đang vắng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "停在路口拐角的汽车挡住了从支路驶来的摩托车的视线，两车接近冲突区域时才看见对方。危险的成因是停放车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“以为主路没车，就从支路冲出来”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp điện từ đường nhánh và ô tô/xe máy chạy trên trục chính.": "从支路驶出的摩托车、电动自行车，以及主路上的汽车或摩托车。",
  "Ngã ba, ngã tư khu dân cư hoặc hẻm thông ra đường chính, xe đỗ ngay gần góc.": "居民区的丁字路口、十字路口，或通向主路的小巷，车辆就停在拐角附近。",
  "Ô tô đỗ che góc quan sát; xe máy từ đường nhánh; ô tô chạy trên đường chính.": "挡住拐角视线的停放汽车；从支路驶来的摩托车；主路上行驶的汽车。",
  "Giả định: Trung bình, nhiều chuyến xe nối nhau trên trục chính; đường vắng vẫn không đồng nghĩa an toàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，主路上车辆一辆接一辆；路上没车也不等于安全。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.207 trên đường ưu tiên; chọn đúng hướng biển, không ghép tùy tiện.":
    "可能适用的标志：非优先支路上如有则为 W.208 或 R.122；优先道路上为 W.207；要按正确方向选用标志，不要随意组合。",
  "Thiết kế góc nhìn từ đầu hẻm; vị trí quan sát an toàn không được lấn sâu vào quỹ đạo xe trên đường chính. Phương án an toàn đề xuất: Giảm tốc tới vị trí nhìn rõ hai phía, dừng nếu cần; nhường phương tiện trên đường ưu tiên rồi mới nhập giao lộ.":
    "从巷口设计视角；安全观察位置不能深入主路车辆的行驶路线。建议的安全做法：减速驶到能看清两边的位置，必要时停车；让优先道路上的车辆先行，再进入路口。",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn.":
    "送货卡车或厢式货车停在路边；行人从车头前方出现，旁边车道的骑车人发现得太晚。",
  "Xe van giao hàng đỗ ven đường che khoảng đường ngay trước đầu xe. Người đi bộ bước ra từ đó không thấy xe đang tới, còn người lái chỉ thấy họ khi đã sát. Giảm tốc và đi cách xa thân xe van giúp có thêm thời gian để dừng kịp.":
    "停在路边的送货车挡住了车头前方的路面。从那里走出的行人看不见驶来的车辆，骑车人也要到很近时才看见行人。减速并远离货车车身，就有更多时间及时停车。",
  "Vượt sát xe van mà không dự phòng người đi bộ bất ngờ.": "紧贴货车超过去，没有防备行人突然出现。",
  "Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "减速，加大横向距离，随时准备在有人从送货车车头出现时停车；视线不足时不要超车。",
  "Xe máy giữ 32 km/h sát thân xe giao hàng; người đi bộ khuất sau đầu xe, phát hiện thì không kịp dừng.":
    "摩托车保持 32 km/h，紧贴送货车行驶；行人被车头挡住，发现时已来不及停车。",
  "Xe máy giảm còn khoảng 15 km/h khi đi ngang xe đỗ, giữ cách thân xe, nên kịp dừng nhường người đi bộ.":
    "摩托车经过停放车辆时减到约 15 km/h，并与车身保持距离，因此能及时停车让行人先过。",
  "Xe tải hoặc xe van giao hàng dừng ven đường; người đi bộ xuất hiện từ phía trước đầu xe và bị người lái xe ở làn kế bên phát hiện muộn. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát xe van mà không dự phòng người đi bộ bất ngờ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "送货卡车或厢式货车停在路边；行人从车头前方出现，旁边车道的骑车人发现得太晚。危险的成因是停放车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧贴货车超过去，没有防备行人突然出现”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp, xe đạp điện và ô tô đi ngang xe tải giao hàng; người đi bộ là đối tượng bị khuất.":
    "从送货卡车旁经过的摩托车、自行车、电动自行车和汽车；被挡住的是行人。",
  "Đường phố có cửa hàng hoặc chợ, xe van giao hàng dừng ven đường sát luồng xe chạy.": "有商店或市场的街道，送货车停在路边，紧挨车流。",
  "Xe van hoặc xe tải giao hàng đỗ; người đi bộ xuất hiện từ trước mũi xe; xe máy đi sát bên xe giao hàng.":
    "停放的送货车或卡车；行人从车头前方出现；摩托车紧贴送货车行驶。",
  "Giả định: Cao trong khung giờ giao nhận hàng hoặc giờ chợ; có thể chỉ một xe máy đang tới. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：收发货或集市时段车流较多；也可能只有一辆摩托车驶来。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.224 ở đoạn có người đi bộ cắt ngang; P.130/P.131a nếu vị trí có lệnh cấm; không tự thêm biển.":
    "可能适用的标志：有行人横过的路段用 W.224；该处有禁令时用 P.130/P.131a；不要自行添加标志。",
  "Người đi bộ ló ra từ đầu xe giao hàng chứ không đi giữa hai xe đỗ. Giữ khoảng cách ngang với xe van để còn thời gian xử lý. Phương án an toàn đề xuất: Giảm tốc, tăng khoảng cách ngang, sẵn sàng dừng khi có người xuất hiện từ đầu xe giao hàng; không vượt khi tầm nhìn không đủ.":
    "行人是从送货车车头前方出现的，不是从两辆停放的车之间走出。与货车保持横向距离，才有时间反应。建议的安全做法：减速，加大横向距离，随时准备在有人从送货车车头出现时停车；视线不足时不要超车。",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện.":
    "摩托车占用对向车道避让停放的汽车，但停放车辆和弯道限制了看到对面来车的视线。",
  "Ô tô đỗ và khúc cong cùng che phần đường ngược chiều. Người lấn trái để tránh xe đỗ không thấy xe đối diện, và xe đối diện cũng không thấy họ cho đến khi đã gần. Dừng sau xe đỗ, nhìn hết đoạn cần tránh rồi nhường xe ngược chiều thì không bị kẹt giữa đường.":
    "停放的汽车和弯道一起挡住了对向路面。向左绕行的人看不见对面来车，对面来车也要到很近时才看见他。停在停放车辆后面，看清需要绕行的整段路，让对向车辆先行，就不会被困在路中间。",
  "Lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều.": "还没看清对向来车，就向左绕过停放的车辆。",
  "Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "在停放车辆后面停车或减速，看清需要绕行的整段路；障碍物在自己一侧时，让对向车辆先行。",
  "Xe máy lấn trái vượt xe đỗ ngay trước khúc cua; nhà và cây che ô tô đang tới.": "摩托车就在弯道前向左绕过停放的车辆；房屋和树木挡住了驶来的汽车。",
  "Xe máy dừng sau xe đỗ, chờ ô tô ngược chiều qua hết, rồi mới tránh khi phần đường trống.": "摩托车停在停放车辆后面，等对向汽车完全通过，路面空出后才绕行。",
  "Xe máy lấn sang phần đường ngược chiều để tránh ô tô đỗ, nhưng xe đỗ và đường cong hạn chế tầm nhìn phương tiện đối diện. Cơ chế nguy hiểm là khuất tầm nhìn do xe đỗ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lấn trái qua xe đỗ khi chưa nhìn rõ phía ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车占用对向车道避让停放的汽车，但停放车辆和弯道限制了看到对面来车的视线。危险的成因是停放车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“还没看清对向来车，就向左绕过停放的车辆”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp điện và ô tô phải tránh xe đang đỗ trên phần đường hẹp.": "需要绕过狭窄道路上停放车辆的摩托车、电动自行车和汽车。",
  "Đường hai chiều nhỏ, hơi cong; ô tô đỗ chiếm một phần làn khiến xe hai bánh phải tránh sang trái.":
    "略有弯曲的双向小路；停放的汽车占用部分车道，两轮车只能向左避让。",
  "Một ô tô đứng yên; xe máy tìm cách vượt qua; xe ngược chiều ở sau khúc cong.": "一辆静止的汽车；想要绕过去的摩托车；弯道后方的对向车辆。",
  "Giả định: Lưu lượng thấp đến trung bình nhưng không thể thấy hết xe đối diện từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少到中等，但无法从远处看到所有对向来车。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201a/b nếu có đoạn cua nguy hiểm; W.203 nếu đường thực sự thu hẹp; không bắt buộc biển riêng.":
    "可能适用的标志：有危险弯道时用 W.201a/b；道路确实变窄时用 W.203；不强制设置专门标志。",
  "Cần đợi tầm nhìn đủ xa về phía đối diện trước khi tránh; không đánh đồng với BM001 vì nguy cơ chính ở đây là xe ngược chiều. Phương án an toàn đề xuất: Dừng hoặc giảm tốc sau xe đỗ, quan sát hết đoạn cần tránh và nhường xe ngược chiều khi có chướng ngại phía mình.":
    "绕行前要等到能看清足够远的对向路面；不要与 BM001 混为一谈，因为这里的主要危险是对向车辆。建议的安全做法：在停放车辆后面停车或减速，看清需要绕行的整段路；障碍物在自己一侧时，让对向车辆先行。",
  "Nhiều ô tô đậu hàng dài trên đường Alexandre de Rhodes, quận 1, TP.HCM - Ảnh: THANH HIỆP":
    "胡志明市第一郡 Alexandre de Rhodes 街上停成长列的汽车 - 图：THANH HIỆP",
  "Xe máy ở làn phải giữa ô tô xám đỗ sát lề và ô tô xanh đang tiến lên ở làn bên trái.":
    "摩托车在右侧车道，处于靠边停放的灰色汽车和左侧车道驶来的蓝色汽车之间。",
  "Chiếc ô tô đỗ chiếm chỗ phía trước, còn ô tô xanh đang tiến lên từ phía sau.": "停放的汽车占住了前方位置，蓝色汽车正从后方驶来。",
  "Người áo xanh đứng trong khe giữa hai ô tô đỗ, một xe máy đỏ đang đến ở phía sau ô tô xám.":
    "穿蓝衣服的人站在两辆停放汽车的缝隙中，一辆红色摩托车正从灰色汽车后方驶来。",
  "Thân ô tô xám che người sắp bước ra đường khỏi tầm nhìn của người đi xe máy.": "灰色汽车的车身让摩托车骑车人看不到即将走上路面的人。",
  "Xe máy ra từ đường nhánh, cạnh ô tô xám đỗ sát góc và ô tô xanh đang đi trên đường chính.":
    "摩托车从支路驶出，旁边是停在拐角的灰色汽车，蓝色汽车正在主路上行驶。",
  "Ô tô đỗ sát góc làm người ở đường nhánh khó thấy xe đang chạy trên đường chính.": "停在拐角的汽车让支路上的人很难看到主路上行驶的车辆。",
  "Từ tay lái xe máy, thấy một người áo xanh bước ra giữa đường cạnh đầu xe giao hàng màu kem.":
    "从摩托车车把的视角，看到穿蓝衣服的人在米色送货车车头旁走到路中间。",
  "Người đi bộ vừa bước ra khỏi phần đường bị thân xe giao hàng che khuất.": "行人刚刚走出被送货车车身挡住的区域。",
  "Xe máy đi về phía đoạn đường hẹp có ô tô xám đỗ bên phải và ô tô đỏ vừa ra khỏi khúc cua.": "摩托车驶向狭窄路段，右侧停着灰色汽车，红色汽车刚从弯道驶出。",
  "Ô tô đỗ và khúc cua làm người đi xe máy khó thấy ô tô đang tới từ chiều ngược lại.": "停放的汽车和弯道让摩托车骑车人很难看到对面驶来的汽车。",
  "Ô tô dừng, đỗ sát lề đường chiếm một phần không gian lưu thông. Người điều khiển xe máy không giảm tốc, không quan sát gương chiếu hậu và không kiểm tra vùng khuất phía sau trước khi đánh lái sang trái để tránh xe đỗ. Trong khi đó, ô tô phía sau đang tiến đến, tạo nguy cơ va chạm ngang hoặc va chạm từ phía sau.":
    "靠边停放的汽车占用了部分通行空间。摩托车骑车人向左打方向避让之前，没有减速，没有看后视镜，也没有检查后方盲区。与此同时，后方汽车正在驶近，可能发生侧面碰撞或追尾。",
  "Xe đạp, xe đạp điện, xe gắn máy, xe máy điện và xe mô tô. Tình huống cũng có thể xảy ra đối với ô tô khi tránh phương tiện đang dừng, đỗ bên đường.":
    "自行车、电动自行车、轻便摩托车、电动摩托车和摩托车。汽车避让路边停放的车辆时也可能出现这种情况。",
  "Đường đô thị hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ hoặc đường có mặt cắt ngang hẹp. Thường gặp tại những tuyến đường không có khu vực đỗ xe riêng biệt và xe dừng, đỗ chiếm một phần không gian lưu thông.":
    "双向城市道路、居民区内部道路、校门前道路、市场旁道路或路面较窄的道路。常见于没有专用停车区、停放车辆占用部分通行空间的路段。",
  "Ba phương tiện chính: xe máy do người chơi điều khiển; ô tô đang đỗ sát lề phải; ô tô đang lưu thông cùng chiều từ phía sau. Phương tiện bổ sung có thể gồm xe đạp, xe máy khác hoặc ô tô đi ngược chiều để tăng độ khó.":
    "三辆主要车辆：玩家控制的摩托车；靠右边停放的汽车；从后方同向驶来的汽车。可增加自行车、其他摩托车或对向汽车来提高难度。",
  "Mật độ giao thông trung bình đến cao, thường có nhiều xe máy và ô tô lưu thông cùng chiều. Tình huống vẫn có thể xảy ra khi đường vắng. Nguy cơ tăng vào giờ đi học, tan trường, giờ đi làm và tan ca.":
    "车流中等到较多，通常有许多同向的摩托车和汽车。路上车少时也可能发生。上学、放学、上班和下班时间风险更高。",
  "Tình huống không bắt buộc có biển báo. Các biển trên là những lựa chọn tùy theo bối cảnh thực tế, không nhất thiết xuất hiện đồng thời. Không mặc định ô tô đỗ xe trái phép.":
    "此情境不强制要求标志。上面的标志是根据实际环境可选的，不一定同时出现。不要默认汽车是违规停放。",
  "Nguy cơ chính là người đi xe máy không quan sát đầy đủ phía sau trước khi thay đổi quỹ đạo. Ô tô đang đỗ tạo ra nhu cầu tránh xe nhưng không nhất thiết trực tiếp che khuất ô tô phía sau.\n\nCần mô phỏng vùng quan sát qua gương chiếu hậu, vùng mù bên trái, tín hiệu chuyển hướng và quỹ đạo của hai phương tiện. Không kết hợp tình huống mở cửa ô tô đột ngột vì đó là một cơ chế nguy hiểm khác.":
    "主要危险是骑车人改变路线前没有充分观察后方。停放的汽车使人需要避让，但不一定直接挡住后方汽车。\n\n需要模拟后视镜的视野、左侧盲区、转向信号和两车的行驶轨迹。不要与汽车突然开门的情境合并，因为那是另一种危险。",
  "Ô tô dừng, đỗ quá gần góc giao lộ, che khuất tầm nhìn giữa người điều khiển xe máy từ đường nhánh và phương tiện đang lưu thông trên đường chính. Người đi xe máy không giảm tốc hoặc không quan sát đầy đủ trước khi tiến vào giao lộ. Hai phương tiện chỉ phát hiện được nhau khi đã đến gần khu vực xung đột, làm tăng nguy cơ va chạm.":
    "汽车停得离路口拐角太近，挡住了支路摩托车骑车人与主路车辆之间的视线。骑车人进入路口前没有减速或没有充分观察。两车接近冲突区域时才发现对方，碰撞风险增加。",
  "Thường xảy ra đối với xe đạp, xe đạp điện, xe gắn máy, xe máy điện, xe mô tô và ô tô đi từ đường nhánh ra đường chính. Các phương tiện đỗ có kích thước lớn như SUV, xe bán tải, xe tải, xe khách và xe buýt có thể làm tăng phạm vi che khuất tầm nhìn.":
    "常见于从支路驶上主路的自行车、电动自行车、轻便摩托车、电动摩托车、摩托车和汽车。停放的大型车辆，如 SUV、皮卡、卡车、客车和公交车，会挡住更大范围的视线。",
  "Đường đô thị, đường nội khu dân cư, đường hẻm nối với đường chính, ngã ba, ngã tư và các giao lộ không có đèn tín hiệu. Đặc biệt nguy hiểm tại những nơi có mặt đường hẹp, phương tiện đỗ sát góc giao lộ hoặc tầm nhìn từ đường nhánh bị hạn chế.":
    "城市道路、居民区内部道路、通向主路的小巷、丁字路口、十字路口和没有信号灯的路口。路面狭窄、车辆停在拐角或支路视线受限的地方尤其危险。",
  "Ba phương tiện chính gồm một ô tô đang đỗ sát góc giao lộ, một xe máy do người chơi điều khiển từ đường nhánh và một xe máy hoặc ô tô đang lưu thông trên đường chính. Có thể bổ sung phương tiện đi từ hướng đối diện ở các cấp độ khó hơn.":
    "三辆主要车辆：停在路口拐角的汽车、玩家控制的从支路驶来的摩托车，以及主路上行驶的摩托车或汽车。更高难度可增加从对面驶来的车辆。",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng vào giờ cao điểm, giờ đi học, tan trường và tại các khu dân cư đông đúc. Đề xuất mật độ giao thông trung bình cho kịch bản mô phỏng cơ bản.":
    "任何车流情况下都可能发生，路上车少时也一样。高峰时段、上学放学时间以及人口密集的居民区风险更高。基本模拟建议采用中等车流。",
  "Tùy tổ chức giao thông thực tế, có thể xuất hiện biển W.208 – Giao nhau với đường ưu tiên; R.122 – Dừng lại; W.207 – Giao nhau với đường không ưu tiên; W.205 – Đường giao nhau; I.401 – Bắt đầu đường ưu tiên; P.130 – Cấm dừng xe và đỗ xe; P.131a – Cấm đỗ xe. Có thể bố trí vạch dừng xe 7.1 hoặc vạch nhường đường 7.2 phù hợp. Không bố trí đồng thời các biển có nội dung mâu thuẫn.":
    "根据实际交通组织，可能出现标志 W.208 – 与优先道路交叉；R.122 – 停车；W.207 – 与非优先道路交叉；W.205 – 道路交叉；I.401 – 优先道路起点；P.130 – 禁止停车；P.131a – 禁止长时间停放。可设置合适的停止线 7.1 或让行线 7.2。不要同时设置内容互相矛盾的标志。",
  "Đây là tình huống khuất tầm nhìn hai chiều tại giao lộ. Kích thước ô tô đỗ, khoảng cách từ xe đỗ đến mép đường giao nhau, góc giao lộ và tốc độ phương tiện ảnh hưởng trực tiếp đến khả năng phát hiện nguy hiểm. Người điều khiển xe máy cần giảm tốc, quan sát hai hướng, dừng nếu cần và nhường đường theo biển báo, tín hiệu và quy tắc giao nhau. Không được tiến sâu vào làn xe đang lưu thông chỉ để quan sát. Không mặc định đường rộng hơn luôn là đường ưu tiên.":
    "这是路口双向视线受阻的情境。停放汽车的大小、它到相交道路边缘的距离、路口角度和车速，都直接影响发现危险的早晚。摩托车骑车人需要减速，看两边，必要时停车，并按标志、信号和路口规则让行。不能只为了观察就深入有车行驶的车道。不要默认较宽的道路就是优先道路。",
  "Hai ô tô đỗ ven đường che khuất tầm nhìn giữa học sinh đi bộ và người điều khiển phương tiện đang lưu thông. Học sinh len qua khoảng trống giữa hai xe rồi bước xuống lòng đường khi chưa quan sát đầy đủ. Hai bên chỉ phát hiện được nhau khi khoảng cách đã quá gần, làm tăng nguy cơ va chạm.":
    "路边停放的两辆汽车挡住了步行学生与行驶车辆驾驶人之间的视线。学生从两车之间的空隙穿出，没有充分观察就走上路面。双方距离已经太近时才发现对方，碰撞风险增加。",
  "Tình huống thường xảy ra giữa người đi bộ và các phương tiện đang lưu thông như xe đạp, xe đạp điện, xe gắn máy, xe mô tô, ô tô con, xe tải và xe buýt. Các phương tiện có thân xe cao như SUV, xe bán tải, xe tải và xe khách khi đỗ ven đường có thể làm tăng mức độ che khuất học sinh.":
    "通常发生在行人与行驶车辆之间，如自行车、电动自行车、轻便摩托车、摩托车、小汽车、卡车和公交车。SUV、皮卡、卡车和客车等车身较高的车辆停在路边时，更容易挡住学生。",
  "Đường đô thị một chiều hoặc hai chiều, đường nội khu dân cư, đường trước cổng trường, đường ven chợ và các tuyến đường có nhiều ô tô đỗ nối tiếp sát lề. Nguy cơ tăng tại những đoạn đường có tầm nhìn hạn chế hoặc thiếu vị trí sang đường thuận tiện cho người đi bộ.":
    "单向或双向城市道路、居民区内部道路、校门前道路、市场旁道路，以及许多汽车靠边连续停放的道路。视线受限或行人缺少方便过街位置的路段风险更高。",
  "Hai ô tô đang đỗ nối tiếp nhau sát lề đường; một xe máy hoặc ô tô đang lưu thông trên đường; một học sinh đi bộ chuẩn bị sang đường từ khoảng trống giữa hai ô tô. Có thể bổ sung phương tiện đi ngược chiều ở các cấp độ khó hơn.":
    "两辆靠边前后停放的汽车；一辆在路上行驶的摩托车或汽车；一名准备从两车空隙过马路的步行学生。更高难度可增加对向车辆。",
  "Tình huống có thể xảy ra ở mọi mật độ giao thông, kể cả khi đường vắng. Nguy cơ tăng tại khu vực có nhiều xe dừng, đỗ vào giờ đưa đón học sinh, giờ tan trường và giờ cao điểm. Mật độ giao thông trung bình được đề xuất cho kịch bản mô phỏng cơ bản.":
    "任何车流情况下都可能发生，路上车少时也一样。接送学生、放学和高峰时段，停车较多的区域风险更高。基本模拟建议采用中等车流。",
  "Các biển báo trên được lựa chọn tùy theo hiện trường. Không bắt buộc xuất hiện đồng thời và không mặc định hai ô tô đang đỗ trái phép. Cần đối chiếu quy chuẩn báo hiệu đường bộ hiện hành trước khi dựng chính thức.":
    "上面的标志根据现场选用。不一定同时出现，也不要默认两辆汽车是违规停放。正式制作前需要核对现行道路标志规范。",
  "Đây là tình huống khuất tầm nhìn hai chiều. Học sinh không nhìn thấy phương tiện đang tới và người lái xe cũng không nhìn thấy học sinh do thân ô tô đang đỗ che khuất. Chiều cao của học sinh, chiều cao phương tiện đỗ, khoảng cách giữa hai xe và tốc độ phương tiện đang lưu thông ảnh hưởng đến khả năng phát hiện nguy hiểm.\n\nHọc sinh cần tránh sang đường giữa hai xe đỗ, lựa chọn vị trí thông thoáng, dừng lại quan sát hai hướng và chỉ qua đường tại nơi được phép khi an toàn. Người điều khiển phương tiện cần giảm tốc khi đi qua khu vực có tầm nhìn hạn chế.":
    "这是双向视线受阻的情境。停放的汽车车身挡住视线，学生看不见驶来的车辆，驾驶人也看不见学生。学生身高、停放车辆的高度、两车间距和行驶车辆的速度都会影响发现危险的早晚。\n\n学生应避免从两辆停放的车之间过马路，选择开阔的位置，停下来看两边，只在允许的地方、安全时过马路。驾驶人经过视线受限的区域时需要减速。",
};
export default dict;
