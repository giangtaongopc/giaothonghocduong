// Từ điển Luật 36/2024/QH15 (en) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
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
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) Fire engines of the Fire Prevention, Firefighting and Rescue Police and fire engines of other forces mobilised for firefighting, military vehicles on emergency duty, and ambulances on emergency duty have flashing red lights;",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "When a priority vehicle gives its signal, road users and vehicles must slow down, keep close to the right-hand edge of the road or stop to give way; toll stations must let priority vehicles through in all situations and must not obstruct them.",
  "b) Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) Police and procuracy vehicles on emergency duty and traffic police escort vehicles have flashing blue and red lights;",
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
};
export default dict;
