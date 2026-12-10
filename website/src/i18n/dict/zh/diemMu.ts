// Từ điển Điểm mù xe lớn (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Luật trích dẫn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe container": "集装箱卡车",
  Container: "集装箱车",
  "xe container": "集装箱卡车",
  "Đây là một xe container": "这是一辆集装箱卡车",
  "Dài khoảng 16 mét, cabin cao gần gấp đôi bạn. Tài xế ngồi bên trái, nhìn đường qua kính chắn gió và các gương chiếu hậu. Nhưng vẫn có những chỗ tài xế không thể nhìn thấy…":
    "车长约16米，驾驶室高度几乎是你身高的两倍。司机坐在左侧，通过挡风玻璃和后视镜观察道路。但仍有一些地方是司机根本看不到的……",
  "Dài nhất, có rơ-moóc phía sau: khi rẽ, thùng xe cắt vào phía trong cua rất sâu.": "最长，后面挂着挂车：转弯时，车厢会深深切入弯道内侧。",
  "Không đi song song bên phải xe": "不要在车辆右侧并行",
  "Tránh xa góc cua khi xe rẽ": "车辆转弯时远离路口转角",
  "Không chen lên trước mũi xe": "不要挤到车头前面",
  "Vùng mù phía trước": "前方盲区",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch; bạn chen vào khoảng trống sát mũi xe thì tài xế không thấy, hoặc cùng lắm chỉ thấy đỉnh mũ của bạn.":
    "卡车、集装箱卡车的驾驶室很高。司机看不到紧贴车头前方的人和小型车辆。车辆停在离停止线较远处，所以司机能看到停在线前的你；但如果你挤进车头前的空隙，司机就看不到你，最多只能看到你的头盔顶。",
  "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.": "等红灯时，不要挤到大车车头正前方。",
  "Vùng mù bên phải – lớn nhất": "右侧盲区——最大",
  "Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương.":
    "这是最大的盲区。司机坐在左侧，即使看后视镜，也很难看到紧贴车辆右侧的你。",
  "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.": "等灯时不要紧贴大车右侧停车；不要从右侧超车。",
  "Vùng mù bên trái": "左侧盲区",
  "Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết.": "驾驶室车门后面有一块左后视镜照不全的狭窄区域。",
  "Không đi song song sát thân xe.": "不要紧贴车身并行。",
  "Vùng mù phía sau": "后方盲区",
  "Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.": "车厢完全挡住了后方。你紧跟在车尾时，司机看不到你。",
  "Giữ khoảng cách, đừng bám đuôi – nhất là khi xe có thể lùi.": "保持距离，不要紧跟——尤其是车辆可能倒车时。",
  "Khi xe rẽ": "车辆转弯时",
  "Thùng xe cắt vào phía trong cua": "车厢切入弯道内侧",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của đuôi thùng. Đuôi thùng đi lệch vào phía trong khá nhiều – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Hãy chờ phía sau như bạn trong hình.":
    "黄色轨迹是车头的行驶路线，红色轨迹是车厢尾部的行驶路线。车厢尾部会明显偏向弯道内侧——站在右侧转角处的人，即使车头已经过去，也可能被车厢扫到。请像图中的同学一样在后面等候。",
  "Mũi xe": "车头",
  "Đuôi thùng": "车厢尾部",
  "4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.":
    "4个盲区：前方、右侧（最大）、左侧、后方。在司机看得见你的地方等候，保持距离，给大车让路。",
  "Trước khi rẽ, tài xế phải quan sát, giảm tốc độ, bật tín hiệu báo rẽ và chỉ rẽ khi bảo đảm an toàn.":
    "转弯前，驾驶人必须观察、减速、开启转向信号，并在确保安全时才能转弯。",
  "Khi rẽ, người lái xe phải nhường đường cho người đi bộ, xe thô sơ (xe đạp điện là xe thô sơ – Điều 34) và xe đi ngược chiều.":
    "转弯时，驾驶人必须让行人、非机动车（电动自行车属于非机动车——第34条）和对向来车先行。",
  "Xe tải thùng": "厢式货车",
  "Xe tải": "货车",
  "xe tải": "货车",
  "Đây là một xe tải thùng": "这是一辆厢式货车",
  "Xe tải chở hàng trong phố, dài khoảng 8,6 mét. Cabin cao gần bằng xe container, thùng hàng kín che hết phía sau: tài xế chỉ nhìn được ra sau qua hai gương hai bên.":
    "城市里的送货卡车，长约8.6米。驾驶室几乎和集装箱卡车一样高，封闭车厢挡住了整个后方：司机只能通过两侧后视镜看后面。",
  "Nhỏ hơn container nhưng thùng kín che hết phía sau – nguy hiểm nhất là lúc xe lùi.": "比集装箱卡车小，但封闭车厢挡住整个后方——倒车时最危险。",
  "Xe lùi: tránh xa phía sau": "倒车时：远离车尾",
  "Không đứng, không cúi nhặt đồ sát đầu xe": "不要在车头前站立或弯腰捡东西",
  "Không đi song song bên phải": "不要在右侧并行",
  "Cabin cao, mép kính chắn gió cao hơn 2 mét: bạn đi xe đạp điện dừng ở vạch, xe tải dừng cách phía sau nên tài xế thấy bạn. Nhưng nếu bạn chen lên sát mũi xe, người bạn thấp hơn tia nhìn qua mép kính – tài xế cùng lắm chỉ thấy đỉnh mũ, rất dễ bỏ sót bạn.":
    "驾驶室很高，挡风玻璃下沿离地超过2米：你骑电动自行车停在停止线，卡车停在后面，所以司机能看到你。但如果你挤到车头跟前，你的身体就低于司机越过玻璃下沿的视线——司机最多看到你的头盔顶，很容易漏看你。",
  "Đừng chen lên, đừng đứng hay cúi xuống ngay trước đầu xe tải.": "不要往前挤，不要站在或蹲在卡车车头正前方。",
  "Vùng mù bên phải": "右侧盲区",
  "Tài xế ngồi bên trái nên khó thấy sát bên phải, nhất là cạnh cửa phụ và đoạn đầu thùng hàng.":
    "司机坐在左侧，很难看到紧贴右侧的情况，尤其是副驾驶车门旁和车厢前段。",
  "Không đi song song bên phải, không vượt bên phải xe tải.": "不要在右侧并行，不要从右侧超越卡车。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thùng hàng, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左后视镜只能看到紧贴车身的一条带状区域。离车身一米多、与车厢平齐的位置，左后视镜和司机的眼睛都看不到。",
  "Vùng mù phía sau – rất lớn": "后方盲区——非常大",
  "Thùng kín che hết phía sau. Tài xế không thể nhìn thẳng ra sau – bạn đứng sát đuôi xe là hoàn toàn bị khuất.":
    "封闭车厢挡住了整个后方。司机无法直接看向后方——你站在车尾紧后方就完全被挡住了。",
  "Không đứng, không đi sát sau đuôi xe tải.": "不要站在或走在卡车车尾紧后方。",
  "Khi xe lùi": "车辆倒车时",
  "Xe tải lùi vào cổng, vào ngõ": "卡车倒进大门、巷子",
  "Xe tải chở hàng hay lùi vào ngõ, vào cổng để giao hàng. Thấy đèn lùi màu trắng sáng, có thể nghe tiếng “tít tít”: tránh xa phía sau xe, đứng ở chỗ nhìn thấy mặt tài xế. Luật yêu cầu tài xế khi lùi phải quan sát hai bên và phía sau – nhưng bạn đừng trông chờ tài xế nhìn thấy mình.":
    "送货卡车经常倒车进入巷子、大门卸货。看到白色倒车灯亮起，可能还听到“嘀嘀”声时：远离车尾，站在能看到司机脸的地方。法律要求司机倒车时观察两侧和后方——但别指望司机一定能看到你。",
  "Xe tải cũng có đủ 4 vùng mù. Phía sau gần như không nhìn thấy gì – khi xe lùi, hãy tránh thật xa phía sau.":
    "货车同样有4个盲区。后方几乎什么都看不到——倒车时，务必远离车尾。",
  "Khi lùi, tài xế phải quan sát hai bên và phía sau, có tín hiệu lùi và chỉ lùi khi bảo đảm an toàn.":
    "倒车时，驾驶人必须观察两侧和后方，发出倒车信号，并在确保安全时才能倒车。",
  "Không được lùi xe ở nơi đường giao nhau, trên phần đường dành cho người đi bộ qua đường, nơi tầm nhìn bị che khuất…":
    "不得在交叉路口、人行横道、视线受阻处……倒车。",
  "Xe trộn bê tông": "混凝土搅拌车",
  "Trộn bê tông": "搅拌车",
  "xe trộn bê tông": "混凝土搅拌车",
  "Đây là một xe trộn bê tông": "这是一辆混凝土搅拌车",
  "Còn gọi là xe bồn trộn bê tông. Thùng trộn phía sau luôn quay để bê tông không đông cứng. Xe chở đầy rất nặng, cabin rất cao, thường ra vào công trường.":
    "也叫水泥搅拌车。后面的搅拌罐一直转动，防止混凝土凝固。满载时非常重，驾驶室很高，经常进出工地。",
  "Cabin rất cao nên vùng mù phía trước rất dài; xe chở đầy rất nặng, khó dừng gấp.": "驾驶室很高，所以前方盲区很长；满载时非常重，难以紧急停车。",
  "Không chen lên trước mũi xe khi chờ đèn": "等灯时不要挤到车头前",
  "Tránh xa xe ở cổng công trường": "远离工地门口的车辆",
  "Vùng mù phía trước – rất dài": "前方盲区——非常长",
  "Cabin xe trộn bê tông thường rất cao, nên chỗ tài xế không thấy trước mũi xe còn dài hơn xe container – che khuất cả một bạn đi xe đạp điện chen vào sát đầu xe. Xe dừng cách xa vạch thì tài xế mới thấy bạn đang dừng ở vạch.":
    "混凝土搅拌车的驾驶室通常很高，所以司机看不到的车头前方区域比集装箱卡车还要长——足以挡住一个挤到车头前的骑电动自行车的学生。只有车辆停在离停止线较远处，司机才能看到停在线前的你。",
  "Khi chờ đèn đỏ, dừng phía sau xe, đừng chen lên trước mũi xe.": "等红灯时，停在车辆后方，不要挤到车头前。",
  "Kéo dài từ cửa phụ dọc theo thùng trộn. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải.":
    "从副驾驶车门沿搅拌罐一直延伸。司机坐在左侧，很难看到紧贴右侧的你。",
  "Không đi song song, không vượt bên phải.": "不要并行，不要从右侧超车。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau cửa tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左后视镜只能看到紧贴车身的一条带状区域。离车身一米多、在驾驶室车门后方的位置，左后视镜和司机的眼睛都看不到。",
  "Thùng trộn và máng đổ bê tông che kín phía sau. Ở công trường, xe hay phải lùi.": "搅拌罐和出料槽完全挡住后方。在工地上，车辆经常需要倒车。",
  "Tránh xa phía sau xe, nhất là gần cổng công trường.": "远离车尾，尤其是在工地门口附近。",
  "Khi đèn chuyển xanh": "绿灯亮起时",
  "Xe lăn bánh – tài xế không thấy bạn": "车辆起步——司机看不到你",
  "Bạn chen vào khoảng trống ngay sát mũi xe trộn bê tông đang chờ đèn. Đèn chuyển xanh, xe bắt đầu lăn bánh – nhưng tài xế không nhìn thấy bạn! Xe chở đầy bê tông rất nặng nên cũng khó dừng gấp. Đừng chen lên trước mũi xe lớn: dừng phía sau, chờ xe đi rồi mới đi.":
    "你挤进了正在等灯的混凝土搅拌车车头前的空隙。绿灯亮了，车辆开始起步——但司机看不到你！满载混凝土的车非常重，也很难紧急停车。不要挤到大车前面：停在后面，等车开走了再走。",
  "Cabin càng cao, vùng mù phía trước càng dài. Với xe trộn bê tông: không chen lên trước mũi xe, không đi sát bên phải, tránh xa phía sau.":
    "驾驶室越高，前方盲区越长。遇到混凝土搅拌车：不挤到车头前，不贴着右侧走，远离车尾。",
  "Nghiên cứu ở Anh cho thấy chiều cao cabin là yếu tố chính quyết định vùng mù lớn hay nhỏ. Với xe công trình, người đứng trước đầu xe có thể bị khuất ở khoảng cách trung bình gần gấp 3 lần so với xe tải giao hàng.":
    "英国的研究表明，驾驶室高度是决定盲区大小的主要因素。对于工程车辆，站在车头前的人被遮挡的平均距离几乎是送货卡车的3倍。",
  "Ở khu vực trường học, khu vực đang thi công…, người điều khiển phương tiện phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.":
    "在学校区域、正在施工的区域……，驾驶人必须观察、减速或停车，以确保安全。",
  "Xe bồn chở xăng dầu": "油罐车",
  "Bồn xăng dầu": "油罐车",
  "xe bồn xăng dầu": "油罐车",
  "Đây là một xe bồn chở xăng dầu": "这是一辆油罐车",
  "Xe chở hàng nguy hiểm, dễ cháy nổ. Bồn chứa dài che kín phía sau. Khi phanh gấp hay rẽ, xăng dầu trong bồn dồn mạnh làm xe khó dừng và dễ mất thăng bằng.":
    "运输易燃易爆的危险货物。长长的罐体挡住了整个后方。紧急刹车或转弯时，罐内燃油剧烈晃动，使车辆难以停下，容易失去平衡。",
  "Chở hàng dễ cháy nổ: tránh xa, không bám đuôi, không vượt ẩu.": "运载易燃易爆货物：远离，不紧跟，不随意超车。",
  "Giữ khoảng cách, không bám đuôi": "保持距离，不紧跟",
  "Không vượt ẩu, không đi song song": "不随意超车，不并行",
  "Không đốt lửa gần xe bồn": "不要在油罐车附近用火",
  "Cabin cao, tài xế khó thấy người và xe nhỏ ở sát trước đầu xe. Xe dừng cách xa vạch nên tài xế thấy bạn đang dừng ở vạch.":
    "驾驶室高，司机很难看到紧贴车头前方的人和小型车辆。车辆停在离停止线较远处，所以司机能看到停在线前的你。",
  "Không chen lên trước mũi xe khi chờ đèn.": "等灯时不要挤到车头前。",
  "Kéo dài dọc theo cửa phụ và bồn chứa. Tài xế ngồi bên trái nên khó thấy bạn ở sát bên phải.": "沿副驾驶车门和罐体延伸。司机坐在左侧，很难看到紧贴右侧的你。",
  "Bồn chứa che kín phía sau. Bám đuôi xe bồn vừa bị khuất, vừa nguy hiểm nếu xe phanh gấp.":
    "罐体挡住了整个后方。紧跟油罐车既会被遮挡，车辆紧急刹车时也很危险。",
  "Giữ khoảng cách xa phía sau.": "在后方保持较远距离。",
  "Xe chở hàng nguy hiểm": "危险货物运输车",
  "Nhận biết và tránh xa": "识别并远离",
  "Xe chở xăng dầu có biểu trưng hàng nguy hiểm (hình thoi màu đỏ có ngọn lửa) và chữ CẤM LỬA. Luật yêu cầu người điều khiển phương tiện – kể cả xe đạp điện – khi gặp xe chở hàng nguy hiểm phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn. Không đi sát, không bám đuôi, không vượt ẩu; không đốt lửa gần xe. Thấy xe bồn gặp nạn, rò rỉ: tránh thật xa và báo người lớn gọi 114.":
    "油罐车贴有危险货物标志（带火焰的红色菱形）和“严禁烟火”（CẤM LỬA）字样。法律要求交通参与者——包括骑电动自行车的人——遇到危险货物运输车时，必须观察、减速或停车以确保安全。不贴近、不紧跟、不随意超车；不在车旁用火。看到油罐车出事故或泄漏：立即远离，并告诉大人拨打114。",
  "Xe bồn có đủ 4 vùng mù như xe tải lớn, lại chở hàng dễ cháy nổ. Giữ khoảng cách, không bám đuôi, không vượt ẩu.":
    "油罐车和大型卡车一样有4个盲区，而且运载易燃易爆货物。保持距离，不紧跟，不随意超车。",
  "Gặp xe chở hàng hóa nguy hiểm: phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn.": "遇到运输危险货物的车辆：必须观察、减速或停车，以确保安全。",
  "Xe chở hàng nguy hiểm phải dán biểu trưng nhận diện, lắp đèn và tín hiệu cảnh báo – nhờ vậy bạn nhận ra để tránh xa.":
    "运输危险货物的车辆必须粘贴识别标志，安装警示灯和警示信号——这样你才能认出它们并远离。",
  "Xe buýt, xe đưa đón học sinh": "公交车、校车",
  "Xe buýt": "公交车",
  "xe buýt": "公交车",
  "Đây là một xe đưa đón học sinh": "这是一辆校车",
  "Xe buýt và xe đưa đón học sinh có đầu bằng, kính chắn gió rộng và thấp, nên tài xế nhìn phía trước tốt hơn xe tải. Nhưng thân xe dài vẫn có vùng mù – và chính chiếc xe đang dừng cũng che khuất bạn với các xe khác.":
    "公交车和校车车头平直，挡风玻璃又宽又低，所以司机看前方比卡车好。但长长的车身仍有盲区——而且停着的车辆本身也会把你挡住，让其他车辆看不到你。",
  "Ít vùng mù phía trước hơn xe tải; nguy hiểm nhất là lúc lên, xuống xe và băng qua đầu xe.": "前方盲区比卡车小；最危险的是上下车和从车头前横穿的时候。",
  "Chờ xe trên vỉa hè, lùi xa mép đường": "在人行道上候车，远离路边",
  "Xuống xe: không băng qua đầu hay đuôi xe": "下车后：不要从车头或车尾横穿",
  "Không đứng sát bánh sau": "不要站在后轮附近",
  "Vùng mù phía trước – nhỏ": "前方盲区——小",
  "Kính chắn gió thấp nên vùng mù phía trước nhỏ: bạn đi xe đạp điện dừng ở vạch, xe buýt dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng một bạn nhỏ cúi nhặt đồ sát đầu xe, hay đứng ở góc trước bên phải – chỗ cột kính và gương che – vẫn có thể bị khuất.":
    "挡风玻璃低，所以前方盲区小：你骑电动自行车停在停止线，公交车停在后面，司机能清楚看到你。但一个在车头前弯腰捡东西的小朋友，或站在右前角——被玻璃立柱和后视镜挡住的地方——仍可能被遮挡。",
  "Đừng đứng hay cúi nhặt đồ sát đầu xe buýt.": "不要在公交车车头前站立或弯腰捡东西。",
  "Bên phải là phía cửa lên xuống. Từ sau cửa tới bánh sau là chỗ tài xế khó thấy nhất.": "右侧是上下车的车门一侧。从车门后到后轮这一段是司机最难看到的地方。",
  "Không chạy theo xe, không đứng sát bánh sau khi xe sắp chạy.": "不要追着车跑，车辆即将开动时不要站在后轮附近。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, ngang thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左后视镜只能看到紧贴车身的一条带状区域。离车身一米多、在驾驶座后方的位置，左后视镜和司机的眼睛都看不到。",
  "Tài xế khó thấy sát phía sau xe, nhất là khi xe đông người che mất kính sau.": "司机很难看到车尾紧后方，尤其是车上人多挡住后窗时。",
  "Không đi vòng ra sau đuôi xe để qua đường.": "不要绕到车尾后面过马路。",
  "Ở điểm dừng xe buýt": "在公交车站",
  "Đừng băng qua đầu xe buýt": "不要从公交车车头前横穿",
  "Chờ xe trên vỉa hè, đứng lùi xa mép đường; chỉ lên xe khi xe đã dừng hẳn. Xuống xe rồi, đừng băng qua đường ngay trước đầu hay sau đuôi xe: xe đang dừng che khuất bạn, xe phía sau vượt lên không thấy bạn. Chờ xe đi khỏi, quan sát hai phía rồi qua đường ở nơi có vạch kẻ đường.":
    "在人行道上候车，站得离路边远一些；车辆完全停稳后才上车。下车后，不要从车头正前方或车尾后面横穿马路：停着的车把你挡住了，从后面超车的车辆看不到你。等车开走后，观察两边，再从有斑马线的地方过马路。",
  "Xe buýt có 4 vùng mù; bên phải – phía cửa lên xuống – rộng hơn bên trái. Lên, xuống xe đúng cách và đừng băng qua đầu xe buýt.":
    "公交车有4个盲区；右侧——上下车车门一侧——比左侧更宽。正确上下车，不要从公交车车头前横穿。",
  "Xe ô tô kinh doanh vận tải chuyên chở học sinh phải sơn màu vàng đậm và có dấu hiệu nhận biết – nhờ vậy xe đưa đón học sinh dễ nhận ra từ xa.":
    "从事学生运输经营的汽车必须涂成深黄色并带有识别标志——因此校车从远处就很容易认出来。",
  "Ở điểm dừng có khách đang lên, xuống xe, các xe khác phải quan sát, giảm tốc độ hoặc dừng lại.": "在有乘客上下车的停靠站，其他车辆必须观察、减速或停车。",
  "Người đi bộ chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm; nơi không có thì quan sát kỹ và ra tín hiệu bằng tay.":
    "行人只能在有信号灯、人行横道、过街天桥或地下通道的地方过马路；没有这些设施时，要仔细观察并用手示意。",
  "Xe ô tô kinh doanh vận tải chở học sinh phải có thiết bị ghi nhận hình ảnh học sinh, thiết bị cảnh báo chống bỏ quên trẻ em trên xe và màu sơn theo quy định của Chính phủ.":
    "运送学生的营运汽车必须配备学生图像记录设备、防止儿童被遗忘在车内的警报装置，并按政府规定涂装颜色。",
  "Xe khách giường nằm": "卧铺客车",
  "Giường nằm": "卧铺车",
  "xe giường nằm": "卧铺客车",
  "Đây là một xe khách giường nằm": "这是一辆卧铺客车",
  "Dài khoảng 12 mét, cao gần 4 mét, bên trong có hai tầng giường. Xe thường chạy đường dài, cả ban đêm. Thân xe rất dài nên vùng mù bên phải trải gần hết thân xe.":
    "长约12米，高近4米，车内有上下两层卧铺。经常跑长途，包括夜间行驶。车身很长，所以右侧盲区几乎覆盖整个车身。",
  "Dài 12 mét: vùng mù bên phải kéo dài gần hết thân xe; khi rẽ, phần sau xe cắt vào phía trong cua.":
    "长12米：右侧盲区几乎覆盖整个车身；转弯时，车身后部切入弯道内侧。",
  "Xe bật xi nhan phải: dừng lại phía sau": "车辆打右转向灯：在后方停下",
  "Kính chắn gió rộng nên vùng mù phía trước nhỏ hơn xe tải: bạn đi xe đạp điện dừng ở vạch, xe dừng cách phía sau nên tài xế thấy rõ bạn. Nhưng sát đầu xe – nhất là góc trước bên phải – vẫn có chỗ khuất.":
    "挡风玻璃宽，所以前方盲区比卡车小：你骑电动自行车停在停止线，客车停在后面，司机能清楚看到你。但紧贴车头——尤其是右前角——仍有被遮挡的地方。",
  "Đừng đứng sát đầu xe khi xe đang dừng.": "车辆停着时不要站在车头附近。",
  "Vùng mù bên phải – rất dài": "右侧盲区——非常长",
  "Kéo dài theo thân xe 12 mét. Khi xe chuyển làn sang phải hay tấp vào lề đón khách, người đi xe máy, xe đạp điện ở bên phải rất dễ bị khuất.":
    "沿12米长的车身延伸。客车向右变道或靠边接客时，右侧骑摩托车、电动自行车的人很容易被遮挡。",
  "Thấy xe khách bật xi nhan phải: giảm tốc, dừng lại phía sau.": "看到客车打右转向灯：减速，在后方停下。",
  "Gương trái chỉ thấy một dải sát thân xe. Cách thân xe hơn một mét, dọc thân xe phía sau ghế tài xế, là chỗ cả gương trái lẫn mắt tài xế không với tới.":
    "左后视镜只能看到紧贴车身的一条带状区域。离车身一米多、沿驾驶座后方的车身，左后视镜和司机的眼睛都看不到。",
  "Hai tầng giường che kín bên trong, tài xế không nhìn được ra phía sau qua kính sau. Sát đuôi xe là vùng khuất.":
    "上下两层卧铺挡住了车内，司机无法通过后窗看向后方。紧贴车尾是盲区。",
  "Giữ khoảng cách, không bám đuôi.": "保持距离，不要紧跟。",
  "Thân dài: phần sau cắt vào trong cua": "车身长：后部切入弯道内侧",
  "Vệt vàng là đường đi của mũi xe, vệt đỏ là đường đi của góc sau bên phải. Thân xe dài nên khi rẽ phải, phần sau đi lệch vào phía trong cua so với đầu xe. Đừng đi song song bên phải xe khách đang bật xi nhan phải – dừng lại phía sau, chờ xe rẽ xong.":
    "黄色轨迹是车头的行驶路线，红色轨迹是右后角的行驶路线。车身很长，所以右转时车身后部相对车头偏向弯道内侧。不要在打右转向灯的客车右侧并行——在后面停下，等车转完再走。",
  "Góc sau bên phải": "右后角",
  "Thân xe càng dài, vùng mù hai bên càng dài. Không đi song song, không vượt bên phải, chờ xe rẽ xong rồi mới đi.":
    "车身越长，两侧盲区越长。不并行，不从右侧超车，等车转完弯再走。",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.":
    "在划有车道线的同一行驶方向上，非机动车行驶在最右侧车道。安全建议（不是法律原文）：所以骑电动自行车时，你常常就在大车右侧盲区旁边——右侧盲区比左侧宽得多，因此不要贴着大车右侧并排行驶。",
  "Xe đạp điện thuộc nhóm xe thô sơ.": "电动自行车属于非机动车。",
  "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.":
    "超车必须从左侧超越；只有前车正在左转（或已发出左转信号），或专用车辆正在作业而无法从左侧超越时，才允许从右侧超越。安全建议（不是法律原文）：不要从大车右侧钻上去。",
  "Đi xe đạp điện (người lái lẫn người ngồi sau) phải đội mũ bảo hiểm đạt quy chuẩn và cài quai đúng quy cách.":
    "骑电动自行车（驾驶人和后座乘员）必须佩戴符合标准的头盔，并正确扣好帽带。",
  "Không thấy tài xế = tài xế không thấy bạn": "看不到司机 = 司机看不到你",
  "Nếu bạn không nhìn thấy mặt tài xế trong gương chiếu hậu, tài xế cũng không nhìn thấy bạn.": "如果你在后视镜里看不到司机的脸，司机也看不到你。",
  "Không đi song song bên hông xe lớn": "不要在大车侧面并行",
  "Nhất là bên phải. Hãy đi chậm lại để xe lớn vượt qua, hoặc giữ khoảng cách phía sau.": "尤其是右侧。放慢速度让大车先过，或在后面保持距离。",
  "Không vượt bên phải xe lớn": "不要从右侧超越大车",
  "Bên phải là vùng mù lớn nhất. Xe lớn có thể rẽ hoặc tấp vào lề bất cứ lúc nào.": "右侧是最大的盲区。大车随时可能转弯或靠边。",
  "Khi dừng đèn đỏ, đừng len lên đứng sát trước đầu xe lớn – tài xế không nhìn thấy bạn.": "等红灯时，不要钻到大车车头正前方——司机看不到你。",
  "Không bám sát đuôi xe": "不要紧跟大车车尾",
  "Giữ khoảng cách đủ xa phía sau để tài xế thấy bạn trong gương và bạn kịp phanh.": "在后面保持足够距离，让司机能在后视镜里看到你，你也来得及刹车。",
  "Xe lớn bật xi nhan: nhường đường": "大车打转向灯：让行",
  "Thấy xe lớn bật xi nhan rẽ, hãy dừng lại phía sau, chờ xe rẽ xong rồi mới đi.": "看到大车打转向灯，就在后面停下，等车转完弯再走。",
  "Tránh xa góc cua khi xe lớn rẽ": "大车转弯时远离路口转角",
  "Bánh sau và thùng xe đi lệch vào phía trong cua. Đứng sát góc cua là đứng trên đường quét của thùng xe.":
    "后轮和车厢会偏向弯道内侧。站在转角处就是站在车厢扫过的路线上。",
  "Đèn lùi, tiếng “tít tít”: tránh xa phía sau": "倒车灯亮、“嘀嘀”声：远离车尾",
  "Xe lớn đang lùi thì không đi vòng ra phía sau. Chờ ở nơi tài xế nhìn thấy bạn.": "大车正在倒车时，不要绕到车后。在司机看得见你的地方等候。",
  "Xuống xe buýt: đừng băng qua đầu xe": "下公交车：不要从车头前横穿",
  "Chờ xe buýt, xe đưa đón đi khỏi rồi quan sát hai phía, qua đường ở nơi có vạch kẻ. Xe đang dừng che khuất bạn với xe phía sau.":
    "等公交车、校车开走后，观察两边，从有斑马线的地方过马路。停着的车会让后面的车辆看不到你。",
  "Gặp xe chở hàng nguy hiểm: tránh xa": "遇到危险货物运输车：远离",
  "Xe bồn xăng dầu, xe có biểu trưng hàng nguy hiểm, chữ CẤM LỬA: không đi sát, không bám đuôi, không vượt ẩu.":
    "油罐车、贴有危险货物标志或“严禁烟火”（CẤM LỬA）字样的车辆：不贴近、不紧跟、不随意超车。",
  "Để mình được nhìn thấy": "让别人看得见你",
  "Mặc áo sáng màu, bật đèn khi trời tối hoặc mưa, không đi vào góc khuất.": "穿颜色鲜亮的衣服，天黑或下雨时开灯，不要进入视线死角。",
  "Tập trung khi đi đường": "走路、骑车时要专心",
  "Không dùng điện thoại, không đeo tai nghe – để nghe được còi và tiếng xe lớn đến gần.": "不玩手机，不戴耳机——这样才能听到喇叭声和大车靠近的声音。",
  "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe.":
    "卡车、集装箱卡车的驾驶室很高。司机看不到紧贴车头前方的人和小型车辆。",
  "Chỉ gương chính": "仅主后视镜",
  "+ gương cầu lồi / góc rộng": "+ 凸面镜／广角镜",
  "+ gương sát thân & gương trước đầu xe": "+ 贴身镜和车前镜",
  "+ camera điểm mù": "+ 盲区摄像头",
  "Học sinh đi bộ": "步行的学生",
  "Đỉnh đầu": "头顶",
  Vai: "肩膀",
  Hông: "腰部",
  "Đầu gối": "膝盖",
  "Học sinh đi xe đạp / xe đạp điện": "骑自行车／电动自行车的学生",
  "Đỉnh mũ bảo hiểm": "头盔顶部",
  "Yên xe": "车座",
  "Bánh xe": "车轮",
  "Người đi xe máy": "骑摩托车的人",
  "Xe container (đầu kéo + sơ mi rơ moóc)": "集装箱卡车（牵引车 + 半挂车）",
  "Bắt đầu": "开始",
  "Vùng mù {n}/4": "盲区 {n}/4",
  "Tổng kết": "总结",
  "Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn": "如果你在后视镜里看不到司机，司机也看不到你",
  "Phần 3 · Chuyên đề": "第3部分 · 专题",
  "Điểm mù là gì?": "什么是盲区？",
  "Điểm mù là vùng quanh xe mà tài xế không nhìn thấy, kể cả khi đã nhìn gương. Chọn một loại xe, rồi cuộn xuống để camera bay quanh xe và lần lượt bật từng vùng mù.":
    "盲区是车辆周围司机看不到的区域，即使看了后视镜也看不到。选择一种车辆，然后向下滚动，镜头会绕着车辆飞行，并依次显示每个盲区。",
  "Chọn loại xe": "选择车辆",
  "Cuộn hoặc dùng mũi tên để xem {xe}": "滚动或使用箭头查看{xe}",
  "Câu chuyện điểm mù – {xe}": "盲区故事——{xe}",
  "Mô hình 3D {xe} và các vùng mù": "{xe}的3D模型及其盲区",
  "Mở phần mô tả tình huống": "展开情景说明",
  "Thu gọn phần mô tả tình huống": "收起情景说明",
  "Điều hướng các bước điểm mù": "盲区步骤导航",
  "Xem bước trước": "上一步",
  Trước: "上一步",
  "Xem bước tiếp theo": "下一步",
  Tiếp: "下一步",
  "So sánh": "比较",
  "6 loại xe lớn – 6 kiểu vùng mù": "6种大型车辆——6种盲区",
  "Cả 6 sơ đồ vẽ cùng một tỉ lệ, mũi xe ở cùng một chỗ: xe càng dài, vùng mù hai bên càng dài; cabin càng cao, vùng mù phía trước càng dài.":
    "6张示意图比例相同，车头位置一致：车越长，两侧盲区越长；驾驶室越高，前方盲区越长。",
  "So sánh vùng mù 6 loại xe": "比较6种车辆的盲区",
  "Đang xem": "正在查看",
  "Xem câu chuyện 3D": "观看3D故事",
  "Thí nghiệm": "实验",
  "Vùng mù của {xe} thay đổi thế nào?": "{xe}的盲区如何变化？",
  "Vùng đỏ trên mặt đường là chỗ tài xế không thể thấy bạn. Kéo để xoay xe, bấm “Xem khi xe rẽ phải” để thấy thân xe quét qua đâu.":
    "路面上的红色区域是司机看不到你的地方。拖动可旋转车辆，点击“观看车辆右转”可看到车身扫过的范围。",
  "Đổi người đứng quanh xe và bộ gương của xe: vùng đỏ là chỗ tài xế không thể thấy, tính bằng cách dò từng tia nhìn qua kính và qua từng gương.":
    "更换车辆周围的人和车辆的后视镜配置：红色区域是司机看不到的地方，通过逐条追踪穿过车窗和每面后视镜的视线计算得出。",
  "Chế độ xem": "查看模式",
  "Dễ hiểu": "简明",
  "Chi tiết": "详细",
  "Thí nghiệm vùng mù {xe}": "盲区实验——{xe}",
  "Đang tải thí nghiệm…": "正在加载实验…",
  "Thử tính": "动手算一算",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài?": "为什么驾驶室越高，前方盲区越长？",
  "Chọn một loại xe và kéo thanh chiều cao: bạn đứng gần hơn khoảng cách màu đỏ là tài xế không nhìn thấy bạn qua kính chắn gió.":
    "选择一种车辆，拖动身高滑块：如果你站得比红色距离更近，司机就无法透过挡风玻璃看到你。",
  "Vì sao cabin càng cao, vùng mù phía trước càng dài": "为什么驾驶室越高，前方盲区越长",
  "Căn cứ pháp lý": "法律依据",
  "Luật nói gì?": "法律怎么说？",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 không dùng chữ “điểm mù”. Nhưng nhiều quy định giúp tránh tai nạn vì điểm mù: tài xế phải quan sát trước khi rẽ, khi lùi; gặp xe chở hàng nguy hiểm phải giảm tốc độ; xe đạp điện đi đúng làn… Dưới đây là nguyên văn các quy định liên quan.":
    "2024年《道路交通秩序与安全法》没有使用“盲区”一词。但许多规定有助于避免盲区事故：司机转弯、倒车前必须观察；遇到运输危险货物的车辆必须减速；电动自行车必须在正确车道行驶……以下是相关规定的参考译文。",
  "Luật nói gì về điểm mù": "法律关于盲区的规定",
  "Với {xe}": "针对{xe}",
  "Với mọi xe lớn": "针对所有大型车辆",
  "Trích nguyên văn từ Luật số 36/2024/QH15 (hiệu lực từ 01/01/2025). Trang này không nêu mức phạt. Nội dung đang chờ thầy cô đối chiếu văn bản gốc.":
    "《第36/2024/QH15号法律》（自2025年1月1日起施行）的参考译文，以越南语原文为准。本页不列出罚款金额。内容正等待老师对照原文核对。",
  "Ghi nhớ": "牢记",
  "{n} nguyên tắc vàng tránh điểm mù": "避开盲区的{n}条黄金法则",
  "Đọc tiêu đề, đoán xem vì sao – rồi lật thẻ để kiểm tra.": "先读标题，猜猜为什么——再翻开卡片看答案。",
  "{n} nguyên tắc vàng": "{n}条黄金法则",
  Nguồn: "来源",
  "Đây là sản phẩm giáo dục – có thể còn sai sót. Xem mọi nguồn, phần nào chưa kiểm chứng và cách báo sai ở trang <l>Tính minh bạch</l>.":
    "这是一个教育产品，可能仍有错误。所有来源、尚未核实的部分以及报错方式，请见<l>透明度</l>页面。",
  "Đến lượt bạn thử!": "轮到你试试了！",
  "Góc nhìn tài xế – 3 trạm trên đường từ nhà đến trường: ngồi ghế tài xế, đặt đúng vị trí và đến trường an toàn.":
    "司机视角——从家到学校路上的3个关卡：坐上驾驶座，停在正确的位置，安全到校。",
  "Chọn màn chơi": "选择关卡",
  "Ôn bài": "复习",
  "Phòng CSGT Công an TP.HCM": "胡志明市公安交警处",
  "khuyến cáo về điểm mù xe tải, xe container": "关于卡车、集装箱卡车盲区的提醒",
  "Xem {xe} 3D": "查看{xe} 3D",
  "Vùng đỏ: vùng mù (minh hoạ). Cả 6 loại xe vẽ cùng một tỉ lệ.": "红色区域：盲区（示意）。6种车辆按同一比例绘制。",
  "Vùng quét khi rẽ – tránh xa": "转弯扫过区域——远离",
  "{xe} 3D đứng chờ đèn, các vùng mù tô đỏ trên mặt đường": "3D {xe}正在等灯，盲区在路面上标为红色",
  "Vùng mù": "盲区",
  "Thân xe quét qua khi rẽ": "转弯时车身扫过",
  "Xem lại 4 vùng mù": "重新查看4个盲区",
  "Xem khi xe rẽ phải": "观看车辆右转",
  "Kéo để xoay · chụm/cuộn để phóng to": "拖动旋转 · 双指/滚轮缩放",
  "Vùng quét khi rẽ": "转弯扫过区域",
  "Khi xe rẽ phải, thân xe quét qua cả phần mặt đường sọc cam – phần sau xe đi lệch vào phía trong cua. Đứng chờ ở đây là có thể bị cuốn vào gầm xe.":
    "车辆右转时，车身还会扫过橙色条纹区域——车身后部偏向弯道内侧。在这里等候，可能会被卷入车底。",
  "Vùng mù tính theo mô hình hình học, mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Hình vùng mù: dò tia nhìn từ mắt tài xế qua kính và 2 gương chính (mức bắt buộc theo QCVN 09:2024/BGTVT, hướng chỉnh theo QCVN 33:2024/BGTVT), người đi xe đạp. Lời khuyên đối chiếu: {nguon}.":
    "盲区根据几何模型计算，仅作示意；实际车辆因车型而异。盲区形状：从司机眼睛出发，穿过车窗和2面主后视镜（QCVN 09:2024/BGTVT规定的最低要求，按QCVN 33:2024/BGTVT调整角度）追踪视线，对象为骑自行车的人。建议核对来源：{nguon}。",
  "Đèn lùi · tít tít": "倒车灯 · 嘀嘀",
  "Đèn đỏ: đang chờ": "红灯：等待中",
  "Đèn xanh: xe lăn bánh": "绿灯：车辆起步",
  "Xe sau không thấy bạn": "后车看不到你",
  "Bản đồ vùng mù nhìn từ trên xuống": "俯视盲区图",
  "Chưa tải được dữ liệu vùng mù. Bạn tải lại trang thử nhé.": "未能加载盲区数据。请刷新页面再试。",
  "Đang tải bản đồ vùng mù…": "正在加载盲区图…",
  "Bản vẽ vùng mù {xe} nhìn từ trên xuống, {nguoi}, đường viền chính xác theo ô lưới": "{xe}盲区俯视图，{nguoi}，轮廓按网格精确绘制",
  "Thu nhỏ": "缩小",
  "Phóng to bản vẽ": "放大图纸",
  "{xe} 3D với bản đồ vùng mù của {nguoi}": "3D {xe}及{nguoi}的盲区图",
  "Tài xế không thấy": "司机看不到",
  "Chỉ thấy qua gương": "仅能通过后视镜看到",
  "Chỉ thấy qua camera": "仅能通过摄像头看到",
  "Người ở quanh xe": "车辆周围的人",
  "Xe có những gương nào": "车辆配有哪些镜子",
  "{g} (bắt buộc)": "{g}（强制要求）",
  "Góc xem": "视角",
  "Hiện vùng chỉ thấy qua gương": "显示仅能通过后视镜看到的区域",
  "Diện tích tài xế không thấy": "司机看不到的面积",
  Tổng: "合计",
  "So với chỉ có gương chính: vùng mù còn": "与仅有主后视镜相比，盲区剩下",
  "Thêm gương giúp tài xế thấy nhiều hơn – nhưng hình trong gương cầu lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót.":
    "增加后视镜能帮司机看到更多——但凸面镜里的影像很小，司机匆匆一瞥仍容易漏看。",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe. Bản đồ tính bằng cách dò từng tia nhìn từ mắt tài xế qua kính, qua từng gương, có tính phần thân xe che khuất. Theo QCVN 09:2024/BGTVT (Phụ lục C), xe ô tô bắt buộc có ít nhất 2 gương chính, mỗi bên một gương – gương góc rộng, gương sát thân, gương trước đầu xe là tuỳ chọn. Hướng chỉnh và độ cong gương lấy theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Kích thước xe, vị trí ghế lái và chỗ lắp gương vẫn là <b>số giả định</b> (chưa đối chiếu catalogue xe) – hình dạng vùng mù đúng về nguyên lý, con số cụ thể có thể khác trên xe thật.":
    "盲区根据几何模型（司机眼睛位置、驾驶室、后视镜）计算，仅作示意；实际车辆因车型而异。地图通过逐条追踪从司机眼睛出发、穿过车窗和每面后视镜的视线绘制，并计入车身遮挡的部分。根据QCVN 09:2024/BGTVT（附录C），汽车必须至少配备2面主后视镜，每侧一面——广角镜、贴身镜、车前镜为选配。后视镜的调整方向和曲率按QCVN 33:2024/BGTVT规定的必需视野范围设定。车辆尺寸、驾驶座位置和后视镜安装位置仍是<b>假设数值</b>（尚未与车辆目录核对）——盲区形状在原理上正确，具体数字在实车上可能不同。",
  "Mặt cắt đầu {xe} nhìn ngang: tia nhìn của tài xế đi sát mép dưới kính chắn gió; bạn cao {h} mét đứng gần hơn {d} mét trước mũi xe thì bị khuất":
    "{xe}车头侧面剖视图：司机的视线紧贴挡风玻璃下沿；身高{h}米的学生站在车头前{d}米以内就会被遮挡",
  "Mắt tài xế": "司机的眼睛",
  "Vùng tài xế không thấy": "司机看不到的区域",
  "Tia nhìn sát mép dưới kính chắn gió": "紧贴挡风玻璃下沿的视线",
  "Chiều cao của bạn: {h} m": "你的身高：{h} 米",
  "Tính tới đỉnh đầu (đi bộ) hoặc đỉnh mũ bảo hiểm (ngồi trên xe).": "步行时量到头顶，骑车时量到头盔顶。",
  "{h} mét": "{h} 米",
  "Đứng trước mũi {xe} gần hơn khoảng {d} m là tài xế <b>không nhìn thấy bạn</b> qua kính chắn gió.":
    "站在{xe}车头前约{d}米以内，司机就<b>看不到你</b>（透过挡风玻璃）。",
  "Thấy được đầu bạn": "能看到你的头",
  "Bạn cao hơn tia nhìn sát mép kính của {xe}. Nhưng một bạn thấp hơn, hay một bạn đang cúi nhặt đồ sát đầu xe, vẫn có thể bị khuất.":
    "你比越过{xe}玻璃下沿的视线高。但个子更矮的同学，或在车头前弯腰捡东西的人，仍可能被遮挡。",
  "Mắt tài xế càng cao, tia nhìn qua mép kính càng chúc xuống xa phía trước – vùng khuất càng dài. Đây chính là <b>hai tam giác đồng dạng</b> trong môn Toán lớp 8!":
    "司机的眼睛越高，越过玻璃下沿的视线落到越远的前方——被遮挡的区域就越长。这正是八年级数学中的<b>两个相似三角形</b>！",
  "Xem cách tính": "查看计算方法",
  "Mắt tài xế cao <b>{mat} m</b>, lùi sau mũi xe <b>{matLui} m</b>; mép dưới kính cao <b>{kinh} m</b>, lùi <b>{kinhLui} m</b>. Cứ đi về phía trước 1 m, tia nhìn hạ thấp {doc} m. Để hạ từ tầm mắt xuống ngang đầu bạn ({h} m) cần đi ({mat} − {h}) : {doc} ≈ {tuMat} m tính từ mắt, tức khoảng {tuMui} m tính từ mũi xe.":
    "司机眼睛高<b>{mat} 米</b>，在车头后方<b>{matLui} 米</b>；挡风玻璃下沿高<b>{kinh} 米</b>，在车头后方<b>{kinhLui} 米</b>。每向前1米，视线下降{doc}米。要从眼睛高度降到你的头顶（{h} 米），需要({mat} − {h}) : {doc} ≈ {tuMat} 米（从眼睛算起），也就是从车头算起约{tuMui} 米。",
  "Số đo mắt tài xế và mép kính là ước lượng minh hoạ cho từng loại xe; xe thật khác nhau theo đời xe, ghế ngồi và gương nhìn phía trước (nếu có).":
    "司机眼睛和挡风玻璃下沿的数值是各类车辆的示意估算；实际车辆因年款、座椅和车前镜（如有）而异。",
  "Sơ đồ {xe} nhìn từ trên xuống, tô đỏ {vung}": "{xe}俯视示意图，{vung}标为红色",
  "Sơ đồ 4 vùng mù của {xe} nhìn từ trên xuống": "{xe}4个盲区的俯视示意图",
  "Trước: tài xế thấy bạn": "前方：司机看得见你",
  "2 gương chính – mức bắt buộc theo QCVN 09:2024/BGTVT Phụ lục C": "2面主后视镜——QCVN 09:2024/BGTVT附录C规定的最低要求",
  "cấu hình gương ({cauHinh})": "后视镜配置（{cauHinh}）",
  "Tài xế không thấy (vùng mù)": "司机看不到（盲区）",
  "Thấy được (trực tiếp hoặc qua gương)": "看得见（直接或通过后视镜）",
  "Thấy trực tiếp qua kính": "透过玻璃直接看到",
  "Vùng tài xế không thấy {nguoi} – tổng {dt} m²": "司机看不到{nguoi}的区域——共{dt} m²",
  "Gương: {g}.": "后视镜：{g}。",
  " · viền theo ô lưới {o} m (chính xác)": " · 轮廓按{o}米网格绘制（精确）",
  "Hướng chỉnh + độ cong gương theo phạm vi quan sát bắt buộc của QCVN 33:2024/BGTVT. Đầu xe hướng lên trên; chấm xanh lá: mắt tài xế.":
    "后视镜方向和曲率按QCVN 33:2024/BGTVT规定的必需视野设定。车头朝上；绿点：司机的眼睛。",
  "Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe.":
    "盲区根据几何模型（司机眼睛位置、驾驶室、后视镜）计算，仅作示意；实际车辆因车型而异。",
  "Kích thước xe, vị trí ghế lái, chỗ lắp gương là số giả định (chưa đối chiếu catalogue). Dữ liệu {ban}.":
    "车辆尺寸、驾驶座位置、后视镜安装位置为假设数值（未与目录核对）。数据 {ban}。",
  "Trước mũi xe": "车头前方",
  "Bên phải": "右侧",
  "Bên trái": "左侧",
  "Sau đuôi xe": "车尾后方",
  "Phía trước": "前方",
  "Phía sau": "后方",
  "Bản vẽ chính xác": "精确图纸",
  "Từ trên cao": "从高处看",
  "Góc nghiêng": "斜视角",
  "Ghế tài xế": "驾驶座",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}款",
  "điểm {x}": "第{x}点",
  "Luật 36/2024/QH15, {ref}:": "第36/2024/QH15号法律，{ref}：",
  "Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "只有在确保安全、不妨碍其他人和车辆时，才可以改变行驶方向。（参考译文）",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "《道路交通秩序与安全法》第36/2024/QH15号",
  "Hiệu lực từ 01/01/2025. Các đoạn trích (Điều 12, 13, 14, 15, 16, 30, 31, 34, 46, 51) lấy nguyên văn từ tệp luật nhóm dự án cung cấp; máy tự so từng chữ, đúng điều, khoản, điểm.":
    "自2025年1月1日起施行。摘录内容（第12、13、14、15、16、30、31、34、46、51条）逐字取自项目组提供的法律文件；程序逐字核对，条、款、点均准确。",
  "Nghị định số 151/2024/NĐ-CP của Chính phủ": "政府第151/2024/NĐ-CP号议定",
  "Xe ô tô kinh doanh vận tải chuyên chở trẻ em mầm non, học sinh sơn màu vàng đậm, có dấu hiệu nhận biết; hiệu lực từ 01/01/2025. Cần đối chiếu điều, khoản trong văn bản gốc.":
    "运送幼儿园儿童、学生的营运汽车涂成深黄色并带有识别标志；自2025年1月1日起施行。条、款编号仍需对照原文核对。",
  "Khuyến cáo của Cục Cảnh sát giao thông và Phòng CSGT Công an TP.HCM về điểm mù xe tải, xe container":
    "交通警察局和胡志明市公安交警处关于卡车、集装箱卡车盲区的提醒",
  "Không đi gần, đi ngay phía trước đầu xe, đi sát hai bên thành xe hoặc cắt ngang hướng xe; không chạy song song lâu bên xe container. Theo báo Tuổi Trẻ (04/09/2025) và Ngôi Sao (14/06/2026).":
    "不要靠近、紧贴车头前方、紧贴车身两侧行驶或横穿车辆行驶方向；不要长时间与集装箱卡车并行。据《青年报》（2025年9月4日）和Ngôi Sao（2026年6月14日）报道。",
  "Phòng Cảnh sát giao thông Công an TP. Hồ Chí Minh – Nhận biết nguy hiểm và phòng tránh tai nạn giao thông đối với các “Điểm mù” của xe tải, xe container (12/05/2025)":
    "胡志明市公安交警处——识别危险，预防卡车、集装箱卡车“盲区”交通事故（2025年5月12日）",
  "Bài khuyến cáo của Lực lượng CSGT Cát Lái: điểm mù phía trước, phía sau, hai bên hông, khi xe chuyển hướng, trên gương chiếu hậu và cột chữ A; cách nhận biết: nhìn vào kính chiếu hậu thấy tài xế thì tài xế cũng thấy bạn.":
    "吉莱交警队的提醒：前方、后方、两侧、车辆转向时、后视镜以及A柱处的盲区；判断方法：在后视镜里看到司机，司机也就能看到你。",
  "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles (Đại học Loughborough, Anh, 2016)":
    "Summerskill, Marshall – Understanding direct and indirect driver vision from heavy goods vehicles（英国拉夫堡大学，2016）",
  "Nghiên cứu do Giao thông London (TfL) đặt hàng: chiều cao cabin là yếu tố chính quyết định độ lớn vùng mù; xe công trình có vùng khuất phía trước lớn nhất.":
    "伦敦交通局（TfL）委托的研究：驾驶室高度是决定盲区大小的主要因素；工程车辆前方被遮挡的区域最大。",
  "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn":
    "综合自交通警察局的提醒及关于大型车辆盲区的交通安全宣传资料",
  "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.": "项目组需在发布前对照官方提醒进行核对和修改。",
};
export default dict;
