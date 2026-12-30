// Từ điển Thoát Điểm Mù – nhóm 5 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe.":
    "摩托车从小巷驶上大路；拐角的房屋让骑车人在车头探出之前看不到正驶来的车辆。",
  "Góc nhà sát hẻm che kín đường lớn, nên người từ hẻm ra không thấy xe đang tới, và xe trên đường lớn cũng không thấy họ. Hai bên chỉ thấy nhau khi đầu xe đã nhô ra lòng đường. Giảm tốc, dừng ở mép hẻm, nhích chậm để nhìn hai phía rồi nhường xe đường lớn.":
    "紧贴巷口的房屋完全挡住大路，从巷子出来的人看不到驶来的车，大路上的车也看不到他们。车头已经探到路面时，双方才看见对方。减速，停在巷口，慢慢向前移动看清两边，再让大路上的车先行。",
  "Phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín.": "从视线受阻的小巷或支路冲出来。",
  "Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "接近路口边缘时减速，停在合适的观察位置；看两边，让主路车辆先行。",
  "Bạn chạy 20 km/h trong hẻm, ra thẳng đường lớn để rẽ trái; dãy nhà xây sát mép vỉa hè che ô tô đang tới từ bên trái – hai bên thấy nhau khi chỉ còn vài mét.":
    "你在巷子里以 20 km/h 行驶，直接驶上大路左转；紧贴人行道的一排房屋挡住了从左侧驶来的汽车——只剩几米时双方才看见对方。",
  "Bạn giảm tốc, dừng hẳn ở miệng hẻm – ô tô vụt qua ngay trước mặt; nhích đầu xe ra sát mép đường nhìn hai phía, thấy ô tô thứ hai đang tới thì chờ nó qua rồi mới rẽ trái.":
    "你减速，在巷口完全停下——汽车就从面前驶过；你把车头慢慢移到路边，看两边，见第二辆汽车驶来，就等它过去才左转。",
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车从小巷驶上大路；拐角的房屋让骑车人在车头探出之前看不到正驶来的车辆。危险的成因是路口视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“从视线受阻的小巷或支路冲出来”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp điện và ô tô từ hẻm ra đường chính.": "从小巷驶上主路的摩托车、电动自行车和汽车。",
  "Đường hẻm nhỏ có góc nhà xây kín, giao với trục đường lớn.": "拐角处建有房屋的小巷，与大路相交。",
  "Xe máy đi từ hẻm; tường góc nhà; xe chạy trên đường lớn.": "从巷子驶出的摩托车；拐角房屋的墙；大路上行驶的车辆。",
  "Giả định: Ban ngày trung bình; xe trên trục chính có thể xuất hiện nhanh dù hẻm vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：白天车流中等；即使巷子里没人，主路上的车也可能很快出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 nếu thực tế có; không mặc định mọi hẻm đều có biển.":
    "可能适用的标志：实际设有时为 W.208 或 R.122；不要默认每条小巷都有标志。",
  "Khác xe đỗ che góc BM003, đây là tường nhà cố định; đi rất chậm, dừng trước mép xung đột và quan sát đến khi đủ tầm nhìn. Phương án an toàn đề xuất: Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "与 BM003 中停放车辆挡住拐角不同，这里是固定的房屋墙壁；慢慢行驶，在冲突边缘之前停下，观察到视线足够为止。建议的安全做法：接近路口边缘时减速，停在合适的观察位置；看两边，让主路车辆先行。",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ.":
    "没有信号灯的十字路口拐角有高墙；两车驶近路口时，无法从远处看见对方。",
  "Tường cao ở góc ngã tư không đèn che hai hướng đường khỏi nhau. Mỗi xe đều nghĩ hướng kia đang trống, nên cả hai cùng đi vào giao lộ. Giảm tốc từ xa, xem biển báo và nhường đường theo quy tắc thì một trong hai xe dừng kịp.":
    "没有信号灯的路口，拐角的高墙让两个方向的道路互相看不见。每辆车都以为另一边没有车，于是同时进入路口。提前减速，看标志并按规则让行，其中一辆就能及时停下。",
  "Hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn.": "在没有信号灯的路口，两辆车同时驶过拐角的墙。",
  "Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "在路口前就减速，谨慎接近，观察并按标志和路口规则让行。",
  "Bạn giữ nguyên ≈ 30 km/h đi thẳng qua ngã tư không đèn; tường rào cao ở góc che ô tô đang tới từ bên phải – cả hai thấy nhau khi chỉ còn vài mét.":
    "你保持 ≈ 30 km/h 直行通过没有信号灯的路口；拐角的高围墙挡住了从右侧驶来的汽车——只剩几米时双方才看见对方。",
  "Bạn giảm tốc từ xa, dừng ở mép giao lộ chỗ nhìn được hai phía, nhường ô tô đến từ bên phải qua hẳn rồi mới đi.":
    "你提前减速，在能看清两边的路口边缘停下，让右侧来的汽车完全通过后才走。",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "没有信号灯的十字路口拐角有高墙；两车驶近路口时，无法从远处看见对方。危险的成因是路口视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在没有信号灯的路口，两辆车同时驶过拐角的墙”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô hoặc xe máy qua ngã tư không đèn, tầm nhìn bị tường hai góc che.": "通过没有信号灯路口的汽车或摩托车，视线被两个拐角的墙挡住。",
  "Ngã tư trong khu dân cư có hàng rào/tường cao và góc vuông.": "居民区的十字路口，有围栏或高墙，拐角呈直角。",
  "Hai xe từ hai nhánh vuông góc; tường hoặc hàng rào che cả hai đường nhìn.": "从两条垂直道路驶来的两辆车；挡住双方视线的墙或围栏。",
  "Giả định: Ít xe nhưng hai phương tiện có thể đồng thời tới giao lộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车辆少，但两辆车可能同时到达路口。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.205 ở nơi đường cùng cấp nếu bố trí; W.208/R.122 khi có phân cấp ưu tiên.":
    "可能适用的标志：同级道路如有设置，用 W.205；有优先级区分时用 W.208/R.122。",
  "Không thể kết luận đường nào ưu tiên chỉ theo độ rộng; cần giải tình huống theo biển báo và quy tắc nhường đường thực tế. Phương án an toàn đề xuất: Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "不能只凭道路宽窄判断哪条路优先；要按标志和实际让行规则处理。建议的安全做法：在路口前就减速，谨慎接近，观察并按标志和路口规则让行。",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống.":
    "等待左转的汽车挡住了后面车道上的直行车辆；左转的摩托车误判了空隙。",
  "Ô tô đang chờ rẽ trái che làn xe đi thẳng phía sau nó. Người đi xe máy rẽ trái thấy khoảng trống trước ô tô nên tưởng rẽ được, trong khi xe đi thẳng ở làn bị che vẫn đang tới. Dừng chờ, chỉ rẽ khi nhìn được cả làn bị che và đã nhường xe đi thẳng, người đi bộ.":
    "等待左转的汽车挡住了它后面的直行车道。左转的骑车人看到汽车前有空隙，以为可以转，而被挡住的车道上仍有直行车辆驶来。停下等待，只有连被挡住的车道也看清，并让直行车辆和行人先走之后才转弯。",
  "Rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che.": "跟着前车左转，没有检查被挡住的直行车道。",
  "Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "停车等待，安全时越过障碍物观察；让对向直行车辆和行人先走，再转弯。",
  "Ô tô phía trước bạn chờ rẽ trái vì xe ngược chiều chạy liên tục. Vừa có khoảng trống, ô tô rẽ; bạn bám theo rẽ luôn mà không nhìn lại làn đối diện – xe máy đi thẳng nãy giờ bị thân ô tô che, lao tới đúng lúc bạn cắt ngang.":
    "你前面的汽车因为对向车辆不断驶来而等着左转。一出现空隙汽车就转了；你紧跟着转，没有再看对向车道——一直被汽车挡住的直行摩托车正好在你横过时驶来。",
  "Ô tô rẽ rồi, bạn không bám theo: chạy chậm lên mép giao lộ, dừng, nhìn lại cả hai làn ngược chiều, thấy xe máy đi thẳng đang tới nên nhường hết rồi mới rẽ.":
    "汽车转过去后，你没有紧跟：慢慢驶到路口边缘，停下，再看一遍两条对向车道，看到直行摩托车驶来，就全部让完才转弯。",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "等待左转的汽车挡住了后面车道上的直行车辆；左转的摩托车误判了空隙。危险的成因是路口视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“跟着前车左转，没有检查被挡住的直行车道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô và xe máy rẽ trái; phương tiện ngược chiều đi thẳng.": "左转的汽车和摩托车；对向直行车辆。",
  "Ngã tư hai chiều có nhiều làn, ô tô chờ rẽ trái làm tường chắn di động.": "多车道的双向路口，等待左转的汽车就像一堵会移动的墙。",
  "Xe máy cần rẽ trái; ô tô lớn chờ rẽ; xe ngược chiều khuất phía sau ô tô.": "需要左转的摩托车；等待转弯的大型汽车；被汽车挡在后面的对向车辆。",
  "Giả định: Giờ cao điểm, dòng xe ngược chiều liên tục làm khoảng trống ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：高峰时段，对向车流不断，空隙很短。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng đi, biển R.411/R.412 chỉ khi có tổ chức làn phù hợp.":
    "可能适用的标志：信号灯、方向箭头；只有车道设置相符时才用 R.411/R.412 标志。",
  "Xe đang chờ rẽ trái không bảo đảm làn sau đã trống; quan sát đủ làn đối diện và nhường xe đi thẳng đúng quy tắc. Phương án an toàn đề xuất: Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "等待左转的车并不能保证它后面的车道是空的；要看清对面所有车道，并按规则让直行车辆先行。建议的安全做法：停车等待，安全时越过障碍物观察；让对向直行车辆和行人先走，再转弯。",
  "Xe máy tới miệng hẻm khi đầu ô tô xanh ló ra từ bên trái, sau góc nhà có mái đỏ.": "摩托车到达巷口时，蓝色汽车的车头正从左侧红屋顶房屋的拐角后露出来。",
  "Góc nhà sát cửa hẻm che ô tô trên đường lớn cho đến khi xe máy gần ra tới mép đường.": "紧贴巷口的房屋挡住了大路上的汽车，直到摩托车快到路边才看得见。",
  "Xe máy đi thẳng và ô tô đỏ từ đường bên phải tiến tới giao lộ có tường xám cao ở góc.":
    "直行的摩托车和从右侧道路驶来的红色汽车，正接近拐角有灰色高墙的路口。",
  "Bức tường cao chắn đường nhìn giữa hai hướng xe đang tiến tới ngã tư.": "高墙挡住了驶向路口的两个方向之间的视线。",
  "Xe máy của Bạn nghiêng rẽ trái khi một xe máy khác đi thẳng tới, cạnh ô tô đen ở giao lộ.":
    "你的摩托车正倾斜左转，另一辆摩托车直行驶来，路口旁有一辆黑色汽车。",
  "Ô tô rẽ phía trước đã che xe máy đi thẳng ở làn đối diện cho tới khi hai hướng tiến gần nhau.":
    "前方转弯的汽车挡住了对向车道的直行摩托车，直到两个方向靠近时才看得见。",
};
export default dict;
