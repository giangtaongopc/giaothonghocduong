// Từ điển Trang phụ (404, Hỏi – đáp, Nguồn, Bố mẹ xác nhận, Đặt lại mật khẩu, Đăng nhập lần đầu) (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Giao Thông Học Đường (giaothonghocduong.com) là gì?": "What is Giao Thông Học Đường (giaothonghocduong.com)?",
  "Giao Thông Học Đường là website miễn phí tại giaothonghocduong.com, giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, cảnh 3D, tình huống trên đường đến trường và trò chơi. Web chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.":
    "Giao Thông Học Đường is a free website at giaothonghocduong.com that helps students understand traffic law and the blind spots of large vehicles through short lessons, 3D scenes, situations on the way to school and games. It runs right in the browser on computers and phones – nothing to install.",
  "Đây là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước. Nội dung luật trên web trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 và ghi rõ điều, khoản.":
    "This is a student project, not an official government information site. Legal content on the site quotes the Law on Road Traffic Order and Safety No. 36/2024/QH15 verbatim and cites the article and clause.",
  "7 bài kiến thức": "7 knowledge lessons",
  "Nguồn và độ chính xác": "Sources and accuracy",
  "Điểm mù của xe tải, xe container nằm ở đâu?": "Where are the blind spots of trucks and container trucks?",
  "Điểm mù là những chỗ quanh xe mà tài xế không nhìn thấy, kể cả khi nhìn gương. 4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.":
    "Blind spots are places around a vehicle that the driver cannot see, even when using the mirrors. 4 blind zones: in front, on the right (the largest), on the left, behind. Wait where the driver can see you, keep your distance and give way to large vehicles.",
  "Vùng mù phía trước: Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe. Vùng mù bên phải: Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương. Vùng mù bên trái: Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết. Vùng mù phía sau: Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.":
    "Front blind zone: The cab of a truck or container truck is very high. The driver cannot see people and small vehicles right in front of the bumper. Right blind zone: This is the largest blind zone. The driver sits on the left, so it is very hard to see you right next to the right side of the vehicle, even with the mirrors. Left blind zone: Just behind the driver's door there is a narrow area the left mirror does not fully cover. Rear blind zone: The cargo box blocks the whole rear view. The driver cannot see you when you follow close behind the tail.",
  "Xem điểm mù xe container 3D": "See the container truck blind spots in 3D",
  "Dừng đèn đỏ cạnh xe tải, xe container thì nên đứng ở đâu?": "Stopping at a red light next to a truck or container truck – where should I wait?",
  "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.": "When stopped at a red light, don't squeeze in right in front of a big vehicle.",
  "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.":
    "While waiting at the lights, do not stop right beside the right side of a large vehicle; do not overtake on the right.",
  "Ba điều cần nhớ với xe container: Không đi song song bên phải xe; Tránh xa góc cua khi xe rẽ; Không chen lên trước mũi xe.":
    "Three things to remember with container trucks: Do not ride alongside the right side of the truck; Keep away from the corner when the truck turns; Do not squeeze in front of the truck's nose.",
  "Xem điểm mù xe tải 3D": "See the truck blind spots in 3D",
  "Đi xe đạp điện thì đi làn nào, vì sao dễ ở cạnh vùng mù của xe lớn?":
    "Which lane should I use on an e-bike, and why does it put me next to a large vehicle's blind spot?",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.":
    "In each direction of a road with lane markings, non-motorised vehicles use the rightmost lane. Safety advice (not the wording of the law): so on an e-bike you are often right next to a big vehicle's right blind spot – which is much wider than the left one – so don't ride alongside close to the right of a big vehicle.",
  "Xe đạp điện thuộc nhóm xe thô sơ.": "Electric bicycles are non-motorised vehicles.",
  "Đi xe đạp, xe đạp điện có được đi hàng hai, hàng ba không?": "May bicycles and e-bikes ride two or three abreast?",
  "Không. Người điều khiển xe thô sơ (gồm cả xe đạp điện) chỉ được cho xe đi hàng một; nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định.":
    "No. Riders of non-motorised vehicles (including e-bikes) may only ride in single file; where there is a section of road for non-motorised vehicles, they must use it.",
  "Đi xe đạp điện có phải đội mũ bảo hiểm không?": "Do I have to wear a helmet on an e-bike?",
  "Có. Người điều khiển và người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách. Xe đạp máy gồm cả xe đạp điện.":
    "Yes. The rider and passenger of a motorised bicycle must wear a helmet that meets the national technical regulation and fasten the strap properly. Motorised bicycles include e-bikes.",
  "Bài học: mũ bảo hiểm": "Lesson: helmets",
  "Có được vượt lên bên phải xe tải không?": "May I overtake a truck on the right?",
  "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.":
    "You must overtake on the left; overtaking on the right is only allowed when the vehicle ahead is turning left (or signalling a left turn) or a special-purpose vehicle is working and you cannot pass on the left. Safety advice (not the wording of the law): do not squeeze past a large vehicle on its right.",
  "Vì sao đứng gần xe tải, xe container đang rẽ rất nguy hiểm?": "Why is standing near a turning truck or container truck so dangerous?",
  "Khi xe tải, xe container rẽ, đuôi thùng đi lệch vào phía trong góc cua khá nhiều so với đầu xe – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Lời khuyên an toàn (không phải câu chữ của luật): dừng chờ phía sau xe, tránh xa góc cua cho tới khi xe rẽ xong.":
    "When a truck or container truck turns, the rear of the trailer cuts well inside the corner compared with the cab – someone standing close to the right-hand corner can be swept by the trailer even after the cab has passed. Safety advice (not the wording of the law): stop and wait behind the vehicle, keeping away from the corner until it has finished turning.",
  "Luật yêu cầu trước khi chuyển hướng, người lái xe phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; khi chuyển hướng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều. Dù vậy, đừng trông chờ tài xế nhìn thấy bạn khi bạn đang ở vùng mù.":
    "The law requires drivers, before changing direction, to look, slow down and signal the turn; when turning they must give way to pedestrians, non-motorised vehicles and oncoming vehicles. Even so, do not count on the driver seeing you while you are in a blind spot.",
  "Đèn vàng có được đi tiếp không? Đèn đỏ thì sao?": "May I keep going on a yellow light? And on a red light?",
  "Đèn vàng phải dừng lại trước vạch dừng; nếu đang ở trên vạch dừng hoặc đã qua vạch dừng khi đèn vàng thì được đi tiếp. Đèn vàng nhấp nháy thì được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác.":
    "On a yellow light you must stop before the stop line; if you are already on or past the stop line when the light turns yellow, you may continue. On a flashing yellow light you may go but must look, slow down or stop to give way to pedestrians, wheelchair users crossing or other vehicles.",
  "Đèn đỏ là cấm đi.": "Red light means no going.",
  "Tự dựng ngã tư có đèn": "Build an intersection with lights",
  "Ở nơi đường giao nhau, xe nào phải nhường đường?": "At an intersection, which vehicle must give way?",
  "Nơi giao nhau giữa đường không ưu tiên với đường ưu tiên, hoặc giữa đường nhánh với đường chính: xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới.":
    "At a junction between a non-priority road and a priority road, or between a side road and a main road: vehicles coming from the non-priority road or side road must give way to vehicles on the priority road or main road coming from any direction.",
  "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: phải nhường đường cho xe đi đến từ bên phải.":
    "At a junction not signed as a roundabout: give way to vehicles coming from the right.",
  "Luyện “Xe nào đi trước?”": "Practise “Who goes first?”",
  "Ở vòng xuyến phải nhường đường cho xe nào?": "At a roundabout, which vehicle must I give way to?",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "At an intersection with roundabout signs, give way to vehicles coming from the left.",
  "Nghe còi xe cứu thương, xe chữa cháy thì phải làm gì?": "What should I do when I hear an ambulance or fire engine siren?",
  "Khi có tín hiệu của xe ưu tiên, phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở. Không được vượt xe khi gặp xe ưu tiên.":
    "When a priority vehicle signals, slow down, keep close to the right edge of the road or stop to give way, and do not obstruct it. Do not overtake when you meet a priority vehicle.",
  "Qua đường giao nhau, các xe ưu tiên đi trước theo thứ tự nào?": "At an intersection, in what order do priority vehicles go?",
  "Từ trên xuống dưới: (1) xe chữa cháy; (2) xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp, đoàn xe có xe Cảnh sát giao thông dẫn đường; (3) xe cứu thương đi làm nhiệm vụ cấp cứu; (4) xe hộ đê, xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc trong tình trạng khẩn cấp; (5) đoàn xe tang.":
    "From top to bottom: (1) fire engines; (2) military, police and procuracy vehicles on emergency missions, convoys led by a traffic police vehicle; (3) ambulances on emergency calls; (4) dyke-protection vehicles, vehicles on rescue, relief, natural-disaster or epidemic response missions or in a state of emergency; (5) funeral processions.",
  "Đi qua khu vực trường học, người điều khiển xe phải làm gì?": "What must drivers do when passing a school area?",
  "Phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn khi qua khu vực có trường học (cũng như bệnh viện, chợ, khu đông dân cư…).":
    "They must look, slow down or stop to ensure safety when passing a school area (as well as hospitals, markets, crowded residential areas…).",
  "Bài học: biển báo quanh trường": "Lesson: signs around school",
  "QCVN 41:2024/BGTVT – Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ": "QCVN 41:2024/BGTVT – National technical regulation on road signs and signals",
  "Đối chiếu hình dạng, màu sắc và tên gọi biển báo với phụ lục của quy chuẩn.":
    "Check the shape, colour and name of the signs against the appendix of the regulation.",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 (Luật số 36/2024/QH15)": "Law on Road Traffic Order and Safety 2024 (Law No. 36/2024/QH15)",
  "Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.":
    "In force from 01/01/2025. Look up the original text at vbpl.vn or the Government Portal.",
  "QCVN 2:2021/BKHCN – Quy chuẩn kỹ thuật quốc gia về mũ bảo hiểm cho người đi mô tô, xe máy":
    "QCVN 2:2021/BKHCN – National technical regulation on helmets for motorcycle and moped riders",
  "Đối chiếu yêu cầu dấu hợp quy (CR) trên mũ.": "Check the requirement for the CR conformity mark on helmets.",
  "Khuyến cáo của Cục Cảnh sát giao thông về điểm mù của xe ô tô tải, xe container":
    "Traffic Police Department advice on the blind spots of trucks and container trucks",
  "Đối chiếu nội dung với khuyến cáo chính thức đang được Cục CSGT tuyên truyền.":
    "Check the content against the official advice being promoted by the Traffic Police Department.",
  "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn":
    "Compiled from Traffic Police Department advice and traffic safety awareness materials on large-vehicle blind spots",
  "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.":
    "The project team needs to check and correct this against the official advice before publishing.",
  "Mô hình 3D xe container, xe tải, xe trộn bê tông, xe bồn, xe buýt, xe khách giường nằm, xe đạp điện, ngã tư, trường học, trạm xe buýt":
    "3D models of container trucks, trucks, concrete mixers, tankers, buses, sleeper coaches, e-bikes, intersections, schools, bus stops",
  "Nhóm dự án tự dựng bằng hình khối trong three.js": "Built by the project team from basic shapes in three.js",
  "Thuộc dự án": "Owned by the project",
  "Linh vật “Bảo” và biển báo minh hoạ (SVG)": "Mascot “Bảo” and illustrated signs (SVG)",
  "Nhóm dự án tự vẽ": "Drawn by the project team",
  "Phông chữ Be Vietnam Pro": "Be Vietnam Pro font",
  "Lâm Bảo, Tony Le, Viet Anh Nguyen – qua Fontsource": "Lâm Bảo, Tony Le, Viet Anh Nguyen – via Fontsource",
  "Biểu tượng Lucide": "Lucide icons",
  "mrdoob & cộng đồng, Poimandres": "mrdoob & community, Poimandres",
  "Cấu trúc tham khảo: pmndrs/racing-game": "Reference structure: pmndrs/racing-game",
  "MIT (chỉ tham khảo cách tổ chức, không sao chép mã)": "MIT (only used as a reference for project organisation, no code copied)",
  "Trình soạn thảo TipTap (trang quản trị Hoạt động)": "TipTap editor (Activities admin page)",
  "Tiptap GmbH & cộng đồng": "Tiptap GmbH & community",
  "MediaPipe + mô hình BlazeFace (dò khuôn mặt trên máy để làm mờ ảnh)": "MediaPipe + BlazeFace model (on-device face detection to blur photos)",
  "Ảnh minh hoạ: {x}": "Illustration: {x}",
  "Tiếng giao diện, đếm ngược, cảnh báo va chạm, tiếng máy Sa hình": "Interface sounds, countdowns, collision warnings, Sa hình engine sounds",
  "Nhóm dự án tự tạo bằng Web Audio API (không dùng tệp)": "Created by the project team with the Web Audio API (no files)",
  "Âm thanh: {x}": "Sound: {x}",
  "Chưa tải được thông tin.": "Could not load the information.",
  "Đường dẫn đã hết hạn hoặc đã được dùng. Nhờ em gửi lại thư từ trang Hồ sơ.":
    "The link has expired or has already been used. Ask your child to resend the email from their Profile page.",
  "Chưa thực hiện được, thử lại sau.": "Could not complete this, please try again later.",
  "Hai lần nhập mật khẩu chưa giống nhau.": "The two passwords do not match.",
  "Mật khẩu mới phải khác mật khẩu cũ.": "The new password must be different from the old one.",
  "Mật khẩu quá yếu, chọn mật khẩu dài hơn.": "The password is too weak – choose a longer one.",
  "Chưa đặt được mật khẩu. Đường dẫn có thể đã hết hạn – gửi lại email nhé.":
    "Could not set the password. The link may have expired – please resend the email.",
  "Cần có sự đồng ý của bố mẹ hoặc thầy cô.": "Consent from a parent or teacher is required.",
  "Mật khẩu mới phải khác mật khẩu thầy cô phát.": "The new password must be different from the one your teacher gave you.",
  "Mật khẩu quá yếu, chọn mật khẩu dài hơn nhé.": "That password is too weak – choose a longer one.",
  "Chưa đổi được mật khẩu, thử lại nhé.": "Could not change the password, please try again.",
  "Có lỗi xảy ra, thử lại nhé.": "Something went wrong, please try again.",
  "Email chưa đúng dạng.": "The email format is not valid.",
  "Hãy nhập email của bố mẹ / người giám hộ, không phải email của bạn.": "Enter your parent's / guardian's email, not your own.",
  "Đã gửi nhiều thư hôm nay rồi – chờ ngày mai rồi gửi lại nhé.": "Too many emails sent today – wait until tomorrow and try again.",
  "Bố mẹ đã đồng ý rồi.": "Your parent has already agreed.",
  "Tài khoản của bạn không cần bước này.": "Your account does not need this step.",
  "Website chưa bật gửi thư – nhờ thầy cô / quản trị viên kiểm tra.": "The website cannot send emails yet – ask a teacher / administrator to check.",
  "Chưa gửi được thư, thử lại sau ít phút.": "Could not send the email – try again in a few minutes.",
  "Bạn cần đăng nhập lại.": "You need to log in again.",
  "Chưa gửi được thư, thử lại sau.": "Could not send the email – please try again later.",
  "Biệt danh cần ít nhất 2 ký tự": "Nicknames need at least 2 characters",
  "Biệt danh tối đa 24 ký tự": "Nicknames can be at most 24 characters",
  "Chỉ dùng chữ, số, khoảng trắng hoặc dấu gạch dưới": "Use only letters, numbers, spaces or underscores",
  "Biệt danh có từ không phù hợp, bạn chọn tên khác nhé": "The nickname has an inappropriate word – please choose another",
  "Mật khẩu cần ít nhất 8 ký tự": "Passwords need at least 8 characters",
  "Mật khẩu tối đa 72 ký tự": "Passwords can be at most 72 characters",
  "Mật khẩu không được chỉ toàn khoảng trắng": "Passwords cannot be only spaces",
  "Mật khẩu cần ít nhất 10 ký tự": "Passwords need at least 10 characters",
  "Mật khẩu cần có cả chữ và số": "Passwords need both letters and numbers",
  "Ối, lạc đường rồi!": "Oops, you're lost!",
  "Trang bạn tìm không tồn tại. Mình quay về trang chủ nhé.": "The page you're looking for doesn't exist. Let's go back to the home page.",
  "Về trang chủ": "Back to home",
  "Hỏi – đáp": "Q&A",
  "Hỏi – đáp an toàn giao thông": "Road safety Q&A",
  "Những câu học sinh hay hỏi về điểm mù xe lớn, xe đạp điện, đèn tín hiệu và nhường đường – trả lời ngắn, kèm nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15.":
    "Questions students often ask about large-vehicle blind spots, e-bikes, traffic lights and giving way – short answers, with the verbatim text of the Law on Road Traffic Order and Safety No. 36/2024/QH15.",
  "Danh sách câu hỏi": "List of questions",
  "Lời khuyên an toàn – không phải câu chữ của luật": "Safety advice – not the wording of the law",
  "Luật 36/2024/QH15 – {dieu}, {khoan}": "Law 36/2024/QH15 – {dieu}, {khoan}",
  "Nguồn tài liệu & tài nguyên": "Sources & resources",
  "Ghi nguồn đầy đủ cho mọi nội dung, hình ảnh, phông chữ và thư viện dùng trong website.":
    "Full credits for all content, images, fonts and libraries used on the website.",
  "Tài nguyên": "Resources",
  "Nguồn nội dung bài học": "Lesson content sources",
  "Bố mẹ xác nhận": "Parent confirmation",
  "Trang dành cho bố mẹ / người giám hộ của học sinh dùng {ten}.": "A page for parents / guardians of students using {ten}.",
  "Đường dẫn không hợp lệ": "Invalid link",
  "Đường dẫn sai, đã hết hạn hoặc đã được thay bằng thư mới. Nếu cần, nhờ em mở trang Hồ sơ và bấm “Gửi lại”.":
    "The link is wrong, has expired or has been replaced by a newer email. If needed, ask your child to open their Profile page and press “Resend”.",
  "Tài khoản xin phép": "Account asking for permission",
  "Thư gửi tới {email} lúc {luc}": "Email sent to {email} at {luc}",
  "Nếu anh/chị đồng ý, website sẽ:": "If you agree, the website will:",
  "Lưu điểm các lượt chơi của em và cấp chứng nhận khi em đạt.": "Save your child's game scores and issue certificates when they pass.",
  "Hiện biệt danh, ảnh đại diện (hình có sẵn), tỉnh/thành và điểm của em trên bảng xếp hạng.":
    "Show your child's nickname, avatar (a preset picture), province/city and score on the leaderboard.",
  "Giữ email của anh/chị, thời điểm đồng ý và phiên bản chính sách ({ban}) làm bằng chứng.":
    "Keep your email, the time of consent and the policy version ({ban}) as proof.",
  "Website không hiện email, năm sinh của em; không quảng cáo; không thu họ tên, số điện thoại, ảnh. Chi tiết:":
    "The website does not show your child's email or year of birth; has no advertising; does not collect full names, phone numbers or photos. Details:",
  "Chính sách dữ liệu": "Data policy",
  "Điều khoản": "Terms",
  "Dù anh/chị chưa đồng ý, em vẫn học và chơi được bình thường – chỉ là điểm không được lưu.":
    "Even if you do not agree, your child can still learn and play as usual – their scores just won't be saved.",
  "Đồng ý": "I agree",
  "Không đồng ý": "I do not agree",
  "Đường dẫn dùng được tới {luc}.": "This link can be used until {luc}.",
  "Đường dẫn đã hết hạn. Nhờ em gửi lại thư từ trang Hồ sơ.": "The link has expired. Ask your child to resend the email from their Profile page.",
  "Anh/chị đã chọn KHÔNG đồng ý ({luc}). Điểm của em sẽ không được lưu.": "You chose NOT to agree ({luc}). Your child's scores will not be saved.",
  "Anh/chị đã rút lại đồng ý. Điểm của em không còn được lưu và em không còn ở bảng xếp hạng.":
    "You have withdrawn your consent. Your child's scores are no longer saved and they are no longer on the leaderboard.",
  "Đã đồng ý": "Consent given",
  "Anh/chị đã đồng ý lúc {luc}. Cảm ơn anh/chị!": "You agreed at {luc}. Thank you!",
  "Muốn rút lại đồng ý bất cứ lúc nào: mở lại đường dẫn trong thư và bấm nút dưới đây.":
    "To withdraw your consent at any time: open the link in the email again and press the button below.",
  "Rút lại đồng ý? Điểm của em sẽ không còn được lưu và em rời khỏi bảng xếp hạng.":
    "Withdraw consent? Your child's scores will no longer be saved and they will leave the leaderboard.",
  "Rút lại đồng ý": "Withdraw consent",
  "Anh/chị không biết tài khoản này? Hãy bỏ qua – tài khoản sẽ không được lưu điểm.":
    "Don't recognise this account? Just ignore this – the account's scores will not be saved.",
  "Đường dẫn đã hết hạn hoặc đã được dùng": "The link has expired or has already been used",
  "Chưa mở từ email": "Not opened from the email",
  "Mỗi đường dẫn đặt lại mật khẩu chỉ dùng được một lần, trong ít phút. Thầy cô gửi lại email ở trang đăng nhập.":
    "Each password reset link can only be used once, within a few minutes. Teachers can resend the email from the sign-in page.",
  "Về trang đăng nhập": "Back to sign-in",
  "Đã đặt mật khẩu mới": "New password set",
  "Từ giờ thầy cô đăng nhập bằng email và mật khẩu này.": "From now on, sign in with this email and password.",
  "Tiếp tục": "Continue",
  "Tài khoản: {email}": "Account: {email}",
  "Mật khẩu mới": "New password",
  "Ít nhất 10 ký tự, có cả chữ và số.": "At least 10 characters, with both letters and numbers.",
  "Nhập lại mật khẩu mới": "Re-enter new password",
  "Lưu mật khẩu mới": "Save new password",
  "Đặt lại mật khẩu": "Reset password",
  "Chọn mật khẩu mới cho tài khoản thầy cô.": "Choose a new password for the teacher account.",
  "Chào mừng em!": "Welcome!",
  "Lần đầu đăng nhập: em chọn biệt danh và đặt mật khẩu của riêng mình.": "First sign-in: choose your nickname and set your own password.",
  "Mã học sinh của em": "Your student code",
  "Lớp {lop}": "Class {lop}",
  "Biệt danh": "Nickname",
  "VD: Mèo Vàng": "E.g. Yellow Cat",
  "Hiện trên bảng xếp hạng. Đừng dùng họ tên thật.": "Shown on the leaderboard. Don't use your real name.",
  "Đã đổi mật khẩu. Bấm “Bắt đầu” để lưu biệt danh.": "Password changed. Press “Start” to save your nickname.",
  "Ít nhất 8 ký tự, khác mật khẩu thầy cô phát. Đừng cho bạn khác biết.":
    "At least 8 characters, different from the password your teacher gave you. Don't tell other friends.",
  "Bố/mẹ hoặc thầy cô đã đồng ý cho em tham gia. Em đã đọc": "My parent or teacher has agreed to let me take part. I have read",
  "cách website giữ thông tin của em": "how the website keeps your information",
  "Bắt đầu": "Start",
  "Không phải em? Đăng xuất": "Not you? Sign out",
  "Đèn tín hiệu có đèn riêng cho xe máy rẽ trái": "Traffic lights with a separate light for motorbikes turning left",
  "Đèn tín hiệu có đồng hồ đếm ngược tại một ngã tư ở Thành phố Hồ Chí Minh": "Traffic lights with a countdown timer at an intersection in Ho Chi Minh City",
  "Mũ bảo hiểm che cả đầu, tai và hàm": "A helmet covering the whole head, ears and jaw",
  "Cổng trường – nơi cần đi chậm, quan sát kỹ giờ tan học": "A school gate – where you need to slow down and look carefully when school lets out",
  "Phạm vi công cộng (Public domain)": "Public domain",
  "Vạch đi bộ qua đường trên đường Âu Cơ, Hà Nội": "Pedestrian crossing on Âu Cơ Street, Hanoi",
  "Vạch đi bộ qua đường tại một ngã tư mới ở Hà Nội": "Pedestrian crossing at a new intersection in Hanoi",
  "Còi ô tô": "Car horn",
  "Chuông xe đạp": "Bicycle bell",
  "Chuông trường": "School bell",
  "Nhạc: Age of Wonder (đoạn 18 giây cho phần mở đầu Game 3D)": "Music: Age of Wonder (18-second clip for the 3D game intro)",
  "Nhạc: Happy Ukulele (sảnh Game 3D – chọn nhân vật, chọn xe)": "Music: Happy Ukulele (3D game lobby – choosing a character and vehicle)",
  "Nhạc: Summer Vibes (Game 3D – trong lúc chơi)": "Music: Summer Vibes (3D game – during play)",
  "Khi đến gần đường giao nhau, phải quan sát, giảm tốc độ và nhường đường theo quy định của luật cho từng trường hợp:":
    "When approaching a junction, you must observe, slow down and give way as the law sets out for each case:",
  "Đi xe đạp, xe đạp điện được chở mấy người?": "How many passengers can you carry on a bicycle or e-bike?",
  "Chỉ được chở một người. Trường hợp chở thêm một trẻ em dưới 7 tuổi thì được chở tối đa hai người. Xe đạp máy trong luật gồm cả xe đạp điện.":
    "Only one. If the extra passenger is a child under 7, you may carry at most two people. In the law, motor-assisted bicycles include e-bikes.",
  "Đi xe đạp, xe đạp điện buổi tối có phải bật đèn không?": "Do you need lights when cycling or riding an e-bike in the evening?",
  "Có. Từ 18 giờ hôm trước đến 6 giờ sáng hôm sau, người điều khiển xe thô sơ (gồm xe đạp, xe đạp điện) phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.":
    "Yes. From 18:00 until 06:00 the next morning, riders of non-motorised vehicles (including bicycles and e-bikes) must use lights or have signals at the front and rear of the vehicle.",
  "Điều 30 – người đi bộ; trẻ em dưới 07 tuổi qua đường. Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.":
    "Article 30 – pedestrians; children under 7 crossing the road. In force from 01/01/2025. Look up the original text at vbpl.vn or the Government Portal.",
};
export default dict;
