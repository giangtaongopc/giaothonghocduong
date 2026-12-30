// Từ điển Thoát Điểm Mù – nhóm 17 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Sau mưa, đá lớn lăn xuống phần làn xe phía sau một khúc cua đèo; người lái chỉ phát hiện khi thoát cua và có ít khoảng cách phanh.":
    "雨后，大石块滚到山路弯道后方的部分车道上；骑车人出弯时才发现，刹车距离很短。",
  "Đá rơi nằm ngay sau khúc cua, bị sườn núi che cho đến khi người lái ra khỏi cua. Vào cua nhanh thì quãng còn lại quá ngắn để phanh. Giảm tốc ở cua khuất, chú ý biển cảnh báo sạt lở và giữ tốc độ đủ để dừng trước vật cản.":
    "落石就在弯道后面，被山坡挡住，直到骑车人出弯才看得见。快速入弯时，剩下的距离太短，来不及刹车。在视线受阻的弯道减速，注意落石警告标志，保持能在障碍物前停下的速度。",
  "Vào cua nhanh, không dự phòng đá rơi chắn làn.": "快速入弯，没有防备落石挡住车道。",
  "Giảm tốc ở cua khuất, nhận diện biển cảnh báo sạt lở và giữ tốc độ đủ dừng trước vật cản.":
    "在视线受阻的弯道减速，认清落石警告标志，保持能在障碍物前停下的速度。",
  'Trời vừa tạnh mưa, mặt đường còn ướt. Bạn đi qua biển "Đá lở" và biển chỗ ngoặt nguy hiểm mà vẫn vào cua hơn 40 km/h. Đá vừa lăn từ vách núi xuống đúng phần đường của bạn, vách núi che nên gần hết cua bạn mới thấy. Bạn phanh nhưng không đủ quãng để dừng.':
    "雨刚停，路面还湿。你经过“落石”标志和危险弯道标志，仍以 40 km/h 以上入弯。石块刚从山壁滚到你这一侧，山壁挡住，你快出弯时才看到。你刹车了，但距离不够停下。",
  'Thấy biển "Đá lở" và biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h trước khi vào cua, bật xi nhan và bấm còi. Thấy đá nằm trên đường, bạn còn đủ quãng để dừng lại từ xa. Bạn nhường xe máy ngược chiều, nhìn lên vách núi và nhìn quanh, rồi đi chậm qua phần đường còn trống mà không đè vạch liền. Đừng dừng lâu dưới vách núi: đá có thể rơi tiếp. Nếu đá chắn hết đường thì quay lại và báo cho người lớn.':
    "看到“落石”标志和危险弯道标志，你入弯前减到约 18 km/h，打转向灯并鸣喇叭。看到路上的石头时，你仍有足够距离从远处停下。你让对向摩托车先过，抬头看山壁并观察四周，然后从空出的路面慢慢通过，不压实线。不要在山壁下停留太久：石头可能继续落下。如果石头挡住整条路，就掉头并告诉大人。",
  "Sau mưa, đá lớn lăn xuống phần làn xe phía sau một khúc cua đèo; người lái chỉ phát hiện khi thoát cua và có ít khoảng cách phanh. Cơ chế nguy hiểm là vật cản sau cua khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh, không dự phòng đá rơi chắn làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "雨后，大石块滚到山路弯道后方的部分车道上；骑车人出弯时才发现，刹车距离很短。危险的成因是视线受阻弯道后的障碍物：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“快速入弯，没有防备落石挡住车道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy gặp đá rơi ngay sau cua khuất trên đèo.": "刚出视线受阻的山路弯道就遇到落石的摩托车。",
  "Đường đèo sau mưa có đá tảng rơi xuống phần đường vừa qua cua.": "雨后的山路，大石块落在刚过弯的路面上。",
  "Xe máy; tảng đá; ô tô hoặc xe máy phía sau.": "摩托车；大石块；后面的汽车或摩托车。",
  "Giả định: Rất thưa sau mưa, nguy cơ vì đá không phát hiện từ trước cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：雨后车很少，危险在于入弯前发现不了石头。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.228a/b đá lở nếu đoạn có nguy cơ; W.201 nếu cua nguy hiểm.":
    "可能适用的标志：有风险的路段用落石标志 W.228a/b；弯道危险时用 W.201。",
  "Giảm tốc trước đoạn cua đã cảnh báo sạt lở; nếu thấy đá, dừng trong khoảng trống sẵn có, không đánh lái sang chiều ngược lại tùy tiện. Phương án an toàn đề xuất: Giảm tốc ở cua khuất, nhận diện biển cảnh báo sạt lở và giữ tốc độ đủ dừng trước vật cản.":
    "在有塌方警告的弯道前减速；看到石头时，在现有空间内停下，不要随意打方向进入对向车道。建议的安全做法：在视线受阻的弯道减速，认清落石警告标志，保持能在障碍物前停下的速度。",
  "Đất đá lấn một phần mặt đường đèo, xe tải chạy trước che khuất chướng ngại; xe máy bám theo sát bất ngờ phải chuyển hướng khi xe tải tránh vật cản.":
    "土石占用部分山路，前方卡车挡住障碍物；紧跟的摩托车在卡车避让时突然不得不改变方向。",
  "Xe tải chạy trước che đống đất đá lấn ra mặt đường đèo. Xe máy bám sát chỉ thấy vật cản khi xe tải tránh sang bên, buộc phải đánh lái gấp, có khi sang cả làn ngược chiều. Giãn khoảng cách và giảm tốc khi có cảnh báo sạt lở để dừng được trước vật cản.":
    "前方卡车挡住占到山路上的土石堆。紧跟的摩托车要等卡车避到一边才看见障碍物，不得不急打方向，有时还会进入对向车道。有塌方警告时拉开距离并减速，才能在障碍物前停下。",
  "Bám xe lớn rồi đánh lái tránh đất đá vừa lộ ra.": "紧跟大型车辆，然后急打方向避让刚露出的土石。",
  "Nới khoảng cách, giảm tốc khi có cảnh báo sạt lở; dừng trước vật cản, không lấn đường ngược khi không rõ phía trước.":
    "有塌方警告时拉开距离、减速；在障碍物前停下，看不清前方时不要占用对向车道。",
  'Bạn đi qua biển "Đá lở" mà vẫn bám sát xe tải, thùng xe che kín phía trước. Xe tải tránh sang trái, lúc đó bạn mới thấy dây rào và đống đất đá sạt từ vách núi xuống. Bạn vừa phanh vừa đánh lái gấp nhưng quá gần, xe tông đứt dây rào và đâm vào đống đất.':
    "你经过“落石”标志仍紧跟卡车，车厢完全挡住前方。卡车向左避让，你这时才看见围挡绳和从山壁滑下的土石堆。你一边刹车一边急打方向，但距离太近，撞断围挡绳，撞上土堆。",
  'Thấy biển "Đá lở", bạn giữ khoảng cách gần 3 giây sau xe tải nên khi xe tải tránh sang trái, bạn thấy đống đất đá từ xa. Bạn giảm tốc, dừng trước dây rào và nhường xe máy ngược chiều. Đường trống, bạn xi nhan, quay đầu nhìn rồi đi chậm bên ngoài dây rào. Nếu đất đá còn rơi hoặc không nhìn rõ phía trước thì không đi qua: quay lại và báo cho người lớn.':
    "看到“落石”标志，你与卡车保持近 3 秒的距离，因此卡车向左避让时，你从远处就看见土石堆。你减速，停在围挡绳前，让对向摩托车先过。路空后，你打转向灯，回头观察，然后沿围挡绳外侧慢慢通过。如果土石仍在落下或看不清前方，就不要过去：掉头并告诉大人。",
  "Đất đá lấn một phần mặt đường đèo, xe tải chạy trước che khuất chướng ngại; xe máy bám theo sát bất ngờ phải chuyển hướng khi xe tải tránh vật cản. Cơ chế nguy hiểm là vật cản bị địa hình/xe khác che: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe lớn rồi đánh lái tránh đất đá vừa lộ ra. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "土石占用部分山路，前方卡车挡住障碍物；紧跟的摩托车在卡车避让时突然不得不改变方向。危险的成因是被地形或其他车辆遮住的障碍物：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧跟大型车辆，然后急打方向避让刚露出的土石”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy bị xe tải phía trước che đất đá sạt lở.": "前方卡车挡住塌方土石、使其看不见的摩托车。",
  "Đường đèo một làn mỗi chiều sau mưa, đất đá lấn một phần mặt đường.": "雨后每方向单车道的山路，土石占用部分路面。",
  "Xe tải đi trước; xe máy bám sau; đống bùn đất sau cua.": "前方卡车；紧跟的摩托车；弯道后的泥土堆。",
  "Giả định: Lưu lượng thấp do thời tiết, phương tiện nối đuôi để vượt chướng ngại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：因天气车少，车辆排队通过障碍物。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.228a/b đá lở, W.227 công trường nếu có thi công khắc phục.":
    "可能适用的标志：落石标志 W.228a/b；如有抢修施工则为施工标志 W.227。",
  "Không bám tải để 'dò đường'; giữ khoảng cách để nhìn thấy đường và chuẩn bị dừng khi tải đột ngột tránh vật cản. Phương án an toàn đề xuất: Nới khoảng cách, giảm tốc khi có cảnh báo sạt lở; dừng trước vật cản, không lấn đường ngược khi không rõ phía trước.":
    "不要紧跟卡车来“探路”；保持距离才能看清路面，并准备在卡车突然避让障碍物时停车。建议的安全做法：有塌方警告时拉开距离、减速；在障碍物前停下，看不清前方时不要占用对向车道。",
  "Một phần mặt đường đèo hoặc dốc cầu bị sụt, nằm ngay sau đỉnh dốc; tầm nhìn bị cao độ đường che làm xe tới phát hiện muộn.":
    "山路或桥坡的一部分路面塌陷，就在坡顶后方；道路高度挡住视线，来车发现得晚。",
  "Đỉnh dốc che đoạn mặt đường bị sụt ngay phía sau nó. Người vượt dốc nhanh chỉ thấy chỗ sụt khi đã quá gần. Giảm tốc ở đoạn có biển cảnh báo hư hỏng, dừng trước chỗ sụt và tránh xa mép nền yếu.":
    "坡顶挡住紧跟其后的塌陷路面。快速越过坡顶的人要到很近时才看见塌陷。在有损坏警告的路段减速，在塌陷处前停下，并远离路基松软的边缘。",
  "Vượt đỉnh dốc nhanh, gặp đoạn mặt đường sụt.": "快速越过坡顶，遇到塌陷路面。",
  "Giảm tốc trên đoạn có cảnh báo hư hỏng, giữ khoảng cách và dừng trước chỗ sụt; không đi qua mép nền yếu.":
    "在有损坏警告的路段减速，保持距离，在塌陷处前停下；不要驶过路基松软的边缘。",
  'Bạn đi qua biển "Nền đường yếu" ở chân dốc mà vẫn lên dốc gần 50 km/h. Đỉnh dốc che kín phía bên kia. Qua gần tới đỉnh bạn mới thấy dây rào và chỗ mặt đường sụt ngay trước mặt, phanh khi đang xuống dốc nên không kịp dừng, xe tông đứt dây rào và lao xuống chỗ sụt.':
    "你在坡脚经过“路基松软”标志，仍以近 50 km/h 上坡。坡顶完全挡住另一侧。快到坡顶时你才看见围挡绳和眼前的塌陷处，下坡时刹车来不及停下，撞断围挡绳冲进塌陷处。",
  'Thấy biển "Nền đường yếu", bạn giảm còn khoảng 18 km/h từ chân dốc. Tới gần đỉnh, bạn thấy dây rào và chỗ sụt, còn đủ quãng để dừng hẳn. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, sát tim đường mà không đè vạch liền, tránh xa mép nền yếu. Nếu mặt đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    "看到“路基松软”标志，你从坡脚就减到约 18 km/h。接近坡顶时你看见围挡绳和塌陷处，有足够距离完全停下。让对向摩托车先过后，你打转向灯，回头观察，沿围挡绳外侧非常慢地通过，靠近中线但不压实线，远离松软的路基边缘。如果路面还在开裂或下沉，就不要过去：掉头并告诉大人。",
  "Quy định quản lý, ứng cứu sự cố hạ tầng đường bộ cần được đối chiếu thêm.": "关于道路基础设施事故管理和应急处置的规定，还需要进一步核对。",
  "Một phần mặt đường đèo hoặc dốc cầu bị sụt, nằm ngay sau đỉnh dốc; tầm nhìn bị cao độ đường che làm xe tới phát hiện muộn. Cơ chế nguy hiểm là sự cố nền đường sau đỉnh dốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt đỉnh dốc nhanh, gặp đoạn mặt đường sụt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "山路或桥坡的一部分路面塌陷，就在坡顶后方；道路高度挡住视线，来车发现得晚。危险的成因是坡顶后方的路面损坏：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“快速越过坡顶，遇到塌陷路面”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô/xe máy gặp sụt nền đường ngay sau đỉnh dốc.": "刚过坡顶就遇到塌陷路基的汽车/摩托车。",
  "Đèo hoặc dốc cầu có đỉnh lồi, hố sụt nằm khuất sau phần dốc.": "有凸起坡顶的山路或桥坡，塌陷坑隐藏在坡后。",
  "Xe máy đang lên dốc; phần nền đường hỏng; xe khác phía sau.": "正在上坡的摩托车；损坏的部分路基；后面的其他车辆。",
  "Giả định: Ít xe nhưng phát hiện sự cố rất muộn nếu đi nhanh qua đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少，但快速越过坡顶时很晚才发现问题。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nguy hiểm khác nếu được cảnh báo; W.219/220 tùy dốc.":
    "可能适用的标志：如有警告，则为路基松软 W.228d 或其他危险 W.233；视坡度用 W.219/220。",
  "Đỉnh dốc che bề mặt hư hỏng, không phải xe khác che; giảm tốc trước đỉnh và tránh phanh/đánh lái đột ngột khi xuống dốc. Phương án an toàn đề xuất: Giảm tốc trên đoạn có cảnh báo hư hỏng, giữ khoảng cách và dừng trước chỗ sụt; không đi qua mép nền yếu.":
    "挡住损坏路面的是坡顶，不是其他车辆；坡顶前减速，下坡时避免突然刹车/打方向。建议的安全做法：在有损坏警告的路段减速，保持距离，在塌陷处前停下；不要驶过路基松软的边缘。",
  "Máy xúc và xe tải đang thu dọn đất đá chắn góc nhìn công nhân hướng dẫn giao thông và phương tiện ngược chiều tại khu vực thi công hẹp.":
    "挖掘机和卡车正在清理土石，在狭窄施工区挡住了指挥交通的工人和对向车辆。",
  "Máy xúc và xe tải dọn sạt lở che công nhân điều tiết giao thông và xe ngược chiều ở đoạn thi công hẹp. Người lách sát máy công trình không thấy công nhân, và người điều khiển máy cũng khó thấy họ. Giảm tốc, theo rào chắn và hiệu lệnh phân luồng, không đi vào vùng máy làm việc.":
    "清理塌方的挖掘机和卡车，挡住狭窄施工路段上指挥交通的工人和对向车辆。紧贴施工车辆挤过的人看不见工人，机械操作员也很难看见他们。减速，按围栏和分流指示行驶，不要进入机械作业区。",
  "Lách sát xe máy công trình đang dọn sạt lở, không thấy công nhân.": "紧贴正在清理塌方的施工车辆挤过，看不见工人。",
  "Giảm tốc và tuân thủ rào chắn, hướng dẫn phân luồng; không vào vùng hoạt động máy móc và công nhân.":
    "减速并遵守围栏和分流指示；不要进入机械和工人的作业区。",
  "Xe tải và máy xúc đang dọn đất sạt, chiếm hết phần đường bên phải. Công nhân cầm cờ dang hai tay báo dừng nhưng bạn không dừng, lách sát dây rào để đi tiếp. Thân xe tải che một công nhân khác vừa bước ra từ khoảng trống giữa hai xe. Bạn thấy người đó khi đã quá gần, phanh không kịp.":
    "卡车和挖掘机正在清理塌方土，占满右侧路面。持旗工人张开双臂示意停车，但你不停车，紧贴围挡绳继续走。卡车车身挡住另一名刚从两车空隙走出的工人。你看见那个人时已经太近，来不及刹车。",
  'Thấy biển "Công trường", bạn giảm tốc và dừng trước công nhân cầm cờ. Xe máy ngược chiều đi qua đoạn hẹp trước. Khi công nhân hạ cờ và vẫy cho đi, bạn xi nhan, nhìn lại rồi đi chậm bên ngoài dây rào, chừa khoảng trống với xe tải và máy xúc vì có thể có người ở giữa hai xe.':
    "看到“施工”标志，你减速，停在持旗工人前面。对向摩托车先通过狭窄路段。工人放下旗并挥手让你走时，你打转向灯，回头看，然后沿围挡绳外侧慢慢通过，与卡车和挖掘机留出空间，因为两车之间可能有人。",
  "Điều 2 khoản 10: người điều khiển giao thông gồm cả người được giao nhiệm vụ hướng dẫn giao thông trên đường bộ. Ở đây coi công nhân cầm cờ là người được giao nhiệm vụ đó.":
    "第2条第10款：交通指挥人员包括受委派在道路上指挥交通的人。这里把持旗工人视为受委派执行此任务的人。",
  "Máy xúc và xe tải đang thu dọn đất đá chắn góc nhìn công nhân hướng dẫn giao thông và phương tiện ngược chiều tại khu vực thi công hẹp. Cơ chế nguy hiểm là vật cản bị địa hình/xe khác che: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lách sát xe máy công trình đang dọn sạt lở, không thấy công nhân. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "挖掘机和卡车正在清理土石，在狭窄施工区挡住了指挥交通的工人和对向车辆。危险的成因是被地形或其他车辆遮住的障碍物：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧贴正在清理塌方的施工车辆挤过，看不见工人”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Máy xúc/xe tải thu dọn sạt lở che công nhân và xe đối diện.": "清理塌方的挖掘机/卡车，挡住工人和对向车辆。",
  "Đường đèo đang khắc phục sạt lở, lối đi tạm chỉ còn một phần.": "正在修复塌方的山路，临时通道只剩部分路面。",
  "Máy xúc, xe tải chở đất, công nhân điều tiết và phương tiện ngược chiều.": "挖掘机、运土卡车、指挥交通的工人和对向车辆。",
  "Giả định: Lưu lượng bị dồn ứ quanh đoạn thi công, đi theo lượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流在施工路段附近积压，按顺序通过。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.227 công trường, W.245 đi chậm hoặc biển điều tiết tạm theo tổ chức có thật.":
    "可能适用的标志：施工标志 W.227、慢行标志 W.245，或按实际设置的临时指挥标志。",
  "Xe máy không được vượt máy xúc hoặc phớt lờ nhân viên điều tiết; cần kiểm soát xung đột với người làm đường bị máy móc che. Phương án an toàn đề xuất: Giảm tốc và tuân thủ rào chắn, hướng dẫn phân luồng; không vào vùng hoạt động máy móc và công nhân.":
    "摩托车不要超越挖掘机，也不要忽视交通指挥人员；需要控制与被机械挡住的施工人员发生冲突的风险。建议的安全做法：减速并遵守围栏和分流指示；不要进入机械和工人的作业区。",
  "Từ tay lái xe máy thấy các tảng đá nhô ra làn phải ngay sau vách núi ở cua đèo.": "从摩托车车把的视角，看到山路弯道的山壁后方，石块伸出占用右侧车道。",
  "Đá rơi chắn một phần làn ở góc khuất.": "落石在视线死角挡住部分车道。",
  "Xe máy tới gần dải chắn và đống đất đá sạt lở ven vách núi, bên trái có xe tải.": "摩托车接近山壁旁的围挡带和塌方土石堆，左侧有卡车。",
  "Đống sạt lở hiện cạnh thùng xe tải trên đèo.": "山路上卡车车厢旁露出塌方堆。",
  "Từ xe máy nhìn thấy mặt đường sụt trong làn phải sau dây rào và chóp nón, phía trước là dốc.":
    "从摩托车上看到右侧车道的塌陷路面在围挡绳和锥桶后方，前面是坡道。",
  "Mặt đường sụt hiện ra ngay sau dải rào cảnh báo.": "塌陷路面出现在警示围挡带后面。",
  "Từ xe máy thấy công nhân áo cam vừa lộ ra bên máy xúc và đầu xe tải ở đoạn đèo thi công.":
    "从摩托车上看到，山路施工处穿橙色衣服的工人刚从挖掘机和卡车车头旁露出。",
  "Công nhân hiện sát làn xe ở đoạn đường thi công.": "施工路段上，工人出现在紧靠车道的位置。",
};
export default dict;
