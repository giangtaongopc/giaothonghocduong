// Từ điển Thoát Điểm Mù – nhóm 25 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao.":
    "港区道路的三岔路口两侧高高堆放的集装箱挡住了两个方向的视线；牵引车和场内服务车直到接近交叉点才看见对方。",
  "Container xếp chồng cao che cả hai hướng tại ngã ba trong bãi cảng. Xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi đã sát điểm giao, trong khi cả hai đều cần quãng dài để dừng. Đi thật chậm, theo biển báo nội bộ và kiểm tra giao cắt trước khi qua.":
    "高高堆叠的集装箱挡住港区堆场三岔路口的两个方向。牵引车和场内服务车直到接近交叉点才看见对方，而两车都需要很长距离才能停下。非常慢地行驶，按内部标志走，通过前检查交叉处。",
  "Đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn.": "被货箱挡住视线时，仍通过集装箱堆场的内部三岔路口。",
  "Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "把速度降到很低，遵守内部道路规定和警告标志，通过前检查交叉处。",
  "Bạn lái xe đầu kéo trong bãi cảng, giữ nguyên tốc độ khi tới ngã ba. Container xếp cao ở góc che kín đường nhánh bên phải. Xe phục vụ bãi từ đó đi ra, hai bên chỉ thấy nhau khi đã sát điểm giao, xe đầu kéo nặng không dừng kịp.":
    "你在港区堆场开牵引车，到三岔路口时保持原速。角落高高堆放的集装箱完全挡住右侧支路。服务车从那里出来，双方直到接近交叉点才看见，沉重的牵引车来不及停下。",
  "Gặp biển báo đường giao nhau, bạn giảm tốc rất thấp và bấm còi. Bạn dừng trước ngã ba, thấy xe phục vụ bãi đi ra từ bên phải nên nhường. Xe đó qua rồi, bạn nhìn lại hai phía, thấy trống mới đi chậm qua.":
    "看到道路交叉标志，你把速度降到很低并鸣喇叭。你在三岔路口前停下，看到服务车从右侧出来，就让它先行。它过去后，你再看两边，空了才慢慢通过。",
  "Đây là đường nội bộ (cảng, nhà máy): Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của khu vực.":
    "这是内部道路（港口、工厂）：《道路交通秩序与安全法》是否适用，还需要核查适用范围和区域内部规定。",
  "Các khối container xếp cao che cả hai hướng nhìn tại ngã ba đường trong cảng; xe đầu kéo và xe phục vụ bãi chỉ thấy nhau khi tiếp cận sát điểm giao. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi qua ngã ba nội bộ bãi container bị khối hàng che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "港区道路的三岔路口两侧高高堆放的集装箱挡住了两个方向的视线；牵引车和场内服务车直到接近交叉点才看见对方。危险的成因是集装箱堆场的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“被货箱挡住视线时，仍通过集装箱堆场的内部三岔路口”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Đầu kéo và xe nội bộ bị các khối container che tại ngã ba cảng.": "港区三岔路口，牵引车和内部车辆被集装箱互相挡住。",
  "Ngã ba trong bãi container, hàng container xếp cao sát góc giao.": "集装箱堆场内的三岔路口，角落紧靠高高堆放的集装箱。",
  "Đầu kéo container; xe phục vụ bãi; container xếp chồng.": "集装箱牵引车；场内服务车；堆叠的集装箱。",
  "Giả định: Lưu lượng thiết bị liên tục theo ca xếp dỡ, tốc độ hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：装卸班次中设备不断通行，速度受限。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển tốc độ và ưu tiên nội bộ cảng, gương cầu nếu có; không tự gán biển công cộng.":
    "可能适用的标志：港区内部限速和优先标志；如有，则为凸面镜；不要自行加上公共道路标志。",
  "Chỉ huấn luyện trong bối cảnh khu vực hạn chế, người đi bộ quan sát mô phỏng chứ không tự vào cảng; giảm tốc, tuân theo điều phối. Phương án an toàn đề xuất: Giảm tốc rất thấp, tuân thủ đường nội bộ và biển cảnh báo, kiểm tra giao cắt trước khi đi qua.":
    "只在限制区域的模拟环境中训练，行人观看模拟，不要自行进入港口；减速，服从调度。建议的安全做法：把速度降到很低，遵守内部道路规定和警告标志，通过前检查交叉处。",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên.":
    "叉车或集装箱正面吊在集装箱之间移动；货物、驾驶室柱子和大车身挡住紧靠旁边的行人或小型专用车。",
  "Kiện hàng, cột cabin và thân máy của xe nâng container che người đi bộ hay xe nhỏ ngay sát bên. Người điều khiển ngồi cao nên vùng sát thân máy gần như không nhìn thấy. Người đi bộ không bước vào vùng xe nâng làm việc, đi đúng lối dành riêng và liên lạc với người điều khiển khi cần.":
    "集装箱叉车的货物、驾驶室柱子和车身，挡住紧靠旁边的行人或小车。操作员坐得高，因此几乎看不到紧贴车身的地方。行人不要进入叉车工作区，走指定通道，需要时联系操作员。",
  "Đi bộ vào vùng mù thân xe nâng container đang làm việc.": "走进正在工作的集装箱叉车侧面的盲区。",
  "Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "不要进入叉车活动区；走指定通道，遵守警告，需要时联系操作员。",
  "Bạn thấy xe nâng đang chạy tới nhưng nghĩ người lái cũng thấy mình, nên rời lối đi bộ, đi tắt chéo sang văn phòng bãi. Thùng container đang nâng nằm ngang trước mũi che kín người lái. Bạn đi vào đúng chỗ không ai nhìn thấy.":
    "你看见叉车驶来，却以为司机也能看见你，就离开人行通道，斜着抄近路去堆场办公室。正被吊起的集装箱横在车前，完全挡住司机视线。你正好走进没有人能看见的地方。",
  "Bạn đi hết lối đi bộ tới vạch sang ngang, dừng lại và gọi bộ đàm báo người lái xe nâng. Bạn chờ xe nâng qua hẳn, nhìn hai phía rồi mới đi trong vạch sang văn phòng bãi.":
    "你沿人行通道走到过道线，停下来用对讲机通知叉车司机。等叉车完全过去，看清两边，才沿线内走到堆场办公室。",
  "Khu vực xe nâng, thiết bị cảng: chưa xác định được điều luật đường bộ phù hợp. Cần đối chiếu quy tắc an toàn của cảng và chuyên gia.":
    "叉车和港口设备区域：还没有确定合适的道路法律条款。需要与港口安全规定和专家核对。",
  "Xe nâng hoặc reach stacker di chuyển giữa các container; kiện hàng, cột cabin và thân máy lớn che khuất người đi bộ hoặc xe chuyên dụng nhỏ sát bên. Cơ chế nguy hiểm là điểm mù xe nâng chuyên dụng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ vào vùng mù thân xe nâng container đang làm việc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "叉车或集装箱正面吊在集装箱之间移动；货物、驾驶室柱子和大车身挡住紧靠旁边的行人或小型专用车。危险的成因是集装箱叉车的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“走进正在工作的集装箱叉车侧面的盲区”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ hoặc xe chuyên dụng nhỏ sát xe nâng container.": "集装箱叉车侧面紧靠着行人或小型专用车。",
  "Bãi xếp container có reach stacker nâng kiện hàng cao.": "集装箱堆场，正面吊正在举升高货箱。",
  "Xe nâng container lớn; người đi bộ hoặc xe kỹ thuật bên cạnh; chồng container.": "大型集装箱叉车；旁边的行人或技术车辆；集装箱堆。",
  "Giả định: Lưu lượng hoạt động máy cao trong ca bốc xếp, người đi bộ phải bị hạn chế. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：装卸班次中机器活动密集，必须限制行人进入。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển an toàn lao động, lối đi bộ cấm vào vùng máy hoạt động; không áp dụng biển đường phố.":
    "可能适用的标志：劳动安全标志、禁止进入机器作业区的人行通道；不适用街道标志。",
  "Cột cabin, khối container và tầm với nâng tạo nhiều vùng mù; phải giữ vùng cách ly an toàn quanh máy nâng. Phương án an toàn đề xuất: Không đi vào vùng hoạt động xe nâng; tuân thủ lối đi dành riêng, cảnh báo và liên lạc với người điều khiển khi cần.":
    "驾驶室柱子、集装箱和举升范围形成很多盲区；机器周围必须保持安全隔离区。建议的安全做法：不要进入叉车活动区；走指定通道，遵守警告，需要时联系操作员。",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp.":
    "牵引车倒车把挂车停入堆场位置，进入长货箱后方的人或小型车辆不会被司机直接看到。",
  "Rơ-moóc dài che hoàn toàn vùng phía sau khỏi tài xế đầu kéo đang lùi vào bãi. Người hoặc xe nhỏ đi vào đó nằm đúng trong đường lùi mà không ai thấy. Người đi bộ đứng ngoài hành lang lùi và theo người cảnh giới; tài xế chỉ lùi khi đã biết chắc phía sau trống.":
    "长挂车让倒入堆场的牵引车司机完全看不见后方。进入那里的人或小车正好在倒车路线中，却没有人看见。行人应站在倒车通道外，听从指挥员；司机只有确认后方空着时才倒车。",
  "Đi bộ phía sau rơ-moóc đang lùi trong bãi cảng.": "在港区堆场里走到正在倒车的挂车后方。",
  "Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "站在倒车通道外，服从指挥员和标志；司机只在能掌握后方人员/物体情况时倒车。",
  "Bạn rời lối đi bộ, đi tắt ngay sau đuôi các ô container. Container bên cạnh che chiếc rơ-moóc đang lùi vào ô trống. Thùng dài che hết phía sau nên người lái không thấy bạn, xe vẫn lùi.":
    "你离开人行通道，从集装箱位后面抄近路。旁边的集装箱挡住正倒入空位的挂车。长货箱完全挡住后方，因此司机看不到你，车仍在倒退。",
  "Người cảnh giới đứng ngoài vùng xe lùi, chỗ người lái thấy trong gương, và ra hiệu dừng. Bạn đứng chờ trên lối đi bộ. Xe vào chỗ và dừng hẳn, người cảnh giới vẫy tay thì bạn mới đi qua.":
    "指挥员站在车辆倒车区外、司机能从后视镜看到的地方，示意停止。你在人行通道上等着。车停入位置并完全停止，指挥员挥手后，你才走过去。",
  "Khoản luật trích là trách nhiệm của người lái khi lùi xe. Bãi container là đường nội bộ: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi và nội quy của cảng.":
    "引用的法律款项是司机倒车时的责任。集装箱堆场是内部道路：《道路交通秩序与安全法》是否适用，还需核查适用范围和港口内部规定。",
  "Đầu kéo lùi rơ-moóc vào vị trí bãi chứa, người hoặc phương tiện nhỏ đi vào vùng phía sau thùng dài không được tài xế nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi bộ phía sau rơ-moóc đang lùi trong bãi cảng. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "牵引车倒车把挂车停入堆场位置，进入长货箱后方的人或小型车辆不会被司机直接看到。危险的成因是集装箱堆场的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在港区堆场里走到正在倒车的挂车后方”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Đầu kéo lùi rơ-moóc, người hoặc xe nhỏ ở sau đuôi bị khuất.": "牵引车倒挂车，车尾后方的人或小车被挡住。",
  "Bãi chờ cảng có ô container và đường thao tác lùi.": "港口等候区，有集装箱位和倒车操作通道。",
  "Đầu kéo đang lùi; rơ-moóc dài; nhân viên bãi/xe kỹ thuật nhỏ phía sau.": "正在倒车的牵引车；长挂车；后方的堆场工作人员/小型技术车。",
  "Giả định: Thiết bị di chuyển theo từng chuyến, có nhiều người hướng dẫn đỗ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：设备按趟移动，有多人引导停车。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ nội bộ, vạch ô đỗ; tín hiệu người hướng dẫn nếu có.":
    "可能适用的标志：内部限速标志、停车位线；如有，则有指挥人员信号。",
  "Đuôi rơ-moóc quét rộng khi lùi; cấm đi vào phần sau đầu kéo, ưu tiên người cảnh giới và vùng cấm. Phương án an toàn đề xuất: Đứng ngoài hành lang lùi, tuân thủ người cảnh giới và biển báo; tài xế chỉ lùi khi kiểm soát được người/vật phía sau.":
    "挂车尾部倒车时扫过较宽范围；禁止进入牵引车后方，优先服从指挥员和禁区要求。建议的安全做法：站在倒车通道外，服从指挥员和标志；司机只在能掌握后方人员/物体情况时倒车。",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra.":
    "港口引道上长长的集装箱车队挡住从侧门出来的行人或摩托车；外侧车道的车辆很难发现突然走出的人。",
  "Hàng container chờ vào cảng che người đi bộ và xe máy từ cổng phụ khỏi xe chạy ở làn ngoài. Người bước ra từ khe giữa hai xe lớn thì xe làn ngoài chỉ thấy họ khi đã quá gần. Chờ ở điểm sang đường nhìn rõ, nhìn qua giữa các xe rồi mới đi.":
    "等候进港的集装箱车队，让外侧车道行驶的车辆看不见从侧门来的行人和摩托车。人从两辆大型车辆之间走出时，外侧车道的车要到太近时才看见他们。在视线清楚的过路点等候，从车辆间看过去，然后才走。",
  "Băng từ khe hàng xe container chờ cổng cảng ra đường.": "从港口门前等候的集装箱车队间隙穿到路上。",
  "Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "在视线清楚的过路点等候，观察大型车辆之间，不要从排队车辆的缝隙冲出。",
  "Bạn từ cổng phụ ra, thấy hàng xe container đứng yên nên len qua khe giữa hai xe để sang đường cho nhanh. Thùng xe cao che kín làn trong. Bạn vừa ló ra thì xe máy đã tới sát, hai bên không kịp tránh.":
    "你从侧门出来，看见集装箱车队停着不动，就从两辆车之间的缝隙穿过，想快点过路。高大的货箱完全挡住内侧车道。你刚露出来，摩托车就已贴近，双方来不及避让。",
  "Bạn đi trên vỉa hè tới vạch qua đường phía sau đuôi hàng xe, chỗ không có xe nào che. Bạn thấy xe máy đang tới nên dừng chờ. Xe qua rồi, bạn nhìn hai phía, thấy trống mới đi trong vạch.":
    "你沿人行道走到车队尾部后的过路线，那里没有车辆遮挡。看到摩托车正在驶来，你停下等着。它过去后，你看清两边，空了才沿线内走过去。",
  "Mô phỏng dựng trên đường dẫn vào cảng. Nếu đoạn đường do cảng quản lý thì còn phải kiểm tra phạm vi áp dụng của luật và nội quy của khu vực.":
    "模拟设在港口引道上。如果这段道路由港口管理，还需核查法律适用范围和区域内部规定。",
  "Hàng container xếp dài trên đường dẫn vào cảng che người đi bộ hoặc xe máy từ cổng phụ; xe đi ở làn ngoài khó phát hiện khi người đột ngột bước ra. Cơ chế nguy hiểm là điểm mù trong bãi container: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng từ khe hàng xe container chờ cổng cảng ra đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "港口引道上长长的集装箱车队挡住从侧门出来的行人或摩托车；外侧车道的车辆很难发现突然走出的人。危险的成因是集装箱堆场的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“从港口门前等候的集装箱车队间隙穿到路上”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy hoặc người đi bộ từ cổng phụ bị dãy container chờ cảng che.": "从侧门出来的摩托车或行人，被等候进港的集装箱车队挡住。",
  "Đường dẫn cảng có nhiều xe container nối đuôi sát lề và đường nhỏ cắt ngang.": "港口引道，许多集装箱车头尾相接紧靠路边，并有小路横穿。",
  "Dãy container đứng chờ; xe máy từ cổng phụ; ô tô ở làn ngoài.": "停着等候的集装箱车队；从侧门来的摩托车；外侧车道的汽车。",
  "Giả định: Đông theo giờ mở cổng cảng, xe xếp hàng tạo hành lang nhìn hẹp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：港口开门时车辆很多，排队车辆只留下狭窄视线。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208/R.122 tại đường nhánh nếu thực tế có; biển cấm dừng, đỗ theo tuyến.":
    "可能适用的标志：支路实际设有时用 W.208/R.122；沿线设禁止临时停车、停放标志。",
  "Dãy xe đỗ như bức tường dài, khác một xe đỗ đơn lẻ; không băng ngang hàng xe chờ rồi lao sang làn ngoài. Phương án an toàn đề xuất: Chờ tại điểm sang đường rõ tầm nhìn, quan sát giữa các xe lớn, không lao ra từ khe xe đang xếp hàng.":
    "停放车队像一堵长墙，与单独停着的车辆不同；不要从排队车辆间横穿后冲入外侧车道。建议的安全做法：在视线清楚的过路点等候，观察大型车辆之间，不要从排队车辆的缝隙冲出。",
  "Xe đầu kéo container tới ngã ba trong bãi cảng, xe phục vụ bãi từ đường nhánh đi ra sau góc container xếp cao.":
    "集装箱牵引车来到港区堆场三岔路口，服务车从高高堆叠的集装箱角落后的支路驶出。",
  "Container xếp chồng che đường nhánh, hai xe chỉ thấy nhau khi đã sát ngã ba.": "堆叠集装箱挡住支路，两车直到接近三岔路口才看见对方。",
  "Xe nâng đang giữ một container ngang trước mũi, công nhân đi bộ ngay phía trước trong vùng người lái không nhìn thấy.":
    "叉车把集装箱横举在车前，工人正走在司机看不见的正前方。",
  "Thùng container đang nâng che kín người đi bộ phía trước xe.": "正在举升的集装箱完全挡住车前行人。",
  "Xe đầu kéo đang lùi rơ-moóc vào ô trống giữa hai dãy container, công nhân đi bộ sắp băng qua ngay phía sau.":
    "牵引车正把挂车倒入两排集装箱间的空位，工人准备紧靠后方走过。",
  "Phía sau rơ-moóc dài là chỗ người lái không nhìn thấy.": "长挂车后方是司机看不见的地方。",
  "Công nhân len qua khe giữa hai xe container đang xếp hàng, xe máy chạy tới ở làn bên trong bị thùng xe che khuất.":
    "工人从两辆排队的集装箱车之间挤出，内侧车道驶来的摩托车被货箱挡住。",
  "Hàng xe container che xe máy đang chạy tới.": "集装箱车队挡住正在驶来的摩托车。",
};
export default dict;
