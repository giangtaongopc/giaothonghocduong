// Từ điển Thoát Điểm Mù – nhóm 2 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau.":
    "小孩坐在或玩耍在准备倒车的 SUV 车尾旁；司机从后视镜和后窗可能看不到孩子。",
  "Trẻ nhỏ ngồi chơi sát đuôi xe SUV thấp hơn kính sau, nên tài xế không thấy trẻ qua gương hay kính. Chỉ nhìn gương rồi lùi là đưa xe vào đúng chỗ trẻ ngồi. Dừng lại, kiểm tra trực tiếp quanh đuôi xe và chờ trẻ ra xa rồi mới lùi chậm.":
    "紧靠 SUV 车尾玩耍的小孩比后窗还低，所以司机从后视镜或玻璃都看不到。只看后视镜就倒车，车正好会驶向孩子所在的位置。停车，亲自检查车尾周围，等孩子走远后再慢慢倒车。",
  "Cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em.": "没有检查紧靠车尾的地方是否有孩子就倒车。",
  "Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "停车；直接观察，使用后视镜或摄像头，需要时请人帮忙；确认孩子离开倒车区域后再移动。",
  "Tài xế lên xe lùi ngay, chỉ nhìn gương; trẻ ngồi sát đuôi xe nằm hoàn toàn trong vùng khuất.":
    "司机上车就倒车，只看后视镜；坐在车尾旁的孩子完全处在盲区里。",
  "Tài xế đi một vòng quanh xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm.": "司机绕车走一圈，看到孩子，把孩子带进屋后才慢慢倒车。",
  "Trẻ nhỏ ngồi hoặc chơi sát đuôi xe SUV chuẩn bị lùi; tài xế có thể không nhìn thấy trẻ qua gương và kính sau. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cho xe lùi khi chưa kiểm tra khu vực sát đuôi có trẻ em. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "小孩坐在或玩耍在准备倒车的 SUV 车尾旁；司机从后视镜和后窗可能看不到孩子。危险的成因是倒车时的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“没有检查紧靠车尾的地方是否有孩子就倒车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ là trẻ nhỏ; phương tiện gây nguy cơ chính là SUV hoặc bán tải đang lùi.": "行人是小孩；造成主要危险的车辆是正在倒车的 SUV 或皮卡。",
  "Sân nhà, sân trường hoặc bãi đỗ có trẻ chơi gần mũi và đuôi xe.": "自家院子、校园或停车场，有孩子在车头和车尾附近玩耍。",
  "Trẻ nhỏ thấp hơn mép kính; SUV chuẩn bị lùi; người lái và người trông trẻ.": "比车窗下沿还矮的小孩；准备倒车的 SUV；司机和看护孩子的人。",
  "Giả định: Giao thông rất thưa; nguy cơ vẫn nghiêm trọng ngay trong sân kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车辆很少；即使在封闭的院子里，危险仍然严重。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Không có biển báo đường bộ bắt buộc; biển cảnh báo trẻ em nội bộ nếu cơ sở có sử dụng.":
    "可能适用的标志：不要求设置道路标志；如场所有使用，可设内部儿童警示牌。",
  "Thấp hơn đường nhìn qua kính và gương; trước khi lùi phải kiểm tra trực tiếp quanh xe, không xem camera lùi là bảo đảm tuyệt đối. Phương án an toàn đề xuất: Dừng xe; quan sát trực tiếp, gương/camera và nhờ người hỗ trợ nếu cần; bảo đảm trẻ rời xa vùng lùi mới di chuyển.":
    "孩子低于通过车窗和后视镜的视线；倒车前必须亲自检查车辆四周，不能把倒车摄像头当作绝对保证。建议的安全做法：停车；直接观察，使用后视镜或摄像头，需要时请人帮忙；确认孩子离开倒车区域后再移动。",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế.":
    "卡车慢慢倒进小巷；行人想从车厢后面横穿，而司机的视线受限。",
  "Thùng xe tải dài che người đi bộ khỏi tài xế đang lùi vào hẻm. Người băng ngang sau thùng xe đi đúng vào đường lùi mà tài xế không thấy. Đứng ngoài đường lùi và chờ xe dừng hẳn thì người đi bộ không ở trong vùng nguy hiểm lúc nào.":
    "长长的车厢让倒车入巷的司机看不到行人。从车厢后面横穿的人正好走进司机看不见的倒车路线。站在倒车路线之外，等车完全停下，行人就始终不在危险区域里。",
  "Người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát.": "行人从正在倒车的卡车后面横穿，或司机在盲区未得到确认时倒车。",
  "Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "让人离开倒车路线，等车停下；司机必须检查车后区域、发出信号，需要时请人指挥。",
  "Người đi bộ băng qua sau thùng xe tải đang lùi; tài xế không nhìn thấy, người đi bộ lại tưởng xe sẽ dừng.":
    "行人从正在倒车的卡车后面横穿；司机看不见，行人却以为车会停。",
  "Người đi bộ đứng cách xa, đợi xe tải lùi hẳn vào hẻm rồi mới đi qua.": "行人站在远处，等卡车完全倒进小巷后才走过去。",
  "Khoản về lùi xe là trách nhiệm của tài xế xe tải.": "关于倒车的条款是卡车司机的责任。",
  "Xe tải lùi chậm vào hẻm nhỏ; người đi bộ cố băng ngang phía sau thùng xe trong khi tầm nhìn của tài xế bị hạn chế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: người đi bộ băng sau xe tải đang lùi hoặc tài xế lùi khi điểm mù chưa được kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "卡车慢慢倒进小巷；行人想从车厢后面横穿，而司机的视线受限。危险的成因是倒车时的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“行人从正在倒车的卡车后面横穿，或司机在盲区未得到确认时倒车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ, xe máy và xe đạp điện gần xe tải lùi.": "正在倒车的卡车附近的行人、摩托车和电动自行车。",
  "Đường hẻm nhỏ nhận hàng, phía sau xe tải ít diện tích quan sát.": "用于收货的小巷，卡车后方可观察的空间很小。",
  "Xe tải thùng lùi vào hẻm; người đi bộ cố băng ngang phía sau; người cảnh giới nếu có.": "倒进小巷的厢式卡车；想从后面横穿的行人；如有，则有负责警戒的人。",
  "Giả định: Lưu thông ít nhưng người và xe cùng dùng một không gian rất hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少，但人和车共用非常狭窄的空间。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Có thể bố trí biển hạn chế xe tải hoặc biển công trường tùy nơi; không bắt buộc.":
    "可能适用的标志：可根据地点设置限制卡车标志或施工标志；不强制。",
  "Thùng xe tải che người phía sau; tài xế phải lùi khi điều kiện bảo đảm, có người hướng dẫn khi cần, người đi bộ chờ xe hoàn tất. Phương án an toàn đề xuất: Cách ly đường lùi, chờ xe dừng; người lái phải kiểm tra vùng sau xe, phát tín hiệu, dùng người hướng dẫn khi cần.":
    "车厢挡住后面的人；司机只能在条件安全时倒车，需要时请人指挥，行人等车倒完再走。建议的安全做法：让人离开倒车路线，等车停下；司机必须检查车后区域、发出信号，需要时请人指挥。",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế.":
    "面对面停放的两辆汽车同时倒进共用通道；停放的车辆和柱子挡住了每位司机的侧向视线。",
  "Hai xe đỗ đối diện cùng lùi ra một lối đi, trong khi xe bên cạnh và cột đỗ che tầm nhìn ngang của cả hai tài xế. Mỗi người đều nghĩ lối đi đang trống. Dừng ngay khi thấy xe kia cũng lùi, nhường lượt rồi kiểm tra hai bên thì mỗi lúc chỉ một xe di chuyển.":
    "面对面停放的两辆车倒进同一条通道，旁边的车和柱子挡住了两位司机的侧向视线。双方都以为通道没人。看到对方也在倒车就马上停下，互相让行，检查两边，这样每次只有一辆车移动。",
  "Hai xe cùng lùi mà không nhường và không nhìn chéo hai bên.": "两辆车同时倒车，不让行，也不斜向观察两边。",
  "Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "发现对面的车也在倒车就马上停下；沟通、轮流让行；检查两边后再继续。",
  "Hai tài xế cùng lùi ra lối đi, xe đỗ hai bên và cột che tầm nhìn ngang, hai đuôi xe va nhau.":
    "两位司机同时倒进通道，两旁停放的车和柱子挡住侧向视线，两车车尾相撞。",
  "Bạn lùi rất chậm từng chút, thấy xe đối diện đang lùi thì dừng, nhường xe kia ra trước.": "你一点一点慢慢倒车，看到对面的车也在倒就停下，让对方先出去。",
  "Hai ô tô đỗ đối diện đồng thời lùi ra lối đi chung; xe và cột đỗ che khuất tầm nhìn ngang của mỗi tài xế. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng lùi mà không nhường và không nhìn chéo hai bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "面对面停放的两辆汽车同时倒进共用通道；停放的车辆和柱子挡住了每位司机的侧向视线。危险的成因是倒车时的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“两辆车同时倒车，不让行，也不斜向观察两边”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô trong bãi xe; người đi bộ và xe máy đi ngang lối chung cũng bị ảnh hưởng.": "停车场里的汽车；经过共用通道的行人和摩托车也会受影响。",
  "Bãi xe có hai ô đỗ đối diện và lối chạy chung ở giữa, có thể có cột bê tông.": "停车场里两个面对面的车位，中间是共用通道，可能有混凝土柱子。",
  "Hai ô tô cùng bắt đầu lùi; cột và xe đỗ ở bên cạnh; người điều khiển từng xe.": "两辆同时开始倒车的汽车；旁边的柱子和停放车辆；两车的司机。",
  "Giả định: Tốc độ bãi xe rất chậm, lưu lượng tăng vào lúc trả xe hoặc tan ca. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：停车场内车速很慢，取车或下班时车流增加。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn một chiều và tốc độ nội bộ bãi xe nếu có; không cần biển đường bộ cố định.":
    "可能适用的标志：停车场如有，可设单行和内部限速指示牌；不需要固定的道路标志。",
  "Hai xe lùi có thể cùng vào một điểm giao; phải quan sát chéo, nhường nhau theo tổ chức bãi xe và dừng nếu mất tầm nhìn. Phương án an toàn đề xuất: Dừng ngay khi phát hiện xe đối diện cũng lùi; trao đổi/nhường lượt; kiểm tra hai bên rồi mới tiếp tục.":
    "两辆倒车的汽车可能驶入同一个交汇点；要斜向观察，按停车场安排互相让行，看不清时就停车。建议的安全做法：发现对面的车也在倒车就马上停下；沟通、轮流让行；检查两边后再继续。",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang.":
    "汽车从自家院子或封闭大门倒车上路；围墙挡住了正在经过的自行车和摩托车。",
  "Tường rào cổng nhà che kín hai bên đường, nên tài xế lùi ra không thấy xe đạp, xe máy đang đi ngang. Người đi đường cũng chỉ thấy đuôi xe khi nó đã nhô ra. Lùi thật chậm, dừng ở mép cổng để nhìn hai phía, nhờ người cảnh giới khi cần thì hai bên có thời gian thấy nhau.":
    "大门旁的围墙完全挡住道路两边，倒车出来的司机看不到经过的自行车和摩托车。路人也要等车尾露出来才看得见。慢慢倒车，在门口停下看两边，需要时请人指挥，双方就有时间看见对方。",
  "Lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới.": "从封闭大门快速倒车上路，还相信没有车来。",
  "Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "检查后方和两侧，需要时请人指挥；倒得很慢，只有后方道路安全时才倒。",
  "Ô tô lùi thẳng ra đường; tường rào cao che xe đạp đang đi sát cổng, hai bên chỉ thấy nhau khi đuôi xe đã ra lòng đường.":
    "汽车直接倒上路；高高的围墙挡住紧贴门口经过的自行车，车尾到了路面上双方才看见对方。",
  "Ô tô dừng ở mép cổng, nhích đuôi xe thật chậm (tốt nhất có người đứng ngoài hướng dẫn), chờ xe đạp qua rồi mới lùi ra.":
    "汽车停在门口，非常慢地把车尾往外移（最好有人在外面指挥），等自行车过去后才倒出来。",
  "Ô tô lùi từ sân nhà hoặc cổng kín ra đường; tường rào che khuất xe đạp và xe máy đang đi ngang. Cơ chế nguy hiểm là điểm mù khi lùi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lùi nhanh từ cổng kín ra đường và tin rằng không có xe tới. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车从自家院子或封闭大门倒车上路；围墙挡住了正在经过的自行车和摩托车。危险的成因是倒车时的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“从封闭大门快速倒车上路，还相信没有车来”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô lùi từ nhà; xe đạp, xe máy và người đi bộ chạy dọc phố.": "从家里倒车出来的汽车；沿街经过的自行车、摩托车和行人。",
  "Cổng nhà kín, tường rào cao sát ranh đường, xe phải lùi ngang lối đi bộ.": "封闭的大门，高墙紧贴边界，汽车必须倒车穿过人行通道。",
  "Ô tô từ sân nhà; xe đạp hoặc xe máy đi ngang ngoài cổng; tường chắn hai bên.": "从院子出来的汽车；从门外经过的自行车或摩托车；两侧的围墙。",
  "Giả định: Sáng đi học và chiều tan tầm có nhiều xe hai bánh; nguy hiểm cả khi ít người. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：早上上学和傍晚下班时两轮车很多；人少时同样危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển khu dân cư hoặc giới hạn tốc độ có thể có; không đặt biển bắt buộc riêng tại từng cổng.":
    "可能适用的标志：可能有居民区或限速标志；不要求在每个大门单独设置标志。",
  "Tường cổng che cả hai phía; ưu tiên bố trí người quan sát ngoài cổng hoặc dừng kiểm tra, không lùi mù qua vỉa hè. Phương án an toàn đề xuất: Kiểm tra phía sau–hai bên, nhờ người cảnh giới nếu cần; lùi rất chậm và chỉ tiến hành khi đường phía sau an toàn.":
    "门墙挡住两边；最好安排人在门外观察，或停车检查，不要在看不见的情况下倒车穿过人行道。建议的安全做法：检查后方和两侧，需要时请人指挥；倒得很慢，只有后方道路安全时才倒。",
  "Một trẻ nhỏ ở trong vòng đỏ phía sau chiếc SUV màu xám trước cửa ga-ra.": "车库门前，灰色 SUV 后面的红圈里有一个小孩。",
  "Trẻ ở ngay vùng mù phía sau SUV, nơi tài xế khó thấy trước khi lùi.": "孩子就在 SUV 后方的盲区里，司机倒车前很难看到这个位置。",
  "Người áo xanh đứng trong vòng đỏ ở miệng hẻm, cạnh phía sau xe tải thùng trắng đang lùi.":
    "穿蓝衣服的人站在巷口的红圈里，旁边是正在倒车的白色厢式卡车车尾。",
  "Thùng xe tải che người đi bộ đang đứng sát phía xe lùi vào hẻm.": "卡车车厢挡住了站在倒车一侧旁边的行人。",
  "Hai ô tô xanh và đỏ cùng lùi vào lối đi giữa hai dãy xe đỗ đối diện.": "蓝色和红色两辆汽车同时倒进两排相对停放车辆之间的通道。",
  "Xe đỗ và cột trong bãi hạn chế góc nhìn khi hai ô tô cùng lùi ra lối chung.": "两辆车同时倒进共用通道时，停放的车辆和柱子限制了视野。",
  "Ô tô xanh lùi chéo qua cổng tường xám khi một người đi xe đạp tới sát bờ đường.": "蓝色汽车斜着从灰墙大门倒出，一名骑自行车的人正到路边。",
  "Tường cạnh cổng che xe đạp cho tới khi ô tô đã lùi ra gần lòng đường.": "大门旁的墙挡住了自行车，直到汽车倒到接近路面时才看得见。",
};
export default dict;
