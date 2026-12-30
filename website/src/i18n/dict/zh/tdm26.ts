// Từ điển Thoát Điểm Mù – nhóm 26 (zh). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra.":
    "卡车驶出有高围墙的工厂大门，车头必须伸出后才能看清主路上行驶的摩托车，在出口形成冲突点。",
  "Tường rào cao ở cổng nhà máy che đường chính, tài xế xe tải phải nhô đầu xe ra mới thấy xe máy đang chạy. Người đi xe máy trên đường chính cũng không thấy xe tải sau tường. Xe tải cần giảm tốc trước cổng, dừng nhìn hai phía, có người cảnh giới khi cần và nhường xe đường chính.":
    "工厂大门的高围墙挡住主路，卡车司机必须让车头伸出，才能看见正在行驶的摩托车。主路上的骑车人也看不见墙后的卡车。卡车应在大门前减速，停下看清两边，需要时有人警戒，并让主路车辆先行。",
  "Xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính.": "卡车驶出工厂大门，没有检查主路上的车辆。",
  "Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "在大门前减速，越过围墙观察两边，需要时使用警戒人员，并让主路车辆先行。",
  "Bạn lái xe tải ra cổng nhà máy, không giảm tốc. Tường rào cao che kín đường chính ở cả hai phía. Đầu xe nhô ra khỏi tường thì bạn mới thấy xe máy đang chạy tới, hai bên phanh không kịp.":
    "你开卡车驶出工厂大门，没有减速。高围墙完全挡住主路两侧。车头伸出围墙后，你才看见正在驶来的摩托车，双方来不及刹车。",
  "Bạn giảm tốc và dừng ở cổng, nhường xe máy đang chạy trên đường chính. Bạn cho đầu xe nhích thật chậm tới sát mép đường, dừng lại nhìn hai phía. Đường trống, bạn mới rẽ phải ra.":
    "你减速，停在大门口，让主路上的摩托车先行。你把车头非常慢地移到路边，停下看两边。路空后才右转驶出。",
  "Lối ra cổng nhà máy có được coi là đường nhánh để áp dụng quy tắc nhường đường tại nơi giao nhau hay không còn chờ thầy cô, chuyên gia xác nhận.":
    "工厂大门出口是否视为支路，从而适用交叉路口让行规则，还需老师和专家确认。",
  "Xe tải ra khỏi cổng nhà máy có tường rào cao, đầu xe phải nhô ra mới nhìn rõ dòng xe máy đang chạy trên đường chính, tạo điểm xung đột tại cửa ra. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe tải ra cổng nhà máy không kiểm tra xe đi trên đường chính. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "卡车驶出有高围墙的工厂大门，车头必须伸出后才能看清主路上行驶的摩托车，在出口形成冲突点。危险的成因是工业区内的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“卡车驶出工厂大门，没有检查主路上的车辆”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe tải từ nhà máy ra cổng, xe máy ngoài đường bị tường che.": "从工厂大门出来的卡车；外面道路上的摩托车被墙挡住。",
  "Cổng khu công nghiệp xây tường kín, tiếp giáp đường có xe hai bánh.": "有实心围墙的工业区大门，紧邻两轮车行驶的道路。",
  "Xe tải ra cổng; xe máy đường chính; tường rào cổng.": "驶出大门的卡车；主路上的摩托车；大门围墙。",
  "Giả định: Cao vào giờ giao nhận hàng; xe tải cần nhô mũi để quan sát. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：交货时间车辆较多；卡车需要伸出车头观察。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở cổng phụ nếu được bố trí; biển tốc độ nội bộ nhà máy.":
    "可能适用的标志：如有设置，侧门用 W.208 或 R.122；工厂内部限速标志。",
  "Xe tải dài cần lùi/tiến nhiều nhịp; không nhô đầu xe vào đường đang chạy trước khi xác định khoảng trống an toàn. Phương án an toàn đề xuất: Giảm tốc trước cổng, quan sát hai phía qua tường rào, dùng người cảnh giới khi cần và nhường xe đường chính.":
    "长卡车需要多次倒车/前进；确认有安全空当前，不要把车头伸入车辆行驶的道路。建议的安全做法：在大门前减速，越过围墙观察两边，需要时使用警戒人员，并让主路车辆先行。",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp.":
    "载着高货物的叉车完全挡住前方视线；司机无法直接发现交叉通道上的行人。",
  "Kiện hàng cao trên càng xe nâng che hết tầm nhìn phía trước của người điều khiển. Người đi bộ ở lối giao cắt không được nhìn thấy dù đang ở ngay trước xe. Người đi bộ tránh xa lối xe nâng; người điều khiển cần đổi cách di chuyển hoặc nhờ người hướng dẫn khi hàng che tầm nhìn.":
    "叉车货叉上的高货物完全挡住操作员前方视线。即使行人就在车前，也不会被看见。行人应远离叉车通道；货物挡住视线时，操作员需要改变行驶方式或请人引导。",
  "Xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước.": "载着大型货物的叉车看不见前方，却仍向前行驶。",
  "Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "不要进入叉车通道；货物挡住视线时，操作员应调整行驶方式/请人引导，保证安全通道。",
  "Kiện hàng trên càng cao hơn tầm mắt người lái, che kín phía trước mà xe nâng vẫn chạy tiến. Bạn thấy xe nên tưởng người lái cũng thấy mình, bước vào lối xe nâng. Người lái không hề biết có người ngay trước kiện hàng.":
    "货叉上的货物高过司机视线，完全挡住前方，但叉车仍向前行驶。你看见它，以为司机也看得见你，就走进叉车通道。司机根本不知道货物前面有人。",
  "Vì hàng che phía trước, người lái cho xe chạy lùi thật chậm, quay đầu nhìn đường và có người hướng dẫn. Bạn đứng chờ ngoài lối xe nâng. Xe qua hẳn, người hướng dẫn vẫy tay, bạn nhìn hai bên rồi mới sang.":
    "由于货物挡住前方，司机让车非常慢地倒着走，回头看路，并有人引导。你站在叉车通道外等着。车完全过去，引导员挥手后，你看清两边才走过去。",
  "Quy tắc vận hành xe nâng và an toàn nơi làm việc: ngoài Luật Trật tự, an toàn giao thông đường bộ, cần chuyên gia đối chiếu.":
    "叉车操作和工作场所安全规则：不属于《道路交通秩序与安全法》，需要专家核对。",
  "Xe nâng chở kiện hàng cao chắn toàn bộ góc nhìn phía trước; người đi bộ trên lối giao cắt không được tài xế phát hiện trực tiếp. Cơ chế nguy hiểm là hàng hóa chắn tầm nhìn xe nâng: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe nâng chở kiện hàng lớn di chuyển tiến khi không thấy phía trước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "载着高货物的叉车完全挡住前方视线；司机无法直接发现交叉通道上的行人。危险的成因是货物遮挡叉车司机的视线：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“载着大型货物的叉车看不见前方，却仍向前行驶”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe nâng chở hàng cao che người ở lối đi bộ trong xưởng.": "载着高货物的叉车挡住车间人行通道上的人。",
  "Đường nội bộ kho xưởng có giao cắt giữa lối xe nâng và người đi bộ.": "仓库车间内部道路，叉车通道与人行通道相交。",
  "Xe nâng forklift; pallet hàng chất cao; công nhân đi bộ.": "叉车；高高堆放货物的托盘；步行工人。",
  "Giả định: Nhộn nhịp theo ca sản xuất, tốc độ xe nâng thấp nhưng tầm nhìn phía trước bị che kín. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：生产班次中繁忙，叉车速度低，但前方视线被完全挡住。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: Biển an toàn kho xưởng, vạch lối đi bộ và điểm dừng nội bộ.": "可能适用的标志：仓库车间安全标志、人行通道线和内部停止点。",
  "Khi kiện hàng che tầm nhìn trước, xe nâng phải áp dụng quy trình vận hành an toàn chuyên biệt; người đi bộ chỉ quan sát mô phỏng. Phương án an toàn đề xuất: Không đi vào lối xe nâng; người điều khiển điều chỉnh cách di chuyển/nhờ hướng dẫn khi tải che tầm nhìn, bảo đảm hành lang an toàn.":
    "货物挡住前方视线时，叉车必须采用专门的安全操作程序；行人只观看模拟。建议的安全做法：不要进入叉车通道；货物挡住视线时，操作员应调整行驶方式/请人引导，保证安全通道。",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn.":
    "下班后密集的摩托车流、工人班车和停放汽车，挡住从侧门汇入主路的车辆。",
  "Giờ tan ca, dòng xe máy dày, xe buýt công nhân và ô tô đỗ che xe đang ra từ cổng phụ nhà máy. Người bám đám đông nhập ra không nhìn hai phía và cũng không được xe trên đường lớn thấy. Giảm tốc, nhìn qua giữa dòng xe, giữ khoảng cách và theo điều tiết ở cổng.":
    "下班时，密集的摩托车流、工人班车和停放汽车挡住从工厂侧门出来的车。跟着人群汇入而不看两边的人，也不会被主路上的车辆看见。减速，从车流间观察，保持距离，并服从大门处的交通指挥。",
  "Xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía.": "下班的摩托车跟着人群从侧门汇入，没有看两边。",
  "Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "减速，从车流间观察，保持距离，遵守工厂大门处的车道/交通指挥。",
  "Giờ tan ca, bạn bám theo hai xe phía trước ra cổng phụ, không nhìn hai phía. Xe buýt công nhân và ô tô đỗ sát lề che xe đang chạy trên đường lớn. Bạn ôm cua rộng ra ngoài, gặp xe máy vừa vượt qua xe buýt.":
    "下班时，你跟着前面两辆车从侧门出来，没有看两边。工人班车和靠路边停放的汽车挡住主路上行驶的车辆。你转弯范围大，驶到外侧，遇到刚越过班车的摩托车。",
  "Bạn giảm tốc, giữ khoảng cách với xe trước và dừng theo hiệu của bảo vệ. Xe trên đường lớn qua rồi, bạn nhích ra chỗ nhìn được qua mũi xe buýt, nhìn hai phía rồi mới nhập vào, đi sát lề phải.":
    "你减速，与前车保持距离，按保安示意停下。主路车辆过去后，你慢慢移到能越过班车车头看见道路的地方，看清两边才汇入，紧靠右侧行驶。",
  "Dòng xe máy dày đặc sau giờ tan ca, xe buýt công nhân và ô tô đang đỗ che phương tiện từ cổng phụ nhập ra đường lớn. Cơ chế nguy hiểm là điểm mù khu công nghiệp: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy giờ tan ca bám đám đông nhập từ cổng phụ mà không nhìn hai phía. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "下班后密集的摩托车流、工人班车和停放汽车，挡住从侧门汇入主路的车辆。危险的成因是工业区内的盲区：交通参与者在到达冲突点之前，没有看清前方的对象或空间。需要避免的错误：“下班的摩托车跟着人群从侧门汇入，没有看两边”。发现得晚，观察、让行或停车的时间就会缩短。",
  "Xe máy và xe buýt công nhân chen dòng tại cổng phụ khi tan ca.": "下班时，摩托车和工人班车在侧门拥挤争行。",
  "Đường trước khu công nghiệp, hàng rào và xe buýt đỗ che cổng phụ.": "工业区门前的道路，围栏和停放的班车挡住侧门。",
  "Xe máy tan ca; xe buýt công nhân; ô tô đỗ; xe từ cổng phụ.": "下班的摩托车；工人班车；停放汽车；从侧门来的车。",
  "Giả định: Rất đông trong 15–30 phút sau tan ca, xung đột do các luồng nhập đồng thời. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "假定：下班后 15–30 分钟非常拥挤，多股车流同时汇入造成冲突。这是建议的教学情境，不是事故统计数据。",
  "Báo hiệu có thể phù hợp: W.208/R.122 ở nhánh nếu có; P.127 và biển tổ chức cổng nhà máy.":
    "可能适用的标志：如有，支路用 W.208/R.122；P.127 和工厂大门交通组织标志。",
  "Xe buýt cùng đám đông tạo vùng che liên tục; không đi theo xe trước không quan sát, giảm tốc trước cổng phụ và nhường xe theo quy tắc. Phương án an toàn đề xuất: Giảm tốc, quan sát giữa dòng phương tiện, giữ khoảng cách, tuân thủ làn/điều tiết ở cổng nhà máy.":
    "班车和人群形成连续遮挡；不要不观察就跟着前车走，在侧门前减速，按规则让行。建议的安全做法：减速，从车流间观察，保持距离，遵守工厂大门处的车道/交通指挥。",
  "Xe tải đang ra cổng nhà máy có tường rào cao, xe máy trên đường chính chạy tới ngay trước cổng.":
    "卡车正驶出有高围墙的工厂大门，主路上的摩托车正好行驶到大门前。",
  "Tường rào cao che đường chính, đầu xe nhô ra mới thấy xe máy.": "高围墙挡住主路，车头伸出后才看见摩托车。",
  "Xe nâng chở kiện hàng cao đang chạy tiến, công nhân đi bộ trên lối sang ngang nằm trong vùng người lái không nhìn thấy.":
    "载着高货物的叉车正向前行驶，在横过通道上步行的工人位于司机看不见的区域。",
  "Kiện hàng cao che kín người đi bộ ngay trước xe nâng.": "高货物完全挡住叉车正前方的行人。",
  "Xe máy ra cổng phụ nhà máy giờ tan ca, xe buýt công nhân đỗ sát lề che xe máy đang chạy tới trên đường lớn.":
    "下班时，摩托车驶出工厂侧门，紧靠路边停放的工人班车挡住主路上驶来的摩托车。",
  "Xe buýt đỗ che xe máy đang chạy trên đường lớn.": "停放的班车挡住主路上行驶的摩托车。",
};
export default dict;
