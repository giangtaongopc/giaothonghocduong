// Từ điển SEO (tiêu đề, mô tả trang, HTML xuất sẵn) (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Mũ bảo hiểm đạt chuẩn: cấu tạo, nhãn và dấu CR": "Motorcycle Helmets in Vietnam: Parts, Labels and CR Mark",
  "Xem các loại mũ bảo hiểm và từng bộ phận. Học cách đọc nhãn, nhận ra dấu hợp quy CR và chọn mũ vừa đầu.":
    "Explore helmet types and parts, read product labels, identify Vietnam’s CR conformity mark and choose a helmet that fits.",
  "Nhận biết xe trên đường: xe đạp điện, xe máy và ô tô": "Vehicle Types in Vietnam: E-Bikes, Motorcycles and Cars",
  "Phân biệt các loại xe qua đặc điểm nhận biết, xem xe nào thuộc nhóm ưu tiên và thực hành ghép biển báo với xe.":
    "Identify vehicles by their features, recognise priority vehicles and practise matching road signs to vehicles.",
  "Cấu tạo xe đạp, xe điện và xe máy qua mô hình 3D": "Bicycle, E-Bike and Motorbike Parts in 3D",
  "Bóc tách mô hình 3D để xem từng bộ phận của xe. Chọn phanh, đèn hoặc bộ phận khác để đọc công dụng và căn cứ liên quan.":
    "Take apart 3D models to explore brakes, lights and other parts, and read about their functions and relevant standards in Vietnam.",
  "Kiểm tra xe trước khi đi: phanh, đèn, còi và lốp": "Pre-Ride Checks: Brakes, Lights, Horn and Tyres",
  "Thử kiểm tra xe đạp, xe điện hoặc xe gắn máy. Quan sát từng bộ phận, chọn Đạt hoặc Cần sửa rồi quyết định xe có nên đi tiếp.":
    "Inspect a bicycle, electric two-wheeler or moped in this Vietnam road safety exercise. Decide which parts pass and which need repair.",
  "Sạc pin xe điện an toàn: nhận ra nguy cơ cháy": "Charging E-Bikes Safely: Spot Fire Hazards",
  "Tìm nguy cơ trong góc sạc mô phỏng, từ sạc qua đêm đến đồ dễ cháy gần xe, rồi đọc cách sửa từng lỗi.":
    "Spot hazards in a simulated charging area, including overnight charging and nearby flammable items, in this Vietnam road safety activity.",
  "Con đường đến trường: cách đi an toàn và ghép biển báo": "Routes to School in Vietnam: Safe Travel and Road Signs",
  "Qua 13 trạm, nhận biết các đoạn đường thường gặp như ngã tư, vòng xuyến và cổng trường, rồi luyện chọn biển báo phù hợp.":
    "Explore 13 stops, from crossroads and roundabouts to the school gate. Learn how to travel safely and match signs to each scene.",
  "Điểm nguy hiểm trên đường đến trường qua ảnh học sinh": "School-Route Hazards in Vietnam: Student Photo Reports",
  "Xem học sinh ghi nhận những điểm nguy hiểm trên đường đến trường. Thầy cô duyệt bài trước khi đăng, khuôn mặt và biển số được làm mờ.":
    "See how students document hazards on the way to school. Teachers review submissions before publication, with faces and licence plates blurred.",
  "Đi trong ngõ, hẻm an toàn: mép đường và lối ra khuất": "Narrow Alleys in Vietnam: Walking and Blind Exits",
  "Nhận biết ngõ hẹp, học cách đi bộ khi không có vỉa hè và quan sát khi xe đạp ra đầu ngõ bị che tầm nhìn.":
    "Learn where to walk when there is no pavement and what to watch for when cycling out of an alley with a blocked view.",
  "Đi đường làng an toàn: gia súc, ổ gà và biển cảnh báo": "Vietnam’s Village Roads: Livestock, Potholes and Signs",
  "Tập nhận biết biển cảnh báo gia súc và đường gồ ghề. Học cách quan sát, giảm tốc và chờ khi có vật nuôi qua đường.":
    "Recognise signs for livestock and uneven roads, and learn to slow down, look around and wait for animals to cross.",
  "Qua cầu hẹp và đường ngầm: nhường xe, tránh nước tràn": "Narrow Bridges and Flooded Crossings in Vietnam",
  "Học khi nào nên chờ ở đầu cầu hẹp và vì sao phải tránh đường ngầm có nước tràn. Luyện nhận biết biển báo phù hợp.":
    "Learn when to wait for traffic at a narrow bridge, why to avoid flowing water over a low crossing, and how to recognise the warning signs.",
  "Qua đường ngang đường sắt: đèn đỏ, rào chắn và vạch dừng": "Railway Crossings in Vietnam: Lights, Barriers and Stop Lines",
  "Nhận biết tín hiệu đường ngang, nơi dừng trước vạch và cách quan sát hai phía tại chỗ không có người gác hoặc rào chắn.":
    "Recognise crossing signals, learn where to stop and how to look both ways at a crossing without a guard or barrier.",
  "Đi đường phố lớn: làn xe đạp và điểm mù xe tải, xe buýt": "Busy Streets in Vietnam: Cycle Lanes and Vehicle Blind Spots",
  "Nhận biết phần đường dành cho xe thô sơ và những vị trí tài xế xe tải, xe buýt khó nhìn thấy khi đi trên đường nhiều làn.":
    "Recognise lanes for bicycles and learn where truck and bus drivers may not see you on a multi-lane street.",
  "Qua ngã tư an toàn: đèn giao thông, vạch dừng và xe rẽ": "Crossroads in Vietnam: Traffic Lights, Stop Lines and Turns",
  "Học cách đọc tín hiệu đèn, nhận biết vạch dừng và quan sát xe rẽ khi đi bộ qua đường ở ngã tư.":
    "Read traffic lights, identify the stop line and watch for turning vehicles when crossing at an intersection.",
  "Qua vòng xuyến: nhận biết biển và nhường đường đúng bên": "Roundabouts in Vietnam: Signs and Who Has Priority",
  "So sánh nút giao có và không có báo hiệu vòng xuyến để biết phải nhường xe từ phía nào. Luyện nhận biết biển báo.":
    "Compare junctions with and without roundabout signs to learn which direction to give way to, then practise recognising the signs.",
  "Đi qua đoạn đường thi công an toàn: cách đi và biển báo": "Roadworks in Vietnam: Warning Signs and Safe Routes",
  "Nhận biết biển công trường, rào chắn và lối đi được hướng dẫn. Tập quan sát và giảm tốc khi đường thu hẹp.":
    "Recognise roadwork signs, barriers and the route you are directed to take. Practise looking ahead and slowing down where the road narrows.",
  "Đi xe buýt đến trường: chờ xe, lên xuống và qua đường": "Bus Stops in Vietnam: Boarding, Getting Off and Crossing",
  "Học cách chờ và lên xuống ở điểm dừng xe buýt, nhận biết biển điểm dừng và chọn lúc, chỗ an toàn để qua đường sau khi xuống.":
    "Learn where to wait, recognise the bus-stop sign and choose when and where to cross after getting off.",
  "Đi bộ qua đường an toàn: vạch kẻ, đèn và cầu vượt": "Crossing Roads in Vietnam: Signals, Crosswalks and Footbridges",
  "Nhận biết nơi sang đường dành cho người đi bộ. Học cách quan sát và ra hiệu khi không có đèn, vạch kẻ, cầu vượt hay hầm chui.":
    "Find designated crossing places and learn to check traffic and signal when no crossing facility is available.",
  "An toàn trước cổng trường: đi trên vỉa hè và qua đường": "School Gates in Vietnam: Walking and Crossing Safely",
  "Nhận biết biển cảnh báo trẻ em. Học cách đi trên vỉa hè và qua đường tại vạch khi cổng trường đông lúc tan học.":
    "Recognise the children warning sign and learn to use the pavement and designated crossing at busy school dismissal times.",
  "Đi đường đèo an toàn: cua gấp, dốc và đá lở": "Mountain Roads in Vietnam: Sharp Bends, Slopes and Rockfalls",
  "Nhận biết biển cua nguy hiểm, dốc và đá lở. Học cách quan sát, giảm tốc khi đường hẹp, trơn hoặc có sương.":
    "Recognise warning signs for bends, slopes and rockfalls, and learn when to slow down on narrow, slippery or foggy roads.",
  "Qua bến phà, bến đò an toàn: lên xuống và mặc áo phao": "Ferries in Vietnam: Boarding, Disembarking and Life Jackets",
  "Học cách xếp hàng, lên xuống theo hướng dẫn và mặc áo phao khi đi đò. Nhận biết biển báo ở bến và trên đường thủy.":
    "Learn to queue, follow boarding instructions and wear a life jacket on a passenger boat. Recognise signs at ferry landings and on waterways.",
  "Giao Thông Học Đường – Luật giao thông Việt Nam và điểm mù": "Vietnam Traffic Rules & 3D Blind Spots | Giao Thông Học Đường",
  "Giao Thông Học Đường (giaothonghocduong.com) giúp học sinh học luật giao thông Việt Nam, luyện nhường đường và khám phá điểm mù xe lớn bằng mô phỏng 3D.":
    "Learn Vietnam’s traffic rules, practise right of way and explore truck blind spots in 3D with Giao Thông Học Đường (giaothonghocduong.com).",
  "Biển báo quanh trường: 4 nhóm biển thường gặp": "Vietnam Road Signs Around Schools: 4 Common Groups",
  "Giao Thông Học Đường – Đi học an toàn": "Giao Thông Học Đường – Travel to school safely",
  "Giao Thông Học Đường (giaothonghocduong.com) – website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, tình huống 3D và trò chơi.":
    "Giao Thông Học Đường (giaothonghocduong.com) – a free website that helps students understand traffic rules and the blind spots of large vehicles through short lessons, 3D situations and games.",
  "7 bài kiến thức an toàn giao thông cho học sinh": "7 road safety lessons for students",
  "Biển báo quanh trường, xe đạp điện, mũ bảo hiểm, đi đúng làn, qua giao lộ, đi bộ qua đường, điểm mù xe lớn – mỗi bài khoảng 3 phút, có câu hỏi ôn tập và căn cứ luật.":
    "Signs around school, e-bikes, helmets, staying in lane, crossing junctions, walking and crossing the road, blind spots of large vehicles – each lesson takes about 3 minutes, with review questions and legal references.",
  "Hỏi – đáp an toàn giao thông, điểm mù xe lớn": "Road safety Q&A – blind spots of large vehicles",
  "Điểm mù xe tải ở đâu, dừng đèn đỏ cạnh xe lớn đứng chỗ nào, xe đạp điện đi làn nào, nhường đường ở vòng xuyến… – trả lời ngắn, kèm nguyên văn Luật 36/2024/QH15.":
    "Where are a truck's blind spots, where to stop at a red light next to a large vehicle, which lane e-bikes use, giving way at roundabouts… – short answers with the original text of Law 36/2024/QH15.",
  "Tình huống trên đường đến trường – luyện xử lý 60 giây": "Situations on the way to school – 60-second practice",
  "Các tình huống 3D trên đường đến trường: xem cảnh, dừng đúng lúc nguy hiểm, chọn cách xử lý và thấy hậu quả, kèm giải thích và căn cứ luật.":
    "3D situations on the way to school: watch the scene, stop at the moment of danger, choose what to do and see the consequences, with explanations and legal references.",
  "Tình huống biến đổi – mỗi lần chơi một cảnh mới": "Varied situations – a new scene every time you play",
  "Máy tự sinh cảnh mới từ các tình huống đã duyệt: đổi xe, tốc độ, vị trí nhưng giữ nguyên bài học, có bảng xếp hạng.":
    "The computer generates new scenes from reviewed situations: different vehicles, speeds and positions with the same lesson, plus a leaderboard.",
  "Xe nào đi trước? Luyện nhường đường theo luật": "Who goes first? Practise right-of-way rules",
  "Máy tự sinh ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên và tự giải theo Luật 36/2024/QH15, lời giải từng bước có căn cứ.":
    "The computer generates T-junctions, crossroads and roundabouts with signs, lights and priority vehicles, and solves them under Law 36/2024/QH15 with step-by-step, referenced solutions.",
  "Tự dựng ngã tư – đặt xe, chọn đèn, xem lời giải": "Build your own crossroads – place vehicles, set the lights, see the solution",
  "Tự đặt xe vào ngã tư, chọn đèn tín hiệu chạy theo chu kỳ, đèn mũi tên hoặc biển ưu tiên; lời giải xe nào đi trước tự cập nhật theo màu đèn.":
    "Place vehicles at a crossroads, choose cycling traffic lights, arrow lights or priority signs; the solution for who goes first updates with the light colour.",
  "Thi thử sa hình A1 mô phỏng 3D": "A1 riding test practice in 3D",
  "Chạy thử 4 bài sa hình hạng A1 (hình số 8, đường thẳng, vạch cản, gồ ghề) trên điện thoại, bàn phím hoặc tay cầm game, chấm 100 điểm.":
    "Practise the 4 class A1 course exercises (figure 8, straight line, obstacle lines, bumpy road) on a phone, keyboard or game controller, scored out of 100.",
  "Góc nhìn tài xế – điểm mù xe lớn 3D": "Driver's view – blind spots of large vehicles in 3D",
  "Ngồi ghế tài xế xe lớn trong cảnh 3D trên đường đến trường: nhận ra điểm mù, chọn chỗ dừng an toàn, nhận huy hiệu.":
    "Sit in the driver's seat of a large vehicle in a 3D scene on the way to school: spot the blind spots, choose a safe place to stop and earn badges.",
  "Góc nhìn đa tình huống – điểm mù xe lớn qua 8 tình huống": "Multi-situation view – blind spots of large vehicles in 8 situations",
  "Ngồi ghế tài xế xe tải, xe buýt, container, xe bồn, xe trộn bê tông trong 8 tình huống có đèn tín hiệu thật: rẽ phải, lùi, chuyển làn, cổng trường, ban đêm. Gương chiếu hậu thật trên mọi xe.":
    "Sit in the driver's seat of a truck, bus, container truck, tanker or concrete mixer in 8 situations with real traffic lights: turning right, reversing, changing lanes, at the school gate, at night. Real mirrors on every vehicle.",
  "Chơi nhanh – thi cả lớp bằng mã 6 số": "Quick play – a whole-class quiz with a 6-digit code",
  "Thầy cô tạo phòng, học sinh vào bằng mã 6 chữ số, chơi câu hỏi an toàn giao thông theo đội, chiếu kết quả lên máy chiếu.":
    "The teacher creates a room, students join with a 6-digit code, answer road safety questions in teams and see the results on the projector.",
  "Hoạt động – album ảnh, bài viết, video": "Activities – photo albums, posts, videos",
  "Album ảnh, bài viết và video các buổi trải nghiệm an toàn giao thông, thi đấu, gian hàng của Giao Thông Học Đường cùng bài học sinh gửi.":
    "Photo albums, posts and videos from Giao Thông Học Đường road safety sessions, competitions and booths, plus posts sent in by students.",
  "Điểm nguy hiểm quanh trường – học sinh gửi": "Dangerous spots around school – sent in by students",
  "Học sinh chụp và kể lại những chỗ nguy hiểm trên đường đến trường; thầy cô duyệt trước khi đăng, khuôn mặt và biển số đã được làm mờ.":
    "Students photograph and describe dangerous spots on the way to school; teachers review them before posting, and faces and licence plates are blurred.",
  "Gửi bài điểm nguy hiểm quanh trường": "Report a dangerous spot around school",
  "Học sinh gửi ảnh và mô tả một chỗ nguy hiểm trên đường đến trường.": "Students send a photo and description of a dangerous spot on the way to school.",
  "Yêu cầu gỡ ảnh": "Request photo removal",
  "Cách yêu cầu gỡ ảnh có em hoặc con em mình trên trang Hoạt động của Giao Thông Học Đường.":
    "How to request removal of a photo showing you or your child on the Giao Thông Học Đường Activities page.",
  "Bảng xếp hạng": "Leaderboard",
  "Bảng xếp hạng theo ngày, tuần, tháng, theo trường và lớp của người chơi Giao Thông Học Đường.":
    "Giao Thông Học Đường player leaderboards by day, week and month, by school and by class.",
  "Tra cứu chứng nhận": "Certificate lookup",
  "Tra cứu chứng nhận hoàn thành do Giao Thông Học Đường cấp bằng mã chứng nhận.":
    "Look up a completion certificate issued by Giao Thông Học Đường using its certificate code.",
  "Tính minh bạch – nguồn và độ chính xác": "Transparency – sources and accuracy",
  "Nội dung luật trên Giao Thông Học Đường lấy từ đâu, đối chiếu thế nào, phần nào là lời khuyên an toàn chứ không phải câu chữ của luật.":
    "Where the legal content on Giao Thông Học Đường comes from, how it is checked, and which parts are safety advice rather than the wording of the law.",
  "Nguồn tài liệu và tài nguyên": "Sources and resources",
  "Danh sách văn bản, tài liệu, phông chữ, thư viện và tài nguyên dùng trong Giao Thông Học Đường.":
    "The documents, materials, fonts, libraries and resources used in Giao Thông Học Đường.",
  "Chính sách dữ liệu": "Data policy",
  "Giao Thông Học Đường thu những dữ liệu gì của học sinh, dùng để làm gì và cách xoá.":
    "What data Giao Thông Học Đường collects about students, what it is used for and how to delete it.",
  "Điều khoản sử dụng": "Terms of use",
  "Điều khoản sử dụng website Giao Thông Học Đường (giaothonghocduong.com).": "Terms of use for the Giao Thông Học Đường website (giaothonghocduong.com).",
  "Trang chủ": "Home",
  "Kiến thức": "Knowledge",
  "Điểm mù xe lớn": "Blind spots of large vehicles",
  "An toàn": "Safe",
  "Suýt va chạm": "Near miss",
  "Va chạm": "Collision",
  "Tình huống": "Situations",
  "Góc nhìn đa tình huống": "Multi-situation viewpoints",
  "Giao Thông Học Đường": "Giao Thông Học Đường",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "Law on Road Traffic Order and Safety No. 36/2024/QH15",
  "bản dịch tham khảo": "reference translation",
  "Nguyên văn tiếng Việt:": "Original Vietnamese:",
  "Điểm mù xe lớn 3D": "Blind spots of large vehicles in 3D",
  "Tình huống trên đường đến trường": "Situations on the way to school",
  "Xe nào đi trước?": "Which vehicle goes first?",
  "Sa hình A1": "A1 riding test course",
  "Hỏi – đáp": "Q&A",
  "Mục chính": "Main menu",
  "Giao Thông Học Đường là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước.":
    "Giao Thông Học Đường is a student project, not an official government information site.",
  "Facebook Giao thông học đường": "Giao thông học đường Facebook page",
  "Nguồn và độ chính xác": "Sources and accuracy",
  "Giao Thông Học Đường (giaothonghocduong.com) là website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn: học bài ngắn trước, rồi luyện bằng cảnh 3D, tình huống trên đường đến trường và trò chơi. Chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.":
    "Giao Thông Học Đường (giaothonghocduong.com) is a free website that helps students understand traffic rules and the blind spots of large vehicles: first short lessons, then practice with 3D scenes, situations on the way to school and games. It runs straight in the browser on computers and phones, with nothing to install.",
  Học: "Learn",
  "Điểm mù 6 loại xe lớn (3D)": "Blind spots of 6 types of large vehicles (3D)",
  "Luyện tập": "Practice",
  "Tự dựng ngã tư": "Build your own intersection",
  "Chơi nhanh cả lớp": "Whole-class quick play",
  "Câu hỏi thường gặp": "Frequently asked questions",
  "Khám phá kiến thức giao thông": "Discover traffic knowledge",
  "Bài {n}: {x}": "Lesson {n}: {x}",
  "Điều cần nhớ": "Key points",
  "Thẻ ghi nhớ": "Flashcards",
  "Câu hỏi ôn tập": "Review questions",
  "Đáp án: {x}.": "Answer: {x}.",
  Nguồn: "Sources",
  "Điểm mù của {xe}": "Blind spots of the {xe}",
  "Các vùng điểm mù": "Blind spot zones",
  "Ba điều cần nhớ": "Three things to remember",
  "Thông tin thêm": "More information",
  "Nguồn: {x}": "Source: {x}",
  "Luật nói gì?": "What does the law say?",
  "Xem điểm mù các loại xe khác": "See the blind spots of other vehicles",
  "Bài học": "Lesson",
  "Kỹ năng an toàn (không phải câu chữ của luật): {x}": "Safety skill (not the wording of the law): {x}",
  "Căn cứ": "Legal basis",
  "Trên web, tình huống chạy bằng cảnh 3D: xem, dừng đúng lúc nguy hiểm, chọn cách xử lý rồi thấy hậu quả.":
    "On the website, the situation plays as a 3D scene: watch, stop at the moment of danger, choose what to do and see the consequences.",
  "Hỏi – đáp an toàn giao thông": "Road safety Q&A",
  "(Lời khuyên an toàn – không phải câu chữ của luật.)": "(Safety advice – not the wording of the law.)",
  "Căn cứ: Luật 36/2024/QH15, {dieu}, {khoan}.": "Legal basis: Law 36/2024/QH15, {dieu}, {khoan}.",
  "Trang này là ứng dụng chạy trên trình duyệt – hãy mở bằng trình duyệt có bật JavaScript để sử dụng.":
    "This page is an app that runs in the browser – please open it in a browser with JavaScript enabled.",
  "Luật 36/2024/QH15": "Law 36/2024/QH15",
  "Xe lớn: {xe}": "Large vehicle: {xe}",
  "ban đêm": "night",
  "Bài học: {x}": "Lesson: {x}",
  "Lời khuyên an toàn: {x}": "Safety advice: {x}",
  "Căn cứ: {x}.": "Legal basis: {x}.",
  "Góc nhìn đa tình huống – điểm mù xe lớn": "Multi-situation view – blind spots of large vehicles",
  "Người chơi tự chọn tình huống, không cần theo thứ tự. Mỗi tình huống: đèn tín hiệu đổi màu thật, người đi đường và xe cộ chạy thật; theo dõi kính chắn gió và gương chiếu hậu, chạm vào người mình thấy, tự quyết định lúc nào cho xe đi – rồi xem lại từ trên cao, kèm căn cứ luật trích nguyên văn.":
    "Players choose any situation, in any order. In each one, traffic lights really change colour and people and vehicles really move; watch the windscreen and mirrors, tap the people you see, decide when to move off – then replay from above, with the legal basis quoted in full.",
  "Hai chế độ: Ít xe (chỉ người, xe thuộc tình huống) và Nhiều xe (thêm dòng ô tô, xe máy, xe buýt… dừng đèn đỏ, xếp hàng). Khi xem lại có thể ngồi vào xe khác – xe máy, xe đạp điện, ô tô, xe buýt – để thấy gương chiếu hậu của chính xe đó.":
    "Two modes: Few vehicles (only the people and vehicles in the situation) and Many vehicles (adding streams of cars, motorbikes, buses… stopping at red lights and queuing). In the replay you can sit in another vehicle – motorbike, e-bike, car, bus – to see that vehicle's own mirrors.",
  "Khởi động – Ngồi ghế tài xế": "Warm-up – In the driver's seat",
  "5 tình huống xe tải đứng yên: nhìn kính và cả 3 gương, chạm vào mọi xe máy thấy được, rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "5 stationary truck situations: look through the windscreen and all 3 mirrors, tap every motorbike you can see, then view from above which vehicles the driver cannot see.",
  "{n} tình huống động": "{n} moving situations",
  "Vị trí người đi đường bị khuất được tính bằng cùng phép tính tầm nhìn từ ghế lái (cabin, gương) với các trang Điểm mù xe lớn; tốc độ, thời gian đèn là thông số trò chơi, không phải số liệu quy định.":
    "The positions where road users are hidden are calculated with the same driver's-seat visibility model (cab, mirrors) as the Blind spots of large vehicles pages; speeds and light timings are game settings, not official figures.",
  "Góc nhìn tài xế": "Driver's view",
  "Xem thêm Điều khoản sử dụng": "See also the Terms of use",
  "{x} – bài học an toàn giao thông": "{x} – road safety lesson",
  "Bài học ngắn khoảng 3 phút cho học sinh, có thẻ ghi nhớ và câu hỏi ôn tập.":
    "A short lesson of about 3 minutes for students, with flashcards and review questions.",
  "Điểm mù {xe} – mô phỏng 3D": "Blind spots of the {xe} – 3D simulation",
  "{x} – tình huống trên đường đến trường": "{x} – a situation on the way to school",
  "Mô phỏng tình huống giao thông": "Traffic situation simulator",
  "Mô phỏng tình huống giao thông – cho xe chạy theo luật, xem vì sao": "Traffic situation simulator – vehicles move by the law, see why",
  "Dựng ngã tư có đèn, biển, xe ưu tiên; xem đoạn đường gần trường học, công trường, xe chữa cháy; cho xe chạy theo Luật 36/2024 kèm lời giải và căn cứ.":
    "Build intersections with lights, signs and priority vehicles; watch road sections near a school, at roadworks and with a fire engine; vehicles move by Law 36/2024 with explanations and legal basis.",
  "Thoát Điểm Mù": "Escape the Blind Spot",
  "Tất cả các nhóm Thoát Điểm Mù": "Escape the Blind Spot – All groups",
  "Vai của bạn: {vai}. Loại điểm mù: {loai}.": "Your role: {vai}. Type of blind spot: {loai}.",
};
export default dict;
