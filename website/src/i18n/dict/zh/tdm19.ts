// Từ điển Thoát Điểm Mù – nhóm 19 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới.":
    "联合收割机从田间出口驶上水泥路；机身和路边的树墙让两边都很难看见正在驶来的摩托车。",
  "Thân máy gặt lớn và hàng cây ven đường che hai phía đường khỏi người lái máy, đồng thời che máy gặt khỏi xe máy đang tới. Máy gặt lên đường mà không dừng nhìn thì xe máy gặp nó khi đã quá gần. Máy gặt cần dừng ở lối ra ruộng, nhìn hai hướng, nhờ người cảnh giới khi cần rồi mới lên đường.":
    "收割机庞大的机身和路边树木挡住驾驶人看道路两侧的视线，也让驶来的摩托车看不见收割机。收割机不停下观察就上路，摩托车遇到它时已经太近。收割机应停在田间出口，看清两边，需要时请人警戒，然后才上路。",
  "Máy gặt từ ruộng lên đường mà không nhìn hai phía.": "收割机从田里上路却不看两边。",
  "Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "停在田间出口，检查道路两个方向，需要时安排人警戒；只有安全时才上路。",
  "Bạn chạy khoảng 40 km/h trên đường bê tông giữa đồng. Hàng cây rậm ven đường che kín lối ruộng bên phải. Máy gặt từ ruộng lên đường mà không dừng, không nhìn hai phía. Khi giàn cắt ló ra khỏi hàng cây thì bạn đã ở quá gần, phanh không kịp.":
    "你以约 40 km/h 行驶在田间水泥路上。路边茂密的树完全挡住右侧田间出口。收割机从田里上路，既不停车也不看两边。割台从树后伸出时你已经太近，来不及刹车。",
  "Người lái máy gặt dừng trong lối ra, chưa lấn ra mặt đường, và nhờ một người đứng ở mép đường quan sát hai phía. Bạn thấy người cảnh giới nên giảm còn khoảng 18 km/h rồi đi qua. Khi đường trống cả hai hướng, người cảnh giới mới vẫy cho máy gặt xi nhan trái, rẽ chậm lên đường.":
    "收割机驾驶人停在出口内，还没有占到路面，并请一个人站在路边观察两边。你看见警戒的人，减到约 18 km/h 后通过。两个方向都空时，警戒的人才挥手让收割机打左转向灯，慢慢转上路。",
  "Máy gặt đi từ lối ruộng ra phải nhường xe trên đường. Bạn chạy nhanh qua chỗ hàng cây che khuất cũng không đúng.":
    "从田间出口出来的收割机必须让路上的车辆先行。你快速经过被树木挡住视线的地方也不对。",
  "Người lái máy gặt nhường đường và báo hướng rẽ; bạn giảm tốc ở nơi tầm nhìn bị hạn chế.": "收割机驾驶人让行并发出转向信号；你在视线受限处减速。",
  "Máy gặt đập liên hợp từ lối ruộng đi lên đường bê tông, thân máy và tường cây ven đường làm hai phía khó quan sát xe máy đang đi tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: máy gặt từ ruộng lên đường mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "联合收割机从田间出口驶上水泥路；机身和路边的树墙让两边都很难看见正在驶来的摩托车。危险的成因是乡村道路视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“收割机从田里上路却不看两边”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Máy gặt từ ruộng đi lên đường, xe máy bị cây hàng rào che.": "从田里驶上道路的收割机；被一排树挡住的摩托车。",
  "Đường bê tông nông thôn nối lối nội đồng, hàng cây cao ở góc.": "连接田间小路的农村水泥路，路口角落有一排高树。",
  "Máy gặt đập liên hợp; xe máy trên đường chính; hàng cây, mương ruộng.": "联合收割机；主路上的摩托车；成排树木和田边水沟。",
  "Giả định: Thưa, tăng vào mùa thu hoạch khi máy nông nghiệp ra vào thường xuyên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少，收获季节农机频繁进出时增多。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.205/W.208 nếu là giao lộ được quản lý, biển cảnh báo máy nông nghiệp tùy nơi.":
    "可能适用的标志：如是受管理的路口用 W.205/W.208；农机警告标志视地点而定。",
  "Máy gặt có bề ngang lớn và tốc độ ra đường thấp; nhìn kỹ lối ruộng, sẵn sàng nhường để tránh xung đột. Phương án an toàn đề xuất: Dừng tại lối ra ruộng, kiểm tra hai hướng đường, có người cảnh giới khi cần; chỉ nhập đường khi an toàn.":
    "收割机很宽，上路速度低；仔细看田间出口，准备让行以避免冲突。建议的安全做法：停在田间出口，检查道路两个方向，需要时安排人警戒；只有安全时才上路。",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa.":
    "牲畜群从牧场穿过道路，被树木或土堆挡住，因此驶来的摩托车无法从远处发现。",
  "Hàng cây hoặc mô đất che đàn trâu bò đang qua đường khỏi người đi xe tới. Gia súc phản ứng khó đoán, nhất là khi bị còi hay xe lao tới. Giảm tốc, giữ khoảng cách với đàn và người chăn, sẵn sàng dừng chờ đàn đi qua.":
    "树木或土堆让驶来的人看不见正在过路的牛群。牲畜的反应很难预测，尤其是听到喇叭或有车冲来时。减速，与牲畜群和放牧人保持距离，准备停车等它们过去。",
  "Tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện.": "牲畜出现时加速或连续鸣喇叭。",
  "Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "减速，与牲畜和放牧人保持距离，准备停车；不要紧贴牲畜群挤过。",
  "Bạn đi qua biển báo gia súc mà vẫn chạy khoảng 40 km/h. Bụi cây ven đường che đàn bò, tới gần bạn mới thấy con bò đầu đàn bước ra. Thay vì giảm tốc, bạn bấm còi liên tục và tăng tốc để qua trước. Con bò giật mình chạy vọt lên, bạn không tránh kịp.":
    "你经过牲畜标志仍以约 40 km/h 行驶。路边灌木挡住牛群，接近时你才看见领头的牛走出来。你没有减速，而是连续鸣喇叭并加速，想抢先通过。牛受惊向前猛跑，你来不及避让。",
  "Thấy biển báo gia súc, bạn giảm tốc và để ý hai bên đường. Khi con bò đầu đàn ló ra khỏi bụi cây, bạn dừng lại cách đàn bò khoảng 8 mét, không bấm còi thúc. Bạn chờ cả đàn và người chăn qua hết, rồi đi chậm qua vì có thể còn con đi sau.":
    "看到牲畜标志，你减速并留意道路两边。领头的牛从灌木后露出时，你在距牛群约 8 米处停下，不鸣喇叭催赶。你等整群牛和放牧人都过去，再慢慢通过，因为后面可能还有牛。",
  "Điều 32 khoản 1 là việc người chăn phải làm: quan sát và chỉ cho vật nuôi đi ngang qua đường khi đủ điều kiện an toàn.":
    "第32条第1款是放牧人必须做的事：观察四周，只在安全时让牲畜横过道路。",
  "Đàn gia súc di chuyển từ bãi chăn thả qua đường, bị hàng cây hoặc mô đất che khuất nên xe máy đi tới không phát hiện từ xa. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc hoặc bấm còi liên tục khi gia súc xuất hiện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "牲畜群从牧场穿过道路，被树木或土堆挡住，因此驶来的摩托车无法从远处发现。危险的成因是乡村道路视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“牲畜出现时加速或连续鸣喇叭”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy gặp đàn trâu bò từ phía sau bụi cây ven đường.": "摩托车遇到从路边灌木后出来的牛群。",
  "Đường quê ven đồng cỏ hoặc sát bãi chăn thả, cây bụi che lối đàn vật.": "草地旁或紧邻牧场的乡村道路，灌木挡住牲畜通道。",
  "Xe máy; bò/trâu và người chăn nếu có; bụi cây, mô đất.": "摩托车；牛和放牧人（如有）；灌木、土堆。",
  "Giả định: Thưa, gia súc có thể bước ra bất ngờ theo từng đàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少，牲畜可能成群突然走出来。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.230 gia súc nếu đoạn thường có gia súc cắt đường.": "可能适用的标志：如果此路段常有牲畜横穿，用牲畜标志 W.230。",
  "Gia súc không phản ứng như xe có đèn xi nhan; giảm tốc, giữ khoảng trống và không bấm còi liên tục làm vật hoảng sợ. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với gia súc và người chăn, sẵn sàng dừng; không lách sát đàn vật nuôi.":
    "牲畜不会像有转向灯的车辆那样反应；减速，留出空间，不要连续鸣喇叭使它们受惊。建议的安全做法：减速，与牲畜和放牧人保持距离，准备停车；不要紧贴牲畜群挤过。",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay.":
    "带农用挂车的拖拉机在乡村三岔路口大范围掉头；摩托车挤进大车轮旁看不见的区域和转弯轨迹。",
  "Máy kéo kéo rơ-moóc quay đầu rộng ở ngã ba, bánh lớn và thùng rơ-moóc che xe máy sát hông khỏi người lái. Xe máy chen vào đó nằm đúng trong quỹ đạo quay. Dừng ngoài bán kính quay và chờ máy kéo quay xong rồi đi tiếp.":
    "拉着挂车的拖拉机在三岔路口大范围掉头，大车轮和挂车车厢让驾驶人看不到旁边的摩托车。挤进去的摩托车正好处在转弯轨迹内。停在转弯范围外，等拖拉机转完再继续走。",
  "Xe máy lách sát bánh máy kéo đang quay đầu.": "摩托车紧贴正在掉头的拖拉机车轮钻过。",
  "Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.": "停在拖拉机掉头范围外，等它完成操作后再继续走。",
  "Máy kéo kéo rơ-moóc đi chậm phía trước, xi nhan trái để quay đầu ở ngã ba. Bạn không chờ mà lách lên bên trái, chạy sát bánh máy kéo. Chỗ đó người lái không nhìn thấy bạn. Máy kéo vừa đánh lái, đầu máy quét sang trái và ép trúng xe của bạn.":
    "前方拉着挂车的拖拉机慢慢行驶，打左转向灯准备在三岔路口掉头。你不等，而是从左侧钻上去，紧贴车轮行驶。那里驾驶人看不见你。拖拉机刚打方向，车头就扫向左边，正好撞上你的车。",
  "Thấy máy kéo xi nhan trái và đi chậm lại, bạn giảm tốc rồi dừng cách đuôi rơ-moóc hơn 7 mét, ngoài vòng quay của máy. Máy kéo vòng rộng qua khoảng sân ở ngã ba, rơ-moóc quét vào phía trong vòng quay. Bạn chờ cả máy kéo và rơ-moóc đi qua hẳn rồi mới đi tiếp.":
    "看到拖拉机打左转向灯并减速，你减速，停在挂车尾部后方 7 米以上、转弯范围外。拖拉机经过三岔路口的空地大范围转弯，挂车向转弯内侧扫过。你等拖拉机和挂车都完全过去，才继续走。",
  "Điều 15 khoản 2, 3 là việc người lái máy kéo phải làm khi quay đầu: báo hướng rẽ, quan sát, chỉ quay khi không gây nguy hiểm.":
    "第15条第2款、第3款是拖拉机驾驶人掉头时必须做的事：发出转向信号，观察，只在不造成危险时才掉头。",
  "Máy kéo và rơ-moóc nông nghiệp quay đầu rộng tại ngã ba nông thôn; xe máy chen vào vùng khuất cạnh bánh lớn và quỹ đạo quay. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách sát bánh máy kéo đang quay đầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "带农用挂车的拖拉机在乡村三岔路口大范围掉头；摩托车挤进大车轮旁看不见的区域和转弯轨迹。危险的成因是乡村道路视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车紧贴正在掉头的拖拉机车轮钻过”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy sát hông máy kéo hoặc rơ-moóc nông nghiệp đang quay đầu.": "紧靠正在掉头的拖拉机或农用挂车侧面的摩托车。",
  "Ngã ba đường nông thôn hẹp, máy kéo phải quay đầu rộng.": "狭窄的农村三岔路口，拖拉机必须大范围掉头。",
  "Máy kéo, rơ-moóc kéo nông sản; xe máy đi sát góc trong.": "拖拉机、拉农产品的挂车；紧靠内角的摩托车。",
  "Giả định: Vừa/thấp, xung đột chủ yếu vào mùa vận chuyển nông sản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等/少，冲突主要发生在农产品运输季节。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.205 tại giao lộ không ưu tiên nếu phù hợp; biển hạn chế máy kéo nếu có.":
    "可能适用的标志：合适时在非优先路口用 W.205；如有，则用拖拉机限制标志。",
  "Bánh lớn và đuôi rơ-moóc quét góc rộng; không luồn bên trong quỹ đạo quay đầu dù máy kéo chạy rất chậm. Phương án an toàn đề xuất: Dừng ngoài bán kính quay đầu của máy kéo, chờ máy hoàn tất thao tác rồi đi tiếp.":
    "大车轮和挂车尾部会扫过很大角度；即使拖拉机走得很慢，也不要钻进掉头轨迹内侧。建议的安全做法：停在拖拉机掉头范围外，等它完成操作后再继续走。",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới.":
    "孩子从田地或果园间的小路跑上道路，被绿篱挡住，驶来的人看不见。",
  "Hàng rào cây xanh che lối nhỏ giữa vườn khỏi người đi xe trên đường, và che xe khỏi đứa trẻ đang chạy ra. Trẻ lao ra thì hai bên chỉ thấy nhau khi đã sát. Dừng ở mép lối nhỏ, nhìn hai phía từ chỗ nhìn rõ rồi mới qua đường.":
    "绿篱让路上的骑车人看不见果园间的小路，也让跑出来的孩子看不见车辆。孩子冲出时，双方直到很近才看见对方。停在小路边缘，从看得清的位置看两边，然后才过路。",
  "Trẻ lao từ lối nhỏ ra đường mà không dừng quan sát.": "孩子从小路冲上道路，没有停下观察。",
  "Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "停在小路边缘，从看得清的位置看两边；按照适合年龄的指导过路。",
  "Bạn chạy một mạch từ lối nhỏ trong vườn ra đường mà không dừng lại nhìn. Hai hàng rào cây cao hơn đầu bạn nên bạn không thấy xe máy, người lái xe cũng không thấy bạn. Bạn vừa ra khỏi hàng rào thì xe máy đã tới rất gần, phanh không kịp.":
    "你从果园小路一口气跑上道路，没有停下看。两侧绿篱都比你高，因此你看不见摩托车，骑车人也看不见你。你刚走出绿篱，摩托车就已经很近，来不及刹车。",
  "Người lớn dắt tay bạn đi ra. Cả hai dừng ở lề đường phía ngoài hàng rào, nơi nhìn rõ hai phía. Một xe máy đang tới nên hai người đứng chờ xe qua. Đường trống, người lớn giơ tay báo hiệu rồi dắt bạn đi bộ thẳng qua, không chạy. Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt.":
    "大人牵着你的手走出来。两人停在绿篱外的路边，那里能看清两边。一辆摩托车正驶来，所以你们站着等它过去。路空后，大人举手示意，然后牵着你笔直走过去，不跑。7 岁以下儿童过马路必须由大人带领。",
  "Trẻ chạy từ lối đi giữa ruộng hoặc vườn cây ra đường, bị hàng rào cây xanh che khuất đối với người đi xe đang tới. Cơ chế nguy hiểm là khuất tầm nhìn đường nông thôn: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: trẻ lao từ lối nhỏ ra đường mà không dừng quan sát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "孩子从田地或果园间的小路跑上道路，被绿篱挡住，驶来的人看不见。危险的成因是乡村道路视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“孩子从小路冲上道路，没有停下观察”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Trẻ nhỏ đi bộ chạy từ vườn ra, xe máy di chuyển trên đường quê.": "小孩从果园跑出来；摩托车正在乡村道路上行驶。",
  "Đường bê tông cạnh vườn cây, lối nhỏ bị hàng rào cây xanh che kín.": "果园旁的水泥路，小路被绿篱完全挡住。",
  "Trẻ chạy ra từ lối vườn; xe máy trên đường; cây bụi ở góc.": "从果园小路跑出来的孩子；道路上的摩托车；角落的灌木。",
  "Giả định: Ít xe vào buổi trưa/chiều, trẻ có thể xuất hiện không dự báo. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中午/下午车少，孩子可能毫无预兆地出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.225 nếu gần trường/nơi thường có trẻ qua; không tự cắm biển cho mọi lối vườn.":
    "可能适用的标志：靠近学校或常有孩子横过的地方用 W.225；不要自行为每条果园小路设标志。",
  "Vật che là cây xanh và trẻ thấp, không phải ô tô; xe máy cần chú ý khe mở trong hàng rào dọc đường. Phương án an toàn đề xuất: Dừng ở mép lối nhỏ, nhìn hai phía từ nơi quan sát rõ; qua đường theo hướng dẫn phù hợp với lứa tuổi.":
    "挡住视线的是绿植，孩子也矮小，不是汽车；骑摩托车时要注意路边绿篱中的缺口。建议的安全做法：停在小路边缘，从看得清的位置看两边；按照适合年龄的指导过路。",
  "Máy gặt đỏ nhô bộ phận cắt ra từ khe hàng cây ngay trước hướng đi của xe máy trên đường làng.":
    "红色收割机的割台从树木缺口伸出，正好在村路上行驶的摩托车前方。",
  "Máy gặt ló ra từ khe hàng cây cạnh đường.": "收割机从路边树木的缺口露出。",
  "Hai con bò vừa ló sau hàng cây, con đầu đàn bước xuống mép đường trước xe máy đang đến.": "两头牛刚从树后出现，领头的牛走下路边，前方有摩托车正在驶来。",
  "Bò đầu đàn bước ra đường từ bên hàng cây.": "领头的牛从树旁走上道路。",
  "Xe máy trong vùng đỏ bên trái rơ-moóc chở hàng của máy kéo khi đi qua ngã ba đường đồng.": "经过田间三岔路口时，摩托车位于拖拉机载货挂车左侧的红色区域内。",
  "Xe máy ở sát vùng mù cạnh rơ-moóc máy kéo.": "摩托车紧靠拖拉机挂车旁的盲区。",
  "Trẻ nhỏ vừa ra từ khe hàng cây, đứng trên phần đường có xe máy màu cam đang tiến tới từ bên trái.":
    "小孩刚从树木缺口出来，站在路面上，一辆橙色摩托车正从左侧驶近。",
  "Trẻ nhỏ ra từ khe hàng cây trước xe máy.": "小孩从树木缺口走出，出现在摩托车前方。",
};
export default dict;
