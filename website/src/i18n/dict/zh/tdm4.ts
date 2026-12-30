// Từ điển Thoát Điểm Mù – nhóm 4 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng.":
    "摩托车长时间紧贴集装箱卡车右侧行驶，处在司机很难观察到的区域，卡车改变方向时容易被夹住。",
  "Hông phải container dài là chỗ tài xế khó quan sát nhất, kể cả khi đã nhìn gương. Xe máy chạy lâu ở đó không được tài xế thấy, nên khi container rẽ hay dịch làn, xe máy bị ép vào giữa. Giảm tốc lùi về phía sau, nơi tài xế thấy được qua gương, thì xe máy ra khỏi vùng kẹp.":
    "长长的集装箱卡车右侧，是司机即使看后视镜也最难观察的地方。摩托车长时间待在那里，司机看不见，卡车转弯或靠边时摩托车就会被挤住。减速退到后方司机能从后视镜看到的位置，就离开了被夹的区域。",
  "Đi xe máy lâu sát hông phải container.": "骑摩托车长时间紧贴集装箱卡车右侧。",
  "Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "不要在大型车辆侧面的盲区里行驶；减速安全地退到后面，或在条件允许时按规则超车。",
  "Xe máy chạy song song sát hông phải container suốt đoạn dài; container rẽ phải, xe máy nằm trong vùng tài xế không thấy.":
    "摩托车长距离与集装箱卡车右侧并行；卡车右转时，摩托车正在司机看不见的区域里。",
  "Xe máy giảm tốc, lùi lại phía sau container, thấy xe xi nhan rẽ thì dừng chờ xe rẽ xong.": "摩托车减速，退到集装箱卡车后面，看到转向灯后停下，等卡车转完。",
  "Xe máy chạy lâu sát hông phải container, lọt vùng mà tài xế khó quan sát và dễ bị kẹp khi xe chuyển hướng. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi xe máy lâu sát hông phải container. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车长时间紧贴集装箱卡车右侧行驶，处在司机很难观察到的区域，卡车改变方向时容易被夹住。危险的成因是大型车辆侧面的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“骑摩托车长时间紧贴集装箱卡车右侧”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp điện chạy sát hông container hoặc sơ-mi rơ-moóc.": "紧贴集装箱卡车或半挂车行驶的摩托车、电动自行车。",
  "Đường lớn có xe container cùng chiều, đặc biệt gần lối rẽ phải.": "有同向集装箱卡车的大路，尤其是靠近右转口的地方。",
  "Xe đầu kéo kéo rơ-moóc; xe máy chạy song song sát hông phải; phương tiện phía trước.": "拖着挂车的牵引车；紧贴右侧并行的摩托车；前方车辆。",
  "Giả định: Trung bình đến cao trên tuyến logistics; xe lớn tạo chuỗi che khuất kéo dài. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：物流路线上中等到较多；大型车辆造成长距离的连续遮挡。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển phân làn R.412 theo thực tế; biển cấm xe máy trên tuyến nếu áp dụng.":
    "可能适用的标志：按实际情况设置车道标志 R.412；如该路段适用，设禁止摩托车标志。",
  "Vùng mù dọc hông phải cùng quỹ đạo bánh sau khi rẽ; không cố đi kề xe container và không tạt vào góc trong. Phương án an toàn đề xuất: Không lưu thông trong vùng mù hông xe lớn; giảm tốc để lùi về phía sau an toàn hoặc vượt đúng quy tắc khi có đủ điều kiện.":
    "右侧的盲区与转弯时后轮的轨迹重叠；不要勉强与集装箱卡车并行，也不要切入弯道内侧。建议的安全做法：不要在大型车辆侧面的盲区里行驶；减速安全地退到后面，或在条件允许时按规则超车。",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn.":
    "摩托车紧靠汽车左后角或右后角；司机没有充分检查后视镜就变道。",
  "Xe máy chạy ở góc sau bên hông ô tô nằm ngoài tầm gương chiếu hậu. Tài xế nhìn gương một lần thấy làn trống nên chuyển làn, cắt ngang đường xe máy. Ngoảnh đầu kiểm tra vùng khuất và bật xi nhan sớm giúp tài xế thấy xe máy, còn xe máy biết ô tô sắp chuyển làn.":
    "在汽车侧后角行驶的摩托车不在后视镜范围内。司机看一次后视镜，觉得车道是空的就变道，切断了摩托车的路线。回头检查盲区并提前打转向灯，司机就能看见摩托车，骑车人也知道汽车要变道。",
  "Ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau.": "汽车只看一次后视镜就变道，漏看了侧后方的摩托车。",
  "Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "检查后视镜和两侧盲区，先打信号；有足够空间时一次只变一条车道，不要挤压其他车辆。",
  "Tài xế chỉ liếc gương rồi đánh lái sang trái; xe máy nằm trong góc sau trái mà gương không bao quát.":
    "司机只瞥了一眼后视镜就向左打方向；摩托车在后视镜照不到的左后角。",
  "Tài xế bật xi nhan, nhìn gương và ngoảnh đầu kiểm tra góc mù, thấy xe máy nên giảm tốc chờ xe máy vượt qua rồi mới chuyển làn.":
    "司机打转向灯，看后视镜并回头检查盲区，看到摩托车后减速，等它过去才变道。",
  "Xe máy ở sát góc sau bên trái hoặc phải của ô tô; tài xế kiểm tra gương chưa đủ rồi chuyển làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô chuyển làn chỉ nhìn gương một lần, bỏ sót xe máy cạnh sau. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车紧靠汽车左后角或右后角；司机没有充分检查后视镜就变道。危险的成因是大型车辆侧面的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“汽车只看一次后视镜就变道，漏看了侧后方的摩托车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô đổi làn; xe máy hoặc xe đạp điện chạy ở góc sau hai bên.": "变道的汽车；在两侧后角行驶的摩托车或电动自行车。",
  "Đường nhiều làn cùng chiều, không có vật cản tĩnh.": "同向多车道的道路，没有固定障碍物。",
  "Ô tô chuyển làn; xe máy đang chạy sát góc sau bên trái hoặc phải; các xe ở làn bên.": "变道的汽车；紧靠左后角或右后角的摩托车；旁边车道的车辆。",
  "Giả định: Trung bình, tốc độ khác nhau giữa các làn là nguyên nhân xung đột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，车道之间速度不同是产生冲突的原因。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Vạch phân làn và R.412 nếu có; P.127 theo tuyến; không cần biển cảnh báo riêng.":
    "可能适用的标志：如有，则为车道分界线和 R.412；P.127 视路段而定；不需要专门的警告标志。",
  "Gương có thể bỏ sót xe ở góc sau; người lái ô tô phải kiểm tra trực tiếp điểm mù, người đi xe máy tránh lưu lại ở vị trí này. Phương án an toàn đề xuất: Kiểm tra gương và vùng khuất hai bên, phát tín hiệu trước; chuyển từng làn một khi đủ khoảng trống, không ép xe khác.":
    "后视镜可能漏掉侧后角的车辆；汽车司机必须直接检查盲区，骑车人应避免停留在这个位置。建议的安全做法：检查后视镜和两侧盲区，先打信号；有足够空间时一次只变一条车道，不要挤压其他车辆。",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào.":
    "卡车准备在路口右转；自行车紧靠弯道内侧，有被后轮卷入的危险。",
  "Khi xe tải rẽ phải, bánh sau đi lẹm vào phía trong góc cua hơn bánh trước, và hông phải xe là chỗ tài xế khó thấy. Xe đạp chờ sát phía trong nằm đúng đường quét của bánh sau. Dừng phía sau xe tải và chờ xe rẽ xong thì xe đạp ở ngoài quỹ đạo đó.":
    "卡车右转时，后轮比前轮更靠近弯道内侧，而右侧又是司机很难看见的地方。在内侧等候的自行车正好处在后轮扫过的路线上。停在卡车后面，等它转完，自行车就在这条轨迹之外。",
  "Xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải.": "自行车或摩托车挤进正在右转的卡车内侧。",
  "Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "不要进入弯道内侧或后轮扫过的区域；停在卡车后面，等它完全转过去再走。",
  "Xe đạp đi thẳng sát mép phải, cạnh hông xe tải; xe tải rẽ phải, bánh sau cắt vào trong cua.": "自行车紧靠右边沿卡车旁直行；卡车右转，后轮切入弯道内侧。",
  "Xe đạp dừng lại phía sau xe tải khi thấy xi nhan rẽ phải, đợi xe tải rẽ xong mới đi tiếp.": "自行车看到右转灯后停在卡车后面，等卡车转完才继续走。",
  "Xe tải chuẩn bị rẽ phải tại ngã tư; xe đạp nằm sát phía trong góc cua và có nguy cơ bị bánh sau cuốn vào. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp hoặc xe máy chen vào phía trong xe tải đang rẽ phải. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "卡车准备在路口右转；自行车紧靠弯道内侧，有被后轮卷入的危险。危险的成因是大型车辆侧面的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“自行车或摩托车挤进正在右转的卡车内侧”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe đạp, xe máy đi sát phía trong xe tải rẽ phải.": "紧贴右转卡车内侧行驶的自行车、摩托车。",
  "Ngã tư có góc cua hẹp, xe tải phải đánh lái rộng.": "弯角很小的路口，卡车需要大幅度打方向。",
  "Xe tải thùng hoặc đầu kéo đang rẽ; xe đạp ở sát góc trong; người đi đường gần giao lộ.":
    "正在转弯的厢式卡车或牵引车；紧靠内侧弯角的自行车；路口附近的行人和车辆。",
  "Giả định: Giờ đông xe hai bánh làm tăng khả năng xe nằm cạnh bánh sau. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：两轮车多的时段，更容易有车处在后轮旁边。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu rẽ, vạch dừng và phân làn theo hiện trường; không cần thêm biển giả.":
    "可能适用的标志：按现场设置转向信号灯、停止线和车道标线；不要添加虚假的标志。",
  "Bánh sau cắt góc cua khác đường đi bánh trước; xe đạp phải chờ xe tải rẽ xong, không chen vào khoảng hẹp bên phải. Phương án an toàn đề xuất: Không đi vào góc cua/đường quét bánh sau; dừng ở phía sau xe tải, chỉ di chuyển khi xe hoàn tất chuyển hướng.":
    "后轮切过弯角的路线与前轮不同；自行车必须等卡车转完，不要挤进右侧的狭窄空间。建议的安全做法：不要进入弯道内侧或后轮扫过的区域；停在卡车后面，等它完全转过去再走。",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn.":
    "摩托车想从靠近人行道的右侧超过公交车；公交车靠站或右转，安全空间就消失了。",
  "Khi xe buýt tấp vào trạm hoặc rẽ phải, khoảng trống giữa xe buýt và vỉa hè hẹp dần. Xe máy đi trong khe đó nằm sát hông phải, nơi tài xế xe buýt khó thấy. Giảm tốc, ở phía sau xe buýt và chờ xe đón trả khách xong thì không bị kẹp vào lề.":
    "公交车靠站或右转时，它与人行道之间的空间会逐渐变窄。处在这条缝里的摩托车紧贴右侧，公交车司机很难看见。减速，留在公交车后面，等上下客结束，就不会被挤到路边。",
  "Vượt sát mép phải xe buýt khi xe đang tấp trạm.": "公交车正在靠站时，紧贴它的右侧超车。",
  "Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "不要挤进公交车与人行道之间；减速，保持距离，等上下客结束。",
  "Xe máy lách lên bên phải xe buýt sát vỉa hè; xe buýt tấp vào trạm, khe hở khép lại.": "摩托车从紧靠人行道的一侧钻到公交车右边；公交车靠站，缝隙合上了。",
  "Xe máy giữ khoảng cách sau xe buýt, đợi xe dừng hẳn rồi vượt bên trái khi phía trước và ngược chiều an toàn.":
    "摩托车与公交车保持距离，等它完全停稳，在前方和对向都安全时从左侧超过。",
  "Xe máy cố vượt bên phải xe buýt gần vỉa hè; xe buýt tấp vào trạm hoặc rẽ phải làm mất khoảng trống an toàn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt sát mép phải xe buýt khi xe đang tấp trạm. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车想从靠近人行道的右侧超过公交车；公交车靠站或右转，安全空间就消失了。危险的成因是大型车辆侧面的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“公交车正在靠站时，紧贴它的右侧超车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/xe đạp điện đi bên phải xe buýt ở sát lề.": "在公交车右侧靠边行驶的摩托车/电动自行车。",
  "Làn xe buýt hoặc tuyến phố có trạm dừng ven vỉa hè.": "公交车道，或人行道旁设有车站的街道。",
  "Xe buýt chuẩn bị tấp bến; xe máy đi lọt giữa xe và vỉa hè; hành khách đang chờ.": "准备靠站的公交车；处在车和人行道之间的摩托车；等车的乘客。",
  "Giả định: Mật độ trung bình quanh trạm, có người đi bộ lên xuống liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车站周围车流中等，不断有行人上下车。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch kẻ bến nếu có; không đặt giả biển khác.":
    "可能适用的标志：公交站标志，如有则加站点标线；不要设置其他虚假标志。",
  "Khoảng hở bên phải bị thu hẹp khi xe buýt áp lề; giữ sau xe, không chen giữa thân xe lớn và vỉa hè. Phương án an toàn đề xuất: Không chen giữa xe buýt và vỉa hè; giảm tốc, giữ khoảng cách và chờ xe hoàn tất đón trả khách.":
    "公交车靠边时右侧空隙会变窄；跟在车后，不要挤进大型车身与人行道之间。建议的安全做法：不要挤进公交车与人行道之间；减速，保持距离，等上下客结束。",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn.":
    "摩托车在两辆卡车之间的窄缝中行驶；变道时两位司机都很难掌握摩托车的位置。",
  "Xe máy chạy giữa hai xe tải nằm trong vùng hông của cả hai tài xế, nên không ai theo dõi được vị trí của nó. Khi một xe dịch làn, khe hẹp khép lại, và tăng tốc chỉ làm xe máy kẹt sâu hơn. Giảm tốc để tụt ra phía sau thì cả hai tài xế thấy được xe máy qua gương.":
    "在两辆卡车之间行驶的摩托车，处在两位司机的侧面盲区里，谁也掌握不了它的位置。其中一辆移动时缝隙就会合上，加速只会让摩托车陷得更深。减速退到后面，两位司机就都能从后视镜看到摩托车。",
  "Đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn.": "在两辆大车之间行驶，其中一辆开始移动时反而加速。",
  "Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "减速并拉开安全距离，离开夹缝；不要挤在两辆大型车辆之间。",
  "Bạn muốn rẽ trái ở ngã tư nên tăng tốc chạy trên vạch, len vào khe giữa đuôi xe tải và hông trái ô tô; ô tô xi nhan trái nhập làn mà không thấy bạn.":
    "你想在路口左转，于是加速压着车道线，挤进卡车尾部与汽车左侧之间的缝隙；汽车打左转向灯并入车道，没有看见你。",
  "Bạn giảm tốc ở làn xe máy, chờ ô tô nhập làn xong mới xi nhan sang làn trái phía sau, dừng chờ đèn rồi rẽ trái theo sau ô tô.":
    "你在摩托车道减速，等汽车并入后才打转向灯，进入它后面的左侧车道，停车等灯，然后跟在汽车后面左转。",
  "Xe máy lưu thông trong khe hẹp giữa hai xe tải; cả hai tài xế đều khó theo dõi vị trí của xe máy khi đổi làn. Cơ chế nguy hiểm là điểm mù bên hông xe lớn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi giữa hai xe lớn rồi tăng tốc khi một xe bắt đầu dịch làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车在两辆卡车之间的窄缝中行驶；变道时两位司机都很难掌握摩托车的位置。危险的成因是大型车辆侧面的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在两辆大车之间行驶，其中一辆开始移动时反而加速”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy ở giữa hai xe tải, xe khách hoặc container.": "处在两辆卡车、客车或集装箱卡车之间的摩托车。",
  "Đường có nhiều làn cùng chiều, phương tiện lớn di chuyển song song.": "同向多车道的道路，大型车辆并排行驶。",
  "Hai xe tải ở hai phía; một xe máy bị kẹp ở khe giữa; lái xe lớn hai bên.": "两侧的两辆卡车；被夹在缝隙中的一辆摩托车；两侧大型车辆的司机。",
  "Giả định: Giờ cao điểm công nghiệp, tốc độ có thể không cao nhưng không gian ngang rất nhỏ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：工业区高峰时段，车速可能不高，但横向空间非常小。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Vạch chia làn và biển phân làn tại tuyến có bố trí; không có biển điểm mù riêng.":
    "可能适用的标志：设有分道的路段使用车道线和车道标志；没有专门的盲区标志。",
  "Hai vùng mù chồng lên nhau làm xe máy không còn đường thoát; giảm tốc để ra khỏi khe hẹp an toàn, không tăng tốc chen giữa. Phương án an toàn đề xuất: Thoát khỏi khe kẹp bằng cách giảm tốc và tạo khoảng cách an toàn, không chen giữa hai phương tiện lớn.":
    "两个盲区重叠，摩托车没有退路；减速安全离开窄缝，不要加速硬挤。建议的安全做法：减速并拉开安全距离，离开夹缝；不要挤在两辆大型车辆之间。",
  "Xe máy đi vào vòng đỏ sát bên phải rơ-moóc container khi đầu kéo đỏ đến góc rẽ.": "红色牵引车到达转弯处时，摩托车驶入集装箱挂车右侧旁的红圈。",
  "Thân container che xe máy đang đi sát bên phải, ngay phía trong góc rẽ.": "集装箱车身挡住了紧靠右侧、正处在弯道内侧的摩托车。",
  "Xe máy đi trong vòng đỏ chếch sau góc phải của ô tô xanh đang đi gần vạch chia làn.": "在车道线附近行驶的蓝色汽车右后角斜后方，红圈里有一辆摩托车。",
  "Xe máy ở góc sau phải dễ lọt khỏi tầm quan sát của tài xế khi ô tô sắp rẽ.": "汽车即将转弯时，右后角的摩托车很容易落在司机视线之外。",
  "Người đi xe đạp áp sát bên phải xe tải trắng ở góc giao lộ có dải cỏ.": "在有草地的路口拐角，骑自行车的人紧贴白色卡车右侧。",
  "Hông xe tải che người đi xe đạp ở phía trong hướng rẽ phải.": "卡车侧面挡住了右转内侧的骑自行车的人。",
  "Xe máy ở giữa hông xe buýt màu vàng và vỉa hè, phía trước có biển bến xe buýt.": "摩托车处在黄色公交车侧面与人行道之间，前方有公交站牌。",
  "Người đi xe máy lọt vào vùng mù bên phải khi xe buýt đang tấp vào bến.": "公交车靠站时，骑摩托车的人落入右侧盲区。",
  "Xe máy đi cạnh ô tô xanh đang áp sang, với một xe tải thùng ở phía trước làn trái.": "摩托车在正靠过来的蓝色汽车旁边，左侧车道前方有一辆厢式卡车。",
  "Xe máy ở sát ô tô đang đổi làn nên tài xế khó theo dõi vị trí xe nhỏ.": "摩托车离变道的汽车太近，司机很难掌握这辆小车的位置。",
};
export default dict;
