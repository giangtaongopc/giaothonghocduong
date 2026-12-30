// Từ điển Thoát Điểm Mù – nhóm 13 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh.":
    "两辆对向摩托车驶上只能通过一辆车的乡村桥。桥两端的坡挡住对面的车；到桥顶才发现对方，没有足够的空间避让。",
  "Dốc ở hai đầu cầu nông thôn che xe đang lên từ bên kia, và mặt cầu chỉ đủ cho một xe. Hai xe cùng tăng tốc lên dốc chỉ thấy nhau ở đỉnh cầu, khi không còn chỗ tránh. Giảm tốc trước dốc, đi sát phần đường mình và sẵn sàng nhường lượt thì một xe chờ, một xe qua.":
    "乡村桥两端的坡挡住从另一侧上来的车，而桥面只够一辆车。两车都加速上坡，到桥顶才看见对方，已没有避让空间。上坡前减速，走自己的一侧，准备轮流让行，这样一辆等、一辆过。",
  "Hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường.": "两辆摩托车都加速冲上单车道桥的桥顶抢路。",
  "Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "上桥坡前减速，走自己的一侧，按交通安排轮流过桥；安全会车。",
  "Cầu nhỏ chỉ đủ một làn nên ai cũng chạy giữa cầu. Bạn tăng ga lên dốc để qua trước, người đi xe máy bên kia cũng làm y như vậy. Dốc cầu che nên hai người không biết có nhau. Lên gần tới đỉnh mới thấy thì chỉ còn chừng một giây, lan can hai bên, không kịp tránh nhau.":
    "小桥只有一条车道，所以大家都骑在桥中间。你加速上坡想先过，对面的骑车人也一样。桥坡挡住视线，两人都不知道对方存在。快到桥顶才看见，只剩大约一秒，两边是栏杆，来不及避让。",
  "Thấy biển cầu hẹp, bạn giảm tốc từ xa, tấp vào chỗ tránh trước chân cầu, bấm còi và nhìn lên đỉnh cầu. Có xe đã lên cầu trước, bạn chờ xe đó qua hẳn. Mặt cầu trống bạn mới lên, đi chậm qua đỉnh dốc.":
    "看到窄桥标志，你提前减速，驶入桥头前的避让处，鸣喇叭并看向桥顶。已有车先上桥，你等它完全通过。桥面空了你才上去，慢慢越过桥顶。",
  "Hai xe máy đi ngược chiều tiến lên một cầu nông thôn có mặt cầu chỉ đủ một xe qua. Độ dốc ở hai đầu cầu che khuất xe bên kia; khi lên tới đỉnh mới phát hiện nhau, không đủ khoảng trống tránh. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe máy cùng tăng tốc lên đỉnh cầu một làn để giành đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "两辆对向摩托车驶上只能通过一辆车的乡村桥。桥两端的坡挡住对面的车；到桥顶才发现对方，没有足够的空间避让。危险的成因是窄桥上视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“两辆摩托车都加速冲上单车道桥的桥顶抢路”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Hai xe máy ngược chiều trên cầu bê tông nông thôn hẹp.": "狭窄的乡村水泥桥上的两辆对向摩托车。",
  "Cầu nhỏ qua kênh có mặt cầu chỉ đủ một xe, độ dốc hai đầu lớn.": "跨越水渠的小桥，桥面只够一辆车，两端坡度大。",
  "Hai xe máy; lan can cầu; đỉnh cầu che đầu xe phía đối diện.": "两辆摩托车；桥栏杆；挡住对方车头的桥顶。",
  "Giả định: Lưu lượng thấp, nhịp xe ngẫu nhiên; hai xe tới cùng lúc là nguy cơ chính. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少，来车时间不固定；两车同时到达是主要危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp nếu có; biển nhường đường qua nơi hẹp nếu thực địa sử dụng.":
    "可能适用的标志：如有，设窄桥标志 W.212；现场如使用，则设狭窄处让行标志。",
  "Phải dừng/nhường trước khi lên cầu khi không nhìn được bên kia, không tranh lên đỉnh cầu cùng xe đối diện. Phương án an toàn đề xuất: Giảm tốc trước dốc cầu, đi đúng phần đường, nhường lượt qua cầu theo tổ chức giao thông; tránh nhau an toàn.":
    "看不到另一侧时，上桥前必须停车/让行，不要与对向车辆争抢桥顶。建议的安全做法：上桥坡前减速，走自己的一侧，按交通安排轮流过桥；安全会车。",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn.":
    "汽车正在过小桥，尽管栏杆和桥宽有限，骑车人仍想从旁边超过；司机很难看到紧贴车侧的摩托车，也没有安全的避让车道。",
  "Cầu nhỏ chỉ đủ cho một xe, lan can sát hai bên nên không có chỗ tránh. Xe máy chen sát hông ô tô nằm trong vùng tài xế khó thấy và bị kẹp giữa ô tô với lan can. Chờ ô tô qua hết cầu rồi mới đi thì mỗi lúc chỉ có một xe trên mặt cầu hẹp.":
    "小桥只够一辆车，栏杆紧靠两侧，没有避让的地方。挤在汽车旁的摩托车处在司机很难看见的区域，并被夹在汽车与栏杆之间。等汽车完全过桥后再走，窄桥上每次就只有一辆车。",
  "Xe máy chen sát hông ô tô khi cầu chỉ đủ một xe.": "桥只够一辆车时，摩托车挤在汽车旁边。",
  "Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "不要在单车道窄桥上超车或挤行；等大车过桥，保持安全距离。",
  "Ô tô đang đi giữa cầu hẹp, bạn thấy bên phải còn một khe nhỏ nên luồn lên. Lúc này bạn ở trong điểm mù gương phải của ô tô. Gần hết cầu, tài xế lái dần về bên phải đường mà không biết có bạn. Bạn bị ép vào lan can, không còn chỗ thoát.":
    "汽车正走在窄桥中间，你看到右侧还有一条小缝，就钻了上去。这时你处在汽车右后视镜的盲区。快到桥尾时，司机不知道有你，逐渐向右靠。你被挤到栏杆上，没有出路。",
  "Cầu chỉ đủ một ô tô, bạn giảm tốc và dừng ở đầu cầu. Ô tô qua hết cầu, mặt cầu trống, bạn mới lên và đi giữa phần đường. Chờ vài giây thì không ai bị ép vào lan can.":
    "桥只够一辆汽车，你减速停在桥头。汽车完全过桥、桥面空了，你才上桥，骑在路中间。等几秒，就没有人会被挤到栏杆上。",
  "Ô tô đang qua cầu nhỏ, người đi xe máy cố vượt bên cạnh dù lan can và chiều rộng cầu giới hạn; tài xế khó quan sát vị trí xe máy sát hông và không có làn tránh an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy chen sát hông ô tô khi cầu chỉ đủ một xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车正在过小桥，尽管栏杆和桥宽有限，骑车人仍想从旁边超过；司机很难看到紧贴车侧的摩托车，也没有安全的避让车道。危险的成因是窄桥上视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“桥只够一辆车时，摩托车挤在汽车旁边”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy cố vượt song song ô tô trên cầu hẹp.": "想在窄桥上与汽车并排超过的摩托车。",
  "Cầu nông thôn một làn, lan can cứng và không có lề thoát.": "单车道乡村桥，栏杆坚硬，没有可以避让的边缘。",
  "Ô tô con đang qua cầu; xe máy ép sát hông; lan can cầu.": "正在过桥的小汽车；紧贴车侧的摩托车；桥栏杆。",
  "Giả định: Ít xe nhưng không gian ngang luôn hạn chế bất kể lưu lượng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少，但不论车流多少，横向空间始终有限。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.212 cầu hẹp, biển giới hạn chiều rộng nếu có.": "可能适用的标志：窄桥标志 W.212，如有则设限宽标志。",
  "Lan can loại bỏ đường tránh, ô tô có vùng quan sát hông; xe máy cần đi sau chờ hết cầu, không luồn cạnh xe. Phương án an toàn đề xuất: Không vượt hoặc chen trên cầu hẹp một làn; chờ phương tiện lớn qua cầu và giữ khoảng cách an toàn.":
    "栏杆使人没有避让的路，汽车侧面有看不到的区域；摩托车应跟在后面，等过完桥，不要从车旁钻过。建议的安全做法：不要在单车道窄桥上超车或挤行；等大车过桥，保持安全距离。",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ.":
    "摩托车下桥坡时，桥台或高栏杆挡住从桥脚旁小路驶出的自行车，两车突然出现在对方面前。",
  "Mố cầu và lan can cao che đoạn đường nhỏ sát chân cầu. Người đổ dốc rồi rẽ vào đó không thấy xe đạp đang đi ra, và xe đạp cũng không thấy họ. Giảm tốc từ trên cầu, nhìn qua mố cầu rồi mới rẽ thì còn đủ quãng để dừng hoặc nhường.":
    "桥台和高栏杆挡住紧靠桥脚的小路。下坡后转进小路的人看不见正驶出的自行车，自行车也看不见他。还在桥上就减速，越过桥台看清后再转弯，就有足够的距离停车或让行。",
  "Đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu.": "快速下桥坡，转进支路，却没有查看桥台后面。",
  "Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "还在桥上就减速；观察桥台后方，让主路车辆先行，安全时才改变方向。",
  "Bạn thả dốc cầu nhanh, tới sát chân cầu mới xi nhan rồi ôm cua vào đường nhỏ. Mố cầu và bụi cây rậm che đường nhỏ nên bạn không biết có xe đạp đang đi ra. Cua rộng làm bạn lấn sang phần đường của xe đạp, thấy nhau thì đã ở ngay trước mặt.":
    "你快速冲下桥坡，到桥脚才打转向灯，大幅转进小路。桥台和茂密的灌木挡住小路，你不知道有自行车正驶出来。转弯太宽使你进入自行车一侧，看见对方时已经在面前。",
  "Từ trên cầu bạn đã giảm tốc và bật xi nhan phải. Tới chân cầu, bạn đi thật chậm, nhìn qua mố cầu thì thấy xe đạp, dừng nhường cho xe đạp ra hẳn. Đường trống, bạn rẽ chậm, đi sát bên phải.":
    "还在桥上你就减速并打右转向灯。到桥脚，你非常慢地行驶，越过桥台看到自行车，停下让它完全驶出。路空后，你慢慢转弯，靠右边行驶。",
  "Xe máy xuống dốc cầu, mố cầu hoặc lan can cao che khuất xe đạp từ đường nhỏ sát chân cầu nhập ra, tạo tình huống hai phương tiện xuất hiện bất ngờ. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đổ dốc cầu nhanh rồi nhập đường nhánh không kiểm tra mố cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车下桥坡时，桥台或高栏杆挡住从桥脚旁小路驶出的自行车，两车突然出现在对方面前。危险的成因是窄桥上视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“快速下桥坡，转进支路，却没有查看桥台后面”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy xuống dốc cầu; xe đạp từ đường nhỏ chân cầu.": "下桥坡的摩托车；从桥脚小路驶出的自行车。",
  "Đầu cầu cao với mố cầu và đường dân sinh giao sát dốc xuống.": "高桥的桥头，有桥台，社区道路与下坡处相接。",
  "Xe máy xuống dốc; xe đạp từ đường nhỏ; mố cầu chắn tầm nhìn.": "下坡的摩托车；从小路驶出的自行车；挡住视线的桥台。",
  "Giả định: Thưa trên đường nông thôn, góc nhìn chỉ mở khi xe đến gần chân cầu. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：乡村道路上车少，视线要到接近桥脚时才打开。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh phụ tùy tổ chức; W.212 nếu cầu hẹp.": "可能适用的标志：支路按交通安排用 W.208/R.122；桥窄时用 W.212。",
  "Xe xuống dốc khó phanh hơn và mố cầu chắn xe đạp; giảm tốc từ trên cầu, không đợi tới sát chân cầu. Phương án an toàn đề xuất: Giảm tốc từ trên cầu; quan sát sau mố cầu, nhường xe đường chính và chỉ chuyển hướng khi an toàn.":
    "下坡时更难刹车，桥台又挡住自行车；还在桥上就减速，不要等到桥脚。建议的安全做法：还在桥上就减速；观察桥台后方，让主路车辆先行，安全时才改变方向。",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước.":
    "前方装载高货物的车辆，在窄桥上挡住行人或自行车；后方车辆想超车，却没有发现前方的人。",
  "Xe chở hàng cao phía trước che người đi bộ và xe đạp trên mặt cầu hẹp. Người phía sau định vượt mà không biết có người ngay trước xe hàng. Giữ khoảng cách, giảm tốc và không vượt khi chưa thấy rõ phía trước thì không bất ngờ gặp người trên cầu.":
    "前方装载高货物的车辆挡住窄桥上的行人和自行车。后面的人想超车，却不知道载货车前面就有人。保持距离，减速，没有看清前方时不要超车，就不会在桥上突然遇到人。",
  "Đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu.": "紧跟载货车，看不到桥上的行人。",
  "Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "保持观察距离，在窄桥上减速；没有看清前方的人和路面时不要超车。",
  "Bạn bám sát đuôi xe tải chở hàng cao, trước mắt chỉ thấy thùng xe. Sốt ruột vì xe tải chạy chậm, bạn lách sang trái để vượt ngay trên cầu hẹp. Người đi xe đạp ngược chiều bị thùng hàng che nãy giờ hiện ra ngay trước mặt, hai bên là xe tải và lan can.":
    "你紧跟装载高货物的卡车，眼前只看到车厢。因卡车慢而着急，你就在窄桥上向左超车。一直被货物挡住的对向骑车人突然出现在面前，两边是卡车和栏杆。",
  "Bạn giảm tốc, giữ khoảng cách khoảng 14 m với xe tải. Nhờ lùi xa ra, bạn nhìn được mặt cầu bên cạnh xe tải và thấy người đi xe đạp từ sớm. Bạn không vượt trên cầu hẹp, đi chậm sau xe tải, qua hết cầu và nhìn rõ phía trước rồi mới tính chuyện vượt.":
    "你减速，与卡车保持约 14 m 的距离。因为离得远，你能看见卡车旁的桥面，早早发现骑自行车的人。你不在窄桥上超车，慢慢跟在卡车后面，过完桥并看清前方后才考虑超车。",
  "Phương tiện chở hàng cao đi phía trước che khuất người đi bộ hoặc xe đạp trên cầu hẹp; xe phía sau định vượt mà không nhận diện được người phía trước. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe chở hàng khiến không nhìn thấy người đi bộ trên cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "前方装载高货物的车辆，在窄桥上挡住行人或自行车；后方车辆想超车，却没有发现前方的人。危险的成因是窄桥上视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧跟载货车，看不到桥上的行人”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy theo sau xe chở hàng cao trên cầu hẹp, người đi bộ ở phía trước.": "在窄桥上跟在高载货车后面的摩托车；前方的行人。",
  "Cầu nông thôn không có vỉa hè riêng, luồng người và xe chung mặt cầu.": "没有单独人行道的乡村桥，人和车共用桥面。",
  "Xe ba gác/xe tải chở hàng; xe máy phía sau; người đi bộ/xe đạp phía trước.": "载货三轮车/卡车；后面的摩托车；前方的行人/自行车。",
  "Giả định: Trung bình vào lúc chở nông sản, không gian hẹp làm vượt xe khó. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：运农产品时车流中等，狭窄空间使超车困难。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.212 khi cầu hẹp; biển cấm vượt nếu có; không thêm biển không phù hợp.":
    "可能适用的标志：桥窄时用 W.212；如有则设禁止超车标志；不要添加不合适的标志。",
  "Hàng hóa che người đi bộ ở phía đầu cầu, phải giữ sau xe chở hàng và không vượt khi chưa xác định luồng đối diện. Phương án an toàn đề xuất: Giữ khoảng cách quan sát, giảm tốc trên cầu hẹp; không vượt khi chưa thấy rõ người và phần đường phía trước.":
    "货物挡住桥头的行人；应留在载货车后面，没有确认对向情况时不要超车。建议的安全做法：保持观察距离，在窄桥上减速；没有看清前方的人和路面时不要超车。",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp.":
    "一辆摩托车出故障，停在坡桥桥顶后面不远处。从对面桥头来的人要到接近桥顶才看到障碍物，可能需要急刹车。",
  "Xe máy hỏng dừng ngay sau đỉnh cầu, và độ dốc che nó khỏi người đang lên từ phía bên kia. Lên dốc nhanh thì khi thấy xe hỏng đã không còn quãng để dừng. Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng kịp khi vật cản hiện ra.":
    "故障摩托车停在桥顶后面，坡面让从另一侧上来的人看不到它。快速上坡时，看见故障车就已没有停车距离。桥顶前减速，慢到障碍物出现时能停下。",
  "Lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu.": "因为看不到桥中间的故障车，就冲过桥顶。",
  "Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "桥顶前减速，慢到出现故障车时能停下；让行并按现场标志处理。",
  "Bạn lên dốc cầu gần 50 km/h. Ngay bên kia đỉnh cầu có xe máy bị hỏng, chủ xe chưa kịp đặt gì để cảnh báo. Đỉnh dốc che kín nên khi bạn thấy xe hỏng thì khoảng trống không còn đủ để dừng.":
    "你以近 50 km/h 上桥坡。桥顶另一侧就停着一辆故障摩托车，车主还来不及放任何警告。坡顶完全挡住视线，等你看见故障车时，距离已不够停车。",
  "Không nhìn được bên kia đỉnh cầu, bạn giảm tốc từ chân dốc, qua đỉnh ở mức dừng kịp. Thấy xe hỏng, bạn dừng lại, nhường xe máy ngược chiều đi qua, xi nhan trái rồi đi vòng chậm mà không đè vạch liền. Xe hỏng phải dừng trên cầu thì bật đèn khẩn cấp hoặc đặt cảnh báo phía sau xe.":
    "看不到桥顶另一侧，你从坡脚就减速，以能停下的速度越过桥顶。看到故障车，你停下，让对向摩托车先过，打左转向灯，慢慢绕过而不压实线。故障车不得不停在桥上时，应打开危险报警灯或在车后设警告。",
  "Một xe máy gặp sự cố dừng ngay sau đỉnh cầu dốc. Người đi từ đầu cầu đối diện không nhìn thấy vật cản cho tới khi lên gần đỉnh, có nguy cơ phanh gấp. Cơ chế nguy hiểm là tầm nhìn hạn chế trên cầu hẹp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lao qua đỉnh cầu vì không thấy xe hỏng giữa cầu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "一辆摩托车出故障，停在坡桥桥顶后面不远处。从对面桥头来的人要到接近桥顶才看到障碍物，可能需要急刹车。危险的成因是窄桥上视线受限：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“因为看不到桥中间的故障车，就冲过桥顶”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy gặp xe hỏng ngay sau đỉnh cầu.": "刚过桥顶就遇到故障车的摩托车。",
  "Cầu bê tông dốc hai bên, xe hỏng đứng ở nửa bên kia gần đỉnh.": "两侧有坡的水泥桥，故障车停在另一半、靠近桥顶。",
  "Xe máy đang lên cầu; xe máy hỏng dừng; người dẫn xe nếu có.": "正在上桥的摩托车；停下的故障摩托车；如有，则有推车的人。",
  "Giả định: Thưa, tình huống do một xe dừng sai vị trí khuất tầm nhìn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车少，情境由一辆停在看不见位置的车造成。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; cảnh báo sự cố tạm thời nếu cơ quan quản lý bố trí.":
    "可能适用的标志：桥窄时用 W.212；管理单位如有设置，则为临时故障警告。",
  "Đỉnh cầu che xe hỏng đang đứng yên; giữ tốc độ cho phép dừng trong tầm nhìn, không vượt đỉnh cầu bằng tốc độ cao. Phương án an toàn đề xuất: Giảm tốc trước đỉnh cầu, đi đủ chậm để dừng khi xuất hiện xe hỏng; nhường và xử lý theo báo hiệu tại chỗ.":
    "桥顶挡住静止的故障车；保持能在可见范围内停车的速度，不要高速越过桥顶。建议的安全做法：桥顶前减速，慢到出现故障车时能停下；让行并按现场标志处理。",
  "Từ tay lái xe máy thấy xe đối diện ngay sau đỉnh cầu hẹp, ô góc trái cho thấy hai xe đang tiến lại gần.":
    "从摩托车车把的视角，看到窄桥桥顶后方的对向车辆，左角小图显示两车正在接近。",
  "Hai xe máy gặp nhau gần đỉnh cầu hẹp.": "两辆摩托车在窄桥桥顶附近相遇。",
  "Ô tô xanh và xe máy đi sát nhau giữa hai lan can cầu hẹp, xe máy nằm trong vòng đỏ bên phải ô tô.":
    "蓝色汽车和摩托车在窄桥两侧栏杆之间紧挨着，摩托车在汽车右侧的红圈里。",
  "Xe máy ở sát hông ô tô trên cầu hẹp.": "窄桥上，摩托车紧贴汽车侧面。",
  "Người đi xe máy chuẩn bị rẽ vào đường nhỏ, nơi xe đạp vừa xuất hiện sau bụi cây cạnh lan can.":
    "骑摩托车的人准备转进小路，一辆自行车刚从栏杆旁的灌木后出现。",
  "Xe đạp vừa ló ra ở góc đường nhánh.": "自行车刚从支路拐角露出来。",
  "Từ tay lái xe máy thấy xe đạp đi ngược chiều vừa ló bên trái thùng xe tải trên cầu hẹp.":
    "从摩托车车把的视角，看到窄桥上一辆对向自行车刚从卡车车厢左侧露出。",
  "Xe đạp xuất hiện sau thùng xe tải trên cầu.": "自行车从桥上卡车车厢后面出现。",
  "Từ tay lái xe máy nhìn thấy xe hỏng và chủ xe sát lan can phải gần đỉnh dốc cầu, xa hơn có xe đi ngược chiều.":
    "从摩托车车把的视角，看到桥坡顶附近右侧栏杆旁的故障车和车主，更远处有对向车辆。",
  "Xe hỏng nằm sát lan can ngay sau dốc cầu.": "故障车停在桥坡后方、紧靠栏杆的位置。",
};
export default dict;
