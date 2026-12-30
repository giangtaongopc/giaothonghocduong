// Từ điển Thoát Điểm Mù – nhóm 10 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn.":
    "汽车改变方向时，前挡风玻璃与侧窗之间的 A 柱可能在一段时间内挡住行人；司机如果不移动视角，就会发现得太晚。",
  "Cột A, phần khung giữa kính trước và kính bên, đủ rộng để che một người đi bộ khi ô tô đang rẽ. Người đi bộ và cột A cùng dịch chuyển nên họ có thể bị che suốt vài giây. Nghiêng đầu nhìn quanh cột A và giảm tốc giúp tài xế thấy người qua đường kịp nhường.":
    "A 柱是前挡风玻璃与侧窗之间的车架，宽度足以在汽车转弯时挡住一个行人。行人和 A 柱同时移动，所以可能被挡住好几秒。侧身绕过 A 柱观察并减速，司机就能及时看见过街的人并让行。",
  "Chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A.": "转弯时只看正前方，漏看 A 柱后面的行人。",
  "Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.": "安全地移动视角，检查 A 柱两侧；减速，让过街的人先行。",
  "Bạn rẽ trái, mắt chỉ nhìn thẳng theo hướng đầu xe. Cột A – thanh đứng giữa kính trước và kính cửa – che đúng người đang đi trên vạch. Xe và người tiến cùng nhịp nên người nằm mãi sau cột A, bạn không hề thấy. Tới sát người mới ló ra khỏi cột thì đã không còn kịp phanh.":
    "你左转时，眼睛只看车头方向。A 柱——前挡风玻璃与门窗之间的立柱——正好挡住走在人行横道上的人。车和人以相同的节奏移动，所以那个人一直在 A 柱后面，你完全没看见。等人从柱子后露出来时，已经来不及刹车。",
  "Vừa rẽ chậm, bạn vừa nghiêng người nhìn cả hai phía cột A nên thấy người đang sang đường. Bạn dừng trước vạch, chờ người đi qua hẳn đầu xe rồi mới đi tiếp.":
    "你一边慢慢转弯，一边侧身看 A 柱两侧，因此看到有人正在过马路。你停在人行横道前，等那个人完全走过车头后才继续走。",
  "Khi ô tô đổi hướng, cột A giữa kính trước và kính bên có thể che khuất người đi bộ trong một khoảng thời gian; nếu tài xế không dịch góc nhìn sẽ phát hiện muộn. Cơ chế nguy hiểm là điểm mù cột a: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chỉ nhìn thẳng khi rẽ, bỏ sót người đi bộ nằm sau cột A. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车改变方向时，前挡风玻璃与侧窗之间的 A 柱可能在一段时间内挡住行人；司机如果不移动视角，就会发现得太晚。危险的成因是A 柱盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“转弯时只看正前方，漏看 A 柱后面的行人”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô rẽ; người đi bộ hoặc người đạp xe đi vào vùng cột A.": "转弯的汽车；进入 A 柱区域的行人或骑自行车的人。",
  "Đường phố có giao lộ và vạch qua đường, ô tô đang rẽ trái hoặc phải.": "有路口和人行横道的街道，汽车正在左转或右转。",
  "Ô tô có cột A kính trước; người đi bộ tại lối sang; người điều khiển ô tô.": "有前挡风玻璃 A 柱的汽车；过街处的行人；汽车司机。",
  "Giả định: Trung bình, ngay cả một người đi bộ cũng có thể khuất đúng khoảnh khắc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，即使只有一个行人，也可能正好在那一刻被挡住。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.224, I.423 và vạch sang đường ở nơi được bố trí; không phải biển cột A.":
    "可能适用的标志：设有过街处的地方用 W.224、I.423 和人行横道线；没有 A 柱标志。",
  "Cột A di chuyển theo góc quay xe, có thể che liên tục một người cùng vận tốc tương đối; người lái cần dịch góc nhìn kiểm tra. Phương án an toàn đề xuất: Dịch chuyển góc nhìn an toàn để kiểm tra hai phía cột A; giảm tốc và nhường người qua đường.":
    "A 柱随车辆转角移动，可能一直挡住相对速度相同的人；司机需要移动视角检查。建议的安全做法：安全地移动视角，检查 A 柱两侧；减速，让过街的人先行。",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng.":
    "堆得很高的行李或大件物品挡住后窗，使司机倒车或改变方向时看后方受限。",
  "Hành lý chất cao che kín kính sau, nên gương trong xe chỉ còn thấy đồ đạc. Khi lùi hay chuyển hướng, tài xế không thấy người và xe phía sau. Xếp lại hành lý cho thoáng kính, dùng gương hai bên và nhờ người hỗ trợ khi lùi thì phía sau không còn là vùng mù.":
    "堆高的行李完全挡住后窗，车内后视镜只能看到物品。倒车或改变方向时，司机看不见后面的人和车。重新摆放行李让车窗露出来，使用两侧后视镜，倒车时请人帮忙，后方就不再是盲区。",
  "Chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường.": "用行李挡住整个后窗，然后照常开车。",
  "Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "重新摆放行李，保持视野；检查后视镜，仔细观察，需要时倒车请人帮忙。",
  "Nhà bạn đi chơi xa, ghé trạm dừng nghỉ. Vali chất kín kính sau nên gương giữa chỉ thấy vali, vậy mà bạn không nhìn kỹ hai gương ngoài, cứ lùi ngay vào ô đỗ. Một người từ nhà hàng đi ra, vòng sau đuôi xe để tới xe của mình. Bạn không hề thấy, đuôi xe chạm vào người đó.":
    "你们一家去远处旅行，在休息站停车。行李箱挡住了后窗，车内后视镜只看到箱子，可你没有仔细看两侧外后视镜，就直接倒进车位。有人从餐厅出来，绕过车尾去自己的车。你完全没看见，车尾碰到了那个人。",
  "Trước chuyến đi, vali đã được xếp thấp hơn mép kính nên bạn nhìn được phía sau. Bạn nhìn đủ các gương và kính sau rồi mới lùi thật chậm. Thấy người đang vòng sau đuôi xe, bạn dừng lại nhường; người đó tới xe của mình rồi, bạn mới lùi tiếp vào ô.":
    "出发前，行李箱已经放得低于窗沿，所以你能看到后方。你看完各个后视镜和后窗，才非常慢地倒车。看到有人正绕过车尾，你停下来让行；那个人走到自己的车旁后，你才继续倒进车位。",
  "Hành lý chất cao hoặc đồ cồng kềnh che kính hậu, khiến tài xế hạn chế quan sát phía sau khi lùi hoặc chuyển hướng. Cơ chế nguy hiểm là giới hạn quan sát kính sau: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chất hành lý chắn toàn bộ kính sau rồi vận hành xe như bình thường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "堆得很高的行李或大件物品挡住后窗，使司机倒车或改变方向时看后方受限。危险的成因是后窗视野受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“用行李挡住整个后窗，然后照常开车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô chất đầy hành lý phía sau, người/xe nằm sau xe khi lùi.": "后部装满行李的汽车；倒车时在车后的人或车辆。",
  "Bãi đỗ, đường nội bộ hoặc trước cổng nhà nơi ô tô chuẩn bị lùi.": "停车场、内部道路或家门口，汽车准备倒车。",
  "Ô tô có hành lý che kín kính sau; người đi bộ/xe đạp phía sau.": "行李挡住后窗的汽车；后方的行人/自行车。",
  "Giả định: Lưu lượng thấp, nguy hiểm khi lùi tại nơi có người qua lại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少，在有人来往的地方倒车有危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Không cần biển đường bộ; nội quy bãi đỗ nếu có.": "可能适用的标志：不需要道路标志；如有则按停车场规定。",
  "Không được chất hành lý cản kính hậu; trước thao tác lùi cần dọn tầm nhìn, kiểm tra trực tiếp khu vực sau xe. Phương án an toàn đề xuất: Sắp xếp lại hành lý để giữ trường quan sát; kiểm tra gương, quan sát và hỗ trợ khi lùi nếu cần.":
    "不能用行李挡住后窗；倒车前要清出视线，亲自检查车后区域。建议的安全做法：重新摆放行李，保持视野；检查后视镜，仔细观察，需要时倒车请人帮忙。",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn.":
    "摩托车后视镜调得只能看到骑车人的肩膀，或朝得太远，变道时就有看不到的区域。",
  "Gương lệch chỉ thấy vai người lái hoặc nhìn quá xa, bỏ trống đúng khoảng phía sau có xe đang vượt. Người lái nhìn gương thấy trống nên chuyển làn. Chỉnh gương trước khi đi và ngoảnh đầu kiểm tra trước khi chuyển làn thì xe đang vượt hiện ra kịp.":
    "后视镜偏了，只看到骑车人的肩膀或太远的地方，正好漏掉后方有车超上来的那一段。骑车人看后视镜觉得没有车就变道。出发前调好后视镜，变道前回头检查，就能及时看到正在超车的车辆。",
  "Để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn.": "让摩托车后视镜偏着，只看后视镜就变道。",
  "Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "出发前调好后视镜；观察前后和盲区，打信号，安全时再改变方向。",
  "Gương trái lệch ra ngoài, chỉ thấy nhà bên đường. Tới sau xe đạp chạy chậm, bạn liếc gương thấy trống nên xi nhan rồi sang làn ngay. Ô tô đang chạy tới ở làn bên trái – bạn sang đúng trước đầu xe.":
    "左后视镜向外偏，只看到路边的房屋。跟到慢行的自行车后面，你瞥一眼后视镜觉得没车，就打灯马上变道。左侧车道的汽车正驶来——你正好变到它的车头前。",
  "Trước khi đi, bạn chỉnh gương cho thấy làn đường phía sau. Tới sau xe đạp, nhìn gương thấy ô tô đang tới nên bạn giảm tốc, chờ ô tô qua. Quay đầu nhìn lại chỗ gương không thấy, xi nhan, rồi mới sang làn vượt xe đạp.":
    "出发前，你把后视镜调到能看见后方车道。跟到自行车后面时，从后视镜看到汽车驶来，你减速等它过去。你回头看后视镜照不到的地方，打转向灯，然后才变道超过自行车。",
  "Gương hậu xe máy chỉnh chỉ thấy vai người lái hoặc hướng quá xa, tạo vùng thiếu quan sát khi chuyển làn. Cơ chế nguy hiểm là gương chỉnh sai / góc mù: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để gương xe máy lệch hướng, chỉ nhìn gương rồi chuyển làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车后视镜调得只能看到骑车人的肩膀，或朝得太远，变道时就有看不到的区域。危险的成因是后视镜调节不当造成的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“让摩托车后视镜偏着，只看后视镜就变道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy có gương hậu chỉnh sai, bỏ sót ô tô đang vượt.": "后视镜调节不当、漏看正在超车汽车的摩托车。",
  "Đường nhiều làn cùng chiều, xe máy dự định đổi vị trí làn.": "同向多车道的道路，摩托车准备换车道。",
  "Xe máy người chơi; ô tô từ phía sau bên trái; gương chiếu hậu lệch góc.": "玩家的摩托车；从左后方驶来的汽车；角度偏了的后视镜。",
  "Giả định: Trung bình, ô tô phía sau đi nhanh hơn xe máy. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，后方汽车比摩托车快。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Vạch phân làn và P.127 theo tuyến; không có biển cảnh báo gương chỉnh sai.":
    "可能适用的标志：车道分界线和 P.127 视道路而定；没有关于后视镜调节不当的警告标志。",
  "Bài kiểm tra đúng sai về góc gương và ngoảnh kiểm tra; gương chỉ thấy vai người lái không phản ánh đủ vùng đường phía sau. Phương án an toàn đề xuất: Chỉnh gương trước chuyến đi; quan sát trước–sau và vùng khuất, báo hiệu và chuyển hướng khi an toàn.":
    "关于后视镜角度和回头检查的对错练习；只能看到骑车人肩膀的后视镜，不能充分反映后方路面。建议的安全做法：出发前调好后视镜；观察前后和盲区，打信号，安全时再改变方向。",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển.":
    "在摩托车上绑得过高或过宽的货物，妨碍后视镜和骑车人的观察角度。",
  "Hàng buộc cao, rộng che gương chiếu hậu và một phần tầm nhìn hai bên của người lái. Người khác cũng khó thấy đèn xi nhan của xe. Sắp xếp, buộc lại hàng cho gọn trước khi chạy thì người lái nhìn được và người khác thấy được tín hiệu.":
    "绑得又高又宽的货物挡住后视镜和骑车人两侧的部分视线。其他人也很难看到这辆车的转向灯。出发前把货物整理并重新绑好，骑车人就能看清，其他人也能看到信号。",
  "Chở hàng che mắt người lái hoặc che gương, đèn tín hiệu.": "运载的货物挡住骑车人的视线，或挡住后视镜和信号灯。",
  "Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "重新整理并固定货物，不挡视线、车灯，也不使车辆失去平衡；不能保证安全就不要出发。",
  "Kiện hàng buộc cao quá đầu, rộng ra hai bên, che kín cả hai gương và đèn phía sau. Bạn bật xi nhan rồi cho xe rời lề đường luôn. Bạn không thấy xe máy đang chạy tới phía sau, người đi xe đó cũng không thấy xi nhan của bạn nên phanh không kịp.":
    "绑好的货物高过头顶，向两侧伸出，完全挡住两个后视镜和后灯。你打转向灯后马上驶离路边。你没看见后面驶来的摩托车，那位骑车人也看不见你的转向灯，来不及刹车。",
  "Trước khi đi, bạn xếp lại hàng cho gọn và buộc chắc: hai gương thoáng, đèn sau không bị che. Lên xe, bạn bật xi nhan, nhìn gương rồi quay đầu nhìn phía sau, thấy xe máy đang tới nên chờ xe đó qua hẳn mới từ từ ra làn.":
    "出发前，你重新整理货物并绑牢：两个后视镜都没被挡，后灯也没被遮住。上车后你打转向灯，看后视镜并回头看后方，见摩托车驶来，就等它完全过去才慢慢进入车道。",
  "Hàng hóa buộc cao hoặc rộng trên xe máy cản trở gương hậu và góc quan sát của người điều khiển. Cơ chế nguy hiểm là hàng hóa che tầm nhìn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: chở hàng che mắt người lái hoặc che gương, đèn tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "在摩托车上绑得过高或过宽的货物，妨碍后视镜和骑车人的观察角度。危险的成因是货物遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“运载的货物挡住骑车人的视线，或挡住后视镜和信号灯”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy chở hàng cồng kềnh; xe chạy phía sau khó được quan sát.": "运载大件货物的摩托车；后方车辆难以被看到。",
  "Đường dân sinh hoặc tuyến giao hàng có xe hai bánh chở kiện hàng rộng.": "社区道路或送货路线，有运载宽大包裹的两轮车。",
  "Xe máy chở thùng hàng cao/rộng; ô tô hoặc xe máy đi phía sau.": "运载又高又宽货箱的摩托车；行驶在后面的汽车或摩托车。",
  "Giả định: Giờ giao hàng mật độ trung bình, khó nhìn gương ngay khi xe còn đi thẳng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：送货时段车流中等，即使直行也很难看清后视镜。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển hạn chế tải trọng/kích thước nếu có; trọng tâm là xếp hàng an toàn.":
    "可能适用的标志：如有，则为限重/限尺寸标志；重点是安全装货。",
  "Hàng buộc cao che gương và cản điều khiển; chỉnh lại cách chở hoặc từ chối hành trình khi không bảo đảm tầm nhìn. Phương án an toàn đề xuất: Sắp xếp, cố định lại hàng để không che tầm nhìn, đèn hay mất cân bằng; không khởi hành nếu chưa bảo đảm an toàn.":
    "绑得很高的货物会挡住后视镜并妨碍操控；应改变运载方式，不能保证视线时拒绝出行。建议的安全做法：重新整理并固定货物，不挡视线、车灯，也不使车辆失去平衡；不能保证安全就不要出发。",
  "Từ ghế lái nhìn ra, cột dọc kính chắn gần hết người áo xanh trên vạch qua đường.": "从驾驶座看出去，挡风玻璃旁的立柱几乎完全挡住人行横道上穿蓝衣服的人。",
  "Cột A chắn đúng phần kính mà tài xế cần nhìn qua để thấy người đi bộ khi rẽ.": "A 柱正好挡住司机转弯时需要透过它观察行人的部分。",
  "Ba kiện hành lý lấp kính hậu ô tô xanh, một người áo xanh đang đứng phía sau xe.": "三件行李堵住蓝色汽车的后窗，一个穿蓝衣服的人站在车后。",
  "Hành lý che kín kính hậu nên tài xế khó thấy người đi bộ phía sau.": "行李完全挡住后窗，司机很难看到后面的行人。",
  "Góc nhìn từ xe máy với hai gương hậu và một khung nhìn trên cao cho thấy ô tô xanh đang vượt từ phía sau.":
    "从摩托车看出去有两面后视镜，另有一个俯视小图显示蓝色汽车正从后方超上来。",
  "Ô tô xanh đang vượt, hiện trong khung nhìn trên cao và nằm ngoài phần đường thấy trong gương xe máy.":
    "正在超车的蓝色汽车出现在俯视小图里，处在摩托车后视镜看到的路面之外。",
  "Xe máy chở nhiều thùng giấy sát lề, ngay phía sau là một xe máy khác trong vòng đỏ.": "路边一辆摩托车载着许多纸箱，紧跟其后的红圈里是另一辆摩托车。",
  "Hàng buộc cao phía sau làm người lái khó thấy xe máy từ phía sau đi lên.": "后面绑得很高的货物，让骑车人很难看到从后方驶来的摩托车。",
};
export default dict;
