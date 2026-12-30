// Từ điển Thoát Điểm Mù – nhóm 18 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần.":
    "汽车出故障，停在视线受阻弯道后方的路边；后面的司机要到接近时才看见。",
  "Ô tô hỏng đậu gần mép đường ngay sau cua gấp, bị khúc cua che khỏi người đi tới. Vào cua nhanh thì khi thấy xe hỏng đã không còn quãng để dừng hay tránh. Giảm tốc trước cua, đi với tốc độ dừng được trong quãng mình nhìn thấy và tránh xe hỏng ở khoảng cách rộng.":
    "故障汽车停在急弯后的路边，被弯道挡住，来车看不见。快速入弯时，看到故障车就已没有停车或避让的距离。入弯前减速，以能在可见范围内停下的速度行驶，绕过故障车时留足距离。",
  "Vào cua nhanh đâm xe hỏng nằm khuất sau cua.": "快速入弯，撞上弯道后看不见的故障车。",
  "Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "入弯前减速，准备在可见范围内停车；绕过现场时保持足够距离。",
  "Bạn đi qua biển chỗ ngoặt nguy hiểm mà vẫn vào cua khoảng 40 km/h, ôm sát mép trong. Tường rào và nhà che kín phía sau cua. Ra gần hết cua bạn mới thấy ô tô chết máy nép bên phải, biển cảnh báo và dây rào lại đặt quá sát xe. Bạn phanh nhưng không đủ quãng để dừng, xe tông đứt dây rào rồi đâm vào ô tô.":
    "你经过危险弯道标志，仍以约 40 km/h 紧贴内侧入弯。围墙和房屋完全挡住弯道后方。快出弯时你才看见停在右侧的故障汽车，而警告牌和围挡绳离车太近。你刹车，但距离不够，撞断围挡绳后撞上汽车。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h và bật xi nhan phải trước khi vào cua, đi đúng phần đường của mình. Ô tô hỏng hiện ra khi bạn còn đủ quãng để xử lý. Bạn giảm thêm tốc độ, xi nhan trái rồi tránh ra, cách xe hỏng khoảng 1 mét mà không đè vạch liền. Nếu có xe ngược chiều lấn sang hoặc không đủ chỗ thì dừng lại chờ.":
    "看到危险弯道标志，你入弯前减到约 18 km/h 并打右转向灯，走自己的一侧。故障汽车出现时，你仍有足够距离处理。你进一步减速，打左转向灯绕开，与故障车保持约 1 米，不压实线。如果对向车辆靠过来或空间不足，就停下等待。",
  "Điều 18 khoản 7 là việc người lái ô tô hỏng phải làm: bật đèn khẩn cấp hoặc đặt biển cảnh báo phía sau xe để người khác biết.":
    "第18条第7款是故障汽车司机必须做的事：打开危险报警灯，或在车后放置警告牌，让别人知道。",
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh đâm xe hỏng nằm khuất sau cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车出故障，停在视线受阻弯道后方的路边；后面的司机要到接近时才看见。危险的成因是被遮挡的突发事故：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“快速入弯，撞上弯道后看不见的故障车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/ô tô gặp ô tô bị hỏng dừng ngay sau khúc cua.": "刚过弯道就遇到停着的故障汽车的摩托车/汽车。",
  "Đường đèo hoặc đường phố cong khuất, xe hỏng nằm phần làn lưu thông.": "视线受阻的弯曲山路或街道，故障车停在行车道上。",
  "Ô tô hỏng bật cảnh báo nếu còn hoạt động; xe máy đang tiến tới.": "仍能工作时打开警告灯的故障汽车；正在驶来的摩托车。",
  "Giả định: Mật độ thấp đến trung bình; xe phía sau đến không thấy chướng ngại từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少到中等；后方来车无法从远处看见障碍物。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201 cảnh báo cua nếu có; biển/cọc cảnh báo sự cố tạm thời khi được bố trí.":
    "可能适用的标志：如有，设弯道警告 W.201；有设置时使用临时故障警告牌/柱。",
  "Xe dừng bất thường sau cua khuất là vật cản tĩnh; giữ tốc độ cho phép dừng trong phạm vi thấy rõ, không lách sang làn đối diện thiếu quan sát. Phương án an toàn đề xuất: Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "视线受阻弯道后异常停下的车是静止障碍物；保持能在看清范围内停下的速度，没有充分观察不要绕进对向车道。建议的安全做法：入弯前减速，准备在可见范围内停车；绕过现场时保持足够距离。",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất.":
    "换轮胎或修车的人站在故障汽车外侧旁；故障车挡住人，驶来的车辆很难看见。",
  "Người thay lốp đứng ở hông phía ngoài của xe hỏng, bị chính chiếc xe đó che khỏi các xe đang tới. Đi sát thân xe hỏng là đi qua chỗ người thợ mà không thấy họ. Giảm tốc, nhìn hai bên xe hỏng và giữ khoảng cách rộng khi đi qua.":
    "换轮胎的人站在故障车外侧，被那辆车挡住，驶来的车辆看不见。紧贴故障车行驶，就会从修车人旁边经过却没有看见。减速，看故障车两侧，经过时留出很宽的距离。",
  "Tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia.": "紧靠正在修理的车辆行驶，看不到另一侧的修车人。",
  "Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.": "减速，观察故障车两侧，与救援人员保持距离；不要紧贴车身行驶。",
  "Ô tô nổ lốp nép bên phải, có đèn khẩn cấp, biển cảnh báo và cọc tiêu căng dây rào phía sau. Bạn không giảm tốc mà lách qua dây rào rồi đi sát thân xe. Người thay lốp ở phía trước đầu xe đang ôm lốp bước ra, thân xe che kín nên bạn chỉ thấy khi đã quá gần, phanh không kịp.":
    "爆胎汽车停在右侧，开着危险报警灯，后方有警告牌以及拉着围挡绳的标柱。你不减速，绕过围挡绳后紧贴车身行驶。换轮胎的人抱着轮胎从车头前走出来，被车身完全挡住，你看见时已经太近，来不及刹车。",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng trước dây rào, nhường ô tô ngược chiều. Trong lúc chờ, bạn thấy người thay lốp ôm lốp ra bánh trước. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng rộng, cách xa thân xe và người thay lốp, đi thật chậm.":
    "看到警告牌和危险报警灯，你减速并在围挡绳前停下，让对向汽车先过。等待时，你看见换轮胎的人抱着轮胎走向前轮。路空后，你打左转向灯，回头观察，然后远离车身和换轮胎的人，大范围非常慢地绕过去。",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "换轮胎或修车的人站在故障汽车外侧旁；故障车挡住人，驶来的车辆很难看见。危险的成因是被遮挡的突发事故：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧靠正在修理的车辆行驶，看不到另一侧的修车人”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô hỏng che người đứng thay lốp phía sát làn xe chạy.": "故障汽车挡住紧靠行驶车道换轮胎的人。",
  "Lề quốc lộ hoặc đường đô thị có xe sự cố dừng sát mép.": "国道或城市道路路边，有故障车停在边缘。",
  "Ô tô hỏng; người sửa bánh; xe máy/ô tô đi ngang.": "故障汽车；修轮胎的人；从旁边经过的摩托车/汽车。",
  "Giả định: Trung bình, dòng xe liên tục còn người sửa tập trung thao tác. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，车流不断，而修车人专注操作。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Cảnh báo sự cố/thiết bị đặt cảnh giới phù hợp; không gán biển cố định.":
    "可能适用的标志：合适的故障警告/警戒设备；不要指定为固定标志。",
  "Cơ thể người sửa xe thấp hơn thân xe hỏng và bất ngờ xuất hiện ở mép làn; đi qua với tốc độ và khoảng cách ngang bảo đảm. Phương án an toàn đề xuất: Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "修车人的身体低于故障车车身，可能突然出现在车道边缘；以安全速度经过，并保证横向距离。建议的安全做法：减速，观察故障车两侧，与救援人员保持距离；不要紧贴车身行驶。",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều.":
    "救援车停在窄路上拖故障汽车；摩托车想从被遮挡的一侧超过，没看清拖车绳、工人或对向车辆。",
  "Xe cứu hộ và ô tô đang được kéo che dây kéo, công nhân và xe ngược chiều ở phía bên kia. Người vượt ở phía bị khuất không biết đoàn xe dài bao nhiêu và có ai đứng giữa. Giữ sau đoàn xe cứu hộ, chỉ vượt ở đoạn được phép khi đã nhìn rõ cả đoàn xe.":
    "救援车和被拖的汽车挡住另一侧的拖车绳、工人和对向车辆。从被遮挡一侧超过的人，不知道整个车队多长、中间有没有人。留在救援车队后面，只在允许的路段、看清整个车队后才超过。",
  "Xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo.": "摩托车超过正在拖车的救援车，却没看清挂车/被拖车辆。",
  "Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "留在救援车队后面，观察被拖车辆的整体大小，只在允许、安全的地方超过。",
  "Xe cứu hộ đang đỗ kéo ô tô hỏng trên phố hẹp. Bạn không giảm tốc mà lách sang trái để vượt cả cụm xe. Xe cứu hộ cao che kín phía trước, tới lúc bạn sang phần đường bên kia mới thấy xe máy ngược chiều. Bên phải là dây kéo và thợ cứu hộ nên không còn chỗ tránh.":
    "救援车停在窄街上拖故障汽车。你不减速，绕向左侧想超过整个车队。高大的救援车完全挡住前方，你进入另一侧路面时才看见对向摩托车。右侧是拖车绳和救援人员，没有避让的空间。",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng phía sau cụm xe. Bạn nhường xe máy ngược chiều đi qua. Khi đã nhìn rõ cả xe cứu hộ, dây kéo, thợ cứu hộ và đường phía trước trống, bạn xi nhan trái, quay đầu nhìn rồi đi chậm qua, giữ khoảng cách với dây kéo. Không chui qua giữa xe cứu hộ và ô tô đang được kéo.":
    "看到警告牌和危险报警灯，你减速并停在车队后面。你让对向摩托车先过。看清救援车、拖车绳、救援人员，且前方道路空后，你打左转向灯，回头观察，与拖车绳保持距离慢慢通过。不要从救援车和被拖汽车之间钻过去。",
  "Xe cứu hộ đang đỗ nên đây vừa là vượt xe (Điều 14) vừa là tránh chướng ngại vật (Điều 17 khoản 2 điểm c); cần chuyên gia luật xem nên dẫn điều nào trước.":
    "救援车正在停放，因此这既是超车（第14条），也是避让障碍物（第17条第2款c项）；需要法律专家判断应先引用哪一条。",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "救援车停在窄路上拖故障汽车；摩托车想从被遮挡的一侧超过，没看清拖车绳、工人或对向车辆。危险的成因是被遮挡的突发事故：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车超过正在拖车的救援车，却没看清挂车/被拖车辆”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy muốn vượt xe cứu hộ có công nhân, dây cáp kéo khuất.": "想超过救援车的摩托车，工人和拖车钢索被遮挡。",
  "Đường hẹp có xe cứu hộ đang kéo ô tô bị hỏng ở lề.": "窄路边有救援车正在拖故障汽车。",
  "Xe cứu hộ, ô tô sự cố, dây kéo, công nhân, xe máy đi qua.": "救援车、故障汽车、拖车绳、工人、经过的摩托车。",
  "Giả định: Mật độ trung bình, xe phải đi luân phiên qua khu vực cứu hộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等，车辆必须轮流通过救援区域。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.227 nếu tổ chức công trường tạm; biển/cọc cảnh báo khu vực cứu hộ nếu có.":
    "可能适用的标志：如临时设为施工区则用 W.227；如有，则设救援区域警告牌/柱。",
  "Dây kéo gần sát mặt đường rất khó nhìn; không đi xuyên giữa hai xe cứu hộ hoặc vượt khi chưa có tín hiệu an toàn. Phương án an toàn đề xuất: Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "贴近路面的拖车绳很难看见；不要从两辆救援车辆之间穿过，也不要在没有安全信号时超过。建议的安全做法：留在救援车队后面，观察被拖车辆的整体大小，只在允许、安全的地方超过。",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường.":
    "停放车辆和聚集在事故现场的人群，挡住了从人群中走上路面的行人。",
  "Xe đỗ và đám đông quanh hiện trường che người đang bước từ giữa đám đông ra đường. Người đi qua nhanh không thấy họ, còn họ đang mải nhìn hiện trường nên cũng không để ý xe. Giảm tốc, tránh xa đám đông, nhường người đi bộ và theo phân luồng tại chỗ.":
    "停放车辆和现场人群挡住从人群中间走上路面的人。快速经过的人看不见他，而他专注看现场，也没有留意车辆。减速，远离人群，让行人先行，并遵守现场分流指示。",
  "Đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường.": "快速经过看事故的人群，看不见有人走下路面。",
  "Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "减速，与人群保持距离，让行人先行，并遵守现场分流指示。",
  "Phía bên kia đường vừa có va chạm giao thông, một ô tô dừng lại xem và nhiều người đứng trên vỉa hè. Bạn đi qua ở tốc độ hơn 30 km/h, mải nhìn vụ va chạm. Ô tô dừng xem và đám đông che người đi bộ vừa bước xuống đường. Bạn thấy người đó quá muộn, phanh không kịp.":
    "对面刚发生碰撞，一辆汽车停下来看，许多人站在人行道上。你以 30 km/h 以上经过，专注看事故。停下看的汽车和人群挡住刚走下路面的行人。你看见得太晚，来不及刹车。",
  "Từ xa thấy đông người và xe dừng, bạn giảm còn khoảng 10 km/h, đi cách xa ô tô dừng xem và không dừng lại xem. Người đi bộ bước ra từ phía trước ô tô, bạn dừng hẳn, nhường người đó qua. Đường trống, bạn đi tiếp theo hướng dẫn của cảnh sát giao thông. Khi chưa có lực lượng chức năng mà có người bị thương, hãy đứng ở chỗ an toàn và gọi cấp cứu 115.":
    "从远处看见许多人和停着的车，你减到约 10 km/h，远离停下来看的汽车，也不停下围观。行人从汽车前方走出，你完全停下，让那个人先过。路空后，你按交警指示继续走。如果救援力量还没到而有人受伤，就站在安全的地方，拨打急救电话 115。",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "停放车辆和聚集在事故现场的人群，挡住了从人群中走上路面的行人。危险的成因是被遮挡的突发事故：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“快速经过看事故的人群，看不见有人走下路面”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/ô tô đi ngang nơi tai nạn có đám đông che người đi bộ.": "经过事故现场的摩托车/汽车，人群挡住了行人。",
  "Đường dân cư hoặc tỉnh lộ tại vị trí đang tập trung người xem tai nạn.": "居民区道路或省道，正聚集着看事故的人。",
  "Ô tô/xe máy đỗ tại hiện trường; đám đông; một người đi ra lòng đường.": "停在现场的汽车/摩托车；人群；一名走上路面的人。",
  "Giả định: Lưu lượng bị ùn cục bộ; người đi bộ đi lại khó dự đoán. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：局部拥堵，行人走动难以预测。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển/cọc cảnh báo sự cố tạm nếu được đặt; không tạo biển đường bộ không có.":
    "可能适用的标志：如有放置，则为临时事故警告牌/柱；不要自创不存在的道路标志。",
  "Đám đông là màn che di động; giảm tốc, tránh dừng xem gây cản trở và không lách qua người đang đứng tại hiện trường. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "人群是会移动的遮挡；减速，避免停下来看而阻碍交通，也不要从站在现场的人群中挤过。建议的安全做法：减速，与人群保持距离，让行人先行，并遵守现场分流指示。",
  "Từ xe máy thấy ô tô xanh hỏng bật đèn bên tường khuất, có tam giác cảnh báo và dải chắn trước xe.":
    "从摩托车上看到，遮挡视线的墙边停着开灯的故障蓝色汽车，车前有三角警告牌和围挡带。",
  "Ô tô hỏng bật đèn ở khúc cua khuất sau tường.": "墙后视线受阻的弯道处，故障汽车开着灯。",
  "Người cầm lốp đứng phía trước ô tô nổ lốp, xe máy tiến tới bên ngoài dải rào.": "拿着轮胎的人站在爆胎汽车前，摩托车正沿围挡带外侧驶来。",
  "Người thay lốp vừa xuất hiện cạnh ô tô dừng.": "换轮胎的人刚从停着的汽车旁出现。",
  "Xe máy đi vòng ô tô hỏng có xe cứu hộ phía trước, một xe máy khác đi tới ở chiều ngược lại.": "摩托车绕过故障汽车，前方有救援车，另一辆摩托车从对面驶来。",
  "Xe máy ngược chiều xuất hiện bên khu vực cứu hộ.": "对向摩托车出现在救援区域旁。",
  "Từ xe máy thấy người áo cam vừa bước ra cạnh ô tô xanh đỗ gần chỗ phong tỏa, hai vỉa hè có người đứng xem.":
    "从摩托车上看到，穿橙色衣服的人刚从封锁处附近停放的蓝色汽车旁走出，两侧人行道有人站着看。",
  "Người đi bộ bước ra cạnh xe đỗ ở đoạn phong tỏa.": "封锁路段上，行人从停放车辆旁走出。",
};
export default dict;
