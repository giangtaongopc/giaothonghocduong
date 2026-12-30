// Từ điển Thoát Điểm Mù – nhóm 24 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại.":
    "摩托车上行、汽车下行，在同一条有弯的地下车库坡道上；天花板、墙壁和坡度限制了观察另一段道路的角度。",
  "Trần thấp, vách và độ dốc của lối xuống tầng hầm che phần đường phía sau khúc cong. Xe máy đi lên và ô tô đi xuống chỉ thấy nhau khi đã gần. Giảm tốc trước góc dốc, đi đúng làn, nhìn gương cầu lồi và nhường lượt khi lối hẹp.":
    "低矮的天花板、墙壁和下车库坡道的坡度，挡住弯道后的路面。上行的摩托车和下行的汽车直到很近才互相看见。坡道转角前减速，走正确车道，看凸面镜，通道窄时轮流让行。",
  "Tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược.": "看不见对向车辆时，在地下车库坡道加速入弯。",
  "Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "急转角/坡道前减速，走正确车道，留意凸面镜和标志，通道窄时轮流让行。",
  "Bạn từ tầng hầm đi lên và tăng tốc ngay trước khúc cong. Vách hầm che kín dốc phía bên phải nên bạn không biết có ô tô đang xuống. Xe chạy nhanh nên cua rộng, lấn qua vạch liền sang làn bên kia, đúng lúc ô tô vừa xuống hết dốc.":
    "你从地下车库上来，在弯道前就加速。墙壁完全挡住右侧坡道，所以你不知道有汽车正在下来。车速快使转弯范围变大，你越过实线进入另一侧车道，正好汽车刚下完坡。",
  "Bạn giảm tốc trước khúc cong và nhìn gương cầu lồi ở góc vách. Trong gương có ô tô đang xuống dốc. Bạn dừng lại bên phải, trong làn của mình, chờ ô tô qua hẳn rồi mới đi chậm lên dốc.":
    "你在弯道前减速，看墙角的凸面镜。镜中有汽车正在下坡。你停在自己车道右侧，等汽车完全过去，然后才慢慢上坡。",
  "Bãi giữ xe tầng hầm là lối đi nội bộ của toà nhà: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi; nội quy bãi xe cũng phải tuân theo.":
    "地下停车场是大楼的内部通道：《道路交通秩序与安全法》是否适用，还需要核查范围；停车场规定也必须遵守。",
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车上行、汽车下行，在同一条有弯的地下车库坡道上；天花板、墙壁和坡度限制了观察另一段道路的角度。危险的成因是地下室或停车场视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“看不见对向车辆时，在地下车库坡道加速入弯”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy lên dốc và ô tô xuống dốc tầng hầm gặp nhau ở đoạn cong.": "上坡的摩托车和下坡的汽车在地下车库弯道相遇。",
  "Dốc lên xuống bãi xe ngầm có cua gấp, tường cao và trần thấp.": "通往地下停车场的上下坡道，有急弯、高墙和低天花板。",
  "Xe máy đang lên; ô tô đang xuống; vách ngăn hoặc cột hầm.": "正在上坡的摩托车；正在下坡的汽车；隔墙或地下柱子。",
  "Giả định: Mật độ tăng vào giờ cao điểm ra vào bãi; xe chậm nhưng góc nhìn ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：停车场进出高峰时车辆增多；车速慢，但视距很短。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ, chiều đi, gương cầu và tín hiệu nội bộ nếu có.":
    "可能适用的标志：速度限制标志、行进方向、凸面镜，以及有配置时的内部信号。",
  "Hai xe có thể bị khuất sau đoạn cong; bám đúng làn, nhường theo tổ chức bãi xe, không cắt cua. Phương án an toàn đề xuất: Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "两辆车可能被弯道互相挡住；紧跟正确车道，按停车场安排让行，不要切弯。建议的安全做法：急转角/坡道前减速，走正确车道，留意凸面镜和标志，通道窄时轮流让行。",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi.":
    "摩托车离开拥挤的停车排；两侧车辆或地下柱子挡住正在通道上行驶的汽车。",
  "Xe đỗ hai bên và cột hầm che ô tô đang chạy dọc lối đi chung. Xe máy lao ra từ hàng đỗ thì tài xế ô tô không thấy, và người đi xe máy cũng không thấy ô tô. Dừng ở đầu hàng đỗ, nhìn hai phía lối đi, báo hiệu rồi nhường xe đang chạy trong lối.":
    "两侧停放车辆和地下柱子挡住公共通道上行驶的汽车。摩托车冲出停车排时，汽车司机看不见，骑摩托车的人也看不见汽车。停在停车排端部，看通道两边，发出信号，然后让通道里行驶的车辆先行。",
  "Xe máy lao khỏi hàng đỗ vào lối đi chung.": "摩托车从停车排冲入公共通道。",
  "Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "汇入前观察通道两边，发出行驶方向信号，让公共通道里已在行驶的车辆先行。",
  "Bạn lấy xe trong bãi giữ xe tầng hầm rồi rồ ga ra ngay, không dừng, không xi nhan. Xe van và cột hầm bên trái che chiếc ô tô đang chạy dọc lối đi chung. Bạn vừa ló đầu xe ra thì ô tô đã tới sát.":
    "你在地下停车场取车后，立刻加油门冲出去，不停车，也不打转向灯。左侧的厢式货车和地下柱子挡住公共通道上行驶的汽车。你车头刚露出来，汽车就已经贴近。",
  "Bạn đi chậm ra đầu hàng đỗ, xi nhan phải và dừng khi đầu xe chưa ra khỏi ô đỗ. Bạn nhìn sang trái, thấy ô tô đang tới nên nhường. Ô tô qua rồi, bạn nhìn lại hai phía, thấy trống mới nhập vào lối đi chung.":
    "你慢慢走到停车排端部，打右转向灯，在车头还没出停车位时停下。你看左侧，发现有汽车驶来，就让它先行。汽车过去后，你再看两边，空了才汇入公共通道。",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lao khỏi hàng đỗ vào lối đi chung. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车离开拥挤的停车排；两侧车辆或地下柱子挡住正在通道上行驶的汽车。危险的成因是地下室或停车场视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“摩托车从停车排冲入公共通道”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy rời dãy đỗ bị xe hai bên/cột hầm che ô tô trên lối chung.": "离开停车排的摩托车；公共通道上的汽车被两侧车辆/地下柱子挡住。",
  "Bãi xe tầng hầm có nhiều hàng đỗ và đường chạy ngang.": "有许多停车排和横向通道的地下停车场。",
  "Xe máy từ ô đỗ; hai ô tô đỗ kế bên; ô tô đi trên lối chung.": "从停车位出来的摩托车；旁边停着的两辆汽车；在公共通道上行驶的汽车。",
  "Giả định: Thấp tới trung bình, xe có thể xuất hiện bất chợt sau cột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流少到中等，车辆可能突然从柱子后出现。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển dừng/nhường nội bộ bãi xe và mũi tên một chiều nếu có.": "可能适用的标志：停车场内部的停车/让行标志，以及有设置时的单行箭头。",
  "Đầu xe máy chỉ nhô ra khi quan sát đủ, không lao khỏi vị trí đỗ; chú ý các xe khác cũng lùi hoặc rẽ. Phương án an toàn đề xuất: Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "观察充分后才让车头伸出，不要冲出停车位；注意其他车辆也可能倒车或转弯。建议的安全做法：汇入前观察通道两边，发出行驶方向信号，让公共通道里已在行驶的车辆先行。",
  "Xe máy đang ôm khúc cong trong tầng hầm sát tim đường, ô tô đỏ từ dốc đi xuống ở chiều ngược lại đã tới gần.":
    "摩托车在地下车库弯道中靠近中线，对向红色汽车从坡道下来，已经很近。",
  "Khúc cong dưới hầm che khuất, thấy ô tô xuống dốc thì đã quá gần.": "地下弯道挡住视线，看见下坡汽车时已经太近。",
  "Xe máy sắp ra khỏi chỗ để xe trong tầng hầm, ô tô đỏ trên lối đi chung bị xe van trắng và cột che khuất.":
    "摩托车准备离开地下停车位，公共通道上的红色汽车被白色厢式货车和柱子挡住。",
  "Xe van và cột nhà che mất ô tô đang chạy tới trên lối đi chung.": "厢式货车和建筑柱子挡住正在公共通道上驶来的汽车。",
};
export default dict;
