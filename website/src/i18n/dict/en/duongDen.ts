// Từ điển Con đường đến trường (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Tuyến thành phố": "City route",
  "Tuyến đồng bằng, sông nước": "Delta and riverside route",
  "Tuyến miền núi": "Mountain route",
  "Ngõ, hẻm khu dân cư": "Residential alleys and lanes",
  "Ra khỏi nhà: ngõ hẹp, nhà sát đường, xe ra vào cổng bất ngờ.":
    "Leaving home: narrow alleys, houses right by the road, vehicles suddenly coming out of gates.",
  "Ngõ, hẻm hẹp, nhà cửa sát mép đường, nhiều chỗ không có vỉa hè.": "Narrow alleys with houses right at the road edge; many places have no pavement.",
  "Xe máy, xe đạp ra vào cổng nhà bất ngờ; em nhỏ hay chơi trước cửa.":
    "Motorbikes and bicycles come in and out of gates suddenly; small children often play in front of houses.",
  "Theo Luật Đường bộ, ngõ, ngách, kiệt, hẻm trong đô thị là một phần của đường đô thị.": "Under the Road Law, urban alleys and lanes are part of urban roads.",
  "Ngõ không có vỉa hè: đi sát mép đường bên phải theo chiều đi của mình.":
    "Alley without a pavement: walk close to the right edge in your direction of travel.",
  "Đạp xe ra đầu ngõ, chỗ tầm nhìn bị che khuất: quan sát, giảm tốc độ hoặc dừng lại rồi mới ra đường lớn.":
    "Cycling out of the alley where the view is blocked: look, slow down or stop before entering the main road.",
  "Trong khu đông dân cư, người điều khiển xe phải quan sát, giảm tốc độ.": "In built-up areas, vehicle drivers must look out and slow down.",
  "Đường làng, đường thôn": "Village roads",
  "Đường nhỏ giữa đồng: không vỉa hè, trâu bò, ổ gà.": "Small roads through the fields: no pavement, buffalo and cows, potholes.",
  "Đường nhỏ nối các xóm, hai bên là ruộng, vườn; thường không có vỉa hè, có khi không có cả lề.":
    "Small roads linking hamlets, with fields and gardens on both sides; usually no pavement, sometimes not even a shoulder.",
  "Hay gặp trâu bò, xe công nông, xe chở nông sản; mặt đường có thể gồ ghề, ổ gà.":
    "You often meet buffalo and cows, farm tractors, produce trucks; the surface may be bumpy with potholes.",
  "Luật Đường bộ gọi đây là đường thôn.": "The Road Law calls this a village road.",
  "Không có vỉa hè, lề đường: đi sát mép đường bên phải theo chiều đi của mình.":
    "No pavement or shoulder: walk close to the right edge in your direction of travel.",
  "Luật cấm thả vật nuôi trên đường – nhưng em vẫn có thể gặp trâu bò: đi chậm, quan sát, chờ chúng qua hết.":
    "The law bans letting animals loose on the road – but you may still meet buffalo and cows: go slowly, watch, and wait until they have all passed.",
  "Gặp biển cảnh báo hay chướng ngại vật trên đường: quan sát, giảm tốc độ.": "When you see a warning sign or an obstacle on the road: look out and slow down.",
  "Cầu hẹp, đường ngầm": "Narrow bridges and fords",
  "Qua suối, qua sông: cầu chỉ đủ một xe, đường tràn nước lũ.":
    "Crossing streams and rivers: bridges wide enough for only one vehicle, roads flooded by high water.",
  "Cầu hẹp: phần xe chạy chỉ đủ cho một xe, xe hai đầu cầu phải nhường nhau.":
    "Narrow bridge: the carriageway fits only one vehicle, so vehicles at both ends must give way to each other.",
  "Đường ngầm (đường tràn): đoạn đường vượt qua suối, mùa mưa nước có thể chảy tràn qua mặt đường.":
    "Ford (submersible road): a stretch crossing a stream; in the rainy season water may flow over the road.",
  "Qua cầu hẹp, đường ngầm: quan sát, giảm tốc độ hoặc dừng lại.": "Crossing a narrow bridge or ford: look out, slow down or stop.",
  "Gặp cầu hẹp: đi chậm, nhường nhau, dừng lại chờ ở đầu cầu khi có xe đang qua.":
    "At a narrow bridge: go slowly, give way, and stop at the end of the bridge while another vehicle is crossing.",
  "Nước đang chảy tràn qua đường ngầm: không lội, không cố đi xe qua – chờ nước rút hoặc đi đường khác.":
    "Water flowing over the ford: don't wade through or try to ride across – wait for the water to go down or take another road.",
  "Chỗ cắt đường sắt": "Railway crossings",
  "Đường ngang: rào chắn, đèn đỏ nhấp nháy, chuông kêu.": "Level crossing: barriers, flashing red lights, ringing bells.",
  "Chỗ đường bộ cắt ngang đường sắt gọi là đường ngang.": "The place where a road crosses a railway is called a level crossing.",
  "Có nơi có rào chắn, đèn đỏ nhấp nháy, chuông và người gác; có nơi không có gì cả – phải tự quan sát.":
    "Some have barriers, flashing red lights, bells and a keeper; some have nothing at all – you must look for yourself.",
  "Tàu hoả rất nặng, không thể dừng gấp hay đánh lái tránh người.": "Trains are very heavy; they cannot stop suddenly or steer around people.",
  "Có hiệu lệnh của người gác, đèn đỏ nhấp nháy, chuông kêu hoặc rào chắn đang hạ: dừng lại bên phải đường, trước vạch dừng.":
    "When the keeper signals, red lights flash, bells ring or the barrier is coming down: stop on the right side of the road, before the stop line.",
  "Đường ngang không có người gác, rào chắn, chuông, đèn: dừng trước vạch, nhìn hai phía, không có tàu mới đi qua.":
    "Level crossing with no keeper, barrier, bell or lights: stop before the line, look both ways, and cross only when no train is coming.",
  "Không tự mở lối đi tắt qua đường sắt.": "Don't make your own shortcut across the railway.",
  "Đường phố lớn": "Big city streets",
  "Nhiều làn, xe tải, xe buýt, có làn và đường riêng cho từng loại xe.": "Many lanes, trucks, buses, with separate lanes and roads for each type of vehicle.",
  "Đường phố là một loại đường đô thị.": "A street is a type of urban road.",
  "Nhiều làn xe, có vỉa hè, dải phân cách; xe tải, xe buýt, ô tô chạy nhanh.": "Many lanes, pavements and median strips; trucks, buses and cars move fast.",
  "Có đường dành riêng cho người đi bộ, có đoạn cấm một số loại xe.": "There are pedestrian-only streets, and some stretches ban certain vehicles.",
  "Đi xe đạp: đi hàng một, nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.":
    "Cycling: ride in single file; where there is a lane for non-motorised vehicles, use that lane.",
  "Đi bộ: không vượt qua dải phân cách, không đu bám vào xe đang chạy.": "Walking: don't climb over the median strip or hang on to moving vehicles.",
  "Tránh xa đầu xe và hông phải xe tải, xe buýt – đó là vùng tài xế khó nhìn thấy (xem chuyên đề Điểm mù).":
    "Keep away from the front and right side of trucks and buses – drivers can hardly see there (see the Blind spots topic).",
  "Ngã tư": "Crossroads",
  "Đèn tín hiệu, vạch dừng, xe rẽ cắt ngang.": "Traffic lights, stop lines, turning vehicles cutting across.",
  "Hai hay nhiều đường cắt nhau. Có nơi có đèn xanh – vàng – đỏ, có nơi không có đèn.":
    "Two or more roads cross. Some have green–yellow–red lights, some have none.",
  "Có vạch dừng, vạch qua đường cho người đi bộ; xe rẽ phải, rẽ trái cắt ngang đường em đi.":
    "There are stop lines and pedestrian crossings; vehicles turning right and left cut across your path.",
  "Đèn đỏ là cấm đi.": "Red light means no going.",
  "Đèn vàng phải dừng lại trước vạch dừng (trừ khi đã đi trên hoặc qua vạch dừng).":
    "On yellow, stop before the stop line (unless you are already on or past it).",
  "Đi bộ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường và làm theo tín hiệu.":
    "Cross the road on foot where there are traffic lights and crossing markings, and follow the signals.",
  "Vòng xuyến": "Roundabouts",
  "Đảo tròn giữa nút giao, xe chạy vòng quanh.": "A round island in the middle of the junction; vehicles drive around it.",
  "Nơi giao nhau có đảo tròn ở giữa; xe muốn rẽ phải chạy vòng quanh đảo theo chiều mũi tên.":
    "A junction with a round island in the middle; vehicles wanting to turn must drive around the island in the direction of the arrows.",
  "Nơi có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên trái.": "Where there is a roundabout sign: give way to vehicles coming from the left.",
  "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên phải.":
    "At a junction without a roundabout sign: give way to vehicles coming from the right.",
  "Đoạn đường thi công": "Roadworks",
  "Rào chắn, máy xúc, công nhân, đường thu hẹp.": "Barriers, excavators, workers, narrowed road.",
  "Đoạn đường đang đào, sửa, làm mới: có rào chắn, cọc tiêu, máy xúc, công nhân mặc áo phản quang.":
    "A stretch being dug up, repaired or rebuilt: barriers, marker posts, excavators, workers in reflective vests.",
  "Mặt đường bị thu hẹp, có đất đá, hố đào.": "The road is narrowed, with soil, rocks and dug holes.",
  "Nơi thi công phải có người cảnh báo, hướng dẫn, báo hiệu và rào chắn – em đi theo hướng dẫn, không vào trong rào.":
    "Worksites must have people giving warnings and directions, signs and barriers – follow the directions and don't go inside the barriers.",
  "Khu vực đang thi công: quan sát, giảm tốc độ.": "Construction area: look out and slow down.",
  "Bến xe buýt": "Bus stops",
  "Đi học bằng xe buýt: chờ, lên, xuống, qua đường.": "Going to school by bus: waiting, getting on, getting off, crossing the road.",
  "Chỗ xe buýt dừng đón trả khách, thường có mái chờ và biển ghi số tuyến.":
    "Where buses stop to pick up and drop off passengers, usually with a shelter and a sign showing route numbers.",
  "Không đu, bám vào xe đang chạy.": "Don't hang on to or cling to moving vehicles.",
  "Gần điểm dừng có khách đang lên, xuống xe, người điều khiển xe phải quan sát, giảm tốc độ.":
    "Near a stop where passengers are getting on or off, drivers must look out and slow down.",
  "Xuống xe buýt: đợi xe đi khỏi, rồi mới qua đường ở nơi có vạch kẻ đường – không băng qua ngay trước đầu xe.":
    "After getting off the bus: wait for the bus to leave, then cross at a marked crossing – never dash across right in front of the bus.",
  "Qua đường": "Crossing the road",
  "Vạch kẻ đường, cầu vượt, hầm chui cho người đi bộ.": "Crossing markings, footbridges and underpasses for pedestrians.",
  "Chỗ qua đường có thể là vạch kẻ đường, đèn tín hiệu cho người đi bộ, cầu vượt hoặc hầm chui.":
    "A crossing place may be road markings, pedestrian lights, a footbridge or an underpass.",
  "Biển cho tài xế (tam giác vàng) đặt TRƯỚC chỗ qua đường; biển chỉ dẫn (xanh) đặt NGAY TẠI chỗ qua đường.":
    "The sign for drivers (yellow triangle) is placed BEFORE the crossing; the information sign (blue) is placed RIGHT AT the crossing.",
  "Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm. Không có thì quan sát xe tới, qua khi an toàn và giơ tay ra hiệu.":
    "Only cross where there are lights, crossing markings, a footbridge or an underpass. If there are none, watch for approaching vehicles, cross when safe and raise your hand to signal.",
  "Tại vạch kẻ đường dành cho người đi bộ, người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.":
    "At pedestrian crossings, drivers must look out, slow down or stop.",
  "Không trèo qua dải phân cách giữa đường.": "Don't climb over the median strip.",
  "Cổng trường": "School gate",
  "Giờ tan học: đông học sinh, xe đón đứng lộn xộn.": "After school: lots of students, pick-up vehicles parked chaotically.",
  "Trước cổng trường giờ vào học, tan học rất đông học sinh, phụ huynh đứng đón, xe dừng đỗ hai bên đường.":
    "In front of the school gate at the start and end of the day there are many students, parents waiting, and vehicles stopped on both sides of the road.",
  "Khu vực có trường học: người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.": "School zones: drivers must look out, slow down or stop.",
  "Đi trên vỉa hè, lề đường; không chạy ùa ra lòng đường.": "Walk on the pavement or shoulder; don't rush out into the road.",
  "Qua đường ở vạch kẻ đường, nơi có người hướng dẫn.": "Cross at the crossing markings, where someone is guiding.",
  "Đường đèo núi": "Mountain passes",
  "Cua gấp, dốc dài, vực sâu, đá lở, đường trơn.": "Sharp bends, long slopes, deep drops, falling rocks, slippery roads.",
  "Đường men theo sườn núi: một bên vách đá, một bên vực sâu.": "The road hugs the mountainside: a rock face on one side, a deep drop on the other.",
  "Nhiều khúc cua gấp, khuất tầm nhìn; dốc lên, dốc xuống dài.": "Many sharp blind bends; long climbs and descents.",
  "Trời mưa: đường trơn, có thể có đá lở, sương mù.": "When it rains: slippery roads, possible rockfalls, fog.",
  "Đường hẹp, đường vòng, đường đèo, dốc: quan sát, giảm tốc độ hoặc dừng lại.": "Narrow roads, bends, passes, slopes: look out, slow down or stop.",
  "Trời mưa, sương, đường trơn, nhiều đất đá: quan sát, giảm tốc độ.": "Rain, fog, slippery roads, lots of soil and rocks: look out and slow down.",
  "Khu vực đá lở sau mưa lớn: không dừng, không đỗ xe.": "Rockfall areas after heavy rain: don't stop or park.",
  "Bến phà, bến đò": "Ferry and boat landings",
  "Qua sông: xếp hàng, xuống xe, lên xuống theo hướng dẫn.": "Crossing the river: queue, get off your bike, board and land as directed.",
  "Nơi người và xe lên phà, lên đò để sang sông; có cầu dẫn, người hướng dẫn.":
    "Where people and vehicles board ferries and boats to cross the river; there are ramps and people giving directions.",
  "Bến đò chở khách từ bờ này sang bờ kia có tên trong luật là bến khách ngang sông – một loại bến thủy nội địa.":
    "A boat landing carrying passengers from bank to bank is called a river-crossing passenger landing in law – a type of inland waterway landing.",
  "Mỗi chiếc đò, chiếc phà được chở một số người tối đa (sức chở người). Chỉ người lái, thuyền viên và em bé dưới một tuổi không tính vào số đó – em là học sinh thì em được tính là một người.":
    "Each boat or ferry may carry a maximum number of people (its passenger capacity). Only the operator, crew and babies under one year old are not counted – as a student, you count as one person.",
  "Mặt nước sâu, đò có thể chòng chành khi sóng to hoặc khi người trên đò đứng dậy, dồn về một bên.":
    "The water is deep; the boat can rock when waves are big or when people stand up or crowd to one side.",
  "Đến bến phà: xếp hàng theo quy định, không làm cản trở giao thông.": "At the ferry landing: queue as required and don't block traffic.",
  "Khi xe xuống phà, ở trên phà và khi lên bến, mọi người phải rời khỏi xe – trừ người lái xe và những người luật cho ở lại: trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh…":
    "When vehicles board the ferry, while on it and when landing, everyone must get off the vehicle – except the driver and those the law lets stay: children, pregnant women, the elderly or frail, people with disabilities, the sick…",
  "Khi lên bến: người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông.":
    "When landing: pedestrians go first, vehicles after, following the traffic controller's directions.",
  "Trên đò, trên phà: làm đúng theo hướng dẫn của người lái đò, thuyền trưởng – lên, xuống, ngồi chỗ nào, để xe ở đâu.":
    "On a boat or ferry: do exactly as the boat operator or captain says – how to board and land, where to sit, where to put your bike.",
  "Đò chở người phải có đủ áo phao hoặc dụng cụ cứu sinh cho số người được chở, và không được chở quá số người cho phép. Thấy đò đã đông kín người hoặc không có áo phao: đừng lên, chờ chuyến sau.":
    "Passenger boats must have enough life jackets or life-saving equipment for the number of people allowed, and must not carry more people than permitted. If the boat is packed or has no life jackets: don't get on, wait for the next trip.",
  "Đò chỉ được rời bến khi mọi người đã ngồi ổn định, xe đạp, xe máy đã xếp gọn: dắt xe lên đò thì để xe đúng chỗ người lái chỉ, rồi ngồi xuống.":
    "A boat may only leave when everyone is seated and bicycles and motorbikes are neatly arranged: if you wheel your bike aboard, put it exactly where the operator shows, then sit down.",
  "Có giông, bão: đò không được rời bến. Em đừng nài người lái chở đi cho kịp giờ học – chờ trời yên hoặc báo thầy cô, bố mẹ.":
    "In a thunderstorm or storm: boats must not leave. Don't beg the operator to take you so you're on time for school – wait for calm weather or tell your teachers and parents.",
  "Mặc áo phao, cài chặt khóa suốt chuyến đi, kể cả khi em biết bơi. Ngồi yên giữa đò: không đứng dậy, không đùa nghịch, không ngồi lên mép đò, không thò tay chân xuống nước.":
    "Wear a life jacket with the buckles fastened for the whole trip, even if you can swim. Sit still in the middle of the boat: don't stand up, mess around, sit on the edge, or put your hands or feet in the water.",
  "Đường từ cánh đồng đi vào xóm đông nhà. Biển nào báo cho người đi đường: từ đây bắt đầu khu đông dân cư?":
    "The road leads from the fields into a crowded hamlet. Which sign tells road users: the built-up area starts here?",
  "Biển R.420 có hình nhà cửa, cao ốc màu trắng trên nền xanh. Biển R.421 cũng hình đó nhưng có vạch chéo – là HẾT khu đông dân cư.":
    "Sign R.420 shows white houses and buildings on a blue background. Sign R.421 has the same picture with a diagonal stripe – it means the END of the built-up area.",
  "Ra khỏi xóm, phía trước là đồng ruộng. Biển nào báo: hết khu đông dân cư?":
    "Leaving the hamlet, fields lie ahead. Which sign says: end of the built-up area?",
  "Vạch chéo trên biển R.421 cho biết các quy định đi đường của khu đông dân cư đã hết hiệu lực.":
    "The diagonal stripe on sign R.421 shows that the built-up-area traffic rules no longer apply.",
  "Đoạn đường làng hay có trâu bò được lùa qua đường. Biển nào báo trước cho người đi đường?":
    "On this village road, buffalo and cows are often herded across. Which sign warns road users in advance?",
  'Biển tam giác có hình con bò là W.230 "Gia súc": đi chậm, quan sát, dừng lại để gia súc qua đường an toàn.':
    'The triangle sign with a cow is W.230 "Cattle": go slowly, look out, and stop so the animals can cross safely.',
  "Phía trước, mặt đường đang tốt bỗng gập ghềnh, nhiều ổ gà. Biển nào báo trước?":
    "Ahead, the good road surface suddenly becomes bumpy with many potholes. Which sign warns in advance?",
  "W.221a vẽ hai mô lồi trên mặt đường. Đừng nhầm với W.216a: mặt đường trũng xuống – đó là đường ngầm qua suối.":
    "W.221a shows two bumps on the road. Don't confuse it with W.216a: a dip in the road – that's a ford across a stream.",
  "Phía trước là cây cầu chỉ đủ cho một xe đi. Biển nào báo trước?": "Ahead is a bridge wide enough for only one vehicle. Which sign warns in advance?",
  'W.212 "Cầu hẹp" vẽ hai mép cầu thắt lại. W.203b "Đường bị thu hẹp" chỉ báo một bên đường hẹp lại, không phải cầu.':
    'W.212 "Narrow bridge" shows both edges of the bridge closing in. W.203b "Road narrows" only warns that one side of the road narrows – not a bridge.',
  "Đường vượt qua một con suối cạn, mùa mưa nước tràn qua mặt đường. Biển nào báo trước?":
    "The road crosses a shallow stream; in the rainy season water flows over it. Which sign warns in advance?",
  'W.216a "Đường ngầm" vẽ mặt đường trũng xuống chỗ nước chảy qua.': 'W.216a "Ford" shows the road dipping down where water flows across.',
  "Đường ngầm này thường xuyên có lũ quét. Biển nào phải đặt?": "This ford is often hit by flash floods. Which sign must be placed?",
  "W.216b giống W.216a nhưng có thêm dấu chấm than – báo nguy cơ lũ quét.":
    "W.216b is like W.216a but with an added exclamation mark – warning of flash-flood risk.",
  "Phía trước, đường cắt qua đường sắt có rào chắn. Biển nào báo trước?": "Ahead, the road crosses a railway with barriers. Which sign warns in advance?",
  "W.210 vẽ hàng rào chắn. W.211 vẽ đầu máy tàu – dùng khi KHÔNG có rào chắn.":
    "W.210 shows a barrier fence. W.211 shows a locomotive – used when there are NO barriers.",
  "Đường cắt qua đường sắt, không có rào chắn, không có người gác. Biển nào báo trước?":
    "The road crosses a railway with no barriers and no keeper. Which sign warns in advance?",
  "W.211 vẽ đầu máy tàu hoả: không có rào chắn, em phải tự dừng lại nhìn hai phía.":
    "W.211 shows a locomotive: there are no barriers, so you must stop yourself and look both ways.",
  "Con phố này chỉ dành cho người đi bộ, xe cơ giới không được đi vào. Biển nào đặt ở đầu phố?":
    "This street is for pedestrians only; motor vehicles may not enter. Which sign is placed at the start of the street?",
  "R.305 là biển hiệu lệnh tròn nền xanh: đường DÀNH CHO người đi bộ. P.112 cùng hình người nhưng là biển CẤM người đi bộ.":
    "R.305 is a round blue mandatory sign: a path FOR pedestrians. P.112 has the same figure but is a sign BANNING pedestrians.",
  "Lối lên cầu này không cho xe đạp đi qua. Biển nào đặt ở đầu lối lên?":
    "Bicycles are not allowed on this bridge ramp. Which sign is placed at the start of the ramp?",
  "P.110a: vòng đỏ, vạch chéo đỏ, hình xe đạp – cấm xe đạp. Người dắt xe đạp thì không bị cấm.":
    "P.110a: red ring, red diagonal stripe, bicycle picture – no bicycles. People wheeling a bicycle are not banned.",
  "Từ ngõ nhỏ bên phải hay có học sinh đạp xe đi ra đường lớn. Biển nào báo trước cho tài xế?":
    "Students often cycle out from a small alley on the right onto the main road. Which sign warns drivers in advance?",
  "W.226 là biển tam giác cảnh báo có người đi xe đạp cắt ngang – tài xế phải chú ý. P.110a lại là biển cấm xe đạp.":
    "W.226 is a triangle warning sign for cyclists crossing – drivers must pay attention. P.110a, on the other hand, bans bicycles.",
  "Sắp tới ngã tư có đèn tín hiệu, nhưng đèn bị cây che khó nhìn. Biển nào báo trước?":
    "A crossroads with traffic lights is coming, but trees make the lights hard to see. Which sign warns in advance?",
  'W.209 "Giao nhau có tín hiệu đèn" vẽ cột đèn ba màu.': 'W.209 "Junction with traffic lights" shows a three-colour light pole.',
  "Ngoài phố, sắp tới ngã tư hai đường cùng cấp, không đường nào ưu tiên, không có đèn. Biển nào báo trước?":
    "In town, a crossroads of two equal roads is coming, with no priority road and no lights. Which sign warns in advance?",
  "W.205a vẽ dấu cộng – nơi đường giao nhau cùng cấp. I.401 lại báo đường em đang đi được ưu tiên.":
    "W.205a shows a plus sign – a junction of equal roads. I.401, by contrast, says the road you are on has priority.",
  "Mọi xe phải dừng hẳn trước vạch rồi mới được đi tiếp. Biển nào?": "All vehicles must come to a full stop before the line before going on. Which sign?",
  'R.122 "Dừng lại" hình bát giác đỏ, chữ STOP: buộc mọi xe dừng lại trước biển hoặc trước vạch.':
    'R.122 "Stop" is a red octagon with the word STOP: all vehicles must stop before the sign or the line.',
  "Phía trước là nút giao có đảo tròn ở giữa. Biển nào BÁO TRƯỚC cho người đi đường?":
    "Ahead is a junction with a round island in the middle. Which sign WARNS road users IN ADVANCE?",
  "W.206 là biển tam giác (báo trước). R.303 cùng hình mũi tên vòng nhưng là biển tròn xanh – lệnh bắt buộc chạy vòng, đặt ngay tại nút giao.":
    "W.206 is a triangle sign (advance warning). R.303 has the same circular arrows but is a round blue sign – a mandatory order to go around, placed right at the junction.",
  "Ngay tại nút giao: biển nào BẮT BUỘC xe muốn chuyển hướng phải chạy vòng quanh đảo?":
    "Right at the junction: which sign REQUIRES vehicles wishing to change direction to go around the island?",
  "Biển tròn nền xanh là biển hiệu lệnh – bắt buộc làm theo. R.303: chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "A round blue sign is a mandatory sign – it must be obeyed. R.303: go around the traffic island in the direction of the arrows.",
  "Phía trước có người và máy móc đang sửa mặt đường. Biển nào báo trước?": "Ahead, people and machines are repairing the road. Which sign warns in advance?",
  'W.227 "Công trường" vẽ người cầm xẻng bên đống vật liệu: giảm tốc, không gây nguy hiểm cho người và máy đang làm việc.':
    'W.227 "Roadworks" shows a person with a shovel by a pile of material: slow down and don\'t endanger the people and machines at work.',
  "Rào thi công chắn phía bên trái, xe phải đi vòng sang bên phải rào. Biển nào đặt trước rào?":
    "A works barrier blocks the left side, so vehicles must go around it on the right. Which sign is placed before the barrier?",
  "R.302a: mũi tên chéo xuống bên phải – đi vòng chướng ngại vật sang phải. R.301d chỉ được rẽ phải ở nơi giao nhau, không phải đi vòng rào.":
    "R.302a: an arrow pointing diagonally down to the right – pass the obstacle on the right. R.301d means turn right only at a junction, not go around a barrier.",
  "Chỗ xe buýt dừng đón trả khách. Biển nào chỉ dẫn chỗ này?": "The place where buses stop for passengers. Which sign marks this place?",
  'I.434a là biển chỉ dẫn (nền xanh, hình chữ nhật), có hình xe buýt và chữ "Bến xe buýt".':
    'I.434a is an information sign (blue, rectangular) with a bus picture and the words "Bến xe buýt" (bus stop).',
  "Biển nào đặt TRƯỚC để báo cho tài xế: sắp tới chỗ người đi bộ cắt ngang?":
    "Which sign is placed BEFORE, to warn drivers: a pedestrian crossing is coming up?",
  "W.224 là biển tam giác cảnh báo: các xe phải giảm tốc độ, nhường người đi bộ. I.423a cùng hình người trên vạch nhưng đặt ngay tại vị trí sang ngang.":
    "W.224 is a triangle warning sign: vehicles must slow down and give way to pedestrians. I.423a has the same person-on-stripes picture but is placed right at the crossing.",
  "Biển nào đặt NGAY TẠI chỗ người đi bộ sang ngang để chỉ dẫn vị trí này?": "Which sign is placed RIGHT AT the pedestrian crossing to mark its location?",
  "I.423a là biển chỉ dẫn nền xanh, trong có tam giác trắng hình người đi trên vạch: chỉ vị trí người đi bộ sang ngang.":
    "I.423a is a blue information sign with a white triangle showing a person on stripes: it marks where pedestrians cross.",
  "Đường rộng, xe chạy nhanh, có cầu vượt cho người đi bộ. Biển nào chỉ dẫn em lên cầu vượt?":
    "A wide road with fast traffic has a pedestrian footbridge. Which sign directs you up to the footbridge?",
  "I.424a vẽ người đi LÊN bậc thang – cầu vượt. I.424c vẽ người đi XUỐNG – hầm chui.":
    "I.424a shows a person going UP steps – a footbridge. I.424c shows a person going DOWN – an underpass.",
  "Có hầm chui dưới đường cho người đi bộ. Biển nào chỉ dẫn lối xuống hầm?": "There is a pedestrian underpass beneath the road. Which sign shows the way down?",
  "I.424c: hầm chui qua đường cho người đi bộ.": "I.424c: pedestrian underpass.",
  "Lối lên cầu này chỉ cho xe chạy, cấm người đi bộ qua lại. Biển nào?": "This bridge ramp is for vehicles only; pedestrians are banned. Which sign?",
  'P.112 "Cấm người đi bộ": vòng đỏ, vạch chéo đỏ trên hình người. R.305 cùng hình người nhưng nền xanh – đường DÀNH CHO người đi bộ.':
    'P.112 "No pedestrians": red ring with a red diagonal stripe over a person. R.305 has the same figure but on blue – a path FOR pedestrians.',
  "Sắp tới cổng trường, học sinh hay đi ngang qua đường. Biển nào nhắc tài xế đi chậm, cẩn thận?":
    "A school gate is coming up, where students often cross. Which sign reminds drivers to go slowly and carefully?",
  'W.225 "Trẻ em" vẽ hai em nhỏ đang chạy: đi chậm và thận trọng vì trẻ em có thể xuất hiện bất ngờ.':
    'W.225 "Children" shows two running children: go slowly and carefully, as children may appear suddenly.',
  "Phía trước đường ngoặt gấp sang bên trái, khuất tầm nhìn. Biển nào báo trước?":
    "Ahead, the road bends sharply to the left with no view. Which sign warns in advance?",
  "W.201a: chỗ ngoặt nguy hiểm vòng bên TRÁI. W.201b vòng bên phải. P.123a là biển cấm rẽ trái – không liên quan.":
    "W.201a: dangerous bend to the LEFT. W.201b bends to the right. P.123a is a no-left-turn sign – not related.",
  "Phía trước là đoạn xuống dốc dài, nguy hiểm. Biển nào báo trước?": "Ahead is a long, dangerous descent. Which sign warns in advance?",
  'W.219 "Dốc xuống nguy hiểm": mặt dốc thấp dần từ trái sang phải. W.220 ngược lại – dốc lên.':
    'W.219 "Dangerous descent": the slope goes down from left to right. W.220 is the opposite – an ascent.',
  "Phía trước là đoạn lên dốc cao, nguy hiểm. Biển nào báo trước?": "Ahead is a steep, dangerous climb. Which sign warns in advance?",
  'W.220 "Dốc lên nguy hiểm": mặt dốc cao dần về phía trước.': 'W.220 "Dangerous ascent": the slope rises ahead.',
  "Vách núi bên đường hay sạt lở đất đá sau mưa. Biển nào báo trước?":
    "The mountainside by the road often sheds soil and rocks after rain. Which sign warns in advance?",
  'W.228a "Đá lở" vẽ đất đá rơi từ vách núi: không dừng, không đỗ xe ở khu vực này sau mưa lớn.':
    'W.228a "Falling rocks" shows rocks falling from a cliff: don\'t stop or park in this area after heavy rain.',
  "Trời mưa phùn, đoạn đèo này mặt đường rất trơn. Biển nào báo trước?": "In drizzle, this mountain pass becomes very slippery. Which sign warns in advance?",
  'W.222a "Đường trơn" vẽ xe trượt với hai vệt bánh ngoằn ngoèo: giảm tốc độ, thận trọng.':
    'W.222a "Slippery road" shows a skidding car with two wiggly tyre tracks: slow down and be careful.',
  "Đường dẫn xuống bến phà sang sông. Biển nào báo trước?": "The road leads down to a ferry landing across the river. Which sign warns in advance?",
  'W.217 "Bến phà" vẽ ô tô trên phà, dưới là sóng nước: người tham gia giao thông phải tuân theo nội quy bến phà.':
    'W.217 "Ferry landing" shows a car on a ferry above waves: road users must follow the ferry landing rules.',
  "Đường dẫn xuống bến dốc và dài, xe dễ trôi về phía mép nước. Biển nào báo trước?":
    "The road down to the landing is long and steep; vehicles can easily roll towards the water's edge. Which sign warns in advance?",
  'W.219 "Dốc xuống nguy hiểm" vẽ dốc đi xuống từ trái sang phải. W.220 vẽ ngược lại là dốc LÊN. Xuống dốc ra bến: bóp phanh đều, đi chậm, không thả trôi.':
    'W.219 "Dangerous descent" shows a slope going down from left to right. W.220 shows the opposite – an ASCENT. Going down to the landing: brake steadily, go slowly, don\'t coast.',
  "Cầu dẫn xuống phà hẹp, chỉ một xe đi được. Biển nào bắt em dừng lại nhường xe đang đi ngược chiều lên bến?":
    "The ramp down to the ferry is narrow – only one vehicle at a time. Which sign makes you stop and give way to vehicles coming up the landing towards you?",
  "P.132 là biển tròn viền đỏ, có hai mũi tên ngược chiều: em phải dừng lại nhường xe đi ngược chiều. I.406 cũng hai mũi tên nhưng là biển vuông nền xanh – ngược lại, chiều của em được ưu tiên đi trước.":
    "P.132 is a round sign with a red border and two opposite arrows: you must stop and give way to oncoming vehicles. I.406 also has two arrows but is a square blue sign – the opposite: your direction has priority.",
  "Sát bến phà, đường phải luôn thông thoáng cho xe lên xuống phà. Biển nào cấm cả dừng xe lẫn đỗ xe?":
    "Right by the ferry landing, the road must always be clear for vehicles boarding and leaving. Which sign bans both stopping and parking?",
  "P.130 có HAI vạch chéo đỏ: cấm cả dừng lẫn đỗ. P.131a chỉ có MỘT vạch chéo: cấm đỗ, nhưng vẫn được dừng chốc lát.":
    "P.130 has TWO red diagonal stripes: no stopping and no parking. P.131a has only ONE stripe: no parking, but a brief stop is allowed.",
  "Em đang ngồi trên đò giữa sông. Báo hiệu nào trên bờ báo cho tàu thuyền: phía trước có bến khách ngang sông?":
    "You are sitting on a boat in the middle of the river. Which signal on the bank tells vessels: a river-crossing passenger landing is ahead?",
  "Báo hiệu đường thủy C4.6 nền xanh lam, vẽ con phà màu trắng trên dải nước: tàu thuyền đi qua phải thận trọng. Biển này khác biển W.217 tam giác vàng ở đường bộ.":
    "Waterway signal C4.6 is blue with a white ferry on a strip of water: passing vessels must be careful. It differs from the yellow triangle road sign W.217.",
  "Gần bến đò nước sâu, tàu thuyền qua lại liên tục. Báo hiệu nào cấm mọi hình thức bơi lội?":
    "Near the boat landing the water is deep and vessels pass constantly. Which signal bans all swimming?",
  "C1.15 vẽ người bơi trên sóng nước, có viền và gạch chéo đỏ: cấm bơi lội. Thấy báo hiệu này, em tuyệt đối không xuống tắm, bơi, kể cả khi đi cùng bạn bè.":
    "C1.15 shows a swimmer on waves with a red border and red diagonal stripe: no swimming. When you see this signal, never go in to bathe or swim, even with friends.",
  "Đò nhỏ đang đón khách ở bến. Báo hiệu nào bắt tàu thuyền chạy qua phải hạn chế tạo sóng?":
    "A small boat is picking up passengers at the landing. Which signal requires passing vessels to limit their waves?",
  "C1.6 vẽ hai làn sóng: người lái tàu phải điều khiển để hạn chế tạo sóng, không gây nguy hiểm cho đò nhỏ và người đang lên xuống bến.":
    "C1.6 shows two waves: boat operators must steer so as to limit waves and not endanger small boats and people boarding or landing.",
  "Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15)": "Road Law No. 35/2024/QH15 (Article 8 as amended by Law No. 118/2025/QH15)",
  "Đường thôn là đường trong khu vực thôn; đường trục nối thôn với khu vực sản xuất nông nghiệp, lâm nghiệp và cơ sở sản xuất, kinh doanh khác trên địa bàn thôn;":
    "Village roads are roads within a village area; trunk roads linking a village with agricultural and forestry production areas and other production and business establishments in the village;",
  "Đường đô thị là đường trong phạm vi địa giới hành chính nội thành, nội thị, bao gồm: đường cao tốc đô thị, đường phố, đường ngõ, ngách, kiệt, hẻm trong đô thị;":
    "Urban roads are roads within the administrative boundaries of inner cities and towns, including: urban expressways, streets, and urban alleys and lanes;",
  "Luật Đường bộ số 35/2024/QH15": "Road Law No. 35/2024/QH15",
  "Đối với trường hợp quy định tại khoản 2 Điều này, trong quá trình thi công, tổ chức, cá nhân thi công trên đường bộ đang khai thác thực hiện đầy đủ quy định trong giấy phép thi công; phải bố trí người cảnh báo, hướng dẫn giao thông, bố trí báo hiệu, rào chắn tạm thời tại nơi thi công và thực hiện các biện pháp bảo đảm giao thông, bảo vệ môi trường và các nội dung khác; người tham gia các hoạt động thi công, bảo trì trên đường bộ đang khai thác phải mặc trang phục bảo hộ lao động có báo hiệu an toàn; máy móc thi công phải lắp thiết bị cảnh báo trên phương tiện.":
    "For the cases specified in clause 2 of this Article, during construction, organisations and individuals working on roads in operation shall fully comply with the construction permit; they must assign people to give warnings and direct traffic, place temporary signs and barriers at the worksite, and take measures to ensure traffic, protect the environment and other matters; people taking part in construction and maintenance on roads in operation must wear protective work clothing with safety markings; construction machines must be fitted with warning devices.",
  "Luật Đường sắt số 95/2025/QH15": "Railway Law No. 95/2025/QH15",
  "Lấn, chiếm hành lang an toàn giao thông đường sắt, phạm vi bảo vệ công trình đường sắt; tự mở lối đi qua đường sắt khi chưa được cơ quan có thẩm quyền cho phép.":
    "Encroaching on or occupying the railway traffic safety corridor or the protection zone of railway works; opening one's own crossing over the railway without permission from the competent authority.",
  "Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026)":
    "Law on Inland Waterway Traffic (consolidated text No. 56/VBHN-VPQH of 23/3/2026)",
  "Sức chở người của phương tiện là số lượng người tối đa được phép chở trên phương tiện, trừ thuyền viên, người lái phương tiện và trẻ em dưới một tuổi.":
    "The passenger capacity of a vessel is the maximum number of people permitted on board, excluding crew members, the operator and children under one year old.",
  "Bến thủy nội địa là công trình độc lập có quy mô nhỏ, gồm vùng đất và vùng nước trước bến để phương tiện neo đậu, xếp dỡ hàng hóa, đón trả hành khách và thực hiện dịch vụ hỗ trợ khác. Bến thủy nội địa gồm bến hàng hóa, bến hành khách, bến tổng hợp, bến khách ngang sông, bến chuyên dùng.":
    "An inland waterway landing is a small independent facility, comprising the land area and the water area in front of it, for vessels to anchor, load and unload goods, pick up and drop off passengers and carry out other support services. Inland waterway landings include cargo landings, passenger landings, general landings, river-crossing passenger landings and special-purpose landings.",
  "Chở hàng hóa độc hại, dễ cháy, dễ nổ, động vật lớn chung với hành khách; chở quá sức chở người của phương tiện hoặc quá vạch dấu mớn nước an toàn.":
    "Carrying toxic, flammable or explosive goods or large animals together with passengers; carrying more than the vessel's passenger capacity or beyond the safe load line.",
  "Thân phương tiện phải chắc chắn, không bị rò nước vào bên trong; phương tiện phải thắp một đèn có ánh sáng trắng ở nơi dễ nhìn nếu hoạt động vào ban đêm; phương tiện chở người phải có đủ chỗ cho người ngồi cân bằng trên phương tiện và có đủ áo phao hoặc dụng cụ cứu sinh cho số người được phép chở trên phương tiện;":
    "The hull must be sound and not leak; if operating at night the vessel must show a white light in an easily visible place; passenger vessels must have enough seats for people to sit balanced on board and enough life jackets or life-saving equipment for the number of people permitted on board;",
  "Khi có giông, bão không được cho phương tiện rời cảng, bến, nếu phương tiện đang hành trình thì phải tìm nơi trú ẩn an toàn.":
    "During thunderstorms or storms, vessels must not leave port or landing; vessels already under way must find a safe shelter.",
  "Có đủ dụng cụ cứu sinh còn hạn sử dụng và bố trí đúng nơi quy định;": "Have enough in-date life-saving equipment placed where required;",
  "Hướng dẫn hành khách lên, xuống; sắp xếp hàng hóa, hành lý; hướng dẫn hành khách ngồi bảo đảm ổn định phương tiện;":
    "Guide passengers on and off; arrange goods and luggage; guide passengers to sit so as to keep the vessel stable;",
  "Chỉ được cho phương tiện rời bến khi hành khách đã ngồi ổn định, hàng hóa, hành lý, xe máy, xe đạp đã xếp gọn gàng và sau khi đã kiểm tra phương tiện không chìm quá vạch dấu mớn nước an toàn;":
    "Only let the vessel leave the landing when passengers are seated, goods, luggage, motorbikes and bicycles are neatly stowed, and after checking that the vessel is not below the safe load line;",
  "Không chở người quá sức chở người của phương tiện, chở hàng hóa quá trọng tải quy định.":
    "Do not carry more people than the vessel's passenger capacity, or goods beyond the prescribed load.",
  "Hành khách phải tuyệt đối tuân theo sự hướng dẫn của thuyền trưởng, người lái phương tiện.":
    "Passengers must strictly follow the instructions of the captain or the vessel operator.",
  "Có mặt tại nơi xuất phát đúng thời gian đã thoả thuận; chấp hành nội quy vận chuyển và hướng dẫn về an toàn của thuyền trưởng hoặc người lái phương tiện;":
    "Be at the departure point at the agreed time; comply with the transport rules and the safety instructions of the captain or vessel operator;",
  "Điều {n}": "Article {n}",
  "điều {n}": "article {n}",
  "khoản {n}": "clause {n}",
  "điểm {x}": "point {x}",
  "Ghép biển báo · {n} loại đường": "Sign matching · {n} road types",
  "Con đường đến trường": "The road to school",
  "Mỗi trạm là một đoạn đường em hay đi qua: nhận ra đó là loại đường gì, biết cách đi an toàn, rồi ghép đúng biển báo vào cảnh.":
    "Each stop is a stretch of road you often travel: recognise what kind of road it is, learn how to go safely, then match the right sign to the scene.",
  "Chọn tuyến giống đường em đi học": "Choose the route most like your way to school",
  "Trạm {n}": "Stop {n}",
  "Đã hoàn thành": "Completed",
  "Tới trường an toàn!": "Safely at school!",
  "Tất cả {n} loại đường": "All {n} road types",
  "Cảnh minh hoạ: {ten}": "Illustration: {ten}",
  "Nguồn và giới hạn": "Sources and limitations",
  "Tên, ý nghĩa biển báo theo QCVN 41:2024/BGTVT; cách đi an toàn trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ 2024, Luật Đường bộ 2024 (Điều 8 đã sửa đổi năm 2025) và Luật Đường sắt 2025. Cảnh vẽ là minh hoạ, không theo tỉ lệ thật. Nội dung đang chờ thầy cô đối chiếu.":
    "Sign names and meanings follow QCVN 41:2024/BGTVT; safe-travel advice quotes verbatim the 2024 Law on Road Traffic Order and Safety, the 2024 Road Law (Article 8 amended in 2025) and the 2025 Railway Law (translations are for reference). Scenes are illustrations, not to scale. Content is awaiting review by teachers.",
  "1. Nhận diện": "1. Recognise",
  "2. Đi an toàn": "2. Go safely",
  "3. Ghép biển": "3. Match signs",
  "Lời khuyên an toàn (không trích điều luật)": "Safety advice (no legal quote)",
  "Báo hiệu số {so} “{ten}”": "Signal {so} “{ten}”",
  "Biển số {so} “{ten}”": "Sign {so} “{ten}”",
  "Báo hiệu đường thủy nội địa – {nguon}": "Inland waterway signal – {nguon}",
  "Em ghép đúng {dung}/{tong} biển (mức Dễ).": "You matched {dung}/{tong} signs correctly (Easy level).",
  "Em ghép đúng {dung}/{tong} biển (mức Khó).": "You matched {dung}/{tong} signs correctly (Hard level).",
  "Chơi lại": "Play again",
  "Thử mức Khó": "Try Hard level",
  "Mức độ": "Level",
  Dễ: "Easy",
  Khó: "Hard",
  "Đúng {n} biển": "{n} correct",
  "Mức Dễ: các biển cùng hình dạng – nhìn kỹ hình vẽ bên trong.": "Easy level: the signs share the same shape – look closely at the picture inside.",
  "Mức Khó: biển tròn, tam giác, vuông xen kẽ, hình vẽ gần giống – phải hiểu ý nghĩa từng loại biển.":
    "Hard level: round, triangular and square signs mixed, with similar pictures – you must understand what each type of sign means.",
  "Phương án biển {n}": "Sign option {n}",
  "Xác nhận biển này": "Confirm this sign",
  "Bấm một biển để gắn thử lên trụ trong tranh, ưng rồi bấm “Xác nhận”.": "Tap a sign to try it on the post in the picture; when you're happy, tap “Confirm”.",
  "Đúng rồi!": "Correct!",
  "Chưa đúng.": "Not quite.",
  "Biển em chọn có nghĩa khác:": "The sign you chose means something else:",
  "Câu tiếp": "Next question",
  "Xem kết quả": "See results",
  "Con đường đến trường · Trạm {so}/{tong}": "The road to school · Stop {so}/{tong}",
  "Bản đồ các trạm": "Map of stops",
  "Các bước": "Steps",
  "Đây là đường gì?": "What kind of road is this?",
  "Tiếp: Đi an toàn": "Next: Go safely",
  "Đi qua đoạn đường này thế nào cho an toàn?": "How do you get through this stretch safely?",
  "Còn chờ văn bản": "Awaiting documents",
  "Tiếp: Ghép biển": "Next: Match signs",
  "Ghép đúng biển vào cột “?”": "Put the right sign on the “?” post",
  "Chưa có câu hỏi": "No questions yet",
  "Trạm này đang được thầy cô soạn câu ghép biển – em xem trạm khác nhé.":
    "Teachers are still writing sign-matching questions for this stop – try another stop.",
  "Trạm tiếp:": "Next stop:",
  "{nguon} – báo hiệu số {so} “{ten}”": "{nguon} – signal {so} “{ten}”",
  "{nguon} – biển số {so} “{ten}”": "{nguon} – sign {so} “{ten}”",
};
export default dict;
