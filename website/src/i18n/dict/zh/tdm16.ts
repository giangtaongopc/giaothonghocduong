// Từ điển Thoát Điểm Mù – nhóm 16 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua.":
    "两辆对向车辆进入山壁紧贴内侧的发夹弯；会车前双方很难看见对方，尤其是大型车辆需要空间转弯时。",
  "Vách núi sát mép trong cua tay áo che hai xe ngược chiều khỏi nhau đến tận điểm gặp. Xe lớn còn phải chiếm thêm đường để ôm cua. Giảm tốc từ trước cua, đi đúng phần đường và nhường xe ngược chiều thì còn chỗ cho cả hai.":
    "紧贴发夹弯内侧的山壁，直到会车点都让两辆对向车辆互相看不见。大型车辆还需要占用更多路面转弯。入弯前就减速，走自己的一侧，让对向车辆先行，双方就都有空间。",
  "Ôm cua tay áo lấn sang làn ngược vì không thấy xe.": "因为没看到车，就在发夹弯占用对向车道。",
  "Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "入弯前减速，走自己的一侧，按窄路和坡道规则让对向车辆先行。",
  "Đường đèo cua tay áo, vách núi sát mép trong che kín phía bên kia cua. Bạn không giảm tốc, cắt cua sang phần đường ngược chiều. Xe tải đang ôm cua hiện ra khi hai xe đã ở rất gần, bạn không kịp quay về phần đường của mình.":
    "山路发夹弯，紧贴内侧的山壁完全挡住弯道另一侧。你不减速，切弯进入对向一侧。正在转弯的卡车出现时两车已经很近，你来不及回到自己的一侧。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h trước khi vào cua, bật xi nhan, bấm còi và đi sát phần đường bên phải. Xe tải hiện ra, thân dài phải lấn nhẹ qua vạch giữa để ôm cua: bạn đi thật chậm, nhường chỗ cho xe tải qua rồi mới đi tiếp.":
    "看到危险弯道标志，你在入弯前减到约 15 km/h，打转向灯，鸣喇叭，紧靠右侧行驶。卡车出现，长车身转弯时要稍微越过中线：你非常慢地骑，留出空间让卡车过去，然后才继续走。",
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua tay áo lấn sang làn ngược vì không thấy xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "两辆对向车辆进入山壁紧贴内侧的发夹弯；会车前双方很难看见对方，尤其是大型车辆需要空间转弯时。危险的成因是山口公路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“因为没看到车，就在发夹弯占用对向车道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy và ô tô gặp nhau ở cua tay áo trên đèo.": "在山路发夹弯相遇的摩托车和汽车。",
  "Đường đèo hai chiều có vách đá sát mép trong, góc cua rất gắt.": "双向山路，岩壁紧贴内侧，弯角很急。",
  "Hai phương tiện ngược chiều; vách đá che góc; xe lớn có thể chiếm nhiều mặt đường.": "两辆对向车辆；挡住弯角的岩壁；大型车辆可能占用大部分路面。",
  "Giả định: Lưu lượng trung bình mùa du lịch; xe xuất hiện theo từng cụm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：旅游季节车流中等，车辆一批一批出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201a/b, W.202 và W.223a/b tại vị trí phù hợp.": "可能适用的标志：合适的位置用 W.201a/b、W.202 和 W.223a/b。",
  "Cua tay áo cần vào chậm trước khi nhìn thấy xe kia; giữ đúng phần đường, chủ động nhường phương tiện lớn nếu điều kiện đường yêu cầu. Phương án an toàn đề xuất: Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "看见对方车辆之前就应慢慢进入发夹弯；走自己的一侧，道路条件需要时主动让大型车辆。建议的安全做法：入弯前减速，走自己的一侧，按窄路和坡道规则让对向车辆先行。",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường.":
    "骑摩托车在双向山路上超越卡车；卡车车身和弯道挡住对向汽车，直到已经越过中线。",
  "Thân xe tải và đường cong cùng che ô tô ngược chiều trên đường đèo hai chiều. Người vượt chỉ thấy ô tô khi đã lấn qua tim đường. Tiếp tục đi sau xe tải ở khoảng cách an toàn cho đến đoạn được vượt và nhìn rõ phía trước.":
    "卡车车身和弯道一起挡住双向山路上的对向汽车。超车的人越过中线后才看见它。继续以安全距离跟在卡车后面，直到允许超车并能看清前方的路段。",
  "Vượt tải ở cua đèo khuất khi không thấy xe ngược.": "看不到对向车辆时，在视线受阻的山路弯道超越卡车。",
  "Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "等到允许超车、视线足够长的路段；看不清时继续以安全距离跟在卡车后面。",
  "Xe tải lên đèo chậm, bạn sốt ruột vượt ngay đầu khúc cua, lấn qua vạch liền. Thân xe tải và vách núi cùng che ô tô ngược chiều. Khi ô tô hiện ra, bạn đang ở phần đường của ô tô, bên phải là xe tải nên không còn chỗ tránh.":
    "卡车慢慢上山，你着急了，刚到弯道就越过实线超车。卡车车身和山壁一起挡住对向汽车。汽车出现时，你正在它那一侧，右边是卡车，没有避让空间。",
  "Thấy biển chỗ ngoặt nguy hiểm và vạch liền, bạn không vượt mà giảm tốc, giữ khoảng cách sau xe tải suốt đoạn cong. Ô tô ngược chiều đi qua an toàn. Chỉ vượt khi đã qua cua, tới đoạn được phép vượt và nhìn rõ phía trước không có xe.":
    "看到危险弯道标志和实线，你不超车，而是减速，在整个弯道与卡车保持距离。对向汽车安全通过。只有过了弯，到允许超车、看清前方没有车的路段才超车。",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt tải ở cua đèo khuất khi không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "骑摩托车在双向山路上超越卡车；卡车车身和弯道挡住对向汽车，直到已经越过中线。危险的成因是山口公路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“看不到对向车辆时，在视线受阻的山路弯道超越卡车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy vượt xe tải trên đèo, ô tô ngược chiều khuất qua đường cong.": "在山路上超越卡车的摩托车；被弯道挡住的对向汽车。",
  "Đèo hai chiều có dốc và cua liên tục, tầm nhìn bị vách núi và thân tải.": "连续坡道和弯道的双向山路，视线被山壁和卡车车身挡住。",
  "Xe máy định vượt; xe tải phía trước; ô tô đối diện đi sau khúc cua.": "准备超车的摩托车；前方卡车；弯道后的对向汽车。",
  "Giả định: Lưu lượng ít đến trung bình, việc vượt xe chậm tạo quyết định nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少到中等，超越慢车容易作出危险决定。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: P.125 cấm vượt ở nơi có đặt; W.201 cảnh báo cua gấp; vạch tim đường.":
    "可能适用的标志：设有的地方用禁止超车标志 P.125；W.201 急弯警告；道路中线。",
  "Cả xe tải và đường cong che làn đối diện; tuyệt đối không vượt khi không nhìn hết quãng đường đủ an toàn. Phương án an toàn đề xuất: Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "卡车和弯道都挡住对向车道；看不清足够安全的整段距离时绝对不要超车。建议的安全做法：等到允许超车、视线足够长的路段；看不清时继续以安全距离跟在卡车后面。",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất.":
    "长长的客车通过急弯时必须加大转弯范围，车身或车尾扫向被山坡挡住的对向摩托车。",
  "Xe khách dài phải mở rộng góc khi qua cua gấp, thân và đuôi xe quét sang làn ngược chiều. Sườn núi che xe khách khỏi người đi xe máy cho đến khi đã gần, còn đầu xe cao che xe máy khỏi tài xế. Giảm tốc hoặc dừng ở chỗ an toàn, nhường chỗ cho xe khách qua cua.":
    "长长的客车过急弯时必须加大转弯角度，车身和车尾扫入对向车道。山坡让骑车人直到接近才看到客车，高高的车头也让司机看不到摩托车。减速或停在安全的地方，留空间让客车过弯。",
  "Xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp.": "摩托车想从急弯处占用路面的客车车头旁钻过去。",
  "Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "减速或停在安全位置，留空间让客车过弯；不要钻进大型车辆的轨迹。",
  "Bạn vào cua tay áo hẹp mà không giảm tốc. Vách núi che nên tới gần mới thấy xe khách dài đang ôm cua. Bạn tưởng còn đủ chỗ, cố chui qua khe giữa xe khách và vách núi; bánh sau xe khách chạy lết vào phía trong, thân xe quét sang đúng phần đường của bạn.":
    "你进入狭窄发夹弯却不减速。山壁挡住视线，靠近时才看到长长的客车正在转弯。你以为空间足够，就想从客车与山壁之间钻过；客车后轮拖向内侧，车身扫到你这一侧的路面。",
  "Bạn giảm tốc từ xa, bật xi nhan phải và bấm còi. Vừa thấy xe khách ôm cua, bạn dừng lại trước cua, sát bên phải, nhường hết khoảng trống cho xe khách. Khi đuôi xe khách đã ra khỏi cua và đi qua hẳn, bạn mới đi tiếp.":
    "你提前减速，打右转向灯并鸣喇叭。一看到客车转弯，你就在弯前靠右停下，把空间全部让给客车。客车车尾离开弯道并完全过去后，你才继续走。",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "长长的客车通过急弯时必须加大转弯范围，车身或车尾扫向被山坡挡住的对向摩托车。危险的成因是山口公路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车想从急弯处占用路面的客车车头旁钻过去”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe khách dài ôm cua khuất, xe máy đi chiều ngược lại.": "在视线受阻的弯道转弯的长客车；从对面来的摩托车。",
  "Đường đèo cua gấp hẹp khiến xe khách cần không gian quay đầu xe lớn.": "狭窄急弯的山路，客车转弯需要很大的空间。",
  "Xe khách đường dài; xe máy đối diện; vách núi bên trong cua.": "长途客车；对向摩托车；弯道内侧的山壁。",
  "Giả định: Đông theo đợt xe khách liên tỉnh, tốc độ phải hạ ở góc cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：城际客车成批经过时较多，弯角处必须降低速度。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.201a/b, W.223a/b nếu vách núi nguy hiểm, W.203 nếu đường thu hẹp.":
    "可能适用的标志：W.201a/b；山壁危险时用 W.223a/b；道路变窄时用 W.203。",
  "Mô phỏng phần thân/đuôi xe khách quét ra phần đường đối diện; người đi xe máy đi chậm, không áp sát tim đường ở cua khuất. Phương án an toàn đề xuất: Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "模拟客车车身/车尾扫向对向路面；骑车人慢行，在视线受阻的弯道不要贴近中线。建议的安全做法：减速或停在安全位置，留空间让客车过弯；不要钻进大型车辆的轨迹。",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận.":
    "从山坡社区道路汇入山路的车辆；挡墙、岩壁或树木在接近的角度挡住主路车辆。",
  "Tường chắn, vách đá và cây cối che xe đang chạy trên đường đèo khỏi người từ đường nhánh sườn núi. Xe trên đèo cũng không thấy họ cho đến khi họ đã ra giữa đường. Tiếp cận chậm, dừng ở chỗ nhìn được rồi nhường xe đường chính.":
    "挡墙、岩壁和树木让山坡支路上的人看不到山路上行驶的车。山路上的车也要到他们已在路中间时才看见。慢慢接近，停在能看见的位置，让主路车辆先行。",
  "Từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua.": "因为弯道处没看到车，就从山坡支路冲上山路。",
  "Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "慢慢接近，在安全位置停车观察；让主路上的车辆先行后再汇入。",
  "Bạn từ đường nhánh trên sườn núi chạy thẳng ra đường đèo, không dừng ở miệng nhánh. Vách đất hai bên che kín đường chính. Khi thấy ô tô thì xe bạn đã ra tới giữa làn, ô tô phanh không kịp.":
    "你从山坡支路直接驶上山路，没有在支路口停车。两侧土坡完全挡住主路。看到汽车时你的车已到车道中间，汽车来不及刹车。",
  "Thấy biển giao nhau với đường ưu tiên, bạn giảm tốc và dừng ở miệng đường nhánh, chỗ vừa đủ nhìn ra hai phía. Có ô tô đang tới, bạn chờ xe qua hẳn, nhìn lại cả hai bên rồi mới rẽ ra đường chính.":
    "看到与优先道路交叉的标志，你减速，停在支路口刚好能看清两边的地方。有汽车驶来，你等它完全过去，再看两边，然后才转上主路。",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "从山坡社区道路汇入山路的车辆；挡墙、岩壁或树木在接近的角度挡住主路车辆。危险的成因是山口公路视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“因为弯道处没看到车，就从山坡支路冲上山路”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy từ đường nhánh sườn núi nhập đường đèo.": "从山坡支路汇入山路的摩托车。",
  "Đường dân sinh nối vào đèo ngay sau vách đá hoặc tường chắn cao.": "社区道路紧接在岩壁或高挡墙后汇入山路。",
  "Xe máy đường nhánh; ô tô/xe tải đường đèo; sườn núi che tầm nhìn.": "支路上的摩托车；山路上的汽车/卡车；挡住视线的山坡。",
  "Giả định: Rất ít xe nhánh, nhưng trên đường đèo xe chính tuyến đi thành đoàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：支路车非常少，但山路主线上的车辆成队行驶。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.201 ở cua nguy hiểm.":
    "可能适用的标志：非优先支路上如有则用 W.208 或 R.122；危险弯道用 W.201。",
  "Đường nhánh thường dốc, khó dừng nếu vào nhanh; đến vị trí an toàn trước mép giao, quan sát cả hai hướng và nhường đúng quy tắc. Phương án an toàn đề xuất: Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "支路通常有坡，快速进入时很难停下；到路口边缘前的安全位置，看清两边，按规则让行。建议的安全做法：慢慢接近，在安全位置停车观察；让主路上的车辆先行后再汇入。",
  "Xe máy ôm cua trên đèo khi đầu xe tải ngược chiều vừa ló sau vách đá phía trong.": "摩托车在山路转弯时，对向卡车车头刚从内侧岩壁后露出。",
  "Đầu xe tải vừa ló sau vách đá ở khúc cua.": "卡车车头刚从弯道的岩壁后露出。",
  "Xe máy vượt lên bên trái xe tải trên đường đèo cong, phía trước là ô tô xanh đi ngược chiều.":
    "摩托车在弯曲山路上从左侧超越卡车，前方是对向驶来的蓝色汽车。",
  "Ô tô xanh xuất hiện khi xe máy vượt trong cua.": "摩托车在弯道超车时，蓝色汽车出现了。",
  "Xe khách xanh đi ngược chiều vừa ló khỏi vách đá, thân xe nằm ngang trước xe máy ở cua gấp.": "绿色客车刚从岩壁后对向驶出，在急弯处车身横在摩托车前面。",
  "Thân xe khách quét qua cua trước xe máy.": "客车车身在摩托车前方扫过弯道。",
  "Xe máy từ đường nhánh giữa hai vách đá gặp ô tô xanh vừa xuất hiện bên trái trên đường đèo.":
    "摩托车从两面岩壁之间的支路驶出，遇到山路左侧刚出现的蓝色汽车。",
  "Ô tô trên đường đèo ló ra sau vách đá.": "山路上的汽车从岩壁后露出。",
};
export default dict;
