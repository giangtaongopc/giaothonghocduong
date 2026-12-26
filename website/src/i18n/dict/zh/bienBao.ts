// Từ điển Biển báo QCVN 41 (zh) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "禁止自行车",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    "为表示道路禁止自行车通行，设置P.110a号“禁止自行车”标志。该标志不禁止推行自行车的人。",
  "Cấm xe ba bánh loại không có động cơ": "禁止无动力三轮车",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    "为表示道路禁止三轮人力车、脚踏拖车等无动力三轮车通行，设置P.111d号“禁止无动力三轮车”标志。",
  "Cấm xe gắn máy": "禁止轻便摩托车",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    "为表示道路禁止轻便摩托车通行，设置P.111a号“禁止轻便摩托车”标志。该标志对自行车无效。",
  "Cấm xe máy": "禁止摩托车",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    "为表示道路禁止各类摩托车通行（依规定的优先车辆除外），设置P.104号“禁止摩托车”标志。该标志不禁止推行摩托车的人。",
  "Cấm xe ô tô": "禁止汽车",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    "为表示道路禁止各类机动车（包括带车厢的三轮摩托车）通行（两轮摩托车、轻便摩托车及依规定的优先车辆除外），设置P.103a号“禁止汽车”标志。",
  "Bến xe buýt": "公交车站",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".': "为指示公交车停靠供乘客上下车的地点，设置I.434a号“公交车站”标志。",
  "Cấm xe ô tô khách": "禁止客车",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    "为表示道路禁止载客汽车通行（依规定的优先车辆除外），设置P.107a号“禁止客车”标志。该标志不禁止公交车。",
  "Cấm xe ô tô tải": "禁止货车",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    "为表示道路禁止各类货车通行（依规定的优先车辆除外），设置P.106a号“禁止货车”标志。该标志对驶入设有P.106a号标志路段的拖拉机和专用机械同样有效。",
  "Cấm xe sơ-mi rơ-moóc": "禁止半挂车",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    "为表示道路禁止各类半挂车及牵引挂车的车辆通行（依规定的优先车辆除外，含半挂车形式或牵引挂车的），设置P.108a号“禁止半挂车”标志。",
  "Cấm xe ô tô và xe máy": "禁止汽车和摩托车",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    "为表示道路禁止各类机动车和摩托车通行（依规定的优先车辆除外），设置P.105号“禁止汽车和摩托车”标志。",
  "Cấm xe ô tô khách và xe ô tô tải": "禁止客车和货车",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    "为表示道路禁止载客汽车和各类货车（包括拖拉机和专用机械）通行（依规定的优先车辆除外），设置P.107号“禁止客车和货车”标志。",
  "Biển số {so} – {ten}": "标志{so} – {ten}",
  "Bắt đầu khu đông dân cư": "人口密集区开始",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư.":
    "该标志告知交通参与者须遵守人口密集区通行规定的范围。",
  "Cầu vượt qua đường cho người đi bộ": "人行天桥",
  'Để chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường, đặt biển số I.424(a,b) "Cầu vượt qua đường cho người đi bộ".':
    "为指引行人使用过街天桥，设置I.424(a,b)号标志“人行天桥”。",
  "Hết khu đông dân cư": "人口密集区结束",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư đã hết hiệu lực.":
    "该标志告知交通参与者，须遵守人口密集区通行规定的范围已经结束。",
  "Trẻ em": "注意儿童",
  "Gặp biển này, người tham gia giao thông phải đi chậm và thận trọng đề phòng khả năng xuất hiện và di chuyển bất ngờ của trẻ em trên mặt đường.":
    "遇到此标志，交通参与者必须慢行并小心，防范儿童突然出现在路面上并移动。",
  "Vị trí người đi bộ sang ngang": "人行横道位置",
  "Gặp biển này người tham gia giao thông phải điều khiển xe chạy chậm, chú ý quan sát, ưu tiên cho người đi bộ sang ngang.":
    "遇到此标志，交通参与者必须慢速行驶，注意观察，让行人优先横过。",
  "Đường một chiều": "单行道",
  "Đường cấm": "禁止通行",
  "Gia súc": "注意牲畜",
  'Để báo trước gần tới đoạn đường thường có gia súc thả rông hoặc lùa qua ngang đường, đường ở vùng đồng cỏ của nông trường chăn nuôi, vùng thảo nguyên ..., đặt biển số W.230 "Gia súc". Người tham gia giao thông có trách nhiệm đi chậm, quan sát và dừng lại bảo đảm cho gia súc có thể qua đường không bị nguy hiểm.':
    "为预告即将到达经常有牲畜散放或被驱赶横过道路的路段、畜牧场草场、草原地区的道路等，设置W.230号标志“注意牲畜”。交通参与者有责任慢行、观察并停车，确保牲畜能安全过路。",
  "Giao nhau với đường sắt không có rào chắn": "无栏木的铁路道口",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người điều khiển giao thông, đặt biển số W.211 "Giao nhau với đường sắt không có rào chắn".':
    "为预告即将到达无栏木、无人指挥交通的公路与铁路交叉处，设置W.211号标志“无栏木的铁路道口”。",
  "Đường người đi bộ cắt ngang": "行人横穿道路",
  "Gặp biển này các xe phải giảm tốc độ, nhường ưu tiên cho người đi bộ và chỉ được chạy xe khi không gây nguy hiểm cho người đi bộ.":
    "遇到此标志，车辆必须减速，让行人优先，只有在不危及行人时才可行驶。",
  "Cấm người đi bộ": "禁止行人通行",
  'Để báo đường cấm người đi bộ qua lại, đặt biển số P.112 "Cấm người đi bộ".': "为表示禁止行人往来的道路，设置P.112号标志“禁止行人通行”。",
  "Đường lồi lõm": "路面不平",
  '- Biển số W.221a "Đường lồi lõm" đặt trong trường hợp đường đang tốt, xe chạy nhanh lại đột ngột chuyển sang những đoạn lồi lõm, gập ghềnh, ổ gà, lượn sóng;':
    "- W.221a号标志“路面不平”设置在路况良好、车速较快的道路突然变为凹凸、崎岖、有坑洼、起伏路段的情况；",
  "Giao nhau có tín hiệu đèn": "有信号灯的交叉口",
  "Đường ngầm": "过水路面",
  'Để báo trước những vị trí có đường ngầm (đường tràn) phải đặt biển số W.216a "Đường ngầm". Đường ngầm là những đoạn đường vượt qua sông, suối, khe cạn mà nước có thể chảy tràn qua thường xuyên hoặc khi có lũ.':
    "为预告有过水路面（漫水路）的位置，必须设置W.216a号标志“过水路面”。过水路面是指跨越河流、溪流、干沟，水可能经常或在洪水时漫过的路段。",
  "Đường bị thu hẹp": "道路变窄",
  "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị thu hẹp phải nhường đường cho xe đi ngược chiều.":
    "在所有道路变窄的位置，交通参与者必须注意观察对向交通。在道路变窄一侧行驶的车辆必须让对向车辆先行。",
  "Cầu hẹp": "窄桥",
  'Để báo trước sắp đến cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    "为预告即将到达窄桥（车行道宽度小于或等于4.50米的桥），设置W.212号标志“窄桥”。通过这类桥时，驾驶人必须慢行、观察、互相礼让，并在桥两端停车等候。",
  "Bến phà": "渡口",
  'Để báo trước sắp đến bến phà, phải đặt biển số W.217 "Bến phà". Người tham gia giao thông phải tuân theo nội quy bến phà.':
    "为预告即将到达渡口，必须设置W.217号标志“渡口”。交通参与者必须遵守渡口规定。",
  "Đường trơn": "路滑",
  'Để báo trước sắp tới đoạn đường có thể xảy ra trơn trượt đặc biệt là khi thời tiết xấu, mưa phùn, đặt biển số W.222a báo hiệu "Đường trơn". Khi gặp biển này, tốc độ xe chạy phải giảm phù hợp và người tham gia giao thông phải thận trọng.':
    "为预告即将到达可能湿滑的路段，特别是在恶劣天气、毛毛雨时，设置W.222a号标志“路滑”。遇到此标志，车速必须适当降低，交通参与者必须谨慎。",
  "Đường ngầm có nguy cơ lũ quét": "有山洪风险的过水路面",
  "Trường hợp đường ngầm thường xuyên có lũ quét phải đặt biển số W.216b “Đường ngầm có nguy cơ lũ quét”.":
    "过水路面经常发生山洪时，必须设置W.216b号标志“有山洪风险的过水路面”。",
  "Đường người đi xe đạp cắt ngang": "自行车横穿道路",
  'Để báo trước là gần tới vị trí thường có người đi xe đạp từ những đường nhỏ cắt ngang qua hoặc từ đường dành cho xe đạp đi nhập vào đường ô tô, đặt biển số W.226 "Đường người đi xe đạp cắt ngang".':
    "为预告即将到达经常有骑自行车的人从小路横穿或从自行车道驶入汽车道的位置，设置W.226号标志“自行车横穿道路”。",
  "Giao nhau với đường sắt có rào chắn": "有栏木的铁路道口",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn (cần chắn hoặc giàn chắn), đặt biển số W.210 "Giao nhau với đường sắt có rào chắn".':
    "为预告即将到达有栏木（栏杆或栅门）的公路与铁路交叉处，设置W.210号标志“有栏木的铁路道口”。",
  "Đường giao nhau": "交叉路口",
  "Công trường": "施工",
  'Để báo trước gần tới đoạn đường đang tiến hành thi công sửa chữa, cải tạo, nâng cấp có người và máy móc đang làm việc trên mặt đường, đặt biển số W.227 báo hiệu "Công trường". Khi gặp biển báo này tốc độ xe chạy phải giảm cho thích hợp, không gây nguy hiểm cho người và máy móc trên đoạn đường đó.':
    "为预告即将到达正在施工维修、改造、升级，有人员和机械在路面上作业的路段，设置W.227号标志“施工”。遇到此标志，车速必须适当降低，不得危及该路段上的人员和机械。",
  "Đường dành cho người đi bộ": "行人专用道",
  'Để báo đường dành cho người đi bộ, đặt biển số R.305 "Đường dành cho người đi bộ". Các loại xe cơ giới và thô sơ (trừ xe đạp và xe lăn dành cho người khuyết tật), kể cả các xe được ưu tiên theo quy định không được phép đi vào trên đường đã đặt biển này, trừ trường hợp đi cắt ngang qua nhưng phải đảm bảo tuyệt đối an toàn cho người đi bộ.':
    "为表示行人专用道，设置R.305号标志“行人专用道”。各类机动车和非机动车（自行车和残疾人轮椅除外），包括按规定享有优先权的车辆，不得驶入设有此标志的道路，但横穿时除外，且必须绝对确保行人安全。",
  "Nơi giao nhau chạy theo vòng xuyến": "环岛行驶",
  "Biển có hiệu lực bắt buộc các loại xe muốn chuyển hướng phải chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "该标志强制要求需要转向的各类车辆沿箭头方向绕安全岛行驶。",
  "Hướng phải đi vòng chướng ngại vật": "按指示方向绕过障碍物",
  "Biển có hiệu lực bắt buộc các loại xe phải đi vòng chướng ngại vật theo hướng mũi tên chỉ.": "该标志强制要求各类车辆按箭头所示方向绕过障碍物。",
  "Cấm đi ngược chiều": "禁止驶入",
  'Để báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định, đặt biển số P.102 "Cấm đi ngược chiều". Người đi bộ được phép đi trên vỉa hè hoặc lề đường.':
    "为表示禁止各类车辆（机动车和非机动车）按标志所对方向驶入的道路（按规定享有优先权的车辆除外），设置P.102号标志“禁止驶入”。行人可以在人行道或路肩上行走。",
  "Dừng lại": "停车",
  "Biển có hiệu lực buộc các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định dừng lại trước biển hoặc trước vạch ngang đường và chỉ được phép đi khi thấy các tín hiệu (do người điều khiển giao thông hoặc đèn cờ) cho phép đi. Trong trường hợp trên đường không đặt tín hiệu đèn cờ, không có người điều khiển giao thông hoặc các tín hiệu đèn không bật sáng thì người tham gia giao thông chỉ được phép đi khi trên đường không còn nguy cơ mất an toàn giao thông.":
    "该标志强制机动车和非机动车（包括按规定享有优先权的车辆）在标志前或横向停车线前停车，只有看到（交通指挥人员或灯旗）允许通行的信号时才可通行。如道路上未设灯旗信号、无交通指挥人员或信号灯不亮，交通参与者只有在道路上不再有交通安全风险时才可通行。",
  "Bắt đầu đường ưu tiên": "优先道路开始",
  "Trên đoạn đường này, phương tiện được quyền ưu tiên đi qua nơi giao nhau không có điều khiển giao thông. Phương tiện trên đường khác nhập vào hay cắt ngang qua phải nhường đường (trừ các xe được quyền ưu tiên theo quy định).":
    "在此路段，车辆有权优先通过无交通指挥的交叉口。从其他道路汇入或横穿的车辆必须让行（按规定享有优先权的车辆除外）。",
  "Giao nhau với đường ưu tiên (đường chính)": "与优先道路（主路）交叉",
  "Giao nhau với đường không ưu tiên (đường nhánh)": "与非优先道路（支路）交叉",
  "Các xe đi trên đường có đặt biển số W.208 phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau (trừ các loại xe được quyền ưu tiên theo quy định).":
    "在设有W.208号标志的道路上行驶的车辆，通过交叉口时必须让优先道路上的车辆先行（按规定享有优先权的车辆除外）。",
  "Cấm dừng xe và đỗ xe": "禁止停车",
  "Giao nhau chạy theo vòng xuyến": "前方环岛",
  'Để báo trước nơi giao nhau có bố trí đảo an toàn ở giữa nút giao, các loại xe qua nút giao phải đi vòng xuyến quanh đảo an toàn theo chiều mũi tên, đặt biển số W.206 "Giao nhau chạy theo vòng xuyến".':
    "为预告交叉口中央设有安全岛、各类车辆须沿箭头方向绕安全岛环行通过，设置W.206号标志“前方环岛”。",
  "Hướng đi phải theo": "指定行驶方向",
  "- Biển số R.301a: các xe chỉ được đi thẳng;": "- R.301a号标志：车辆只准直行；",
  "Đá lở": "注意落石",
  "Gặp biển này, người tham gia giao thông phải chú ý; đặc biệt khi thời tiết xấu, hạn chế tầm nhìn, không dừng hay đỗ xe trong khu vực đá lở sau những trận mưa lớn.":
    "遇到此标志，交通参与者必须注意；特别是在恶劣天气、视线受限时，大雨过后不要在落石区域停车。",
  "- Biển số R.301d: các xe chỉ được rẽ phải;": "- R.301d号标志：车辆只准右转；",
  "Được ưu tiên qua đường hẹp": "窄路优先通行",
  "Hầm chui qua đường cho người đi bộ": "人行地道",
  'Để chỉ dẫn cho người đi bộ sử dụng hầm chui qua đường, đặt biển số I.424 (c,d) "Hầm chui qua đường cho người đi bộ".':
    "为指引行人使用地道过街，设置I.424(c,d)号标志“人行地道”。",
  "Chỗ ngoặt nguy hiểm": "危险弯道",
  "- Biển số W.201a chỗ ngoặt nguy hiểm vòng bên trái;": "- W.201a号标志：向左急弯；",
  "Dốc xuống nguy hiểm": "危险下坡",
  'Để báo trước sắp tới đoạn đường xuống dốc nguy hiểm, đặt biển số W.219 "Dốc xuống nguy hiểm".': "为预告即将到达危险下坡路段，设置W.219号标志“危险下坡”。",
  "- Biển số W.201b chỗ ngoặt nguy hiểm vòng bên phải.": "- W.201b号标志：向右急弯。",
  "Cấm rẽ trái": "禁止左转",
  "Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định.":
    "该标志禁止各类车辆（机动车和非机动车）向左或向右转弯，按规定享有优先权的车辆除外。",
  "Dốc lên nguy hiểm": "危险上坡",
  'Để báo trước sắp tới đoạn đường lên dốc nguy hiểm, đặt biển số W.220 "Dốc lên nguy hiểm".': "为预告即将到达危险上坡路段，设置W.220号标志“危险上坡”。",
  "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp": "窄路让对向机动车先行",
  "Biển có hiệu lực đối với các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định khi đi vào các đoạn đường hẹp có đặt biển số P.132 và trên hướng ngược lại đang có các loại xe cơ giới đi tới thì phải dừng lại ở vị trí thích hợp để nhường đường.":
    "该标志适用于机动车和非机动车（包括按规定享有优先权的车辆）：驶入设有P.132号标志的窄路段时，如对向有机动车驶来，必须在适当位置停车让行。",
  "Cấm đỗ xe": "禁止停放",
  "Biển báo hiệu có bến phà, bến khách ngang sông": "渡口、横江客运码头标志",
  "Báo “Phía trước có bến phà, bến khách ngang sông, phương tiện cần thận trọng”": "表示“前方有渡口、横江客运码头，船舶须谨慎”",
  "Được phép neo đậu": "允许锚泊",
  "Báo “Được phép neo đậu hoặc trú ẩn tránh bão lũ trong phạm vi vùng nước giới hạn bởi hiệu lực của biển báo hiệu, hoặc phạm vi giới hạn khu vực cảng bến”":
    "表示“在标志有效范围限定的水域内或港口码头区域范围内，允许锚泊或避风避洪”",
  "Báo hiệu chỉ điểm kết thúc một tình huống": "限制结束信号",
  "Báo điểm kết thúc của một quy định cấm hoặc quy định hạn chế": "表示某项禁止或限制规定的终点",
  "Cấm bơi lội": "禁止游泳",
  "“Cấm mọi hình thức bơi lội”": "“禁止任何形式的游泳”",
  "Cấm hoạt động thể thao": "禁止体育活动",
  "“Cấm mọi hoạt động thể thao hoặc giải trí”": "“禁止任何体育或娱乐活动”",
  "Báo hiệu hạn chế tạo sóng": "限制兴波信号",
  "Báo “Phải điều khiển phương tiện để hạn chế tạo sóng, không gây nguy hiểm cho các đối tượng khác”": "表示“必须操纵船舶限制兴波，不得危及他人”",
  "Báo hiệu cấm thả neo, cấm kéo rê neo, cáp hoặc xích": "禁止抛锚、禁止拖锚、拖缆或拖链",
  "Báo “Cấm mọi phương tiện thả neo, kéo rê neo, cáp hoặc xích trong phạm vi hiệu lực của báo hiệu” Không áp dụng với những di chuyển nhỏ tại nơi neo đậu hoặc ma nơ":
    "表示“在信号有效范围内禁止所有船舶抛锚、拖锚、拖缆或拖链”。不适用于锚泊处的小幅移动或操纵",
  "Báo hiệu cấm đỗ": "禁止停泊",
  "Báo “Cấm mọi phương tiện thả neo và cấm đỗ”": "表示“禁止所有船舶抛锚和停泊”",
  "Báo hiệu số {so} – {ten}": "信号{so}——{ten}",
};
export default dict;
