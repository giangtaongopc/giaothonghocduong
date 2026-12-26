// Từ điển Cấu tạo xe (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe đạp": "自行车",
  "Xe đạp thể thao": "运动自行车",
  "Xe đạp điện": "电动自行车",
  "Xe máy điện": "电动摩托车",
  "Xe gắn máy": "轻便摩托车",
  "Khung xe (khung nữ)": "车架（女式车架）",
  "Khung thấp hai ống cong – dễ lên xuống, kể cả khi mặc váy, áo dài. Xe đạp vận hành do sức người qua bàn đạp.":
    "低矮的双弯管车架——上下车方便，穿裙子、奥黛也一样。自行车通过脚踏由人力驱动。",
  "Phuộc, cổ phuộc": "前叉、前叉立管",
  "Giữ bánh trước, xoay theo tay lái.": "固定前轮，随车把转动。",
  "Tay lái (ghi đông)": "车把",
  "Giữ hướng xe – luôn cầm lái bằng hai tay.": "控制方向——始终双手握把。",
  "Phanh, tay phanh": "刹车、刹车把",
  "Phanh trước kẹp vành; phanh sau là phanh đùm ở trục bánh sau (có lò xo, dây phanh). Tay phanh phải điều khiển phanh sau, tay trái điều khiển phanh trước. Phanh phải có hiệu lực.":
    "前刹车夹住车圈；后刹车是后轮轴上的鼓式刹车（有弹簧、刹车线）。右刹车把控制后刹车，左刹车把控制前刹车。刹车必须有效。",
  Chuông: "车铃",
  "Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước.": "发出警示声音的部件——按铃提醒前面的人。",
  "Giỏ xe": "车筐",
  "Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái.": "放书包——放整齐，不挡视线，不要太重以免车把偏斜。",
  "Yên lò xo, cọc yên": "弹簧车座、座管",
  "Lò xo dưới yên giảm xóc. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.": "车座下的弹簧可减震。调整车座高度，使停车时脚能着地。",
  "Ba-ga": "后货架",
  "Chỗ chở người hoặc đồ phía sau – chỉ được chở một người (trừ chở thêm trẻ em dưới 07 tuổi).": "后面载人或载物的地方——只能载一人（另带7岁以下儿童除外）。",
  "Chắn bùn": "挡泥板",
  "Che nước, bùn bắn lên người khi trời mưa.": "下雨时挡住溅到身上的水和泥。",
  "Tấm chắn váy": "护裙板",
  "Che phía trên bánh sau để váy, áo dài, vạt áo không cuốn vào nan xe.": "遮住后轮上方，防止裙子、奥黛、衣摆卷入车辐。",
  "Bánh trước": "前轮",
  "Lốp cao su có gai – bơm đủ hơi. Phản quang cam gắn trên nan giúp người khác thấy xe từ bên hông.":
    "有花纹的橡胶轮胎——打足气。车辐上的橙色反光片让别人从侧面看到自行车。",
  "Bánh sau": "后轮",
  "Nhận lực từ bàn đạp qua xích và líp.": "通过链条和飞轮接收来自脚踏的力。",
  "Đùi đĩa, xích, bàn đạp": "曲柄牙盘、链条、脚踏",
  "Đạp bàn đạp → đùi đĩa quay → xích kéo líp làm bánh sau quay. Bàn đạp có phản quang cam.": "踩脚踏→曲柄牙盘转动→链条带动飞轮使后轮转动。脚踏上有橙色反光片。",
  "Hộp che xích": "链罩",
  "Che kín xích để quần áo không bị cuốn vào.": "把链条完全罩住，防止衣服卷入。",
  "Phản quang sau": "后反光片",
  "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).": "后面有信号灯或（红色）反光片。",
  "Chân chống": "脚撑",
  "Gạt lên trước khi đi để không quệt xuống đường.": "骑车前收起，免得刮到路面。",
  "Khung xe": "车架",
  "Khung nhôm kiểu kim cương, ống dưới to bản. Xe đạp vận hành do sức người qua bàn đạp.": "菱形铝车架，下管宽大。自行车通过脚踏由人力驱动。",
  "Phuộc nhún": "避震前叉",
  "Lò xo trong phuộc giảm rung khi đi đường xấu; núm xanh để khóa hoặc mở nhún.": "前叉里的弹簧在烂路上减震；绿色旋钮用来锁定或打开避震。",
  "Ghi đông, tay phanh – tay đề": "车把、刹车把——变速把",
  "Ghi đông thẳng; mỗi bên có tay phanh liền cần bấm đề để đổi số. Luôn cầm lái bằng hai tay.":
    "直把；每侧都有与变速拨杆一体的刹车把，用来换挡。始终双手握把。",
  "Phản quang trước": "前反光片",
  "Phía trước có đèn chiếu sáng hoặc tấm phản quang. Xe thể thao thường không có đèn sẵn – đi buổi tối nên lắp thêm đèn.":
    "前面有照明灯或反光片。运动自行车通常不带车灯——晚上骑车应加装车灯。",
  "Yên, cọc yên": "车座、座管",
  "Yên thể thao hẹp. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.": "窄型运动车座。调整车座高度，使停车时脚能着地。",
  "Chắn bùn nhựa rời: trước gắn ở phuộc, sau gắn ở cọc yên – che nước, bùn khi trời mưa.":
    "可拆卸塑料挡泥板：前挡泥板装在前叉上，后挡泥板装在座管上——下雨时挡水挡泥。",
  "Lốp gai to bám đường đất, sỏi – bơm đủ hơi, gai mòn thì thay. Phản quang cam gắn trên nan.":
    "大花纹轮胎能抓住泥土、碎石路面——打足气，花纹磨平就要更换。车辐上装有橙色反光片。",
  "Nhận lực từ bàn đạp qua xích và líp nhiều tầng.": "通过链条和多级飞轮接收来自脚踏的力。",
  "Phanh đĩa trước, sau": "前后碟刹",
  "Bóp tay phanh → má phanh kẹp chặt đĩa thép gắn ở bánh xe. Phanh phải có hiệu lực.": "捏刹车把→刹车片夹紧装在车轮上的钢制刹车盘。刹车必须有效。",
  "Giò đĩa, xích, líp, bộ đề": "牙盘、链条、飞轮、变速器",
  "Đạp bàn đạp → giò đĩa kéo xích → líp quay bánh sau. Bộ đề chuyển xích sang đĩa, líp khác để đạp nhẹ hơn khi lên dốc.":
    "踩脚踏→牙盘带动链条→飞轮带动后轮。变速器把链条换到其他牙盘、飞轮上，上坡时踩起来更轻松。",
  "Bình nước": "水壶",
  "Giá bình gắn trên ống dưới. Chỉ uống nước khi đã dừng xe ở nơi an toàn.": "水壶架装在下管上。只有在安全地点停车后才喝水。",
  "Thân xe, sàn để chân": "车身、脚踏板",
  "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ. Sàn phẳng để đặt chân; sau yếm có ổ khóa và móc treo đồ.":
    "电动自行车属于助力自行车——带电机助力的自行车。平板用来放脚；前护板后面有锁和挂钩。",
  "Yên xe, tay dắt": "车座、推车把手",
  "Yên trước cho người điều khiển, yên sau cho người được chở. Tay dắt giữa hai yên để dắt xe.": "前座给驾驶人，后座给乘坐人。两座之间的把手用来推车。",
  "Hộc dưới yên (mũ bảo hiểm)": "座下储物格（头盔）",
  "Hộc đựng đồ dưới yên để cất mũ khi gửi xe. Khi đi xe, người điều khiển và người được chở phải đội mũ bảo hiểm, cài quai đúng quy cách.":
    "座下储物格用来在停车时放头盔。骑车时，驾驶人和乘坐人都必须戴头盔并按规定扣好扣带。",
  "Pin (ắc quy) dưới sàn": "脚踏板下的电池",
  "Nguồn điện cho động cơ, đặt dưới sàn để chân – tổng điện áp danh định không lớn hơn 48 V.": "为电机供电，放在脚踏板下——总额定电压不大于48 V。",
  "Bộ điều khiển điện": "电控制器",
  "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.": "电助力车：停止踩踏或车速超过25 km/h时自动断开助力。",
  "Bánh sau – động cơ điện": "后轮——电机",
  "Động cơ điện nằm trong may-ơ bánh sau, có phanh cơ. Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h.":
    "电机在后轮花鼓里，带机械刹车。功率不大于250 W；靠电机行驶时速度不超过25 km/h。",
  "Bánh trước, phanh tang trống": "前轮、鼓式刹车",
  "Bánh trước đổi hướng theo tay lái; phanh tang trống trong may-ơ tác động lên bánh trước.": "前轮随车把转向；花鼓内的鼓式刹车作用于前轮。",
  "Giảm xóc trước": "前减震",
  "Giảm rung cho tay lái khi đi qua chỗ xóc, ổ gà.": "经过颠簸、坑洼时减少车把震动。",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau.": "挡住车轮溅向骑车人和后方行人的水和泥。",
  "Tay lái, hai tay phanh": "车把、两个刹车把",
  "Hai tay phanh điều khiển hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau.":
    "两个刹车把控制两套独立的刹车系统：一个刹前轮，一个刹后轮。",
  "Gương chiếu hậu": "后视镜",
  "Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe.": "转向、变道或停车前观察后方。",
  "Đồng hồ (mức pin, tốc độ)": "仪表（电量、速度）",
  "Thiết bị hiển thị mức năng lượng điện; màn hình còn báo tốc độ và quãng đường.": "显示电量的装置；屏幕还显示速度和里程。",
  "Đèn chiếu sáng, xi nhan trước": "前照灯、前转向灯",
  "Bắt buộc có đèn chiếu sáng phía trước. Xi nhan hai bên để báo hiệu khi chuyển hướng.": "前面必须有照明灯。两侧转向灯在转向时发出信号。",
  "Đèn hậu, phản quang, xi nhan sau": "尾灯、反光片、后转向灯",
  "Bắt buộc có tấm phản quang phía sau. Đèn hậu sáng khi bóp phanh để xe sau biết.": "后面必须有反光片。捏刹车时尾灯亮，让后车知道。",
  "Càng sau, giảm xóc sau, chân chống": "后叉、后减震、脚撑",
  "Càng sau giữ bánh sau, giảm xóc sau làm êm khi đi; chân chống giữa để dựng xe.": "后叉固定后轮，后减震让骑行平稳；中脚撑用来立车。",
  "Bàn đạp": "脚踏",
  "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện.":
    "识别电动自行车：有脚踏并且能踩着走。没有的就是电动摩托车/电动轻便摩托车。",
  "Thân xe, yếm, sàn để chân": "车身、前护板、脚踏板",
  "Xe máy điện chạy hoàn toàn bằng động cơ điện, không có bàn đạp. Tùy công suất động cơ và vận tốc thiết kế, xe là xe gắn máy (không lớn hơn 04 kW, không lớn hơn 50 km/h) hoặc xe mô tô.":
    "电动摩托车完全靠电机行驶，没有脚踏。根据电机功率和设计时速，属于轻便摩托车（不大于4 kW、不大于50 km/h）或摩托车。",
  "Yên xe, tay dắt sau": "车座、后扶手",
  "Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi.":
    "驾驶人只准搭载一人；在法律允许的某些情形下最多可搭载两人，例如搭载12岁以下儿童。",
  "Cốp dưới yên (pin, mũ bảo hiểm)": "座下储物箱（电池、头盔）",
  "Cốp rộng chứa pin và đồ dùng. Khi đi xe, người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "宽大的储物箱放电池和物品。骑车时，驾驶人和乘坐人必须佩戴符合规范的头盔并按规定扣好扣带。",
  Pin: "电池",
  "Nguồn điện của xe, đặt trong cốp dưới yên. Sạc ở nơi khô ráo, thoáng mát; không tự ý tháo, sửa pin.":
    "车辆的电源，放在座下储物箱里。在干燥、阴凉通风处充电；不要擅自拆卸、修理电池。",
  "Bộ điều khiển động cơ": "电机控制器",
  "Nhận lệnh từ tay ga để điều khiển động cơ. Khi giảm ga, động cơ phát điện sạc lại pin (phanh tái sinh).":
    "接收转把的指令来控制电机。松油门时，电机发电给电池充电（再生制动）。",
  "Động cơ điện nằm ngay trong may-ơ bánh sau. Phanh tái sinh thu hồi năng lượng khi giảm ga, giúp tăng quãng đường và đỡ mòn má phanh. Bánh sau có phanh đùm (tang trống) ở bên trái.":
    "电机就在后轮花鼓里。再生制动在松油门时回收能量，增加续航并减少刹车片磨损。后轮左侧有鼓式刹车。",
  "Bánh trước, phanh đĩa": "前轮、碟刹",
  "Vành đúc 5 chấu kép. Phanh đĩa ở bên trái bánh trước, điều khiển bằng tay phanh phải.": "5对双辐铸造轮圈。碟刹在前轮左侧，由右刹车把控制。",
  "Ống lồng có giảm chấn thủy lực, giúp xe êm khi đi qua chỗ xóc, ổ gà.": "带液压阻尼的伸缩前叉，让车辆经过颠簸、坑洼时更平稳。",
  "Càng sau, giảm xóc sau": "后叉、后减震",
  "Hai giảm xóc lò xo có giảm chấn thủy lực; càng sau giữ bánh sau, càng bên trái to bản.": "两个带液压阻尼的弹簧减震；后叉固定后轮，左侧后叉较宽。",
  "Tay phải: tay ga và phanh trước; tay trái: phanh sau. Khi cần dừng, bóp đều cả hai phanh.":
    "右手：转把和前刹车；左手：后刹车。需要停车时，均匀地捏两个刹车。",
  "Đồng hồ (tốc độ, mức pin)": "仪表（速度、电量）",
  "Báo tốc độ, mức pin, quãng đường. Nhìn đồng hồ để đi đúng tốc độ cho phép.": "显示速度、电量、里程。看仪表按允许速度行驶。",
  "Đèn pha LED, xi nhan trước": "LED前大灯、前转向灯",
  "Đèn pha LED dạng thấu kính chiếu sáng phía trước; dải LED trên yếm là đèn xi nhan báo rẽ.": "透镜式LED大灯照亮前方；前护板上的LED灯带是转向灯。",
  "Đèn hậu, xi nhan sau, phản quang": "尾灯、后转向灯、反光片",
  "Đèn hậu LED sáng hơn khi bóp phanh; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "捏刹车时LED尾灯变亮；红色反光片帮助后车在天黑时认出车辆。",
  "Biển số xe": "车牌",
  "Xe máy điện là xe cơ giới: phải đăng ký và gắn biển số.": "电动摩托车属于机动车：必须登记并悬挂车牌。",
  "Chân chống giữa, chân chống nghiêng": "中脚撑、侧脚撑",
  "Dựng xe khi dừng, đỗ. Gạt chân chống lên trước khi cho xe chạy.": "停车时用来立车。车辆起步前收起脚撑。",
  "Thân xe, yếm, ốp sườn": "车身、前护板、侧盖",
  "Xe gắn máy có dung tích xi-lanh không lớn hơn 50 cm³; người đủ 16 tuổi được điều khiển. Xe số cùng dáng nhưng dung tích lớn hơn 50 cm³ là xe mô tô: phải đủ 18 tuổi và có giấy phép lái xe hạng A1.":
    "轻便摩托车的气缸排量不大于50 cm³；年满16岁者可以驾驶。外形相同但排量大于50 cm³的挂挡车属于摩托车：必须年满18岁并持有A1类驾驶证。",
  "Hộc đồ dưới yên": "座下储物格",
  "Hộc nhỏ để giấy tờ xe và bộ dụng cụ. Người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách.":
    "小储物格放车辆证件和工具包。驾驶人和乘坐人必须佩戴符合规范的头盔并按规定扣好扣带。",
  "Bình xăng": "油箱",
  "Nằm dưới yên, nắp xăng mở khi lật yên. Chỉ đổ xăng khi đã tắt máy; không hút thuốc, không dùng lửa gần nơi đổ xăng.":
    "在车座下，掀起车座即可打开油箱盖。只有熄火后才能加油；加油处附近不得吸烟、不得用火。",
  "Động cơ": "发动机",
  "Động cơ xăng, xi-lanh nằm ngang chĩa ra trước. Nắp tròn to bên phải che bộ ly hợp, nắp nhỏ bên trái che bộ phát điện.":
    "汽油发动机，气缸水平朝前。右侧的大圆盖罩着离合器，左侧的小盖罩着发电机。",
  "Ống xả": "排气管",
  "Bên phải xe, dẫn khí thải ra phía sau. Ống xả rất nóng khi xe vừa chạy: không chạm tay, chân vào; lên xuống xe ở bên trái.":
    "在车辆右侧，把废气排向后方。车刚跑完时排气管很烫：手脚不要碰；从左侧上下车。",
  "Hộp xích": "链盒",
  "Bên trái xe, che xích tải truyền lực từ động cơ tới bánh sau; giữ xích sạch, tránh quấn quần áo.":
    "在车辆左侧，罩住把发动机动力传到后轮的传动链；保持链条清洁，防止卷入衣服。",
  "Bánh trước, phanh đùm": "前轮、鼓式刹车",
  "Vành nan hoa 17 inch. Phanh đùm (tang trống) bánh trước điều khiển bằng tay phanh phải.": "17英寸辐条轮圈。前轮鼓式刹车由右刹车把控制。",
  "Bánh sau, phanh đùm": "后轮、鼓式刹车",
  "Nhận lực từ động cơ qua xích. Phanh đùm bánh sau điều khiển bằng bàn đạp phanh bên phải.": "通过链条接收发动机的动力。后轮鼓式刹车由右侧刹车踏板控制。",
  "Ống lồng có lò xo và dầu giảm chấn, giúp xe êm khi đi qua chỗ xóc, ổ gà.": "带弹簧和阻尼油的伸缩前叉，让车辆经过颠簸、坑洼时更平稳。",
  "Hai giảm xóc lò xo đỡ phần sau xe; càng sau giữ trục bánh sau.": "两个弹簧减震支撑车辆后部；后叉固定后轮轴。",
  "Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau. Biển số gắn trên chắn bùn sau.":
    "挡住车轮溅向骑车人和后方行人的水和泥。车牌装在后挡泥板上。",
  "Tay lái, tay ga, tay phanh": "车把、油门把、刹车把",
  "Tay phải: tay ga, tay phanh trước, nút đề. Tay trái: công tắc đèn pha/cốt, xi nhan, còi – không có tay phanh. Khi dừng, bóp phanh trước và đạp phanh sau cùng lúc.":
    "右手：油门把、前刹车把、启动按钮。左手：远近光开关、转向灯、喇叭——没有刹车把。停车时同时捏前刹车、踩后刹车。",
  "Đồng hồ (tốc độ, xăng, số)": "仪表（速度、油量、挡位）",
  "Báo tốc độ, mức xăng, số đang gài (N, 1–4), đèn xi nhan, đèn pha. Nhìn đồng hồ để đi đúng tốc độ cho phép.":
    "显示速度、油量、当前挡位（N、1–4）、转向灯、大灯。看仪表按允许速度行驶。",
  "Ổ khóa": "电门锁",
  "Bật, tắt máy và khóa cổ xe; có nắp che chống bẻ khóa. Rút chìa khóa khi rời xe.": "用来开关发动机和锁车头；有防撬盖。离开车辆时拔下钥匙。",
  "Đèn pha, xi nhan trước": "大灯、前转向灯",
  "Đèn pha chiếu sáng phía trước khi trời tối; hai đèn xi nhan báo rẽ, chuyển làn.": "天黑时大灯照亮前方；两个转向灯提示转弯、变道。",
  "Đèn hậu, xi nhan sau": "尾灯、后转向灯",
  "Đèn hậu sáng hơn khi phanh; xi nhan sau báo rẽ; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối.":
    "刹车时尾灯变亮；后转向灯提示转弯；红色反光片帮助后车在天黑时认出车辆。",
  "Xe gắn máy là xe cơ giới: phải đăng ký và gắn biển số.": "轻便摩托车属于机动车：必须登记并悬挂车牌。",
  "Cần số": "换挡杆",
  "Bên trái, gạt bằng chân trái để sang số: đạp mũi chân để lên số, đạp gót chân để về số. Đèn N trên đồng hồ sáng khi xe ở số 0.":
    "在左侧，用左脚换挡：脚尖踩升挡，脚跟踩降挡。挂空挡时仪表上的N灯亮。",
  "Bàn đạp phanh sau": "后刹车踏板",
  "Bên phải, đạp bằng chân phải để phanh bánh sau.": "在右侧，用右脚踩来刹后轮。",
  "Cần đạp khởi động": "脚踏启动杆",
  "Bên phải. Dùng để nổ máy khi ắc quy yếu hoặc đề không nổ; gập cần lại sau khi máy đã nổ.":
    "在右侧。电瓶电量不足或电启动打不着时用来启动发动机；发动后把启动杆收起。",
  "Chân chống, gác chân": "脚撑、脚踏",
  "Chân chống giữa và chân chống nghiêng (bên trái) dựng xe khi đỗ; gạt chân chống lên trước khi cho xe chạy. Người ngồi sau đặt chân lên gác chân sau.":
    "中脚撑和侧脚撑（左侧）在停车时立车；起步前收起脚撑。后座乘坐人把脚放在后脚踏上。",
  "QCVN 68:2013/BGTVT – Quy chuẩn kỹ thuật quốc gia về xe đạp điện": "QCVN 68:2013/BGTVT – 电动自行车国家技术规范",
  "QCVN 68:2013/BGTVT": "QCVN 68:2013/BGTVT",
  "Sửa đổi 1:2015 QCVN 68:2013/BGTVT (Thông tư 66/2015/TT-BGTVT)": "QCVN 68:2013/BGTVT 第1号修改单:2015（第66/2015/TT-BGTVT号通知）",
  "Nghị định 151/2024/NĐ-CP": "第151/2024/NĐ-CP号议定",
  "Nghị định 168/2024/NĐ-CP": "第168/2024/NĐ-CP号议定",
  "Điều 26 khoản 1": "第26条第1款",
  "Điều kiện hoạt động của xe thô sơ quy định tại điểm a, điểm b, điểm c, điểm e khoản 2 Điều 34 Luật Trật tự, an toàn giao thông đường bộ bao gồm:":
    "《道路交通秩序与安全法》第34条第2款a、b、c、e点规定的非机动车的运行条件包括：",
  "a) Hệ thống, bộ phận hãm có hiệu lực;": "a) 制动系统、制动部件有效；",
  "b) Có bộ phận phát âm thanh cảnh báo (còi, chuông);": "b) 有发出警示声音的部件（喇叭、车铃）；",
  "c) Có đèn chiếu sáng hoặc tấm phản quang phía trước; phía sau phải có đèn tín hiệu hoặc tấm phản quang.":
    "c) 前面有照明灯或反光片；后面必须有信号灯或反光片。",
  "mục 2.1.1.4": "第2.1.1.4条",
  "Xe phải có: đèn chiếu sáng phía trước, tấm phản quang phía sau, thiết bị cảnh báo bằng âm thanh, thiết bị hiển thị mức năng lượng điện.":
    "车辆必须有：前照明灯、后反光片、声音警示装置、电量显示装置。",
  "mục 2.1.9.4 (bộ điều khiển điện), điểm b": "第2.1.9.4条（电控制器）b点",
  "b) Phải có tính năng ngắt nguồn năng lượng trợ lực điện khi ngừng đạp chân hoặc khi vận tốc của Xe lớn hơn 25 km/h (chỉ áp dụng đối với Xe trợ lực điện).":
    "b) 必须具备在停止踩踏或车速大于25 km/h时切断电助力能源的功能（仅适用于电助力车）。",
  "mục 2.1.10.1": "第2.1.10.1条",
  "Xe phải trang bị hai hệ thống phanh có cơ cấu điều khiển và dẫn động độc lập với nhau, trong đó ít nhất một hệ thống phanh tác động lên bánh trước và ít nhất một hệ thống phanh tác động lên bánh sau.":
    "车辆必须配备两套操纵和传动机构相互独立的制动系统，其中至少一套作用于前轮，至少一套作用于后轮。",
  "mục 1.4 Dấu hiệu phân loại": "第1.4条 分类标志",
  "a) Có bàn đạp;": "a) 有脚踏；",
  "b) Xe phải vận hành được bằng cách sử dụng cơ cấu đạp chân (có hệ thống, cơ cấu dẫn động lực từ bàn đạp đến bánh xe).":
    "b) 车辆必须能够使用脚踏机构行驶（有从脚踏到车轮的动力传动系统、机构）。",
  "Các loại xe điện hai bánh không có các đặc điểm nêu tại điểm a, b nói trên sẽ thuộc loại mô tô điện hoặc xe máy điện.":
    "不具备上述a、b点特征的两轮电动车属于电动摩托车或电动轻便摩托车。",
  "mục 2.1.3.2": "第2.1.3.2条",
  "Công suất động cơ điện của Xe phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 250 W.": "车辆电机功率必须与技术文件相符，且不得大于250 W。",
  "mục 2.1.4": "第2.1.4条",
  "Vận tốc lớn nhất của Xe khi vận hành bằng động cơ điện phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 25 km/h.":
    "车辆以电机驱动时的最高车速必须与技术文件相符，且不得大于25 km/h。",
  "mục 2.1.8.2": "第2.1.8.2条",
  "Tổng điện áp danh định của ắc quy không lớn hơn 48 V. Điện áp của ắc quy không được nhỏ hơn điện áp danh định và không vượt quá 15% so với điện áp danh định.":
    "电池总额定电压不大于48 V。电池电压不得低于额定电压，且不得超过额定电压的15%。",
  "Điều 14 khoản 1 điểm a": "第14条第1款a点",
  "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông":
    "第14条 对违反车辆参与交通条件规定的摩托车、轻便摩托车及类似车辆驾驶人的处罚和驾驶证扣分",
  "a) Điều khiển xe không có còi; đèn soi biển số; đèn báo hãm; gương chiếu hậu bên trái người điều khiển hoặc có nhưng không có tác dụng;":
    "a) 驾驶没有喇叭、牌照灯、制动灯、驾驶人左侧后视镜或者虽有但不起作用的车辆；",
  "Điều 14 khoản 1 điểm b": "第14条第1款b点",
  "b) Điều khiển xe không có đèn tín hiệu hoặc có nhưng không có tác dụng;": "b) 驾驶没有信号灯或者虽有但不起作用的车辆；",
  "Điều 14 khoản 1 điểm c": "第14条第1款c点",
  "c) Điều khiển xe không có đèn chiếu sáng gần, xa hoặc có nhưng không có tác dụng, không đúng tiêu chuẩn thiết kế;":
    "c) 驾驶没有近光灯、远光灯或者虽有但不起作用、不符合设计标准的车辆；",
  "Điều 14 khoản 1 điểm d": "第14条第1款d点",
  "d) Điều khiển xe không có hệ thống hãm hoặc có nhưng không có tác dụng, không bảo đảm tiêu chuẩn kỹ thuật;":
    "d) 驾驶没有制动系统或者虽有但不起作用、不符合技术标准的车辆；",
  "Điều 14 khoản 3 điểm b": "第14条第3款b点",
  "b) Điều khiển xe gắn biển số không đúng vị trí, không đúng quy cách theo quy định; gắn biển số không rõ chữ, số hoặc sơn, dán lên chữ, số của biển số xe; gắn biển số bị bẻ cong, che lấp, làm thay đổi chữ, số, màu sắc (của chữ, số, nền biển số xe), hình dạng, kích thước của biển số xe; sử dụng chất liệu, vật liệu, thiết bị làm thay đổi khả năng nhận diện thông tin biển số xe của phương tiện, thiết bị kỹ thuật nghiệp vụ.":
    "b) 驾驶号牌安装位置不正确、不符合规定规格的车辆；号牌字母、数字不清晰，或在号牌字母、数字上涂、贴；号牌被弯折、遮挡，或改变号牌的字母、数字、颜色（字母、数字、底色）、形状、尺寸；使用会改变执法技术设备识别号牌信息能力的物质、材料、装置。",
  "Máy chưa hiển thị được 3D. Các bộ phận của {xe}: {ds}.": "设备暂时无法显示3D。{xe}的部件：{ds}。",
  "Chọn xe": "选择车辆",
  "{xe} 3D – đã bóc tách": "{xe} 3D – 已拆解",
  "{xe} 3D – nguyên chiếc": "{xe} 3D – 整车",
  "Ghép lại": "组装回去",
  "Bóc tách": "拆解",
  "Kéo để xoay · cuộn / chụm hai ngón để phóng to · bấm vào bộ phận để làm nổi bật và xem · bấm ra chỗ trống để bỏ chọn":
    "拖动旋转 · 滚动/双指缩放 · 点击部件高亮并查看 · 点击空白处取消选择",
  "Tên gọi minh hoạ – các văn bản đang có chưa quy định riêng về bộ phận này.": "示意名称——现有文件尚未对该部件作专门规定。",
  "Bấm “Bóc tách”, rồi bấm vào một bộ phận (trên xe hoặc trên nhãn) để xem.": "点击“拆解”，再点击一个部件（车上或标签上）查看。",
  "có căn cứ": "有依据",
  "Xe đạp điện hay xe máy điện?": "电动自行车还是电动摩托车？",
  "Nhìn bàn đạp: xe đạp điện phải có bàn đạp và đạp chạy được. Xe điện hai bánh không có các đặc điểm đó thuộc loại mô tô điện hoặc xe máy điện.":
    "看脚踏：电动自行车必须有脚踏并能踩着走。不具备这些特征的两轮电动车属于电动摩托车或电动轻便摩托车。",
  "Chuyên đề · Bóc tách 3D": "专题 · 3D拆解",
  "Cấu tạo xe đạp, xe đạp điện, xe máy": "自行车、电动自行车、摩托车的构造",
  "Bấm “Bóc tách” để các bộ phận tách ra, bấm vào từng bộ phận để biết nó dùng để làm gì và luật, quy chuẩn yêu cầu gì.":
    "点击“拆解”让部件分开，再点击每个部件，了解它的用途以及法律、规范的要求。",
  "Bóc tách mũ bảo hiểm": "拆解头盔",
  "Trò chơi: Kiểm tra xe trước khi đi": "游戏：出发前检查车辆",
  "Nguồn và giới hạn": "来源与局限",
  "Căn cứ trích nguyên văn: Luật 36/2024/QH15; {nd151} (Điều 26 – chép từ ảnh trang, chờ đối chiếu); {qc68}; {sd1}. Hình 3D là minh hoạ, không theo bản vẽ kỹ thuật. Yêu cầu kỹ thuật riêng cho từng bộ phận xe máy (đèn, gương, phanh…) cần thêm quy chuẩn xe mô tô, xe gắn máy – chưa có trong thư mục văn bản.":
    "原文引用的依据：第36/2024/QH15号法律；{nd151}（第26条——抄自页面图片，待核对）；{qc68}；{sd1}。3D模型为示意，并非技术图纸。摩托车各部件（灯、后视镜、刹车……）的具体技术要求还需要摩托车、轻便摩托车规范——文件夹中尚未收录。译文仅供参考，以越南语原文为准。",
  "Đèn xe": "车灯",
  "Trời tối": "夜间",
  "Đèn pha": "前大灯",
  "Xi nhan trái": "左转向灯",
  "Xi nhan phải": "右转向灯",
};
export default dict;
