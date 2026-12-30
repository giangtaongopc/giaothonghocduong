// Từ điển Thoát Điểm Mù – nhóm 14 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người.":
    "载货卡车驶下渡口引桥坡道，车身挡住紧贴旁边走动的行人；司机或后方车辆可能看不到人。",
  "Xe tải xuống dốc cầu dẫn bến phà, thân xe che người đi bộ sát bên khỏi tài xế và các xe phía sau. Người đi sát đuôi hay hông xe tải nằm ở chỗ không ai nhìn thấy. Đứng ngoài lối xe chạy và chờ xe lên xuống xong theo hướng dẫn của nhân viên phà.":
    "卡车驶下渡口坡道时，车身让司机和后方车辆都看不到紧贴旁边的行人。紧靠卡车车尾或侧面走的人，处在谁也看不见的位置。站在车辆通道之外，按渡口工作人员的指示，等车辆上下完再走。",
  "Đi bộ sát đuôi xe tải đang lên/xuống phà.": "紧跟正在上/下渡船的卡车车尾行走。",
  "Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "听从渡口工作人员指示；等机动车按顺序上/下完，站在车辆移动范围之外。",
  "Bạn đi bộ xuống phà cùng lúc với xe tải, sát hông phải của xe. Chỗ này là điểm mù, tài xế không thấy bạn. Vừa xuống tới sàn phà, xe đánh lái sang phải để vào hàng đỗ và ép trúng bạn.":
    "你与卡车同时走下渡船，紧贴车的右侧。这里是盲区，司机看不见你。刚下到甲板，车就向右打方向进入停车队列，撞到了你。",
  "Bạn đứng ở khu chờ trên bờ, cách xa lối xe chạy. Xe tải xuống phà trước và dừng hẳn. Nhân viên bến phà ra hiệu, bạn nhìn lại hai bên rồi mới đi bộ xuống, vào lối dành cho hành khách.":
    "你站在岸上等候区，远离车辆通道。卡车先下船并完全停住。渡口工作人员示意后，你再看两边，然后走下去，进入乘客通道。",
  "Xe tải chở hàng xuống dốc cầu dẫn của bến phà, thân xe che người đi bộ di chuyển sát bên; tài xế hoặc xe phía sau có thể không nhìn thấy người. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ sát đuôi xe tải đang lên/xuống phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "载货卡车驶下渡口引桥坡道，车身挡住紧贴旁边走动的行人；司机或后方车辆可能看不到人。危险的成因是盲区加上渡口的交通冲突：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧跟正在上/下渡船的卡车车尾行走”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe tải xuống phà, người đi bộ đi sát cạnh bị thân xe che.": "驶下渡船的卡车；紧贴旁边、被车身挡住的行人。",
  "Dốc cầu dẫn bến phà, mặt đường hẹp, khu vực xếp hàng và hành khách.": "渡口坡道，路面狭窄，有排队区和乘客。",
  "Xe tải đang xuống dốc; hành khách đi bộ; nhân viên bến phà.": "正在下坡的卡车；步行乘客；渡口工作人员。",
  "Giả định: Dồn đông theo chuyến phà, hành khách đi bộ xen lẫn xe hàng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：随每班渡船集中，步行乘客与货车混在一起。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.217 bến phà trên đường tiếp cận; biển nội quy và hiệu lệnh nhân viên.":
    "可能适用的标志：接近道路上设渡口标志 W.217；规定标牌和工作人员的指挥。",
  "Giữ hành lang người đi bộ tách khỏi xe tải trên dốc, tuân theo điều phối tại bến, không đi sát bên thân xe lớn. Phương án an toàn đề xuất: Tuân thủ hướng dẫn nhân viên phà; chờ xe cơ giới hoàn tất việc lên/xuống theo thứ tự, đứng ngoài vùng di chuyển của xe.":
    "坡道上要把行人通道与卡车分开，听从渡口调度，不要紧贴大型车辆侧面走。建议的安全做法：听从渡口工作人员指示；等机动车按顺序上/下完，站在车辆移动范围之外。",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính.":
    "摩托车从渡口引道驶上省道；等候渡船的车列或售货摊挡住了主路车流。",
  "Hàng xe chờ phà và quầy bán hàng che tầm nhìn từ đường dẫn bến phà ra tỉnh lộ. Người đi xe máy ra không thấy xe trên đường chính, và xe đó cũng không thấy họ. Dừng ở mép đường, nhìn hai phía rồi nhường xe đường chính trước khi lên.":
    "等船的车列和售货摊挡住了从渡口引道看省道的视线。驶出的骑车人看不见主路的车，那辆车也看不见他。停在路边，看两边，让主路车辆先行后再上路。",
  "Xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát.": "摩托车从渡口直接驶上主路，没有观察。",
  "Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.": "停在汇入道路的边缘，看两边，让主路车辆先行，安全时才上路。",
  "Vừa rời bến phà, bạn chạy thẳng ra tỉnh lộ để rẽ phải. Hàng xe chờ phà và quầy bán hàng ở góc đường che hết phía bên trái. Ló ra khỏi quầy hàng mới thấy ô tô đang tới, cả hai đều phanh không kịp.":
    "刚离开渡口，你就直接驶上省道右转。等船的车列和路口的售货摊完全挡住左侧。越过摊位才看见汽车驶来，双方都来不及刹车。",
  "Tới gần tỉnh lộ, bạn giảm tốc, xi nhan phải và dừng trước vạch. Quầy hàng còn che bên trái nên bạn nhích lên từng chút tới mép đường, nhìn cả hai phía. Có ô tô đang tới, bạn nhường cho xe đi qua rồi mới rẽ phải.":
    "接近省道时，你减速，打右转向灯，停在线前。摊位仍挡住左侧，你一点一点移到路边，看两边。有汽车驶来，你让它过去后才右转。",
  "Xe máy đi từ đường dẫn bến phà ra tỉnh lộ; hàng xe đang chờ phà hoặc quầy bán hàng che tầm nhìn dòng xe trên đường chính. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy từ bến phà chạy thẳng lên đường chính mà không quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车从渡口引道驶上省道；等候渡船的车列或售货摊挡住了主路车流。危险的成因是盲区加上渡口的交通冲突：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车从渡口直接驶上主路，没有观察”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy từ bến phà nhập tỉnh lộ, xe đường chính bị hàng chờ phà che.": "从渡口汇入省道的摩托车；被等船车列挡住的主路车辆。",
  "Nút giao đường dẫn phà và tỉnh lộ, có hàng ô tô chờ sát lề.": "渡口引道与省道的交叉口，汽车靠边排队等候。",
  "Xe máy rời phà; ô tô chờ phà; xe máy/ô tô trên tỉnh lộ.": "离开渡船的摩托车；等船的汽车；省道上的摩托车/汽车。",
  "Giả định: Đông từng đợt khi phà cập bến, ngoài thời điểm có thể rất thưa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：渡船靠岸时一阵阵拥挤，其他时间可能很空。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.217 bến phà; W.208 hoặc R.122 ở đường phụ nếu có.": "可能适用的标志：渡口标志 W.217；支路上如有则用 W.208 或 R.122。",
  "Hàng xe chờ tạo màn che tĩnh, không thể dùng khoảng trống giữa hàng chờ để suy luận đường chính an toàn. Phương án an toàn đề xuất: Dừng ở mép nhập đường, nhìn hai phía, nhường xe đường chính và lên đường khi an toàn.":
    "等候车列形成静止遮挡，不能根据车列间的空隙推断主路安全。建议的安全做法：停在汇入道路的边缘，看两边，让主路车辆先行，安全时才上路。",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần.":
    "行人在车列之间走动，停在准备上船或下船的高大汽车车头前；司机可能看不到近距离的人。",
  "Đầu ô tô cao che người đứng sát mũi xe khỏi tầm mắt tài xế. Trên phà chật, ô tô có thể bắt đầu chạy khi được lệnh mà tài xế không biết có người ngay trước xe. Đứng đúng chỗ dành cho hành khách theo hướng dẫn thuyền viên, tránh xa đầu và đuôi xe.":
    "高大的汽车车头让司机看不到紧靠车头站的人。拥挤的渡船上，汽车接到指示就可能起步，司机却不知道车前有人。按船员指示站在乘客区域，远离车头和车尾。",
  "Đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà.": "汽车即将在渡船上移动时，站在车头正前方。",
  "Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.": "按船员指示待在乘客位置，远离运行中车辆的车头/车尾区域。",
  "Phà vừa cập bến, bạn rời lối hành khách, len qua giữa các xe rồi đứng ngay trước đầu xe tải để nhìn lên bờ. Đầu xe cao che mất bạn. Tới lượt lên bờ, tài xế cho xe chạy mà không biết có người đứng sát mũi xe.":
    "渡船刚靠岸，你离开乘客通道，从车辆之间挤过，站在卡车车头正前方看岸边。高高的车头挡住了你。轮到上岸时，司机开车，却不知道有人紧靠车头。",
  "Bạn đứng ở lối dành cho hành khách, xa đầu và đuôi xe. Phà cập bến, nhân viên ra hiệu, người đi bộ lên bờ trước. Bạn đi hẳn về khu chờ, xe tải mới bắt đầu chạy lên.":
    "你站在乘客通道，远离车头和车尾。渡船靠岸，工作人员示意，行人先上岸。等你完全走到等候区，卡车才开始上坡。",
  "Người đi bộ di chuyển giữa các hàng xe và dừng sát đầu ô tô cao đang chuẩn bị lên hoặc xuống phà; tài xế có thể không nhìn thấy người ở cự ly gần. Cơ chế nguy hiểm là điểm mù + xung đột bến phà: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đứng sát trước đầu ô tô khi ô tô sắp di chuyển trên phà. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "行人在车列之间走动，停在准备上船或下船的高大汽车车头前；司机可能看不到近距离的人。危险的成因是盲区加上渡口的交通冲突：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“汽车即将在渡船上移动时，站在车头正前方”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ đứng sát đầu ô tô trên phà.": "在渡船上紧靠汽车车头站立的行人。",
  "Sàn phà hoặc đường dẫn với hàng ô tô đỗ sát nhau, diện tích di chuyển hẹp.": "渡船甲板或引道，车辆紧密停放，活动空间狭小。",
  "Ô tô SUV chuẩn bị tiến; hành khách đang đứng sát mũi; nhân viên điều phối.": "准备前进的 SUV；紧靠车头站立的乘客；指挥人员。",
  "Giả định: Mật độ người và xe đông vào lúc rời phà nhưng vận tốc xe rất thấp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：离船时人和车都很多，但车速非常低。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển nội quy trên phà và hướng dẫn nhân viên, không áp dụng tùy tiện biển đường bộ.":
    "可能适用的标志：渡船上的规定标牌和工作人员指示，不要随意套用道路标志。",
  "Trên phà có chuyển động mặt sàn và khoảng trống nhỏ; chỉ đứng ở vùng hành khách quy định, không len giữa hàng xe. Phương án an toàn đề xuất: Ở đúng vị trí hành khách theo hướng dẫn thuyền viên, tránh vùng đầu/đuôi xe đang vận hành.":
    "渡船甲板会移动，空隙又小；只站在规定的乘客区，不要在车列之间挤行。建议的安全做法：按船员指示待在乘客位置，远离运行中车辆的车头/车尾区域。",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu.":
    "小船想通过河道交汇处，但大货船的船身挡住从后方或另一侧驶来的其他水上船只。",
  "Thân tàu hàng lớn che ghe nhỏ khỏi các phương tiện đang tới từ phía sau hoặc bên kia tàu. Ghe cắt ngang trước mũi tàu thì không thấy phương tiện đó, còn tàu lớn cũng khó thấy ghe nhỏ sát mũi. Ghe cần giữ xa luồng tàu lớn, chờ tàu qua và nhìn hết các hướng rồi mới qua luồng theo quy tắc đường thủy.":
    "大货船的船身让从后方或另一侧驶来的船只看不到小船。小船从船头前横过时，看不见那些船只，大船也很难看见紧靠船头的小船。小船应远离大船航道，等大船过去，看清所有方向，再按水路规则横过航道。",
  "Ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn.": "小船没有确认视线，就从大船船头前横过。",
  "Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "与大船航道保持距离，观察船只可能来的所有方向；按水路规则等待安全空隙。",
  "Ghe của bạn từ kênh nhánh ra sông, thấy tàu hàng còn cách một đoạn nên cắt ngang trước mũi tàu. Thân tàu cao che kín phía bên kia. Vừa qua khỏi mũi tàu thì gặp ghe máy đang vượt lên ở bên đó, ghe không dừng gấp được nên hai ghe đâm nhau.":
    "你的船从支渠驶入河道，看到货船还有一段距离，就从它船头前横过。高大的船身完全挡住另一侧。刚越过船头，就遇到在那边超上来的机动船；船无法急停，两船相撞。",
  "Bạn cho ghe chậm lại, chờ trong miệng kênh, không cắt trước mũi tàu lớn. Tàu hàng và chiếc ghe máy bị tàu che đều đi qua hết. Bạn nhìn cả hai phía thấy sông trống rồi mới cho ghe qua, ở phía sau tàu.":
    "你让船慢下来，在渠口等候，不从大船船头前横过。货船和被它挡住的机动船都过去了。你看两边，确认河面空了，才从大船后面横过。",
  "Hành trình của ghe, tàu trên sông không thuộc Luật Trật tự, an toàn giao thông đường bộ. Cần đối chiếu pháp luật về giao thông đường thủy nội địa và quy định về luồng chạy; hiện chưa có văn bản này trong kho căn cứ.":
    "船只在河上的航行不属于《道路交通秩序与安全法》的范围。需要核对内河水路交通法律和航道规定；目前依据库中还没有这些文件。",
  "Ghe hoặc xuồng nhỏ định đi qua đoạn giao nhau của luồng sông nhưng thân tàu hàng lớn che khuất phương tiện thủy khác đang tới từ phía sau hoặc bên kia tàu. Cơ chế nguy hiểm là che khuất tầm nhìn trên đường thủy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ghe nhỏ cắt ngay trước mũi tàu lớn mà không kiểm tra tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "小船想通过河道交汇处，但大货船的船身挡住从后方或另一侧驶来的其他水上船只。危险的成因是水路上视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“小船没有确认视线，就从大船船头前横过”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ghe nhỏ bị tàu hàng che tàu khác khi cắt luồng sông.": "横过河道时被货船挡住视线、看不到其他船只的小船。",
  "Ngã ba sông hoặc tuyến vận tải thủy có tàu hàng lớn đi qua.": "河流交汇处或水运航线，有大货船经过。",
  "Ghe hoặc xuồng nhỏ; tàu hàng phía trước; phương tiện thủy khác bị che.": "小船；前方货船；被挡住的其他水上船只。",
  "Giả định: Luồng ít đến trung bình, nhưng ghe nhỏ khó nhận rõ qua tàu lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：船流少到中等，但小船在大船旁边很难被清楚辨认。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Hệ thống báo hiệu đường thủy nội địa tương ứng, KHÔNG gán biển đường bộ QCVN 41.":
    "可能适用的标志：相应的内河水路标志系统，不要套用 QCVN 41 道路标志。",
  "Khác 100 tình huống đường bộ: phải tách quy tắc an toàn giao thông thủy nội địa, không đi vào phía khuất thân tàu lớn khi chưa quan sát được luồng. Phương án an toàn đề xuất: Giữ khoảng cách luồng chạy của tàu lớn, quan sát toàn bộ hướng tàu đến; chờ khoảng trống an toàn theo quy tắc đường thủy.":
    "不同于 100 个道路情境：必须区分内河水路交通安全规则，没有看清航道时不要驶入大船船身遮挡的一侧。建议的安全做法：与大船航道保持距离，观察船只可能来的所有方向；按水路规则等待安全空隙。",
  "Một hành khách đứng trong vòng đỏ ngay bên phải thùng xe tải lớn trên sàn phà, sát cabin xe.":
    "渡船甲板上，一名乘客站在大型卡车车厢右侧旁、靠近驾驶室的红圈里。",
  "Hành khách đi bộ lọt vào vùng mù của xe tải xuống phà.": "步行乘客进入正在下渡船的卡车盲区。",
  "Xe máy từ bến phà tới vạch dừng, ô tô xanh trên tỉnh lộ vừa ló ra sau thùng xe tải ở góc trái.":
    "从渡口来的摩托车到达停止线时，省道上的蓝色汽车刚从左角的卡车车厢后露出。",
  "Ô tô trên tỉnh lộ ló ra sau xe tải ở lối ra bến phà.": "在渡口出口，省道上的汽车从卡车后面露出。",
  "Hành khách đứng trong hình tròn đỏ ngay trước mũi xe tải đang chờ lên bờ từ sàn phà.": "乘客站在等待从甲板上岸的卡车车头正前方的红圈里。",
  "Hành khách đứng ngay trước đầu xe tải trên phà.": "乘客站在渡船上卡车车头正前方。",
  "Hai ghe nhỏ màu nâu hội tụ gần mũi tàu lớn, một ghe vừa vượt lên từ phía bên kia thân tàu.":
    "两只棕色小船在大船船头附近相遇，其中一只刚从大船船身另一侧驶上来。",
  "Ghe máy vừa xuất hiện từ phía bên kia tàu lớn.": "机动船刚从大船另一侧出现。",
};
export default dict;
