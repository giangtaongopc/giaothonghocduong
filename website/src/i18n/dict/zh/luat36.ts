// Từ điển Luật 36/2024/QH15 (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Đọc cả {ref} trong văn bản luật": "在法律条文中阅读{ref}全文",
  "Xe thô sơ bao gồm:": "非机动车包括：",
  "a) Xe đạp là xe có ít nhất hai bánh và vận hành do sức người thông qua bàn đạp hoặc tay quay;":
    "a) 自行车是至少有两个车轮、通过脚踏或手摇由人力驱动的车辆；",
  "Người điều khiển xe đạp, xe đạp máy chỉ được chở một người, trừ trường hợp chở thêm một trẻ em dưới 07 tuổi thì được chở tối đa hai người.":
    "自行车、助力自行车驾驶人只准搭载一人，但另搭载一名7岁以下儿童的，最多可搭载两人。",
  "b) Xe đạp máy, gồm cả xe đạp điện, là xe đạp có trợ lực từ động cơ, nguồn động lực từ động cơ bị ngắt khi người lái xe dừng đạp hoặc khi xe đạt tới tốc độ 25 km/h;":
    "b) 助力自行车（包括电动自行车）是带有电机助力的自行车，骑行人停止踩踏或车速达到25 km/h时电机动力被切断；",
  "Người điều khiển, người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "助力自行车的驾驶人和乘坐人必须佩戴符合国家技术规范的头盔，并按规定系好扣带。",
  "c) Xe xích lô;": "c) 三轮人力车（cyclo）；",
  "Xe cơ giới bao gồm:": "机动车包括：",
  "g) Xe gắn máy là xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, có vận tốc thiết kế không lớn hơn 50 km/h; nếu động cơ dẫn động là động cơ nhiệt thì dung tích làm việc hoặc dung tích tương đương không lớn hơn 50 cm3; nếu động cơ dẫn động là động cơ điện thì công suất của động cơ không lớn hơn 04 kW; xe gắn máy không bao gồm xe đạp máy;":
    "g) 轻便摩托车是由发动机驱动、设计制造用于道路行驶的两轮或三轮车辆，设计时速不超过50 km/h；以热力发动机驱动的，工作容积或等效容积不超过50 cm3；以电动机驱动的，电机功率不超过4 kW；轻便摩托车不包括助力自行车；",
  "Người lái xe, người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "两轮摩托车、三轮摩托车、轻便摩托车的驾驶人和乘坐人必须佩戴符合国家技术规范的头盔，并按规定系好扣带。",
  "e) Xe mô tô gồm: xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, trừ xe gắn máy; đối với xe ba bánh thì khối lượng bản thân không lớn hơn 400 kg;":
    "e) 摩托车包括：由发动机驱动、设计制造用于道路行驶的两轮或三轮车辆，轻便摩托车除外；三轮车的自重不超过400 kg；",
  "a) Xe ô tô gồm: xe có từ bốn bánh trở lên chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, không chạy trên đường ray, dùng để chở người, hàng hóa, kéo rơ moóc, kéo sơ mi rơ moóc hoặc được kết cấu để thực hiện chức năng, công dụng đặc biệt, có thể được nối với đường dây dẫn điện; xe ba bánh có khối lượng bản thân lớn hơn 400 kg; xe ô tô không bao gồm xe chở người bốn bánh có gắn động cơ và xe chở hàng bốn bánh có gắn động cơ;":
    "a) 汽车包括：由发动机驱动、设计制造用于道路行驶、不在轨道上运行的四轮及以上车辆，用于载人、载货、牵引挂车、牵引半挂车或具有特殊功能、用途的结构，可连接电线；自重超过400 kg的三轮车；汽车不包括装有发动机的四轮载人车和装有发动机的四轮载货车；",
  "c) Sơ mi rơ moóc là xe không có động cơ để di chuyển, được thiết kế, sản xuất để hoạt động trên đường bộ; được kéo bởi xe ô tô đầu kéo và có một phần đáng kể khối lượng toàn bộ đặt lên xe ô tô đầu kéo;":
    "c) 半挂车是没有自身行驶动力、设计制造用于道路行驶的车辆；由牵引车牵引，其总质量的相当一部分作用于牵引车上；",
  "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.":
    "优先车辆包括：消防救援警察的消防车及被调动执行灭火任务的其他力量的消防车；执行紧急任务的军队、公安和检察机关车辆；由交通警察车辆引导的车队；执行急救任务的救护车；执行任务的护堤车；依法执行救援、救助、应对自然灾害、疫情任务或在紧急状态下执行任务的车辆；送葬车队。",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:":
    "本条第2款a、b、c、d点规定的优先车辆必须依法配备优先信号。优先信号灯的颜色规定如下：",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) 消防救援警察的消防车及被调动执行灭火任务的其他力量的消防车、正在执行急救任务的救护车使用红色闪烁灯；",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "优先车辆发出信号时，道路交通参与者和车辆必须减速，靠道路右侧边缘行驶或停车让行；收费站在任何情况下都必须优先让优先车辆通过，不得阻碍。",
  "b) Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) 执行紧急任务的公安、军队、检察机关车辆和引导的交通警察车辆使用蓝红色闪烁灯；",
  "Người lái xe mô tô hai bánh, xe gắn máy chỉ được chở một người, trừ những trường hợp sau thì được chở tối đa hai người:":
    "两轮摩托车、轻便摩托车驾驶人只准搭载一人，但下列情形最多可搭载两人：",
  "c) Trẻ em dưới 12 tuổi;": "c) 12岁以下儿童；",
  "Xe cơ giới, xe máy chuyên dùng tham gia giao thông đường bộ phải đáp ứng các điều kiện sau đây:": "参加道路交通的机动车、专用机械必须满足下列条件：",
  "a) Được cấp chứng nhận đăng ký xe và gắn biển số xe theo quy định của pháp luật;": "a) 依法取得车辆登记证并安装号牌；",
  "Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:": "驾驶人、专用机械操作人的年龄规定如下：",
  "a) Người đủ 16 tuổi trở lên được điều khiển xe gắn máy;": "a) 年满16岁者可以驾驶轻便摩托车；",
  "b) Người đủ 18 tuổi trở lên được cấp giấy phép lái xe hạng A1, A, B1, B, C1, được cấp chứng chỉ bồi dưỡng kiến thức pháp luật về giao thông đường bộ để điều khiển xe máy chuyên dùng tham gia giao thông đường bộ;":
    "b) 年满18岁者可以取得A1、A、B1、B、C1类驾驶证，以及为驾驶专用机械参加道路交通而取得道路交通法律知识培训证书；",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}款",
  "điểm {x}": "第{x}点",
  "Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}": "《道路交通秩序与安全法》36/2024/QH15 – {ref}",
  "Người đi bộ phải tuân thủ các quy định sau đây:": "行人必须遵守下列规定：",
  "a) Phải đi trên vỉa hè, lề đường, đường dành riêng cho người đi bộ; trường hợp đường không có vỉa hè, lề đường, đường dành riêng cho người đi bộ thì người đi bộ phải đi sát mép đường bên phải theo chiều đi của mình;":
    "a) 必须在人行道、路肩、行人专用道上行走；道路没有人行道、路肩、行人专用道的，行人必须沿自己行进方向靠道路右侧边缘行走；",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:":
    "驾驶车辆参与道路交通的人员在下列情况下必须观察、减速或停车，以确保安全：",
  "c) Chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế;": "c) 车辆转向或视线受限；",
  "e) Khu vực có trường học, bệnh viện, bến xe, công trình công cộng tập trung đông người, khu vực đông dân cư, chợ, khu vực đang thi công trên đường bộ, hiện trường vụ tai nạn giao thông đường bộ;":
    "e) 有学校、医院、车站、人员密集的公共设施的区域，人口密集区，集市，道路施工区域，道路交通事故现场；",
  "Không được thả vật nuôi trên đường bộ.": "不得在道路上放养牲畜。",
  "g) Có vật nuôi đi trên đường hoặc chăn thả ở ven đường;": "g) 有牲畜在道路上行走或在路边放养；",
  "b) Có báo hiệu cảnh báo nguy hiểm hoặc có chướng ngại vật trên đường;": "b) 有危险警告标志或道路上有障碍物；",
  "đ) Nơi cầu, cống hẹp, đập tràn, đường ngầm, hầm chui, hầm đường bộ;": "dd) 窄桥、窄涵洞、溢流坝、过水路面、下穿通道、公路隧道处；",
  "Khi có hiệu lệnh của nhân viên gác chắn, đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "当道口看守人员发出指令、红灯闪烁、铃声响起、道路栏杆正在移动或已经关闭时，道路交通参与者必须在本方道路右侧、停车线前停车。",
  "Khi tới đường ngang không có người gác, chắn đường bộ, chuông, đèn tín hiệu, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe và quan sát hai phía, khi không có phương tiện giao thông đường sắt tới mới được đi qua.":
    "到达无人看守、无栏杆、无警铃、无信号灯的道口时，道路交通参与者必须在本方道路右侧、停车线前停车并观察两侧，确认没有铁路车辆驶来时方可通过。",
  "Người điều khiển xe thô sơ chỉ được cho xe đi hàng một, nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định; khi tham gia giao thông đường bộ trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.":
    "非机动车驾驶人只准单列行驶，有非机动车道的必须在规定车道内行驶；在前一天18时至次日6时之间参与道路交通时，必须使用车灯或在车的前后设置标志。",
  "c) Không được vượt qua dải phân cách, đu, bám vào phương tiện giao thông đường bộ đang di chuyển; khi mang, vác vật cồng kềnh phải bảo đảm an toàn và không gây trở ngại cho người và phương tiện tham gia giao thông đường bộ.":
    "c) 不得翻越隔离带，不得攀爬、扒附行驶中的道路车辆；携带、扛运笨重物品时必须确保安全，不得妨碍道路交通参与者和车辆。",
  "Tín hiệu đèn giao thông có 03 màu, gồm: màu xanh, màu vàng, màu đỏ; có hiển thị thời gian hoặc không hiển thị thời gian. Người tham gia giao thông đường bộ phải chấp hành như sau:":
    "交通信号灯有3种颜色：绿色、黄色、红色；有或没有时间显示。道路交通参与者必须遵守如下规定：",
  "c) Tín hiệu đèn màu đỏ là cấm đi.": "c) 红灯表示禁止通行。",
  "b) Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng; trường hợp đang đi trên vạch dừng hoặc đã đi qua vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp; trường hợp tín hiệu đèn màu vàng nhấp nháy, người điều khiển phương tiện tham gia giao thông đường bộ được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác;":
    "b) 黄灯时必须在停车线前停车；黄灯亮起时已在停车线上或已越过停车线的，可以继续通行；黄灯闪烁时，驾驶人可以通行，但必须观察、减速或停车，让行人、残疾人轮椅过马路或让其他车辆先行；",
  "b) Chỉ được qua đường ở những nơi có đèn tín hiệu, có vạch kẻ đường hoặc có cầu vượt, hầm dành cho người đi bộ và phải tuân thủ tín hiệu chỉ dẫn, báo hiệu đường bộ. Trường hợp không có đèn tín hiệu, vạch kẻ đường, cầu vượt, hầm dành cho người đi bộ thì phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn, khi qua đường phải có tín hiệu bằng tay;":
    "b) 只能在有信号灯、有道路标线或有人行天桥、地道的地方过马路，并须遵守指示信号和道路标志。没有信号灯、道路标线、人行天桥、地道的，必须观察来往车辆，只有在确保安全时才过马路，过马路时必须用手示意；",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "在设有环岛行驶标志的交叉口，必须让从左侧驶来的车辆先行。",
  "Tại nơi đường giao nhau không có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên phải;":
    "在没有环岛行驶标志的交叉口，必须让从右侧驶来的车辆先行；",
  "i) Điểm dừng xe, đỗ xe trên đường bộ có khách đang lên, xuống xe;": "i) 道路上有乘客正在上下车的停车点；",
  "a) Tại nơi có vạch kẻ đường hoặc báo hiệu khác dành cho người đi bộ hoặc tại nơi mà người đi bộ, xe lăn của người khuyết tật đang qua đường;":
    "a) 在有行人道路标线或其他行人标志的地方，或在行人、残疾人轮椅正在过马路的地方；",
  "d) Nơi đường bộ giao nhau cùng mức với đường bộ, đường bộ giao nhau cùng mức với đường sắt; đường hẹp, đường vòng, đường quanh co, đường đèo, dốc;":
    "d) 道路与道路平面交叉处、道路与铁路平面交叉处；窄路、弯道、曲折道路、山口路、坡道；",
  "m) Điều kiện trời mưa, gió, sương, khói, bụi, mặt đường trơn trượt, lầy lội, có nhiều đất đá, vật liệu rơi vãi ảnh hưởng đến an toàn giao thông đường bộ;":
    "m) 下雨、刮风、有雾、烟、尘的天气条件，路面湿滑、泥泞、有大量土石、散落物料影响道路交通安全时；",
  "Khi đến bến phà, cầu phao, các xe phải xếp hàng theo quy định, không làm cản trở giao thông.": "到达渡口、浮桥时，车辆必须按规定排队，不得妨碍交通。",
  "Khi qua phà, phải chấp hành quy định sau đây:": "乘渡轮过河时，必须遵守下列规定：",
  "a) Khi xe xuống phà, đang ở trên phà và khi lên bến, mọi người không được ở trên xe, trừ người lái xe, người điều khiển xe máy chuyên dùng, trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh;":
    "a) 车辆上渡轮、在渡轮上以及上岸时，任何人不得留在车上，但驾驶人、专用机械车操作人员、儿童、孕妇、年老体弱者、残疾人、病人除外；",
  "b) Khi xuống phà, xe cơ giới, xe máy chuyên dùng xuống trước, xe thô sơ, người đi bộ xuống sau; khi lên bến, người đi bộ lên trước, các phương tiện giao thông đường bộ lên sau theo hướng dẫn của người điều khiển giao thông.":
    "b) 上渡轮时，机动车、专用机械车先上，非机动车、行人后上；上岸时，行人先上，道路车辆后上，并听从交通指挥人员的指引。",
  "Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "优先车辆通过交叉路口时，无论从哪个方向驶来，均有权先于其他车辆通行，优先顺序由上至下如下：",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;":
    "a) 消防、灭火和救援警察的消防车以及被调动执行灭火任务的其他力量的消防车；",
  "b) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;":
    "b) 执行紧急任务的军队、公安、检察力量的车辆；由交通警察车辆引导的车队；",
  "c) Xe cứu thương đi làm nhiệm vụ cấp cứu;": "c) 执行急救任务的救护车；",
  "d) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;":
    "d) 执行任务的护堤车；执行救难、救援、应对自然灾害、疫情任务的车辆，或依法在紧急状态下执行任务的车辆；",
  "đ) Đoàn xe tang.": "đ) 送葬车队。",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này không bị hạn chế tốc độ; được phép đi không phụ thuộc vào tín hiệu đèn giao thông, đi vào đường ngược chiều, các đường khác có thể đi được; riêng đối với đường cao tốc, chỉ được đi ngược chiều trên làn dừng xe khẩn cấp; phải tuân theo hiệu lệnh của người điều khiển giao thông, biển báo hiệu tạm thời.":
    "本条第2款a、b、c、d点规定的优先车辆不受速度限制；可以不受交通信号灯限制通行，可以驶入逆行道路及其他可通行的道路；高速公路上只能在紧急停车道上逆行；必须服从交通指挥人员的指令和临时标志。",
  "Tại nơi đường giao nhau giữa đường không ưu tiên với đường ưu tiên hoặc giữa đường nhánh với đường chính thì xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới;":
    "在非优先道路与优先道路、或支路与主路的交叉路口，从非优先道路或支路驶来的车辆必须让行从任何方向驶来的优先道路或主路上的车辆；",
  "Khi chuyển hướng, người lái xe, người điều khiển xe máy chuyên dùng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều và chỉ chuyển hướng khi không gây trở ngại hoặc nguy hiểm cho người, phương tiện khác.":
    "转弯时，驾驶人、专用机械操作人员必须让行人、非机动车、对向来车先行，并且只有在不妨碍或危及他人、其他车辆时才能转弯。",
  "Hiệu lệnh của người điều khiển giao thông được quy định như sau:": "交通指挥人员的指令规定如下：",
  "a) Tay bên phải giơ thẳng đứng để báo hiệu cho người tham gia giao thông đường bộ ở tất cả các hướng phải dừng lại;":
    "a) 右臂垂直上举，示意所有方向的道路交通参与者必须停下；",
  "b) Hai tay hoặc một tay dang ngang để báo hiệu cho người tham gia giao thông đường bộ ở phía trước và ở phía sau người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía bên phải và bên trái người điều khiển giao thông được đi;":
    "b) 双臂或单臂侧平举，示意交通指挥人员前方和后方的道路交通参与者必须停下；交通指挥人员右侧和左侧的道路交通参与者可以通行；",
  "c) Tay bên phải giơ về phía trước để báo hiệu cho người tham gia giao thông đường bộ ở phía sau và bên phải người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía trước người điều khiển giao thông được rẽ phải; người tham gia giao thông đường bộ ở phía bên trái người điều khiển giao thông được đi tất cả các hướng; người đi bộ qua đường phải đi sau lưng người điều khiển giao thông.":
    "c) 右臂向前平伸，示意交通指挥人员后方和右侧的道路交通参与者必须停下；交通指挥人员前方的道路交通参与者可以右转；交通指挥人员左侧的道路交通参与者可以向所有方向通行；过马路的行人必须从交通指挥人员背后通过。",
  "Trên một chiều đường có vạch kẻ phân làn đường, xe thô sơ phải đi trên làn đường bên phải trong cùng, xe cơ giới, xe máy chuyên dùng đi trên làn đường bên trái.":
    "在划有车道分隔线的同向车行道上，非机动车必须在最右侧车道行驶，机动车、专用机械车辆在左侧车道行驶。",
  "Người tham gia giao thông đường bộ phải đi bên phải theo chiều đi của mình, đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ và các quy tắc giao thông đường bộ khác.":
    "道路交通参与者必须按行进方向靠右通行，在规定的车道、路面内通行，遵守道路交通信号以及其他道路交通规则。",
  "Trên đường có nhiều làn đường cho xe đi cùng chiều được phân biệt bằng vạch kẻ phân làn đường, người điều khiển phương tiện tham gia giao thông đường bộ phải cho xe đi trong một làn đường và chỉ được chuyển làn đường ở những nơi cho phép; mỗi lần chuyển làn đường chỉ được phép chuyển sang một làn đường liền kề; khi chuyển làn đường phải có tín hiệu báo trước; phải quan sát bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên mới được chuyển làn.":
    "在设有多条同向车道并以车道分隔线区分的道路上，驾驶人必须让车辆在一条车道内行驶，只能在允许的地方变更车道；每次变更车道只能变到相邻的一条车道；变更车道时必须提前发出信号；必须观察并确保与前方、后方及两侧车辆保持安全距离后方可变更车道。",
  "Khi vượt các xe phải vượt bên trái; trường hợp khi xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái hoặc khi xe chuyên dùng đang làm việc trên đường mà không thể vượt bên trái thì được vượt về bên phải.":
    "超越车辆时必须从左侧超越；前车已发出左转信号或正在左转，或专用车辆正在道路上作业而无法从左侧超越时，可以从右侧超越。",
  "Trước khi chuyển hướng, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, bảo đảm khoảng cách an toàn với xe phía sau, giảm tốc độ và có tín hiệu báo hướng rẽ hoặc có tín hiệu bằng tay theo hướng rẽ đối với xe thô sơ không có đèn báo hướng rẽ, chuyển dần sang làn gần nhất với hướng rẽ. Tín hiệu báo hướng rẽ hoặc tín hiệu bằng tay phải sử dụng liên tục trong quá trình chuyển hướng. Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "转向前，参与道路交通的车辆驾驶人必须观察，与后方车辆保持安全距离，减速并发出转向信号；没有转向灯的非机动车须按转向方向做出手势信号，并逐步驶入最靠近转向方向的车道。在转向过程中必须持续使用转向信号或手势信号。只有在确保安全、不妨碍他人和其他车辆时，方可转向。",
  "Không được vượt xe trong trường hợp sau đây:": "在下列情形下不得超车：",
  "g) Khi gặp xe ưu tiên;": "g) 遇到优先车辆时；",
  "Khi lùi xe, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi xe khi bảo đảm an toàn.":
    "倒车时，驾驶人必须观察车辆两侧和后方，发出倒车信号，并且只有在确保安全时才可倒车。",
  "Không được lùi xe ở đường một chiều, khu vực cấm dừng, trên phần đường dành cho người đi bộ qua đường, nơi đường bộ giao nhau, đường bộ giao nhau cùng mức với đường sắt, nơi tầm nhìn bị che khuất, trong hầm đường bộ, trên đường cao tốc.":
    "禁止在单行道、禁止停车区域、人行横道上、道路交叉口、道路与铁路平面交叉处、视线受遮挡的地方、公路隧道内和高速公路上倒车。",
  "k) Gặp xe vận chuyển hàng siêu trường, siêu trọng, hàng hóa nguy hiểm; đoàn người đi bộ;": "k) 遇到运输超限、超重货物或危险货物的车辆；遇到成群的行人时；",
  "Xe ô tô vận chuyển hàng hoá nguy hiểm phải dán biểu trưng nhận diện hàng hóa nguy hiểm; lắp đèn, tín hiệu cảnh báo.":
    "运输危险货物的汽车必须粘贴危险货物识别标志，并安装警示灯和警示信号。",
  "Xe ô tô kinh doanh vận tải chở trẻ em mầm non, học sinh phải đáp ứng các yêu cầu sau đây:": "经营性运输汽车接送幼儿和学生必须满足下列要求：",
  "a) Bảo đảm các điều kiện quy định tại khoản 1 và khoản 2 Điều 35 của Luật này; có thiết bị ghi nhận hình ảnh trẻ em mầm non, học sinh và thiết bị có chức năng cảnh báo, chống bỏ quên trẻ em trên xe; có niên hạn sử dụng không quá 20 năm; có màu sơn theo quy định của Chính phủ;":
    "a) 确保符合本法第 35 条第 1 款和第 2 款规定的条件；配备记录幼儿、学生影像的设备以及具有提醒、防止儿童被遗忘在车内功能的设备；使用年限不超过 20 年；车身颜色符合政府规定；",
  "Các trường hợp nhường đường khi tránh nhau bao gồm:": "会车时让行的情形包括：",
  "c) Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.": "c) 前方有障碍物的车辆必须让前方无障碍物的车辆先行。",
  "h) Tránh xe đi ngược chiều hoặc khi cho xe đi phía sau vượt; khi có tín hiệu xin đường, tín hiệu khẩn cấp của xe đi cùng chiều phía trước;":
    "h) 避让对向来车或让后车超车时；同向前车发出变道信号、紧急信号时；",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải bảo đảm tốc độ phù hợp điều kiện của cầu, đường, mật độ giao thông, địa hình, thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "驾驶人必须根据桥梁和道路状况、交通密度、地形、天气及其他影响因素保持适当的速度，以确保安全。",
  "Trước khi mở cửa xe, người mở cửa phải quan sát phía trước, phía sau và bên phía mở cửa xe, khi thấy an toàn mới được mở cửa xe, ra khỏi xe; không để cửa xe mở nếu không bảo đảm an toàn.":
    "开车门前，开门人必须观察前方、后方和开门一侧，确认安全后方可开门、下车；不安全时不得让车门敞开。",
  "Trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ được quy định như sau:":
    "儿童、孕妇、年老体弱者、残疾人、丧失民事行为能力的人参与道路交通，规定如下：",
  "a) Trẻ em dưới 07 tuổi khi đi qua đường phải có người lớn dẫn dắt;": "a) 7 岁以下儿童过马路时必须有成年人带领；",
  "Người lái xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy không được thực hiện các hành vi sau đây:":
    "两轮摩托车、三轮摩托车、轻便摩托车驾驶人不得有下列行为：",
  "a) Đi xe dàn hàng ngang;": "a) 并排行驶；",
  "c) Đường cong có tầm nhìn bị hạn chế;": "c) 视线受限的弯道；",
  "Trên đường không phân chia thành hai chiều xe chạy riêng biệt, hai xe đi ngược chiều tránh nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "在未分隔为两个独立行驶方向的道路上，两车对向会车时，驾驶人必须减速，并按本方向靠右行驶。",
  "Báo hiệu của biển báo hiệu đường bộ được quy định như sau:": "道路标志的含义规定如下：",
  "a) Biển báo cấm để biểu thị các điều cấm;": "a) 禁令标志表示禁止事项；",
  "Đua xe, tổ chức đua xe, xúi giục, giúp sức, cổ vũ đua xe trái phép; điều khiển phương tiện tham gia giao thông đường bộ lạng lách, đánh võng, rú ga liên tục.":
    "非法飙车、组织、教唆、协助、助威非法飙车；驾驶车辆参与道路交通时蛇行穿插、左右摇摆、持续轰油门。",
  "Người điều khiển xe đạp, xe đạp máy không được thực hiện các hành vi quy định tại khoản 3 Điều 33 của Luật này; người được chở trên xe đạp, xe đạp máy khi tham gia giao thông đường bộ không được thực hiện các hành vi quy định tại khoản 4 Điều 33 của Luật này.":
    "自行车、助力自行车驾驶人不得有本法第 33 条第 3 款规定的行为；乘坐自行车、助力自行车参与道路交通的人不得有本法第 33 条第 4 款规定的行为。",
  "b) Đi xe vào phần đường dành cho người đi bộ và phương tiện khác;": "b) 驶入供行人和其他车辆使用的道路部分；",
  "Người lái xe, người điều khiển xe máy chuyên dùng tham gia giao thông đường bộ phải bật đèn chiếu sáng phía trước trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau hoặc khi có sương mù, khói, bụi, trời mưa, thời tiết xấu làm hạn chế tầm nhìn.":
    "驾驶人、专用机械操作人员参与道路交通时，必须在 18 时至次日 6 时期间，或遇雾、烟、尘、雨及其他影响视线的恶劣天气时开启前照灯。",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải tắt đèn chiếu xa, bật đèn chiếu gần trong các trường hợp sau đây:":
    "驾驶人、专用机械操作人员在下列情形下必须关闭远光灯、开启近光灯：",
  "a) Khi gặp người đi bộ qua đường;": "a) 遇到行人过马路时；",
  "Khi đến gần đường giao nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ và nhường đường theo quy định sau đây:":
    "接近交叉口时，参与道路交通的车辆驾驶人必须观察、减速，并按照下列规定让行：",
  "đoạn mở đầu": "引言部分",
  "Người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy khi tham gia giao thông đường bộ không được thực hiện các hành vi sau đây:":
    "两轮摩托车、三轮摩托车、轻便摩托车上的乘坐人员参与道路交通时不得有下列行为：",
  "a) Mang, vác vật cồng kềnh;": "a) 携带、扛着体积庞大的物品；",
  "b) Sử dụng ô;": "b) 打伞；",
  "c) Bám, kéo hoặc đẩy các phương tiện khác;": "c) 攀扶、拖拉或推动其他车辆；",
  "d) Đứng trên yên, giá đèo hàng hoặc ngồi trên tay lái;": "d) 站在座椅、货架上或坐在车把上；",
  "đ) Hành vi khác gây mất trật tự, an toàn giao thông đường bộ.": "đ) 其他扰乱道路交通秩序和安全的行为。",
  "Xe xin vượt chỉ được vượt khi không có chướng ngại vật phía trước, không có xe chạy ngược chiều trong đoạn đường định vượt, xe chạy trước không có tín hiệu vượt xe khác, đã có tín hiệu rẽ phải và tránh về bên phải.":
    "请求超车的车辆只有在前方没有障碍物、在拟超车路段没有对向来车、前车没有发出超越其他车辆的信号、前车已发出右转信号并向右避让时，才可以超车。",
  // Thoát Điểm Mù: căn cứ pháp luật
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "《道路交通秩序与安全法》第36/2024/QH15号",
  "Quy tắc chung": "一般规则",
  "Chấp hành báo hiệu đường bộ": "遵守道路信号",
  "Người tham gia giao thông đường bộ phải chấp hành báo hiệu đường bộ theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "道路交通参与者必须按照以下从上到下的优先顺序遵守道路信号：",
  "a) Hiệu lệnh của người điều khiển giao thông;": "a) 交通指挥人员的指令；",
  "c) Biển báo hiệu đường bộ;": "c) 道路标志；",
  "d) Vạch kẻ đường và các dấu hiệu khác trên mặt đường;": "d) 道路标线和路面上的其他标记；",
  "Chấp hành quy định về tốc độ và khoảng cách giữa các xe": "遵守车速和车辆间距规定",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải chấp hành quy định về tốc độ, khoảng cách an toàn tối thiểu với xe phía trước cùng làn đường hoặc phần đường.":
    "机动车驾驶人、专用机械操作人必须遵守车速规定，以及与同一车道或同一部分道路前车之间的最小安全距离规定。",
  "Sử dụng làn đường": "使用车道",
  "Vượt xe và nhường đường cho xe xin vượt": "超车和给请求超车的车辆让路",
  "Xe xin vượt phải có báo hiệu nhấp nháy bằng đèn chiếu sáng phía trước hoặc còi, trừ loại xe thô sơ không có đèn chiếu sáng và còi, khi vượt xe phải có tín hiệu báo hướng chuyển, tín hiệu báo hướng chuyển được sử dụng, bảo đảm khoảng cách an toàn với xe phía trước và phía sau trong suốt quá trình vượt xe; trong đô thị và khu đông dân cư trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau chỉ được báo hiệu xin vượt bằng đèn.":
    "请求超车的车辆必须用前照灯闪烁或鸣喇叭示意，没有前照灯和喇叭的非机动车除外；超车时必须使用转向信号，并在整个超车过程中与前后车辆保持安全距离；在城市和居民密集区，前一天22时至次日05时只能用灯光请求超车。",
  "a) Khi không bảo đảm các điều kiện quy định tại khoản 3 Điều này;": "a) 不符合本条第3款规定的条件时；",
  "b) Trên cầu hẹp có một làn đường;": "b) 在只有一条车道的窄桥上；",
  "d) Trên đường hai chiều tại khu vực đỉnh dốc có tầm nhìn bị hạn chế;": "d) 在坡顶区域视线受限的双向道路上；",
  "đ) Nơi đường giao nhau, đường bộ giao nhau cùng mức với đường sắt;": "đ) 在道路交叉口、道路与铁路平面交叉处；",
  "e) Khi điều kiện thời tiết hoặc đường không bảo đảm an toàn cho việc vượt;": "e) 天气或道路条件不能保证超车安全时；",
  "k) Trong hầm đường bộ.": "k) 在道路隧道内。",
  "Chuyển hướng xe": "车辆转向",
  "Lùi xe": "倒车",
  "Tránh xe đi ngược chiều": "避让对向车辆",
  "a) Nơi đường hẹp chỉ đủ cho một xe chạy và có chỗ tránh xe thì xe nào ở gần chỗ tránh hơn phải vào vị trí tránh, nhường đường cho xe đi ngược chiều;":
    "a) 在只够一辆车通行且有避让处的狭窄道路上，离避让处较近的车辆必须进入避让位置，让对向车辆先行；",
  "Dừng xe, đỗ xe": "停车、停放车辆",
  "Người điều khiển phương tiện tham gia giao thông đường bộ khi dừng xe, đỗ xe trên đường phải thực hiện các quy định sau đây:":
    "道路车辆驾驶人在道路上停车、停放车辆时必须遵守以下规定：",
  "a) Có tín hiệu báo cho người điều khiển phương tiện tham gia giao thông đường bộ khác biết khi ra, vào vị trí dừng xe, đỗ xe;":
    "a) 驶入、驶出停车或停放位置时，向其他道路车辆驾驶人发出信号；",
  "b) Không làm ảnh hưởng đến người đi bộ và các phương tiện tham gia giao thông đường bộ.": "b) 不影响行人和道路交通车辆。",
  "Trong trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải đỗ xe, khi đỗ xe chiếm một phần đường xe chạy hoặc tại nơi không được phép đỗ, phải có báo hiệu bằng đèn khẩn cấp hoặc đặt biển cảnh báo về phía sau xe để người điều khiển phương tiện tham gia giao thông đường bộ khác biết.":
    "遇到技术故障或其他不可抗力而必须停放车辆时，如果占用部分行车道，或停放在不允许停车的地方，必须打开危险报警灯，或在车后放置警告牌，使其他道路车辆驾驶人知道。",
  "Sử dụng đèn": "使用车灯",
  "c) Khi gặp xe đi ngược chiều, trừ trường hợp dải phân cách có khả năng chống chói;": "c) 遇到对向车辆时，但有能够防眩目的隔离带的情况除外；",
  "Sử dụng tín hiệu còi": "使用喇叭信号",
  "Chỉ được sử dụng tín hiệu còi của phương tiện tham gia giao thông đường bộ trong các trường hợp sau đây:": "只有在下列情况下，才可使用道路车辆的喇叭信号：",
  "a) Báo hiệu cho người tham gia giao thông đường bộ khi xuất hiện tình huống có thể mất an toàn giao thông;":
    "a) 出现可能危及交通安全的情况时，提醒道路交通参与者；",
  "Không sử dụng còi liên tục; không sử dụng còi có âm lượng không đúng quy định; không sử dụng còi trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau trong khu đông dân cư, khu vực cơ sở khám bệnh, chữa bệnh, trừ xe ưu tiên.":
    "不得连续鸣喇叭；不得使用音量不符合规定的喇叭；前一天22时至次日05时，不得在居民密集区、医疗机构区域鸣喇叭，但优先车辆除外。",
  "Nhường đường tại nơi đường giao nhau": "在道路交叉口让行",
  "Qua phà, qua cầu phao": "通过渡口、浮桥",
  "Giao thông tại đường ngang, cầu chung đường sắt": "铁路道口、公铁两用桥的交通",
  "Giao thông trên đường cao tốc": "高速公路交通",
  "Người lái xe, người điều khiển xe máy chuyên dùng trên đường cao tốc phải tuân thủ quy tắc giao thông đường bộ sau đây:":
    "高速公路上的机动车驾驶人、专用机械操作人必须遵守以下道路交通规则：",
  "a) Trước khi nhập vào làn đường của đường cao tốc phải có tín hiệu xin vào và phải nhường đường cho xe đang chạy trên đường, quan sát xe phía sau bảo đảm khoảng cách an toàn mới cho xe nhập vào làn đường sát bên phải, nếu có làn đường tăng tốc thì phải cho xe chạy trên làn đường đó trước khi nhập vào làn đường của đường cao tốc;":
    "a) 进入高速公路车道前，必须发出请求进入的信号，让道路上行驶的车辆先行，观察后方车辆，确认有安全距离后才能进入最右侧车道；如有加速车道，必须先在加速车道行驶，再进入高速公路车道；",
  "b) Khi chuẩn bị ra khỏi đường cao tốc phải quan sát biển báo hiệu chỉ dẫn, thực hiện chuyển dần sang làn đường sát bên phải, nếu có làn đường giảm tốc thì phải cho xe di chuyển trên làn đường đó trước khi ra khỏi đường cao tốc;":
    "b) 准备离开高速公路时，必须观察指路标志，逐步转到最右侧车道；如有减速车道，必须先在该车道行驶，再离开高速公路；",
  "Chỉ được dừng xe, đỗ xe ở nơi quy định; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe thì được dừng xe, đỗ xe ở làn dừng khẩn cấp cùng chiều xe chạy và phải có báo hiệu bằng đèn khẩn cấp; trường hợp xe không thể di chuyển được vào làn dừng khẩn cấp, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách tối thiểu 150 mét, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý đường cao tốc.":
    "只准在规定地点停车、停放车辆；遇到技术故障或其他不可抗力而必须停车、停放时，可停在行驶方向的应急车道，并必须打开危险报警灯；车辆无法移到应急车道时，必须打开危险报警灯，在车后至少150米处放置警告牌或警告灯，并迅速通知负责该路线交通秩序和安全的交通警察机关或高速公路管理机关。",
  "Giao thông trong hầm đường bộ": "道路隧道内的交通",
  "Xe cơ giới, xe máy chuyên dùng phải bật đèn chiếu gần; xe thô sơ phải bật đèn hoặc có vật phát sáng báo hiệu;":
    "机动车、专用机械必须打开近光灯；非机动车必须打开车灯或有发光物作为信号；",
  "Không dừng xe, đỗ xe trong hầm đường bộ; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe, người lái xe, người điều khiển xe máy chuyên dùng phải đưa xe vào vị trí dừng xe, đỗ xe khẩn cấp, nếu không di chuyển được, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách bảo đảm an toàn, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý hầm đường bộ;":
    "不得在道路隧道内停车、停放车辆；遇到技术故障或其他不可抗力而必须停车、停放时，机动车驾驶人、专用机械操作人必须把车辆移到紧急停车、停放位置；无法移动时，必须打开危险报警灯，在车后保证安全的距离处放置警告牌或警告灯，并迅速通知负责该路线交通秩序和安全的交通警察机关或道路隧道管理机关；",
  "Người đi bộ; trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ":
    "行人；参与道路交通的儿童、孕妇、年老体弱者、残疾人、无民事行为能力人",
  "đ) Mọi người có trách nhiệm giúp đỡ trẻ em dưới 07 tuổi, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự khi đi qua đường.":
    "đ) 所有人都有责任帮助07岁以下儿童、孕妇、年老体弱者、残疾人、无民事行为能力人过马路。",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ": "在道路上驾驭、牵引牲畜，驾驶畜力车的人",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ phải cho vật nuôi đi sát mép đường bên phải; trường hợp cần cho vật nuôi đi ngang qua đường thì phải quan sát và chỉ được đi qua đường khi có đủ điều kiện an toàn; không được gây cản trở cho người và phương tiện tham gia giao thông đường bộ khác.":
    "在道路上驾驭、牵引牲畜，驾驶畜力车的人必须让牲畜靠道路右侧边缘行走；需要让牲畜横穿道路时，必须观察，只有具备安全条件时才可通过；不得妨碍其他道路交通参与者和车辆。",
  "Người lái xe, người được chở, hàng hóa xếp trên xe mô tô, xe gắn máy": "摩托车、轻便摩托车的驾驶人、乘坐人和装载货物",
  "đ) Sử dụng xe để kéo, đẩy xe khác, vật khác, dẫn dắt vật nuôi, mang, vác và chở vật cồng kềnh; chở người đứng trên xe, giá đèo hàng hoặc ngồi trên tay lái; xếp hàng hóa trên xe quá giới hạn quy định;":
    "đ) 使用车辆牵引、推动其他车辆或物体，牵引牲畜，携带、扛运和装载笨重大件；让人站在车上、货架上或坐在车把上；装载货物超过规定限度；",
  "Xe mô tô, xe gắn máy không được xếp hàng hóa vượt quá chiều rộng giá đèo hàng về mỗi bên 0,3 mét, vượt quá về phía sau giá đèo hàng 0,5 mét theo thiết kế của nhà sản xuất; chiều cao xếp hàng hóa tính từ mặt đường xe chạy không vượt quá 02 mét.":
    "摩托车、轻便摩托车装载货物，按制造商设计，每侧不得超出货架宽度0.3米，后方不得超出货架0.5米；货物高度从行车路面算起不得超过02米。",
  "Phụ lục C, mục C.12": "附录 C，C.12 节",
  "Biển số W.212 “Cầu hẹp”": "W.212 号标志“窄桥”",
  "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ QCVN 41:2024/BGTVT": "国家道路信号技术规范 QCVN 41:2024/BGTVT",
  '… cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    "……窄桥是行车部分宽度小于或等于 4.50 m 的桥，设置 W.212 号标志“窄桥”。通过这些桥时，驾驶人必须慢行、观察、互相让行，并在桥两端停下等待。",
  "Phụ lục G, mục G1.1, điểm a": "附录 G，G1.1 节，a 点",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.1": "道路标线的意义和使用：标线 1.1",
  "Vạch 1.1: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, đứt nét": "标线 1.1：两个行车方向的分隔线（道路中线），单条虚线",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều nhau. Xe được phép cắt qua để sử dụng làn ngược chiều từ cả hai phía.":
    "使用意义：用于分隔两个相反的行车方向。车辆可从两侧越过标线，使用对向车道。",
  "Phụ lục G, mục G1.1, điểm b": "附录 G，G1.1 节，b 点",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.2 (trang 158–159)": "道路标线的意义和使用：标线 1.2（第158–159页）",
  "Vạch 1.2: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, nét liền": "标线 1.2：两个行车方向的分隔线（道路中线），单条实线",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều; xe không được lấn làn, không được đè lên vạch.":
    "使用意义：用于分隔两个相反的行车方向；车辆不得侵入对向车道，不得压线。",
  "Vạch 1.2 là vạch đơn, liền nét, màu vàng, bề rộng vạch 15 cm. Vạch này thường sử dụng ở đoạn đường không đảm bảo tầm nhìn vượt xe, nguy cơ tai nạn giao thông đối đầu lớn trên các đường có 2 hoặc 3 làn xe cơ giới và không có dải phân cách giữa.":
    "标线 1.2 是一条黄色单实线，宽 15 cm。通常用于超车视线不足、迎面碰撞事故风险大，且有 2 条或 3 条机动车道、没有中央隔离带的路段。",
};
export default dict;
