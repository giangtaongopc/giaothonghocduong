// Từ điển SEO (tiêu đề, mô tả trang, HTML xuất sẵn) (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Mũ bảo hiểm đạt chuẩn: cấu tạo, nhãn và dấu CR": "越南摩托车头盔：结构、标签与 CR 合规标志",
  "Xem các loại mũ bảo hiểm và từng bộ phận. Học cách đọc nhãn, nhận ra dấu hợp quy CR và chọn mũ vừa đầu.":
    "了解头盔的类型和部件，学会读标签、辨认越南 CR 合规标志并选择合适的尺码。",
  "Nhận biết xe trên đường: xe đạp điện, xe máy và ô tô": "越南道路车辆辨识：电动自行车、摩托车和汽车",
  "Phân biệt các loại xe qua đặc điểm nhận biết, xem xe nào thuộc nhóm ưu tiên và thực hành ghép biển báo với xe.":
    "根据外观特征区分车型，认识享有优先通行权的车辆，并练习将交通标志与车辆配对。",
  "Cấu tạo xe đạp, xe điện và xe máy qua mô hình 3D": "用 3D 模型认识自行车、电动车和摩托车的结构",
  "Bóc tách mô hình 3D để xem từng bộ phận của xe. Chọn phanh, đèn hoặc bộ phận khác để đọc công dụng và căn cứ liên quan.":
    "拆解 3D 模型，了解刹车、车灯等部件的用途，并查看越南相关规范。",
  "Kiểm tra xe trước khi đi: phanh, đèn, còi và lốp": "骑车前检查：刹车、车灯、喇叭和轮胎",
  "Thử kiểm tra xe đạp, xe điện hoặc xe gắn máy. Quan sát từng bộ phận, chọn Đạt hoặc Cần sửa rồi quyết định xe có nên đi tiếp.":
    "通过越南道路安全练习检查自行车、电动两轮车或轻便摩托车，判断哪些部件合格、哪些需要维修。",
  "Sạc pin xe điện an toàn: nhận ra nguy cơ cháy": "电动车安全充电：识别火灾隐患",
  "Tìm nguy cơ trong góc sạc mô phỏng, từ sạc qua đêm đến đồ dễ cháy gần xe, rồi đọc cách sửa từng lỗi.":
    "在越南安全教学模拟中找出通宵充电、车辆旁放置易燃物等隐患，再查看各项改进方法。",
  "Con đường đến trường: cách đi an toàn và ghép biển báo": "越南上学路：安全通行与交通标志练习",
  "Qua 13 trạm, nhận biết các đoạn đường thường gặp như ngã tư, vòng xuyến và cổng trường, rồi luyện chọn biển báo phù hợp.":
    "在 13 个学习站认识十字路口、环岛和学校门口等场景，学习安全通行并练习选择合适的交通标志。",
  "Điểm nguy hiểm trên đường đến trường qua ảnh học sinh": "越南上学路上的危险地点：学生照片记录",
  "Xem học sinh ghi nhận những điểm nguy hiểm trên đường đến trường. Thầy cô duyệt bài trước khi đăng, khuôn mặt và biển số được làm mờ.":
    "了解学生如何记录上学路上的危险地点。教师审核后才发布，照片中的人脸与车牌均作模糊处理。",
  "Đi trong ngõ, hẻm an toàn: mép đường và lối ra khuất": "越南狭窄巷道：步行位置与视线受阻的出口",
  "Nhận biết ngõ hẹp, học cách đi bộ khi không có vỉa hè và quan sát khi xe đạp ra đầu ngõ bị che tầm nhìn.":
    "了解没有人行道时该走哪里，以及骑自行车从视线受阻的巷口出来时应观察什么。",
  "Đi đường làng an toàn: gia súc, ổ gà và biển cảnh báo": "越南乡村道路：牲畜、坑洼与警告标志",
  "Tập nhận biết biển cảnh báo gia súc và đường gồ ghề. Học cách quan sát, giảm tốc và chờ khi có vật nuôi qua đường.":
    "辨认牲畜和路面不平警告标志，学习遇到牲畜穿过道路时如何减速、观察和等待。",
  "Qua cầu hẹp và đường ngầm: nhường xe, tránh nước tràn": "越南窄桥与漫水路段：让车及避开流水",
  "Học khi nào nên chờ ở đầu cầu hẹp và vì sao phải tránh đường ngầm có nước tràn. Luyện nhận biết biển báo phù hợp.":
    "学习什么时候应在窄桥入口等候、为何要避开流水漫过的路段，以及如何识别相关警告标志。",
  "Qua đường ngang đường sắt: đèn đỏ, rào chắn và vạch dừng": "越南铁路道口：红灯、栏杆和停止线",
  "Nhận biết tín hiệu đường ngang, nơi dừng trước vạch và cách quan sát hai phía tại chỗ không có người gác hoặc rào chắn.":
    "辨认铁路道口信号，了解应在哪里停车，以及在无人看守、无栏杆时如何观察两侧。",
  "Đi đường phố lớn: làn xe đạp và điểm mù xe tải, xe buýt": "越南城市大路：自行车道与车辆盲区",
  "Nhận biết phần đường dành cho xe thô sơ và những vị trí tài xế xe tải, xe buýt khó nhìn thấy khi đi trên đường nhiều làn.":
    "认识非机动车通行区域，并了解在多车道道路上哪些位置容易落入卡车和公交车司机的视线盲区。",
  "Qua ngã tư an toàn: đèn giao thông, vạch dừng và xe rẽ": "越南十字路口：信号灯、停止线与转弯车辆",
  "Học cách đọc tín hiệu đèn, nhận biết vạch dừng và quan sát xe rẽ khi đi bộ qua đường ở ngã tư.":
    "学习看交通信号灯、辨认停止线，并在十字路口步行过街时观察转弯车辆。",
  "Qua vòng xuyến: nhận biết biển và nhường đường đúng bên": "越南环岛：识别标志与确定让行方向",
  "So sánh nút giao có và không có báo hiệu vòng xuyến để biết phải nhường xe từ phía nào. Luyện nhận biết biển báo.":
    "比较有无环岛标志的路口，学习应向哪一侧来车让行，并练习辨认相关标志。",
  "Đi qua đoạn đường thi công an toàn: cách đi và biển báo": "安全通过越南施工路段：标志与通行路线",
  "Nhận biết biển công trường, rào chắn và lối đi được hướng dẫn. Tập quan sát và giảm tốc khi đường thu hẹp.":
    "认识施工标志、围栏与指引路线，练习在道路变窄时观察前方并减速。",
  "Đi xe buýt đến trường: chờ xe, lên xuống và qua đường": "越南公交站：候车、上下车与安全过街",
  "Học cách chờ và lên xuống ở điểm dừng xe buýt, nhận biết biển điểm dừng và chọn lúc, chỗ an toàn để qua đường sau khi xuống.":
    "学习在哪里候车、怎样辨认公交站标志，以及下车后选择合适的时间和地点过街。",
  "Đi bộ qua đường an toàn: vạch kẻ, đèn và cầu vượt": "越南行人过街：信号灯、斑马线与人行天桥",
  "Nhận biết nơi sang đường dành cho người đi bộ. Học cách quan sát và ra hiệu khi không có đèn, vạch kẻ, cầu vượt hay hầm chui.":
    "辨认可供行人过街的地点，并学习没有过街设施时如何观察车流和示意。",
  "An toàn trước cổng trường: đi trên vỉa hè và qua đường": "越南学校门口：安全步行与过街",
  "Nhận biết biển cảnh báo trẻ em. Học cách đi trên vỉa hè và qua đường tại vạch khi cổng trường đông lúc tan học.":
    "辨认儿童警告标志，学习放学高峰如何走人行道、在指定地点过街。",
  "Đi đường đèo an toàn: cua gấp, dốc và đá lở": "越南山路：急弯、陡坡与落石",
  "Nhận biết biển cua nguy hiểm, dốc và đá lở. Học cách quan sát, giảm tốc khi đường hẹp, trơn hoặc có sương.":
    "辨认急弯、陡坡和落石警告标志，学习道路狭窄、湿滑或有雾时如何观察和减速。",
  "Qua bến phà, bến đò an toàn: lên xuống và mặc áo phao": "越南渡口与渡船：排队、上下船与穿救生衣",
  "Học cách xếp hàng, lên xuống theo hướng dẫn và mặc áo phao khi đi đò. Nhận biết biển báo ở bến và trên đường thủy.":
    "学习排队、听从指引上下船和乘小渡船时穿救生衣，并辨认渡口与水上交通标志。",
  "Giao Thông Học Đường – Luật giao thông Việt Nam và điểm mù": "越南交通法规与车辆盲区3D模拟 | Giao Thông Học Đường",
  "Giao Thông Học Đường (giaothonghocduong.com) giúp học sinh học luật giao thông Việt Nam, luyện nhường đường và khám phá điểm mù xe lớn bằng mô phỏng 3D.":
    "在 Giao Thông Học Đường（giaothonghocduong.com）学习越南交通法规、练习路口让行，并通过3D模拟认识大型车辆的盲区。",
  "Biển báo quanh trường: 4 nhóm biển thường gặp": "越南学校周边交通标志：四类常见标志",
  "Giao Thông Học Đường – Đi học an toàn": "Giao Thông Học Đường – 安全上学",
  "Giao Thông Học Đường (giaothonghocduong.com) – website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, tình huống 3D và trò chơi.":
    "Giao Thông Học Đường（giaothonghocduong.com）——免费网站，通过简短课程、3D 情境和游戏，帮助学生了解交通法规和大型车辆的盲区。",
  "7 bài kiến thức an toàn giao thông cho học sinh": "7 节面向学生的交通安全课",
  "Biển báo quanh trường, xe đạp điện, mũ bảo hiểm, đi đúng làn, qua giao lộ, đi bộ qua đường, điểm mù xe lớn – mỗi bài khoảng 3 phút, có câu hỏi ôn tập và căn cứ luật.":
    "学校周边的标志、电动自行车、头盔、按车道行驶、通过路口、步行过马路、大型车辆盲区——每课约 3 分钟，附复习题和法律依据。",
  "Hỏi – đáp an toàn giao thông, điểm mù xe lớn": "交通安全问答——大型车辆盲区",
  "Điểm mù xe tải ở đâu, dừng đèn đỏ cạnh xe lớn đứng chỗ nào, xe đạp điện đi làn nào, nhường đường ở vòng xuyến… – trả lời ngắn, kèm nguyên văn Luật 36/2024/QH15.":
    "卡车盲区在哪里，红灯时在大车旁边应停在哪里，电动自行车走哪条车道，环岛如何让行……——简短回答，附第 36/2024/QH15 号法律原文。",
  "Tình huống trên đường đến trường – luyện xử lý 60 giây": "上学路上的情境——60 秒应对练习",
  "Các tình huống 3D trên đường đến trường: xem cảnh, dừng đúng lúc nguy hiểm, chọn cách xử lý và thấy hậu quả, kèm giải thích và căn cứ luật.":
    "上学路上的 3D 情境：观看场景，在危险时刻暂停，选择处理方式并看到后果，附解释和法律依据。",
  "Tình huống biến đổi – mỗi lần chơi một cảnh mới": "变化情境——每次玩都是新场景",
  "Máy tự sinh cảnh mới từ các tình huống đã duyệt: đổi xe, tốc độ, vị trí nhưng giữ nguyên bài học, có bảng xếp hạng.":
    "电脑根据已审核的情境生成新场景：车辆、速度、位置会变，但课程内容不变，并设有排行榜。",
  "Xe nào đi trước? Luyện nhường đường theo luật": "谁先走？练习依法让行",
  "Máy tự sinh ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên và tự giải theo Luật 36/2024/QH15, lời giải từng bước có căn cứ.":
    "电脑自动生成带标志、信号灯和优先车辆的丁字路口、十字路口和环岛，并依据第 36/2024/QH15 号法律求解，逐步给出有依据的解答。",
  "Tự dựng ngã tư – đặt xe, chọn đèn, xem lời giải": "自建十字路口——摆放车辆、选择信号灯、查看解答",
  "Tự đặt xe vào ngã tư, chọn đèn tín hiệu chạy theo chu kỳ, đèn mũi tên hoặc biển ưu tiên; lời giải xe nào đi trước tự cập nhật theo màu đèn.":
    "在十字路口自行摆放车辆，选择按周期变化的信号灯、箭头灯或优先标志；谁先走的解答会随灯色自动更新。",
  "Thi thử sa hình A1 mô phỏng 3D": "A1 场地考试 3D 模拟练习",
  "Chạy thử 4 bài sa hình hạng A1 (hình số 8, đường thẳng, vạch cản, gồ ghề) trên điện thoại, bàn phím hoặc tay cầm game, chấm 100 điểm.":
    "在手机、键盘或游戏手柄上练习 A1 级 4 项场地考试（8 字形、直线、障碍线、颠簸路面），满分 100 分。",
  "Góc nhìn tài xế – điểm mù xe lớn 3D": "司机视角——大型车辆盲区 3D",
  "Ngồi ghế tài xế xe lớn trong cảnh 3D trên đường đến trường: nhận ra điểm mù, chọn chỗ dừng an toàn, nhận huy hiệu.":
    "在上学路上的 3D 场景中坐上大型车辆的驾驶座：找出盲区，选择安全的停车位置，获得徽章。",
  "Góc nhìn đa tình huống – điểm mù xe lớn qua 8 tình huống": "多情境视角——8 个情境中的大型车辆盲区",
  "Ngồi ghế tài xế xe tải, xe buýt, container, xe bồn, xe trộn bê tông trong 8 tình huống có đèn tín hiệu thật: rẽ phải, lùi, chuyển làn, cổng trường, ban đêm. Gương chiếu hậu thật trên mọi xe.":
    "在 8 个有真实信号灯的情境中坐上卡车、公交车、集装箱车、罐车、混凝土搅拌车的驾驶座：右转、倒车、变道、校门口、夜间。每辆车都有真实的后视镜。",
  "Chơi nhanh – thi cả lớp bằng mã 6 số": "快速游戏——全班用 6 位码比赛",
  "Thầy cô tạo phòng, học sinh vào bằng mã 6 chữ số, chơi câu hỏi an toàn giao thông theo đội, chiếu kết quả lên máy chiếu.":
    "老师创建房间，学生用 6 位数字码加入，分队回答交通安全题，并在投影上查看结果。",
  "Hoạt động – album ảnh, bài viết, video": "活动——相册、文章、视频",
  "Album ảnh, bài viết và video các buổi trải nghiệm an toàn giao thông, thi đấu, gian hàng của Giao Thông Học Đường cùng bài học sinh gửi.":
    "Giao Thông Học Đường 交通安全体验活动、竞赛、展位的相册、文章和视频，以及学生投稿。",
  "Điểm nguy hiểm quanh trường – học sinh gửi": "学校周边危险地点——学生投稿",
  "Học sinh chụp và kể lại những chỗ nguy hiểm trên đường đến trường; thầy cô duyệt trước khi đăng, khuôn mặt và biển số đã được làm mờ.":
    "学生拍摄并讲述上学路上的危险地点；老师审核后才发布，人脸和车牌已模糊处理。",
  "Gửi bài điểm nguy hiểm quanh trường": "投稿学校周边危险地点",
  "Học sinh gửi ảnh và mô tả một chỗ nguy hiểm trên đường đến trường.": "学生发送上学路上某个危险地点的照片和描述。",
  "Yêu cầu gỡ ảnh": "申请撤下照片",
  "Cách yêu cầu gỡ ảnh có em hoặc con em mình trên trang Hoạt động của Giao Thông Học Đường.":
    "如何申请撤下 Giao Thông Học Đường 活动页面上有你或你孩子的照片。",
  "Bảng xếp hạng": "排行榜",
  "Bảng xếp hạng theo ngày, tuần, tháng, theo trường và lớp của người chơi Giao Thông Học Đường.":
    "Giao Thông Học Đường 玩家排行榜：按日、周、月，按学校和班级。",
  "Tra cứu chứng nhận": "证书查询",
  "Tra cứu chứng nhận hoàn thành do Giao Thông Học Đường cấp bằng mã chứng nhận.": "用证书编号查询 Giao Thông Học Đường 颁发的结业证书。",
  "Tính minh bạch – nguồn và độ chính xác": "透明度——来源与准确性",
  "Nội dung luật trên Giao Thông Học Đường lấy từ đâu, đối chiếu thế nào, phần nào là lời khuyên an toàn chứ không phải câu chữ của luật.":
    "Giao Thông Học Đường 上的法律内容来自哪里、如何核对，哪些部分是安全建议而非法律原文。",
  "Nguồn tài liệu và tài nguyên": "参考资料与资源",
  "Danh sách văn bản, tài liệu, phông chữ, thư viện và tài nguyên dùng trong Giao Thông Học Đường.":
    "Giao Thông Học Đường 使用的文件、资料、字体、程序库和资源列表。",
  "Chính sách dữ liệu": "数据政策",
  "Giao Thông Học Đường thu những dữ liệu gì của học sinh, dùng để làm gì và cách xoá.": "Giao Thông Học Đường 收集学生哪些数据、用于什么以及如何删除。",
  "Điều khoản sử dụng": "使用条款",
  "Điều khoản sử dụng website Giao Thông Học Đường (giaothonghocduong.com).": "Giao Thông Học Đường 网站（giaothonghocduong.com）使用条款。",
  "Trang chủ": "首页",
  "Kiến thức": "知识",
  "Điểm mù xe lớn": "大型车辆盲区",
  "An toàn": "安全",
  "Suýt va chạm": "差点相撞",
  "Va chạm": "碰撞",
  "Tình huống": "情景",
  "Góc nhìn đa tình huống": "多情境视角",
  "Giao Thông Học Đường": "Giao Thông Học Đường",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "《道路交通秩序与安全法》第36/2024/QH15号",
  "bản dịch tham khảo": "参考译文",
  "Nguyên văn tiếng Việt:": "越南语原文：",
  "Điểm mù xe lớn 3D": "大型车辆盲区 3D",
  "Tình huống trên đường đến trường": "上学路上的情境",
  "Xe nào đi trước?": "哪辆车先行？",
  "Sa hình A1": "A1 场地考试",
  "Hỏi – đáp": "问答",
  "Mục chính": "主菜单",
  "Giao Thông Học Đường là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước.": "Giao Thông Học Đường 是学生项目，不是国家机关的信息网站。",
  "Facebook Giao thông học đường": "Giao thông học đường Facebook 主页",
  "Nguồn và độ chính xác": "来源与准确性",
  "Giao Thông Học Đường (giaothonghocduong.com) là website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn: học bài ngắn trước, rồi luyện bằng cảnh 3D, tình huống trên đường đến trường và trò chơi. Chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.":
    "Giao Thông Học Đường（giaothonghocduong.com）是一个免费网站，帮助学生了解交通法规和大型车辆的盲区：先学简短课程，再通过 3D 场景、上学路上的情境和游戏练习。直接在电脑、手机浏览器上运行，无需安装。",
  Học: "学习",
  "Điểm mù 6 loại xe lớn (3D)": "6 类大型车辆的盲区（3D）",
  "Luyện tập": "练习",
  "Tự dựng ngã tư": "自己搭建路口",
  "Chơi nhanh cả lớp": "全班快速游戏",
  "Câu hỏi thường gặp": "常见问题",
  "Khám phá kiến thức giao thông": "探索交通知识",
  "Bài {n}: {x}": "第 {n} 课：{x}",
  "Điều cần nhớ": "要点",
  "Thẻ ghi nhớ": "记忆卡片",
  "Câu hỏi ôn tập": "复习题",
  "Đáp án: {x}.": "答案：{x}。",
  Nguồn: "来源",
  "Điểm mù của {xe}": "{xe}的盲区",
  "Các vùng điểm mù": "盲区范围",
  "Ba điều cần nhớ": "需要记住的三件事",
  "Thông tin thêm": "更多信息",
  "Nguồn: {x}": "来源：{x}",
  "Luật nói gì?": "法律怎么说？",
  "Xem điểm mù các loại xe khác": "查看其他车型的盲区",
  "Bài học": "课程",
  "Kỹ năng an toàn (không phải câu chữ của luật): {x}": "安全技能（不是法律原文）：{x}",
  "Căn cứ": "依据",
  "Trên web, tình huống chạy bằng cảnh 3D: xem, dừng đúng lúc nguy hiểm, chọn cách xử lý rồi thấy hậu quả.":
    "在网站上，情境以 3D 场景播放：观看，在危险时刻暂停，选择处理方式并看到后果。",
  "Hỏi – đáp an toàn giao thông": "交通安全问答",
  "(Lời khuyên an toàn – không phải câu chữ của luật.)": "（安全建议——不是法律原文。）",
  "Căn cứ: Luật 36/2024/QH15, {dieu}, {khoan}.": "依据：第 36/2024/QH15 号法律，{dieu}，{khoan}。",
  "Trang này là ứng dụng chạy trên trình duyệt – hãy mở bằng trình duyệt có bật JavaScript để sử dụng.":
    "本页面是在浏览器中运行的应用——请使用已启用 JavaScript 的浏览器打开。",
  "Luật 36/2024/QH15": "第 36/2024/QH15 号法律",
  "Xe lớn: {xe}": "大型车辆：{xe}",
  "ban đêm": "夜间",
  "Bài học: {x}": "要点：{x}",
  "Lời khuyên an toàn: {x}": "安全建议：{x}",
  "Căn cứ: {x}.": "依据：{x}。",
  "Góc nhìn đa tình huống – điểm mù xe lớn": "多情境视角——大型车辆盲区",
  "Người chơi tự chọn tình huống, không cần theo thứ tự. Mỗi tình huống: đèn tín hiệu đổi màu thật, người đi đường và xe cộ chạy thật; theo dõi kính chắn gió và gương chiếu hậu, chạm vào người mình thấy, tự quyết định lúc nào cho xe đi – rồi xem lại từ trên cao, kèm căn cứ luật trích nguyên văn.":
    "玩家可自由选择情境，无需按顺序。每个情境中，信号灯真实变色，行人和车辆真实移动；观察挡风玻璃和后视镜，点击你看到的人，自己决定何时起步——然后从高处回放，并附上法律依据原文。",
  "Hai chế độ: Ít xe (chỉ người, xe thuộc tình huống) và Nhiều xe (thêm dòng ô tô, xe máy, xe buýt… dừng đèn đỏ, xếp hàng). Khi xem lại có thể ngồi vào xe khác – xe máy, xe đạp điện, ô tô, xe buýt – để thấy gương chiếu hậu của chính xe đó.":
    "两种模式：少车（只有情境中的人和车）和多车（增加小汽车、摩托车、公交车……在红灯前停车排队）。回放时可以坐进其他车辆——摩托车、电动自行车、小汽车、公交车——查看那辆车自己的后视镜。",
  "Khởi động – Ngồi ghế tài xế": "热身——坐上驾驶座",
  "5 tình huống xe tải đứng yên: nhìn kính và cả 3 gương, chạm vào mọi xe máy thấy được, rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "5 个卡车静止情境：看挡风玻璃和全部 3 面后视镜，点击能看到的每辆摩托车，然后从高处查看司机看不到哪些车。",
  "{n} tình huống động": "{n} 个动态情境",
  "Vị trí người đi đường bị khuất được tính bằng cùng phép tính tầm nhìn từ ghế lái (cabin, gương) với các trang Điểm mù xe lớn; tốc độ, thời gian đèn là thông số trò chơi, không phải số liệu quy định.":
    "被遮挡的行人位置使用与“大型车辆盲区”页面相同的驾驶座视野计算（驾驶室、后视镜）；速度和信号灯时长是游戏参数，不是规定数据。",
  "Góc nhìn tài xế": "司机视角",
  "Xem thêm Điều khoản sử dụng": "另请参阅使用条款",
  "{x} – bài học an toàn giao thông": "{x}——交通安全课",
  "Bài học ngắn khoảng 3 phút cho học sinh, có thẻ ghi nhớ và câu hỏi ôn tập.": "约 3 分钟的学生短课，含记忆卡片和复习题。",
  "Điểm mù {xe} – mô phỏng 3D": "{xe}盲区——3D 模拟",
  "{x} – tình huống trên đường đến trường": "{x}——上学路上的情境",
  "Mô phỏng tình huống giao thông": "交通情境模拟",
  "Mô phỏng tình huống giao thông – cho xe chạy theo luật, xem vì sao": "交通情境模拟——车辆按法律行驶，看清原因",
  "Dựng ngã tư có đèn, biển, xe ưu tiên; xem đoạn đường gần trường học, công trường, xe chữa cháy; cho xe chạy theo Luật 36/2024 kèm lời giải và căn cứ.":
    "搭建有信号灯、标志、优先车辆的路口；观看学校附近、施工路段、消防车经过的路段；车辆按第36/2024号法律行驶，附讲解和依据。",
  "Thoát Điểm Mù": "走出盲区",
  "Tất cả các nhóm Thoát Điểm Mù": "走出盲区 – 全部分组",
  "Vai của bạn: {vai}. Loại điểm mù: {loai}.": "你的角色：{vai}。盲区类型：{loai}。",
};
export default dict;
