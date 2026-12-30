// Từ điển Thoát Điểm Mù – nhóm 21 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô từ đường dẫn tăng tốc nhập làn cao tốc, xe tải chạy song song chắn góc nhìn phương tiện ở làn bên trái; tài xế nhập làn thiếu kiểm tra góc mù.":
    "汽车从匝道加速汇入高速公路，并排行驶的卡车挡住看左侧车道车辆的视线；汇入的司机没有充分检查盲区。",
  "Xe tải chạy song song che phương tiện đang chạy ở làn bên trái trên chính tuyến cao tốc. Tài xế nhập làn chỉ thấy xe tải nên tưởng còn chỗ. Đi hết làn tăng tốc, bật xi nhan sớm, nhìn gương, ngoảnh kiểm tra và nhường xe trên cao tốc rồi mới nhập.":
    "并排行驶的卡车挡住高速公路主线上左侧车道的车辆。汇入的司机只看到卡车，以为还有空间。走完加速车道，提前打转向灯，看后视镜，回头检查，让高速公路上的车辆先行，然后才汇入。",
  "Nhập làn cao tốc không báo hiệu và không nhường xe trên chính tuyến.": "汇入高速公路时不发信号，也不让主线上的车辆先行。",
  "Đi trên làn tăng tốc nếu có, báo hiệu trước, quan sát phía sau và nhập làn khi đủ khoảng cách; nhường xe đang chạy trên cao tốc.":
    "有加速车道时走加速车道，提前发信号，观察后方，距离足够时才汇入；让高速公路上行驶的车辆先行。",
  "Bạn chạy trên làn tăng tốc, ngang với một xe tải. Nhìn gương chỉ thấy xe tải nên bạn tưởng khoảng trống trước đầu xe tải là của mình, không xi nhan mà lái vào luôn. Thân xe tải che một ô tô ở làn trái vừa vượt lên và đang về lại đúng khoảng trống đó. Lúc bạn thấy thì đã quá gần, phanh không kịp.":
    "你在加速车道上与一辆卡车并排行驶。后视镜里只看到卡车，你以为卡车前面的空当是你的，没打转向灯就直接驶入。卡车车身挡住左侧车道一辆刚超车、正要回到那个空当的汽车。你看见时已经太近，来不及刹车。",
  "Vừa vào làn tăng tốc, bạn bật xi nhan trái, nhìn gương rồi ngoảnh nhìn sang trái. Xe tải còn che làn bên kia nên bạn chưa vào, chạy chậm lại trên làn tăng tốc để xe tải và ô tô đang vượt đi trước. Khi hai xe đã đi xa, bạn nhìn lại lần nữa rồi mới nhập vào phía sau xe tải, giữ khoảng cách.":
    "一进入加速车道，你就打左转向灯，看后视镜，再回头看左侧。卡车还挡着另一侧车道，所以你不汇入，而是在加速车道减慢，让卡车和正在超车的汽车先走。两辆车走远后，你再看一次，才汇入到卡车后面并保持距离。",
  "Ô tô từ đường dẫn tăng tốc nhập làn cao tốc, xe tải chạy song song chắn góc nhìn phương tiện ở làn bên trái; tài xế nhập làn thiếu kiểm tra góc mù. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: nhập làn cao tốc không báo hiệu và không nhường xe trên chính tuyến. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车从匝道加速汇入高速公路，并排行驶的卡车挡住看左侧车道车辆的视线；汇入的司机没有充分检查盲区。危险的成因是高速公路上的盲区和视线遮挡：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“汇入高速公路时不发信号，也不让主线上的车辆先行”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô nhập cao tốc, xe tải che ô tô khác đang đi chính tuyến.": "汇入高速公路的汽车；卡车挡住主线上的另一辆汽车。",
  "Đường dẫn tăng tốc nhập làn cao tốc với vạch phân làn rõ.": "汇入高速公路车道的加速车道，车道线清楚。",
  "Ô tô chuẩn bị nhập làn; xe tải bên trái; ô tô ở làn chính bị che.": "准备汇入的汽车；左侧卡车；主线上被挡住的汽车。",
  "Giả định: Dòng xe nhanh, mật độ trung bình/cao; chênh lệch vận tốc lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流很快，密度中等/较大；速度差很大。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn nhập cao tốc, chỉ hướng làn và vạch dẫn hướng theo tổ chức.":
    "可能适用的标志：高速公路入口指引、车道方向标志和按布局设置的导向线。",
  "Người chơi là tài xế ô tô đủ điều kiện, không dùng xe máy phổ thông trên cao tốc; quan sát gương, vùng mù, điều chỉnh tốc độ nhập làn an toàn. Phương án an toàn đề xuất: Đi trên làn tăng tốc nếu có, báo hiệu trước, quan sát phía sau và nhập làn khi đủ khoảng cách; nhường xe đang chạy trên cao tốc.":
    "玩家是符合条件的汽车司机，不使用普通摩托车上高速公路；观察后视镜和盲区，调整速度，安全汇入。建议的安全做法：有加速车道时走加速车道，提前发信号，观察后方，距离足够时才汇入；让高速公路上行驶的车辆先行。",
  "Một xe gặp sự cố và người đứng sát dải dừng khẩn cấp bị xe tải đang chạy ở làn sát bên che khuất đối với các phương tiện theo sau.":
    "一辆车出故障，站在应急车道旁的人被相邻车道上行驶的卡车挡住，后续车辆看不见。",
  "Xe tải chạy ở làn sát bên che chiếc xe hỏng và người đứng ở dải dừng khẩn cấp khỏi các xe theo sau. Khi xe tải đi qua, họ hiện ra quá gần để xe sau kịp tránh. Xe gặp sự cố cần bật đèn khẩn cấp, đặt cảnh báo, báo đơn vị quản lý, và mọi người rời ra chỗ an toàn xa làn xe chạy.":
    "相邻车道的卡车挡住故障车和站在应急车道上的人，后续车辆看不见。卡车过去后，他们出现得太近，后车来不及避让。故障车应打开危险报警灯，放置警告，通知管理单位，所有人都要离开到远离行车道的安全位置。",
  "Đỗ xe trong làn khẩn cấp thiếu cảnh báo hoặc đi bộ sát làn xe chạy.": "在应急车道停车却没有足够警告，或紧靠行车道行走。",
  "Bật đèn khẩn cấp, thực hiện cảnh báo và liên hệ cơ quan quản lý theo quy định; người trên xe di chuyển đến vị trí an toàn.":
    "打开危险报警灯，按规定设置警告并联系管理部门；车上人员转移到安全位置。",
  "Xe hỏng, bạn dừng vội nên thân xe còn lấn vạch, cũng không bật đèn khẩn cấp. Bạn xuống bên trái rồi đi dọc hông xe ra cốp, sát làn xe đang chạy. Một xe tải tới gần mới lách sang trái. Thân xe tải che kín bạn, nên ô tô bám phía sau chỉ thấy bạn khi xe tải đã lách ra, phanh không kịp.":
    "车辆出故障，你匆忙停车，车身还压着线，也没打开危险报警灯。你从左侧下车，沿车身紧贴行车道走向后备箱。卡车接近时才向左避让。它完全挡住你，所以后面跟得很近的汽车要等卡车避开才看见你，来不及刹车。",
  "Bạn cho xe nép hẳn vào làn dừng khẩn cấp và bật đèn khẩn cấp. Bạn xuống xe ở bên phải, đi phía ngoài, đặt cọc có dây rào ngay sau xe và biển cảnh báo xa hơn phía sau. Xe tải và ô tô thấy đèn từ xa nên xi nhan sang làn trái từ sớm. Xong, bạn ra đứng ngoài hộ lan, xa làn xe chạy, rồi gọi báo Cảnh sát giao thông hoặc đơn vị quản lý đường cao tốc.":
    "你把车完全停进应急车道，打开危险报警灯。你从右侧下车，走在外侧，在车后紧接着放置带围挡绳的标柱，再在更远的后方放警告牌。卡车和汽车从远处看见灯，就提前打转向灯换到左侧车道。完成后，你站到护栏外远离行车道的位置，再打电话通知交警或高速公路管理单位。",
  "Khi xe đã vào hẳn làn dừng khẩn cấp, luật bắt buộc bật đèn khẩn cấp. Nếu xe không vào được làn dừng khẩn cấp thì phải đặt thêm biển hoặc đèn cảnh báo cách phía sau xe tối thiểu 150 mét và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý đường cao tốc.":
    "车辆完全进入应急车道时，法律要求打开危险报警灯。如果车辆不能进入应急车道，还必须在车后至少 150 米处设置警告牌或警告灯，并立即通知交警或高速公路管理部门。",
  "Một xe gặp sự cố và người đứng sát dải dừng khẩn cấp bị xe tải đang chạy ở làn sát bên che khuất đối với các phương tiện theo sau. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đỗ xe trong làn khẩn cấp thiếu cảnh báo hoặc đi bộ sát làn xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "一辆车出故障，站在应急车道旁的人被相邻车道上行驶的卡车挡住，后续车辆看不见。危险的成因是高速公路上的盲区和视线遮挡：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在应急车道停车却没有足够警告，或紧靠行车道行走”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô trên cao tốc bị xe tải che xe sự cố ở dải dừng khẩn cấp.": "高速公路上的汽车；卡车挡住应急车道上的故障车。",
  "Đoạn cao tốc có làn dừng khẩn cấp sát làn đang lưu thông.": "设有应急车道、紧邻通行车道的高速公路路段。",
  "Xe sự cố và người đứng bên lề; xe tải vừa vượt; ô tô phía sau.": "故障车和站在路边的人；刚经过的卡车；后面的汽车。",
  "Giả định: Xe chạy tốc độ cao, nguy cơ khi xe tải chuyển làn làm lộ xe dừng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车辆高速行驶，卡车变道露出停着的车辆时有危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn cao tốc, làn dừng khẩn cấp và cảnh báo sự cố tạm khi có.":
    "可能适用的标志：高速公路指引标志、应急车道，以及有设置时的临时故障警告。",
  "Không chuyển sang làn dừng khẩn cấp để tránh theo phản xạ; duy trì khoảng cách và chú ý dấu hiệu xe trước đổi hướng. Phương án an toàn đề xuất: Bật đèn khẩn cấp, thực hiện cảnh báo và liên hệ cơ quan quản lý theo quy định; người trên xe di chuyển đến vị trí an toàn.":
    "不要凭本能转入应急车道避让；保持距离，注意前车改变方向的迹象。建议的安全做法：打开危险报警灯，按规定设置警告并联系管理部门；车上人员转移到安全位置。",
  "Ô tô đổi từ làn giữa sang nhánh ra cao tốc vào sát điểm tách, không phát hiện phương tiện ở phía phải trong vùng mù khi cắt qua đường đi của xe khác.":
    "汽车接近分岔点时才从中间车道转向高速公路出口，没发现右侧盲区里的车辆，横穿对方行驶路线。",
  "Xe chạy ở phía phải nằm trong vùng mù khi ô tô cắt từ làn giữa sang nhánh ra. Tài xế quyết định muộn nên chuyển nhiều làn một lúc, cắt ngang đường xe kia. Đọc biển chỉ dẫn sớm, bật xi nhan và chuyển dần từng làn; lỡ lối ra thì đi tiếp đến lối sau.":
    "汽车从中间车道切向出口时，右侧车辆位于盲区。司机决定得太晚，一次跨越几条车道，切断那辆车的路线。提前看指引标志，打转向灯，逐条变道；错过出口就继续到下一个出口。",
  "Cắt nhiều làn đột ngột để kịp lối ra cao tốc.": "为赶上高速公路出口，突然跨越多条车道。",
  "Quan sát biển chỉ dẫn sớm, báo hiệu và chuyển dần về làn phải; sử dụng làn giảm tốc nếu có, bỏ lỡ lối ra thì đi tiếp đến lối phù hợp.":
    "提前看指引标志，发出信号，逐步换到右侧车道；有减速车道就使用，错过出口就继续到合适的出口。",
  "Bạn chạy làn giữa, đi qua biển Lối ra mà không để ý. Tới sát chỗ tách nhánh mới nhớ, bạn vừa bật xi nhan vừa cắt chéo luôn hai làn, không ngoảnh nhìn. Một ô tô ở làn phải nằm đúng điểm mù gương phải của bạn nên gương không thấy. Hai xe va vào nhau.":
    "你在中间车道行驶，经过“出口”标志却没有注意。到分岔处才想起，你一打转向灯就斜切两条车道，没有回头看。右侧车道的一辆汽车正好在你右后视镜的盲区里，所以镜子看不到。两车相撞。",
  "Thấy biển Lối ra từ xa, bạn bật xi nhan phải, nhìn gương rồi ngoảnh nhìn sang phải và thấy một ô tô ở làn phải. Bạn chậm lại cho xe đó đi trước, chuyển sang làn phải. Bạn nhìn lại, chuyển tiếp vào làn giảm tốc rồi mới theo nhánh ra. Nếu lỡ lối ra thì cứ đi tiếp tới lối sau, không cắt vội, không lùi xe.":
    "从远处看到“出口”标志，你打右转向灯，看后视镜，再回头看右侧，发现右侧车道有一辆汽车。你减慢让它先走，再换到右侧车道。你再看一次，换到减速车道，然后才沿出口行驶。如果错过出口，就继续到下一个，不要急切，也不要倒车。",
  "Ô tô đổi từ làn giữa sang nhánh ra cao tốc vào sát điểm tách, không phát hiện phương tiện ở phía phải trong vùng mù khi cắt qua đường đi của xe khác. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt nhiều làn đột ngột để kịp lối ra cao tốc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车接近分岔点时才从中间车道转向高速公路出口，没发现右侧盲区里的车辆，横穿对方行驶路线。危险的成因是高速公路上的盲区和视线遮挡：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“为赶上高速公路出口，突然跨越多条车道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô chuyển từ làn giữa sang lối ra cao tốc cắt ngang xe phía phải.": "从中间车道换到高速公路出口的汽车，切到右侧车辆前方。",
  "Nút tách cao tốc có nhánh ra, vạch phân làn và mũi tên dẫn đường.": "高速公路分岔口，有出口、车道线和导向箭头。",
  "Ô tô người chơi; ô tô/xe tải song song làn phải; nhánh ra.": "玩家的汽车；右侧车道并排的汽车/卡车；出口支路。",
  "Giả định: Mật độ trung bình đến đông, xe thường đổi làn sát điểm rẽ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等到较大，车辆常在分岔点附近变道。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển báo lối ra cao tốc và chỉ dẫn hướng tuyến; vạch liền/đứt theo thực tế.":
    "可能适用的标志：高速公路出口标志和方向指引；实线/虚线按实际情况。",
  "Nếu lỡ lối ra thì đi tiếp đến lối sau, tuyệt đối không cắt nhiều làn gấp hay lùi trên cao tốc. Phương án an toàn đề xuất: Quan sát biển chỉ dẫn sớm, báo hiệu và chuyển dần về làn phải; sử dụng làn giảm tốc nếu có, bỏ lỡ lối ra thì đi tiếp đến lối phù hợp.":
    "错过出口就继续到下一个，绝对不要急切跨越多条车道，也不要在高速公路上倒车。建议的安全做法：提前看指引标志，发出信号，逐步换到右侧车道；有减速车道就使用，错过出口就继续到合适的出口。",
  "Ô tô xanh từ làn tăng tốc đang chếch vào làn cao tốc, ô tô đỏ vừa vượt lên cạnh xe tải trắng ở làn bên trái.":
    "蓝色汽车正从加速车道斜向进入高速公路车道，红色汽车刚在左侧车道超到白色卡车旁。",
  "Ô tô đỏ khuất sau xe tải vừa vượt lên, đúng lúc ô tô xanh nhập làn.": "被卡车挡在后方的红色汽车刚超上来，正好蓝色汽车汇入车道。",
  "Xe tải trắng vừa lách sang trái, ô tô đỏ phía sau lao tới chỗ tài xế đứng cạnh ô tô xanh bị hỏng trên cao tốc.":
    "白色卡车刚向左避让，后面的红色汽车冲向站在高速公路上故障蓝色汽车旁的司机。",
  "Xe tải tránh ra, ô tô đỏ phía sau mới thấy xe hỏng và người đứng sát làn xe chạy.": "卡车避开后，后面的红色汽车才看见故障车和站在行车道旁的人。",
  "Ô tô xanh cắt từ làn giữa sang phải ngay trước đầu ô tô cam đang ở trong vùng mù bên phải.": "蓝色汽车从中间车道切向右侧，正好在右侧盲区里的橙色汽车前面。",
  "Ô tô xanh cắt vội sang lối ra khi ô tô cam còn nằm trong vùng mù.": "蓝色汽车急着切向出口，而橙色汽车仍在它的盲区里。",
};
export default dict;
