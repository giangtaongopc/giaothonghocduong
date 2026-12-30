// Từ điển Luật 36/2024/QH15 (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Đọc cả {ref} trong văn bản luật": "Read the whole {ref} in the law text",
  "Xe thô sơ bao gồm:": "Non-motorised vehicles include:",
  "a) Xe đạp là xe có ít nhất hai bánh và vận hành do sức người thông qua bàn đạp hoặc tay quay;":
    "a) A bicycle is a vehicle with at least two wheels operated by human power through pedals or a hand crank;",
  "Người điều khiển xe đạp, xe đạp máy chỉ được chở một người, trừ trường hợp chở thêm một trẻ em dưới 07 tuổi thì được chở tối đa hai người.":
    "A rider of a bicycle or motor-assisted bicycle may carry only one person, except when also carrying a child under 7 years old, in which case at most two persons may be carried.",
  "b) Xe đạp máy, gồm cả xe đạp điện, là xe đạp có trợ lực từ động cơ, nguồn động lực từ động cơ bị ngắt khi người lái xe dừng đạp hoặc khi xe đạt tới tốc độ 25 km/h;":
    "b) A motor-assisted bicycle, including an electric bicycle, is a bicycle with power assistance from a motor; the motor's power is cut off when the rider stops pedalling or when the vehicle reaches 25 km/h;",
  "Người điều khiển, người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "The rider and passenger of a motor-assisted bicycle must wear helmets meeting the national technical regulation and fasten the straps properly.",
  "c) Xe xích lô;": "c) Cyclo (pedal rickshaw);",
  "Xe cơ giới bao gồm:": "Motor vehicles include:",
  "g) Xe gắn máy là xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, có vận tốc thiết kế không lớn hơn 50 km/h; nếu động cơ dẫn động là động cơ nhiệt thì dung tích làm việc hoặc dung tích tương đương không lớn hơn 50 cm3; nếu động cơ dẫn động là động cơ điện thì công suất của động cơ không lớn hơn 04 kW; xe gắn máy không bao gồm xe đạp máy;":
    "g) A moped is a two- or three-wheeled motor-driven vehicle designed and manufactured for road use, with a design speed not exceeding 50 km/h; if driven by a heat engine, its working or equivalent displacement does not exceed 50 cm3; if driven by an electric motor, the motor power does not exceed 4 kW; mopeds do not include motor-assisted bicycles;",
  "Người lái xe, người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "Riders and passengers of two-wheeled motorcycles, three-wheeled motorcycles and mopeds must wear helmets meeting the national technical regulation and fasten the straps properly.",
  "e) Xe mô tô gồm: xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, trừ xe gắn máy; đối với xe ba bánh thì khối lượng bản thân không lớn hơn 400 kg;":
    "e) Motorcycles include two- or three-wheeled motor-driven vehicles designed and manufactured for road use, other than mopeds; for three-wheeled vehicles, the kerb weight does not exceed 400 kg;",
  "a) Xe ô tô gồm: xe có từ bốn bánh trở lên chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, không chạy trên đường ray, dùng để chở người, hàng hóa, kéo rơ moóc, kéo sơ mi rơ moóc hoặc được kết cấu để thực hiện chức năng, công dụng đặc biệt, có thể được nối với đường dây dẫn điện; xe ba bánh có khối lượng bản thân lớn hơn 400 kg; xe ô tô không bao gồm xe chở người bốn bánh có gắn động cơ và xe chở hàng bốn bánh có gắn động cơ;":
    "a) Cars (automobiles) include: motor-driven vehicles with four or more wheels, designed and manufactured for road use, not running on rails, used to carry people or goods, tow trailers or semi-trailers, or built to perform special functions, possibly connected to power lines; three-wheeled vehicles with a kerb weight over 400 kg; cars do not include four-wheeled motorised passenger vehicles and four-wheeled motorised goods vehicles;",
  "c) Sơ mi rơ moóc là xe không có động cơ để di chuyển, được thiết kế, sản xuất để hoạt động trên đường bộ; được kéo bởi xe ô tô đầu kéo và có một phần đáng kể khối lượng toàn bộ đặt lên xe ô tô đầu kéo;":
    "c) A semi-trailer is a vehicle without its own engine for movement, designed and manufactured for road use; it is towed by a tractor unit and a significant part of its total mass rests on the tractor unit;",
  "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.":
    "Priority vehicles include fire engines of the Fire Prevention, Firefighting and Rescue Police and fire engines of other forces mobilised for firefighting; vehicles of the military, police and procuracy on emergency duty; convoys led by a traffic police vehicle; ambulances on emergency duty; dyke-protection vehicles on duty; vehicles on rescue duty, responding to natural disasters or epidemics, or on duty in a state of emergency as prescribed by law; funeral processions.",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:":
    "The priority vehicles specified in points a, b, c and d of clause 2 of this Article must have priority signals as prescribed by law. The colours of priority light signals are prescribed as follows:",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) Fire engines of the Fire Prevention, Firefighting and Rescue Police and fire engines of other forces mobilised for firefighting, and ambulances on emergency duty have flashing red lights;",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "When a priority vehicle gives its signal, road users and vehicles must slow down, keep close to the right-hand edge of the road or stop to give way; toll stations must let priority vehicles through in all situations and must not obstruct them.",
  "b) Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) Police, military and procuracy vehicles on emergency duty and traffic police escort vehicles have flashing blue and red lights;",
  "Người lái xe mô tô hai bánh, xe gắn máy chỉ được chở một người, trừ những trường hợp sau thì được chở tối đa hai người:":
    "A rider of a two-wheeled motorcycle or moped may carry only one person, except in the following cases, where at most two persons may be carried:",
  "c) Trẻ em dưới 12 tuổi;": "c) Children under 12 years old;",
  "Xe cơ giới, xe máy chuyên dùng tham gia giao thông đường bộ phải đáp ứng các điều kiện sau đây:":
    "Motor vehicles and special-purpose machines participating in road traffic must meet the following conditions:",
  "a) Được cấp chứng nhận đăng ký xe và gắn biển số xe theo quy định của pháp luật;":
    "a) Have a vehicle registration certificate and number plates as prescribed by law;",
  "Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:":
    "The ages of drivers and operators of special-purpose machines are prescribed as follows:",
  "a) Người đủ 16 tuổi trở lên được điều khiển xe gắn máy;": "a) Persons aged 16 or older may ride mopeds;",
  "b) Người đủ 18 tuổi trở lên được cấp giấy phép lái xe hạng A1, A, B1, B, C1, được cấp chứng chỉ bồi dưỡng kiến thức pháp luật về giao thông đường bộ để điều khiển xe máy chuyên dùng tham gia giao thông đường bộ;":
    "b) Persons aged 18 or older may be issued driving licences of classes A1, A, B1, B and C1, and certificates of road traffic law training to operate special-purpose machines in road traffic;",
  "Điều {n}": "Article {n}",
  "điều {n}": "article {n}",
  "khoản {n}": "clause {n}",
  "điểm {x}": "point {x}",
  "Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}": "Law on Road Traffic Order and Safety 36/2024/QH15 – {ref}",
  "Người đi bộ phải tuân thủ các quy định sau đây:": "Pedestrians must comply with the following regulations:",
  "a) Phải đi trên vỉa hè, lề đường, đường dành riêng cho người đi bộ; trường hợp đường không có vỉa hè, lề đường, đường dành riêng cho người đi bộ thì người đi bộ phải đi sát mép đường bên phải theo chiều đi của mình;":
    "a) Must walk on the pavement, road shoulder or path reserved for pedestrians; where the road has no pavement, shoulder or pedestrian path, pedestrians must walk close to the right edge of the road in their direction of travel;",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:":
    "Persons operating vehicles in road traffic must observe, reduce speed or stop to ensure safety in the following cases:",
  "c) Chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế;": "c) Changing direction or where visibility is limited;",
  "e) Khu vực có trường học, bệnh viện, bến xe, công trình công cộng tập trung đông người, khu vực đông dân cư, chợ, khu vực đang thi công trên đường bộ, hiện trường vụ tai nạn giao thông đường bộ;":
    "e) Areas with schools, hospitals, bus stations, crowded public facilities, densely populated areas, markets, areas under construction on the road, scenes of road traffic accidents;",
  "Không được thả vật nuôi trên đường bộ.": "Domestic animals must not be let loose on the road.",
  "g) Có vật nuôi đi trên đường hoặc chăn thả ở ven đường;": "g) Where animals are on the road or grazing at the roadside;",
  "b) Có báo hiệu cảnh báo nguy hiểm hoặc có chướng ngại vật trên đường;": "b) Where there are danger warning signs or obstacles on the road;",
  "đ) Nơi cầu, cống hẹp, đập tràn, đường ngầm, hầm chui, hầm đường bộ;":
    "dd) At narrow bridges and culverts, spillways, submersible roads, underpasses, road tunnels;",
  "Khi có hiệu lệnh của nhân viên gác chắn, đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "When the crossing keeper gives an order, the red light flashes, the bell rings, or the road barrier is moving or closed, road users must stop on the right side of their road, before the stop line.",
  "Khi tới đường ngang không có người gác, chắn đường bộ, chuông, đèn tín hiệu, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe và quan sát hai phía, khi không có phương tiện giao thông đường sắt tới mới được đi qua.":
    "On reaching a level crossing without a keeper, barrier, bell or signal light, road users must stop on the right side of their road before the stop line and look both ways, and may only cross when no railway vehicle is approaching.",
  "Người điều khiển xe thô sơ chỉ được cho xe đi hàng một, nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định; khi tham gia giao thông đường bộ trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.":
    "Riders of non-motorised vehicles may only ride in single file; where there is a lane for non-motorised vehicles they must use that lane; when on the road between 18:00 and 06:00 the next day they must use lights or have signals at the front and rear of the vehicle.",
  "c) Không được vượt qua dải phân cách, đu, bám vào phương tiện giao thông đường bộ đang di chuyển; khi mang, vác vật cồng kềnh phải bảo đảm an toàn và không gây trở ngại cho người và phương tiện tham gia giao thông đường bộ.":
    "c) Must not climb over the median strip, or hang on to or cling to moving road vehicles; when carrying bulky objects, must ensure safety and not obstruct people and vehicles in road traffic.",
  "Tín hiệu đèn giao thông có 03 màu, gồm: màu xanh, màu vàng, màu đỏ; có hiển thị thời gian hoặc không hiển thị thời gian. Người tham gia giao thông đường bộ phải chấp hành như sau:":
    "Traffic lights have 3 colours: green, yellow and red; with or without a time display. Road users must comply as follows:",
  "c) Tín hiệu đèn màu đỏ là cấm đi.": "c) A red light means no going.",
  "b) Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng; trường hợp đang đi trên vạch dừng hoặc đã đi qua vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp; trường hợp tín hiệu đèn màu vàng nhấp nháy, người điều khiển phương tiện tham gia giao thông đường bộ được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác;":
    "b) On a yellow light, stop before the stop line; if already on or past the stop line when the light turns yellow, continue; when the yellow light flashes, drivers may go but must observe, slow down or stop to give way to pedestrians and wheelchairs of people with disabilities crossing the road, or to other vehicles;",
  "b) Chỉ được qua đường ở những nơi có đèn tín hiệu, có vạch kẻ đường hoặc có cầu vượt, hầm dành cho người đi bộ và phải tuân thủ tín hiệu chỉ dẫn, báo hiệu đường bộ. Trường hợp không có đèn tín hiệu, vạch kẻ đường, cầu vượt, hầm dành cho người đi bộ thì phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn, khi qua đường phải có tín hiệu bằng tay;":
    "b) May only cross the road where there are traffic lights, road markings, or pedestrian overpasses or underpasses, and must follow the guiding signals and road signs. Where there are no traffic lights, road markings, overpasses or underpasses, must watch approaching vehicles, cross only when it is safe, and give a hand signal when crossing;",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "At junctions signed as roundabouts, give way to vehicles coming from the left.",
  "Tại nơi đường giao nhau không có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên phải;":
    "At junctions not signed as roundabouts, give way to vehicles coming from the right;",
  "i) Điểm dừng xe, đỗ xe trên đường bộ có khách đang lên, xuống xe;": "i) At stopping or parking points on the road where passengers are getting on or off;",
  "a) Tại nơi có vạch kẻ đường hoặc báo hiệu khác dành cho người đi bộ hoặc tại nơi mà người đi bộ, xe lăn của người khuyết tật đang qua đường;":
    "a) Where there are road markings or other signals for pedestrians, or where pedestrians or wheelchairs of people with disabilities are crossing the road;",
  "d) Nơi đường bộ giao nhau cùng mức với đường bộ, đường bộ giao nhau cùng mức với đường sắt; đường hẹp, đường vòng, đường quanh co, đường đèo, dốc;":
    "d) At level junctions of roads with roads, level crossings of roads with railways; on narrow roads, bends, winding roads, mountain passes, slopes;",
  "m) Điều kiện trời mưa, gió, sương, khói, bụi, mặt đường trơn trượt, lầy lội, có nhiều đất đá, vật liệu rơi vãi ảnh hưởng đến an toàn giao thông đường bộ;":
    "m) In rain, wind, fog, smoke or dust, or when the road surface is slippery, muddy, or has a lot of soil, rocks or spilled materials affecting road traffic safety;",
  "Khi đến bến phà, cầu phao, các xe phải xếp hàng theo quy định, không làm cản trở giao thông.":
    "On arriving at a ferry landing or pontoon bridge, vehicles must queue as required and not obstruct traffic.",
  "Khi qua phà, phải chấp hành quy định sau đây:": "When crossing by ferry, the following regulations must be observed:",
  "a) Khi xe xuống phà, đang ở trên phà và khi lên bến, mọi người không được ở trên xe, trừ người lái xe, người điều khiển xe máy chuyên dùng, trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh;":
    "a) When vehicles board the ferry, while on the ferry and when landing, nobody may stay on the vehicle, except drivers, operators of special-use machines, children, pregnant women, elderly or frail people, people with disabilities and sick people;",
  "b) Khi xuống phà, xe cơ giới, xe máy chuyên dùng xuống trước, xe thô sơ, người đi bộ xuống sau; khi lên bến, người đi bộ lên trước, các phương tiện giao thông đường bộ lên sau theo hướng dẫn của người điều khiển giao thông.":
    "b) When boarding the ferry, motor vehicles and special-use machines go on first, non-motorised vehicles and pedestrians after; when landing, pedestrians get off first, road vehicles after, following the instructions of the traffic controller.",
  "Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "Priority vehicles have the right to go before other vehicles when passing through an intersection, from whichever direction they come, in the following order of priority from top to bottom:",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;":
    "a) Fire engines of the Fire Prevention, Firefighting and Rescue Police and fire engines of other forces mobilised for firefighting;",
  "b) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;":
    "b) Vehicles of the military, police and procuracy on emergency missions; convoys led by a Traffic Police vehicle;",
  "c) Xe cứu thương đi làm nhiệm vụ cấp cứu;": "c) Ambulances on emergency calls;",
  "d) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;":
    "d) Dyke-protection vehicles on duty; vehicles on rescue missions or dealing with natural disasters or epidemics, or vehicles on duty in a state of emergency as prescribed by law;",
  "đ) Đoàn xe tang.": "đ) Funeral processions.",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này không bị hạn chế tốc độ; được phép đi không phụ thuộc vào tín hiệu đèn giao thông, đi vào đường ngược chiều, các đường khác có thể đi được; riêng đối với đường cao tốc, chỉ được đi ngược chiều trên làn dừng xe khẩn cấp; phải tuân theo hiệu lệnh của người điều khiển giao thông, biển báo hiệu tạm thời.":
    "Priority vehicles specified in points a, b, c and d of clause 2 of this Article are not subject to speed limits; they may go regardless of traffic lights, enter roads against the flow of traffic and use other passable roads; on expressways they may only travel against the flow in the emergency stopping lane; they must obey the signals of traffic controllers and temporary signs.",
  "Tại nơi đường giao nhau giữa đường không ưu tiên với đường ưu tiên hoặc giữa đường nhánh với đường chính thì xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới;":
    "At an intersection between a non-priority road and a priority road, or between a minor road and a main road, vehicles coming from the non-priority or minor road must give way to vehicles on the priority or main road coming from any direction;",
  "Khi chuyển hướng, người lái xe, người điều khiển xe máy chuyên dùng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều và chỉ chuyển hướng khi không gây trở ngại hoặc nguy hiểm cho người, phương tiện khác.":
    "When changing direction, drivers and operators of special-purpose machines must give way to pedestrians, non-motorised vehicles and oncoming vehicles, and may only change direction when this does not obstruct or endanger other people or vehicles.",
  "Hiệu lệnh của người điều khiển giao thông được quy định như sau:": "The signals of traffic controllers are as follows:",
  "a) Tay bên phải giơ thẳng đứng để báo hiệu cho người tham gia giao thông đường bộ ở tất cả các hướng phải dừng lại;":
    "a) Right arm raised straight up: road users in all directions must stop;",
  "b) Hai tay hoặc một tay dang ngang để báo hiệu cho người tham gia giao thông đường bộ ở phía trước và ở phía sau người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía bên phải và bên trái người điều khiển giao thông được đi;":
    "b) Both arms or one arm held out sideways: road users in front of and behind the traffic controller must stop; road users to the controller's right and left may go;",
  "c) Tay bên phải giơ về phía trước để báo hiệu cho người tham gia giao thông đường bộ ở phía sau và bên phải người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía trước người điều khiển giao thông được rẽ phải; người tham gia giao thông đường bộ ở phía bên trái người điều khiển giao thông được đi tất cả các hướng; người đi bộ qua đường phải đi sau lưng người điều khiển giao thông.":
    "c) Right arm held out forward: road users behind and to the right of the traffic controller must stop; road users in front of the controller may turn right; road users to the controller's left may go in all directions; pedestrians crossing must pass behind the controller.",
  "Trên một chiều đường có vạch kẻ phân làn đường, xe thô sơ phải đi trên làn đường bên phải trong cùng, xe cơ giới, xe máy chuyên dùng đi trên làn đường bên trái.":
    "On a one-way carriageway with lane-dividing markings, non-motorised vehicles must travel in the rightmost lane; motor vehicles and special-purpose machines travel in the lanes to the left.",
  "Người tham gia giao thông đường bộ phải đi bên phải theo chiều đi của mình, đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ và các quy tắc giao thông đường bộ khác.":
    "Road users must keep to the right in their direction of travel, use the correct lane and the designated part of the road, and obey road signs and signals and other road traffic rules.",
  "Trên đường có nhiều làn đường cho xe đi cùng chiều được phân biệt bằng vạch kẻ phân làn đường, người điều khiển phương tiện tham gia giao thông đường bộ phải cho xe đi trong một làn đường và chỉ được chuyển làn đường ở những nơi cho phép; mỗi lần chuyển làn đường chỉ được phép chuyển sang một làn đường liền kề; khi chuyển làn đường phải có tín hiệu báo trước; phải quan sát bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên mới được chuyển làn.":
    "On roads with several lanes in the same direction separated by lane-dividing markings, drivers and riders must keep their vehicle within one lane and may change lanes only where permitted; each lane change may only be into one adjacent lane; a signal must be given in advance when changing lanes; and they must look and ensure a safe distance from vehicles in front, behind and on both sides before changing lanes.",
  "Khi vượt các xe phải vượt bên trái; trường hợp khi xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái hoặc khi xe chuyên dùng đang làm việc trên đường mà không thể vượt bên trái thì được vượt về bên phải.":
    "When overtaking, vehicles must overtake on the left; where the vehicle ahead is signalling a left turn or is turning left, or a special-purpose vehicle is working on the road and it is not possible to overtake on the left, overtaking on the right is permitted.",
  "Trước khi chuyển hướng, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, bảo đảm khoảng cách an toàn với xe phía sau, giảm tốc độ và có tín hiệu báo hướng rẽ hoặc có tín hiệu bằng tay theo hướng rẽ đối với xe thô sơ không có đèn báo hướng rẽ, chuyển dần sang làn gần nhất với hướng rẽ. Tín hiệu báo hướng rẽ hoặc tín hiệu bằng tay phải sử dụng liên tục trong quá trình chuyển hướng. Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "Before changing direction, the operator of a vehicle in road traffic must look, keep a safe distance from the vehicle behind, slow down and give a turn signal, or a hand signal in the direction of the turn for non-motorised vehicles without turn indicators, and move gradually into the lane closest to the direction of the turn. The turn signal or hand signal must be used continuously while changing direction. Direction may only be changed when it is safe and does not obstruct other people and vehicles.",
  "Không được vượt xe trong trường hợp sau đây:": "Overtaking is prohibited in the following cases:",
  "g) Khi gặp xe ưu tiên;": "g) When meeting a priority vehicle;",
  "Khi lùi xe, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi xe khi bảo đảm an toàn.":
    "When reversing, drivers and riders must look on both sides and behind the vehicle, give a reversing signal and only reverse when it is safe.",
  "Không được lùi xe ở đường một chiều, khu vực cấm dừng, trên phần đường dành cho người đi bộ qua đường, nơi đường bộ giao nhau, đường bộ giao nhau cùng mức với đường sắt, nơi tầm nhìn bị che khuất, trong hầm đường bộ, trên đường cao tốc.":
    "Reversing is prohibited on one-way roads, in no-stopping areas, on pedestrian crossings, at road junctions, at level crossings with railways, where visibility is obstructed, in road tunnels and on expressways.",
  "k) Gặp xe vận chuyển hàng siêu trường, siêu trọng, hàng hóa nguy hiểm; đoàn người đi bộ;":
    "k) When meeting vehicles carrying oversized or overweight goods or dangerous goods; or groups of pedestrians;",
  "Xe ô tô vận chuyển hàng hoá nguy hiểm phải dán biểu trưng nhận diện hàng hóa nguy hiểm; lắp đèn, tín hiệu cảnh báo.":
    "Cars transporting dangerous goods must display the identification symbol for dangerous goods and be fitted with warning lights and signals.",
  "Xe ô tô kinh doanh vận tải chở trẻ em mầm non, học sinh phải đáp ứng các yêu cầu sau đây:":
    "Commercial transport cars carrying preschool children and pupils must meet the following requirements:",
  "a) Bảo đảm các điều kiện quy định tại khoản 1 và khoản 2 Điều 35 của Luật này; có thiết bị ghi nhận hình ảnh trẻ em mầm non, học sinh và thiết bị có chức năng cảnh báo, chống bỏ quên trẻ em trên xe; có niên hạn sử dụng không quá 20 năm; có màu sơn theo quy định của Chính phủ;":
    "a) Meet the conditions in clauses 1 and 2 of Article 35 of this Law; have a device that records images of the preschool children and pupils and a device that warns against and prevents children being left behind in the vehicle; have a service life of no more than 20 years; be painted in the colour prescribed by the Government;",
  "Các trường hợp nhường đường khi tránh nhau bao gồm:": "Cases of giving way when passing each other include:",
  "c) Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.":
    "c) A vehicle with an obstacle ahead must give way to a vehicle without an obstacle ahead.",
  "h) Tránh xe đi ngược chiều hoặc khi cho xe đi phía sau vượt; khi có tín hiệu xin đường, tín hiệu khẩn cấp của xe đi cùng chiều phía trước;":
    "h) When avoiding oncoming vehicles or letting a vehicle behind overtake; when a vehicle ahead in the same direction signals to change course or gives an emergency signal;",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải bảo đảm tốc độ phù hợp điều kiện của cầu, đường, mật độ giao thông, địa hình, thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "Drivers and riders must keep a speed suited to the conditions of bridges and roads, traffic density, terrain, weather and other influencing factors so as to ensure safety.",
  "Trước khi mở cửa xe, người mở cửa phải quan sát phía trước, phía sau và bên phía mở cửa xe, khi thấy an toàn mới được mở cửa xe, ra khỏi xe; không để cửa xe mở nếu không bảo đảm an toàn.":
    "Before opening a vehicle door, the person opening it must look ahead, behind and on the side of the door, and may only open the door and get out when it is safe; the door must not be left open if this is not safe.",
  "Trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ được quy định như sau:":
    "Children, pregnant women, the elderly and frail, persons with disabilities and persons who have lost civil act capacity taking part in road traffic are governed as follows:",
  "a) Trẻ em dưới 07 tuổi khi đi qua đường phải có người lớn dẫn dắt;": "a) Children under 7 years old must be accompanied by an adult when crossing the road;",
  "Người lái xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy không được thực hiện các hành vi sau đây:":
    "Riders of two-wheeled motorcycles, three-wheeled motorcycles and mopeds must not do the following:",
  "a) Đi xe dàn hàng ngang;": "a) Riding side by side;",
  "c) Đường cong có tầm nhìn bị hạn chế;": "c) Curves with limited visibility;",
  "Trên đường không phân chia thành hai chiều xe chạy riêng biệt, hai xe đi ngược chiều tránh nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "On roads not divided into two separate carriageways, when two vehicles travelling in opposite directions pass each other, drivers and riders must reduce speed and keep to the right in their direction of travel.",
  "Báo hiệu của biển báo hiệu đường bộ được quy định như sau:": "The meanings of road signs are prescribed as follows:",
  "a) Biển báo cấm để biểu thị các điều cấm;": "a) Prohibitory signs indicate prohibitions;",
  "Đua xe, tổ chức đua xe, xúi giục, giúp sức, cổ vũ đua xe trái phép; điều khiển phương tiện tham gia giao thông đường bộ lạng lách, đánh võng, rú ga liên tục.":
    "Racing, organising, inciting, assisting or cheering illegal races; weaving, zigzagging or continuously revving the engine while operating a vehicle in road traffic.",
  "Người điều khiển xe đạp, xe đạp máy không được thực hiện các hành vi quy định tại khoản 3 Điều 33 của Luật này; người được chở trên xe đạp, xe đạp máy khi tham gia giao thông đường bộ không được thực hiện các hành vi quy định tại khoản 4 Điều 33 của Luật này.":
    "Riders of bicycles and motorised bicycles must not do the acts specified in clause 3 of Article 33 of this Law; persons carried on bicycles and motorised bicycles in road traffic must not do the acts specified in clause 4 of Article 33 of this Law.",
  "b) Đi xe vào phần đường dành cho người đi bộ và phương tiện khác;": "b) Riding into parts of the road reserved for pedestrians and other vehicles;",
  "Người lái xe, người điều khiển xe máy chuyên dùng tham gia giao thông đường bộ phải bật đèn chiếu sáng phía trước trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau hoặc khi có sương mù, khói, bụi, trời mưa, thời tiết xấu làm hạn chế tầm nhìn.":
    "Drivers and operators of special-purpose machines in road traffic must turn on their headlights from 18:00 until 06:00 the next day, or when there is fog, smoke, dust, rain or bad weather limiting visibility.",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải tắt đèn chiếu xa, bật đèn chiếu gần trong các trường hợp sau đây:":
    "Drivers and operators of special-purpose machines must switch off high beams and use low beams in the following cases:",
  "a) Khi gặp người đi bộ qua đường;": "a) When meeting pedestrians crossing the road;",
  "Khi đến gần đường giao nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ và nhường đường theo quy định sau đây:":
    "When approaching a junction, road users operating vehicles must observe, slow down and give way according to the following rules:",
  "đoạn mở đầu": "opening paragraph",
  "Người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy khi tham gia giao thông đường bộ không được thực hiện các hành vi sau đây:":
    "Passengers on two-wheeled motorcycles, three-wheeled motorcycles and mopeds in road traffic must not do the following:",
  "a) Mang, vác vật cồng kềnh;": "a) Carry bulky objects;",
  "b) Sử dụng ô;": "b) Use an umbrella;",
  "c) Bám, kéo hoặc đẩy các phương tiện khác;": "c) Hold on to, tow or push other vehicles;",
  "d) Đứng trên yên, giá đèo hàng hoặc ngồi trên tay lái;": "d) Stand on the seat or luggage rack, or sit on the handlebars;",
  "đ) Hành vi khác gây mất trật tự, an toàn giao thông đường bộ.": "đ) Other acts that disturb road traffic order and safety.",
  "Xe xin vượt chỉ được vượt khi không có chướng ngại vật phía trước, không có xe chạy ngược chiều trong đoạn đường định vượt, xe chạy trước không có tín hiệu vượt xe khác, đã có tín hiệu rẽ phải và tránh về bên phải.":
    "An overtaking vehicle may overtake only when there is no obstacle ahead, no vehicle coming from the opposite direction on the stretch of road where it intends to overtake, the vehicle in front is not signalling to overtake another vehicle, and the vehicle in front has signalled a right turn and moved over to the right.",
  // Thoát Điểm Mù: căn cứ pháp luật
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "Law on Road Traffic Order and Safety No. 36/2024/QH15",
  "Quy tắc chung": "General rules",
  "Chấp hành báo hiệu đường bộ": "Obeying road signals",
  "Người tham gia giao thông đường bộ phải chấp hành báo hiệu đường bộ theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "Road users must obey road signals in the following order of priority, from top to bottom:",
  "a) Hiệu lệnh của người điều khiển giao thông;": "a) Signals given by traffic controllers;",
  "c) Biển báo hiệu đường bộ;": "c) Road signs;",
  "d) Vạch kẻ đường và các dấu hiệu khác trên mặt đường;": "d) Road markings and other marks on the road surface;",
  "Chấp hành quy định về tốc độ và khoảng cách giữa các xe": "Obeying the rules on speed and distance between vehicles",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải chấp hành quy định về tốc độ, khoảng cách an toàn tối thiểu với xe phía trước cùng làn đường hoặc phần đường.":
    "Drivers of vehicles and operators of special-purpose machines must obey the rules on speed and on the minimum safe distance from the vehicle ahead in the same lane or part of the road.",
  "Sử dụng làn đường": "Using lanes",
  "Vượt xe và nhường đường cho xe xin vượt": "Overtaking and giving way to vehicles asking to overtake",
  "Xe xin vượt phải có báo hiệu nhấp nháy bằng đèn chiếu sáng phía trước hoặc còi, trừ loại xe thô sơ không có đèn chiếu sáng và còi, khi vượt xe phải có tín hiệu báo hướng chuyển, tín hiệu báo hướng chuyển được sử dụng, bảo đảm khoảng cách an toàn với xe phía trước và phía sau trong suốt quá trình vượt xe; trong đô thị và khu đông dân cư trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau chỉ được báo hiệu xin vượt bằng đèn.":
    "A vehicle asking to overtake must signal by flashing its headlights or sounding its horn, except non-motorised vehicles without lights and a horn; when overtaking it must signal the change of direction and keep a safe distance from vehicles ahead and behind throughout the manoeuvre; in urban and densely populated areas from 22:00 to 05:00 the next day, the request to overtake may only be signalled with lights.",
  "a) Khi không bảo đảm các điều kiện quy định tại khoản 3 Điều này;": "a) When the conditions in clause 3 of this Article are not met;",
  "b) Trên cầu hẹp có một làn đường;": "b) On a narrow bridge with one lane;",
  "d) Trên đường hai chiều tại khu vực đỉnh dốc có tầm nhìn bị hạn chế;": "d) On a two-way road near the top of a slope where visibility is limited;",
  "đ) Nơi đường giao nhau, đường bộ giao nhau cùng mức với đường sắt;": "đ) At junctions and at level crossings where a road meets a railway;",
  "e) Khi điều kiện thời tiết hoặc đường không bảo đảm an toàn cho việc vượt;": "e) When the weather or road conditions are not safe for overtaking;",
  "k) Trong hầm đường bộ.": "k) In road tunnels.",
  "Chuyển hướng xe": "Changing direction",
  "Lùi xe": "Reversing",
  "Tránh xe đi ngược chiều": "Passing oncoming vehicles",
  "a) Nơi đường hẹp chỉ đủ cho một xe chạy và có chỗ tránh xe thì xe nào ở gần chỗ tránh hơn phải vào vị trí tránh, nhường đường cho xe đi ngược chiều;":
    "a) Where the road is narrow, with room for only one vehicle, and has a passing place, the vehicle nearer the passing place must pull into it and give way to the oncoming vehicle;",
  "Dừng xe, đỗ xe": "Stopping and parking",
  "Người điều khiển phương tiện tham gia giao thông đường bộ khi dừng xe, đỗ xe trên đường phải thực hiện các quy định sau đây:":
    "When stopping or parking on the road, drivers and riders must follow these rules:",
  "a) Có tín hiệu báo cho người điều khiển phương tiện tham gia giao thông đường bộ khác biết khi ra, vào vị trí dừng xe, đỗ xe;":
    "a) Signal to other drivers and riders when moving into or out of a stopping or parking position;",
  "b) Không làm ảnh hưởng đến người đi bộ và các phương tiện tham gia giao thông đường bộ.": "b) Do not affect pedestrians or vehicles using the road.",
  "Trong trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải đỗ xe, khi đỗ xe chiếm một phần đường xe chạy hoặc tại nơi không được phép đỗ, phải có báo hiệu bằng đèn khẩn cấp hoặc đặt biển cảnh báo về phía sau xe để người điều khiển phương tiện tham gia giao thông đường bộ khác biết.":
    "If a technical fault or other force majeure makes it necessary to park, then when parking takes up part of the carriageway or is in a place where parking is not allowed, the driver must turn on the hazard lights or place a warning sign behind the vehicle to inform other drivers and riders.",
  "Sử dụng đèn": "Using lights",
  "c) Khi gặp xe đi ngược chiều, trừ trường hợp dải phân cách có khả năng chống chói;":
    "c) When meeting oncoming vehicles, unless the central divider can prevent glare;",
  "Sử dụng tín hiệu còi": "Using the horn",
  "Chỉ được sử dụng tín hiệu còi của phương tiện tham gia giao thông đường bộ trong các trường hợp sau đây:":
    "The horn of a vehicle on the road may only be used in the following cases:",
  "a) Báo hiệu cho người tham gia giao thông đường bộ khi xuất hiện tình huống có thể mất an toàn giao thông;":
    "a) To warn road users when a situation arises that may endanger traffic safety;",
  "Không sử dụng còi liên tục; không sử dụng còi có âm lượng không đúng quy định; không sử dụng còi trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau trong khu đông dân cư, khu vực cơ sở khám bệnh, chữa bệnh, trừ xe ưu tiên.":
    "Do not sound the horn continuously; do not use a horn whose loudness does not comply with the rules; do not use the horn from 22:00 to 05:00 the next day in densely populated areas or around medical facilities, except priority vehicles.",
  "Nhường đường tại nơi đường giao nhau": "Giving way at junctions",
  "Qua phà, qua cầu phao": "Using ferries and pontoon bridges",
  "Giao thông tại đường ngang, cầu chung đường sắt": "Traffic at level crossings and shared road-rail bridges",
  "Giao thông trên đường cao tốc": "Traffic on expressways",
  "Người lái xe, người điều khiển xe máy chuyên dùng trên đường cao tốc phải tuân thủ quy tắc giao thông đường bộ sau đây:":
    "Drivers of vehicles and operators of special-purpose machines on expressways must follow these road traffic rules:",
  "a) Trước khi nhập vào làn đường của đường cao tốc phải có tín hiệu xin vào và phải nhường đường cho xe đang chạy trên đường, quan sát xe phía sau bảo đảm khoảng cách an toàn mới cho xe nhập vào làn đường sát bên phải, nếu có làn đường tăng tốc thì phải cho xe chạy trên làn đường đó trước khi nhập vào làn đường của đường cao tốc;":
    "a) Before entering an expressway lane, signal the request to enter, give way to vehicles already on the road, watch vehicles behind and enter the rightmost lane only at a safe distance; if there is an acceleration lane, drive in it before entering the expressway lane;",
  "b) Khi chuẩn bị ra khỏi đường cao tốc phải quan sát biển báo hiệu chỉ dẫn, thực hiện chuyển dần sang làn đường sát bên phải, nếu có làn đường giảm tốc thì phải cho xe di chuyển trên làn đường đó trước khi ra khỏi đường cao tốc;":
    "b) When preparing to leave the expressway, watch the direction signs and move gradually to the rightmost lane; if there is a deceleration lane, drive in it before leaving the expressway;",
  "Chỉ được dừng xe, đỗ xe ở nơi quy định; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe thì được dừng xe, đỗ xe ở làn dừng khẩn cấp cùng chiều xe chạy và phải có báo hiệu bằng đèn khẩn cấp; trường hợp xe không thể di chuyển được vào làn dừng khẩn cấp, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách tối thiểu 150 mét, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý đường cao tốc.":
    "Stopping and parking are allowed only at designated places; if a technical fault or other force majeure makes it necessary to stop or park, the vehicle may stop or park in the emergency lane in its direction of travel and must turn on its hazard lights; if it cannot be moved into the emergency lane, it must turn on its hazard lights and have a warning sign or light placed at least 150 metres behind it, and the Traffic Police responsible for traffic order and safety on the route or the expressway authority must be informed quickly.",
  "Giao thông trong hầm đường bộ": "Traffic in road tunnels",
  "Xe cơ giới, xe máy chuyên dùng phải bật đèn chiếu gần; xe thô sơ phải bật đèn hoặc có vật phát sáng báo hiệu;":
    "Motor vehicles and special-purpose machines must turn on low beam; non-motorised vehicles must turn on lights or have a luminous object as a signal;",
  "Không dừng xe, đỗ xe trong hầm đường bộ; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe, người lái xe, người điều khiển xe máy chuyên dùng phải đưa xe vào vị trí dừng xe, đỗ xe khẩn cấp, nếu không di chuyển được, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách bảo đảm an toàn, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý hầm đường bộ;":
    "Do not stop or park in a road tunnel; if a technical fault or other force majeure makes it necessary, the driver or operator must move the vehicle to an emergency stopping or parking place; if it cannot be moved, it must turn on its hazard lights and have a warning sign or light placed at a safe distance behind it, and the Traffic Police responsible for traffic order and safety on the route or the tunnel authority must be informed quickly;",
  "Người đi bộ; trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ":
    "Pedestrians; children, pregnant women, frail elderly people, people with disabilities and people without legal capacity in road traffic",
  "đ) Mọi người có trách nhiệm giúp đỡ trẻ em dưới 07 tuổi, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự khi đi qua đường.":
    "đ) Everyone has a responsibility to help children under 07, pregnant women, frail elderly people, people with disabilities and people without legal capacity when they cross the road.",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ": "People leading animals or driving animal-drawn vehicles on the road",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ phải cho vật nuôi đi sát mép đường bên phải; trường hợp cần cho vật nuôi đi ngang qua đường thì phải quan sát và chỉ được đi qua đường khi có đủ điều kiện an toàn; không được gây cản trở cho người và phương tiện tham gia giao thông đường bộ khác.":
    "People leading animals or driving animal-drawn vehicles on the road must keep the animals close to the right-hand edge; when animals need to cross the road, they must look around and cross only when it is safe; they must not obstruct other road users or vehicles.",
  "Người lái xe, người được chở, hàng hóa xếp trên xe mô tô, xe gắn máy": "Riders, passengers and goods carried on motorcycles and mopeds",
  "đ) Sử dụng xe để kéo, đẩy xe khác, vật khác, dẫn dắt vật nuôi, mang, vác và chở vật cồng kềnh; chở người đứng trên xe, giá đèo hàng hoặc ngồi trên tay lái; xếp hàng hóa trên xe quá giới hạn quy định;":
    "đ) Using the vehicle to pull or push another vehicle or object, to lead animals, or to carry bulky objects; carrying people standing on the vehicle or on the luggage rack or sitting on the handlebars; loading goods beyond the prescribed limits;",
  "Xe mô tô, xe gắn máy không được xếp hàng hóa vượt quá chiều rộng giá đèo hàng về mỗi bên 0,3 mét, vượt quá về phía sau giá đèo hàng 0,5 mét theo thiết kế của nhà sản xuất; chiều cao xếp hàng hóa tính từ mặt đường xe chạy không vượt quá 02 mét.":
    "Goods on motorcycles and mopeds must not extend more than 0.3 metres beyond each side of the luggage rack or more than 0.5 metres behind it, as designed by the manufacturer; their height measured from the road surface must not exceed 02 metres.",
  "Phụ lục C, mục C.12": "Annex C, section C.12",
  "Biển số W.212 “Cầu hẹp”": 'Sign W.212 "Narrow bridge"',
  "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ QCVN 41:2024/BGTVT": "National technical regulation on road signs and signals QCVN 41:2024/BGTVT",
  '… cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    '… a narrow bridge is one whose carriageway is 4.50 m wide or less; sign W.212 "Narrow bridge" is placed there. When crossing such bridges drivers must go slowly, look carefully, give way to one another and stop to wait at the two ends of the bridge.',
  "Phụ lục G, mục G1.1, điểm a": "Annex G, section G1.1, point a",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.1": "Meaning and use of road markings: Marking 1.1",
  "Vạch 1.1: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, đứt nét":
    "Marking 1.1: line dividing the two directions of traffic (centre line), a single broken line",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều nhau. Xe được phép cắt qua để sử dụng làn ngược chiều từ cả hai phía.":
    "Meaning: used to divide two opposite directions of traffic. Vehicles may cross it from either side to use the opposite lane.",
  "Phụ lục G, mục G1.1, điểm b": "Annex G, section G1.1, point b",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.2 (trang 158–159)": "Meaning and use of road markings: Marking 1.2 (pages 158–159)",
  "Vạch 1.2: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, nét liền":
    "Marking 1.2: line dividing the two directions of traffic (centre line), a single solid line",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều; xe không được lấn làn, không được đè lên vạch.":
    "Meaning: used to divide two opposite directions of traffic; vehicles must not enter the other lane or touch the line.",
  "Vạch 1.2 là vạch đơn, liền nét, màu vàng, bề rộng vạch 15 cm. Vạch này thường sử dụng ở đoạn đường không đảm bảo tầm nhìn vượt xe, nguy cơ tai nạn giao thông đối đầu lớn trên các đường có 2 hoặc 3 làn xe cơ giới và không có dải phân cách giữa.":
    "Marking 1.2 is a single solid yellow line 15 cm wide. It is usually used on stretches without enough visibility for overtaking and with a high risk of head-on collisions, on roads with 2 or 3 motor-vehicle lanes and no central divider.",
};
export default dict;
