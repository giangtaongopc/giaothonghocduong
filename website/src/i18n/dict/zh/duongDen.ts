// Từ điển Con đường đến trường (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Tuyến thành phố": "城市路线",
  "Tuyến đồng bằng, sông nước": "平原水乡路线",
  "Tuyến miền núi": "山区路线",
  "Ngõ, hẻm khu dân cư": "居民区小巷",
  "Ra khỏi nhà: ngõ hẹp, nhà sát đường, xe ra vào cổng bất ngờ.": "出门：小巷狭窄，房子紧挨路边，车辆突然从门口进出。",
  "Ngõ, hẻm hẹp, nhà cửa sát mép đường, nhiều chỗ không có vỉa hè.": "小巷狭窄，房屋紧挨路边，很多地方没有人行道。",
  "Xe máy, xe đạp ra vào cổng nhà bất ngờ; em nhỏ hay chơi trước cửa.": "摩托车、自行车突然从家门口进出；小孩子常在门前玩耍。",
  "Theo Luật Đường bộ, ngõ, ngách, kiệt, hẻm trong đô thị là một phần của đường đô thị.": "根据《道路法》，城市里的巷、弄、胡同是城市道路的一部分。",
  "Ngõ không có vỉa hè: đi sát mép đường bên phải theo chiều đi của mình.": "没有人行道的小巷：沿自己行进方向靠右侧路边行走。",
  "Đạp xe ra đầu ngõ, chỗ tầm nhìn bị che khuất: quan sát, giảm tốc độ hoặc dừng lại rồi mới ra đường lớn.":
    "骑车到巷口视线被遮挡处：先观察、减速或停车，再驶上大路。",
  "Trong khu đông dân cư, người điều khiển xe phải quan sát, giảm tốc độ.": "在人口密集区，驾驶人必须观察、减速。",
  "Đường làng, đường thôn": "乡村道路",
  "Đường nhỏ giữa đồng: không vỉa hè, trâu bò, ổ gà.": "田间小路：没有人行道，有牛，有坑洼。",
  "Đường nhỏ nối các xóm, hai bên là ruộng, vườn; thường không có vỉa hè, có khi không có cả lề.":
    "连接各村落的小路，两边是田地、菜园；通常没有人行道，有时连路肩都没有。",
  "Hay gặp trâu bò, xe công nông, xe chở nông sản; mặt đường có thể gồ ghề, ổ gà.": "常遇到牛、农用车、运农产品的车；路面可能凹凸不平、有坑洼。",
  "Luật Đường bộ gọi đây là đường thôn.": "《道路法》称之为村道。",
  "Không có vỉa hè, lề đường: đi sát mép đường bên phải theo chiều đi của mình.": "没有人行道、路肩：沿自己行进方向靠右侧路边行走。",
  "Luật cấm thả vật nuôi trên đường – nhưng em vẫn có thể gặp trâu bò: đi chậm, quan sát, chờ chúng qua hết.":
    "法律禁止在路上放养牲畜——但你仍可能遇到牛：慢行、观察，等它们全部过去。",
  "Gặp biển cảnh báo hay chướng ngại vật trên đường: quan sát, giảm tốc độ.": "遇到警告标志或路上有障碍物：观察、减速。",
  "Cầu hẹp, đường ngầm": "窄桥、过水路面",
  "Qua suối, qua sông: cầu chỉ đủ một xe, đường tràn nước lũ.": "过溪过河：桥只容一辆车，道路被洪水漫过。",
  "Cầu hẹp: phần xe chạy chỉ đủ cho một xe, xe hai đầu cầu phải nhường nhau.": "窄桥：车行道只容一辆车，桥两端的车必须互相礼让。",
  "Đường ngầm (đường tràn): đoạn đường vượt qua suối, mùa mưa nước có thể chảy tràn qua mặt đường.":
    "过水路面（漫水路）：跨越溪流的路段，雨季时水可能漫过路面。",
  "Qua cầu hẹp, đường ngầm: quan sát, giảm tốc độ hoặc dừng lại.": "通过窄桥、过水路面：观察、减速或停车。",
  "Gặp cầu hẹp: đi chậm, nhường nhau, dừng lại chờ ở đầu cầu khi có xe đang qua.": "遇到窄桥：慢行，互相礼让，有车正在过桥时在桥头停车等候。",
  "Nước đang chảy tràn qua đường ngầm: không lội, không cố đi xe qua – chờ nước rút hoặc đi đường khác.":
    "水正漫过过水路面：不要涉水，不要强行骑车通过——等水退去或走别的路。",
  "Chỗ cắt đường sắt": "铁路道口",
  "Đường ngang: rào chắn, đèn đỏ nhấp nháy, chuông kêu.": "道口：栏杆、闪烁的红灯、铃声。",
  "Chỗ đường bộ cắt ngang đường sắt gọi là đường ngang.": "公路与铁路平面交叉的地方叫做道口。",
  "Có nơi có rào chắn, đèn đỏ nhấp nháy, chuông và người gác; có nơi không có gì cả – phải tự quan sát.":
    "有的道口有栏杆、闪烁红灯、警铃和看守人员；有的什么都没有——必须自己观察。",
  "Tàu hoả rất nặng, không thể dừng gấp hay đánh lái tránh người.": "火车非常重，无法紧急停下，也无法转向避让行人。",
  "Có hiệu lệnh của người gác, đèn đỏ nhấp nháy, chuông kêu hoặc rào chắn đang hạ: dừng lại bên phải đường, trước vạch dừng.":
    "看守人员发出指令、红灯闪烁、铃声响起或栏杆正在放下：在道路右侧、停车线前停下。",
  "Đường ngang không có người gác, rào chắn, chuông, đèn: dừng trước vạch, nhìn hai phía, không có tàu mới đi qua.":
    "无人看守、无栏杆、无铃、无灯的道口：在停车线前停下，看两边，没有火车才通过。",
  "Không tự mở lối đi tắt qua đường sắt.": "不要擅自开辟穿越铁路的捷径。",
  "Đường phố lớn": "城市大街",
  "Nhiều làn, xe tải, xe buýt, có làn và đường riêng cho từng loại xe.": "多车道、卡车、公交车，每类车都有专用车道和道路。",
  "Đường phố là một loại đường đô thị.": "街道是城市道路的一种。",
  "Nhiều làn xe, có vỉa hè, dải phân cách; xe tải, xe buýt, ô tô chạy nhanh.": "多条车道，有人行道、隔离带；卡车、公交车、汽车行驶很快。",
  "Có đường dành riêng cho người đi bộ, có đoạn cấm một số loại xe.": "有行人专用道，有些路段禁止某些车辆通行。",
  "Đi xe đạp: đi hàng một, nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.": "骑自行车：单列行驶，有非机动车道的就在非机动车道内行驶。",
  "Đi bộ: không vượt qua dải phân cách, không đu bám vào xe đang chạy.": "步行：不翻越隔离带，不攀扒行驶中的车辆。",
  "Tránh xa đầu xe và hông phải xe tải, xe buýt – đó là vùng tài xế khó nhìn thấy (xem chuyên đề Điểm mù).":
    "远离卡车、公交车的车头和右侧——那是司机难以看见的区域（见“盲区”专题）。",
  "Ngã tư": "十字路口",
  "Đèn tín hiệu, vạch dừng, xe rẽ cắt ngang.": "信号灯、停车线、转弯车辆横穿。",
  "Hai hay nhiều đường cắt nhau. Có nơi có đèn xanh – vàng – đỏ, có nơi không có đèn.": "两条或多条道路相交。有的有红黄绿灯，有的没有灯。",
  "Có vạch dừng, vạch qua đường cho người đi bộ; xe rẽ phải, rẽ trái cắt ngang đường em đi.": "有停车线、人行横道线；右转、左转的车辆会横穿你走的路。",
  "Đèn đỏ là cấm đi.": "红灯禁止通行。",
  "Đèn vàng phải dừng lại trước vạch dừng (trừ khi đã đi trên hoặc qua vạch dừng).": "黄灯必须在停车线前停下（已在停车线上或已越过的除外）。",
  "Đi bộ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường và làm theo tín hiệu.": "在有信号灯、人行横道线的地方步行过马路，并听从信号。",
  "Vòng xuyến": "环岛",
  "Đảo tròn giữa nút giao, xe chạy vòng quanh.": "交叉口中间有圆形岛，车辆绕岛行驶。",
  "Nơi giao nhau có đảo tròn ở giữa; xe muốn rẽ phải chạy vòng quanh đảo theo chiều mũi tên.": "中间有圆形岛的交叉口；想转向的车辆必须按箭头方向绕岛行驶。",
  "Nơi có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên trái.": "有环岛行驶标志的地方：让从左侧来的车辆先行。",
  "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên phải.": "没有环岛行驶标志的交叉口：让从右侧来的车辆先行。",
  "Đoạn đường thi công": "施工路段",
  "Rào chắn, máy xúc, công nhân, đường thu hẹp.": "围挡、挖掘机、工人、道路变窄。",
  "Đoạn đường đang đào, sửa, làm mới: có rào chắn, cọc tiêu, máy xúc, công nhân mặc áo phản quang.":
    "正在挖掘、维修、新建的路段：有围挡、路标桩、挖掘机、穿反光衣的工人。",
  "Mặt đường bị thu hẹp, có đất đá, hố đào.": "路面变窄，有土石、挖开的坑。",
  "Nơi thi công phải có người cảnh báo, hướng dẫn, báo hiệu và rào chắn – em đi theo hướng dẫn, không vào trong rào.":
    "施工处必须有人警示、引导，有标志和围挡——你要听从引导，不要进入围挡内。",
  "Khu vực đang thi công: quan sát, giảm tốc độ.": "施工区域：观察、减速。",
  "Bến xe buýt": "公交车站",
  "Đi học bằng xe buýt: chờ, lên, xuống, qua đường.": "坐公交车上学：等车、上车、下车、过马路。",
  "Chỗ xe buýt dừng đón trả khách, thường có mái chờ và biển ghi số tuyến.": "公交车停车上下客的地方，通常有候车亭和写有线路号的站牌。",
  "Không đu, bám vào xe đang chạy.": "不要攀爬、扒附行驶中的车辆。",
  "Gần điểm dừng có khách đang lên, xuống xe, người điều khiển xe phải quan sát, giảm tốc độ.": "在有乘客上下车的站点附近，驾驶人必须观察、减速。",
  "Xuống xe buýt: đợi xe đi khỏi, rồi mới qua đường ở nơi có vạch kẻ đường – không băng qua ngay trước đầu xe.":
    "下公交车后：等车开走，再到有人行横道线的地方过马路——不要从车头前直接穿过。",
  "Qua đường": "过马路",
  "Vạch kẻ đường, cầu vượt, hầm chui cho người đi bộ.": "人行横道线、人行天桥、人行地道。",
  "Chỗ qua đường có thể là vạch kẻ đường, đèn tín hiệu cho người đi bộ, cầu vượt hoặc hầm chui.": "过马路的地方可以是人行横道线、行人信号灯、天桥或地道。",
  "Biển cho tài xế (tam giác vàng) đặt TRƯỚC chỗ qua đường; biển chỉ dẫn (xanh) đặt NGAY TẠI chỗ qua đường.":
    "给司机看的标志（黄色三角形）设在过街处之前；指示标志（蓝色）设在过街处。",
  "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm. Không có thì quan sát xe tới, qua khi an toàn và giơ tay ra hiệu.":
    "只在有信号灯、人行横道线、天桥或地道的地方过马路。没有的话，观察来车，安全时才过并举手示意。",
  "Tại vạch kẻ đường dành cho người đi bộ, người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.": "在人行横道线处，驾驶人必须观察、减速或停车。",
  "Không trèo qua dải phân cách giữa đường.": "不要翻越道路中间的隔离带。",
  "Cổng trường": "学校门口",
  "Giờ tan học: đông học sinh, xe đón đứng lộn xộn.": "放学时间：学生多，接送车辆停得乱七八糟。",
  "Trước cổng trường giờ vào học, tan học rất đông học sinh, phụ huynh đứng đón, xe dừng đỗ hai bên đường.":
    "上学、放学时，学校门口学生很多，家长站着接送，车辆停在道路两旁。",
  "Khu vực có trường học: người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.": "学校区域：驾驶人必须观察、减速或停车。",
  "Đi trên vỉa hè, lề đường; không chạy ùa ra lòng đường.": "在人行道、路肩上行走；不要一窝蜂冲到车行道上。",
  "Qua đường ở vạch kẻ đường, nơi có người hướng dẫn.": "在人行横道线、有人引导的地方过马路。",
  "Đường đèo núi": "山区盘山路",
  "Cua gấp, dốc dài, vực sâu, đá lở, đường trơn.": "急弯、长坡、深谷、落石、路滑。",
  "Đường men theo sườn núi: một bên vách đá, một bên vực sâu.": "沿山腰的道路：一边是石壁，一边是深谷。",
  "Nhiều khúc cua gấp, khuất tầm nhìn; dốc lên, dốc xuống dài.": "很多急弯，视线受阻；上坡、下坡很长。",
  "Trời mưa: đường trơn, có thể có đá lở, sương mù.": "下雨时：路滑，可能有落石、雾。",
  "Đường hẹp, đường vòng, đường đèo, dốc: quan sát, giảm tốc độ hoặc dừng lại.": "窄路、弯道、山路、坡道：观察、减速或停车。",
  "Trời mưa, sương, đường trơn, nhiều đất đá: quan sát, giảm tốc độ.": "下雨、有雾、路滑、土石多：观察、减速。",
  "Khu vực đá lở sau mưa lớn: không dừng, không đỗ xe.": "大雨后的落石区域：不停车、不泊车。",
  "Bến phà, bến đò": "渡口、渡船码头",
  "Qua sông: xếp hàng, xuống xe, lên xuống theo hướng dẫn.": "过河：排队、下车、按指引上下船。",
  "Nơi người và xe lên phà, lên đò để sang sông; có cầu dẫn, người hướng dẫn.": "人和车登上渡轮、渡船过河的地方；有引桥和引导人员。",
  "Bến đò chở khách từ bờ này sang bờ kia có tên trong luật là bến khách ngang sông – một loại bến thủy nội địa.":
    "把乘客从一岸送到对岸的渡船码头，在法律上称为横江客运码头——一种内河码头。",
  "Mỗi chiếc đò, chiếc phà được chở một số người tối đa (sức chở người). Chỉ người lái, thuyền viên và em bé dưới một tuổi không tính vào số đó – em là học sinh thì em được tính là một người.":
    "每条渡船、每艘渡轮都有最大载客人数（载客量）。只有驾驶人、船员和一岁以下婴儿不计入——你是学生，就算一个人。",
  "Mặt nước sâu, đò có thể chòng chành khi sóng to hoặc khi người trên đò đứng dậy, dồn về một bên.": "水很深，浪大或船上的人站起来、挤到一边时，渡船会摇晃。",
  "Đến bến phà: xếp hàng theo quy định, không làm cản trở giao thông.": "到渡口：按规定排队，不妨碍交通。",
  "Khi xe xuống phà, ở trên phà và khi lên bến, mọi người phải rời khỏi xe – trừ người lái xe và những người luật cho ở lại: trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh…":
    "车辆上渡轮、在渡轮上和上岸时，所有人都必须下车——驾驶人和法律允许留在车上的人除外：儿童、孕妇、年老体弱者、残疾人、病人……",
  "Khi lên bến: người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông.": "上岸时：行人先上，车辆后上，听从交通指挥人员的指引。",
  "Trên đò, trên phà: làm đúng theo hướng dẫn của người lái đò, thuyền trưởng – lên, xuống, ngồi chỗ nào, để xe ở đâu.":
    "在渡船、渡轮上：严格按照船工、船长的指引——怎么上下船，坐在哪里，车放在哪里。",
  "Đò chở người phải có đủ áo phao hoặc dụng cụ cứu sinh cho số người được chở, và không được chở quá số người cho phép. Thấy đò đã đông kín người hoặc không có áo phao: đừng lên, chờ chuyến sau.":
    "载人渡船必须为核定人数配足救生衣或救生设备，不得超载。看到渡船已经挤满人或没有救生衣：不要上船，等下一班。",
  "Đò chỉ được rời bến khi mọi người đã ngồi ổn định, xe đạp, xe máy đã xếp gọn: dắt xe lên đò thì để xe đúng chỗ người lái chỉ, rồi ngồi xuống.":
    "渡船只有在所有人坐稳、自行车和摩托车摆放整齐后才能离岸：推车上船就把车放到船工指定的位置，然后坐下。",
  "Có giông, bão: đò không được rời bến. Em đừng nài người lái chở đi cho kịp giờ học – chờ trời yên hoặc báo thầy cô, bố mẹ.":
    "有雷暴、风暴时：渡船不得离岸。不要央求船工为了赶上课载你过河——等天气平静或告诉老师、爸妈。",
  "Mặc áo phao, cài chặt khóa suốt chuyến đi, kể cả khi em biết bơi. Ngồi yên giữa đò: không đứng dậy, không đùa nghịch, không ngồi lên mép đò, không thò tay chân xuống nước.":
    "全程穿好救生衣并扣紧，即使你会游泳。在船中间坐稳：不站起来，不打闹，不坐在船边，不把手脚伸进水里。",
  "Đường từ cánh đồng đi vào xóm đông nhà. Biển nào báo cho người đi đường: từ đây bắt đầu khu đông dân cư?":
    "道路从田野通往房屋密集的村落。哪个标志告诉行人车辆：从这里开始是人口密集区？",
  "Biển R.420 có hình nhà cửa, cao ốc màu trắng trên nền xanh. Biển R.421 cũng hình đó nhưng có vạch chéo – là HẾT khu đông dân cư.":
    "R.420号标志是蓝底上的白色房屋、高楼图案。R.421号图案相同但有斜杠——表示人口密集区结束。",
  "Ra khỏi xóm, phía trước là đồng ruộng. Biển nào báo: hết khu đông dân cư?": "走出村落，前面是田野。哪个标志表示：人口密集区结束？",
  "Vạch chéo trên biển R.421 cho biết các quy định đi đường của khu đông dân cư đã hết hiệu lực.": "R.421号标志上的斜杠表示人口密集区的通行规定已不再适用。",
  "Đoạn đường làng hay có trâu bò được lùa qua đường. Biển nào báo trước cho người đi đường?": "这段村道常有牛被赶着过路。哪个标志提前提醒行人车辆？",
  'Biển tam giác có hình con bò là W.230 "Gia súc": đi chậm, quan sát, dừng lại để gia súc qua đường an toàn.':
    "有牛图案的三角形标志是W.230“注意牲畜”：慢行、观察，停车让牲畜安全过路。",
  "Phía trước, mặt đường đang tốt bỗng gập ghềnh, nhiều ổ gà. Biển nào báo trước?": "前方，原本平整的路面突然变得坑坑洼洼。哪个标志提前警告？",
  "W.221a vẽ hai mô lồi trên mặt đường. Đừng nhầm với W.216a: mặt đường trũng xuống – đó là đường ngầm qua suối.":
    "W.221a画的是路面上的两个凸起。不要与W.216a混淆：那是路面下凹——表示跨溪的过水路面。",
  "Phía trước là cây cầu chỉ đủ cho một xe đi. Biển nào báo trước?": "前方是一座只容一辆车通过的桥。哪个标志提前警告？",
  'W.212 "Cầu hẹp" vẽ hai mép cầu thắt lại. W.203b "Đường bị thu hẹp" chỉ báo một bên đường hẹp lại, không phải cầu.':
    "W.212“窄桥”画的是桥的两侧收窄。W.203b“道路变窄”只表示道路一侧变窄，不是桥。",
  "Đường vượt qua một con suối cạn, mùa mưa nước tràn qua mặt đường. Biển nào báo trước?": "道路跨过一条浅溪，雨季时水漫过路面。哪个标志提前警告？",
  'W.216a "Đường ngầm" vẽ mặt đường trũng xuống chỗ nước chảy qua.': "W.216a“过水路面”画的是路面在水流过的地方下凹。",
  "Đường ngầm này thường xuyên có lũ quét. Biển nào phải đặt?": "这段过水路面经常发生山洪。必须设置哪个标志？",
  "W.216b giống W.216a nhưng có thêm dấu chấm than – báo nguy cơ lũ quét.": "W.216b与W.216a相似，但多了一个感叹号——警告有山洪风险。",
  "Phía trước, đường cắt qua đường sắt có rào chắn. Biển nào báo trước?": "前方，道路与有栏木的铁路交叉。哪个标志提前警告？",
  "W.210 vẽ hàng rào chắn. W.211 vẽ đầu máy tàu – dùng khi KHÔNG có rào chắn.": "W.210画的是栏杆。W.211画的是火车头——用于没有栏木的道口。",
  "Đường cắt qua đường sắt, không có rào chắn, không có người gác. Biển nào báo trước?": "道路与铁路交叉，没有栏木，没有看守人员。哪个标志提前警告？",
  "W.211 vẽ đầu máy tàu hoả: không có rào chắn, em phải tự dừng lại nhìn hai phía.": "W.211画的是火车头：没有栏木，你必须自己停下来看两边。",
  "Con phố này chỉ dành cho người đi bộ, xe cơ giới không được đi vào. Biển nào đặt ở đầu phố?": "这条街只供行人通行，机动车不得驶入。街口设置哪个标志？",
  "R.305 là biển hiệu lệnh tròn nền xanh: đường DÀNH CHO người đi bộ. P.112 cùng hình người nhưng là biển CẤM người đi bộ.":
    "R.305是蓝底圆形指示标志：行人专用道。P.112图案同样是人，但是禁止行人通行的标志。",
  "Lối lên cầu này không cho xe đạp đi qua. Biển nào đặt ở đầu lối lên?": "这座桥的引道不允许自行车通过。引道口设置哪个标志？",
  "P.110a: vòng đỏ, vạch chéo đỏ, hình xe đạp – cấm xe đạp. Người dắt xe đạp thì không bị cấm.":
    "P.110a：红圈、红色斜杠、自行车图案——禁止自行车。推着自行车步行的人不受禁止。",
  "Từ ngõ nhỏ bên phải hay có học sinh đạp xe đi ra đường lớn. Biển nào báo trước cho tài xế?": "常有学生从右边的小巷骑车驶上大路。哪个标志提前提醒司机？",
  "W.226 là biển tam giác cảnh báo có người đi xe đạp cắt ngang – tài xế phải chú ý. P.110a lại là biển cấm xe đạp.":
    "W.226是三角形警告标志，表示有骑自行车的人横穿——司机必须注意。P.110a则是禁止自行车的标志。",
  "Sắp tới ngã tư có đèn tín hiệu, nhưng đèn bị cây che khó nhìn. Biển nào báo trước?":
    "即将到达有信号灯的十字路口，但信号灯被树挡住难以看清。哪个标志提前警告？",
  'W.209 "Giao nhau có tín hiệu đèn" vẽ cột đèn ba màu.': "W.209“有信号灯的交叉口”画的是三色信号灯柱。",
  "Ngoài phố, sắp tới ngã tư hai đường cùng cấp, không đường nào ưu tiên, không có đèn. Biển nào báo trước?":
    "街上即将到达两条同级道路的十字路口，没有优先道路，也没有信号灯。哪个标志提前警告？",
  "W.205a vẽ dấu cộng – nơi đường giao nhau cùng cấp. I.401 lại báo đường em đang đi được ưu tiên.":
    "W.205a画的是加号——同级道路交叉口。I.401则表示你所在的道路享有优先权。",
  "Mọi xe phải dừng hẳn trước vạch rồi mới được đi tiếp. Biển nào?": "所有车辆必须在停车线前完全停下后才能继续行驶。是哪个标志？",
  'R.122 "Dừng lại" hình bát giác đỏ, chữ STOP: buộc mọi xe dừng lại trước biển hoặc trước vạch.':
    "R.122“停车”是红色八角形，写着STOP：所有车辆必须在标志或停车线前停车。",
  "Phía trước là nút giao có đảo tròn ở giữa. Biển nào BÁO TRƯỚC cho người đi đường?": "前方是中间有圆形岛的路口。哪个标志是提前警告行人车辆的？",
  "W.206 là biển tam giác (báo trước). R.303 cùng hình mũi tên vòng nhưng là biển tròn xanh – lệnh bắt buộc chạy vòng, đặt ngay tại nút giao.":
    "W.206是三角形标志（提前警告）。R.303同样是环形箭头，但是蓝色圆形标志——强制环行的指令，设在路口处。",
  "Ngay tại nút giao: biển nào BẮT BUỘC xe muốn chuyển hướng phải chạy vòng quanh đảo?": "就在路口处：哪个标志强制要转向的车辆绕岛行驶？",
  "Biển tròn nền xanh là biển hiệu lệnh – bắt buộc làm theo. R.303: chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "蓝底圆形标志是指示标志——必须遵守。R.303：按箭头方向绕安全岛行驶。",
  "Phía trước có người và máy móc đang sửa mặt đường. Biển nào báo trước?": "前方有人员和机械正在修路。哪个标志提前警告？",
  'W.227 "Công trường" vẽ người cầm xẻng bên đống vật liệu: giảm tốc, không gây nguy hiểm cho người và máy đang làm việc.':
    "W.227“施工”画的是一个人拿着铁锹站在材料堆旁：减速，不危及正在作业的人员和机械。",
  "Rào thi công chắn phía bên trái, xe phải đi vòng sang bên phải rào. Biển nào đặt trước rào?":
    "施工围挡挡住左侧，车辆必须从围挡右侧绕行。围挡前设置哪个标志？",
  "R.302a: mũi tên chéo xuống bên phải – đi vòng chướng ngại vật sang phải. R.301d chỉ được rẽ phải ở nơi giao nhau, không phải đi vòng rào.":
    "R.302a：向右下方的斜箭头——从右侧绕过障碍物。R.301d是在路口只准右转，不是绕过围挡。",
  "Chỗ xe buýt dừng đón trả khách. Biển nào chỉ dẫn chỗ này?": "公交车停车上下客的地方。哪个标志指示这个地方？",
  'I.434a là biển chỉ dẫn (nền xanh, hình chữ nhật), có hình xe buýt và chữ "Bến xe buýt".':
    "I.434a是指示标志（蓝底、长方形），有公交车图案和“Bến xe buýt”（公交车站）字样。",
  "Biển nào đặt TRƯỚC để báo cho tài xế: sắp tới chỗ người đi bộ cắt ngang?": "哪个标志设在前方，提前告诉司机：即将到达行人横穿处？",
  "W.224 là biển tam giác cảnh báo: các xe phải giảm tốc độ, nhường người đi bộ. I.423a cùng hình người trên vạch nhưng đặt ngay tại vị trí sang ngang.":
    "W.224是三角形警告标志：车辆必须减速，让行人先行。I.423a同样是人走在斑马线上的图案，但设在横过的位置。",
  "Biển nào đặt NGAY TẠI chỗ người đi bộ sang ngang để chỉ dẫn vị trí này?": "哪个标志设在行人横过的位置上，用来指示这个位置？",
  "I.423a là biển chỉ dẫn nền xanh, trong có tam giác trắng hình người đi trên vạch: chỉ vị trí người đi bộ sang ngang.":
    "I.423a是蓝底指示标志，里面有白色三角形，画着人走在斑马线上：指示行人横过的位置。",
  "Đường rộng, xe chạy nhanh, có cầu vượt cho người đi bộ. Biển nào chỉ dẫn em lên cầu vượt?": "道路宽，车速快，有人行天桥。哪个标志指引你上天桥？",
  "I.424a vẽ người đi LÊN bậc thang – cầu vượt. I.424c vẽ người đi XUỐNG – hầm chui.": "I.424a画的是人走上台阶——天桥。I.424c画的是人走下去——地道。",
  "Có hầm chui dưới đường cho người đi bộ. Biển nào chỉ dẫn lối xuống hầm?": "道路下有人行地道。哪个标志指引地道入口？",
  "I.424c: hầm chui qua đường cho người đi bộ.": "I.424c：人行地道。",
  "Lối lên cầu này chỉ cho xe chạy, cấm người đi bộ qua lại. Biển nào?": "这座桥的引道只供车辆行驶，禁止行人通行。是哪个标志？",
  'P.112 "Cấm người đi bộ": vòng đỏ, vạch chéo đỏ trên hình người. R.305 cùng hình người nhưng nền xanh – đường DÀNH CHO người đi bộ.':
    "P.112“禁止行人通行”：红圈，人形图案上有红色斜杠。R.305同样是人形，但是蓝底——行人专用道。",
  "Sắp tới cổng trường, học sinh hay đi ngang qua đường. Biển nào nhắc tài xế đi chậm, cẩn thận?":
    "即将到达学校门口，学生常横过马路。哪个标志提醒司机慢行、小心？",
  'W.225 "Trẻ em" vẽ hai em nhỏ đang chạy: đi chậm và thận trọng vì trẻ em có thể xuất hiện bất ngờ.':
    "W.225“注意儿童”画的是两个奔跑的孩子：慢行并小心，因为儿童可能突然出现。",
  "Phía trước đường ngoặt gấp sang bên trái, khuất tầm nhìn. Biển nào báo trước?": "前方道路向左急转，视线受阻。哪个标志提前警告？",
  "W.201a: chỗ ngoặt nguy hiểm vòng bên TRÁI. W.201b vòng bên phải. P.123a là biển cấm rẽ trái – không liên quan.":
    "W.201a：向左急弯。W.201b是向右急弯。P.123a是禁止左转标志——无关。",
  "Phía trước là đoạn xuống dốc dài, nguy hiểm. Biển nào báo trước?": "前方是一段漫长危险的下坡。哪个标志提前警告？",
  'W.219 "Dốc xuống nguy hiểm": mặt dốc thấp dần từ trái sang phải. W.220 ngược lại – dốc lên.': "W.219“危险下坡”：坡面从左向右逐渐降低。W.220正好相反——上坡。",
  "Phía trước là đoạn lên dốc cao, nguy hiểm. Biển nào báo trước?": "前方是一段又高又危险的上坡。哪个标志提前警告？",
  'W.220 "Dốc lên nguy hiểm": mặt dốc cao dần về phía trước.': "W.220“危险上坡”：坡面向前逐渐升高。",
  "Vách núi bên đường hay sạt lở đất đá sau mưa. Biển nào báo trước?": "路边的山壁雨后常有土石坍塌。哪个标志提前警告？",
  'W.228a "Đá lở" vẽ đất đá rơi từ vách núi: không dừng, không đỗ xe ở khu vực này sau mưa lớn.':
    "W.228a“注意落石”画的是土石从山壁落下：大雨后不要在此区域停车。",
  "Trời mưa phùn, đoạn đèo này mặt đường rất trơn. Biển nào báo trước?": "下毛毛雨时，这段山路路面很滑。哪个标志提前警告？",
  'W.222a "Đường trơn" vẽ xe trượt với hai vệt bánh ngoằn ngoèo: giảm tốc độ, thận trọng.': "W.222a“路滑”画的是一辆打滑的车和两道弯曲的车轮痕迹：减速，小心。",
  "Đường dẫn xuống bến phà sang sông. Biển nào báo trước?": "道路通往过河的渡口。哪个标志提前警告？",
  'W.217 "Bến phà" vẽ ô tô trên phà, dưới là sóng nước: người tham gia giao thông phải tuân theo nội quy bến phà.':
    "W.217“渡口”画的是渡轮上的汽车，下面是水波：交通参与者必须遵守渡口规定。",
  "Đường dẫn xuống bến dốc và dài, xe dễ trôi về phía mép nước. Biển nào báo trước?": "通往码头的路又陡又长，车辆容易溜向水边。哪个标志提前警告？",
  'W.219 "Dốc xuống nguy hiểm" vẽ dốc đi xuống từ trái sang phải. W.220 vẽ ngược lại là dốc LÊN. Xuống dốc ra bến: bóp phanh đều, đi chậm, không thả trôi.':
    "W.219“危险下坡”画的是从左向右下降的坡。W.220画的正好相反，是上坡。下坡去码头：均匀刹车，慢行，不要溜车。",
  "Cầu dẫn xuống phà hẹp, chỉ một xe đi được. Biển nào bắt em dừng lại nhường xe đang đi ngược chiều lên bến?":
    "通往渡轮的引桥很窄，只能过一辆车。哪个标志要求你停下，让对向驶上岸的车辆先行？",
  "P.132 là biển tròn viền đỏ, có hai mũi tên ngược chiều: em phải dừng lại nhường xe đi ngược chiều. I.406 cũng hai mũi tên nhưng là biển vuông nền xanh – ngược lại, chiều của em được ưu tiên đi trước.":
    "P.132是红边圆形标志，有两个相反方向的箭头：你必须停车让对向车辆先行。I.406也有两个箭头，但是蓝底方形标志——正好相反，你的方向优先通行。",
  "Sát bến phà, đường phải luôn thông thoáng cho xe lên xuống phà. Biển nào cấm cả dừng xe lẫn đỗ xe?":
    "紧挨渡口的道路必须始终畅通，便于车辆上下渡轮。哪个标志同时禁止停车和泊车？",
  "P.130 có HAI vạch chéo đỏ: cấm cả dừng lẫn đỗ. P.131a chỉ có MỘT vạch chéo: cấm đỗ, nhưng vẫn được dừng chốc lát.":
    "P.130有两条红色斜杠：既禁止停车也禁止泊车。P.131a只有一条斜杠：禁止泊车，但可以短暂停车。",
  "Em đang ngồi trên đò giữa sông. Báo hiệu nào trên bờ báo cho tàu thuyền: phía trước có bến khách ngang sông?":
    "你正坐在河中央的渡船上。岸上哪个信号告诉船舶：前方有横江客运码头？",
  "Báo hiệu đường thủy C4.6 nền xanh lam, vẽ con phà màu trắng trên dải nước: tàu thuyền đi qua phải thận trọng. Biển này khác biển W.217 tam giác vàng ở đường bộ.":
    "航道信号C4.6为蓝底，画有水面上的白色渡轮：过往船舶必须谨慎。它与公路上黄色三角形的W.217标志不同。",
  "Gần bến đò nước sâu, tàu thuyền qua lại liên tục. Báo hiệu nào cấm mọi hình thức bơi lội?": "渡船码头附近水很深，船只往来不断。哪个信号禁止任何形式的游泳？",
  "C1.15 vẽ người bơi trên sóng nước, có viền và gạch chéo đỏ: cấm bơi lội. Thấy báo hiệu này, em tuyệt đối không xuống tắm, bơi, kể cả khi đi cùng bạn bè.":
    "C1.15画的是在水波中游泳的人，有红边和红色斜杠：禁止游泳。看到这个信号，你绝对不要下水洗澡、游泳，即使和朋友一起也不行。",
  "Đò nhỏ đang đón khách ở bến. Báo hiệu nào bắt tàu thuyền chạy qua phải hạn chế tạo sóng?": "小渡船正在码头接客。哪个信号要求过往船舶限制兴波？",
  "C1.6 vẽ hai làn sóng: người lái tàu phải điều khiển để hạn chế tạo sóng, không gây nguy hiểm cho đò nhỏ và người đang lên xuống bến.":
    "C1.6画的是两道波浪：驾驶船舶的人必须控制以减少兴波，不危及小渡船和正在上下码头的人。",
  "Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15)": "《道路法》第35/2024/QH15号（第8条按第118/2025/QH15号法律修订）",
  "Đường thôn là đường trong khu vực thôn; đường trục nối thôn với khu vực sản xuất nông nghiệp, lâm nghiệp và cơ sở sản xuất, kinh doanh khác trên địa bàn thôn;":
    "村道是村域内的道路；连接村庄与本村农业、林业生产区域及其他生产经营场所的干道；",
  "Đường đô thị là đường trong phạm vi địa giới hành chính nội thành, nội thị, bao gồm: đường cao tốc đô thị, đường phố, đường ngõ, ngách, kiệt, hẻm trong đô thị;":
    "城市道路是城区、镇区行政区域范围内的道路，包括：城市高速公路、街道以及城市里的巷、弄、胡同；",
  "Luật Đường bộ số 35/2024/QH15": "《道路法》第35/2024/QH15号",
  "Đối với trường hợp quy định tại khoản 2 Điều này, trong quá trình thi công, tổ chức, cá nhân thi công trên đường bộ đang khai thác thực hiện đầy đủ quy định trong giấy phép thi công; phải bố trí người cảnh báo, hướng dẫn giao thông, bố trí báo hiệu, rào chắn tạm thời tại nơi thi công và thực hiện các biện pháp bảo đảm giao thông, bảo vệ môi trường và các nội dung khác; người tham gia các hoạt động thi công, bảo trì trên đường bộ đang khai thác phải mặc trang phục bảo hộ lao động có báo hiệu an toàn; máy móc thi công phải lắp thiết bị cảnh báo trên phương tiện.":
    "对于本条第2款规定的情形，在施工过程中，在运营道路上施工的组织、个人应全面执行施工许可证的规定；必须安排人员警示、引导交通，在施工处设置临时标志、围挡，并采取保障交通、保护环境等措施；参加运营道路施工、养护活动的人员必须穿着带有安全标志的劳动防护服；施工机械必须在车上安装警示装置。",
  "Luật Đường sắt số 95/2025/QH15": "《铁路法》第95/2025/QH15号",
  "Lấn, chiếm hành lang an toàn giao thông đường sắt, phạm vi bảo vệ công trình đường sắt; tự mở lối đi qua đường sắt khi chưa được cơ quan có thẩm quyền cho phép.":
    "侵占铁路交通安全走廊、铁路工程保护范围；未经主管机关许可擅自开辟穿越铁路的通道。",
  "Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026)": "《内河交通法》（2026年3月23日第56/VBHN-VPQH号合并文本）",
  "Sức chở người của phương tiện là số lượng người tối đa được phép chở trên phương tiện, trừ thuyền viên, người lái phương tiện và trẻ em dưới một tuổi.":
    "船舶的载客量是船舶上允许搭载的最大人数，不包括船员、驾驶人和一岁以下儿童。",
  "Bến thủy nội địa là công trình độc lập có quy mô nhỏ, gồm vùng đất và vùng nước trước bến để phương tiện neo đậu, xếp dỡ hàng hóa, đón trả hành khách và thực hiện dịch vụ hỗ trợ khác. Bến thủy nội địa gồm bến hàng hóa, bến hành khách, bến tổng hợp, bến khách ngang sông, bến chuyên dùng.":
    "内河码头是规模较小的独立工程，包括码头前的陆域和水域，供船舶锚泊、装卸货物、上下旅客及提供其他辅助服务。内河码头包括货运码头、客运码头、综合码头、横江客运码头、专用码头。",
  "Chở hàng hóa độc hại, dễ cháy, dễ nổ, động vật lớn chung với hành khách; chở quá sức chở người của phương tiện hoặc quá vạch dấu mớn nước an toàn.":
    "将有毒、易燃、易爆货物、大型动物与旅客混装；超过船舶载客量或超过安全吃水线标志载运。",
  "Thân phương tiện phải chắc chắn, không bị rò nước vào bên trong; phương tiện phải thắp một đèn có ánh sáng trắng ở nơi dễ nhìn nếu hoạt động vào ban đêm; phương tiện chở người phải có đủ chỗ cho người ngồi cân bằng trên phương tiện và có đủ áo phao hoặc dụng cụ cứu sinh cho số người được phép chở trên phương tiện;":
    "船体必须坚固，不漏水；夜间航行的船舶必须在显眼处点亮一盏白光灯；载人船舶必须有足够座位让人在船上平衡就座，并为核定载客人数配足救生衣或救生设备；",
  "Khi có giông, bão không được cho phương tiện rời cảng, bến, nếu phương tiện đang hành trình thì phải tìm nơi trú ẩn an toàn.":
    "有雷暴、风暴时，不得让船舶离开港口、码头；船舶正在航行的，必须寻找安全的避风处。",
  "Có đủ dụng cụ cứu sinh còn hạn sử dụng và bố trí đúng nơi quy định;": "配备足够且在有效期内的救生设备，并放置在规定位置；",
  "Hướng dẫn hành khách lên, xuống; sắp xếp hàng hóa, hành lý; hướng dẫn hành khách ngồi bảo đảm ổn định phương tiện;":
    "引导旅客上下船；安排货物、行李；引导旅客就座以确保船舶稳定；",
  "Chỉ được cho phương tiện rời bến khi hành khách đã ngồi ổn định, hàng hóa, hành lý, xe máy, xe đạp đã xếp gọn gàng và sau khi đã kiểm tra phương tiện không chìm quá vạch dấu mớn nước an toàn;":
    "只有在旅客坐稳，货物、行李、摩托车、自行车摆放整齐，并检查船舶吃水未超过安全吃水线标志后，才能让船舶离开码头；",
  "Không chở người quá sức chở người của phương tiện, chở hàng hóa quá trọng tải quy định.": "不得超过船舶载客量载人，不得超过规定载重载货。",
  "Hành khách phải tuyệt đối tuân theo sự hướng dẫn của thuyền trưởng, người lái phương tiện.": "旅客必须绝对服从船长、船舶驾驶人的指引。",
  "Có mặt tại nơi xuất phát đúng thời gian đã thoả thuận; chấp hành nội quy vận chuyển và hướng dẫn về an toàn của thuyền trưởng hoặc người lái phương tiện;":
    "按约定时间到达出发地点；遵守运输规章以及船长或船舶驾驶人的安全指引；",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}款",
  "điểm {x}": "第{x}点",
  "Ghép biển báo · {n} loại đường": "匹配标志 · {n}种道路",
  "Con đường đến trường": "上学路上",
  "Mỗi trạm là một đoạn đường em hay đi qua: nhận ra đó là loại đường gì, biết cách đi an toàn, rồi ghép đúng biển báo vào cảnh.":
    "每一站都是你常走的一段路：认出是什么道路，学会安全通行，再把正确的标志放到画面中。",
  "Chọn tuyến giống đường em đi học": "选择和你上学路相似的路线",
  "Trạm {n}": "第{n}站",
  "Đã hoàn thành": "已完成",
  "Tới trường an toàn!": "安全到校！",
  "Tất cả {n} loại đường": "全部{n}种道路",
  "Cảnh minh hoạ: {ten}": "示意图：{ten}",
  "Nguồn và giới hạn": "来源与局限",
  "Tên, ý nghĩa biển báo theo QCVN 41:2024/BGTVT; cách đi an toàn trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ 2024, Luật Đường bộ 2024 (Điều 8 đã sửa đổi năm 2025) và Luật Đường sắt 2025. Cảnh vẽ là minh hoạ, không theo tỉ lệ thật. Nội dung đang chờ thầy cô đối chiếu.":
    "标志名称、含义依据QCVN 41:2024/BGTVT；安全通行方法逐字引自2024年《道路交通秩序与安全法》、2024年《道路法》（第8条于2025年修订）和2025年《铁路法》（译文仅供参考）。画面为示意，不按实际比例。内容正等待老师核对。",
  "1. Nhận diện": "1. 认识道路",
  "2. Đi an toàn": "2. 安全通行",
  "3. Ghép biển": "3. 匹配标志",
  "Lời khuyên an toàn (không trích điều luật)": "安全建议（未引用法条）",
  "Báo hiệu số {so} “{ten}”": "信号{so}“{ten}”",
  "Biển số {so} “{ten}”": "标志{so}“{ten}”",
  "Báo hiệu đường thủy nội địa – {nguon}": "内河航道信号——{nguon}",
  "Em ghép đúng {dung}/{tong} biển (mức Dễ).": "你匹配对了{dung}/{tong}个标志（简单级）。",
  "Em ghép đúng {dung}/{tong} biển (mức Khó).": "你匹配对了{dung}/{tong}个标志（困难级）。",
  "Chơi lại": "再玩一次",
  "Thử mức Khó": "试试困难级",
  "Mức độ": "难度",
  Dễ: "简单",
  Khó: "困难",
  "Đúng {n} biển": "答对{n}个",
  "Mức Dễ: các biển cùng hình dạng – nhìn kỹ hình vẽ bên trong.": "简单级：标志形状相同——仔细看里面的图案。",
  "Mức Khó: biển tròn, tam giác, vuông xen kẽ, hình vẽ gần giống – phải hiểu ý nghĩa từng loại biển.":
    "困难级：圆形、三角形、方形标志混在一起，图案相近——必须理解每类标志的含义。",
  "Phương án biển {n}": "标志选项{n}",
  "Xác nhận biển này": "确认这个标志",
  "Bấm một biển để gắn thử lên trụ trong tranh, ưng rồi bấm “Xác nhận”.": "点一个标志，先试着挂到画中的杆子上，满意后点“确认”。",
  "Đúng rồi!": "答对了！",
  "Chưa đúng.": "不对。",
  "Biển em chọn có nghĩa khác:": "你选的标志意思不同：",
  "Câu tiếp": "下一题",
  "Xem kết quả": "查看结果",
  "Con đường đến trường · Trạm {so}/{tong}": "上学路上 · 第{so}/{tong}站",
  "Bản đồ các trạm": "站点地图",
  "Các bước": "步骤",
  "Đây là đường gì?": "这是什么道路？",
  "Tiếp: Đi an toàn": "下一步：安全通行",
  "Đi qua đoạn đường này thế nào cho an toàn?": "怎样安全通过这段路？",
  "Còn chờ văn bản": "尚待文件",
  "Tiếp: Ghép biển": "下一步：匹配标志",
  "Ghép đúng biển vào cột “?”": "把正确的标志放到“?”杆上",
  "Chưa có câu hỏi": "暂无题目",
  "Trạm này đang được thầy cô soạn câu ghép biển – em xem trạm khác nhé.": "老师们正在为这一站编写标志匹配题——先看看其他站吧。",
  "Trạm tiếp:": "下一站：",
  "{nguon} – báo hiệu số {so} “{ten}”": "{nguon}——信号{so}“{ten}”",
  "{nguon} – biển số {so} “{ten}”": "{nguon}——标志{so}“{ten}”",
};
export default dict;
