// Từ điển Thoát Điểm Mù – nhóm 7 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua.":
    "集装箱卡车为右转而向外大幅打方向，形成假的空隙；摩托车挤进内侧，被挂车扫过。",
  "Container phải lấy lái rộng sang trái trước khi rẽ phải, mở ra một khoảng trống bên phải trông như mời xe chen vào. Khoảng trống đó là chỗ rơ-moóc sắp quét qua, lại nằm ở hông phải mà tài xế khó thấy. Giữ hẳn phía sau container cho đến khi xe rẽ xong thì xe máy ở ngoài đường quét.":
    "集装箱卡车右转前必须先向左大幅打方向，右侧空出的位置看起来像在邀请别人进去。那里正是挂车即将扫过的地方，而且在司机很难看见的右侧。在集装箱卡车转完之前完全留在后面，摩托车就在扫过的范围之外。",
  "Thấy container đánh lái rộng thì chen vào khoảng trống bên phải.": "看到集装箱卡车向外打方向，就挤进右侧空隙。",
  "Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "认清挂车的轨迹，完全留在后面和扫过范围之外；不要挤进假的空隙。",
  "Container xi nhan phải, chậm lại rồi lấn sang sát tim đường để lấy lái rộng – bên phải mở ra một khoảng trống như mời vượt. Bạn tăng ga lách vào khoảng trống đó; đầu kéo rẽ cắt ngang trước mặt, rơ-moóc gập vào phía trong cua quét đúng chỗ bạn.":
    "集装箱卡车打右转向灯，减速后靠到路中线旁，向外打方向——右侧空出一块，好像在邀请你超车。你加速钻进去；牵引车从你面前横转过去，挂车向弯道内侧折过来，正好扫到你的位置。",
  "Thấy container xi nhan phải và lấy lái sang trái, bạn hiểu đó là chỗ rơ-moóc sắp quét qua: giảm tốc, dừng hẳn phía sau đuôi rơ-moóc, chờ cả rơ-moóc rẽ xong khỏi đường chính rồi mới đi thẳng.":
    "看到集装箱卡车打右转向灯又向左打方向，你明白那是挂车即将扫过的地方：减速，完全停在挂车后面，等整个挂车离开主路转完后才直行。",
  "Xe container lấy lái rộng để rẽ phải, tạo khoảng trống giả; xe máy chen vào phía trong và bị rơ-moóc quét qua. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy container đánh lái rộng thì chen vào khoảng trống bên phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "集装箱卡车为右转而向外大幅打方向，形成假的空隙；摩托车挤进内侧，被挂车扫过。危险的成因是盲区加上转弯车辆的行驶轨迹：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“看到集装箱卡车向外打方向，就挤进右侧空隙”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Container rẽ phải và xe máy cố luồn vào khoảng trống phía trong.": "右转的集装箱卡车和想钻进内侧空隙的摩托车。",
  "Ngã tư rộng vừa đủ cho đầu kéo lấy lái, cạnh góc cua có lề đường.": "宽度刚够牵引车打方向的路口，弯角旁有路缘。",
  "Đầu kéo, rơ-moóc dài; một xe máy chạy sát trong cua phải.": "牵引车和长挂车；紧靠右转弯内侧的摩托车。",
  "Giả định: Trung bình trên tuyến xe hàng; xe máy dễ hiểu nhầm khoảng trống được mở ra. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：货运路线上中等；骑车人容易误解那块空出来的空间。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Đèn xi nhan, biển hướng đi và làn rẽ nếu có; không đặt biển giả cảnh báo quét đuôi.":
    "可能适用的标志：转向灯、方向标志，如有则为转弯车道；不要设置虚假的扫尾警告标志。",
  "Đầu xe container lấy lái sang trái trước khi rẽ phải không phải mời xe máy vượt; phải dự đoán quỹ đạo phần đuôi kéo. Phương án an toàn đề xuất: Nhận diện quỹ đạo rơ-moóc, giữ hẳn phía sau và ngoài phạm vi quét; không chen vào khe trống giả.":
    "集装箱卡车右转前车头向左打，并不是邀请摩托车超车；必须预判挂车部分的轨迹。建议的安全做法：认清挂车的轨迹，完全留在后面和扫过范围之外；不要挤进假的空隙。",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác.":
    "掉头的卡车占用多条车道；司机正专注观察其他方向时，摩托车想从车头前绕过去。",
  "Xe tải quay đầu chắn nhiều làn, và khoảng ngay trước mũi xe cao nằm dưới tầm mắt tài xế. Tài xế lại đang tập trung nhìn các hướng khác, nên xe máy vượt qua đầu xe gần như vô hình. Giảm tốc, giữ khoảng cách và chờ xe quay đầu xong thì xe máy không lọt vào phạm vi quay.":
    "掉头的卡车挡住多条车道，而高高的车头正前方低于司机视线。司机又正专注看其他方向，所以从车头前驶过的摩托车几乎看不见。减速，保持距离，等卡车掉头完成，摩托车就不会进入转弯范围。",
  "Cố vượt đầu xe tải đang quay đầu.": "想从正在掉头的卡车车头前超过去。",
  "Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "减速，保持距离，等大型车辆掉头完成；不要进入转弯范围和车头盲区。",
  "Xe tải bên kia dải phân cách xi nhan trái, quay đầu qua chỗ mở; cung quay rộng nên thân xe chắn hai làn ô tô chiều bạn, mũi xe lấn vào làn xe máy. Bạn tăng ga lách sát bó vỉa cố qua trước mũi xe – sát mũi xe cao là chỗ tài xế không thấy, mũi xe tiếp tục quét tới.":
    "隔离带另一侧的卡车打左转向灯，从开口处掉头；转弯半径大，车身挡住你这一侧的两条汽车道，车头伸进摩托车道。你加速贴着路缘想从车头前过去——高车头的正前方正是司机看不见的地方，车头继续向你扫来。",
  "Thấy xe tải quay đầu cắt sang chiều mình, bạn giảm tốc, dừng cách xa phạm vi quay. Xe tải quay đầu xong vào làn ô tô và chạy đi, bạn mới đi tiếp ở làn xe máy.":
    "看到卡车掉头转到自己这一侧，你减速，停在远离转弯范围的地方。卡车掉头完成，进入汽车道并开走后，你才在摩托车道继续行驶。",
  "Xe tải quay đầu chiếm nhiều làn; xe máy cố vượt qua mũi xe tại lúc tài xế tập trung quan sát các hướng khác. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cố vượt đầu xe tải đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "掉头的卡车占用多条车道；司机正专注观察其他方向时，摩托车想从车头前绕过去。危险的成因是盲区加上转弯车辆的行驶轨迹：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“想从正在掉头的卡车车头前超过去”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe tải quay đầu; xe máy cố vượt qua khu vực đầu xe.": "掉头的卡车；想从车头区域通过的摩托车。",
  "Đường hai chiều có chỗ quay đầu hoặc giao lộ cho phép quay đầu.": "有掉头开口的双向道路，或允许掉头的路口。",
  "Xe tải đang quay đầu chiếm nhiều phần đường; xe máy áp sát đầu xe.": "正在掉头、占用大部分路面的卡车；紧靠车头的摩托车。",
  "Giả định: Mật độ trung bình, khoảng chờ quay đầu làm xe máy nôn nóng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等，等待掉头让骑车人急躁。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển cho phép/cấm quay đầu và vạch kẻ nếu có; không tự thêm biển.":
    "可能适用的标志：允许或禁止掉头的标志，如有则加标线；不要自行添加标志。",
  "Xe tải cần không gian rất lớn khi quay đầu; không vượt trước mũi hoặc len sát thân xe ngay trong lúc xe đang xoay. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách, chờ xe lớn quay đầu xong; không đi vào phạm vi quay và góc khuất mũi xe.":
    "卡车掉头需要很大的空间；车辆正在转动时，不要从车头前超过，也不要紧贴车身挤过。建议的安全做法：减速，保持距离，等大型车辆掉头完成；不要进入转弯范围和车头盲区。",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe.": "汽车在窄路上掉头；摩托车驶进车后或车侧的盲区。",
  "Ô tô quay đầu trên đường hẹp phải tiến lùi nhiều lần, và đuôi, hông xe là những chỗ tài xế khó thấy. Xe máy bám sát đuôi đi vào đúng chỗ ô tô sắp lùi hoặc quét qua. Dừng ngoài quỹ đạo quay và chờ ô tô quay xong thì hai xe không chung một khoảng đường.":
    "汽车在窄路上掉头要前进后退好几次，车尾和车侧是司机很难看见的地方。紧跟车尾的摩托车正好进入汽车即将倒车或扫过的位置。停在转弯轨迹之外，等汽车转完，两车就不会占用同一段路。",
  "Bám đuôi ô tô đang quay đầu trong đường hẹp.": "在窄路上紧跟正在掉头的汽车车尾。",
  "Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "停在转弯轨迹之外，留出空间让汽车完成动作；只有方向明确时才走。",
  "Ô tô phía trước bật xi nhan trái, chậm lại rồi dừng để quay đầu trên phố hẹp. Bạn bám sát rồi lấn sang trái vượt đúng lúc ô tô đánh hết lái sang trái – xe máy nằm ở góc khuất sau trái của ô tô, đầu xe quét vào bạn.":
    "前方汽车打左转向灯，减速后停下，准备在窄街上掉头。你紧跟着，又向左超车，正好汽车把方向向左打满——摩托车处在汽车左后盲区，车头扫到你。",
  "Thấy ô tô xi nhan trái và chậm lại, bạn giữ khoảng cách, dừng ngoài cả vùng ô tô tiến – lùi. Ô tô tiến, lùi, tiến ba nhịp mới quay đầu xong vào làn bên kia; lúc đó bạn mới đi tiếp.":
    "看到汽车打左转向灯并减速，你保持距离，停在汽车前进后退的整个范围之外。汽车前进、后退、再前进三次才掉头进入另一侧车道；这时你才继续走。",
  "Ô tô thực hiện quay đầu trên đường hẹp; xe máy di chuyển vào vùng khuất phía sau hoặc bên hông xe. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám đuôi ô tô đang quay đầu trong đường hẹp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车在窄路上掉头；摩托车驶进车后或车侧的盲区。危险的成因是盲区加上转弯车辆的行驶轨迹：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在窄路上紧跟正在掉头的汽车车尾”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô quay đầu cùng xe máy theo quá sát phía sau.": "掉头的汽车和跟得太近的摩托车。",
  "Đường phố hẹp, xe ô tô phải đánh lái nhiều nhịp.": "狭窄街道，汽车需要多次打方向。",
  "Ô tô quay đầu; xe máy đi vào khuất đuôi và hông; phương tiện ngược chiều.": "掉头的汽车；进入车尾和车侧盲区的摩托车；对向车辆。",
  "Giả định: Trung bình, dòng xe thường chậm vì ô tô quay đầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，汽车掉头时车流通常变慢。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển quay đầu hay cấm quay đầu, vạch phân chia theo thực tế tuyến đường.":
    "可能适用的标志：允许或禁止掉头的标志、分隔线，按道路实际情况设置。",
  "Lúc quay đầu, phía đuôi có thể quét rộng và xe phải lùi chỉnh lái; giữ khoảng cách, không bám vào quỹ đạo đang thay đổi. Phương án an toàn đề xuất: Dừng ngoài quỹ đạo quay, tạo khoảng trống cho xe hoàn thành thao tác; chỉ đi khi hướng đi đã rõ.":
    "掉头时车尾可能向外扫得很宽，汽车还要倒车调整；保持距离，不要跟进正在变化的轨迹。建议的安全做法：停在转弯轨迹之外，留出空间让汽车完成动作；只有方向明确时才走。",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn.":
    "牵引车转弯时，挂车车轮行驶在前轮轨迹的内侧；紧靠弯角的两轮车可能被卷入。",
  "Khi xe đầu kéo rẽ, bánh rơ-moóc đi lẹm vào phía trong góc cua hơn bánh trước. Người đứng sát góc cua thấy đầu xe đã qua nên tưởng an toàn, trong khi rơ-moóc vẫn đang tiến vào chỗ họ. Tránh xa cả vùng bánh sau cắt góc và chờ xe qua hết thì không bị cuốn vào.":
    "牵引车转弯时，挂车车轮比前轮更靠近弯道内侧。站在弯角的人看到车头已经过去，以为安全了，而挂车还在向他们靠近。远离后轮切过的整个区域，等车完全通过，就不会被卷入。",
  "Bám sát phía trong bánh rơ-moóc ở khúc cua.": "在弯道紧贴挂车车轮内侧。",
  "Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "与挂车保持距离，避开后轮切过的整个区域；观察牵引车是否转向。",
  "Xe đầu kéo xi nhan phải, chậm lại để rẽ vào cổng kho. Bạn vượt lên bên phải rơ-moóc rồi dừng sát mép đường ở góc cổng chờ đầu kéo qua. Đầu kéo đi qua trước mặt nên tưởng đã an toàn – nhưng bánh rơ-moóc đi lẹm vào phía trong cua, quét đúng chỗ bạn đứng.":
    "牵引车打右转向灯，减速准备转进仓库大门。你从挂车右侧超上去，停在门角的路边等牵引车过去。牵引车从面前驶过，你以为安全了——但挂车车轮切向弯道内侧，正好扫到你站的位置。",
  "Thấy xe đầu kéo xi nhan phải, bạn giữ khoảng cách, dừng hẳn phía sau đuôi rơ-moóc – ngoài cả vùng bánh sau cắt góc. Chờ cả đoàn xe vào hẳn bãi kho rồi mới đi thẳng.":
    "看到牵引车打右转向灯，你保持距离，完全停在挂车后面——在后轮切过的整个区域之外。等整列车完全进入仓库场地后才直行。",
  "Xe đầu kéo rẽ, bánh rơ-moóc đi vào phía trong quỹ đạo bánh trước; xe hai bánh sát góc cua có thể bị cuốn. Cơ chế nguy hiểm là điểm mù + quỹ đạo xe rẽ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát phía trong bánh rơ-moóc ở khúc cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "牵引车转弯时，挂车车轮行驶在前轮轨迹的内侧；紧靠弯角的两轮车可能被卷入。危险的成因是盲区加上转弯车辆的行驶轨迹：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在弯道紧贴挂车车轮内侧”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp đi sát bánh sau rơ-moóc xe đầu kéo đang rẽ.": "紧靠正在转弯的牵引车挂车后轮行驶的摩托车、自行车。",
  "Góc đường hẹp hoặc cửa kho, xe đầu kéo rẽ qua góc vuông.": "狭窄的街角或仓库门口，牵引车要转过直角弯。",
  "Đầu kéo, rơ-moóc dài; xe hai bánh ở góc trong; bánh sau rơ-moóc.": "牵引车和长挂车；内侧弯角的两轮车；挂车后轮。",
  "Giả định: Lưu lượng không nhất thiết đông; xung đột do quỹ đạo bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流不一定多；冲突来自后轮的轨迹。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển hạn chế xe lớn/biển hướng rẽ tùy nơi; không cần biển cho tình huống tự thân.":
    "可能适用的标志：视地点设置限制大型车辆的标志或转向标志；此情境本身不需要标志。",
  "Cho thấy đường đi bánh sau cắt vào phía trong so với bánh đầu kéo; người chơi phải đứng ngoài toàn bộ quỹ đạo quét. Phương án an toàn đề xuất: Giữ khoảng cách khỏi rơ-moóc, tránh toàn bộ vùng bánh sau cắt góc; quan sát chuyển hướng xe đầu kéo.":
    "展示后轮切入牵引车车轮轨迹内侧的路线；玩家必须站在整个扫过轨迹之外。建议的安全做法：与挂车保持距离，避开后轮切过的整个区域；观察牵引车是否转向。",
  "Xe máy đi bên phải rơ-moóc xám, sát vệt quét màu vàng khi đầu kéo đỏ bắt đầu rẽ phải.": "红色牵引车开始右转时，摩托车在灰色挂车右侧，紧靠黄色扫过区域。",
  "Thùng xe dài che người đi xe máy, còn vệt vàng cho thấy rơ-moóc sẽ quét vào trong góc cua.": "长长的车厢挡住骑车人，黄色区域显示挂车会扫进弯道内侧。",
  "Xe tải xoay ngang qua các làn đường trong lúc một xe máy đi tới trước mũi xe sát lề.": "卡车横过多条车道转动，一辆摩托车正沿路边驶到车头前。",
  "Xe máy tiến vào vùng gần mũi khi tài xế xe tải đang tập trung quay đầu.": "卡车司机专注掉头时，摩托车驶入车头附近的区域。",
  "Xe máy trong vòng đỏ đi đến cạnh đuôi ô tô xanh đang xoay đầu trên đường hẹp.": "红圈里的摩托车驶到窄路上正在掉头的蓝色汽车车尾旁。",
  "Người đi xe máy áp sát góc đuôi đúng lúc ô tô chuyển hướng để quay đầu.": "汽车改变方向准备掉头时，骑车人正紧靠车尾角。",
  "Xe máy nằm trong vòng vàng cạnh bánh rơ-moóc, khi đầu kéo tím đã hướng vào cổng kho bên phải.":
    "紫色牵引车已经转向右侧仓库大门，摩托车在挂车车轮旁的黄圈里。",
  "Bánh rơ-moóc cắt vào trong góc cua và tiến sát xe máy đang chạy cạnh thùng xe.": "挂车车轮切入弯道内侧，逼近在车厢旁行驶的摩托车。",
};
export default dict;
