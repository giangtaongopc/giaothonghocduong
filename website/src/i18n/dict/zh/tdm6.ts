// Từ điển Thoát Điểm Mù – nhóm 6 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới.":
    "学生下校车后从车尾后面横过马路；校车挡住了看到来车的视线。",
  "Xe đưa đón đang đỗ che người đi vòng sau đuôi xe khỏi xe đang tới, và che luôn xe đó khỏi người đi bộ. Bước thẳng xuống đường từ sau đuôi xe thì hai bên chỉ thấy nhau khi đã quá gần. Chờ xe đưa đón đi hoặc ra chỗ thông thoáng rồi quan sát thì cả hai thấy nhau từ xa.":
    "停着的校车让驶来的车辆看不到绕过车尾的人，也让行人看不到那辆车。从车尾后面直接走上路面，双方看见对方时已经太近。等校车开走，或走到开阔处再观察，双方就能从远处看见对方。",
  "Đi vòng sau xe đưa đón rồi bước thẳng xuống đường.": "绕过校车车尾后直接走上路面。",
  "Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "留在安全的等候处；不要紧贴车后横穿；选择视线好的过街位置，过马路前仔细观察。",
  "Buổi sáng, xe buýt đưa đón dừng ở trạm bên này đường, cổng trường ở bên kia. Sắp tới giờ vào lớp, bạn xuống xe không ra vạch người đi bộ mà đi dọc hông xe ra sau đuôi rồi chạy vội sang cổng – thân xe buýt che: bạn không thấy ô tô ngược chiều đang tới, ô tô cũng không thấy bạn; hai bên chỉ thấy nhau khi bạn đã ló ra giữa đường.":
    "早上，接送学生的公交车停在路这边的车站，校门在对面。快上课了，你下车后不去人行横道，而是沿车身走到车尾，再匆忙跑向校门——公交车挡住视线：你看不到对向驶来的汽车，汽车也看不到你；你走到路中间时双方才看见对方。",
  "Xuống xe buýt, bạn đi dọc vỉa hè tới vạch người đi bộ đối diện cổng trường và đứng chờ – xe buýt còn đỗ ở trạm thì che tầm nhìn về phía sau. Xe đi khỏi, bạn nhìn hai phía, chờ ô tô ngược chiều qua hẳn rồi giơ tay qua đường trên vạch, vào cổng trường.":
    "下车后，你沿人行道走到校门对面的人行横道等候——公交车还停在车站时会挡住看向后方的视线。车开走后，你看两边，等对向汽车完全通过，再举手从人行横道过马路，走进校门。",
  "Học sinh xuống xe đưa đón và băng đường từ sau đuôi xe; xe đưa đón che tầm nhìn của xe đang tới. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi vòng sau xe đưa đón rồi bước thẳng xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "学生下校车后从车尾后面横过马路；校车挡住了看到来车的视线。危险的成因是公交车或校车遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“绕过校车车尾后直接走上路面”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Học sinh đi bộ sau xe đưa đón; xe máy/ô tô đi qua đoạn đường.": "在校车后面步行的学生；经过该路段的摩托车/汽车。",
  "Đường sát trường có xe đưa đón dừng ven lề hoặc điểm đón cố định.": "学校旁的道路，校车停在路边或固定接送点。",
  "Xe đưa đón học sinh; trẻ vừa xuống; xe lưu thông từ hướng sau đuôi xe.": "校车；刚下车的孩子；从车尾方向驶来的车辆。",
  "Giả định: Cao ở khung giờ tan trường, có phụ huynh đứng cạnh xe. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：放学时段较多，车旁站着家长。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.225, W.224, I.423 nếu có vị trí sang đường; biển điểm dừng đón trả theo thực tế.":
    "可能适用的标志：W.225、W.224，如有过街处则用 I.423；接送点标志按实际设置。",
  "Trẻ bước vòng ra phía đuôi xe, khác BM012 đi trước mũi xe buýt; không sang đường sát sau xe vì xe khác không nhìn thấy. Phương án an toàn đề xuất: Ở lại nơi chờ an toàn; không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt, quan sát kỹ trước khi qua.":
    "孩子绕到车尾，与 BM012 从公交车车头前走过不同；不要紧贴车后过马路，因为其他车辆看不见。建议的安全做法：留在安全的等候处；不要紧贴车后横穿；选择视线好的过街位置，过马路前仔细观察。",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt.":
    "摩托车超越正在上下客的公交车；行人突然从公交车车头或车尾边缘出现。",
  "Xe buýt đang đón trả khách che những người có thể bước ra từ đầu hoặc đuôi xe. Người vượt nhanh không thấy họ, và họ cũng không thấy xe máy sau thân xe buýt. Giảm tốc và cách xa thân xe buýt giúp có đủ quãng để dừng khi có người xuất hiện.":
    "正在上下客的公交车会挡住可能从车头或车尾走出的人。快速超车的人看不见他们，他们也看不见车身后的摩托车。减速并远离公交车车身，在有人出现时就有足够的距离停车。",
  "Xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường.": "摩托车高速超过停着的公交车，没有防备乘客过马路。",
  "Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "减速并与公交车保持距离，观察车头车尾两端的乘客，只有通道安全时才继续走。",
  "Xe buýt xi nhan phải vào bến, dừng trả khách. Bạn xi nhan sang làn ô tô vượt lên nhưng giữ ≈ 40 km/h và đi sát hông xe buýt – hành khách vừa xuống đi vòng ra trước đầu xe để sang đường, hai bên chỉ thấy nhau khi còn vài mét.":
    "公交车打右转向灯进站，停车下客。你打灯进入汽车道超车，但保持 ≈ 40 km/h 并紧贴公交车——刚下车的乘客绕到车头前过马路，只剩几米时双方才看见对方。",
  "Thấy xe buýt dừng có khách lên xuống, bạn giảm còn ≈ 16 km/h, vượt cách hông xe buýt ≈ 1 m và nhìn cả hai đầu xe; hành khách bước ra trước đầu xe, bạn còn đủ xa để phanh chậm lại, nhường khách qua hết nửa đường rồi mới đi tiếp.":
    "看到公交车停着，有乘客上下，你减到 ≈ 16 km/h，与公交车保持 ≈ 1 m 超过，并观察车头车尾；乘客从车头前走出时，你还有足够距离刹车减速，让乘客走完半边路后才继续走。",
  "Xe máy vượt xe buýt đang đón trả khách; người đi bộ đột ngột xuất hiện từ mép trước hoặc sau xe buýt. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe buýt đang đỗ với tốc độ cao, không phòng khách qua đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车超越正在上下客的公交车；行人突然从公交车车头或车尾边缘出现。危险的成因是公交车或校车遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车高速超过停着的公交车，没有防备乘客过马路”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/ô tô vượt xe buýt dừng trạm; hành khách đi bộ.": "超越停站公交车的摩托车/汽车；步行的乘客。",
  "Đường phố có trạm xe buýt bên phải và ít nhất một làn còn lưu thông.": "右侧有公交站、至少还有一条车道通行的街道。",
  "Xe buýt đang mở cửa; người đi bộ từ đầu hoặc đuôi xe; xe máy muốn vượt.": "开着门的公交车；从车头或车尾走出的行人；想超车的摩托车。",
  "Giả định: Giờ hành khách lên xuống đông; lưu lượng xe chạy qua trạm trung bình. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：乘客上下车较多的时段；经过车站的车流中等。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển điểm dừng xe buýt, vạch khu vực trạm nếu có; W.224 tại lối qua đường.":
    "可能适用的标志：公交站标志，如有则加站区标线；过街处用 W.224。",
  "Dù xe buýt không di chuyển, hành khách có thể xuất hiện bất chợt trước xe; giảm tốc và chỉ vượt khi nhìn rõ khoảng trống. Phương án an toàn đề xuất: Giảm tốc và giữ khoảng cách với xe buýt, quan sát hành khách ở cả hai đầu xe, chỉ đi tiếp khi hành lang an toàn.":
    "即使公交车没有移动，乘客也可能突然出现在车前；减速，只有看清空间时才超车。建议的安全做法：减速并与公交车保持距离，观察车头车尾两端的乘客，只有通道安全时才继续走。",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện.":
    "公交车准备并入车道时，摩托车进入紧贴公交车左侧的区域，大车司机很难发现。",
  "Khi xe buýt chuẩn bị rời trạm, hông trái xe là chỗ tài xế khó thấy, và xe máy chạy sát ở đó không hiện rõ trong gương. Nhập làn ngay là đưa xe buýt vào đúng chỗ xe máy. Tài xế nhìn gương, bật xi nhan và nhường xe trong làn; người đi xe máy thì không chạy sát hông xe buýt.":
    "公交车准备离站时，左侧是司机难以看见的地方，紧贴行驶的摩托车在后视镜里不明显。马上并入车道，公交车正好会驶向摩托车的位置。司机要看后视镜、打转向灯，让车道内的车先行；骑车人不要紧贴公交车侧面行驶。",
  "Xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông.": "公交车离站时没有检查紧贴车侧的摩托车。",
  "Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "公交车司机观察后视镜和盲区，并入车道前先打信号，让车道内的车先行；摩托车避免紧贴车侧行驶。",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Xong, tài xế bật xi nhan trái rồi một giây sau đã lăn bánh nhập làn, không nhìn gương và vùng hông trái – xe máy đang vượt sát hông bị đầu xe buýt xoay ra kẹp vào.":
    "公交车打右转向灯靠站，停车下客。之后司机打左转向灯，一秒后就已经起步并入车道，没有看后视镜和左侧盲区——正紧贴车侧超车的摩托车被向外转的车头夹住。",
  "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Rời bến: tài xế xi nhan trái sớm, nhìn gương trái thấy xe máy đang tới nên chờ; xe máy thấy xi nhan thì giảm tốc, đi cách hông xe buýt ≈ 1 m. Xe máy qua hẳn đầu xe, xe buýt mới rời bến, giữ xi nhan trái tới khi nhập hẳn làn ô tô.":
    "公交车打右转向灯靠站，停车下客。离站时：司机提早打左转向灯，从左后视镜看到摩托车驶来就等待；骑车人看到信号后减速，与公交车保持 ≈ 1 m。摩托车完全驶过车头后，公交车才离站，并保持左转向灯，直到完全进入汽车道。",
  "Xe máy đi vào vùng sát hông trái xe buýt khi xe chuẩn bị nhập làn, khiến tài xế xe lớn khó phát hiện. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe buýt rời trạm mà không kiểm tra xe máy chạy sát hông. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "公交车准备并入车道时，摩托车进入紧贴公交车左侧的区域，大车司机很难发现。危险的成因是公交车或校车遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“公交车离站时没有检查紧贴车侧的摩托车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy đi kề bên trái xe buýt đang rời trạm.": "在正离站的公交车左侧并行的摩托车。",
  "Làn phố có trạm buýt, xe buýt chuyển từ sát lề nhập làn chính.": "设有公交站的街道车道，公交车从路边驶入主车道。",
  "Xe buýt chuẩn bị ra trạm; xe máy trong vùng hông trái; các xe trên đường.": "准备出站的公交车；左侧盲区内的摩托车；路上的其他车辆。",
  "Giả định: Trung bình đến cao ngay khung giờ xe buýt rời bến. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：公交车离站的时段，中等到较多。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt và vạch phân làn nếu có; không cần cảnh báo riêng.":
    "可能适用的标志：公交站标志，如有则加车道标线；不需要专门警告。",
  "Vùng mù hông trái khi xe buýt nhập làn; nhận biết xi nhan xe buýt và không cố vượt ở đúng thời điểm xe lớn đang chuyển làn. Phương án an toàn đề xuất: Tài xế xe buýt quan sát gương/vùng mù, báo hiệu trước khi nhập làn, nhường xe đang đi trong làn; xe máy tránh chạy sát hông.":
    "公交车并入车道时的左侧盲区；要注意公交车的转向灯，不要在大车正在变道时强行超车。建议的安全做法：公交车司机观察后视镜和盲区，并入车道前先打信号，让车道内的车先行；摩托车避免紧贴车侧行驶。",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống.": "公交车靠边停着；摩托车想从右侧窄缝通过，正好有乘客下车。",
  "Xe buýt dừng sát lề che hành khách đang bước xuống ở cửa bên phải. Người chen vào khe giữa xe buýt và vỉa hè không thấy cửa đang mở, còn khách xuống xe cũng không thấy xe máy tới. Dừng phía sau và nhường khách lên xuống xong thì không ai gặp nhau ở khe hẹp đó.":
    "靠边停下的公交车挡住了从右侧车门下来的乘客。挤进公交车与人行道之间的人看不见车门打开，下车的乘客也看不见摩托车驶来。停在后面，让乘客上下完，就不会有人在窄缝里相遇。",
  "Chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống.": "车门打开、乘客下车时，骑摩托车从公交车右侧挤过去。",
  "Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.": "停车，让乘客上下；不要进入公交车与人行道之间的空隙。",
  "Xe buýt xi nhan phải vào bến nhưng cách lề hơn 1 m; bên trái dòng ô tô đang lách qua. Bạn không chờ mà chen vào khe hẹp bên phải xe buýt – đúng lúc hành khách bước xuống từ cửa giữa, thân xe buýt che tới khi khách ló ra.":
    "公交车打右转向灯进站，但离路边超过 1 m；左侧有一列汽车正在绕过。你不等，而是挤进公交车右侧的窄缝——正好乘客从中门下来，被车身挡住，走出来才看见。",
  "Xe buýt xi nhan phải vào bến, dừng cách lề hơn 1 m. Bạn dừng sau đuôi xe buýt, chờ khách xuống hết lên vỉa hè và dòng ô tô qua, rồi xi nhan trái vượt xe buýt bên trái, cách hông xe ≈ 1 m, qua đầu xe mới xi nhan phải về làn.":
    "公交车打右转向灯进站，停在离路边超过 1 m 处。你停在公交车车尾后面，等乘客全部走上人行道、车流通过，然后打左转向灯，从左侧与车身保持 ≈ 1 m 超过，越过车头后才打右转向灯回到车道。",
  "Xe buýt đang dừng sát lề; xe máy cố đi qua khoảng hẹp bên phải đúng lúc hành khách bước xuống. Cơ chế nguy hiểm là che khuất do xe buýt/xe đưa đón: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chen xe máy bên phải xe buýt đúng lúc cửa mở và khách xuống. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "公交车靠边停着；摩托车想从右侧窄缝通过，正好有乘客下车。危险的成因是公交车或校车遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“车门打开、乘客下车时，骑摩托车从公交车右侧挤过去”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy đi bên phải xe buýt; hành khách vừa bước xuống.": "在公交车右侧行驶的摩托车；刚下车的乘客。",
  "Khu vực trạm buýt sát vỉa hè, khoảng hở mép đường rất hẹp.": "紧挨人行道的公交站区域，路边空隙很窄。",
  "Xe buýt đã dừng, cửa xuống mở; người đi bộ bước xuống; xe máy chen phải.": "已停下、下客门打开的公交车；正下车的行人；从右侧挤过的摩托车。",
  "Giả định: Đông người vào giờ tan học, tan ca; xe đi chậm nhưng xung đột bất ngờ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：放学、下班时人多；车速慢但冲突突然。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển trạm xe buýt; vạch phạm vi trạm theo tổ chức giao thông thực tế.": "可能适用的标志：公交站标志；站区标线按实际交通组织设置。",
  "Nguy cơ va chạm trực tiếp với khách vừa xuống xe, không chỉ xung đột đổi làn BM029; cấm tạo đường đi xe máy qua luồng lên xuống. Phương án an toàn đề xuất: Dừng, nhường khách lên xuống xe; không đi vào khoảng trống sát lề giữa xe buýt và vỉa hè.":
    "危险是直接撞到刚下车的乘客，不只是 BM029 的变道冲突；绝不能让摩托车穿过上下车的人流。建议的安全做法：停车，让乘客上下；不要进入公交车与人行道之间的空隙。",
  "Học sinh đã bước từ phía sau xe đưa đón vàng ra đường, phía dưới khung có ô tô xanh đi tới.": "学生已经从黄色校车后面走上路面，画面下方有蓝色汽车驶来。",
  "Thân xe đưa đón che học sinh khi em vòng từ đuôi xe để sang đường.": "学生从车尾绕出准备过马路时，校车车身挡住了他。",
  "Xe máy màu đỏ đang vượt cạnh xe buýt vàng, ngay trước đầu xe có một người áo xanh.": "红色摩托车正从黄色公交车旁超过，车头正前方有一个穿蓝衣服的人。",
  "Xe buýt đang dừng che hành khách vừa xuống và đi vòng ra trước mũi xe.": "停着的公交车挡住了刚下车、绕到车头前的乘客。",
  "Xe máy đỏ vượt sát sườn trái xe buýt vàng đang ở cạnh nhà chờ có mái xanh.": "红色摩托车紧贴黄色公交车左侧超过，旁边是绿顶候车亭。",
  "Tài xế xe buýt khó thấy xe máy ở sát hông trái khi chuẩn bị rời bến.": "准备离站时，公交车司机很难看到紧贴左侧的摩托车。",
  "Từ tay lái xe máy nhìn thấy một hành khách trong khe giữa xe buýt vàng và nhà chờ bên vỉa hè.":
    "从摩托车车把的视角，看到黄色公交车与人行道旁候车亭之间的缝隙里有一名乘客。",
  "Cửa bên xe buýt che hành khách cho tới khi họ bước xuống đúng chỗ xe máy đang luồn qua.": "公交车侧门挡住了乘客，直到乘客正好走下到摩托车穿行的位置。",
};
export default dict;
