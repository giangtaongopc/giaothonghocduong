// Từ điển Thoát Điểm Mù – nhóm 20 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ. Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên người đi xe máy không thấy tàu đang tới.":
    "红灯闪烁，铃声响起，栏杆正在落下。紧靠道口建造的房屋挡住沿铁路的视线，所以骑摩托车的人看不见列车驶来。",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên không thấy tàu không có nghĩa là không có tàu. Đèn đỏ nhấp nháy, chuông kêu, cần chắn bắt đầu hạ là báo tàu sắp tới, mà tàu không thể dừng nhanh như xe. Dừng trước vạch, chờ tàu qua, đèn tắt và cần chắn mở hẳn mới đi.":
    "紧靠道口建造的房屋挡住沿铁路的视线，所以看不见列车并不表示没有列车。红灯闪烁、铃响、栏杆开始落下，说明列车快到了，而列车不能像汽车那样很快停下。停在停止线前，等列车过去、灯熄灭、栏杆完全打开后才走。",
  "Thấy đèn đỏ nhấp nháy, cần chắn đang hạ mà vẫn cố lách qua.": "看到红灯闪烁、栏杆正在落下，仍想钻过去。",
  "Dừng trước vạch ngay khi đèn đỏ nhấp nháy, chuông kêu; theo hiệu lệnh của người gác chắn; tàu qua hết, cần chắn mở hẳn, nhìn hai phía rồi mới đi.":
    "红灯一闪、铃声一响就停在停止线前；服从道口看守员指挥；列车完全过去、栏杆完全打开，并看清两边后才走。",
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ xuống. Nhà hai bên che kín đường ray, bạn không thấy tàu nên tăng tốc lách qua dưới cần chắn. Người gác chắn chạy ra dang tay chặn, bạn phanh gấp và dừng ngay trước đường ray. Vừa dừng thì đoàn tàu lao qua. Không có người gác ngăn lại thì bạn đã bị tàu tông. Nhiều đường ngang dùng cần chắn tự động, không có ai ra ngăn.":
    "红灯闪烁，铃声响起，栏杆正在落下。两边房屋完全挡住铁轨，你没看见列车，就加速从栏杆下钻过。看守员跑出来张开双臂拦住，你急刹车，刚好停在铁轨前。刚停下，列车就冲了过去。如果没有看守员拦住，你就会被列车撞上。许多道口使用自动栏杆，没有人出来阻拦。",
  "Đèn đỏ vừa nhấp nháy, chuông vừa kêu là bạn giảm tốc và dừng hẳn trước vạch, dù chưa thấy tàu vì nhà che khuất. Cần chắn hạ xuống, người gác giơ cờ đỏ, đoàn tàu chạy qua. Khi tàu qua hết, đèn tắt, cần chắn mở hẳn, bạn nhìn cả hai phía rồi mới đi.":
    "红灯刚闪、铃声刚响，即使房屋挡住视线、还没看见列车，你也减速，在停止线前完全停下。栏杆落下，看守员举起红旗，列车驶过。列车完全过去、灯熄灭、栏杆完全打开后，你看清两边才走。",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt; người đi xe máy chỉ thấy đoàn tàu khi đã tiến rất gần đường ray. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: qua đường ngang không rào chắn dù nhà che hướng tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "紧靠道口建造的房屋挡住沿铁路的视线；骑摩托车的人直到非常接近铁轨时才看见列车。危险机制是道口视线受阻：道路使用者到达冲突点时，没有充分认清前方对象或空间。需要防止的错误：房屋挡住列车方向，仍通过没有栏杆的道口。发现得晚，会缩短观察、让行或停车的时间。",
  "Xe máy/xe đạp điện qua đường ngang, tàu hỏa bị nhà cửa che.": "通过道口的摩托车/电动自行车；被房屋挡住的列车。",
  "Đường khu dân cư cắt ngang đường sắt, có người gác, đèn, chuông và cần chắn; nhà xây sát hai bên.":
    "与铁路交叉的居民区道路，有看守员、信号灯、铃和栏杆；两侧房屋紧靠道路。",
  "Xe máy tới đường ngang; đoàn tàu đang tới; người gác chắn; nhà che dọc đường ray.": "到达道口的摩托车；正在驶来的列车；道口看守员；沿铁轨遮挡视线的房屋。",
  "Giả định: Ít phương tiện đường bộ nhưng tàu chạy có lịch riêng, không thể dựa vào đường vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：道路车辆少，但列车有自己的时刻，不能因为路上空就放心。这是建议的教学情境，不是事故统计数据。",
  "Biển W.210 “Giao nhau với đường sắt có rào chắn”, đèn đỏ nhấp nháy, chuông báo, cần chắn, vạch dừng xe.":
    "W.210“有栏杆的铁路道口”标志、闪烁红灯、警铃、栏杆、停止线。",
  "Đường ngang có nơi do người gác đóng chắn, có nơi chắn tự động hạ. Nơi nào cũng vậy: đèn nháy, chuông kêu hoặc chắn đang hạ là phải dừng trước vạch, không cố lách qua.":
    "有的道口由看守员关栏杆，有的栏杆自动落下。无论哪里都一样：灯闪、铃响或栏杆正在落下时，必须停在停止线前，不要强行钻过。",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí.":
    "前方停车等列车的卡车，让后方摩托车难以看见道口警示灯或栏杆，有可能前进到错误位置。",
  "Xe tải chờ tàu phía trước che đèn báo và chắn của đường ngang. Người đi xe máy phía sau không biết tín hiệu đang báo gì nên dễ tiến lên theo xe khác. Giữ khoảng cách để thấy đèn và vạch dừng, chỉ đi khi đã tự xác nhận đường ngang an toàn.":
    "前方等列车的卡车挡住道口警示灯和栏杆。后面的摩托车骑车人不知道信号显示什么，容易跟着别的车前进。保持距离，才能看见灯和停止线，只有自己确认道口安全后才走。",
  "Đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo.": "没看见警示灯就跟着卡车通过道口。",
  "Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "保持距离，看清信号和停止线；没有确认道口安全前，不要跟着前车走。",
  "Xe tải phía trước đang dừng, bạn không hiểu vì sao và sốt ruột. Thân xe tải che mất đèn đỏ đang nhấp nháy, cần chắn tự động đã hạ và cả phía tàu tới. Bạn vòng lên bên trái xe tải, đè lên vạch liền rồi lách qua đầu cần chắn. Qua khỏi đầu xe tải mới thấy tàu thì đã quá gần.":
    "前方卡车停着，你不明白原因，开始着急。车身挡住闪烁的红灯、已经落下的自动栏杆和列车来的方向。你从卡车左侧绕上去，压过实线，再从栏杆端部钻过。越过卡车车头时才看见列车，已经太近。",
  "Xe tải dừng thì bạn cũng dừng, cách đuôi xe khoảng 7 mét và đứng chếch sang phải để nhìn thấy đèn báo. Đèn đỏ còn nhấp nháy, bạn đứng yên chờ. Tàu qua hết, đèn tắt, cần chắn mở, xe tải đi trước. Bạn lên tới vạch, tự nhìn hai phía rồi mới qua, không đi theo đuôi xe tải.":
    "卡车停下，你也停在车尾后约 7 米处，略靠右，以便看见警示灯。红灯还在闪，你就停着等。列车完全过去、灯熄灭、栏杆打开后，卡车先走。你来到停止线前，自己看清两边才通过，不只是跟着卡车车尾走。",
  "Khoản 1 Điều 24 áp dụng khi đèn đỏ còn nhấp nháy, chuông kêu hoặc chắn chưa mở xong. Khi đèn đã tắt vẫn nên tự nhìn hai phía.":
    "红灯仍在闪、铃仍在响或栏杆还没完全打开时，适用第24条第1款。即使灯已熄灭，也应自己看清两边。",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "前方停车等列车的卡车，让后方摩托车难以看见道口警示灯或栏杆，有可能前进到错误位置。危险的成因是道口视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“没看见警示灯就跟着卡车通过道口”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy phía sau xe tải chờ đường ngang, đèn/chắn bị thân tải che.": "在道口等候的卡车后方有摩托车，信号灯/栏杆被卡车车身挡住。",
  "Đường ngang có tín hiệu, hàng xe chờ nhiều phương tiện.": "有信号的道口，许多车辆排队等候。",
  "Xe tải đỗ trước vạch; xe máy phía sau; đèn báo, cần chắn và tàu.": "停在停止线前的卡车；后面的摩托车；警示灯、栏杆和列车。",
  "Giả định: Hàng chờ đông đúng giờ tàu tới; xe máy dễ tìm khe vượt lên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：列车到达时排队车辆多；摩托车容易找空隙向前。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.210/W.211 tùy dạng đường ngang, tín hiệu đèn và chắn thực tế.":
    "可能适用的标志：按道口类型使用 W.210/W.211，以及实际信号灯和栏杆。",
  "Không vượt qua hàng xe chờ hoặc đi qua khi không nhìn thấy tín hiệu; đứng đúng vị trí chờ đến khi có hiệu lệnh cho phép. Phương án an toàn đề xuất: Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "不要越过排队车辆，也不要在看不见信号时通过；停在正确等候位置，直到允许通行。建议的安全做法：保持距离，看清信号和停止线；没有确认道口安全前，不要跟着前车走。",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên.":
    "停在道口附近的汽车或公共汽车，让从支路接近的车辆看不见正在走过铁轨的行人。",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua ray, đối với xe tới từ đường bên. Đi sát xe lớn thì gặp người đi bộ ở khoảng cách rất gần. Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ.":
    "停在道口附近的汽车或公共汽车，让从支路驶来的车辆看不见正在走过铁轨的行人。紧贴大型车辆行驶时，会在很近的地方遇到行人。减速，不超车，准确停在停止线前，让行人先行。",
  "Đi sát xe lớn che người đi bộ tại khu vực ray tàu.": "紧靠在铁轨区域挡住行人的大型车辆行驶。",
  "Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "减速，不超车，准确停在停止线前，让依法过路的行人先行；观察道口信号。",
  "Bạn từ đường bên rẽ phải vào đường có đường sắt cắt ngang. Xe buýt đang dừng trước vạch, bạn tưởng xe đậu nên vượt sát bên trái, đè lên vạch liền. Thân xe buýt che người đi bộ đang qua đường ngay trước đầu xe. Bạn vừa lên tới đầu xe buýt thì người đó bước ra, phanh không kịp.":
    "你从支路右转进入有铁路横穿的道路。公共汽车停在停止线前，你以为是停放车辆，就从左侧贴近超过，压到实线。车身挡住正从车头前过路的行人。你刚到公共汽车车头旁，那个人就走出来，来不及刹车。",
  "Thấy xe buýt dừng trước đường ray, bạn dừng lại phía sau, không vượt. Người đi bộ qua hết, xe buýt đi rồi bạn mới lên tới vạch dừng. Đèn báo tắt, cần chắn đang mở nhưng bạn vẫn dừng hẳn, nhìn cả hai phía đường ray, không có tàu và không có người qua đường mới đi tiếp.":
    "看到公共汽车停在铁轨前，你停在后面，不超车。行人过去、公共汽车离开后，你才来到停止线。警示灯熄灭，栏杆正在打开，但你仍完全停下，看铁轨两边，没有列车也没有人过路时才继续走。",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe lớn che người đi bộ tại khu vực ray tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "停在道口附近的汽车或公共汽车，让从支路接近的车辆看不见正在走过铁轨的行人。危险的成因是道口视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧靠在铁轨区域挡住行人的大型车辆行驶”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/ô tô đi gần ray, người đi bộ bị ô tô đỗ che.": "在铁轨附近行驶的摩托车/汽车；行人被停放汽车挡住。",
  "Đường khu dân cư cắt ngang đường sắt có rào chắn, có xe lớn dừng gần lối qua.": "与铁路交叉的居民区道路，有栏杆，大型车辆停在通道附近。",
  "Ô tô/xe buýt đứng gần đường ray; người đi bộ; xe máy đi ngang.": "停在铁轨附近的汽车/公共汽车；行人；经过的摩托车。",
  "Giả định: Trung bình tại khu dân cư có đường ray cắt qua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：有铁轨穿过的居民区中等。这是建议的教学情境，不是事故统计数据。",
  "Cả người đi bộ và xe đường bộ cần quan sát từ vị trí trống, không đi sát đầu hoặc đuôi xe lớn ở lối qua ray. Phương án an toàn đề xuất: Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "行人和道路车辆都要从开阔位置观察，不要紧贴铁轨通道处大型车辆的车头或车尾。建议的安全做法：减速，不超车，准确停在停止线前，让依法过路的行人先行；观察道口信号。",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn.":
    "在有多条铁轨的道口，一列车刚过去，挡住另一列从相反方向驶来的列车；过路的人可能以为已经安全。",
  "Ở đường ngang nhiều ray, đoàn tàu thứ nhất che đoàn tàu thứ hai đang chạy ngược hướng trên ray bên cạnh. Tàu thứ nhất vừa qua, đường trông như trống trong khi tàu thứ hai sắp tới. Tiếp tục đứng chờ, nhìn lại tất cả các ray và chỉ qua khi tín hiệu cho phép.":
    "在多轨道口，第一列车挡住旁边轨道上反方向行驶的第二列车。第一列刚过去，道路看起来空了，但第二列就要到了。继续站着等，重新看所有铁轨，只在信号允许时通过。",
  "Vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai.": "一看到第一列车过去，就穿过第二条铁轨。",
  "Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "继续停下并观察所有铁轨；只有整个道口安全、信号允许时才走。",
  "Đường ngang có hai đường ray, cần chắn đang đóng, đèn đỏ còn nhấp nháy. Đuôi tàu thứ nhất vừa đi qua là bạn chạy vội sang. Đoàn tàu đó vẫn đang che đường ray phía bên kia. Khi nó dạt ra thì tàu thứ hai chạy ngược chiều đã tới ngay trước mặt.":
    "道口有两条铁轨，栏杆关着，红灯仍在闪。第一列车车尾刚过去，你就急忙跑过去。那列车仍挡着另一边的铁轨。它移开时，反方向驶来的第二列车已到你面前。",
  "Tàu thứ nhất qua rồi nhưng đèn đỏ còn nhấp nháy, cần chắn chưa mở, nên bạn vẫn đứng sau vạch. Quả nhiên còn tàu thứ hai chạy trên đường ray bên kia. Khi cả hai tàu đã qua, đèn tắt và cần chắn mở, bạn nhìn hai phía cả hai đường ray rồi mới đi bộ sang.":
    "第一列车过去了，但红灯还在闪，栏杆也没打开，所以你仍站在停止线后。果然另一边铁轨上还有第二列车。两列车都过去、灯熄灭、栏杆打开后，你看清两条铁轨的两边，然后才走过去。",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "在有多条铁轨的道口，一列车刚过去，挡住另一列从相反方向驶来的列车；过路的人可能以为已经安全。危险的成因是道口视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“一看到第一列车过去，就穿过第二条铁轨”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ/xe máy qua đường ngang nhiều đường ray gặp tàu thứ hai.": "通过多轨道口时遇到第二列车的行人/摩托车。",
  "Đường ngang có từ hai tuyến ray hoạt động, tầm nhìn bị đoàn tàu vừa đi qua.": "有两条或更多铁轨在使用的道口，视线被刚经过的列车挡住。",
  "Đoàn tàu thứ nhất vừa qua; tàu thứ hai từ hướng khác; người muốn qua.": "刚过去的第一列车；从另一方向来的第二列车；想过路的人。",
  "Giả định: Không phụ thuộc mật độ đường bộ; tàu thứ hai có thể xuất hiện ngay sau tàu trước. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：与道路车流多少无关；第二列车可能紧跟在前一列后出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Đèn, chuông, cần chắn và biển đường ngang nhiều đường ray theo hiện trường.":
    "可能适用的标志：按现场情况设置信号灯、铃、栏杆和多轨道口标志。",
  "Thấy tàu thứ nhất đã khuất không có nghĩa được qua; chỉ qua khi tín hiệu cho phép và bảo đảm tất cả đường ray đều an toàn. Phương án an toàn đề xuất: Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "第一列车看不见了，不代表可以过去；只有信号允许，并确保所有铁轨都安全时才过去。建议的安全做法：继续停下并观察所有铁轨；只有整个道口安全、信号允许时才走。",
  "Người gác chắn áo xanh dang tay cầm cờ đỏ chặn xe máy trước đường ray, đèn đỏ sáng, cần chắn đang hạ, tàu xanh sắp tới.":
    "穿蓝色衣服的看守员张开双臂，拿着红旗在铁轨前拦住摩托车；红灯亮着，栏杆正在落下，蓝色列车即将到来。",
  "Lách qua lúc cần chắn đang hạ, người gác phải chạy ra ngăn khi tàu đã tới gần.": "栏杆落下时想钻过去，列车已经接近，看守员不得不跑出来阻拦。",
  "Tàu hỏa đỏ tới đường ngang từ phía xe tải đang dừng chờ, xe máy đã lên gần thanh chắn.": "红色列车从等候卡车那一侧驶到道口，摩托车已经靠近栏杆。",
  "Xe tải dừng che hướng tàu đỏ đang tiến đến.": "停着的卡车挡住红色列车正在驶来的方向。",
  "Từ tay lái thấy người đi bộ vừa lộ ra cạnh đầu xe buýt vàng trên vạch trắng, trước cần chắn đường sắt đang mở.":
    "从车把视角看到，行人刚从黄色公共汽车车头旁露出，走在白线上，前方是正在打开的铁路栏杆。",
  "Người đi bộ xuất hiện từ trước đầu xe buýt vàng.": "行人从黄色公共汽车车头前方出现。",
  "Người đi bộ đứng ở lối qua hai đường ray khi đầu máy đỏ thứ hai ló ra bên cạnh đoàn tàu trắng xanh.":
    "行人站在通过两条铁轨的路口，第二台红色机车从白蓝列车旁露出。",
  "Đoàn tàu trắng xanh vừa qua, đầu máy đỏ xuất hiện trên đường ray bên cạnh.": "白蓝列车刚过去，旁边铁轨上就出现了红色机车。",
};
export default dict;
