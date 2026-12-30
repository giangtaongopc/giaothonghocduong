// Từ điển Thoát Điểm Mù – nhóm 22 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm.":
    "汽车从强烈阳光下驶入光线不足的隧道；司机暂时较难识别隧道开头的慢车或障碍物。",
  "Từ ngoài nắng gắt vào hầm tối, mắt người lái cần vài giây để quen. Trong lúc đó xe đang đi chậm hay vật cản ở đầu hầm gần như không nhìn thấy. Giảm tốc trước cửa hầm, bật đèn chiếu gần và giãn khoảng cách để bù cho mấy giây mắt chưa quen.":
    "从强烈阳光下进入黑暗隧道，司机的眼睛需要几秒钟适应。这段时间里，隧道入口附近的慢车或障碍物几乎看不见。在隧道口前减速，打开近光灯并拉大距离，弥补眼睛还没适应的几秒钟。",
  "Vào hầm tốc độ cao, không bật đèn chiếu gần.": "高速进入隧道，不开近光灯。",
  "Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "适当减速，打开近光灯，增加距离，进入隧道时适应光线变化。",
  "Trưa nắng gắt, bạn lái ô tô vào hầm với tốc độ ≈ 60 km/h và không bật đèn. Từ ngoài nắng nhìn vào, đầu hầm chỉ là một khoảng đen. Mắt chưa kịp quen thì đuôi chiếc xe tải chở nặng đang đi chậm đã hiện ra ngay trước mặt, phanh không kịp.":
    "正午阳光强烈，你以 ≈ 60 km/h 开汽车进入隧道，没有开灯。从阳光下看去，隧道口只是一片黑。眼睛还没适应，一辆缓慢行驶的重载卡车车尾就出现在眼前，来不及刹车。",
  "Thấy biển “Đường hầm”, bạn giảm tốc và bật đèn chiếu gần từ trước cửa hầm. Vào hầm chậm lại, mắt có thêm mấy giây để quen với bóng tối, bạn nhận ra xe tải từ xa rồi đi phía sau, giữ khoảng cách.":
    "看到“隧道”标志，你在隧道口前就减速并打开近光灯。慢慢进入隧道，眼睛多了几秒适应黑暗，你从远处认出卡车，然后跟在后面，保持距离。",
  "Ô tô đi từ ngoài trời nắng gắt vào hầm thiếu sáng; người lái tạm thời giảm khả năng nhận diện xe đang đi chậm hoặc vật cản ở đoạn đầu hầm. Cơ chế nguy hiểm là khả năng thích nghi ánh sáng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào hầm tốc độ cao, không bật đèn chiếu gần. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车从强烈阳光下驶入光线不足的隧道；司机暂时较难识别隧道开头的慢车或障碍物。危险的成因是眼睛适应光线变化的能力：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“高速进入隧道，不开近光灯”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô đi từ ngoài nắng vào hầm, vật cản và xe đi chậm khó thấy.": "从阳光下进入隧道的汽车；难以看见的障碍物和慢车。",
  "Cửa hầm đường bộ có vùng chuyển tiếp sáng tối rõ rệt.": "明暗过渡非常明显的道路隧道口。",
  "Ô tô vào hầm; xe phía trước đi chậm; tường và đèn hầm.": "进入隧道的汽车；前方慢车；隧道壁和隧道灯。",
  "Giả định: Trung bình, xe có xu hướng dồn khi vào cửa hầm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等，进入隧道口时容易拥挤。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.240 đường hầm khi có bố trí, biển giới hạn tốc độ và khoảng cách.":
    "可能适用的标志：有设置时用隧道标志 W.240，以及限速和车距标志。",
  "Mắt mất thời gian thích nghi vùng tối; bật đèn phù hợp, giảm tốc trước cửa hầm, giữ khoảng cách an toàn. Phương án an toàn đề xuất: Giảm tốc phù hợp, bật đèn chiếu gần, tăng khoảng cách và thích nghi thay đổi ánh sáng khi vào hầm.":
    "眼睛需要时间适应黑暗区域；打开合适的灯，在隧道口前减速，保持安全距离。建议的安全做法：适当减速，打开近光灯，增加距离，进入隧道时适应光线变化。",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm.":
    "驶出隧道时，外面的强光使司机眩目，难以发现隧道口附近的人或车辆。",
  "Ra khỏi hầm, ánh sáng ngoài trời đột ngột làm người lái bị chói. Người hoặc xe ngay ở cửa hầm bị luồng sáng đó che mất. Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, chỉ tăng tốc khi mắt đã nhìn rõ.":
    "驶出隧道时，外面的光突然让司机眩目。隧道口的人或车辆被强光遮住。在出口前减速，保持正确车道和距离，眼睛看清楚后才加速。",
  "Rời hầm với tốc độ cao khi mắt bị chói.": "眼睛眩目时仍高速离开隧道。",
  "Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "在出口前减速，保持正确车道和距离，根据光线条件观察后再加速。",
  "Sắp ra khỏi hầm, ánh nắng ở cửa hầm hắt thẳng vào mắt nhưng bạn vẫn giữ ≈ 54 km/h. Phía ngoài, hàng xe chờ đèn đỏ đã kéo dài về gần cửa hầm, chìm trong quầng sáng. Khi bạn nhận ra ô tô cuối hàng thì đã quá gần.":
    "快出隧道时，出口的阳光直射眼睛，但你仍保持 ≈ 54 km/h。外面等红灯的车队已排到隧道口附近，淹没在强光里。你认出队尾的汽车时已经太近。",
  "Còn trong hầm, bạn đã giảm tốc, hạ tấm chắn nắng và giữ đúng làn. Ra tới cửa hầm, tốc độ chỉ ≈ 29 km/h nên bạn kịp nhìn ra hàng xe chờ đèn đỏ, dừng lại phía sau. Đèn xanh, mắt đã nhìn rõ, bạn mới tăng tốc dần.":
    "还在隧道里时，你就减速，放下遮阳板，走正确车道。到隧道口时速度只有 ≈ 29 km/h，所以你及时看出等红灯的车队，并在后面停下。绿灯亮起、眼睛看清楚后，你才逐渐加速。",
  "Khi ra khỏi hầm, ánh sáng ngoài trời mạnh làm tài xế bị chói và khó phát hiện người hoặc phương tiện ngay khu vực cửa hầm. Cơ chế nguy hiểm là lóa sáng cửa hầm: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rời hầm với tốc độ cao khi mắt bị chói. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "驶出隧道时，外面的强光使司机眩目，难以发现隧道口附近的人或车辆。危险的成因是隧道口眩光：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“眼睛眩目时仍高速离开隧道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô ra khỏi hầm bị chói mạnh, xe phía trước có thể bị chìm trong vùng sáng.": "驶出隧道时严重眩目的汽车；前方车辆可能淹没在明亮区域。",
  "Cửa ra hầm hướng về phía mặt trời hoặc trời nắng gắt.": "朝向太阳或强烈阳光的隧道出口。",
  "Ô tô ra hầm; xe máy/ô tô phía trước nếu loại hầm cho phép; vách hầm.": "驶出隧道的汽车；隧道类型允许时，前方的摩托车/汽车；隧道壁。",
  "Giả định: Trung bình, thường xe chạy liên tục nên không có thời gian điều chỉnh mắt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，车辆通常连续行驶，所以眼睛没有时间调整。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển tốc độ, biển đường hầm W.240 theo tuyến; không cần biển nắng riêng.":
    "可能适用的标志：按路线设置速度标志和隧道标志 W.240；不需要单独的眩光标志。",
  "Từ tối ra sáng gây lóa tạm thời, khác BM106 vào tối; giữ tốc độ kiểm soát trước khi ra và tránh phanh/đánh lái bất ngờ. Phương án an toàn đề xuất: Giảm tốc trước cửa ra, giữ đúng làn và khoảng cách, quan sát theo điều kiện ánh sáng trước khi tăng tốc.":
    "从黑暗到明亮会造成暂时眩目，与 BM106 进入黑暗不同；出口前控制速度，避免突然刹车/打方向。建议的安全做法：在出口前减速，保持正确车道和距离，根据光线条件观察后再加速。",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn.":
    "故障摩托车或汽车停在隧道里，前方大型车辆挡住停着的车，后面的人看不见，发现距离因此缩短。",
  "Xe lớn chạy phía trước che chiếc xe hỏng đang dừng trong hầm. Khi xe lớn tránh sang làn khác, xe hỏng hiện ra rất gần với người đi sau. Giảm tốc và giữ khoảng cách đủ dừng; nếu mình là xe gặp sự cố thì bật cảnh báo và báo đơn vị quản lý hầm.":
    "前方大型车辆挡住停在隧道里的故障车。大型车辆避到别的车道时，故障车出现在离后车很近的地方。减速，保持足够停车的距离；如果自己的车出故障，就打开警示灯并通知隧道管理单位。",
  "Xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm.": "大型车辆挡住隧道里的故障车，后车仍继续快速行驶。",
  "Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "减速、保持距离并准备停车；如果自己的车出故障，就打开警示灯，按规定通知隧道管理单位。",
  "Trong hầm, bạn chạy ≈ 58 km/h và bám sát sau một xe tải. Phía trước có ô tô chết máy, đã bật đèn khẩn cấp và đặt biển báo, nhưng thùng xe tải che kín nên bạn không hề biết. Xe tải lách sang làn trái, chiếc xe hỏng hiện ra ngay trước mặt. Làn trái đang có xe, bạn phanh không kịp.":
    "在隧道里，你以 ≈ 58 km/h 紧跟在一辆卡车后面。前方有一辆熄火汽车，已打开危险报警灯并放好警告牌，但卡车车厢完全挡住，你根本不知道。卡车避到左侧车道，故障车就在眼前出现。左侧车道有车，你来不及刹车。",
  "Đi sau xe tải trong hầm, bạn giảm tốc để giãn khoảng cách. Xe tải vừa chuyển làn, bạn thấy đèn khẩn cấp và biển cảnh báo từ xa, dừng hẳn trước biển. Chờ xe ở làn trái đi qua hết, bạn nhìn gương, bật xi nhan trái rồi mới chạy chậm vòng qua.":
    "在隧道里跟在卡车后面，你减速拉大距离。卡车刚变道，你就从远处看见危险报警灯和警告牌，在牌子前完全停下。等左侧车道的车辆都过去后，你看后视镜，打左转向灯，才慢慢绕过去。",
  "Điều 26 khoản 2 là việc người lái xe hỏng phải làm: đưa xe vào vị trí dừng khẩn cấp; nếu không di chuyển được thì bật đèn khẩn cấp, đặt biển hoặc đèn cảnh báo phía sau xe và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý hầm.":
    "第26条第2款是故障车司机必须做的事：把车移到紧急停车位置；无法移动时，打开危险报警灯，在车后放置警告牌或警告灯，并立即通知交警或隧道管理部门。",
  "Xe máy hoặc ô tô bị hỏng dừng trong hầm, một xe lớn chạy ở phía trước che khuất phương tiện dừng đối với người đi sau, khiến khoảng cách phát hiện bị rút ngắn. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe sau tiếp tục chạy nhanh dù xe lớn chắn xe hỏng trong hầm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "故障摩托车或汽车停在隧道里，前方大型车辆挡住停着的车，后面的人看不见，发现距离因此缩短。危险的成因是公路隧道内观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“大型车辆挡住隧道里的故障车，后车仍继续快速行驶”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô gặp phương tiện hỏng trong hầm bị xe tải đi trước chắn.": "隧道里遇到故障车的汽车，视线被前方卡车挡住。",
  "Đoạn hầm đường bộ có một hoặc nhiều làn cùng chiều, không gian né hạn chế.": "同向一条或多条车道的道路隧道，避让空间有限。",
  "Xe tải đi phía trước; ô tô người chơi; ô tô bị hỏng dừng phía trước.": "前方卡车；玩家的汽车；更前方停着的故障汽车。",
  "Giả định: Trung bình, tốc độ trong hầm tạo quãng phanh cần thiết. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等，隧道内的速度决定需要的刹车距离。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.240 và biển tốc độ trong hầm; tín hiệu làn và cảnh báo sự cố nếu có.":
    "可能适用的标志：隧道内 W.240 和速度标志；如有，则有车道信号和故障警告。",
  "Xe tải che xe dừng, môi trường hầm hạn chế đường thoát; phải duy trì khoảng cách nhìn đủ mặt đường, tuân thủ điều khiển hầm. Phương án an toàn đề xuất: Giảm tốc giữ khoảng cách và sẵn sàng dừng; nếu là xe gặp sự cố, bật cảnh báo, thông báo quản lý hầm theo quy định.":
    "卡车挡住停车车辆，隧道环境的避让出口有限；必须保持能看清足够路面的距离，服从隧道交通控制。建议的安全做法：减速、保持距离并准备停车；如果自己的车出故障，就打开警示灯，按规定通知隧道管理单位。",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong.":
    "隧道内连续弯道，隧道壁挡住观察角度。驶来的车辆只有通过弯道后，才发现前方慢车或停着的车。",
  "Vách hầm ở đoạn cong che xe đang đi chậm hay dừng phía trước. Người lái chỉ thấy xe đó sau khi qua khúc cong, lúc quãng phanh còn rất ngắn. Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng và không vượt trong hầm.":
    "弯道处的隧道壁挡住前方慢行或停着的车。司机过了弯才看见，那时刹车距离已经很短。根据视线和限速标志慢行，保持足够停车的距离，不在隧道内超车。",
  "Ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng.": "在隧道里快速过弯，然后在停着的车前急刹车。",
  "Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.": "根据视线和限速标志慢行，保持足够停车的距离，不在隧道内超车。",
  "Biển trong hầm ghi tốc độ tối đa 50 km/h nhưng bạn vẫn ôm cua ≈ 65 km/h. Vách hầm phía trong khúc cong che kín đoạn đường phía trước. Qua khúc cong, bạn mới thấy dòng xe đang ùn, dừng ở cả hai làn. Bạn phanh gấp nhưng không còn đủ chỗ.":
    "隧道内标志写着最高 50 km/h，但你仍以 ≈ 65 km/h 过弯。弯道内侧的隧道壁完全挡住前方道路。过弯后你才看见两条车道都停满拥堵车辆。你急刹车，但空间已不够。",
  "Thấy biển tốc độ và khúc cong, bạn giảm còn ≈ 36 km/h, giữ đúng làn, không vượt. Đi chậm vừa với quãng nhìn thấy được, bạn nhận ra dòng xe đang dừng và còn đủ chỗ phanh nhẹ. Khi dòng xe nhích đi, bạn đi theo và giữ khoảng cách.":
    "看到限速标志和弯道，你减到 ≈ 36 km/h，走正确车道，不超车。以适合可见距离的速度行驶，你认出前方停着的车流，还有足够空间轻轻刹车。车流向前移动时，你跟着走并保持距离。",
  "Hầm có đoạn cong liên tiếp khiến vách hầm che góc quan sát. Xe đang tới chỉ phát hiện phương tiện đi chậm hay dừng ở phía trước sau khi qua đoạn cong. Cơ chế nguy hiểm là giảm quan sát trong hầm đường bộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua trong hầm nhanh rồi phanh gấp trước xe dừng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "隧道内连续弯道，隧道壁挡住观察角度。驶来的车辆只有通过弯道后，才发现前方慢车或停着的车。危险的成因是公路隧道内观察能力下降：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在隧道里快速过弯，然后在停着的车前急刹车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô đi qua đoạn hầm cong không thấy xe dừng sau góc.": "驶过弯曲隧道的汽车，看不到转角后停着的车。",
  "Hầm có đường cong, vách bê tông che đường nhìn dọc làn.": "弯曲隧道，混凝土壁挡住沿车道的视线。",
  "Ô tô người chơi; xe phía trước dừng/đi chậm; vách hầm chắn.": "玩家的汽车；前方停着/慢行的车；挡住视线的隧道壁。",
  "Giả định: Thấp đến trung bình; nguy cơ không phụ thuộc đông vì tầm nhìn hình học cố định. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少到中等；危险不取决于车多少，因为隧道几何形状固定了视线。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.240, biển tốc độ và biển/cảnh báo điện tử nếu hệ thống có.": "可能适用的标志：W.240、速度标志，以及系统有配置时的电子标志/警告。",
  "Vách hầm che tầm nhìn tự nhiên, không phải xe lớn; tốc độ phải phù hợp với khoảng cách nhìn thấy được trong đường cong. Phương án an toàn đề xuất: Đi chậm theo tầm nhìn và biển tốc độ, giữ khoảng cách đủ dừng, không vượt xe trong hầm.":
    "天然挡住视线的是隧道壁，不是大型车辆；速度必须适合弯道内的可见距离。建议的安全做法：根据视线和限速标志慢行，保持足够停车的距离，不在隧道内超车。",
  "Trong hầm đường bộ, ô tô xanh không bật đèn đang tới gần đuôi xe tải chở nặng chạy chậm cùng làn.":
    "道路隧道内，没开灯的蓝色汽车正驶近同车道一辆慢行重载卡车的车尾。",
  "Vừa từ nắng vào hầm, mắt chưa quen tối thì xe tải chạy chậm đã ở ngay trước.": "刚从阳光进入隧道，眼睛还没适应黑暗，慢行卡车就已在前方不远。",
  "Ô tô xanh vừa ra khỏi cửa hầm, phía trước là hàng ô tô đang dừng chờ đèn đỏ ở ngã tư.": "蓝色汽车刚驶出隧道口，前方一排汽车在十字路口等红灯。",
  "Ra khỏi hầm bị chói nắng, hàng xe chờ đèn đỏ đã kéo về gần cửa hầm.": "驶出隧道时阳光眩目，等红灯的车队已排到隧道口附近。",
  "Trong hầm, xe tải vừa lách sang làn trái, trước ô tô xanh lộ ra ô tô vàng bị hỏng, cọc tiêu và biển cảnh báo.":
    "隧道内，卡车刚避到左侧车道，蓝色汽车前方露出故障黄色汽车、标柱和警告牌。",
  "Xe tải lách ra, ô tô xanh bám sát phía sau mới thấy xe hỏng nằm giữa làn.": "卡车避开，紧跟在后的蓝色汽车才看见停在车道中央的故障车。",
  "Ô tô xanh ôm khúc cong trong hầm, phía trước ô tô và xe tải đang dừng kín cả hai làn.": "蓝色汽车通过隧道弯道，前方汽车和卡车停着，占满两条车道。",
  "Vách hầm cong che mất dòng xe đang ùn lại phía trước.": "弯曲的隧道壁挡住前方拥堵的车流。",
};
export default dict;
