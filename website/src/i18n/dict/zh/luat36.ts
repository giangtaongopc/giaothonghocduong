// Từ điển Luật 36/2024/QH15 (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Xe thô sơ bao gồm:": "非机动车包括：",
  "a) Xe đạp là xe có ít nhất hai bánh và vận hành do sức người thông qua bàn đạp hoặc tay quay;":
    "a) 自行车是至少有两个车轮、通过脚踏或手摇由人力驱动的车辆；",
  "Người điều khiển xe đạp, xe đạp máy chỉ được chở một người, trừ trường hợp chở thêm một trẻ em dưới 07 tuổi thì được chở tối đa hai người.":
    "自行车、助力自行车驾驶人只准搭载一人，但另搭载一名7岁以下儿童的，最多可搭载两人。",
  "b) Xe đạp máy, gồm cả xe đạp điện, là xe đạp có trợ lực từ động cơ, nguồn động lực từ động cơ bị ngắt khi người lái xe dừng đạp hoặc khi xe đạt tới tốc độ 25 km/h;":
    "b) 助力自行车（包括电动自行车）是带有电机助力的自行车，骑行人停止踩踏或车速达到25 km/h时电机动力被切断；",
  "Người điều khiển, người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "助力自行车的驾驶人和乘坐人必须佩戴符合国家技术规范的头盔，并按规定系好扣带。",
  "c) Xe xích lô;": "c) 三轮人力车（cyclo）；",
  "Xe cơ giới bao gồm:": "机动车包括：",
  "g) Xe gắn máy là xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, có vận tốc thiết kế không lớn hơn 50 km/h; nếu động cơ dẫn động là động cơ nhiệt thì dung tích làm việc hoặc dung tích tương đương không lớn hơn 50 cm3; nếu động cơ dẫn động là động cơ điện thì công suất của động cơ không lớn hơn 04 kW; xe gắn máy không bao gồm xe đạp máy;":
    "g) 轻便摩托车是由发动机驱动、设计制造用于道路行驶的两轮或三轮车辆，设计时速不超过50 km/h；以热力发动机驱动的，工作容积或等效容积不超过50 cm3；以电动机驱动的，电机功率不超过4 kW；轻便摩托车不包括助力自行车；",
  "Người lái xe, người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "两轮摩托车、三轮摩托车、轻便摩托车的驾驶人和乘坐人必须佩戴符合国家技术规范的头盔，并按规定系好扣带。",
  "e) Xe mô tô gồm: xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, trừ xe gắn máy; đối với xe ba bánh thì khối lượng bản thân không lớn hơn 400 kg;":
    "e) 摩托车包括：由发动机驱动、设计制造用于道路行驶的两轮或三轮车辆，轻便摩托车除外；三轮车的自重不超过400 kg；",
  "a) Xe ô tô gồm: xe có từ bốn bánh trở lên chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, không chạy trên đường ray, dùng để chở người, hàng hóa, kéo rơ moóc, kéo sơ mi rơ moóc hoặc được kết cấu để thực hiện chức năng, công dụng đặc biệt, có thể được nối với đường dây dẫn điện; xe ba bánh có khối lượng bản thân lớn hơn 400 kg; xe ô tô không bao gồm xe chở người bốn bánh có gắn động cơ và xe chở hàng bốn bánh có gắn động cơ;":
    "a) 汽车包括：由发动机驱动、设计制造用于道路行驶、不在轨道上运行的四轮及以上车辆，用于载人、载货、牵引挂车、牵引半挂车或具有特殊功能、用途的结构，可连接电线；自重超过400 kg的三轮车；汽车不包括装有发动机的四轮载人车和装有发动机的四轮载货车；",
  "c) Sơ mi rơ moóc là xe không có động cơ để di chuyển, được thiết kế, sản xuất để hoạt động trên đường bộ; được kéo bởi xe ô tô đầu kéo và có một phần đáng kể khối lượng toàn bộ đặt lên xe ô tô đầu kéo;":
    "c) 半挂车是没有自身行驶动力、设计制造用于道路行驶的车辆；由牵引车牵引，其总质量的相当一部分作用于牵引车上；",
  "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.":
    "优先车辆包括：消防救援警察的消防车及被调动执行灭火任务的其他力量的消防车；执行紧急任务的军队、公安和检察机关车辆；由交通警察车辆引导的车队；执行急救任务的救护车；执行任务的护堤车；依法执行救援、救助、应对自然灾害、疫情任务或在紧急状态下执行任务的车辆；送葬车队。",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:":
    "本条第2款a、b、c、d点规定的优先车辆必须依法配备优先信号。优先信号灯的颜色规定如下：",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) 消防救援警察的消防车及被调动执行灭火任务的其他力量的消防车、执行紧急任务的军队车辆、正在执行急救任务的救护车使用红色闪烁灯；",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "优先车辆发出信号时，道路交通参与者和车辆必须减速，靠道路右侧边缘行驶或停车让行；收费站在任何情况下都必须优先让优先车辆通过，不得阻碍。",
  "b) Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) 执行紧急任务的公安、检察机关车辆和引导的交通警察车辆使用蓝红色闪烁灯；",
  "Người lái xe mô tô hai bánh, xe gắn máy chỉ được chở một người, trừ những trường hợp sau thì được chở tối đa hai người:":
    "两轮摩托车、轻便摩托车驾驶人只准搭载一人，但下列情形最多可搭载两人：",
  "c) Trẻ em dưới 12 tuổi;": "c) 12岁以下儿童；",
  "Xe cơ giới, xe máy chuyên dùng tham gia giao thông đường bộ phải đáp ứng các điều kiện sau đây:": "参加道路交通的机动车、专用机械必须满足下列条件：",
  "a) Được cấp chứng nhận đăng ký xe và gắn biển số xe theo quy định của pháp luật;": "a) 依法取得车辆登记证并安装号牌；",
  "Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:": "驾驶人、专用机械操作人的年龄规定如下：",
  "a) Người đủ 16 tuổi trở lên được điều khiển xe gắn máy;": "a) 年满16岁者可以驾驶轻便摩托车；",
  "b) Người đủ 18 tuổi trở lên được cấp giấy phép lái xe hạng A1, A, B1, B, C1, được cấp chứng chỉ bồi dưỡng kiến thức pháp luật về giao thông đường bộ để điều khiển xe máy chuyên dùng tham gia giao thông đường bộ;":
    "b) 年满18岁者可以取得A1、A、B1、B、C1类驾驶证，以及为驾驶专用机械参加道路交通而取得道路交通法律知识培训证书；",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}款",
  "điểm {x}": "第{x}点",
  "Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}": "《道路交通秩序与安全法》36/2024/QH15 – {ref}",
};
export default dict;
