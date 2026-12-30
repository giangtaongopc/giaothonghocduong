// Từ điển Thoát Điểm Mù – nhóm 11 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau.":
    "骑车人从路边汇入车流，但家长人群和停放的车辆挡住了看向后方的视线。",
  "Đám đông phụ huynh và xe đỗ ở điểm đón che hướng nhìn ra phía sau và dòng xe đang chạy. Người rời lề lúc đó không thấy xe đang tới, và xe đó cũng không thấy họ giữa đám đông. Dừng lại quan sát, nhường người đi bộ và chỉ nhập dòng khi có khoảng trống.":
    "接送点的家长人群和停放车辆挡住了看向后方和行驶车流的视线。这时离开路边的人看不见驶来的车，那辆车也看不见人群中的他们。停下来观察，让行人先走，有空隙时才汇入车流。",
  "Xe máy rời điểm đón lúc đám đông đang che tầm nhìn.": "人群挡住视线时，骑摩托车离开接送点。",
  "Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "停车观察，让行人和行驶中的车辆先行；只有出现安全空隙时才汇入车流。",
  "Giờ tan học, phụ huynh đứng chờ kín vỉa hè trước cổng trường. Bạn bật xi nhan rồi cho xe xuống đường luôn mà không nhìn phía sau. Đám đông sau lưng che mất xe máy đang tới, người đi xe đó cũng không thấy bạn. Hai bên thấy nhau thì đã quá gần.":
    "放学时，家长在校门前的人行道上站满等候。你打转向灯后不看后方就直接驶下路面。身后的人群挡住了驶来的摩托车，那位骑车人也看不见你。双方看见时已经太近。",
  "Bạn chờ hai mẹ con đi ngang trước đầu xe, bật xi nhan rồi nhích ra thật chậm tới chỗ nhìn được phía sau đám đông thì dừng. Quay đầu nhìn, thấy xe máy đang tới, bạn chờ xe đó qua hẳn mới nhập vào dòng xe.":
    "你等一对母子从车头前走过，打转向灯，非常慢地移到能越过人群看清后方的地方停下。转头看到摩托车驶来，你等它完全过去才汇入车流。",
  "Người lái xe máy từ lề đường nhập vào dòng xe, nhưng đám đông phụ huynh và xe đang đỗ che hướng quan sát phía sau. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy rời điểm đón lúc đám đông đang che tầm nhìn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "骑车人从路边汇入车流，但家长人群和停放的车辆挡住了看向后方的视线。危险的成因是人多的地方视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“人群挡住视线时，骑摩托车离开接送点”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy phụ huynh từ điểm đón nhập dòng xe; đám đông che tầm nhìn.": "从接送点汇入车流的家长摩托车；人群挡住视线。",
  "Lề đường trước trường có phụ huynh chờ, xe đỗ và xe đi qua.": "学校前的路边，有等候的家长、停放的车辆和经过的车辆。",
  "Xe máy đang đỗ muốn chạy ra; phụ huynh/người đi bộ; xe cùng chiều phía sau.": "想驶出的停放摩托车；家长/行人；后方同向车辆。",
  "Giả định: Rất đông vào giờ tan học, xe người đi bộ di chuyển hỗn hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：放学时人非常多，车辆和行人混在一起移动。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.225, P.127 hoặc biển tổ chức khu vực trường nếu thực địa có.":
    "可能适用的标志：现场如有，则为 W.225、P.127 或学校区域的组织标志。",
  "Đám đông là màn che di động, khác tường xe cố định; phải chờ hành lang trống, nhìn phía sau trước khi nhập làn. Phương án an toàn đề xuất: Dừng quan sát, nhường người đi bộ và xe đang lưu thông; chỉ nhập dòng xe khi có khoảng trống an toàn.":
    "人群是会移动的遮挡，不同于固定的车墙；要等通道空出，看清后方再进入车道。建议的安全做法：停车观察，让行人和行驶中的车辆先行；只有出现安全空隙时才汇入车流。",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường.":
    "售货推车或市场摊位挡住矮小的行人；驶来的车辆来不及看到孩子过街。",
  "Xe đẩy hàng và sạp chợ che kín trẻ nhỏ đang chuẩn bị băng đường. Người đi xe qua chợ không thấy trẻ, và trẻ cũng không thấy xe sau xe hàng. Đi thật chậm, nhìn cả hai bên xe hàng thì có thể dừng ngay khi trẻ xuất hiện.":
    "货物推车和市场摊位完全挡住准备过街的小孩。骑车穿过市场的人看不见孩子，孩子也看不见推车后的车。非常慢地行驶，看推车两侧，孩子出现时就能马上停下。",
  "Đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát.": "在市场经过可能挡住小孩的推车时，不控制速度。",
  "Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "把速度降到很低，观察前方和推车两侧；让行人先走，孩子出现时马上停车。",
  "Bạn chạy ≈ 30 km/h qua chợ, đi sát xe đẩy hàng. Em nhỏ đứng khuất ngay trước xe đẩy bỗng chạy sang với mẹ. Xe đẩy cao hơn người đó nên bạn không hề thấy người đó, tới lúc người đó ló ra thì phanh không kịp.":
    "你以 ≈ 30 km/h 穿过市场，紧贴推车行驶。站在推车前面被挡住的小孩突然跑向妈妈。推车比孩子高，你完全没看见，等孩子露出来时已来不及刹车。",
  "Vào chợ, bạn giảm còn ≈ 8 km/h, đi cách xa xe đẩy hàng và nhìn cả hai bên. Em nhỏ chạy ra từ sau xe đẩy, bạn dừng lại kịp, chờ người đó sang hẳn với mẹ rồi mới đi tiếp.":
    "进入市场，你减到 ≈ 8 km/h，远离推车并看两侧。小孩从推车后跑出来，你及时停下，等孩子完全走到妈妈身边后才继续走。",
  "Xe đẩy bán hàng hoặc sạp chợ chắn người đi bộ thấp bé; xe đang tới không kịp thấy trẻ băng đường. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đẩy xe hàng khuất trẻ nhỏ tại chợ với tốc độ không kiểm soát. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "售货推车或市场摊位挡住矮小的行人；驶来的车辆来不及看到孩子过街。危险的成因是人多的地方视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“在市场经过可能挡住小孩的推车时，不控制速度”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy/xe đạp gần chợ; trẻ em đi bộ xuất hiện sau xe đẩy.": "市场附近的摩托车/自行车；从推车后出现的步行孩子。",
  "Đường ven chợ, sạp hàng lấn sát lòng đường, lối ngang nhỏ.": "市场旁的道路，摊位紧挨路面，有小的横向通道。",
  "Xe đẩy bán hàng cao; trẻ nhỏ từ sau sạp; xe máy đi ngang.": "高大的售货推车；从摊位后出现的小孩；横向经过的摩托车。",
  "Giả định: Đông vào buổi sáng họp chợ, người đi bộ đổi hướng liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：早市时人多，行人不断改变方向。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.224 nếu có vị trí qua đường; biển khu vực chợ/tốc độ theo thực tế.":
    "可能适用的标志：如有过街位置用 W.224；市场区域/限速标志按实际情况。",
  "Hàng trên xe đẩy che cơ thể trẻ; tốc độ người đi bộ bất ngờ, nên giảm tốc từ trước khi tới sạp hàng khuất. Phương án an toàn đề xuất: Giảm tốc rất thấp, quan sát phía trước và hai bên xe hàng; nhường người đi bộ, dừng ngay khi có trẻ xuất hiện.":
    "推车上的货物挡住孩子的身体；行人的速度难以预料，所以在到达遮挡视线的摊位前就要减速。建议的安全做法：把速度降到很低，观察前方和推车两侧；让行人先走，孩子出现时马上停车。",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn.":
    "学生骑自行车从停车棚门口经过一排停放的车辆驶出；左右视线被其他车辆挡住，汇入车道时有碰撞危险。",
  "Hàng xe đỗ ở cổng bãi trường che tầm nhìn trái phải ra đường. Người đạp xe ra không thấy xe trên đường chính, và xe đó cũng không thấy xe đạp đang ra. Dừng ở mép đường, nhìn hai hướng từ chỗ không bị che rồi nhường xe đường chính.":
    "学校停车处门口的一排停放车辆挡住了看向道路左右的视线。骑车出来的人看不见主路上的车，那辆车也看不见正驶出的自行车。停在路边，从不被遮挡的位置看两边，让主路车辆先行。",
  "Xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che.": "从学校停车处门口骑自行车冲上主路，却被停放车辆挡住。",
  "Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "进入道路前停下，从不被遮挡的位置看两边；让主路上的车辆先行。",
  "Tan học, bạn đạp xe từ bãi giữ xe ra đường mà không dừng lại. Hàng ô tô đỗ sát lề che kín phía bên trái: bạn không thấy xe máy đang tới, người đi xe máy cũng không thấy bạn. Bạn vừa ló ra thì hai xe đã sát nhau.":
    "放学时，你骑车从停车棚出来上路，没有停下。靠边停放的一排汽车完全挡住左侧：你看不见驶来的摩托车，骑摩托车的人也看不见你。你刚露出来，两车就已经很近。",
  "Tới mép vỉa hè bạn dừng lại. Hàng ô tô đỗ còn che bên trái nên bạn nhích đầu xe từ từ tới chỗ nhìn rõ cả hai phía, thấy xe máy đang tới thì nhường. Xe máy qua hẳn, bạn mới ra đường và rẽ sát lề bên phải.":
    "到人行道边缘你停下。那排停放的汽车仍挡住左侧，你把车头慢慢移到能看清两边的地方，见摩托车驶来就让行。摩托车完全过去后，你才上路并靠右边转弯。",
  "Học sinh đạp xe từ cổng bãi giữ xe qua hàng xe đỗ; tầm nhìn trái phải bị xe khác che nên nguy cơ va chạm khi nhập làn. Cơ chế nguy hiểm là che khuất tại nơi đông người: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe đạp từ cổng bãi trường lao ra đường chính bị xe đỗ che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "学生骑自行车从停车棚门口经过一排停放的车辆驶出；左右视线被其他车辆挡住，汇入车道时有碰撞危险。危险的成因是人多的地方视线受阻：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“从学校停车处门口骑自行车冲上主路，却被停放车辆挡住”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Học sinh đi xe đạp/xe đạp điện từ bãi xe trường ra đường chính.": "从学校停车处驶上主路的骑自行车/电动自行车的学生。",
  "Cổng trường và lối bãi giữ xe, hai bên có hàng xe đang đỗ.": "校门和停车处通道，两侧有停放的车辆。",
  "Xe đạp học sinh; xe máy/ô tô ngoài đường; hàng xe đỗ che trái phải.": "学生的自行车；道路上的摩托车/汽车；挡住左右两侧的一排停放车辆。",
  "Giả định: Đông vào giờ tan trường, học sinh xuất phát gần như cùng lúc. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：放学时人多，学生几乎同时出发。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.225 gần trường; biển nhường đường hoặc R.122 nếu có tổ chức tại cổng.":
    "可能适用的标志：学校附近用 W.225；门口如有设置，则用让行标志或 R.122。",
  "Dừng trước mép đường để nhìn cả hai phía, không lao từ bãi xe qua hàng xe đỗ và nhập vào dòng đang chạy. Phương án an toàn đề xuất: Dừng trước khi nhập đường, nhìn hai hướng từ chỗ không bị che khuất; nhường xe trên đường chính.":
    "在路边前停下看两侧，不要从停车处越过一排停放车辆冲出，汇入行驶的车流。建议的安全做法：进入道路前停下，从不被遮挡的位置看两边；让主路上的车辆先行。",
  "Hai xe máy đang tiến sát nhau cạnh cổng trường, nơi phụ huynh và xe đỗ dọc vỉa hè.": "校门旁，两辆摩托车正互相靠近，家长和停放车辆排在人行道旁。",
  "Đám đông ở điểm đón che hướng nhìn từ lề đường về phía xe đang tới.": "接送点的人群挡住了从路边看向来车的视线。",
  "Một em nhỏ hiện ra cạnh xe đẩy nhiều màu ở bên phải, nhìn từ tay lái xe máy trong chợ.": "市场中，从摩托车车把的视角，看到右侧彩色推车旁出现一个小孩。",
  "Xe đẩy cao che em nhỏ cho đến khi em bước ra lối xe máy đang đi.": "高大的推车挡住了小孩，直到孩子走到摩托车行驶的路线上。",
  "Học sinh đạp xe tới mép cổng trường trong lúc xe máy chạy qua cạnh hai ô tô đỗ sát lề.": "学生骑自行车到校门边缘时，摩托车正从两辆靠边停放的汽车旁驶过。",
  "Hàng xe đỗ ngay cạnh cổng làm học sinh khó nhìn xe máy trên đường chính.": "紧靠校门停放的一排车辆，让学生很难看到主路上的摩托车。",
};
export default dict;
