// Từ điển Thoát Điểm Mù – nhóm 9 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới.":
    "前方卡车车身完全挡住对向车道；摩托车刚驶出去超车，就遇到迎面而来的汽车。",
  "Thân xe tải phía trước che kín làn ngược chiều. Người lấn làn để vượt chỉ thấy ô tô đối diện khi đã ra giữa đường, lúc đó không còn đường lui. Giữ khoảng cách sau xe tải và chỉ vượt ở đoạn được phép, khi nhìn rõ làn đối diện.":
    "前方卡车车身完全挡住对向车道。驶出去超车的人到了路中间才看见对面汽车，这时已经没有退路。与卡车保持距离，只在允许超车、能看清对向车道的路段超车。",
  "Vượt xe tải khi không quan sát được xe đối diện.": "看不到对向车辆时超越卡车。",
  "Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "视线被卡车车厢挡住时不要超车；保持距离，只在允许的地方、条件安全时超车。",
  "Bạn bám sát đuôi xe tải chỉ còn 5 m – thùng xe che kín làn ngược chiều, bạn cũng nằm trong vùng tài xế xe tải không thấy. Sốt ruột, bạn xi nhan trái rồi lấn ngay sang làn ngược chiều để vượt. Ô tô đang tới chỉ hiện ra khi bạn đã ra giữa đường, ngang hông xe tải – không còn chỗ lùi.":
    "你紧跟卡车车尾，只剩 5 m——车厢完全挡住对向车道，你也处在卡车司机看不见的区域。你着急了，打左转向灯就立刻驶入对向车道超车。迎面的汽车直到你已到路中间、与卡车并排时才出现——没有退回的空间。",
  "Bạn lùi xa xe tải 20 m và đi lệch về bên trái trong làn của mình để nhìn dọc hông xe tải: thấy ô tô ngược chiều đang tới nên chờ. Ô tô qua hẳn, đường phía trước trống – bạn bấm còi, xi nhan trái, quay đầu quan sát rồi mới vượt. Xe tải giảm tốc, xi nhan phải cho bạn vượt; vượt qua đầu xe tải đủ xa bạn mới xi nhan phải trở về làn.":
    "你与卡车拉开 20 m，在自己车道内靠左行驶，沿卡车侧面看过去：看到对向汽车驶来，于是等待。汽车完全过去、前方道路空了，你鸣喇叭、打左转向灯、回头观察后才超车。卡车减速并打右转向灯让你超车；超过卡车车头足够远后，你才打右转向灯回到车道。",
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe tải khi không quan sát được xe đối diện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "前方卡车车身完全挡住对向车道；摩托车刚驶出去超车，就遇到迎面而来的汽车。危险的成因是行驶中的车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“看不到对向车辆时超越卡车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy vượt xe tải, ô tô ngược chiều đi phía sau thân tải.": "超越卡车的摩托车；在卡车车身后面的对向汽车。",
  "Đường hai chiều không có dải phân cách cứng, xe tải chạy chậm.": "没有硬隔离带的双向道路，卡车行驶缓慢。",
  "Xe tải lớn cùng chiều; xe máy phía sau muốn vượt; ô tô ở làn đối diện.": "同向的大型卡车；想从后面超车的摩托车；对向车道的汽车。",
  "Giả định: Trung bình; xe tải che dòng ngược chiều ngay khi người lái định vượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等；骑车人正想超车时，卡车挡住了对向车流。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển cấm vượt P.125 nếu áp dụng; vạch tim liền/đứt theo hiện trường.":
    "可能适用的标志：适用时用禁止超车标志 P.125；中线实线或虚线按现场。",
  "Thân xe tải che xe ngược chiều; phải bỏ ý định vượt khi không quan sát trọn quãng đường đối diện đủ an toàn. Phương án an toàn đề xuất: Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "卡车车身挡住对向车辆；不能看清足够安全的整段对向路面时，必须放弃超车。建议的安全做法：视线被卡车车厢挡住时不要超车；保持距离，只在允许的地方、条件安全时超车。",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất.":
    "一条车道的汽车停下让行人过街；旁边车道的摩托车或汽车看不到被停着的车挡住的行人。",
  "Ô tô dừng nhường ở làn gần che người đi bộ khỏi xe đang chạy ở làn bên cạnh. Người đi bộ thấy một xe dừng nên tưởng mọi làn đều dừng, trong khi xe làn kế bên không thấy họ. Dừng lại ở mép xe đang nhường, nhìn từng làn rồi mới đi tiếp.":
    "近侧车道停下让行的汽车，让旁边车道行驶的车辆看不到行人。行人看见一辆车停下，就以为所有车道都停了，而旁边车道的车看不见他们。在让行车辆的边缘停下，逐条车道查看后再走。",
  "Thấy xe làn gần đã nhường nên đi ngay qua làn kế bên.": "看到近侧车道的车让行，就直接走过旁边车道。",
  "Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "逐条车道停下检查；只有看清所有相关车道的车辆并且安全时才过。",
  "Bạn chờ ở mép vỉa hè, thấy ô tô làn trong dừng lại trước vạch để nhường nên đi thẳng một mạch qua đầu ô tô. Thân ô tô gầm cao che bạn khỏi người lái xe máy đang chạy ở làn xe máy bên cạnh – và che xe máy khỏi bạn. Bước ra khỏi đầu ô tô là gặp xe máy, không kịp tránh.":
    "你在人行道边等候，看到内侧车道的汽车在线前停下让行，就一口气从车头前走过去。高底盘的车身让旁边摩托车道的骑车人看不见你——也让你看不见摩托车。刚走出汽车车头就遇到摩托车，来不及避让。",
  "Ô tô dừng nhường, bạn đi qua đầu ô tô nhưng dừng lại ở mép thân xe, nhìn sang làn xe máy. Xe máy thấy bạn ló ra nên giảm tốc; bạn chờ xe máy qua hẳn rồi mới đi tiếp sang vỉa hè.":
    "汽车停下让行，你从车头前走过，但在车身边缘停下，看向摩托车道。骑车人看到你露出来，于是减速；你等摩托车完全通过后才继续走到人行道。",
  "Bạn đi trên vạch dành cho người đi bộ nên không sai luật. Khoản dưới đây là trách nhiệm của người đi xe máy: phải quan sát, giảm tốc độ hoặc dừng lại. Dù vậy, bạn vẫn nên dừng nhìn từng làn để tự bảo vệ mình.":
    "你走在人行横道上，并没有违法。下面的条款是摩托车骑车人的责任：必须观察、减速或停车。即便如此，你仍应停下来逐条车道查看，保护自己。",
  "Khoản này là trách nhiệm của người đi xe máy. Bạn dừng nhìn từng làn là để tự bảo vệ mình.":
    "此款是摩托车骑车人的责任。你停下来逐条车道查看，是为了保护自己。",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe làn gần đã nhường nên đi ngay qua làn kế bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "一条车道的汽车停下让行人过街；旁边车道的摩托车或汽车看不到被停着的车挡住的行人。危险的成因是行驶中的车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“看到近侧车道的车让行，就直接走过旁边车道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô/xe máy đi làn kế bên xe đang nhường; người đi bộ qua vạch.": "在让行车辆旁边车道行驶的汽车/摩托车；从人行横道过街的行人。",
  "Đường phố nhiều làn cùng chiều có vạch người đi bộ qua đường.": "同向多车道、有人行横道的街道。",
  "Ô tô ở một làn dừng nhường; người đi bộ phía trước; xe máy làn kế bên tiếp tục chạy.": "一条车道停下让行的汽车；前方的行人；旁边车道继续行驶的摩托车。",
  "Giả định: Đông người qua đường vào giờ học, xe trên nhiều làn liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：上学放学时过街的人多，多条车道车流不断。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.224, I.423a/b và vạch 7.3 nếu bố trí lối qua đường.": "可能适用的标志：如设有过街处，用 W.224、I.423a/b 和标线 7.3。",
  "Một làn dừng có thể che người đã bước vào vạch; xe làn bên phải giảm tốc/dừng để bảo đảm an toàn, không lách vượt qua vạch. Phương án an toàn đề xuất: Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "一条车道停下，可能挡住已经走上人行横道的人；右侧车道的车必须减速/停车确保安全，不要从人行横道上绕过去。建议的安全做法：逐条车道停下检查；只有看清所有相关车道的车辆并且安全时才过。",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn.":
    "摩托车紧跟大卡车，前方视线被挡；卡车改变方向时，前方障碍物或停着的车才露出来，已经太晚。",
  "Xe tải lớn phía trước che toàn bộ đoạn đường trước mặt. Khi xe tải tránh sang bên, vật cản hay đoàn xe đang dừng hiện ra quá gần để phanh kịp. Lùi xa khỏi xe tải giúp nhìn được qua bên hông nó và có đủ quãng để dừng mà không phải đánh lái gấp.":
    "前方大卡车挡住了眼前的整段路。卡车避到一旁时，障碍物或停着的车流出现得太近，来不及刹车。与卡车拉开距离，就能从它侧面看过去，也有足够的距离停车，不必猛打方向。",
  "Bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt.": "紧跟卡车，看不到前方的障碍物/车流。",
  "Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.": "拉大观察距离，减速；不要为躲避刚露出的障碍物而突然超车。",
  "Bạn bám sát đuôi xe tải, khoảng cách chưa tới 1 giây – thùng xe tải che hết đoạn đường phía trước. Xe tải bất ngờ đánh lái lấn trái tránh một ô tô chết máy. Ô tô hỏng đã nháy đèn khẩn cấp và đặt biển cảnh báo phía sau, nhưng bạn bị xe tải che nên không thấy kịp; xe tải vừa dịch sang thì chiếc ô tô hiện ra ngay trước mặt bạn, phanh không kịp.":
    "你紧跟卡车车尾，间隔不到 1 秒——车厢挡住前方整段路。卡车突然向左打方向避让一辆抛锚汽车。那辆车已经打开危险报警灯，并在后面放了警告牌，但你被卡车挡住，没能及时看见；卡车刚移开，汽车就出现在你面前，来不及刹车。",
  "Bạn giữ khoảng cách khoảng 2 giây (gần 30 m) sau xe tải. Xe tải tránh sang là bạn thấy ngay ô tô chết máy còn ở xa, đang nháy đèn khẩn cấp, phía sau có biển cảnh báo: giảm tốc còn 15 km/h, xi nhan trái, quay đầu quan sát rồi lách sang nửa trái làn của mình đi qua, sau đó xi nhan phải trở về.":
    "你与卡车保持约 2 秒（近 30 m）的距离。卡车一避开，你就看见抛锚汽车还在远处，打着危险报警灯，后面有警告牌：你减到 15 km/h，打左转向灯，回头观察，从自己车道的左半边绕过去，然后打右转向灯回来。",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车紧跟大卡车，前方视线被挡；卡车改变方向时，前方障碍物或停着的车才露出来，已经太晚。危险的成因是行驶中的车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“紧跟卡车，看不到前方的障碍物/车流”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy bám sát xe tải lớn, không thấy xe dừng/vật cản phía trước.": "紧跟大卡车、看不到前方停着的车或障碍物的摩托车。",
  "Đường đô thị hoặc quốc lộ, hai xe chạy cùng chiều nối đuôi.": "城市道路或国道，两车同向前后行驶。",
  "Xe tải phía trước; xe máy bám sát; vật cản hay xe dừng đột ngột lộ ra.": "前方卡车；紧跟的摩托车；突然露出的障碍物或停着的车。",
  "Giả định: Trung bình, tốc độ đều rồi thay đổi đột ngột khi tải tránh vật cản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，车速平稳，卡车避让障碍物时突然变化。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: P.127 và biển cảnh báo vật cản chỉ khi thực địa có; quy tắc khoảng cách mới là trọng tâm.":
    "可能适用的标志：P.127 和障碍物警告标志只有现场有时才用；重点是跟车距离。",
  "Khoảng bám quá gần cắt mất đường nhìn và cự ly phanh; tạo đủ khoảng cách để tự nhìn thấy mặt đường phía trước. Phương án an toàn đề xuất: Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "跟得太近会同时失去视线和刹车距离；保持足够距离，自己看清前方路面。建议的安全做法：拉大观察距离，减速；不要为躲避刚露出的障碍物而突然超车。",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ.":
    "摩托车紧跟高大的公交车，看不到路口信号灯，公交车改变速度时反应太晚。",
  "Xe buýt cao chạy phía trước che đèn tín hiệu ở giao lộ. Người bám sát phía sau không biết đèn đang đỏ hay xanh, chỉ còn cách đi theo xe buýt. Giảm tốc, giãn khoảng cách để nhìn thấy đèn rồi mới quyết định có vào giao lộ hay không.":
    "前方高大的公交车挡住了路口信号灯。紧跟在后的人不知道是红灯还是绿灯，只能跟着公交车走。减速，拉开距离看清信号灯，再决定是否进入路口。",
  "Vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu.": "因为公交车挡住信号灯，没有看信号就通过路口。",
  "Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "减速，在合法位置观察信号；没有确定自己有权通行之前不要进入路口。",
  "Xe buýt giảm tốc khi tới ngã tư và qua vạch lúc đèn xanh. Bạn chạy phía sau, không thấy cột đèn nhưng thấy xe buýt vẫn đi nên tưởng còn đèn xanh, cứ chạy đều áp sát đuôi xe: từ khoảng 33 m chỉ còn khoảng 8 m. Thân xe buýt cao che kín cột đèn: đèn đã chuyển vàng mà bạn không biết. Khi cột đèn lộ ra thì đèn vàng sắp hết, bạn chỉ còn cách vạch khoảng 11 m – không dừng kịp – và qua vạch khi đèn đã đỏ, đúng lúc ô tô bên trái được đèn xanh chạy tới.":
    "公交车到路口时减速，绿灯时驶过停止线。你跟在后面，看不到信号灯，但看到公交车还在走，就以为仍是绿灯，保持车速逐渐靠近车尾：从约 33 m 缩短到约 8 m。高大的公交车完全挡住信号灯：灯已经变黄你却不知道。信号灯露出来时黄灯快结束了，你离停止线只剩约 11 m——来不及停——红灯时越过停止线，正好左侧汽车遇到绿灯驶来。",
  "Bạn giữ khoảng cách khoảng 3 giây sau xe buýt và đi lệch về bên phải trong làn nên nhìn thấy cột đèn. Xe buýt qua vạch lúc đèn xanh; đèn chuyển vàng khi bạn còn xa vạch: bạn giảm tốc, dừng trước vạch dừng, chờ hết đèn đỏ. Đèn xanh, bạn quay đầu nhìn hai phía rồi mới đi.":
    "你与公交车保持约 3 秒的距离，在车道内靠右行驶，因此能看到信号灯。公交车绿灯时越过停止线；灯变黄时你离线还远：你减速，停在停止线前，等红灯结束。绿灯亮了，你转头看两边后才走。",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车紧跟高大的公交车，看不到路口信号灯，公交车改变速度时反应太晚。危险的成因是行驶中的车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“因为公交车挡住信号灯，没有看信号就通过路口”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy ở sau xe lớn chuyển hướng; ô tô đi từ nhánh khuất.": "跟在改变方向的大型车辆后面的摩托车；从视线受阻的支路驶来的汽车。",
  "Nút giao đường chính và đường nhánh có xe lớn vừa đi qua.": "主路与支路的交叉口，一辆大型车辆刚驶过。",
  "Xe tải hoặc xe buýt đi trước che khu vực giao lộ; xe máy phía sau; ô tô từ bên cạnh.": "在前方挡住路口的卡车或公交车；后面的摩托车；从侧面来的汽车。",
  "Giả định: Trung bình, phương tiện nối đuôi qua nút giao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等，车辆接连通过路口。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.205, W.208, R.122 hay đèn tín hiệu tùy tổ chức giao thông cụ thể.":
    "可能适用的标志：按具体交通组织，用 W.205、W.208、R.122 或信号灯。",
  "Đừng lấy việc xe lớn phía trước đã đi qua làm bằng chứng giao lộ trống; nhìn lại cả hai phía trước khi tự đi qua. Phương án an toàn đề xuất: Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "不要把前方大车已经通过当作路口没有车的证据；自己通过前要再看两边。建议的安全做法：减速，在合法位置观察信号；没有确定自己有权通行之前不要进入路口。",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối.":
    "摩托车从公交车或卡车后面驶入路口；正在转弯的汽车司机直到最后一刻才看见摩托车。",
  "Xe buýt hoặc xe tải lớn che xe máy khỏi tài xế ô tô đang rẽ, và che ô tô khỏi người đi xe máy. Xe máy vừa lộ ra từ hông xe lớn đã cắt ngay qua đầu ô tô. Giảm tốc khi ra khỏi hông xe lớn, nhìn rõ rồi nhường xe có quyền đi trước.":
    "大型公交车或卡车让转弯的汽车司机看不到摩托车，也让骑车人看不到汽车。摩托车刚从大车侧面露出，就横切到汽车前面。从大车侧面驶出时减速，看清楚，再让有先行权的车辆先走。",
  "Cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này.": "刚从大车侧面露出，就从车前切过去。",
  "Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.": "等到能看清楚的位置，减速，让有优先通行权的车辆先行。",
  "Xe buýt đi làn ô tô chậm lại rồi dừng ở đầu ngã tư để nhường ô tô ngược chiều đang bật xi nhan rẽ trái. Bạn đi làn xe máy bên phải, thấy xe buýt dừng liền giữ nguyên 30 km/h vượt lên dọc hông xe. Thân xe buýt che kín: tài xế ô tô không thấy bạn, bạn cũng không thấy ô tô đang cắt ngang trước đầu xe buýt. Bạn vừa ló ra khỏi đầu xe buýt thì ô tô đã ở ngay trước mặt.":
    "汽车道上的公交车减速，在路口前停下，让打左转向灯的对向汽车先走。你在右侧摩托车道，看到公交车停下，仍保持 30 km/h 沿车身超上去。公交车完全挡住视线：汽车司机看不见你，你也看不见从公交车车头前横过的汽车。你刚从公交车车头露出，汽车就已经在面前。",
  "Xe buýt dừng ở đầu ngã tư mà phía trước trống – dấu hiệu đang có xe cắt ngang mà bạn không nhìn thấy. Bạn giảm tốc, dừng ngang đuôi xe buýt, không vượt lên. Ô tô rẽ xong, xe buýt đi tiếp; bạn quay đầu nhìn hai bên đường ngang rồi mới đi.":
    "公交车停在路口前，而前方是空的——说明有你看不见的车正在横过。你减速，停在公交车车尾旁，不超过去。汽车转完后公交车开走；你转头看横路两边后才走。",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车从公交车或卡车后面驶入路口；正在转弯的汽车司机直到最后一刻才看见摩托车。危险的成因是行驶中的车辆遮挡视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“刚从大车侧面露出，就从车前切过去”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy từ sau xe buýt/xe tải xuất hiện trước ô tô đang rẽ.": "从公交车/卡车后面出现在转弯汽车前面的摩托车。",
  "Ngã tư đông xe, ô tô rẽ còn xe buýt hoặc xe tải lớn đang đi ngang.": "车多的路口，汽车正在转弯，而公交车或大卡车正横过。",
  "Ô tô chuẩn bị rẽ; xe buýt/xe tải che xe máy cùng chiều phía sau.": "准备转弯的汽车；挡住后方同向摩托车的公交车/卡车。",
  "Giả định: Trung bình đến đông, các luồng đan xen tạo che khuất di động. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：中等到较多，各股车流交织，形成移动的遮挡。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng rẽ và biển ưu tiên theo hiện trường.": "可能适用的标志：信号灯、转弯标线和优先标志按现场设置。",
  "Không rẽ theo khoảng trống giả phía sau xe lớn; chờ quan sát hết luồng xe máy bị che sau thân phương tiện lớn. Phương án an toàn đề xuất: Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.":
    "不要从大车后面的假空隙转弯；等看清被大型车身挡住的所有摩托车流。建议的安全做法：等到能看清楚的位置，减速，让有优先通行权的车辆先行。",
  "Xe máy lấn sang trái xe tải trắng trên đường thẳng, trước mặt là ô tô xanh đi ngược chiều.": "摩托车在直路上从白色卡车左侧驶出，迎面是对向驶来的蓝色汽车。",
  "Thùng xe tải che làn đối diện, nên ô tô xanh chỉ lộ ra khi xe máy đã lệch sang bên.": "卡车车厢挡住对向车道，所以摩托车驶出后蓝色汽车才露出来。",
  "Người áo xanh trên vạch sang đường trước ô tô dừng, trong khi xe máy tiếp tục đi ở làn phải.":
    "穿蓝衣服的人在停着的汽车前的人行横道上，而右侧车道的摩托车仍在行驶。",
  "Ô tô dừng nhường che người đi bộ khỏi tầm nhìn của xe máy ở làn kế bên.": "停下让行的汽车让旁边车道的摩托车看不到行人。",
  "Xe máy tới gần ô tô xám dừng sát mép phải khi xe tải thùng vừa lách sang trái.": "厢式卡车刚向左绕开，摩托车正靠近停在右边缘的灰色汽车。",
  "Xe tải phía trước đã che chiếc ô tô chết máy cho đến khi chuyển sang bên trái.": "前方卡车一直挡住抛锚汽车，直到它移到左侧。",
  "Xe máy đi sát phía sau xe buýt vàng qua giao lộ, cạnh cột đèn đỏ bên phải.": "摩托车紧跟黄色公交车通过路口，右侧有红灯灯杆。",
  "Thân xe buýt che cụm đèn phía trước theo hướng xe máy đang đi.": "公交车车身挡住了摩托车行驶方向前方的信号灯。",
  "Xe máy đỏ đi sát hông phải xe buýt vàng khi ô tô màu cam rẽ cắt ngang ở đầu xe buýt.": "红色摩托车紧贴黄色公交车右侧行驶，橙色汽车正从公交车车头前横转。",
  "Xe buýt che xe máy khỏi tầm nhìn của tài xế ô tô đang rẽ trái.": "公交车让正在左转的汽车司机看不到摩托车。",
};
export default dict;
