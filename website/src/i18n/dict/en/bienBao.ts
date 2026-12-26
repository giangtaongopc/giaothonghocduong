// Từ điển Biển báo QCVN 41 (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "No bicycles",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    'To indicate a road closed to bicycles, sign P.110a "No bicycles" is placed. The sign does not prohibit people walking their bicycles.',
  "Cấm xe ba bánh loại không có động cơ": "No non-motorised three-wheelers",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    'To indicate a road closed to non-motorised three-wheelers such as cyclos, pedal carts, etc., sign P.111d "No non-motorised three-wheelers" is placed.',
  "Cấm xe gắn máy": "No mopeds",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    'To indicate a road closed to mopeds, sign P.111a "No mopeds" is placed. The sign does not apply to bicycles.',
  "Cấm xe máy": "No motorcycles",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    'To indicate a road closed to all motorcycles, except priority vehicles as prescribed, sign P.104 "No motorcycles" is placed. The sign does not prohibit people walking their motorcycles.',
  "Cấm xe ô tô": "No cars",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    'To indicate a road closed to all motor vehicles, including three-wheeled motorcycles with a cargo box, except two-wheeled motorcycles, mopeds and priority vehicles as prescribed, sign P.103a "No cars" is placed.',
  "Bến xe buýt": "Bus stop",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".':
    'To show where buses stop for passengers to get on and off, sign I.434a "Bus stop" is placed.',
  "Cấm xe ô tô khách": "No coaches",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    "To indicate a road closed to passenger coaches, except priority vehicles as prescribed, sign P.107a “No coaches” is placed. This sign does not prohibit buses.",
  "Cấm xe ô tô tải": "No trucks",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    'To indicate a road closed to all trucks, except priority vehicles as prescribed, sign P.106a "No trucks" is placed. The prohibition also applies to tractors and special-purpose machines entering the section with sign P.106a.',
  "Cấm xe sơ-mi rơ-moóc": "No semi-trailers",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    'To indicate a road closed to all semi-trailer vehicles and vehicles towing trailers, except priority vehicles as prescribed (in semi-trailer form or towing a trailer), sign P.108a "No semi-trailers" is placed.',
  "Cấm xe ô tô và xe máy": "No cars or motorcycles",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    'To indicate a road closed to all motor vehicles and motorcycles, except priority vehicles as prescribed, sign P.105 "No cars or motorcycles" is placed.',
  "Cấm xe ô tô khách và xe ô tô tải": "No coaches or trucks",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    'To indicate a road closed to passenger coaches and all trucks, including tractors and special-purpose machines, except priority vehicles as prescribed, sign P.107 "No coaches or trucks" is placed.',
  "Biển số {so} – {ten}": "Sign {so} – {ten}",
  "Bắt đầu khu đông dân cư": "Start of built-up area",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư.":
    "The sign informs road users of the area where the traffic rules applying in built-up areas must be followed.",
  "Cầu vượt qua đường cho người đi bộ": "Pedestrian overpass",
  'Để chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường, đặt biển số I.424(a,b) "Cầu vượt qua đường cho người đi bộ".':
    'To guide pedestrians to use the overpass to cross the road, sign I.424(a,b) "Pedestrian overpass" is placed.',
  "Hết khu đông dân cư": "End of built-up area",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư đã hết hiệu lực.":
    "The sign informs road users that the area where built-up-area traffic rules apply has ended.",
  "Trẻ em": "Children",
  "Gặp biển này, người tham gia giao thông phải đi chậm và thận trọng đề phòng khả năng xuất hiện và di chuyển bất ngờ của trẻ em trên mặt đường.":
    "On meeting this sign, road users must slow down and be careful in case children suddenly appear and move on the road.",
  "Vị trí người đi bộ sang ngang": "Pedestrian crossing",
  "Gặp biển này người tham gia giao thông phải điều khiển xe chạy chậm, chú ý quan sát, ưu tiên cho người đi bộ sang ngang.":
    "On meeting this sign, road users must drive slowly, watch carefully and give priority to pedestrians crossing.",
  "Đường một chiều": "One-way road",
  "Đường cấm": "Road closed",
  "Gia súc": "Cattle",
  'Để báo trước gần tới đoạn đường thường có gia súc thả rông hoặc lùa qua ngang đường, đường ở vùng đồng cỏ của nông trường chăn nuôi, vùng thảo nguyên ..., đặt biển số W.230 "Gia súc". Người tham gia giao thông có trách nhiệm đi chậm, quan sát và dừng lại bảo đảm cho gia súc có thể qua đường không bị nguy hiểm.':
    'To warn of an approaching stretch where livestock often roam freely or are herded across the road, roads in livestock farm pastures, grasslands..., sign W.230 "Cattle" is placed. Road users are responsible for slowing down, watching and stopping so that the animals can cross the road without danger.',
  "Giao nhau với đường sắt không có rào chắn": "Level crossing without barriers",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người điều khiển giao thông, đặt biển số W.211 "Giao nhau với đường sắt không có rào chắn".':
    'To warn of an approaching crossing between road and railway without barriers and without a traffic controller, sign W.211 "Level crossing without barriers" is placed.',
  "Đường người đi bộ cắt ngang": "Pedestrians crossing the road",
  "Gặp biển này các xe phải giảm tốc độ, nhường ưu tiên cho người đi bộ và chỉ được chạy xe khi không gây nguy hiểm cho người đi bộ.":
    "On meeting this sign, vehicles must slow down, give priority to pedestrians and may only proceed when it causes no danger to pedestrians.",
  "Cấm người đi bộ": "No pedestrians",
  'Để báo đường cấm người đi bộ qua lại, đặt biển số P.112 "Cấm người đi bộ".':
    'To indicate a road where pedestrians are prohibited, sign P.112 "No pedestrians" is placed.',
  "Đường lồi lõm": "Uneven road",
  '- Biển số W.221a "Đường lồi lõm" đặt trong trường hợp đường đang tốt, xe chạy nhanh lại đột ngột chuyển sang những đoạn lồi lõm, gập ghềnh, ổ gà, lượn sóng;':
    '- Sign W.221a "Uneven road" is placed where a good road on which vehicles run fast suddenly turns into bumpy, rough, pot-holed or wavy stretches;',
  "Giao nhau có tín hiệu đèn": "Junction with traffic lights",
  "Đường ngầm": "Ford (submersible road)",
  'Để báo trước những vị trí có đường ngầm (đường tràn) phải đặt biển số W.216a "Đường ngầm". Đường ngầm là những đoạn đường vượt qua sông, suối, khe cạn mà nước có thể chảy tràn qua thường xuyên hoặc khi có lũ.':
    'To warn of places with a submersible road (ford), sign W.216a "Ford" must be placed. Submersible roads are stretches crossing rivers, streams or dry gullies over which water may flow regularly or during floods.',
  "Đường bị thu hẹp": "Road narrows",
  "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị thu hẹp phải nhường đường cho xe đi ngược chiều.":
    "At all places where the road narrows, road users must watch for oncoming traffic. Vehicles on the side where the road narrows must give way to oncoming vehicles.",
  "Cầu hẹp": "Narrow bridge",
  'Để báo trước sắp đến cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    'To warn of an approaching narrow bridge, i.e. one whose carriageway is 4.50 m wide or less, sign W.212 "Narrow bridge" is placed. When crossing such bridges, drivers must go slowly, watch, give way to each other and stop to wait at either end of the bridge.',
  "Bến phà": "Ferry landing",
  'Để báo trước sắp đến bến phà, phải đặt biển số W.217 "Bến phà". Người tham gia giao thông phải tuân theo nội quy bến phà.':
    'To warn of an approaching ferry landing, sign W.217 "Ferry landing" must be placed. Road users must follow the ferry landing rules.',
  "Đường trơn": "Slippery road",
  'Để báo trước sắp tới đoạn đường có thể xảy ra trơn trượt đặc biệt là khi thời tiết xấu, mưa phùn, đặt biển số W.222a báo hiệu "Đường trơn". Khi gặp biển này, tốc độ xe chạy phải giảm phù hợp và người tham gia giao thông phải thận trọng.':
    'To warn of an approaching stretch that may become slippery, especially in bad weather or drizzle, sign W.222a "Slippery road" is placed. On meeting this sign, vehicle speed must be reduced appropriately and road users must be careful.',
  "Đường ngầm có nguy cơ lũ quét": "Ford with flash-flood risk",
  "Trường hợp đường ngầm thường xuyên có lũ quét phải đặt biển số W.216b “Đường ngầm có nguy cơ lũ quét”.":
    "Where a submersible road is often hit by flash floods, sign W.216b “Ford with flash-flood risk” must be placed.",
  "Đường người đi xe đạp cắt ngang": "Cyclists crossing",
  'Để báo trước là gần tới vị trí thường có người đi xe đạp từ những đường nhỏ cắt ngang qua hoặc từ đường dành cho xe đạp đi nhập vào đường ô tô, đặt biển số W.226 "Đường người đi xe đạp cắt ngang".':
    'To warn of an approaching place where cyclists often cross from small roads or enter the motor road from a cycle path, sign W.226 "Cyclists crossing" is placed.',
  "Giao nhau với đường sắt có rào chắn": "Level crossing with barriers",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn (cần chắn hoặc giàn chắn), đặt biển số W.210 "Giao nhau với đường sắt có rào chắn".':
    'To warn of an approaching crossing between road and railway with barriers (boom or gate), sign W.210 "Level crossing with barriers" is placed.',
  "Đường giao nhau": "Junction",
  "Công trường": "Roadworks",
  'Để báo trước gần tới đoạn đường đang tiến hành thi công sửa chữa, cải tạo, nâng cấp có người và máy móc đang làm việc trên mặt đường, đặt biển số W.227 báo hiệu "Công trường". Khi gặp biển báo này tốc độ xe chạy phải giảm cho thích hợp, không gây nguy hiểm cho người và máy móc trên đoạn đường đó.':
    'To warn of an approaching stretch under repair, renovation or upgrading with people and machines working on the road, sign W.227 "Roadworks" is placed. On meeting this sign, vehicle speed must be reduced appropriately so as not to endanger people and machines on that stretch.',
  "Đường dành cho người đi bộ": "Pedestrian path",
  'Để báo đường dành cho người đi bộ, đặt biển số R.305 "Đường dành cho người đi bộ". Các loại xe cơ giới và thô sơ (trừ xe đạp và xe lăn dành cho người khuyết tật), kể cả các xe được ưu tiên theo quy định không được phép đi vào trên đường đã đặt biển này, trừ trường hợp đi cắt ngang qua nhưng phải đảm bảo tuyệt đối an toàn cho người đi bộ.':
    'To indicate a path for pedestrians, sign R.305 "Pedestrian path" is placed. Motor and non-motorised vehicles (except bicycles and wheelchairs for people with disabilities), including priority vehicles, may not enter a road with this sign, except to cross it while ensuring absolute safety for pedestrians.',
  "Nơi giao nhau chạy theo vòng xuyến": "Roundabout",
  "Biển có hiệu lực bắt buộc các loại xe muốn chuyển hướng phải chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "The sign requires all vehicles wishing to change direction to go around the traffic island in the direction of the arrow.",
  "Hướng phải đi vòng chướng ngại vật": "Pass obstacle on the indicated side",
  "Biển có hiệu lực bắt buộc các loại xe phải đi vòng chướng ngại vật theo hướng mũi tên chỉ.":
    "The sign requires all vehicles to go around the obstacle in the direction shown by the arrow.",
  "Cấm đi ngược chiều": "No entry",
  'Để báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định, đặt biển số P.102 "Cấm đi ngược chiều". Người đi bộ được phép đi trên vỉa hè hoặc lề đường.':
    'To indicate a road which vehicles (motor and non-motorised) may not enter in the direction the sign faces, except priority vehicles, sign P.102 "No entry" is placed. Pedestrians may walk on the pavement or road shoulder.',
  "Dừng lại": "Stop",
  "Biển có hiệu lực buộc các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định dừng lại trước biển hoặc trước vạch ngang đường và chỉ được phép đi khi thấy các tín hiệu (do người điều khiển giao thông hoặc đèn cờ) cho phép đi. Trong trường hợp trên đường không đặt tín hiệu đèn cờ, không có người điều khiển giao thông hoặc các tín hiệu đèn không bật sáng thì người tham gia giao thông chỉ được phép đi khi trên đường không còn nguy cơ mất an toàn giao thông.":
    "The sign requires motor and non-motorised vehicles, including priority vehicles, to stop before the sign or the stop line across the road and only proceed when signals (from a traffic controller or lights/flags) allow. Where there are no light or flag signals, no traffic controller, or the lights are not on, road users may only proceed when there is no longer any risk to traffic safety on the road.",
  "Bắt đầu đường ưu tiên": "Start of priority road",
  "Trên đoạn đường này, phương tiện được quyền ưu tiên đi qua nơi giao nhau không có điều khiển giao thông. Phương tiện trên đường khác nhập vào hay cắt ngang qua phải nhường đường (trừ các xe được quyền ưu tiên theo quy định).":
    "On this stretch, vehicles have priority through junctions without traffic control. Vehicles from other roads joining or crossing must give way (except vehicles with priority under the regulations).",
  "Giao nhau với đường ưu tiên (đường chính)": "Junction with a priority (main) road",
  "Giao nhau với đường không ưu tiên (đường nhánh)": "Junction with a non-priority (side) road",
  "Các xe đi trên đường có đặt biển số W.208 phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau (trừ các loại xe được quyền ưu tiên theo quy định).":
    "Vehicles on a road with sign W.208 must give way to vehicles on the priority road when passing through the junction (except vehicles with priority under the regulations).",
  "Cấm dừng xe và đỗ xe": "No stopping or parking",
  "Giao nhau chạy theo vòng xuyến": "Roundabout ahead",
  'Để báo trước nơi giao nhau có bố trí đảo an toàn ở giữa nút giao, các loại xe qua nút giao phải đi vòng xuyến quanh đảo an toàn theo chiều mũi tên, đặt biển số W.206 "Giao nhau chạy theo vòng xuyến".':
    'To warn of a junction with a traffic island in the middle, where all vehicles must go around the island in the direction of the arrows, sign W.206 "Roundabout ahead" is placed.',
  "Hướng đi phải theo": "Direction to be followed",
  "- Biển số R.301a: các xe chỉ được đi thẳng;": "- Sign R.301a: vehicles may only go straight ahead;",
  "Đá lở": "Falling rocks",
  "Gặp biển này, người tham gia giao thông phải chú ý; đặc biệt khi thời tiết xấu, hạn chế tầm nhìn, không dừng hay đỗ xe trong khu vực đá lở sau những trận mưa lớn.":
    "On meeting this sign, road users must take care, especially in bad weather with limited visibility; do not stop or park in the rockfall area after heavy rain.",
  "- Biển số R.301d: các xe chỉ được rẽ phải;": "- Sign R.301d: vehicles may only turn right;",
  "Được ưu tiên qua đường hẹp": "Priority over oncoming traffic on narrow road",
  "Hầm chui qua đường cho người đi bộ": "Pedestrian underpass",
  'Để chỉ dẫn cho người đi bộ sử dụng hầm chui qua đường, đặt biển số I.424 (c,d) "Hầm chui qua đường cho người đi bộ".':
    'To guide pedestrians to use the underpass to cross the road, sign I.424 (c,d) "Pedestrian underpass" is placed.',
  "Chỗ ngoặt nguy hiểm": "Dangerous bend",
  "- Biển số W.201a chỗ ngoặt nguy hiểm vòng bên trái;": "- Sign W.201a: dangerous bend to the left;",
  "Dốc xuống nguy hiểm": "Dangerous descent",
  'Để báo trước sắp tới đoạn đường xuống dốc nguy hiểm, đặt biển số W.219 "Dốc xuống nguy hiểm".':
    'To warn of an approaching dangerous downhill stretch, sign W.219 "Dangerous descent" is placed.',
  "- Biển số W.201b chỗ ngoặt nguy hiểm vòng bên phải.": "- Sign W.201b: dangerous bend to the right.",
  "Cấm rẽ trái": "No left turn",
  "Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định.":
    "The sign prohibits all vehicles (motor and non-motorised) from turning left or right, except priority vehicles under the regulations.",
  "Dốc lên nguy hiểm": "Dangerous ascent",
  'Để báo trước sắp tới đoạn đường lên dốc nguy hiểm, đặt biển số W.220 "Dốc lên nguy hiểm".':
    'To warn of an approaching dangerous uphill stretch, sign W.220 "Dangerous ascent" is placed.',
  "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp": "Give way to oncoming motor vehicles on narrow road",
  "Biển có hiệu lực đối với các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định khi đi vào các đoạn đường hẹp có đặt biển số P.132 và trên hướng ngược lại đang có các loại xe cơ giới đi tới thì phải dừng lại ở vị trí thích hợp để nhường đường.":
    "The sign applies to motor and non-motorised vehicles, including priority vehicles: when entering a narrow stretch with sign P.132 while motor vehicles are approaching from the opposite direction, they must stop at a suitable place to give way.",
  "Cấm đỗ xe": "No parking",
  "Biển báo hiệu có bến phà, bến khách ngang sông": "Ferry or river-crossing passenger landing sign",
  "Báo “Phía trước có bến phà, bến khách ngang sông, phương tiện cần thận trọng”":
    "Indicates “Ferry or river-crossing passenger landing ahead, vessels must be careful”",
  "Được phép neo đậu": "Anchoring permitted",
  "Báo “Được phép neo đậu hoặc trú ẩn tránh bão lũ trong phạm vi vùng nước giới hạn bởi hiệu lực của biển báo hiệu, hoặc phạm vi giới hạn khu vực cảng bến”":
    "Indicates “Anchoring or sheltering from storms and floods is permitted within the water area covered by the sign, or within the port or landing area”",
  "Báo hiệu chỉ điểm kết thúc một tình huống": "End-of-restriction signal",
  "Báo điểm kết thúc của một quy định cấm hoặc quy định hạn chế": "Indicates the end point of a prohibition or restriction",
  "Cấm bơi lội": "No swimming",
  "“Cấm mọi hình thức bơi lội”": "“All forms of swimming prohibited”",
  "Cấm hoạt động thể thao": "No sports activities",
  "“Cấm mọi hoạt động thể thao hoặc giải trí”": "“All sports or recreational activities prohibited”",
  "Báo hiệu hạn chế tạo sóng": "Avoid making waves",
  "Báo “Phải điều khiển phương tiện để hạn chế tạo sóng, không gây nguy hiểm cho các đối tượng khác”":
    "Indicates “Vessels must be operated so as to limit waves and not endanger others”",
  "Báo hiệu cấm thả neo, cấm kéo rê neo, cáp hoặc xích": "No anchoring, no dragging anchors, cables or chains",
  "Báo “Cấm mọi phương tiện thả neo, kéo rê neo, cáp hoặc xích trong phạm vi hiệu lực của báo hiệu” Không áp dụng với những di chuyển nhỏ tại nơi neo đậu hoặc ma nơ":
    "Indicates “All vessels are prohibited from anchoring or dragging anchors, cables or chains within the signal's range”. Does not apply to small movements at the anchorage or manoeuvring",
  "Báo hiệu cấm đỗ": "No mooring",
  "Báo “Cấm mọi phương tiện thả neo và cấm đỗ”": "Indicates “All vessels are prohibited from anchoring and mooring”",
  "Báo hiệu số {so} – {ten}": "Signal {so} – {ten}",
};
export default dict;
