// Từ điển Thoát Điểm Mù – nhóm 8 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua.":
    "山路上的急弯被山坡挡住视线；对向车辆要到接近弯顶时才出现。",
  "Sườn núi ở phía trong khúc cua che xe ngược chiều cho đến khi hai xe đã vào gần đỉnh cua. Đi nhanh hoặc cắt cua sang làn ngược thì không còn đủ quãng để dừng hay tránh. Giảm tốc trước cua và đi sát phần đường của mình thì khi gặp xe vẫn còn chỗ và thời gian.":
    "弯道内侧的山坡挡住对向车辆，直到两车都接近弯顶才看得见。开得快或切弯进入对向车道，就没有足够的距离停车或避让。入弯前减速并走自己的一侧，遇到来车时仍有空间和时间。",
  "Ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược.": "高速过山路弯道，或切弯进入对向一侧。",
  "Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "入弯前减速，走自己的一侧，按能看见的距离观察，准备在遇到对向车辆时停车。",
  "Khúc cua tay áo ôm quanh mỏm núi, vạch tim liền. Bạn vào cua 40 km/h, ôm cua cắt góc lấn hẳn sang làn bên kia. Mỏm núi che ô tô đang đi lên ở làn sát vách – tới khi thấy nhau thì cả hai đã ở giữa cua, không còn quãng để dừng.":
    "绕着山嘴的发夹弯，中线为实线。你以 40 km/h 入弯，切弯完全进入对面车道。山嘴挡住了在靠山壁车道上行驶上来的汽车——等看见对方时，双方都已在弯道中间，没有停车的距离了。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 25 km/h trước khi vào cua, bấm còi báo hiệu và giữ phần đường bên phải. Ô tô hiện ra sau mỏm núi nhưng hai xe đi đúng làn của mình nên qua nhau an toàn.":
    "看到危险弯道标志，你在入弯前减到约 25 km/h，鸣喇叭示意，并保持在右侧。汽车从山嘴后出现，但两车都走在自己的车道上，因此安全会车。",
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "山路上的急弯被山坡挡住视线；对向车辆要到接近弯顶时才出现。危险的成因是地形限制视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“高速过山路弯道，或切弯进入对向一侧”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, ô tô và xe khách đi ngược chiều tại cua đèo khuất.": "在视线受阻的山路弯道对向行驶的摩托车、汽车和客车。",
  "Đường đèo hai chiều, sườn núi sát mép trong cua gấp.": "双向山路，山坡紧贴急弯内侧。",
  "Hai xe ngược chiều; vách núi chắn đường nhìn; có thể có xe tải đi trong cua.": "两辆对向车辆；挡住视线的山壁；弯道中可能有卡车。",
  "Giả định: Lưu lượng thấp đến trung bình nhưng tốc độ không phù hợp vẫn nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少到中等，但速度不当仍然危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201a/b hoặc W.202 tại cua nguy hiểm; W.223a/b khi đường sát vách núi thực tế.":
    "可能适用的标志：危险弯道用 W.201a/b 或 W.202；道路确实紧靠山壁时用 W.223a/b。",
  "Không vượt ở cua khuất; bám đúng phần đường, giảm tốc trước cua chứ không chờ tới khi đã gặp xe. Phương án an toàn đề xuất: Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "不要在视线受阻的弯道超车；保持在自己的一侧，入弯前就减速，不要等到遇见车辆。建议的安全做法：入弯前减速，走自己的一侧，按能看见的距离观察，准备在遇到对向车辆时停车。",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện.": "摩托车在桥顶前超车；坡面完全挡住从对面上来的车辆。",
  "Đỉnh dốc cầu che toàn bộ xe đang lên từ phía bên kia. Vượt ở đó là lấn sang làn ngược chiều mà không thể thấy ai đang tới, và xe kia cũng không thấy mình. Giữ sau xe trước qua hết đỉnh dốc, đến đoạn nhìn rõ mới tính chuyện vượt.":
    "桥顶完全挡住从另一侧上来的车辆。在那里超车，就是在看不到来车的情况下进入对向车道，对方也看不见自己。跟在前车后面越过坡顶，到能看清的路段再考虑超车。",
  "Vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều.": "看不到对向车辆时在桥顶附近超车。",
  "Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "不要在视线受限的坡顶超车；减速，跟在前车后面，直到路段符合条件。",
  "Bạn bám sát đuôi xe tải chở nặng leo dốc cầu chỉ 25 km/h – lọt vào vùng mù phía sau, tài xế xe tải không thấy bạn. Sốt ruột, bạn xi nhan trái rồi lấn qua vạch liền để vượt ngay khi lên dốc. Đỉnh cầu che ô tô đang lên từ phía bên kia – khi hai bên thấy nhau thì đã quá gần, không kịp dừng.":
    "你紧跟着重载卡车，它以 25 km/h 爬上桥坡——你处在它后方的盲区，卡车司机看不见你。你着急了，打左转向灯，还在上坡就压过实线超车。桥顶挡住了从另一侧上来的汽车——双方看见时已经太近，来不及停车。",
  "Đỉnh dốc cầu che phía bên kia, vạch tim liền: bạn giữ khoảng cách sau xe tải qua hết cầu (ô tô bên kia đi qua đúng lúc đó). Tới đoạn đường thẳng vạch đứt, nhìn rõ không có xe ngược chiều, bạn bấm còi, xi nhan trái, vượt rồi xi nhan phải trở về làn.":
    "桥顶挡住了另一侧，中线为实线：你与卡车保持距离，跟着它过完桥（这时对面的汽车正好通过）。到了虚线的直路，看清没有对向车辆，你鸣喇叭、打左转向灯、超车，再打右转向灯回到车道。",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车在桥顶前超车；坡面完全挡住从对面上来的车辆。危险的成因是地形限制视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“看不到对向车辆时在桥顶附近超车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy vượt ô tô gần đỉnh cầu, xe ngược chiều bị dốc che.": "摩托车在桥顶附近超越汽车；对向车辆被坡面挡住。",
  "Cầu có độ dốc hai phía và đỉnh lồi giới hạn tầm nhìn xa.": "两侧有坡、桥顶凸起而限制远处视线的桥。",
  "Xe máy định vượt; ô tô cùng chiều phía trước; ô tô ngược chiều lên từ dốc bên kia.": "准备超车的摩托车；前方同向汽车；从另一侧坡面上来的对向汽车。",
  "Giả định: Ít xe vẫn có nguy cơ vì xe đối diện xuất hiện đột ngột sau đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少也有危险，因为对向车辆会在坡顶后突然出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; biển cảnh báo dốc nếu phù hợp; không mặc định cầu nào cũng có.":
    "可能适用的标志：桥窄时用 W.212；适合时设坡道警告标志；不要默认每座桥都有。",
  "Đỉnh cầu làm mất tầm nhìn dọc theo chiều đường; không vượt xe khi chưa nhìn hết phần đường đối diện sau đỉnh. Phương án an toàn đề xuất: Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "桥顶挡住了沿道路方向的视线；没有看清坡顶后方整个对向路面之前不要超车。建议的安全做法：不要在视线受限的坡顶超车；减速，跟在前车后面，直到路段符合条件。",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu.":
    "摩托车在桥下转弯或汇入车流时，桥墩或其他设施挡住了观察方向。",
  "Trụ cầu to che hướng nhìn của người đang rẽ hoặc nhập dòng dưới gầm cầu. Xe chạy trên hướng ưu tiên bị trụ che cho đến lúc rất gần, và cũng không thấy xe máy. Giảm tốc, dịch ra chỗ nhìn được qua trụ rồi nhường xe ưu tiên trước khi rẽ.":
    "大桥墩挡住了在桥下转弯或汇入车流者的视线。优先方向的车辆被桥墩挡住，直到很近才看得见，那辆车也看不见摩托车。减速，移到能越过桥墩看清的位置，转弯前让优先车辆先行。",
  "Rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác.": "没有检查其他车辆，就从桥墩后面横转过去。",
  "Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "减速，移出桥墩遮挡以看得更清楚，转弯前让优先方向的车辆先行。",
  "Bạn ra từ đường nhánh dưới gầm cầu vượt, muốn rẽ trái. Dừng ở vạch, nhìn bên trái trống, bạn băng qua nửa đường bên này rồi rẽ luôn qua khe dải phân cách – hàng trụ cầu và bồn cây che kín chiều xe bên kia. Ô tô đang tới ở làn trong chỉ hiện ra khi bạn đã ra giữa làn.":
    "你从高架桥下的支路驶出，想左转。在停止线停下，看到左侧没车，就穿过这一侧的半幅路，直接从隔离带开口转过去——一排桥墩和花坛完全挡住了另一方向。内侧车道驶来的汽车，直到你已到车道中间才出现。",
  "Qua nửa đường bên này, bạn dừng hẳn ở mép khe dải phân cách (đầu xe chưa ra làn), nhìn qua khe giữa các trụ cầu sang chiều bên kia. Thấy ô tô đang tới, bạn nhường cho ô tô qua hẳn rồi mới rẽ trái vào làn ngoài.":
    "穿过这一侧的半幅路后，你在隔离带开口边缘完全停下（车头还没进入车道），从桥墩之间看向另一方向。看到汽车驶来，你让它完全通过，然后才左转进入外侧车道。",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车在桥下转弯或汇入车流时，桥墩或其他设施挡住了观察方向。危险的成因是地形限制视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“没有检查其他车辆，就从桥墩后面横转过去”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy rẽ/nhập dòng dưới cầu, ô tô đi ngang bị trụ cầu che.": "在桥下转弯或汇入车流的摩托车；被桥墩挡住的横向汽车。",
  "Đường gom bên dưới cầu vượt có trụ cầu lớn sát khu vực rẽ.": "高架桥下的辅路，转弯区域旁有大桥墩。",
  "Xe máy từ nhánh rẽ; ô tô đi trên đường gom; trụ bê tông chắn tầm nhìn.": "从支路驶来的摩托车；在辅路行驶的汽车；挡住视线的混凝土桥墩。",
  "Giả định: Trung bình, xe nối nhau qua nút giao nhiều nhánh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，车辆接连通过有多条支路的路口。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển chỉ hướng làn, W.205/W.208 tùy phân cấp giao lộ; vạch dừng nếu có.":
    "可能适用的标志：车道方向标志，按路口优先级用 W.205/W.208；如有则设停止线。",
  "Trụ cầu là vật che cố định rất rộng; dừng tại vị trí nhìn được dòng xe nhưng không lấn vào dòng đang chạy. Phương án an toàn đề xuất: Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "桥墩是很宽的固定遮挡物；停在能看到车流的位置，但不要进入正在行驶的车流。建议的安全做法：减速，移出桥墩遮挡以看得更清楚，转弯前让优先方向的车辆先行。",
  "Xe máy vào khúc cua sát vách núi, đối diện ô tô xanh vừa ló ra bên kia mỏm đá.": "摩托车进入紧贴山壁的弯道，迎面是刚从岩石另一侧露出的蓝色汽车。",
  "Mỏm núi che ô tô ngược chiều cho tới khi cả hai xe đã vào khúc cua.": "山嘴挡住了对向汽车，直到两车都已进入弯道。",
  "Xe máy vượt bên trái xe tải gần đỉnh cầu, đối diện ô tô xanh vừa hiện ra ở dốc bên kia.":
    "摩托车在桥顶附近从左侧超越卡车，迎面是刚在另一侧坡面出现的蓝色汽车。",
  "Đỉnh dốc che xe từ phía đối diện cho tới khi xe máy đã lấn sang để vượt.": "坡顶挡住了对面来车，直到摩托车已经驶出超车。",
  "Xe máy rẽ dưới gầm cầu khi ô tô cam xuất hiện cạnh một trụ cầu xám lớn.": "摩托车在桥下转弯，橙色汽车出现在一根灰色大桥墩旁。",
  "Trụ cầu che ô tô đang tới cho đến khi xe máy đã bắt đầu rẽ.": "桥墩挡住了驶来的汽车，直到摩托车已经开始转弯。",
};
export default dict;
