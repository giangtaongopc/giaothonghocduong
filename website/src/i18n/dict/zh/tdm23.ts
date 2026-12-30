// Từ điển Thoát Điểm Mù – nhóm 23 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín.":
    "准备进入环岛的摩托车骑车人看见大卡车，却没看见后面被卡车车身完全挡住的小汽车。",
  "Thân xe tải lớn trong vòng xuyến che chiếc ô tô nhỏ chạy ngay sau nó. Người chờ nhập vòng xuyến thấy xe tải vừa qua nên nhập ngay, đúng lúc ô tô bị che tới nơi. Giảm tốc, nhìn dòng xe trong vòng xuyến từ chỗ nhìn rõ và nhường xe đang chạy trong đó.":
    "环岛里大卡车的车身挡住紧跟其后的小汽车。等候进入的人看见卡车刚过去，就马上进入，正好被挡住的汽车也到了。减速，从看得清的位置观察环岛车流，让里面行驶的车辆先行。",
  "Thấy xe tải lớn che vòng xuyến nên nhập ngay.": "大卡车挡住环岛视线，却立即进入。",
  "Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.": "减速，从看得清的位置观察环岛车流；按环岛信号让行。",
  "Bạn tới vòng xuyến, thấy xe tải lớn đang chạy trong vòng. Đuôi xe tải vừa qua trước mặt là bạn nhập vào ngay. Chiếc ô tô nhỏ chạy sát sau xe tải bị thân xe che kín từ nãy giờ lộ ra ngay bên trái, không ai kịp tránh.":
    "你到达环岛，看到大卡车正在里面行驶。它的车尾刚从面前过去，你就立即进入。一直被车身挡住、紧跟卡车的小汽车突然在左侧出现，双方都来不及避让。",
  "Bạn giảm tốc và dừng ở mép vòng xuyến. Xe tải qua rồi, bạn vẫn chờ vì phía sau nó có thể còn xe. Ô tô nhỏ hiện ra và chạy qua. Bạn nhìn sang trái lần nữa, thấy trống mới vào vòng, rồi xi nhan phải khi sắp ra.":
    "你减速，停在环岛边缘。卡车过去后，你仍等着，因为后面可能还有车。小汽车出现并驶过。你再看一次左侧，看到空了才进入，快要驶出时打右转向灯。",
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe tải lớn che vòng xuyến nên nhập ngay. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "准备进入环岛的摩托车骑车人看见大卡车，却没看见后面被卡车车身完全挡住的小汽车。危险的成因是环岛中的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“大卡车挡住环岛视线，却立即进入”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy chuẩn bị vào vòng xuyến không thấy ô tô nhỏ sau xe tải.": "准备进入环岛却看不见卡车后小汽车的摩托车。",
  "Vòng xuyến đô thị có xe lớn di chuyển theo vòng, các nhánh nhập riêng.": "城市环岛，大型车辆沿环道行驶，各支路分别进入。",
  "Xe máy ở lối vào; xe tải trong vòng xuyến; ô tô nhỏ bị xe tải che.": "入口处的摩托车；环岛里的卡车；被卡车挡住的小汽车。",
  "Giả định: Giờ đông các xe đi theo cụm; thấy khoảng trống sau xe tải dễ đánh giá sai. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：高峰时车辆成批行驶；容易误判卡车后面的空当。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.206 giao nhau chạy theo vòng xuyến; R.303 nơi có chỉ dẫn bắt buộc, vạch hướng dòng.":
    "可能适用的标志：环岛交叉口标志 W.206；有强制方向指引处用 R.303，以及方向标线。",
  "Phải nhìn hết dòng phương tiện đang lưu thông trong vòng xuyến, không vào ngay sau đuôi xe tải khi chưa thấy xe khuất. Phương án an toàn đề xuất: Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "必须看清环岛内所有行驶车辆，不要在没看见被挡车辆时紧跟卡车车尾进入。建议的安全做法：减速，从看得清的位置观察环岛车流；按环岛信号让行。",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện.":
    "环岛中间的树木或装饰物挡住穿过中心岛的视线，使司机误判来自对面支路的车辆。",
  "Cây xanh hoặc tiểu cảnh giữa đảo trung tâm che xe từ nhánh đối diện. Người lái tưởng vòng xuyến trống chỉ vì không thấy ai qua đám cây. Giảm tốc, nhìn lại ở chỗ thông thoáng, đi theo làn và nhường xe đã có quyền đi.":
    "中心岛上的树木或景观挡住对面支路来的车辆。司机只是因为透过树木没看到人，就以为环岛空了。减速，在开阔位置重新观察，按车道行驶，让已有通行权的车辆先行。",
  "Dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ.": "树木挡住岔路时，仍凭环岛是空的感觉行驶。",
  "Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.": "减速，在开阔位置重新观察；按车道行驶，让已有通行权的车辆先行。",
  "Từ xa, bạn liếc qua vòng xuyến và không thấy ai nên nghĩ là trống. Thật ra cây trên đảo đang che chiếc ô tô vừa vào từ nhánh đối diện. Bạn chạy thẳng vào mà không nhìn sang trái lần nữa. Ô tô vòng qua hết đám cây, tới ngay bên trái bạn.":
    "你从远处扫一眼环岛，没看到人，就以为空了。其实岛上的树正挡住刚从对面支路进入的汽车。你没有再次看左侧就直接驶入。汽车绕过树丛，正好到了你左侧。",
  "Bạn biết cây trên đảo có thể che xe nên giảm tốc và nhìn sang trái lần nữa khi tới gần. Thấy ô tô đang vòng tới, bạn dừng ở mép vòng xuyến để nhường. Ô tô qua rồi, bạn nhìn lại lần nữa mới vào vòng.":
    "你知道岛上的树可能挡住车辆，所以接近时减速并再次看左侧。看到汽车正绕过来，你停在环岛边缘让它先过。汽车过去后，你再看一次才进入。",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "环岛中间的树木或装饰物挡住穿过中心岛的视线，使司机误判来自对面支路的车辆。危险的成因是环岛中的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“树木挡住岔路时，仍凭环岛是空的感觉行驶”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô/xe máy tại vòng xuyến bị tiểu cảnh cây xanh trên đảo che xe ở nhánh xa.": "环岛处的汽车/摩托车，被岛上绿化挡住远侧支路的车辆。",
  "Vòng xuyến có đảo trồng cây cao che góc nhìn xuyên ngang.": "环岛中央种有高树，挡住横穿的视线。",
  "Xe máy từ nhánh tiếp cận; xe từ nhánh đối diện; đảo cây cao.": "从接近支路来的摩托车；从对面支路来的车；种有高树的中心岛。",
  "Giả định: Trung bình, các xe liên tục đổi hướng đi vòng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：车流中等，车辆不断改变方向绕行。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.206 và biển chỉ hướng vòng xuyến theo thực tế; biển nhường đường nếu có.":
    "可能适用的标志：W.206 和按实际设置的环岛方向指示标志；如有，则为让行标志。",
  "Không dựa vào việc nhìn xuyên qua đảo cây để kết luận vòng xuyến trống; quan sát làn gần mình và tuân thủ nhường đường. Phương án an toàn đề xuất: Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "不要靠透过岛上树木的视线判断环岛是空的；看清靠近自己的车道，遵守让行规则。建议的安全做法：减速，在开阔位置重新观察；按车道行驶，让已有通行权的车辆先行。",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo.":
    "汽车从内侧车道转向出口，在轨迹交汇处没有发现外侧车道并排行驶的摩托车。",
  "Ô tô ở làn trong định ra lối thoát, trong khi xe máy chạy song song ở làn ngoài nằm trong vùng mù bên hông. Cắt thẳng ra lối ra là đi ngang qua đường của xe máy. Bật xi nhan, nhìn gương và ngoảnh kiểm tra bên ngoài, nhường xe làn ngoài rồi mới chuyển ra.":
    "内侧车道的汽车准备驶出，而并排在外侧车道的摩托车位于侧面盲区。直接切向出口，就会横穿摩托车的路线。打转向灯，看后视镜，回头检查外侧，让外侧车道的车辆先行后才转出。",
  "Ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài.": "汽车从内侧车道直接切向出口，逼迫外侧车道的摩托车。",
  "Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "发出信号，检查外侧，在允许处换道；离开环岛前，让车道内的车辆先行。",
  "Bạn lái ô tô ở làn trong của vòng xuyến. Tới lối ra, bạn đánh lái cắt thẳng ra ngoài, không xi nhan, không nhìn sang phải. Chiếc xe máy chạy song song ở làn ngoài đang nằm trong điểm mù gương phải và bị ép ngay trước lối ra.":
    "你开汽车行驶在环岛内侧车道。到出口时，你不打转向灯，也不看右侧，就直接切向外面。外侧车道并排行驶的摩托车正在你右后视镜盲区里，并在出口前被逼住。",
  "Bạn xi nhan phải sớm, nhìn gương rồi ngoảnh nhìn sang phải và thấy xe máy ở làn ngoài. Bạn chậm lại cho xe máy đi trước, thấy trống mới chuyển sang làn ngoài, rồi từ làn ngoài ra khỏi vòng xuyến.":
    "你提前打右转向灯，看后视镜，再回头看右侧，发现外侧车道的摩托车。你减慢让它先走，看到空了才换到外侧车道，然后从外侧车道驶出环岛。",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "汽车从内侧车道转向出口，在轨迹交汇处没有发现外侧车道并排行驶的摩托车。危险的成因是环岛中的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“汽车从内侧车道直接切向出口，逼迫外侧车道的摩托车”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Ô tô rời vòng xuyến, xe máy chạy song song làn ngoài.": "驶出环岛的汽车；外侧车道并排行驶的摩托车。",
  "Vòng xuyến có từ hai làn, một lối thoát nằm bên phải ô tô.": "两条或更多车道的环岛，一个出口在汽车右侧。",
  "Ô tô làn trong; xe máy làn ngoài; dòng xe xung quanh.": "内侧车道的汽车；外侧车道的摩托车；周围车流。",
  "Giả định: Mật độ cao khi các làn nhập/tách liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：各车道不断汇入/分离时密度很高。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.206, R.303 và vạch hướng làn tùy tổ chức thực tế.": "可能适用的标志：W.206、R.303 和按实际设置的车道方向标线。",
  "Ô tô không được cắt ngang xe máy làn ngoài chỉ để kịp lối ra; kiểm tra điểm mù và chỉ chuyển hướng khi có khoảng trống. Phương án an toàn đề xuất: Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "汽车不能为了赶上出口，就切断外侧车道摩托车的路线；检查盲区，只有有空当时才转向。建议的安全做法：发出信号，检查外侧，在允许处换道；离开环岛前，让车道内的车辆先行。",
  "Xe tải trắng chạy qua trước đầu xe máy ở mép vòng xuyến, ô tô đỏ chạy ngay sau xe tải nằm trong vùng bị thân xe che.":
    "白色卡车从停在环岛边缘的摩托车前面驶过，紧跟卡车的红色汽车位于被车身挡住的区域。",
  "Ô tô đỏ chạy sát sau xe tải, bạn đi xe máy chưa nhìn thấy.": "红色汽车紧跟在卡车后面，骑摩托车的你还没看见。",
  "Ô tô đỏ vòng qua đảo trồng cây rậm, xe máy từ nhánh dưới đang sắp vào vòng xuyến.": "红色汽车绕过树木茂密的中心岛，从下方支路来的摩托车准备进入环岛。",
  "Ô tô vừa vòng qua đám cây trên đảo thì xe máy cũng sắp vào vòng.": "汽车刚绕过岛上的树丛，摩托车也准备进入环岛。",
  "Ô tô xanh ở làn trong vòng xuyến bắt đầu chếch ra lối thoát, xe máy ở làn ngoài nằm trong vùng mù bên phải ô tô.":
    "环岛内侧车道的蓝色汽车开始斜向出口，外侧车道的摩托车位于汽车右侧盲区。",
  "Xe máy ở làn ngoài nằm trong điểm mù gương phải khi ô tô cắt ra.": "汽车切出时，外侧车道的摩托车正在右后视镜盲区里。",
};
export default dict;
