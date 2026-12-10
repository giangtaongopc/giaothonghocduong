// Từ điển Tình huống trên đường (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe lao ra từ hẻm khuất": "车辆从看不见的小巷冲出",
  "Em đi xe đạp điện qua khu dân cư lúc sáng sớm. Phía trước bên phải là một miệng hẻm, tường nhà che kín không nhìn thấy gì bên trong.":
    "清晨，你骑电动自行车穿过居民区。右前方是一个小巷口，房屋墙壁完全挡住，看不到里面。",
  "Sắp tới miệng hẻm bị tường nhà che khuất. Em làm gì?": "快到被房屋墙壁挡住的小巷口了。你怎么做？",
  "Xe lao ra từ hẻm": "车辆从巷子冲出",
  "Giảm tốc, rà phanh, đi chậm qua miệng hẻm và sẵn sàng dừng.": "减速，轻点刹车，慢慢经过巷口，随时准备停车。",
  "Đúng! Không nhìn thấy trong hẻm thì coi như sắp có xe lao ra. Em đi chậm nên dừng kịp khi xe trong hẻm phóng ra.":
    "正确！看不见巷子里面，就当作马上会有车冲出来。你骑得慢，巷子里的车冲出来时及时停住了。",
  "Giữ tốc độ – em đang đi trên đường chính mà.": "保持速度——你在主路上嘛。",
  "Xe trong hẻm phóng ra tạt ngang đầu em – em không thấy trước nên không kịp phanh.": "巷子里的车冲出来横在你车头前——你事先没看到，来不及刹车。",
  "Nép sát lề phải cho an toàn rồi đi tiếp.": "紧靠右边路边比较安全，然后继续走。",
  "Nép sát lề phải là càng sát miệng hẻm – xe lao ra đâm ngay vào em.": "紧靠右边就更贴近巷口——冲出的车直接撞上你。",
  "Tới gần miệng hẻm, cổng nhà bị che khuất: giảm tốc, rà phanh, sẵn sàng dừng – không cậy mình đi đường chính.":
    "接近巷口或被挡住的家门口：减速、轻点刹车、准备停车——不要仗着自己走的是主路。",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "视线受限时，必须观察、减速或停车，确保安全。",
  "Nơi đường bộ giao nhau, đường hẹp phải quan sát, giảm tốc độ hoặc dừng lại.": "在道路交叉口、狭窄道路上，必须观察、减速或停车。",
  "Ở giao lộ khuất tầm nhìn có thể bấm còi hoặc nháy đèn báo trước (khuyến cáo của tài liệu).":
    "在视线不良的路口，可以按喇叭或闪灯提前示意（参考资料的建议）。",
  "Quả bóng lăn ra đường": "皮球滚到马路上",
  "Bên trái đường có mấy em nhỏ đang chơi bóng trước cửa nhà. Bỗng quả bóng lăn ra giữa đường.": "路左边有几个小朋友在家门口玩球。突然，球滚到了马路中间。",
  "Quả bóng vừa lăn ra trước mặt em. Em làm gì?": "一个球刚刚滚到你前面。你怎么做？",
  "Em nhỏ chạy theo bóng": "追球的小朋友",
  "Phanh giảm tốc ngay và dừng lại – có bóng lăn ra là sắp có em nhỏ chạy theo.": "立即刹车减速并停下——有球滚出来，马上就会有小朋友追出来。",
  "Đúng! Quả bóng là dấu hiệu báo trước. Em dừng kịp, em nhỏ lao ra nhặt bóng an toàn.": "正确！球就是预警信号。你及时停住，小朋友安全地跑出来捡球。",
  "Lách qua quả bóng rồi đi tiếp.": "绕过皮球继续走。",
  "Em vừa lách qua quả bóng thì em nhỏ lao ra theo – đâm thẳng vào em nhỏ.": "你刚绕过球，小朋友就追了出来——你正好撞上了小朋友。",
  "Bấm còi, giảm tốc một chút rồi đi tiếp.": "按喇叭，稍微减速，然后继续走。",
  "Em nhỏ mải nhìn quả bóng, không nghe còi – em lướt qua trong gang tấc. Thấy bóng lăn ra phải dừng hẳn.":
    "小朋友只顾看球，没听到喇叭——你与他擦身而过，差一点就撞上。看到球滚出来必须完全停下。",
  "Thấy bóng lăn ra đường, chó mèo chạy ngang, người đứng tụ tập ở lề: giảm tốc ngay, sẵn sàng dừng.":
    "看到球滚到路上、猫狗横穿、路边有人聚集：立即减速，准备停车。",
  "Khu vực đông dân cư phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "在人口密集区，必须观察、减速或停车，确保安全。",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại.": "路上有障碍物时，必须观察、减速或停车。",
  "Không tăng tốc đột ngột khi thấy lề đường có người, trẻ em đứng tụ tập; giữ khoảng cách với lề đường bên phải (khuyến cáo của tài liệu).":
    "路边有人或小孩聚集时不要突然加速；与右侧路边保持距离（参考资料的建议）。",
  "Ô tô đỗ chiếm làn": "汽车停车占道",
  "Trước quán ăn sáng, một ô tô đỗ chiếm gần hết làn của em. Chiều ngược lại có xe máy đang tới.":
    "早餐店门前，一辆汽车停着，几乎占满了你的车道。对向有摩托车开过来。",
  "Muốn đi tiếp phải lấn sang làn ngược chiều để vòng qua ô tô. Em làm gì?": "要继续前进，必须借用对向车道绕过汽车。你怎么做？",
  "Xe chiều ngược lại": "对向来车",
  "Giảm tốc, dừng sau ô tô, bật xi nhan trái, chờ xe chiều ngược lại qua rồi mới vòng qua.": "减速，停在汽车后面，打左转灯，等对向车辆过去后再绕行。",
  "Đúng! Phía trước em có vật cản thì em phải nhường xe chiều ngược lại. Chờ vài giây, đường trống mới vòng qua.":
    "正确！你前方有障碍物，就必须让对向车先行。等几秒钟，路空了再绕过去。",
  "Đánh lái sang làn ngược chiều vượt luôn cho nhanh.": "直接拐进对向车道超过去，图快。",
  "Em lấn sang làn ngược chiều đúng lúc xe máy chiều kia tới – đâm trực diện.": "你拐进对向车道时，对面的摩托车正好开到——迎面相撞。",
  "Bấm còi, tăng tốc vòng qua trước khi xe kia tới gần.": "按喇叭，加速，在对方靠近前绕过去。",
  "Em vòng qua trước đầu xe kia trong gang tấc – xe kia phải phanh gấp. Lấn làn ngược chiều để tranh đường rất nguy hiểm.":
    "你在对方车头前险险绕过——对方不得不急刹车。借对向车道抢道非常危险。",
  "Phía trước có xe đỗ chắn làn: dừng lại, xi nhan, nhường xe chiều ngược lại đi trước rồi mới vòng qua.":
    "前方有车停着挡住车道：停下，打转向灯，让对向车先走，再绕过去。",
  "Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.": "前方有障碍物的车辆必须让前方没有障碍物的车辆先行。",
  "Trước khi vòng qua vật cản: nhìn gương, bật xi nhan trái, không đánh lái gấp sang làn ngược chiều (khuyến cáo của tài liệu).":
    "绕过障碍物前：看后视镜，打左转灯，不要猛打方向进入对向车道（参考资料的建议）。",
  "Xe ngược chiều sát lề": "逆行车辆贴着路边",
  "Em đang đi sát lề phải. Phía trước, một xe máy đi NGƯỢC CHIỀU ngay trong làn của em, bám sát lề để rẽ vào hẻm.":
    "你正贴着右边路边骑行。前方，一辆摩托车在你的车道里逆行，贴着路边准备拐进小巷。",
  "Xe đi ngược chiều đang lao về phía em, ngay sát lề. Em làm gì?": "逆行的车正朝你冲来，紧贴路边。你怎么做？",
  "Xe đi ngược chiều": "逆行车辆",
  "Giảm tốc, nhích vào giữa làn, giữ khoảng cách để xe kia đi qua.": "减速，往车道中间靠，保持距离让对方通过。",
  "Đúng! Gặp xe đi sai, em giảm tốc và tránh xa mép đường – hai xe qua nhau an toàn. Đúng hay sai, va chạm vẫn đau như nhau.":
    "正确！遇到违规的车，你减速并远离路边——两车安全交会。不管谁对谁错，撞上了一样疼。",
  "Giữ nguyên, cứ ôm sát lề phải – em đi đúng chiều mà.": "保持不变，继续紧贴右边——你走的是正确方向嘛。",
  "Em đi đúng chiều nhưng xe kia vẫn lao tới ngay mép đường – đâm trực diện.": "你方向正确，但对方仍贴着路边冲过来——迎面相撞。",
  "Bấm còi bắt xe kia tránh, chỉ nhích sang trái một chút.": "按喇叭让对方避开，自己只往左挪一点点。",
  "Hai xe lướt qua nhau sát rạt – chỉ cần một bên loạng choạng là va chạm.": "两车擦身而过，非常近——只要一方稍有晃动就会相撞。",
  "Luôn để mắt mép đường bên phải; không ôm sát lề ở gần miệng hẻm. Gặp xe đi sai: giảm tốc, tránh xa, đừng tranh đường.":
    "随时留意右侧路边；靠近巷口时不要紧贴路边。遇到违规的车：减速、远离，不要抢道。",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình – xe đi ngược chiều là vi phạm.": "道路使用者必须按自己的行进方向靠右通行——逆行是违法的。",
  "Tránh xe đi ngược chiều phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "避让逆行车辆时，必须观察、减速或停车，确保安全。",
  "Quan sát kỹ mép đường bên phải, không ôm cua sát dải lề, vỉa hè (khuyến cáo của tài liệu).":
    "仔细观察右侧路边，转弯时不要紧贴路肩、人行道（参考资料的建议）。",
  "Xe thồ ống nước dài": "载着长水管的摩托车",
  "Em đang đi sau một xe máy thồ bó ống nước dài gần 6 m. Đường hẹp, phía trước bên trái có hẻm.":
    "你跟在一辆摩托车后面，车上载着一捆近6米长的水管。路很窄，左前方有一条小巷。",
  "Xe chở ống nước bật xi nhan trái, chậm lại. Em làm gì?": "载水管的摩托车打左转灯并减速。你怎么做？",
  "Xe chở hàng dài rẽ trái": "载长货的车左转",
  "Giảm tốc, giữ khoảng cách phía sau, chờ xe rẽ hẳn vào hẻm rồi mới đi.": "减速，在后面保持距离，等它完全拐进小巷后再走。",
  "Đúng! Hàng dài quét cả mặt đường khi xe vào cua. Em chờ phía sau, xe rẽ xong em mới đi.": "正确！车辆转弯时，长货会横扫整个路面。你在后面等，车转完你再走。",
  "Tăng tốc vượt lên bên trái cho nhanh.": "加速从左边超过去，图快。",
  "Xe đang rẽ trái – em vượt bên trái là lao vào đúng bó ống nước đang quét ngang.": "那辆车正在左转——你从左边超车，正好撞上横扫过来的水管。",
  "Cứ bám sát phía sau, xe kia rẽ là mình đi tiếp ngay.": "紧跟在后面，那辆车一转弯就马上继续走。",
  "Xe chậm hẳn lại để rẽ – em suýt húc vào đuôi bó ống nước chìa ra phía sau.": "那辆车为了转弯大幅减速——你差点撞上从车后伸出来的水管末端。",
  "Gặp xe chở hàng cồng kềnh, hàng dài: giữ khoảng cách phía sau, không lách hông, không vượt khi xe đang rẽ.":
    "遇到载着笨重或长货的车：在后面保持距离，不要从侧面挤过，车在转弯时不要超车。",
  "Xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái thì không vượt bên trái.": "前方车辆打左转信号或正在左转时，不得从左边超车。",
  "Khi xe đi cùng chiều phía trước có tín hiệu xin đường phải quan sát, giảm tốc độ hoặc dừng lại.": "同向前方车辆发出转向信号时，必须观察、减速或停车。",
  "Không chạy gần hoặc lách qua bên hông xe chở hàng dài trên đường hẹp; giữ khoảng cách an toàn từ phía sau (khuyến cáo của tài liệu).":
    "在窄路上不要靠近或从侧面挤过载长货的车；在后面保持安全距离（参考资料的建议）。",
  "Xe ép rác dừng thu gom": "垃圾压缩车停下收垃圾",
  "Một xe ép rác dừng chắn gần hết làn của em, mặt đường phía sau xe ướt nhẹp nước rỉ. Công nhân vệ sinh đang làm việc quanh xe.":
    "一辆垃圾压缩车停着，挡住了你大半个车道，车后的路面被渗出的污水弄得湿漉漉的。环卫工人正在车周围工作。",
  "Em sắp vòng qua đuôi xe ép rác. Em làm gì?": "你快要绕过垃圾车的车尾了。你怎么做？",
  "Công nhân bước ra": "走出来的工人",
  "Giảm tốc từ xa, giữ tay lái vững, dừng lại quan sát người quanh xe rác rồi mới vượt.": "远远就减速，握稳车把，停下观察垃圾车周围的人再超过去。",
  "Đúng! Đuôi xe rác là chỗ khuất, đường lại trơn. Em chậm lại, dừng xa nên thấy công nhân bước ra kịp thời.":
    "正确！垃圾车车尾是看不见的地方，路面又滑。你减速、远远停下，所以及时看到工人走出来。",
  "Vượt nhanh qua sát đuôi xe rác cho đỡ mùi.": "贴着垃圾车车尾快速超过去，好少闻点臭味。",
  "Công nhân bước ra đúng lúc em lướt qua đuôi xe – em không kịp tránh, lại phanh trên đường trơn.":
    "你擦过车尾时，工人正好走出来——你来不及避让，又是在湿滑路面上刹车。",
  "Vượt qua nhưng đi chậm hơn một chút, bấm còi báo.": "超过去，但稍微慢一点，按喇叭提醒。",
  "Công nhân giật mình lùi lại, em lướt qua sát người – suýt va chạm. Phải dừng hẳn, quan sát rồi mới vượt.":
    "工人吓得往后退，你贴着人擦过——差点相撞。必须完全停下、观察后再超车。",
  "Gặp xe ép rác, xe công ích đang dừng: giảm tốc, giữ tay lái vững trên đường trơn, quan sát người quanh xe trước khi vượt.":
    "遇到停着的垃圾车、公共服务车：减速，在湿滑路面上握稳车把，超车前观察车周围的人。",
  "Có chướng ngại vật trên đường phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "路上有障碍物时，必须观察、减速或停车，确保安全。",
  "Phải giữ tốc độ phù hợp điều kiện của đường (mặt đường trơn ướt) để bảo đảm an toàn.": "必须保持与道路条件（湿滑路面）相适应的速度，确保安全。",
  "Không phanh gấp, đánh lái gấp trên vệt nước rỉ trơn trượt (khuyến cáo của tài liệu).": "不要在渗出污水的湿滑路面上急刹车、猛打方向（参考资料的建议）。",
  "Xe vừa trả con bỗng quay đầu": "刚送完孩子的车突然掉头",
  "Em đi xe đạp điện ngang qua trường tiểu học giờ cao điểm. Phía trước, một phụ huynh vừa dừng sát lề trước cổng trường trả con.":
    "高峰时段，你骑电动自行车经过一所小学。前方，一位家长刚在校门前靠边停车送孩子。",
  "Xe phụ huynh đang đứng sát lề ngay trước mặt em. Em làm gì?": "家长的车正停在你正前方的路边。你怎么做？",
  "Quay đầu đột ngột": "突然掉头",
  "Giảm tốc, giữ khoảng cách với xe đang dừng phía trước, sẵn sàng dừng lại.": "减速，与前方停着的车保持距离，随时准备停车。",
  "Đúng! Gần cổng trường giờ đưa đón, xe phía trước có thể quay đầu, mở cửa, dừng bất ngờ. Em đi chậm, cách xa nên kịp dừng.":
    "正确！接送时段在校门附近，前方的车可能掉头、开门、突然停车。你骑得慢、离得远，所以来得及停下。",
  "Cứ đi tiếp – xe đó đang đứng yên mà.": "继续走就行——那辆车停着不动嘛。",
  "Xe phụ huynh bất ngờ vòng trái quay đầu, cắt ngang đúng làn em đang đi – em không kịp phanh.": "家长的车突然向左掉头，正好横穿你的车道——你来不及刹车。",
  "Bấm còi rồi lách sang trái vượt lên cho nhanh.": "按喇叭，然后往左绕过去超车，图快。",
  "Lách sang trái là lao vào đúng đường xe đang quay đầu – hai xe sượt qua nhau trong gang tấc. Còi không làm xe kia dừng kịp.":
    "往左绕正好冲进掉头车的路线——两车险险擦过。喇叭没法让那辆车及时停下。",
  "Qua cổng trường giờ đưa đón: đi chậm, giữ khoảng cách với xe đang dừng phía trước – xe đó có thể quay đầu bất ngờ.":
    "接送时段经过校门：慢慢骑，与前方停着的车保持距离——它可能突然掉头。",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "在学校区域，必须观察、减速或停车，确保安全。",
  "Giữ khoảng cách khoảng 3 – 5 m với xe phía trước ở chỗ đông xe (khuyến cáo của tài liệu, không phải con số trong luật).":
    "车多的地方，与前车保持约3–5米的距离（参考资料的建议，不是法律中的数字）。",
  "Cửa ô tô bật mở": "车门突然打开",
  "Một ô tô vừa đỗ sát lề trước cổng trường để phụ huynh cho con xuống. Em đang đi sát bên hông ô tô.":
    "一辆汽车刚在校门前靠边停下，让家长放孩子下车。你正贴着汽车侧面骑行。",
  "Em sắp chạy ngang qua thân ô tô đang đỗ. Em làm gì?": "你快要从停着的汽车旁边经过了。你怎么做？",
  "Cửa xe bật mở": "车门打开",
  "Giảm tốc và đi cách thân ô tô ra xa hơn một cánh cửa (khoảng 1 – 1,2 m trở lên).": "减速，离车身超过一扇车门的距离（约1–1.2米以上）。",
  "Đúng! Ô tô vừa đỗ là lúc người trong xe hay mở cửa. Em đi cách xa hơn một cánh cửa nên cửa có bật ra cũng không chạm em.":
    "正确！汽车刚停下时，车里的人常会开门。你离得超过一扇车门的距离，所以就算车门突然打开也碰不到你。",
  "Cứ đi sát sườn ô tô cho nhanh – xe đỗ yên rồi mà.": "紧贴着汽车侧面骑过去，图快——车已经停稳了嘛。",
  "Cửa xe bật mở ngay trước mặt – em đâm thẳng vào cánh cửa. Đây là kiểu tai nạn rất hay gặp trước cổng trường.":
    "车门就在你面前突然打开——你直接撞上车门。这类事故在校门前非常常见。",
  "Chỉ nhích sang trái một chút (nửa mét) rồi đi tiếp.": "只往左挪一点点（半米），然后继续走。",
  "Nửa mét chưa đủ: cánh cửa chìa ra gần 1 m, em lướt sát mép cửa trong gang tấc.": "半米不够：车门伸出来将近1米，你险险擦过车门边缘。",
  "Đi ngang ô tô đang dừng, đỗ: giảm tốc, giữ cách thân xe hơn một cánh cửa – cửa có thể bật mở bất cứ lúc nào.":
    "经过停着的汽车：减速，与车身保持超过一扇车门的距离——车门随时可能打开。",
  "Người mở cửa xe phải quan sát phía trước, phía sau và bên phía mở cửa, thấy an toàn mới mở – người trong ô tô vi phạm khi mở ẩu.":
    "开车门的人必须观察前方、后方和开门一侧，确认安全才开门——车里的人随意开门是违法的。",
  "Khu vực có trường học phải quan sát, giảm tốc độ hoặc dừng lại.": "在学校区域，必须观察、减速或停车。",
  "Giữ khoảng cách ngang ít nhất khoảng 1 – 1,2 m với ô tô đang dừng, đỗ (khuyến cáo của tài liệu). Nhìn qua kính sau xem trong xe có người sắp xuống không.":
    "与停着的汽车保持至少约1–1.2米的横向距离（参考资料的建议）。透过后窗看看车里是否有人要下车。",
  "Em bé lao ra từ khe hai ô tô": "小朋友从两辆汽车之间冲出来",
  "Bên kia đường có hai ô tô đỗ sát nhau, phụ huynh vừa thả con xuống. Cổng trường ở phía bên phải em.":
    "马路对面两辆汽车紧挨着停着，家长刚放孩子下车。校门在你的右边。",
  "Một em bé vừa chạy ra từ khe giữa hai ô tô, băng qua đường về phía cổng trường. Em làm gì?": "一个小朋友刚从两辆车之间跑出来，横穿马路奔向校门。你怎么做？",
  "Em bé chạy qua đường": "横穿马路的小朋友",
  "Phanh giảm tốc ngay, dừng lại nhường em bé qua hết rồi mới đi.": "立即刹车减速，停下让小朋友完全过去后再走。",
  "Đúng! Thấy trẻ em gần trường là phải sẵn sàng dừng. Em dừng kịp, em bé qua đường an toàn.":
    "正确！在学校附近看到小孩就必须准备停车。你及时停住，小朋友安全过了马路。",
  "Bấm còi thật to và giữ tốc độ – em bé nghe thấy sẽ tự dừng lại.": "大声按喇叭并保持速度——小朋友听到会自己停下。",
  "Trẻ nhỏ đang chạy thường không dừng lại, có khi còn hoảng mà chạy tiếp – em không kịp phanh.":
    "正在跑的小孩通常不会停下，有时还会慌张地继续跑——你来不及刹车。",
  "Tăng tốc vượt qua trước khi em bé chạy tới làn mình.": "加速，在小朋友跑到你的车道前冲过去。",
  "Em vượt qua trước trong gang tấc – chỉ cần em bé chạy nhanh hơn một chút là va chạm. Tranh đường với trẻ em là cực kỳ nguy hiểm.":
    "你险险抢先过去——只要小朋友跑得再快一点就会相撞。和小孩抢道极其危险。",
  "Thấy biển “Trẻ em”, xe đỗ dọc đường gần cổng trường: chạy chậm, để ý khe giữa các xe – trẻ có thể lao ra bất cứ lúc nào.":
    "看到“注意儿童”标志、校门附近路边停着车：慢慢骑，留意车与车之间的空隙——小孩随时可能冲出来。",
  "Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt – phụ huynh không nên thả con tự chạy qua đường.":
    "7岁以下儿童过马路必须有大人带领——家长不应让孩子自己跑过马路。",
  "Chú ý khoảng trống giữa các xe đang đỗ; còi không thay được phanh.": "留意停着的车辆之间的空隙；喇叭代替不了刹车。",
  "Đám đông che vạch qua đường": "人群挡住斑马线",
  "Ở góc cổng trường có xe bán đồ ăn sáng, rất nhiều xe máy dừng mua che kín vỉa hè và mép đường – em không nhìn thấy đầu vạch qua đường bên phải.":
    "校门拐角有个卖早餐的推车，很多停下来买东西的摩托车挡满了人行道和路边——你看不到右边斑马线的起点。",
  "Sắp tới vạch qua đường mà bên phải bị che khuất hoàn toàn. Em làm gì?": "快到斑马线了，右边完全被挡住。你怎么做？",
  "Bạn nhỏ qua đường": "过马路的小同学",
  "Giảm hẳn tốc độ, đặt tay sẵn trên phanh, sẵn sàng dừng trước vạch qua đường.": "大幅减速，手放在刹车上，准备在斑马线前停车。",
  "Đúng! Không nhìn thấy thì phải coi như có người sắp bước ra. Em chạy chậm nên dừng kịp trước vạch.":
    "正确！看不见，就要当作有人马上会走出来。你骑得慢，所以及时停在斑马线前。",
  "Giữ tốc độ – vạch qua đường phía trước đang trống mà.": "保持速度——前面的斑马线是空的嘛。",
  "Bạn nhỏ bước ra từ sau đám xe đúng lúc em tới vạch – em không thấy trước nên không kịp phanh.":
    "你到斑马线时，一个小同学正好从车群后面走出来——你事先没看到，来不及刹车。",
  "Bấm còi thật dài rồi tăng ga vượt qua vạch thật nhanh.": "长按喇叭，然后加油门快速通过斑马线。",
  "Em lướt qua sát mặt bạn nhỏ vừa bước ra – suýt va chạm. Còi không giúp em nhìn thấy người sau đám xe.":
    "你从刚走出来的小同学面前擦过——差点相撞。喇叭不能帮你看到车群后面的人。",
  "Tầm nhìn quanh vạch qua đường bị che khuất: giảm hẳn tốc độ, tay đặt sẵn trên phanh, sẵn sàng dừng.":
    "斑马线周围视线被挡住时：大幅减速，手放在刹车上，准备停车。",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại.": "在有人行横道线的地方，必须观察、减速或停车。",
  "Khi tầm nhìn bị hạn chế phải quan sát, giảm tốc độ hoặc dừng lại.": "视线受限时，必须观察、减速或停车。",
  "Tài liệu khuyến cáo giảm xuống dưới khoảng 20 km/h khi hai bên vạch qua đường bị che khuất (khuyến cáo, không phải con số trong luật).":
    "参考资料建议：斑马线两侧被挡住时，把速度降到约20公里/小时以下（建议，不是法律中的数字）。",
  "Bé làm rơi mũ bảo hiểm": "小朋友把头盔掉了",
  "Em đang chạy ngay sau một xe máy chở bé đi học. Bé ngồi sau cứ cầm mũ bảo hiểm trên tay, ngó nghiêng.":
    "你紧跟在一辆送小朋友上学的摩托车后面。坐在后面的小朋友一直把头盔拿在手里，东张西望。",
  "Em đang bám khá sát sau xe chở bé. Em làm gì?": "你跟载着小朋友的摩托车跟得很近。你怎么做？",
  "Mũ bảo hiểm rơi": "掉落的头盔",
  "Bé nhảy xuống nhặt mũ": "跳下车捡头盔的小朋友",
  "Giảm tốc, giãn khoảng cách xa hơn với xe chở bé phía trước.": "减速，与前面载小朋友的车拉开更大的距离。",
  "Đúng! Đi sau xe chở trẻ nhỏ phải để khoảng cách rộng. Xe phía trước phanh gấp, bé nhảy xuống – em vẫn dừng kịp.":
    "正确！跟在载小孩的车后面必须留出较大的距离。前车急刹、小朋友跳下车——你仍然来得及停下。",
  "Giữ nguyên tốc độ, bám sát phía sau cho nhanh.": "保持速度，紧跟在后面，图快。",
  "Xe phía trước phanh gấp vì bé làm rơi mũ, bé nhảy xuống ngay sau xe – em ở quá sát, không dừng kịp.":
    "因为小朋友掉了头盔，前车急刹，小朋友紧接着在车后跳下——你跟得太近，来不及停。",
  "Lách sang trái vượt lên trước xe chở bé.": "往左绕，超过载小朋友的摩托车。",
  "Đang vượt thì bé nhảy xuống đúng bên trái xe để nhặt mũ – ngay đường em đang lách.": "你正在超车时，小朋友从左边跳下去捡头盔——正好在你绕行的路线上。",
  "Đi sau xe chở trẻ nhỏ: không bám đuôi, giữ khoảng cách rộng – trẻ có thể làm rơi đồ rồi nhảy xuống nhặt bất ngờ.":
    "跟在载小孩的车后面：不要紧跟，保持较大距离——小孩可能掉了东西，突然跳下去捡。",
  "Không bám đuôi xe phía trước, nhất là xe chở trẻ nhỏ; để đủ khoảng cách để phanh kịp khi xe trước dừng gấp.":
    "不要紧跟前车，尤其是载着小孩的车；留出足够距离，前车急停时能及时刹住。",
  "Bảo vệ giơ biển dừng": "保安举起停车牌",
  "Trước cổng trường, bác bảo vệ đứng giữa vạch qua đường giơ biển dừng, dẫn một tốp học sinh tiểu học sang đường.":
    "校门前，保安伯伯站在斑马线中间举着停车牌，带一群小学生过马路。",
  "Đoàn học sinh mới qua được nửa đường, làn của em còn trống. Em làm gì?": "这群学生才走到马路一半，你的车道还是空的。你怎么做？",
  "Đoàn học sinh qua đường": "过马路的学生队伍",
  "Giảm tốc, dừng lại trước vạch theo hiệu lệnh của bác bảo vệ, chờ đoàn qua hết.": "减速，按照保安的指挥停在线前，等队伍全部通过。",
  "Đúng! Có người điều tiết thì làm theo hiệu lệnh. Em dừng trước vạch, cả đoàn qua đường an toàn.":
    "正确！有人指挥交通时就按指挥做。你停在线前，整个队伍安全过了马路。",
  "Tăng tốc chạy qua vạch trước khi đoàn học sinh tới làn mình.": "加速，在学生走到你的车道前冲过斑马线。",
  "Em lao qua sát mặt bạn đi đầu – suýt va chạm. Trẻ nhỏ có thể chạy nhanh lên bất ngờ, không đoán trước được.":
    "你从走在最前面的同学面前冲过——差点相撞。小孩可能突然跑快，无法预料。",
  "Cứ đi tiếp bình thường – bác bảo vệ đang ra hiệu cho xe khác.": "照常继续走——保安是在指挥别的车。",
  "Đoàn học sinh vừa sang tới làn của em – em đâm vào bạn đi đầu.": "队伍刚走到你的车道——你撞上了走在最前面的同学。",
  "Thấy người điều tiết giơ biển dừng trước cổng trường: dừng trước vạch, chờ đoàn học sinh qua hết.":
    "看到校门前指挥交通的人举起停车牌：停在线前，等学生队伍全部通过。",
  "Gặp đoàn người đi bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "遇到行人队伍时，必须观察、减速或停车，确保安全。",
  "Tại nơi có vạch kẻ đường dành cho người đi bộ, người đi bộ đang qua đường phải giảm tốc độ hoặc dừng lại.":
    "在有人行横道线的地方，行人正在过马路时必须减速或停车。",
  "Quan sát từ xa và làm theo hướng dẫn của bảo vệ, dân phòng, đội cờ đỏ đang dẫn học sinh qua đường.":
    "远远观察，并听从带学生过马路的保安、民防队员、红旗队的指挥。",
  "Nhập vòng xoay – ai đi trước?": "进入环岛——谁先走？",
  "Em đi xe đạp điện từ phía Nam tới vòng xoay, định đi thẳng sang phía Bắc. Một ô tô đang chạy trong vòng xoay, tới từ bên trái em.":
    "你骑电动自行车从南边来到环岛，打算直行去北边。一辆汽车正在环岛里行驶，从你的左边过来。",
  "Sắp tới chỗ nhập vào vòng xoay, em làm gì?": "快到环岛入口了，你怎么做？",
  "Xe trong vòng xoay": "环岛内的车辆",
  "Giảm tốc, nhường ô tô đang chạy trong vòng xoay (tới từ bên trái) rồi mới nhập vào.": "减速，让环岛内行驶的汽车（从左边来）先走，再进入。",
  "Đúng! Ở vòng xoay, xe đang chạy trong vòng (tới từ bên trái em) được đi trước. Chờ ô tô qua rồi nhập vào.":
    "正确！在环岛，环岛内行驶的车（从你的左边来）先行。等汽车过去再进入。",
  "Cứ vào luôn – xe mình nhỏ, ô tô sẽ tự tránh.": "直接进去——我的车小，汽车会自己避开。",
  "Ô tô đang chạy vòng không kịp thấy và tránh em ở góc nhập – em lao thẳng vào hông xe.": "环岛内的汽车在入口处来不及看到和避开你——你直接撞上了车身侧面。",
  "Tăng tốc thật nhanh để vào trước ô tô.": "猛加速，抢在汽车前面进去。",
  "Tranh đường không kịp: ô tô đã tới chỗ nhập, em lao vào đầu xe. Ở vòng xoay, xe tới từ bên trái đi trước.":
    "抢道没抢过：汽车已经到了入口，你撞上了车头。在环岛，从左边来的车先行。",
  "Vào vòng xoay: quan sát bên trái, giảm tốc, nhường xe đang chạy trong vòng xoay rồi mới nhập vào.":
    "进入环岛：观察左边，减速，让环岛内行驶的车先走，再进入。",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "在设有环岛通行标志的路口，必须让从左边来的车辆先行。",
  "Khi đến gần đường giao nhau phải quan sát, giảm tốc độ (Điều 22). Bật xi nhan khi đổi hướng.": "接近路口时必须观察、减速（第22条）。改变方向时打转向灯。",
  "Xe tải ôm cua – em ở đâu?": "货车转弯——你在哪里？",
  "Em đang chạy vòng ngoài của vòng xoay để rẽ sang phía Tây. Bên trái em là một xe tải, xe tải sắp ra lối phía Bắc.":
    "你在环岛外圈行驶，准备转向西边。你的左边是一辆货车，货车马上要从北出口驶出。",
  "Xe tải bật xi nhan phải để ra lối phía Bắc. Em làm gì?": "货车打右转灯，准备从北出口驶出。你怎么做？",
  "Xe tải sắp ra": "即将驶出的货车",
  "Giảm tốc, lùi lại phía sau đuôi xe tải, chờ xe tải ra khỏi vòng xoay.": "减速，退到货车尾部后面，等货车驶出环岛。",
  "Đúng! Đi sau đuôi xe tải, em ở nơi tài xế thấy qua gương và không bị thân xe quét khi xe ôm cua ra.":
    "正确！跟在货车尾部后面，你处在司机从后视镜能看到的地方，车身转弯驶出时也扫不到你。",
  "Cứ chạy song song bên hông xe tải.": "继续在货车侧面并排行驶。",
  "Em ở ngay vùng mù bên phải xe tải. Xe tải ôm cua sang phải để ra lối – thân xe quét vào em.": "你正处在货车右侧盲区。货车向右转弯驶出——车身扫到了你。",
  "Tăng tốc vượt lên trước đầu xe tải.": "加速，冲到货车车头前面。",
  "Em lọt vào ngay trước mũi xe tải đúng lúc xe rẽ ra – tài xế không thấy em sát dưới đầu xe.": "你正好在货车转出时钻到车头前——司机看不到紧贴在车头下方的你。",
  "Trong vòng xoay, không chạy song song hay vượt xe lớn: lùi lại sau đuôi, chờ xe lớn ra khỏi vòng xoay trước.":
    "在环岛里，不要与大型车并排或超车：退到车尾后面，让大型车先驶出环岛。",
  "Kỹ năng phòng tránh điểm mù xe lớn (khuyến cáo của CSGT): không chạy song song lâu bên hông xe tải, không chen lên trước đầu xe khi xe chuyển hướng.":
    "避开大型车盲区的技能（交警建议）：不要长时间在货车侧面并排行驶，货车转向时不要挤到车头前。",
  "Xe làn trong bất ngờ cắt ra": "内侧车道的车突然切出",
  "Em chạy vòng ngoài, đi tiếp sang phía Tây. Một ô tô ở làn trong, phía trước bên trái em, muốn ra lối phía Bắc.":
    "你在外圈行驶，继续往西走。一辆汽车在内侧车道、你的左前方，想从北出口驶出。",
  "Ô tô bên trái bật xi nhan phải muộn và bắt đầu cắt sang làn của em. Em làm gì?": "左边的汽车很晚才打右转灯，开始切进你的车道。你怎么做？",
  "Ô tô làn trong": "内侧车道的汽车",
  "Giảm tốc, nhường cho ô tô cắt ra trước – dù mình đang đi đúng làn.": "减速，让汽车先切出去——即使你走的车道是对的。",
  "Đúng! Ô tô sai khi cắt ngang muộn, nhưng nhường để tránh va chạm mới là an toàn. Quan sát xi nhan và hướng đầu xe bên trái.":
    "正确！汽车很晚才横切是不对的，但让行避免相撞才是安全的。留意左边车辆的转向灯和车头方向。",
  "Giữ nguyên tốc độ – mình đúng làn, ô tô phải chờ.": "保持速度——我车道对，汽车必须等。",
  "Đúng làn nhưng vẫn va chạm: ô tô đã cắt ngang trước mặt em. Đúng luật chưa đủ – phải nhường để tránh tai nạn.":
    "车道对但还是撞上了：汽车已经横切到你前面。只是守法还不够——必须让行才能避免事故。",
  "Bóp còi cảnh báo, chỉ nhả ga một chút rồi đi tiếp.": "按喇叭警告，只稍微松一点油门，然后继续走。",
  "Nhả ga chút không đủ – ô tô vẫn cắt ngang trước mặt em. Còi không làm xe đang đổi hướng dừng lại kịp.":
    "只松一点油门不够——汽车仍然横切到你前面。喇叭没法让正在变向的车及时停下。",
  "Trong vòng xoay luôn để ý xe bên trái: xe bật xi nhan phải, đầu xe hướng ra ngoài là sắp cắt ra – nhường trước.":
    "在环岛里时刻留意左边的车：打右转灯、车头朝外的车马上就要切出——先让行。",
  "Chuyển làn chỉ sang một làn liền kề, phải có tín hiệu báo trước và quan sát bảo đảm khoảng cách an toàn – ô tô cắt ngang muộn là sai.":
    "变道只能变到相邻车道，必须提前发出信号并观察确保安全距离——很晚才横切的汽车是错的。",
  "Kỹ năng: muốn ra khỏi vòng xoay, bật xi nhan phải và chuyển dần ra làn ngoài cùng từ trước lối ra (khuyến cáo, không phải câu chữ của luật).":
    "技能：要驶出环岛，在出口前打右转灯，逐渐移到最外侧车道（建议，不是法律条文）。",
  "Xe máy đi tắt ngược chiều": "摩托车逆行抄近路",
  "Em đi từ phía Nam vào vòng xoay. Em đã nhìn bên trái – không có xe. Nhưng có một xe máy đi tắt ngược chiều sát mép vòng xoay.":
    "你从南边进入环岛。你已经看了左边——没有车。但有一辆摩托车贴着环岛边缘逆行抄近路。",
  "Xe máy đi ngược chiều đang lao về phía em. Em làm gì?": "逆行的摩托车正朝你冲来。你怎么做？",
  "Đi ngược chiều": "逆行",
  "Giảm tốc ngay, nép sát bên phải, nhường xe máy kia đi qua rồi mới nhập vào.": "立即减速，靠右，让那辆摩托车过去再进入。",
  "Đúng! Người kia sai, nhưng giảm tốc và nhường giúp em tránh va chạm. Vào vòng xoay phải nhìn cả hai phía.":
    "正确！对方错了，但减速让行帮你避免了相撞。进入环岛要看两边。",
  "Cứ vào vòng xoay – em đã nhìn bên trái rồi.": "直接进入环岛——你已经看过左边了。",
  "Em chỉ nhìn một phía. Xe máy đi ngược chiều tới từ phía em không ngờ – va chạm trực diện.": "你只看了一边。逆行的摩托车从你没想到的方向过来——迎面相撞。",
  "Bóp còi thật to rồi cứ đi tiếp.": "大声按喇叭，然后继续走。",
  "Còi không đủ – người đi ngược chiều chạy nhanh và không kịp tránh. Em vẫn phải giảm tốc và nhường.":
    "喇叭不够——逆行的人骑得快，来不及避开。你仍然必须减速让行。",
  "Vào vòng xoay nhìn bên trái là chưa đủ: quan sát cả bên phải và sát mép đảo – có người đi tắt ngược chiều.":
    "进入环岛只看左边不够：还要看右边和环岛中心岛边缘——可能有人逆行抄近路。",
  "Người tham gia giao thông phải đi bên phải theo chiều đi của mình, đi đúng làn đường – đi ngược chiều vòng xoay là sai.":
    "道路使用者必须按自己的行进方向靠右、走正确车道——在环岛逆行是错误的。",
  "Kỹ năng lái xe phòng thủ: không chỉ trông vào việc người khác đi đúng luật.": "防御性驾驶技能：不要只指望别人守法。",
  "Xe buýt tấp vào trạm ngay lối ra": "公交车在出口旁靠站",
  "Em vừa ra khỏi vòng xoay ở lối phía Bắc. Phía trước bên trái là xe buýt, ngay đầu đường có trạm dừng xe buýt.":
    "你刚从北出口驶出环岛。左前方是一辆公交车，路口处就有一个公交站。",
  "Xe buýt bật xi nhan phải, bắt đầu ép vào lề phải để vào trạm. Em làm gì?": "公交车打右转灯，开始向右边路边靠，准备进站。你怎么做？",
  "Xe buýt vào trạm": "进站的公交车",
  "Giảm tốc, dừng lại phía sau, để xe buýt vào trạm trước.": "减速，停在后面，让公交车先进站。",
  "Đúng! Thấy xe buýt bật xi nhan phải từ xa là chuẩn bị nhường. Xe buýt dừng đón khách xong, em quan sát phía sau rồi mới vượt lên bên trái.":
    "正确！远远看到公交车打右转灯就要准备让行。公交车停下上客后，你观察后方再从左边超过去。",
  "Tăng tốc lách lên bên phải, giữa xe buýt và lề đường.": "加速，从右边、公交车和路边之间挤过去。",
  "Xe buýt đang ép vào lề – khe hở bên phải khép lại, em bị kẹp giữa xe buýt và vỉa hè.": "公交车正在靠边——右边的空隙合拢，你被夹在公交车和人行道之间。",
  "Giữ nguyên tốc độ, xe buýt sẽ chờ em qua.": "保持速度，公交车会等你过去。",
  "Xe buýt lớn chuyển hướng chậm và có điểm mù bên phải – tài xế không thấy em sát bên hông.": "大公交车转向慢，右侧有盲区——司机看不到紧贴在侧面的你。",
  "Thấy xe buýt bật xi nhan phải ở gần trạm: giảm tốc, nhường xe buýt vào trạm – đừng lách bên phải.":
    "看到公交车在车站附近打右转灯：减速，让公交车进站——不要从右边挤过去。",
  "Ở điểm dừng xe có khách đang lên, xuống, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại.":
    "在有乘客上下车的停车点，驾驶人必须观察、减速或停车。",
  "Kỹ năng phòng tránh điểm mù bên phải của xe lớn.": "避开大型车右侧盲区的技能。",
  "Xe phía trước phanh gấp giữa vòng xoay": "前车在环岛中间急刹车",
  "Em đang chạy trong vòng xoay, ngay phía trước là một xe máy. Người lái có vẻ không quen đường, cứ nhìn biển chỉ dẫn.":
    "你正在环岛里行驶，正前方有一辆摩托车。骑车人好像不认路，一直看指路牌。",
  "Xe máy phía trước bất ngờ phanh gấp để nhìn biển. Em làm gì?": "前面的摩托车突然急刹车看指路牌。你怎么做？",
  "Phanh gấp": "急刹车",
  "Phanh đều cả hai phanh, giữ thẳng hàng phía sau xe trước.": "两个刹车均匀用力，在前车后面保持直线。",
  "Đúng! Nhờ giữ khoảng cách từ trước, em phanh kịp. Trong vòng xoay đừng bám sát đuôi xe trước.":
    "正确！因为事先保持了距离，你及时刹住了。在环岛里不要紧跟前车。",
  "Cứ đi, đợi gần sát mới phanh.": "继续走，等到很近了再刹车。",
  "Phanh muộn thì quãng phanh không đủ – em đâm vào đuôi xe trước.": "刹车太晚，制动距离不够——你撞上了前车尾部。",
  "Không phanh, lách sang trái vượt lên.": "不刹车，往左绕过去超车。",
  "Em sượt qua sát xe trước trong gang tấc – nếu bên trái có xe khác là va chạm. Lách vượt trong vòng xoay rất nguy hiểm.":
    "你险险擦过前车——如果左边有别的车就会相撞。在环岛里绕行超车非常危险。",
  "Trong vòng xoay giữ khoảng cách với xe trước, sẵn sàng phanh – người không quen đường hay phanh bất ngờ.":
    "在环岛里与前车保持距离，随时准备刹车——不认路的人常会突然刹车。",
  "Nơi đường bộ giao nhau, đường vòng… người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "在道路交叉口、弯道等处，驾驶人必须观察、减速或停车，确保安全。",
  "Kỹ năng: giữ khoảng cách đủ để phanh kịp, phanh đều cả hai phanh.": "技能：保持足以及时刹车的距离，两个刹车均匀用力。",
  "Đèn chuyển vàng": "灯变黄",
  "Em đi thẳng tới ngã tư có đèn tín hiệu. Đèn đang xanh, rồi bất ngờ chuyển sang VÀNG khi em còn cách vạch dừng khoảng 20 m.":
    "你直行驶向一个有信号灯的路口。灯是绿的，在你离停止线约20米时突然变成黄灯。",
  "Đèn vừa chuyển vàng, em còn cách vạch dừng một đoạn. Em làm gì?": "灯刚变黄，你离停止线还有一段距离。你怎么做？",
  "Xe đề-pa sớm": "抢先起步的车",
  "Giảm tốc, dừng lại trước vạch dừng.": "减速，在停止线前停下。",
  "Đúng! Đèn vàng là phải dừng trước vạch (trừ khi đã đi tới vạch). Em dừng an toàn, ô tô hướng ngang đề-pa sớm cũng không chạm em.":
    "正确！黄灯时必须在停止线前停下（除非已经到了线上）。你安全停下，横向抢先起步的汽车也碰不到你。",
  "Giữ nguyên tốc độ đi tiếp – đèn vàng vẫn còn đi được.": "保持速度继续走——黄灯还能走。",
  "Em vào giữa ngã tư khi đèn đã đỏ – ô tô hướng ngang đề-pa sớm lao ra, đâm vào hông em.":
    "你进入路口中间时已经是红灯——横向抢先起步的汽车冲出来，撞上你的侧面。",
  "Tăng ga đi nhanh hơn để qua kịp trước khi đèn đỏ.": "加油门加速，赶在红灯前通过。",
  "Em lao qua ngã tư sát đầu ô tô vừa đề-pa – suýt va chạm. Hai người cùng vội là tai nạn.":
    "你从刚起步的汽车车头前冲过路口——差点相撞。两个人都急，就会出事故。",
  "Tới gần ngã tư: giảm tốc độ; đèn vàng thì chuẩn bị dừng trước vạch. Xe chờ đèn: không đề-pa sớm khi chưa xanh hẳn.":
    "接近路口：减速；黄灯时准备在线前停车。等灯的车辆：没完全变绿前不要抢先起步。",
  "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng (đang đi trên vạch hoặc đã qua vạch thì được đi tiếp).":
    "黄灯信号时必须在停止线前停车（已经在线上或越过线的可以继续通行）。",
  "Tín hiệu đèn màu đỏ là cấm đi – xe hướng ngang đề-pa khi đèn còn đỏ là vi phạm.": "红灯信号禁止通行——横向车辆在红灯时就起步是违法的。",
  "Luôn giảm tốc khi tới gần giao lộ để kịp dừng khi đèn vàng bật.": "接近路口时总要减速，以便黄灯亮起时能及时停下。",
  "Đèn đỏ – rẽ phải luôn?": "红灯——直接右转？",
  "Em cần rẽ phải ở ngã tư. Đèn hướng em đang ĐỎ, ở đây không có biển phụ hay đèn phụ cho phép rẽ phải. Hướng ngang đang đèn xanh, xe đi thẳng rất nhanh.":
    "你要在路口右转。你这个方向是红灯，这里也没有允许右转的辅助标志或辅助信号灯。横向是绿灯，直行的车开得很快。",
  "Đèn đỏ, em muốn rẽ phải. Em làm gì?": "红灯，你想右转。你怎么做？",
  "Xe đi thẳng đèn xanh": "绿灯直行的车",
  "Dừng trước vạch, chờ đèn xanh rồi mới rẽ.": "在线前停车，等绿灯再转弯。",
  "Đúng! Không có biển phụ, đèn phụ cho phép thì đèn đỏ là cấm đi – kể cả rẽ phải. Em chờ, xe hướng ngang đi qua an toàn.":
    "正确！没有允许右转的辅助标志或辅助信号灯，红灯就是禁止通行——右转也一样。你等着，横向车辆安全通过。",
  "Rẽ phải luôn – rẽ phải thì không cần chờ đèn.": "直接右转——右转不用等灯。",
  "Em rẽ ra đúng lúc xe đi thẳng (đèn xanh) lao tới – đâm vào hông em ngay chỗ nhập làn.":
    "你转出去时，正好直行（绿灯）的车冲过来——在你并入车道处撞上你的侧面。",
  "Rẽ chậm chậm, vừa đi vừa quan sát.": "慢慢转，边走边观察。",
  "Xe đi thẳng phải lạng tránh, sượt ngay sát em. Đèn đỏ thì dừng, không phải đi chậm.": "直行的车不得不避让，从你身边擦过。红灯要停车，不是慢慢走。",
  "Đèn đỏ là cấm đi, kể cả rẽ phải – trừ khi có biển phụ / đèn phụ cho phép, và khi đó vẫn phải nhường xe đi thẳng.":
    "红灯禁止通行，右转也一样——除非有辅助标志/辅助信号灯允许，而且即使允许也必须让直行车辆先行。",
  "Tín hiệu đèn màu đỏ là cấm đi.": "红灯信号禁止通行。",
  "Chỉ rẽ phải khi đèn đỏ nếu có biển phụ / đèn phụ cho phép, đồng thời giảm tốc và nhường dòng xe đi thẳng (khuyến cáo của tài liệu).":
    "只有在辅助标志/辅助信号灯允许时才能红灯右转，同时要减速并让直行车流先行（参考资料的建议）。",
  "Nắp hố ga trồi lên": "凸起的井盖",
  "Sau cơn mưa đêm qua, đường trục còn đọng nước. Giữa làn xe máy phía trước có một nắp hố ga trồi cao, xung quanh là vũng nước.":
    "昨晚下过雨，主路上还有积水。前方摩托车道中间有一个凸起很高的井盖，周围是一摊水。",
  "Phía trước có nắp hố ga trồi lên ngay trên đường em đi. Em làm gì?": "前方你行驶的路线上有一个凸起的井盖。你怎么做？",
  "Nắp hố ga trồi": "凸起的井盖",
  "Giảm ga từ từ từ xa, nhìn gương, xi nhan rồi nhích hẳn sang trái tránh xa hố ga.": "远远就慢慢松油门，看后视镜，打转向灯，然后往左移开，远离井盖。",
  "Đúng! Thấy từ xa thì giảm ga từ từ, quan sát rồi tránh sớm – không phải phanh gấp hay đánh lái gấp trên mặt đường ướt.":
    "正确！远远看到就慢慢松油门，观察后提早避开——不要在湿滑路面上急刹车或猛打方向。",
  "Giữ tốc độ đi thẳng qua – nắp hố ga thấp thôi mà.": "保持速度直接压过去——井盖不高嘛。",
  "Bánh trước cán lên mép nắp hố ga trồi giữa vũng nước – xe xóc mạnh, trượt bánh, mất lái.": "前轮压上积水中凸起井盖的边缘——车剧烈颠簸，车轮打滑，失去控制。",
  "Đi tới sát mới phanh gấp và đánh lái tránh.": "骑到很近再急刹车、猛打方向避开。",
  "Phanh gấp, đánh lái gấp trên vũng nước, nắp kim loại trơn – xe loạng choạng, sượt sát hố ga trong gang tấc.":
    "在积水和湿滑的金属井盖上急刹车、猛打方向——车摇摇晃晃，险险擦过井盖。",
  "Thấy nắp hố ga, rãnh nước, vệt cát dầu: giảm ga từ từ từ xa, giữ chặt tay lái, tránh sớm – không phanh gấp, nghiêng xe đột ngột trên đó.":
    "看到井盖、排水沟、沙子或油渍：远远就慢慢松油门，握紧车把，提早避开——不要在上面急刹车或突然倾斜车身。",
  "Phải giữ tốc độ phù hợp điều kiện của đường, thời tiết để bảo đảm an toàn.": "必须保持与道路、天气条件相适应的速度，确保安全。",
  "Tránh phanh gấp hoặc nghiêng xe đột ngột trên vạch sơn kẻ đường và nắp hố ga kim loại (khuyến cáo của tài liệu).":
    "避免在路面标线和金属井盖上急刹车或突然倾斜车身（参考资料的建议）。",
  "Nhóm bạn dàn hàng ngang": "一群朋友并排骑行",
  "Phía trước có ba bạn đi xe đạp điện dàn hàng ba, vừa đi vừa nói chuyện, chiếm hết làn xe máy và lấn sang làn ô tô.":
    "前方三个同学骑电动自行车并排三人，边骑边聊天，占满了摩托车道，还占到汽车道。",
  "Nhóm bạn đi chậm, che hết làn. Em làm gì?": "这群同学骑得慢，挡住了整条车道。你怎么做？",
  "Bạn lạng trái không xi nhan": "不打灯突然往左的同学",
  "Giảm tốc, giữ khoảng cách phía sau; chỉ vượt bên trái khi thật đủ khoảng trống.": "减速，在后面保持距离；只有空间真正足够时才从左边超车。",
  "Đúng! Nhóm đi dàn hàng thường đổi hướng bất ngờ. Em giữ khoảng cách nên bạn lạng trái cũng không chạm em.":
    "正确！并排骑行的人常会突然改变方向。你保持了距离，所以就算有人突然往左也碰不到你。",
  "Tăng ga vượt ngay bên trái nhóm bạn.": "加油门，马上从左边超过这群同学。",
  "Đúng lúc em vượt, bạn ngoài cùng lạng sang trái không xi nhan – hai xe móc vào nhau.": "你超车的时候，最外侧的同学没打灯就往左拐——两辆车钩在一起。",
  "Bấm còi liên tục rồi lách sát qua bên trái nhóm.": "不停按喇叭，然后紧贴着从这群人的左边挤过去。",
  "Bạn giật mình lạng trái, em lướt qua sát rạt – suýt va chạm. Còi chỉ nên bấm nhẹ từ xa.":
    "同学被吓了一跳往左一拐，你紧贴着擦过——差点相撞。喇叭只应在远处轻按。",
  "Đi xe đạp điện: đi hàng một, không dàn hàng ngang. Gặp nhóm dàn hàng: giữ khoảng cách, bấm còi nhẹ từ xa, chỉ vượt khi đủ trống.":
    "骑电动自行车：单列行驶，不要并排。遇到并排骑行的人群：保持距离，远远轻按喇叭，空间足够时才超车。",
  "Người điều khiển xe thô sơ (gồm xe đạp điện) chỉ được cho xe đi hàng một.": "非机动车（包括电动自行车）驾驶人只能单列行驶。",
  "Không được đi xe dàn hàng ngang (áp dụng cho xe đạp, xe đạp điện theo Điều 31 khoản 2).": "不得并排骑行（根据第31条第2款，适用于自行车、电动自行车）。",
  "Bấm còi cảnh báo nhẹ từ xa và chỉ vượt về bên trái khi đủ khoảng trống (khuyến cáo của tài liệu).":
    "远远轻按喇叭提醒，只有空间足够时才从左边超车（参考资料的建议）。",
  "Xe tải lớn vượt sát bên": "大货车贴身超车",
  "Trên đường trục rộng, phía trước em có một xe máy đi chậm. Phía sau, ở làn ô tô bên trái, một xe tải lớn đang chạy rất nhanh tới.":
    "在宽阔的主路上，你前面有一辆慢吞吞的摩托车。后面左侧汽车道上，一辆大货车正飞快地开过来。",
  "Xe phía trước đi chậm, em muốn vượt. Em làm gì?": "前面的车太慢，你想超车。你怎么做？",
  "Xe tải chạy nhanh": "飞驰的货车",
  "Giảm tốc đi sau xe chậm, giữ đúng làn sát bên phải, cầm chắc tay lái.": "减速，跟在慢车后面，保持在右侧车道，握紧车把。",
  "Đúng! Em giữ làn bên phải, cách xa xe tải hơn 1,5 m – luồng gió của xe tải không làm em loạng choạng.":
    "正确！你保持在右侧车道，离货车超过1.5米——货车带起的风没让你摇晃。",
  "Lấn sang làn ô tô để vượt xe chậm cho nhanh.": "借用汽车道快速超过慢车。",
  "Em vừa lấn sang làn ô tô thì xe tải ập tới từ phía sau – tài xế không kịp tránh.": "你刚借用汽车道，货车就从后面冲上来——司机来不及避开。",
  "Đi sát vạch chia làn để lách qua xe chậm.": "贴着车道分隔线骑行，从慢车旁挤过去。",
  "Xe tải lướt qua chỉ cách em vài gang tay – luồng gió đẩy rồi hút làm tay lái em chao đảo.":
    "货车从你身边几拃远的地方呼啸而过——风先推后吸，让你的车把晃来晃去。",
  "Đi đúng làn bên phải; khi xe lớn chạy nhanh bên cạnh: giữ khoảng cách ngang rộng, cầm chắc tay lái, không lấn làn.":
    "走右侧车道；大型车从旁边快速驶过时：保持较大的横向距离，握紧车把，不要越出车道。",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ (gồm xe đạp điện) phải đi trên làn đường bên phải trong cùng.":
    "在划有分道线的单向道路上，非机动车（包括电动自行车）必须在最右侧车道行驶。",
  "Giữ khoảng cách ngang tối thiểu khoảng 1,5 m với xe lớn và cầm chắc tay lái (khuyến cáo của tài liệu).":
    "与大型车保持至少约1.5米的横向距离，握紧车把（参考资料的建议）。",
  "Ngược nắng sáng sớm": "清晨逆光",
  "6 giờ 40 sáng, em đi về phía mặt trời đang lên – nắng chiếu thẳng vào mắt, rất khó nhìn màu đèn và đèn phanh xe phía trước.":
    "早上6点40分，你朝着正在升起的太阳骑行——阳光直射眼睛，很难看清信号灯颜色和前车的刹车灯。",
  "Sắp tới ngã tư, nắng chói không nhìn rõ đèn. Em làm gì?": "快到路口了，阳光刺眼看不清信号灯。你怎么做？",
  "Xe phía trước phanh": "前车刹车",
  "Giảm tốc từ xa, giãn khoảng cách với xe trước, quan sát nhịp xe xung quanh.": "远远就减速，拉大与前车的距离，观察周围车流的节奏。",
  "Đúng! Không nhìn rõ thì đi chậm, để khoảng cách rộng. Xe trước phanh vì đèn vàng, em vẫn dừng kịp.":
    "正确！看不清就慢慢骑，留出较大距离。前车因黄灯刹车，你仍然及时停下。",
  "Giữ tốc độ, nheo mắt cố nhìn màu đèn.": "保持速度，眯着眼努力看信号灯颜色。",
  "Em không thấy đèn phanh của xe trước trong nắng chói – húc thẳng vào đuôi xe đang dừng.": "强光下你看不到前车的刹车灯——直接撞上停下的前车尾部。",
  "Bám theo xe phía trước – xe trước đi thì mình đi, dừng thì mình dừng.": "跟着前车走——前车走就走，前车停就停。",
  "Xe trước phanh gấp, em phanh theo muộn – dừng lại chỉ cách đuôi xe một gang tay.": "前车急刹车，你刹得晚——停下时离前车尾部只有一拃。",
  "Ngược nắng, sương mù: giảm tốc từ xa, giãn khoảng cách, quan sát nhịp xe xung quanh giao lộ – không đoán màu đèn.":
    "逆光、有雾时：远远减速，拉大距离，观察路口周围车流的节奏——不要猜信号灯颜色。",
  "Phải giữ tốc độ phù hợp điều kiện thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.": "必须保持与天气条件及其他影响因素相适应的速度，确保安全。",
  "Dùng kính, tấm che chống chói; chủ động giảm tốc từ xa (khuyến cáo của tài liệu).": "使用防眩目眼镜、遮阳板；主动远远减速（参考资料的建议）。",
  "Từ đường nhánh ra đường chính": "从支路驶入主路",
  "Em đi trên đường nhánh, sắp ra đường chính để RẼ TRÁI. Hai góc ngã ba có nhà che khuất, đầu đường nhánh có biển báo. Trên đường chính có xe chạy cả hai chiều.":
    "你在支路上，快要驶入主路左转。三岔路口两个拐角都有房子挡着，支路口有交通标志。主路上两个方向都有车。",
  "Sắp tới đầu đường nhánh, em làm gì để rẽ trái an toàn?": "快到支路口了，你要怎么做才能安全左转？",
  "Giảm tốc, dừng hẳn trước vạch dừng, nhìn trái, nhìn phải – chờ cả hai xe trên đường chính qua hết rồi mới rẽ.":
    "减速，在停止线前完全停下，看左、看右——等主路上的两辆车都过去后再转弯。",
  "Đúng! Em ở đường nhánh nên phải nhường xe trên đường chính từ BẤT KỲ hướng nào tới. Dừng ở vạch, nhìn cả hai phía (nhà ở góc che khuất), chờ xe máy bên trái và ô tô bên phải qua hết rồi mới rẽ.":
    "正确！你在支路上，所以必须让主路上从任何方向来的车先行。在线前停下，看两边（拐角的房子挡住视线），等左边的摩托车和右边的汽车都过去再转弯。",
  "Dừng lại nhìn bên trái, xe máy vừa qua là rẽ luôn.": "停下看左边，摩托车一过就马上转弯。",
  "Em mới nhìn một phía! Rẽ trái là phải cắt qua cả hai chiều đường chính – ô tô bên phải đang tới, đâm vào em. Ra đường chính phải nhìn trái, nhìn phải, nhìn lại bên trái lần nữa.":
    "你只看了一边！左转要横穿主路的两个方向——右边的汽车正开过来，撞上了你。驶入主路要看左、看右、再看一次左。",
  "Không cần dừng, chỉ đi chậm lại rồi rẽ – xe trên đường chính thấy em sẽ nhường.": "不用停，只要慢下来就转弯——主路上的车看到你会让行。",
  "Xe trên đường chính KHÔNG phải nhường em – em đi từ đường nhánh ra mới là người phải nhường. Nhà ở góc che khuất, em không thấy xe máy bên trái đang tới nhanh: hai xe đâm nhau giữa đường.":
    "主路上的车不需要让你——从支路驶出的你才是必须让行的一方。拐角的房子挡住视线，你没看到左边飞快驶来的摩托车：两车在路中间相撞。",
  "Từ đường nhánh ra đường chính: dừng ở vạch, nhìn hai phía, nhường xe trên đường chính từ bất kỳ hướng nào tới rồi mới đi.":
    "从支路驶入主路：在线前停下，看两边，让主路上从任何方向来的车先行，然后再走。",
  "Xe đi từ đường nhánh phải nhường xe đi trên đường chính từ bất kỳ hướng nào tới.": "从支路驶出的车辆必须让主路上从任何方向来的车辆先行。",
  'Biển ở đầu đường nhánh – R.122 "Dừng lại" hoặc W.208 "Giao nhau với đường ưu tiên" (QCVN 41:2024) – đều báo em đang ở đường không ưu tiên. Góc khuất: nhích chậm tới vạch, nhìn trái – phải – trái.':
    "支路口的标志——R.122“停车”或W.208“与优先道路交叉”（QCVN 41:2024）——都表示你在非优先道路上。视线盲角：慢慢挪到线前，看左—右—左。",
  "Xe cứu thương hú còi phía sau": "救护车在后面鸣笛",
  "Em đi ở làn xe máy trên đường chính. Phía trước là một xe máy chở hàng cồng kềnh đi rất chậm. Phía sau, tiếng còi hú: XE CỨU THƯƠNG đang lao tới ở làn bên trái, đèn đỏ nhấp nháy. Sau lưng em còn một xe máy khác.":
    "你在主路的摩托车道上。前方是一辆载着笨重货物、开得很慢的摩托车。后面传来鸣笛声：一辆救护车闪着红灯，在左侧车道飞驰而来。你身后还有一辆摩托车。",
  "Xe cứu thương đang tới gần phía sau. Em làm gì?": "救护车从后面靠近了。你怎么做？",
  "Tiếng còi hú phía sau": "身后的鸣笛声",
  "Xe cứu thương làm nhiệm vụ": "执行任务的救护车",
  "Bật xi nhan phải, giảm tốc dần, đi sát lề phải phía sau xe chở hàng – để xe cứu thương vượt qua.":
    "打右转灯，逐渐减速，在载货摩托车后面紧靠右侧路边——让救护车超过去。",
  "Đúng! Có tín hiệu xe ưu tiên thì phải giảm tốc độ, đi sát lề đường bên phải (hoặc dừng lại) để nhường đường. Giảm tốc DẦN DẦN để xe máy phía sau kịp giảm theo.":
    "正确！优先车辆发出信号时，必须减速、靠右侧路边行驶（或停车）让行。要逐渐减速，让后面的摩托车来得及跟着减速。",
  "Tăng ga lách sang làn bên trái, vượt xe chở hàng cho nhanh trước khi xe cứu thương tới.": "加油门拐进左侧车道，在救护车到之前赶快超过载货摩托车。",
  "Không được vượt xe khi gặp xe ưu tiên! Em lách sang đúng làn xe cứu thương đang lao tới với tốc độ rất cao – xe cứu thương không kịp tránh, đâm vào em.":
    "遇到优先车辆时不得超车！你正好拐进救护车高速驶来的车道——救护车来不及避开，撞上了你。",
  "Phanh gấp, dừng khựng lại ngay giữa làn để nhường.": "急刹车，在车道中间猛地停下让行。",
  "Dừng lại nhường xe ưu tiên là đúng, nhưng phanh khựng đột ngột mà không nhìn gương: xe máy sau lưng em không kịp phanh, suýt tông vào đuôi xe em. Giảm tốc dần, bật xi nhan phải, nép vào lề.":
    "停车让优先车辆是对的，但不看后视镜就突然急停：你身后的摩托车来不及刹车，差点撞上你的车尾。要逐渐减速、打右转灯、靠向路边。",
  "Nghe còi, thấy đèn xe ưu tiên: giảm tốc dần, đi sát lề phải hoặc dừng lại nhường đường; không vượt, không lách sang làn của xe ưu tiên.":
    "听到鸣笛、看到优先车辆的灯光：逐渐减速，靠右侧路边或停车让行；不要超车，不要拐进优先车辆的车道。",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở.":
    "优先车辆发出信号时：减速，靠右侧路边行驶或停车让行，不得妨碍。",
  "Không được vượt xe khi gặp xe ưu tiên.": "遇到优先车辆时不得超车。",
  "Trước khi giảm tốc mạnh, liếc gương xem phía sau; giảm tốc từ từ để xe sau kịp xử lý.": "大幅减速前，先瞄一眼后视镜看后方；逐渐减速，让后车来得及反应。",
  "Đèn xanh – xe chữa cháy lao tới": "绿灯——消防车飞驰而来",
  "Em đi thẳng qua ngã tư, đèn hướng em đang XANH. Bên trái, một xe chữa cháy hú còi, đèn đỏ nhấp nháy, đang lao tới ngã tư dù đèn bên đó đỏ. Ô tô cùng chiều bên cạnh em đã giảm tốc.":
    "你直行穿过路口，你这个方向是绿灯。左边，一辆消防车鸣着笛、闪着红灯，正冲向路口，尽管它那边是红灯。你旁边同向的汽车已经减速了。",
  "Đèn đang xanh, xe chữa cháy đang lao tới từ bên trái. Em làm gì?": "灯是绿的，一辆消防车正从左边冲过来。你怎么做？",
  "Tiếng còi hú từ bên trái": "左边传来鸣笛声",
  "Xe chữa cháy làm nhiệm vụ": "执行任务的消防车",
  "Giảm tốc, dừng trước vạch dừng, nhường xe chữa cháy đi qua rồi mới đi tiếp – dù đèn đang xanh.": "减速，在停止线前停下，让消防车过去再继续走——即使是绿灯。",
  "Đúng! Xe chữa cháy đang làm nhiệm vụ được đi không phụ thuộc vào tín hiệu đèn. Có tín hiệu xe ưu tiên thì mọi người phải giảm tốc độ hoặc dừng lại nhường đường – đèn xanh cũng vậy.":
    "正确！执行任务的消防车可以不受信号灯限制通行。优先车辆发出信号时，所有人都必须减速或停车让行——绿灯也一样。",
  "Đèn xanh là quyền của em – cứ giữ tốc độ đi tiếp.": "绿灯是我的权利——保持速度继续走就行。",
  "Đèn xanh không có nghĩa là xe ưu tiên phải nhường em. Xe chữa cháy rất nặng, không kịp dừng – đâm vào em giữa ngã tư.":
    "绿灯不代表优先车辆要让你。消防车很重，来不及停——在路口中间撞上了你。",
  "Bấm còi, tăng ga để qua ngã tư trước xe chữa cháy.": "按喇叭，加油门，抢在消防车前面通过路口。",
  "Xe chữa cháy chạy rất nhanh và rất nặng, không thể dừng kịp – em tăng ga cũng không qua kịp, bị đâm ngay giữa ngã tư. Tranh đường với xe ưu tiên là cực kỳ nguy hiểm và cản trở xe đi làm nhiệm vụ.":
    "消防车又快又重，来不及停——你加速也冲不过去，在路口中间被撞。和优先车辆抢道极其危险，还会妨碍执行任务的车辆。",
  "Xe ưu tiên (chữa cháy, cứu thương, công an…) đang làm nhiệm vụ được đi không phụ thuộc đèn: thấy còi, đèn ưu tiên là giảm tốc, dừng lại nhường – kể cả khi đèn xanh.":
    "执行任务的优先车辆（消防车、救护车、公安车……）可以不受信号灯限制：听到鸣笛、看到优先灯光就减速、停车让行——即使是绿灯。",
  "Xe ưu tiên được phép đi không phụ thuộc vào tín hiệu đèn giao thông.": "优先车辆可以不受交通信号灯限制通行。",
  "Có tín hiệu xe ưu tiên: giảm tốc độ, đi sát lề phải hoặc dừng lại để nhường đường.": "优先车辆发出信号时：减速，靠右侧路边行驶或停车让行。",
  "Tới ngã tư, kể cả đèn xanh: nghe còi, nhìn hai bên trước khi vào giữa ngã tư.": "到路口时，即使是绿灯：进入路口中间前要听鸣笛、看两边。",
  "Vượt xe ở khúc cua khuất": "在视线不良的弯道超车",
  "Em sắp vào một khúc cua gấp sang trái, phía trong cua có tường rào che khuất. Phía trước là xe máy chở hàng cồng kềnh đi chậm. Vạch tim đường màu vàng liền nét.":
    "你快要进入一个向左的急弯，弯道内侧有围墙挡住视线。前方是一辆载着笨重货物、开得很慢的摩托车。道路中心线是黄色实线。",
  "Xe chở hàng phía trước đi chậm quá. Em làm gì?": "前面的载货车太慢了。你怎么做？",
  "Xe chở hàng cồng kềnh": "载着笨重货物的车",
  "Không vượt. Giảm tốc, đi sau xe chở hàng, giữ khoảng cách đủ xa cho tới khi qua hết khúc cua.":
    "不超车。减速，跟在载货车后面，保持足够距离，直到完全过了弯道。",
  "Đúng! Đường cong tầm nhìn bị hạn chế thì không được vượt; vạch vàng liền cũng cấm lấn làn. Em giữ khoảng cách nên khi xe chở hàng giảm tốc vào cua, em vẫn kịp giảm theo.":
    "正确！视线受限的弯道禁止超车；黄色实线也禁止越线。你保持了距离，所以载货车进弯减速时，你也来得及跟着减速。",
  "Tăng ga, lấn sang làn bên trái vượt xe chở hàng trước khi vào cua.": "加油门，越到左侧车道，在进弯前超过载货车。",
  "Phía trong cua bị tường che, em không thể thấy xe ngược chiều. Đang ở làn trái thì ô tô vòng qua cua – đối đầu, không còn chỗ tránh.":
    "弯道内侧被墙挡住，你看不到对向来车。你正在左侧车道时，一辆汽车绕过弯道——迎面相对，无处可躲。",
  "Bám sát đuôi xe chở hàng, chờ có chỗ là vượt ngay.": "紧跟在载货车后面，一有空间就马上超车。",
  "Xe chở hàng giảm tốc vào cua, hàng cồng kềnh chìa ra sau – em bám sát quá nên suýt đâm vào đống hàng. Đi sau xe chở hàng phải để khoảng cách xa hơn bình thường.":
    "载货车进弯减速，笨重的货物伸出车后——你跟得太近，差点撞上货堆。跟在载货车后面要比平常留更大的距离。",
  "Khúc cua khuất, vạch vàng liền: không vượt, giảm tốc, giữ khoảng cách với xe trước – nhất là xe chở hàng cồng kềnh.":
    "视线不良的弯道、黄色实线：不超车，减速，与前车保持距离——尤其是载着笨重货物的车。",
  "Không được vượt xe ở đường cong có tầm nhìn bị hạn chế.": "在视线受限的弯道不得超车。",
  'Biển W.201a "Chỗ ngoặt nguy hiểm" (vòng bên trái) báo trước khúc cua: giảm tốc trước khi vào cua, đi đúng làn.':
    "W.201a“危险弯道”（向左）标志提示前方有弯道：进弯前减速，走正确车道。",
  "Xe tải ôm cua rộng": "货车大幅度转弯",
  "Em sắp vào khúc cua gấp sang trái. Qua bờ tường phía trong cua, em thấy nóc một xe tải lớn đang chạy khá nhanh từ phía bên kia tới. Sau lưng em có một xe máy.":
    "你快要进入一个向左的急弯。越过弯道内侧的墙，你看到一辆大货车的车顶正从对面较快地开来。你身后有一辆摩托车。",
  "Sắp vào khúc cua, xe tải lớn ngược chiều đang tới. Em làm gì?": "快要进弯了，一辆大货车从对面开来。你怎么做？",
  "Giảm tốc, đi sát mép đường bên phải, nhường xe tải qua khỏi khúc cua.": "减速，靠右侧路边，让货车先过弯道。",
  "Đúng! Hai xe ngược chiều tránh nhau thì giảm tốc độ và đi về bên phải. Em chậm lại, sát mép phải – xe tải qua khúc cua mà không chạm em.":
    "正确！两车对向交会时要减速、靠右行驶。你减速、靠右侧路边——货车过弯时没碰到你。",
  "Đúng làn của em thì cứ đi giữa làn, giữ tốc độ – xe tải phải tránh em.": "这是我的车道，就走车道中间、保持速度——货车必须避开我。",
  "Em đúng làn nhưng xe tải dài không thể ôm cua gọn – thân xe quét sang làn em. Giữ tốc độ giữa làn là đâm thẳng vào thân xe tải.":
    "你在自己的车道，但长货车没法紧贴弯道转——车身扫进了你的车道。在车道中间保持速度就是直接撞上货车车身。",
  "Đi sát mép phải nhưng vẫn giữ tốc độ cho nhanh qua cua.": "靠右侧路边，但保持速度，快点过弯。",
  "Sát phải là đúng, nhưng không giảm tốc thì em gặp xe tải đúng chỗ thân xe lấn ra nhiều nhất – suýt quẹt vào thùng xe.":
    "靠右是对的，但不减速的话，你正好在货车车身伸出最多的地方与它相遇——差点刮到车厢。",
  "Vào cua gặp xe lớn ngược chiều: giảm tốc, đi sát bên phải – xe dài luôn ôm cua rộng, chiếm cả làn của mình.":
    "进弯遇到对向大型车：减速、靠右——长车转弯总是很宽，会占到你的车道。",
  "Hai xe đi ngược chiều tránh nhau: giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.": "两车对向交会时：减速，并按自己的行驶方向靠右行驶。",
  "Xe tải, xe khách dài khi vào cua thân xe quét rộng hơn nhiều so với bánh trước – đừng đi sát vạch tim đường ở khúc cua.":
    "长货车、长客车转弯时，车身扫过的范围比前轮宽得多——弯道上不要贴着中心线行驶。",
  "Đèn đỏ nháy ở đường ray": "铁路道口红灯闪烁",
  "Em sắp qua đường ngang đường sắt (đường ray cắt chéo mặt đường). Đèn đỏ bắt đầu nháy, chuông kêu, thanh chắn sắp hạ xuống.":
    "你快要通过铁路道口（铁轨斜着穿过路面）。红灯开始闪烁，铃声响起，栏杆马上要放下。",
  "Đèn đỏ ở đường ngang đang nháy, chuông kêu. Em làm gì?": "道口的红灯在闪，铃在响。你怎么做？",
  "Tàu hoả": "火车",
  "Giảm tốc, dừng lại bên phải đường, trước vạch dừng – chờ tàu qua hết, chắn mở mới đi.": "减速，在停止线前靠道路右侧停下——等火车完全通过、栏杆打开后再走。",
  "Đúng! Đèn đỏ nháy, chuông kêu là phải dừng trước vạch. Tàu hoả rất nặng, không thể phanh kịp – em dừng nên an toàn tuyệt đối.":
    "正确！红灯闪烁、铃声响起就必须在线前停车。火车很重，没法及时刹车——你停下了，所以绝对安全。",
  "Thanh chắn chưa hạ hết – cứ đi tiếp qua cho kịp.": "栏杆还没完全放下——赶快继续过去。",
  "Tàu tới nhanh hơn em tưởng – em đang ở giữa đường ray thì tàu ập tới.": "火车来得比你想的快——你还在铁轨中间，火车就冲过来了。",
  "Tăng tốc thật nhanh vượt qua đường ray trước khi tàu tới.": "猛加速，在火车到来前冲过铁轨。",
  "Em vượt qua đường ray chỉ trước đầu tàu một chút – chỉ cần chậm một nhịp hay bánh xe kẹt vào ray là không còn đường lùi.":
    "你在火车头前一点点越过了铁轨——只要慢一拍，或车轮卡在铁轨里，就没有退路了。",
  "Đường ngang đường sắt: đèn đỏ nháy, chuông kêu, chắn đang hạ là DỪNG trước vạch. Qua ray cắt chéo: giảm tốc, mở góc lái gần vuông góc với thanh ray.":
    "铁路道口：红灯闪烁、铃声响起、栏杆正在放下，就要在线前停车。斜穿铁轨时：减速，调整方向使车轮尽量垂直于铁轨。",
  "Khi đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "红灯闪烁、铃声响起、道路栏杆正在移动或已关闭时，必须在本方道路右侧、停止线前停车。",
  "Nơi đường bộ giao nhau cùng mức với đường sắt phải quan sát, giảm tốc độ hoặc dừng lại.": "在道路与铁路平面交叉处，必须观察、减速或停车。",
  "Khi qua đường ray cắt chéo: giảm tốc, mở góc lái để bánh xe đi gần như vuông góc với thanh ray – tránh kẹt, trượt bánh (khuyến cáo của tài liệu).":
    "斜穿铁轨时：减速，调整方向让车轮几乎垂直于铁轨——避免卡住、打滑（参考资料的建议）。",
  "Cầu vượt cấm xe đạp điện": "禁止电动自行车上的立交桥",
  "Phía trước là cầu vượt chỉ dành cho ô tô (có biển cấm xe đạp, xe đạp điện). Xe máy, xe đạp điện phải đi vào đường gom bên phải.":
    "前方是只供汽车通行的立交桥（有禁止自行车、电动自行车的标志）。摩托车、电动自行车必须走右边的辅路。",
  "Sắp tới chân cầu vượt, đi cầu thì gần hơn. Em làm gì?": "快到立交桥桥头了，走桥更近。你怎么做？",
  "Ô tô lên cầu": "上桥的汽车",
  "Chấp hành biển cấm, đi tiếp vào đường gom bên phải.": "遵守禁令标志，继续驶入右边的辅路。",
  "Đúng! Biển cấm thì không đi vào. Đường gom an toàn, không phải tranh làn với ô tô chạy nhanh lên cầu.":
    "正确！有禁令标志就不能进。辅路很安全，不用和快速上桥的汽车抢车道。",
  "Chuyển sang làn trái để lên cầu cho gần.": "变到左侧车道上桥，路近。",
  "Làn lên cầu là làn ô tô tốc độ cao – ô tô phía sau ập tới, không kịp tránh em.": "上桥车道是汽车高速行驶的车道——后面的汽车冲上来，来不及避开你。",
  "Lên cầu nhưng đi sát mép phải cầu cho an toàn.": "上桥，但贴着桥右边走比较安全。",
  "Ô tô lao qua sát rạt bên trái em, phía phải là lan can – không còn chỗ tránh. Đi sát mép cũng không hết nguy hiểm.":
    "汽车紧贴着你的左边冲过，右边是栏杆——无处可躲。贴边走也不能消除危险。",
  "Quan sát biển cấm, biển phân làn từ xa trước chân cầu vượt, hầm chui; xe đạp điện, xe máy đi vào đường gom theo chỉ dẫn.":
    "在立交桥、地下通道前远远留意禁令标志、分道标志；电动自行车、摩托车按指示走辅路。",
  "Biển báo cấm để biểu thị các điều cấm.": "禁令标志用于表示禁止事项。",
  "Người tham gia giao thông phải đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ.":
    "道路使用者必须在规定的车道、路段通行，遵守道路交通信号。",
  "Quan sát biển phân làn, biển cấm trước chân công trình khoảng 50 m để kịp chuyển vào đường gom (khuyến cáo của tài liệu). Mã hiệu biển trong cảnh là minh hoạ.":
    "在建筑物前约50米处留意分道标志、禁令标志，以便及时转入辅路（参考资料的建议）。场景中的标志编号仅为示意。",
  "Sắp trễ giờ – có nên len lỏi?": "快迟到了——要不要见缝插针？",
  "6 giờ 55, trước cổng trường xe đang nhích từng chút. Em sợ trễ giờ vào lớp. Phía trước có một khe hẹp giữa hai xe máy.":
    "6点55分，校门前的车一点一点往前挪。你怕上课迟到。前方两辆摩托车之间有一道窄缝。",
  "Dòng xe phía trước đang chậm lại, có một khe hẹp giữa hai xe. Em làm gì?": "前面的车流在减速，两辆车之间有一道窄缝。你怎么做？",
  "Xe bên cạnh nhích sang": "旁边的车挪过来",
  "Bình tĩnh, giảm tốc, đi theo hàng sau xe phía trước.": "冷静，减速，跟在前车后面排队走。",
  "Đúng! Trễ vài giây không sao, va quẹt ngã xe mới là trễ thật. Em đi theo hàng, giữ khoảng cách nên không chạm ai.":
    "正确！晚几秒没关系，刮蹭摔车才是真的迟到。你排队走、保持距离，所以没碰到任何人。",
  "Tăng ga lách vào khe giữa hai xe để lên trước.": "加油门钻进两车之间的缝隙，抢到前面。",
  "Xe bên trái nhích sang đúng lúc em lách vào – móc tay lái, hai xe ngã.": "你钻进去时，左边的车正好挪过来——车把勾在一起，两辆车都倒了。",
  "Đi chậm hơn nhưng vẫn len vào khe giữa hai xe.": "慢一点，但还是钻进两车之间的缝隙。",
  "Khe hẹp khép lại trước mặt – em phải phanh gấp, tay lái sượt sát xe bạn.": "窄缝在你面前合上了——你只好急刹车，车把擦过同学的车。",
  "Sát giờ vào lớp vẫn đi theo hàng, giữ khoảng cách – lạng lách giữa dòng xe đông dễ va quẹt, ngã cả loạt.":
    "快到上课时间也要排队走、保持距离——在拥挤车流中穿来穿去很容易刮蹭、连环摔倒。",
  "Luật nghiêm cấm điều khiển phương tiện lạng lách, đánh võng.": "法律严禁驾驶车辆蛇形穿插、曲折行驶。",
  "Đi sớm hơn vài phút để không phải vội; giữ bình tĩnh, di chuyển tuần tự theo hàng.": "早出发几分钟就不用赶；保持冷静，按顺序排队前进。",
  "Rẽ trái vào cổng trường": "左转进校门",
  "Em đi từ phía Bắc tới, cổng trường ở bên kia đường (bên trái em). Chiều ngược lại có xe máy đang đi thẳng tới.":
    "你从北边过来，校门在马路对面（你的左边）。对向有一辆摩托车正直行过来。",
  "Em sắp rẽ trái vào cổng trường, cắt ngang chiều xe ngược lại. Em làm gì?": "你快要左转进校门，要横穿对向车流。你怎么做？",
  "Xe đi thẳng": "直行的车",
  "Giữ xi nhan trái, giảm tốc, dừng nhường xe đi thẳng qua hết rồi mới rẽ.": "保持左转灯，减速，停下让直行车辆全部通过再转弯。",
  "Đúng! Rẽ trái cắt ngang chiều ngược lại thì nhường xe đi thẳng. Chờ vài giây, đường trống mới rẽ vào cổng.":
    "正确！左转横穿对向车流时要让直行车辆先行。等几秒，路空了再转进校门。",
  "Rẽ luôn – xe kia thấy em bật xi nhan sẽ tự dừng.": "直接转——对方看到你打灯会自己停下。",
  "Xi nhan chỉ là báo hiệu, không phải quyền đi trước. Xe đi thẳng tới đúng lúc em cắt ngang – va chạm.":
    "转向灯只是提示，不代表你有先行权。你横穿时直行车正好到——相撞。",
  "Tăng tốc rẽ thật nhanh cho kịp trước khi xe kia tới.": "加速快转，赶在对方到来之前过去。",
  "Em vừa kịp lướt qua đầu xe đi thẳng trong gang tấc – một chút chậm thôi là va chạm.": "你险险擦过直行车的车头——再慢一点就撞上了。",
  "Rẽ trái vào cổng trường: bật xi nhan từ xa, giảm tốc, nhường xe đi thẳng chiều ngược lại, đường trống mới rẽ.":
    "左转进校门：提前打转向灯，减速，让对向直行车先走，路空了再转。",
  "Trước khi chuyển hướng phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; chỉ chuyển hướng khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác.":
    "改变方向前必须观察、减速、发出转向信号；只有确保安全、不妨碍他人和其他车辆时才能转向。",
  "Tài liệu khuyến cáo bật xi nhan từ cách cổng khoảng 30 m và đi theo phân luồng của bảo vệ, đội cờ đỏ (khuyến cáo).":
    "参考资料建议在离校门约30米处就打转向灯，并按保安、红旗队的分流指挥行驶（建议）。",
  "Leo vỉa hè cho nhanh?": "骑上人行道图快？",
  "Đường trước cổng trường kẹt cứng. Vài bạn cho xe leo lên vỉa hè chạy thẳng tới cổng. Trên vỉa hè có bạn học sinh đang đi bộ ngược lại.":
    "校门前的路堵死了。几个同学把车骑上人行道，直奔校门。人行道上有一个同学正迎面走来。",
  "Dòng xe đứng yên, vỉa hè bên phải đang trống. Em làm gì?": "车流停着不动，右边人行道空着。你怎么做？",
  "Bạn đi bộ trên vỉa hè": "人行道上步行的同学",
  "Dừng xếp hàng sau xe phía trước; tới cổng thì xuống xe, dắt bộ vào nhà xe.": "停下，在前车后面排队；到校门就下车，推车走进车棚。",
  "Đúng! Vỉa hè là của người đi bộ. Em xếp hàng, tới cổng xuống xe dắt bộ – không ai bị đâm.": "正确！人行道是行人的。你排队，到校门下车推行——没有人被撞。",
  "Leo lên vỉa hè chạy thẳng tới cổng cho nhanh.": "骑上人行道，直奔校门，图快。",
  "Trên vỉa hè người đi bộ không ngờ có xe lao tới – em đâm vào bạn đang đi bộ.": "人行道上的行人没想到会有车冲过来——你撞上了正在走路的同学。",
  "Leo lên vỉa hè nhưng đi chậm, bấm còi xin đường.": "骑上人行道，但慢慢骑，按喇叭请人让路。",
  "Bạn đi bộ phải đứng khựng lại né xe em, hai người chỉ cách nhau một gang tay. Đi xe trên vỉa hè là sai, dù đi chậm.":
    "步行的同学不得不猛地停下躲你的车，两人只隔一拃。在人行道上骑车是错的，即使骑得慢。",
  "Đường kẹt vẫn không đi xe lên vỉa hè. Tới cổng trường: xuống xe, dắt bộ vào nhà xe.": "即使堵车也不要把车骑上人行道。到校门：下车，推车走进车棚。",
  "Người điều khiển xe đạp, xe đạp máy (gồm xe đạp điện) không được thực hiện các hành vi tại khoản 3 Điều 33.":
    "自行车、助力自行车（包括电动自行车）驾驶人不得实施第33条第3款所列行为。",
  "…trong đó có: đi xe vào phần đường dành cho người đi bộ và phương tiện khác.": "……其中包括：驶入供行人和其他车辆使用的道路部分。",
  "Tới vạch giới hạn cổng trường: xuống xe, tắt máy, dắt bộ vào nhà xe theo quy định của trường.": "到校门限制线：下车，关掉电机，按学校规定推车走进车棚。",
  "Khu dân cư, hẻm nhỏ": "居民区、小巷",
  "Ngõ, hẻm, hàng quán ven đường": "胡同、小巷、路边小店",
  "Qua trường tiểu học": "经过小学",
  "Cổng trường, vạch qua đường giờ cao điểm": "校门、高峰时段的斑马线",
  "Vòng xoay": "环岛",
  "Bùng binh nhiều làn, xe tải, xe buýt": "多车道环岛、货车、公交车",
  "Ngã tư có đèn": "有信号灯的十字路口",
  "Đại lộ, đèn tín hiệu, mặt đường xấu": "大道、信号灯、路面不好",
  "Ngã ba, khúc cua, xe ưu tiên": "三岔路口、弯道、优先车辆",
  "Biển báo, đường nhánh ra đường chính, khúc cua khuất, nhiều xe cùng lúc": "交通标志、支路驶入主路、视线不良的弯道、多车同时出现",
  "Cầu vượt, đường ray": "立交桥、铁路",
  "Dốc cầu, đường gom, đường sắt cắt ngang": "桥坡、辅路、铁路道口",
  "Cổng trường": "校门",
  "Giờ vào lớp, rẽ vào cổng, nhà xe": "上课时间、转进校门、车棚",
  "Phụ lục B": "附录B",
  "Phụ lục C": "附录C",
  "Phụ lục D": "附录D",
  "Phụ lục E": "附录E",
  Em: "你",
  "An toàn": "安全",
  "Suýt va chạm": "差点相撞",
  "Va chạm": "相撞",
  "Đã lưu vào tài khoản của em": "已保存到你的账号",
  "<l>Đăng nhập</l> để lưu kết quả các tình huống em đã làm.": "<l>登录</l>即可保存你做过的情境结果。",
  "Tài khoản chưa được lưu kết quả – <l>xem cần làm gì</l>.": "你的账号还不能保存结果——<l>看看需要做什么</l>。",
  "Đang tải tình huống…": "正在加载情境……",
  "Tình huống {n}": "情境{n}",
  "Xem tình huống": "观看情境",
  "Quan sát kỹ…": "仔细观察……",
  "thân xe chỉ cách {m} m": "车身只相距{m}米",
  "Em chọn: {lua_chon}": "你的选择：{lua_chon}",
  "Đọc lời giải thích": "朗读解释",
  "Ghi nhớ: {bai_hoc}": "记住：{bai_hoc}",
  "Xem lại": "回放",
  "Chọn cách khác": "选择别的做法",
  "Tình huống tiếp": "下一个情境",
  "Xem chuyện gì xảy ra…": "看看发生了什么……",
  "Cảnh 3D tình huống: {ten}": "3D情境场景：{ten}",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bảng bên cạnh.": "设备无法显示3D——仍然可以在旁边的面板中阅读和选择。",
  "Thân xe chỉ cách {m} m": "车身只相距{m}米",
  "Đọc giải thích để biết vì sao": "阅读解释了解原因",
  "Về danh sách tình huống": "返回情境列表",
  "Tình huống": "情境",
  "Nhìn từ trên cao": "从高处看",
  "Nhìn sau lưng xe em": "从你的车后面看",
  "Trên cao": "高处",
  "Sau lưng": "后面",
  "Biến thể số {n}": "变体编号{n}",
  "Tình huống gốc": "原始情境",
  "Cảnh khác: máy dựng lại tình huống này với xe, tốc độ, vị trí khác": "换一个场景：电脑用不同的车辆、速度、位置重新搭建这个情境",
  "Cảnh khác": "换个场景",
  "In mã QR tình huống này": "打印这个情境的二维码",
  "Biển báo trong cảnh": "场景中的标志",
  "Biển số {so}": "标志{so}",
  "{nguon}, {phu_luc} (trang {trang}). Hình vẽ đơn giản hoá theo quy cách Điều 11, Bảng 1.":
    "{nguon}，{phu_luc}（第{trang}页）。图形按第11条表1的规格简化绘制。",
  "Căn cứ": "依据",
  "{dieu}, {khoan} Luật 36/2024/QH15: {y}": "第36/2024/QH15号法律{dieu}{khoan}：{y}",
  "Cảnh mô phỏng minh hoạ, tốc độ / khoảng cách là thông số trò chơi.": "场景为示意模拟，速度/距离为游戏参数。",
  "Tính minh bạch": "透明说明",
  "Chọn tình huống": "选择情境",
  "Máy không hiển thị được 3D – vẫn đọc và chọn được ở bên cạnh.": "设备无法显示3D——仍然可以在旁边阅读和选择。",
  "Mở toàn màn hình": "全屏打开",
  "Học đường – Học từ đường": "校园之路——从道路中学习",
  "Tình huống trên đường đến trường": "上学路上的情境",
  "Mỗi tình huống 3D dài khoảng một phút: xem – dừng đúng lúc nguy hiểm – chọn cách xử lý – thấy ngay hậu quả. Thầy cô in mã QR các tình huống hợp với khu vực quanh trường mình (có vòng xoay, ngã tư, cổng trường…) để học sinh quét ở lớp hoặc ở nhà.":
    "每个3D情境约一分钟：观看——在危险时刻停下——选择处理方式——立即看到后果。老师可打印与学校周边区域（环岛、十字路口、校门……）相符的情境二维码，让学生在课堂上或在家扫码。",
  "Không dùng điện thoại khi đang đi trên đường": "在路上行驶时不要使用手机",
  "Quét mã và xem tình huống ở lớp, ở nhà hoặc khi đã dừng xe an toàn. Cầm điện thoại khi lái xe rất dễ gây tai nạn.":
    "在课堂上、在家里或安全停车后再扫码看情境。骑车时拿手机很容易出事故。",
  "Tình huống ngẫu nhiên": "随机情境",
  "Máy dựng lại một tình huống với xe, tốc độ, vị trí, màu sắc khác – hàng nghìn cảnh không trùng, cùng bài học. Mỗi cảnh đều được mô phỏng kiểm chứng: chọn đúng thì an toàn, chọn sai thì nguy hiểm.":
    "电脑用不同的车辆、速度、位置、颜色重新搭建一个情境——成千上万个不重复的场景，同样的课程。每个场景都经过模拟验证：选对就安全，选错就危险。",
  "Chơi cảnh ngẫu nhiên": "玩随机场景",
  "Xe nào đi trước?": "谁先走？",
  "Ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên – máy sinh nút giao mới và giải theo Luật 36/2024 + QCVN 41:2024, có lời giải từng bước kèm căn cứ.":
    "带标志、信号灯、优先车辆的三岔路口、十字路口、环岛——电脑生成新的路口，并依据第36/2024号法律 + QCVN 41:2024求解，附逐步解答和依据。",
  "Luyện nhường đường": "练习让行",
  "Em đã xử lý đúng {n}/{tong} tình huống. Làm lại những tình huống chưa có dấu ✓ nhé!": "你已正确处理{n}/{tong}个情境。把还没有✓的情境再做一遍吧！",
  "In mã QR cả chặng ({n})": "打印整段的二维码（{n}）",
  "Đã xử lý đúng": "已正确处理",
  "Chưa chọn đúng": "还没选对",
  "Vào tình huống": "进入情境",
  "Mã QR": "二维码",
  "Sắp có": "即将推出",
  "Các chặng sắp có": "即将推出的路段",
  "Mã QR: {ten}": "二维码：{ten}",
  "Quét ở lớp hoặc ở nhà – KHÔNG dùng điện thoại khi đang lái xe.": "在课堂上或在家扫码——骑车时不要使用手机。",
  "Chặng {ten}": "路段：{ten}",
  "Tất cả tình huống": "全部情境",
  "In mã QR – {ten}": "打印二维码——{ten}",
  "In ({n} thẻ)": "打印（{n}张卡片）",
  "Dán ở lớp, bảng tin, nhà xe (chỗ học sinh đã dừng xe) – không dán ở nơi học sinh phải dừng giữa đường để quét.":
    "张贴在教室、公告栏、车棚（学生已经停好车的地方）——不要贴在学生必须停在路中间才能扫码的地方。",
  "XE MÁY, XE ĐẠP ĐIỆN → ĐƯỜNG GOM": "摩托车、电动自行车 → 辅路",
  "TRƯỜNG TIỂU HỌC": "小学",
  "TRƯỜNG THPT": "高中",
};
export default dict;
