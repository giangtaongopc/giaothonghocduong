// Từ điển Thoát Điểm Mù – nhóm 3 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước.":
    "摩托车停在高大的卡车正前方；卡车司机可能很难发现紧靠前保险杠的低矮车辆。",
  "Cabin xe tải rất cao, nên khoảng sát cản trước nằm dưới tầm mắt tài xế. Xe máy dừng ở đó gần như vô hình với người lái xe tải khi đèn chuyển xanh. Lùi về chỗ tài xế nhìn thấy qua kính hoặc gương thì xe tải biết có xe máy trước khi chạy.":
    "卡车驾驶室很高，紧靠前保险杠的地方低于司机的视线。绿灯亮起时，停在那里的摩托车对卡车司机来说几乎看不见。退到司机能透过车窗或后视镜看到的位置，卡车起步前就知道有摩托车。",
  "Đặt xe máy sát cản trước xe tải đang chờ đèn.": "把摩托车停在等灯卡车的前保险杠旁。",
  "Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "不要停在紧靠卡车车头的地方；停在司机能看见的位置，保持距离，等待正确的信号。",
  "Xe máy luồn lên đứng sát đầu xe tải; đèn xanh, xe máy chậm nổ máy, tài xế không thấy nên xe tải lăn bánh.":
    "摩托车钻到卡车车头前停下；绿灯亮了，摩托车起步慢，司机没看见，卡车就开动了。",
  "Xe máy dừng ở làn bên, lùi về sau ngang cửa cabin, nơi tài xế nhìn thấy qua gương, đợi xe tải đi rồi mới chạy.":
    "摩托车停在旁边车道，退到与驾驶室车门平齐、司机能从后视镜看到的位置，等卡车走后才出发。",
  "Khoản này là trách nhiệm của tài xế xe tải khi cho xe chạy. Trong các điều đã đối chiếu của Luật 36 chưa thấy khoản riêng cấm xe máy dừng sát đầu xe tải; đây là lời khuyên an toàn.":
    "此款是卡车司机起步时的责任。在已核对的第36号法律条文中，尚未发现单独禁止摩托车停在卡车车头前的条款；这是安全建议。",
  "Xe máy dừng ngay trước đầu xe tải cao; người lái xe tải có thể khó nhận biết phương tiện thấp sát cản trước. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đặt xe máy sát cản trước xe tải đang chờ đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "摩托车停在高大的卡车正前方；卡车司机可能很难发现紧靠前保险杠的低矮车辆。危险的成因是车辆前方的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“把摩托车停在等灯卡车的前保险杠旁”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy, xe đạp điện ở sát mũi xe tải hoặc xe buýt cao.": "紧靠卡车或高大公交车车头的摩托车、电动自行车。",
  "Ngã tư có đèn tín hiệu, các phương tiện xếp hàng chờ cùng chiều.": "有信号灯的路口，同向车辆排队等候。",
  "Xe tải thùng cao; một xe máy dừng ngay trước cản xe tải; các xe xếp hàng đèn đỏ.": "车身高的厢式卡车；停在卡车前保险杠前的摩托车；红灯前排队的车辆。",
  "Giả định: Mật độ đông vào giờ cao điểm, khoảng cách xếp hàng ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：高峰时段车多，排队间距短。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu và vạch dừng xe; biển P.127 nếu có, không tự đặt biển về điểm mù.":
    "可能适用的标志：信号灯和停止线；如有则用 P.127；不要自行设置关于盲区的标志。",
  "Điểm mù ngay trước mũi xe lớn khác điểm mù bên hông; xe máy không được dừng trong khoảng sát cản trước của xe tải. Phương án an toàn đề xuất: Không dừng ở khoảng sát đầu xe tải; ở vị trí tài xế có thể quan sát, giữ khoảng cách và chờ đúng tín hiệu.":
    "大型车辆车头正前方的盲区与侧面盲区不同；摩托车不能停在紧靠卡车前保险杠的范围内。建议的安全做法：不要停在紧靠卡车车头的地方；停在司机能看见的位置，保持距离，等待正确的信号。",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ.":
    "行人紧贴停着的公交车车头走过；公交车司机或其他车辆很难看到突然出现的行人。",
  "Xe buýt đang dừng che người đi bộ khỏi xe chạy ở làn bên, còn đầu xe cao che họ khỏi tài xế xe buýt. Băng ngay trước đầu xe, người đi bộ xuất hiện bất ngờ với cả hai xe. Chờ xe buýt đi hoặc ra điểm qua đường thông thoáng thì người đi bộ thấy xe và xe cũng thấy họ.":
    "停着的公交车让旁边车道的车辆看不到行人，高高的车头又让公交车司机看不到。紧贴车头横穿，行人对两辆车来说都是突然出现。等公交车开走，或到视线开阔的过街处，行人就能看见车，车也能看见行人。",
  "Băng qua ngay trước đầu xe buýt sau khi xuống xe.": "下车后紧贴公交车车头前横穿。",
  "Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "站在安全的等候处；不要紧贴公交车车头或车尾横穿；到合适的过街处，看清两边，安全时才过马路。",
  "Người đi bộ vòng trước đầu xe buýt sang đường ngay; ô tô làn trái bị thân xe buýt che, thấy người đó khi đã quá gần.":
    "行人绕过公交车车头马上过马路；左侧车道的汽车被公交车车身挡住视线，看到行人时已经太近。",
  "Người đi bộ đứng trên hè chờ xe buýt chạy đi, nhìn rõ hai phía, đợi ô tô qua rồi mới sang đường.":
    "行人站在人行道上等公交车开走，看清两边，等汽车过去后才过马路。",
  "Người đi bộ bước qua sát đầu xe buýt đang dừng; tài xế xe buýt hoặc xe khác khó quan sát người đi bộ xuất hiện bất ngờ. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: băng qua ngay trước đầu xe buýt sau khi xuống xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "行人紧贴停着的公交车车头走过；公交车司机或其他车辆很难看到突然出现的行人。危险的成因是车辆前方的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“下车后紧贴公交车车头前横穿”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ; xe buýt đưa đón và xe máy/ô tô đi qua.": "行人；接送乘客的公交车和经过的摩托车或汽车。",
  "Trước cổng trường hoặc điểm dừng xe buýt có lối đi bộ và làn xe kế bên.": "校门前或公交站，有步行通道，旁边是车道。",
  "Xe buýt dừng đón trả khách; người đi bộ đi sát phía trước; phương tiện ở làn bên.": "停下来上下客的公交车；紧贴车头前行走的行人；旁边车道的车辆。",
  "Giả định: Tan trường đông người và xe; lưu lượng thay đổi khi xe buýt vừa trả khách. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：放学时人车很多；公交车刚下客时车流会变化。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.225, W.224 và I.423 nếu có lối qua đường; biển bến xe buýt theo bố trí thật.":
    "可能适用的标志：如有过街处，用 W.225、W.224 和 I.423；公交站标志按实际布置。",
  "Trẻ sát mũi xe buýt có thể khuất đối với tài xế và xe ở làn khác; phải tách hành trình qua đường khỏi khu vực sát đầu xe buýt. Phương án an toàn đề xuất: Đứng ở nơi chờ an toàn; không băng sát đầu/đuôi xe buýt, đến điểm qua đường phù hợp, nhìn rõ hai phía và chỉ qua khi an toàn.":
    "紧靠公交车车头的孩子，司机和其他车道的车辆都可能看不见；过街路线必须远离紧靠车头的区域。建议的安全做法：站在安全的等候处；不要紧贴公交车车头或车尾横穿；到合适的过街处，看清两边，安全时才过马路。",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp.": "小孩站在或坐在 SUV 车头旁；高高的引擎盖形成无法直接看到的区域。",
  "Nắp ca-pô SUV cao che kín khoảng sát mũi xe, nên trẻ nhỏ đứng hay ngồi ở đó không hiện trong tầm nhìn của tài xế. Ngồi trong xe nhìn ra, phía trước trông như trống. Đưa trẻ ra xa và kiểm tra quanh đầu xe trước khi chạy thì không còn ai trong vùng khuất.":
    "SUV 的引擎盖很高，完全挡住紧靠车头的地方，站着或坐在那里的小孩不会出现在司机视线里。从车里往外看，前面好像是空的。把孩子带到远处，开车前检查车头周围，盲区里就不会有人。",
  "Để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát.": "让孩子在 SUV 车头旁玩耍，然后就开车出发。",
  "Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.": "把孩子带离车辆区域；司机出发前检查紧靠车头的整个区域。",
  "Tài xế lên xe, nhìn qua kính thấy sân trống và cho xe tiến; trẻ ngồi sát mũi xe nằm khuất dưới nắp ca-pô.":
    "司机上车，透过车窗看到院子是空的，就往前开；坐在车头旁的孩子被引擎盖挡住了。",
  "Tài xế đi một vòng quanh xe trước khi lên, thấy trẻ, đưa trẻ vào chỗ an toàn rồi mới cho xe chạy chậm.":
    "司机上车前绕车走一圈，看到孩子，把孩子带到安全的地方后才慢慢开车。",
  "Trẻ nhỏ đứng hoặc ngồi sát mũi xe SUV; nắp ca-pô cao tạo vùng không nhìn thấy trực tiếp. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: để trẻ đứng chơi sát mũi SUV rồi cho xe xuất phát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "小孩站在或坐在 SUV 车头旁；高高的引擎盖形成无法直接看到的区域。危险的成因是车辆前方的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“让孩子在 SUV 车头旁玩耍，然后就开车出发”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Trẻ đi bộ hoặc chơi gần ô tô SUV, bán tải; tài xế xe lớn là chủ thể quan sát.": "在 SUV 或皮卡附近走路或玩耍的孩子；应当观察的是大型车辆的司机。",
  "Sân gia đình, bãi xe trường học hoặc khu nhà ở có xe thân cao.": "家庭院子、学校停车场或有高车身车辆的住宅区。",
  "Một SUV hoặc bán tải chuẩn bị tiến; trẻ đứng sát cản trước; người lái trên ghế cao.": "准备向前开的 SUV 或皮卡；站在前保险杠旁的孩子；坐在高座椅上的司机。",
  "Giả định: Lưu lượng phương tiện gần bằng không, nhưng nguy cơ do bố trí không gian và chiều cao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：几乎没有车流，但空间布置和高度差造成危险。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Không yêu cầu biển đường bộ; có thể có cảnh báo nội bộ khu vui chơi hoặc bãi xe.":
    "可能适用的标志：不要求道路标志；游乐区或停车场可能有内部警示。",
  "Nắp ca-pô cao che khu vực sát đầu xe; kiểm tra quanh xe trước khi khởi hành, quản lý trẻ ở khu vực tách biệt đường xe. Phương án an toàn đề xuất: Đưa trẻ ra khỏi khu vực xe; tài xế kiểm tra toàn bộ vùng sát đầu xe trước khi khởi hành.":
    "高高的引擎盖挡住紧靠车头的区域；出发前检查车辆四周，让孩子待在与车道分开的区域。建议的安全做法：把孩子带离车辆区域；司机出发前检查紧靠车头的整个区域。",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế.":
    "有人在准备出发的卡车车头前弯腰捡东西，位置低于司机的直接视线。",
  "Người cúi nhặt đồ trước đầu xe tải ở thấp hơn tầm mắt tài xế. Từ cabin cao, tài xế thấy mặt đường phía trước trống và cho xe chạy. Ra hiệu cho tài xế, lùi ra xa và chờ xe đứng yên rồi mới lấy đồ thì tài xế luôn biết có người trước xe.":
    "在卡车车头前弯腰捡东西的人比司机的视线低。从高高的驾驶室看，前方路面是空的，司机就开车了。向司机示意，退到远处，等车停稳后再捡，司机就始终知道车前有人。",
  "Cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy.": "在准备开动的卡车车头旁弯腰捡东西。",
  "Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "车辆即将移动时不要靠近车头；告诉司机停车，确认车辆停稳后再捡东西。",
  "Người đi bộ chui ra trước đầu xe tải cúi nhặt đồ; tài xế nhìn gương, thấy đường trống và cho xe chạy.":
    "行人钻到卡车车头前弯腰捡东西；司机看后视镜，见路是空的就开车了。",
  "Người đi bộ đứng trên hè, ra hiệu và đợi xe tải đi hẳn rồi mới nhặt đồ.": "行人站在人行道上示意，等卡车完全开走后才捡东西。",
  "Khoản về quan sát là trách nhiệm của tài xế xe tải.": "关于观察的条款是卡车司机的责任。",
  "Một người cúi xuống nhặt vật rơi trước đầu xe tải chuẩn bị xuất phát, nằm dưới đường nhìn trực tiếp của tài xế. Cơ chế nguy hiểm là điểm mù phía trước phương tiện: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cúi nhặt đồ sát đầu xe tải đang chuẩn bị chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "有人在准备出发的卡车车头前弯腰捡东西，位置低于司机的直接视线。危险的成因是车辆前方的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在准备开动的卡车车头旁弯腰捡东西”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Người đi bộ cúi người trước xe tải; tài xế xe tải hoặc container.": "在卡车前弯腰的行人；卡车或集装箱卡车的司机。",
  "Khu bốc hàng, điểm giao nhận, phố có xe tải đỗ chuẩn bị xuất phát.": "装卸区、交货点，或有停放卡车准备出发的街道。",
  "Xe tải đang đứng yên; người cúi nhặt vật sát đầu xe; tài xế lên cabin.": "静止的卡车；在车头旁弯腰捡东西的人；正上驾驶室的司机。",
  "Giả định: Lưu lượng thưa tại kho nhưng người đi bộ xuất hiện gần đầu xe; khu phố có thể đông. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：仓库里车流少，但行人出现在车头附近；街道上可能人车较多。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển nội quy kho hoặc vùng cấm đi bộ nếu có; không suy diễn có biển đường bộ.":
    "可能适用的标志：如有，仓库规定或禁止步行区域标牌；不要推断有道路标志。",
  "Khi người cúi thấp, vùng mù trước đầu xe lớn tăng lên; phải bảo đảm trước xe hoàn toàn trống trước khi cho xe chuyển bánh. Phương án an toàn đề xuất: Không tiếp cận đầu xe khi xe sắp di chuyển; báo người lái dừng và lấy đồ sau khi đã bảo đảm xe đứng yên.":
    "人弯腰放低后，更容易落入大型车辆车头前的盲区；车辆开动前必须确认车前完全没有人。建议的安全做法：车辆即将移动时不要靠近车头；告诉司机停车，确认车辆停稳后再捡东西。",
  "Xe máy đỏ nằm trong vòng đỏ ngay trước đầu xe tải trắng tại vạch dừng của giao lộ.": "路口停止线处，白色卡车车头正前方的红圈里有一辆红色摩托车。",
  "Cabin xe tải cao khiến tài xế khó thấy xe máy vừa chen sát ngay trước mũi.": "卡车驾驶室很高，司机很难看到刚挤到车头前的摩托车。",
  "Người vừa xuống xe đi ra trước xe buýt vàng, trong làn có ô tô xanh đang đi lên.": "刚下车的人从黄色公交车前走出，走进有蓝色汽车驶来的车道。",
  "Xe buýt đang dừng che người đi bộ khỏi tầm nhìn của ô tô vượt ở làn bên.": "停着的公交车让旁边车道超车的汽车看不到行人。",
  "Một trẻ nhỏ ở trong vòng đỏ ngay trước mũi chiếc SUV xám đang ở trong sân.": "院子里，灰色 SUV 车头正前方的红圈里有一个小孩。",
  "Nắp ca-pô cao che phần sân sát mũi xe, đúng chỗ trẻ đang đứng.": "高高的引擎盖挡住了紧靠车头的院子地面，孩子正站在那里。",
  "Người áo xanh và một hộp nhỏ nằm trong vòng đỏ ngay trước cabin xe tải trắng.": "穿蓝衣服的人和一个小盒子在白色卡车驾驶室正前方的红圈里。",
  "Chiếc cabin cao làm tài xế khó nhìn thấy người ở sát cản trước.": "高高的驾驶室让司机很难看到紧靠前保险杠的人。",
};
export default dict;
