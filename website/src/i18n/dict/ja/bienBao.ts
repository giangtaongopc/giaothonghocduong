// Từ điển Biển báo QCVN 41 (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Cấm xe đạp": "自転車通行止め",
  'Để báo đường cấm xe đạp đi qua, đặt biển số P.110a "Cấm xe đạp". Biển không có giá trị cấm những người dắt xe đạp.':
    "自転車の通行を禁止する道路を示すため、P.110a「自転車通行止め」標識を設置する。この標識は自転車を押して歩く人を禁止しない。",
  "Cấm xe ba bánh loại không có động cơ": "原動機のない三輪車通行止め",
  'Để báo đường cấm xe ba bánh loại không có động cơ như xe xích lô, xe lôi đạp, v.v... đặt biển số P.111d "Cấm xe ba bánh loại không có động cơ".':
    "シクロ、足こぎ荷車などの原動機のない三輪車の通行を禁止する道路を示すため、P.111d「原動機のない三輪車通行止め」標識を設置する。",
  "Cấm xe gắn máy": "原動機付二輪車通行止め",
  'Để báo đường cấm xe gắn máy đi qua, đặt biển số P.111a "Cấm xe gắn máy". Biển không có giá trị đối với xe đạp.':
    "原動機付二輪車の通行を禁止する道路を示すため、P.111a「原動機付二輪車通行止め」標識を設置する。この標識は自転車には適用されない。",
  "Cấm xe máy": "オートバイ通行止め",
  'Để báo đường cấm các loại xe máy, trừ các xe được ưu tiên theo quy định, đặt biển số P.104 "Cấm xe máy". Biển không có giá trị cấm những người dắt xe máy.':
    "規定による優先車両を除き、すべてのオートバイの通行を禁止する道路を示すため、P.104「オートバイ通行止め」標識を設置する。この標識はオートバイを押して歩く人を禁止しない。",
  "Cấm xe ô tô": "自動車通行止め",
  'Để báo đường cấm các loại xe cơ giới kể cả xe máy 3 bánh có thùng đi qua, trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên theo quy định, đặt biển số P.103a "Cấm xe ô tô".':
    "荷台付き三輪オートバイを含むすべての動力車両の通行を禁止する道路を示すため（二輪オートバイ、原動機付二輪車および規定による優先車両を除く）、P.103a「自動車通行止め」標識を設置する。",
  "Bến xe buýt": "バス停",
  'Để chỉ dẫn chỗ dừng đỗ xe buýt cho khách lên xuống, đặt biển số I.434a "Bến xe buýt".':
    "乗客が乗り降りするためにバスが停車する場所を案内するため、I.434a「バス停」標識を設置する。",
  "Cấm xe ô tô khách": "旅客自動車通行止め",
  "Để báo đường cấm ô tô chở khách đi qua trừ các xe ưu tiên theo quy định, đặt biển số P.107a “Cấm xe ô tô khách”. Biển này không cấm xe buýt.":
    "規定による優先車両を除き、旅客自動車の通行を禁止する道路を示すため、P.107a「旅客自動車通行止め」標識を設置する。この標識は路線バスを禁止しない。",
  "Cấm xe ô tô tải": "貨物自動車通行止め",
  'Để báo đường cấm các loại xe ô tô tải trừ các xe được ưu tiên theo quy định, đặt biển số P.106a "Cấm xe ô tô tải". Biển có hiệu lực cấm đối với cả máy kéo và các xe máy chuyên dùng đi vào đoạn đường đặt biển số P.106a.':
    "規定による優先車両を除き、すべての貨物自動車の通行を禁止する道路を示すため、P.106a「貨物自動車通行止め」標識を設置する。この禁止はP.106a標識のある区間に入るトラクターおよび特殊作業機械にも適用される。",
  "Cấm xe sơ-mi rơ-moóc": "セミトレーラー通行止め",
  'Để báo đường cấm các loại xe sơ-mi rơ-moóc và các xe kéo rơ- moóc trừ các xe được ưu tiên (có dạng xe sơ-mi rơ-moóc hoặc có kéo theo rơ-moóc) theo quy định, đặt biển số P.108a "Cấm xe sơ-mi rơ-moóc".':
    "規定による優先車両（セミトレーラー型またはトレーラーをけん引するもの）を除き、すべてのセミトレーラーおよびトレーラーをけん引する車両の通行を禁止する道路を示すため、P.108a「セミトレーラー通行止め」標識を設置する。",
  "Cấm xe ô tô và xe máy": "自動車・オートバイ通行止め",
  'Để báo đường cấm các loại xe cơ giới và xe máy đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.105 "Cấm xe ô tô và xe máy".':
    "規定による優先車両を除き、すべての動力車両およびオートバイの通行を禁止する道路を示すため、P.105「自動車・オートバイ通行止め」標識を設置する。",
  "Cấm xe ô tô khách và xe ô tô tải": "旅客自動車・貨物自動車通行止め",
  'Để báo đường cấm xe ô tô chở khách và các loại xe ô tô tải kể cả các loại máy kéo và xe máy chuyên dùng đi qua trừ các xe được ưu tiên theo quy định, đặt biển số P.107 "Cấm xe ô tô khách và xe ô tô tải".':
    "規定による優先車両を除き、旅客自動車およびすべての貨物自動車（トラクター・特殊作業機械を含む）の通行を禁止する道路を示すため、P.107「旅客自動車・貨物自動車通行止め」標識を設置する。",
  "Biển số {so} – {ten}": "標識{so} — {ten}",
  "Bắt đầu khu đông dân cư": "市街地の始まり",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư.":
    "この標識は、市街地で適用される通行規則に従わなければならない範囲を道路利用者に知らせる。",
  "Cầu vượt qua đường cho người đi bộ": "横断歩道橋",
  'Để chỉ dẫn cho người đi bộ sử dụng cầu vượt qua đường, đặt biển số I.424(a,b) "Cầu vượt qua đường cho người đi bộ".':
    "歩行者に横断歩道橋の利用を案内するため、標識I.424(a,b)「横断歩道橋」を設置する。",
  "Hết khu đông dân cư": "市街地の終わり",
  "Biển có tác dụng báo cho người tham gia giao thông biết phạm vi phải tuân theo những quy định đi đường được áp dụng ở khu đông dân cư đã hết hiệu lực.":
    "この標識は、市街地の通行規則が適用される範囲が終わったことを道路利用者に知らせる。",
  "Trẻ em": "子どもに注意",
  "Gặp biển này, người tham gia giao thông phải đi chậm và thận trọng đề phòng khả năng xuất hiện và di chuyển bất ngờ của trẻ em trên mặt đường.":
    "この標識を見たら、子どもが路上に突然現れて動く可能性に備え、ゆっくり慎重に進まなければならない。",
  "Vị trí người đi bộ sang ngang": "横断歩道",
  "Gặp biển này người tham gia giao thông phải điều khiển xe chạy chậm, chú ý quan sát, ưu tiên cho người đi bộ sang ngang.":
    "この標識を見たら、速度を落とし、よく見て、横断する歩行者を優先させなければならない。",
  "Đường một chiều": "一方通行",
  "Đường cấm": "通行止め",
  "Gia súc": "家畜に注意",
  'Để báo trước gần tới đoạn đường thường có gia súc thả rông hoặc lùa qua ngang đường, đường ở vùng đồng cỏ của nông trường chăn nuôi, vùng thảo nguyên ..., đặt biển số W.230 "Gia súc". Người tham gia giao thông có trách nhiệm đi chậm, quan sát và dừng lại bảo đảm cho gia súc có thể qua đường không bị nguy hiểm.':
    "家畜が放し飼いにされたり道路を横切って追われたりすることが多い区間、牧場の草地や草原地帯の道路などが近いことを予告するため、標識W.230「家畜に注意」を設置する。道路利用者は徐行し、よく見て停止し、家畜が危険なく道路を渡れるようにする責任がある。",
  "Giao nhau với đường sắt không có rào chắn": "遮断機のない踏切",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt không có rào chắn, không có người điều khiển giao thông, đặt biển số W.211 "Giao nhau với đường sắt không có rào chắn".':
    "遮断機も交通誘導員もない道路と鉄道の交差箇所が近いことを予告するため、標識W.211「遮断機のない踏切」を設置する。",
  "Đường người đi bộ cắt ngang": "歩行者横断",
  "Gặp biển này các xe phải giảm tốc độ, nhường ưu tiên cho người đi bộ và chỉ được chạy xe khi không gây nguy hiểm cho người đi bộ.":
    "この標識を見たら、車両は減速して歩行者を優先し、歩行者に危険がないときだけ走行できる。",
  "Cấm người đi bộ": "歩行者通行止め",
  'Để báo đường cấm người đi bộ qua lại, đặt biển số P.112 "Cấm người đi bộ".':
    "歩行者の通行が禁止された道路を示すため、標識P.112「歩行者通行止め」を設置する。",
  "Đường lồi lõm": "でこぼこ道",
  '- Biển số W.221a "Đường lồi lõm" đặt trong trường hợp đường đang tốt, xe chạy nhanh lại đột ngột chuyển sang những đoạn lồi lõm, gập ghềnh, ổ gà, lượn sóng;':
    "- 標識W.221a「でこぼこ道」は、良好で車が速く走れる道路が、突然でこぼこ・荒れた・穴のある・波打った区間に変わる場合に設置する；",
  "Giao nhau có tín hiệu đèn": "信号機のある交差点",
  "Đường ngầm": "洗い越し（冠水路）",
  'Để báo trước những vị trí có đường ngầm (đường tràn) phải đặt biển số W.216a "Đường ngầm". Đường ngầm là những đoạn đường vượt qua sông, suối, khe cạn mà nước có thể chảy tràn qua thường xuyên hoặc khi có lũ.':
    "洗い越し（越流道路）のある場所を予告するため、標識W.216a「洗い越し」を設置しなければならない。洗い越しとは、川・沢・涸れ沢を横切り、水が常時または洪水時に道路の上を流れることのある区間をいう。",
  "Đường bị thu hẹp": "幅員減少",
  "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị thu hẹp phải nhường đường cho xe đi ngược chiều.":
    "道路が狭くなるすべての場所で、道路利用者は対向交通に注意しなければならない。狭くなる側を走る車は対向車に道を譲らなければならない。",
  "Cầu hẹp": "狭い橋",
  'Để báo trước sắp đến cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    "車道幅が4.50 m以下の狭い橋が近いことを予告するため、標識W.212「狭い橋」を設置する。こうした橋を渡るときは、運転者は徐行し、よく見て、互いに譲り合い、橋の両端で止まって待たなければならない。",
  "Bến phà": "フェリー乗り場",
  'Để báo trước sắp đến bến phà, phải đặt biển số W.217 "Bến phà". Người tham gia giao thông phải tuân theo nội quy bến phà.':
    "フェリー乗り場が近いことを予告するため、標識W.217「フェリー乗り場」を設置しなければならない。道路利用者は乗り場の規則に従わなければならない。",
  "Đường trơn": "滑りやすい道",
  'Để báo trước sắp tới đoạn đường có thể xảy ra trơn trượt đặc biệt là khi thời tiết xấu, mưa phùn, đặt biển số W.222a báo hiệu "Đường trơn". Khi gặp biển này, tốc độ xe chạy phải giảm phù hợp và người tham gia giao thông phải thận trọng.':
    "特に悪天候や霧雨のときに滑りやすくなる区間が近いことを予告するため、標識W.222a「滑りやすい道」を設置する。この標識を見たら、速度を適切に落とし、慎重に通行しなければならない。",
  "Đường ngầm có nguy cơ lũ quét": "鉄砲水の危険がある洗い越し",
  "Trường hợp đường ngầm thường xuyên có lũ quét phải đặt biển số W.216b “Đường ngầm có nguy cơ lũ quét”.":
    "洗い越しでたびたび鉄砲水が起こる場合は、標識W.216b「鉄砲水の危険がある洗い越し」を設置しなければならない。",
  "Đường người đi xe đạp cắt ngang": "自転車横断",
  'Để báo trước là gần tới vị trí thường có người đi xe đạp từ những đường nhỏ cắt ngang qua hoặc từ đường dành cho xe đạp đi nhập vào đường ô tô, đặt biển số W.226 "Đường người đi xe đạp cắt ngang".':
    "自転車が細い道から横切ったり、自転車道から自動車道へ合流したりすることが多い場所が近いことを予告するため、標識W.226「自転車横断」を設置する。",
  "Giao nhau với đường sắt có rào chắn": "遮断機のある踏切",
  'Để báo trước sắp đến chỗ giao nhau giữa đường bộ và đường sắt có rào chắn (cần chắn hoặc giàn chắn), đặt biển số W.210 "Giao nhau với đường sắt có rào chắn".':
    "遮断機（遮断棒またはゲート）のある道路と鉄道の交差箇所が近いことを予告するため、標識W.210「遮断機のある踏切」を設置する。",
  "Đường giao nhau": "交差点あり",
  "Công trường": "工事中",
  'Để báo trước gần tới đoạn đường đang tiến hành thi công sửa chữa, cải tạo, nâng cấp có người và máy móc đang làm việc trên mặt đường, đặt biển số W.227 báo hiệu "Công trường". Khi gặp biển báo này tốc độ xe chạy phải giảm cho thích hợp, không gây nguy hiểm cho người và máy móc trên đoạn đường đó.':
    "人や機械が路上で作業している修繕・改良・改修工事中の区間が近いことを予告するため、標識W.227「工事中」を設置する。この標識を見たら、その区間の人や機械に危険を及ぼさないよう、速度を適切に落とさなければならない。",
  "Đường dành cho người đi bộ": "歩行者専用道路",
  'Để báo đường dành cho người đi bộ, đặt biển số R.305 "Đường dành cho người đi bộ". Các loại xe cơ giới và thô sơ (trừ xe đạp và xe lăn dành cho người khuyết tật), kể cả các xe được ưu tiên theo quy định không được phép đi vào trên đường đã đặt biển này, trừ trường hợp đi cắt ngang qua nhưng phải đảm bảo tuyệt đối an toàn cho người đi bộ.':
    "歩行者専用道路を示すため、標識R.305「歩行者専用道路」を設置する。自動車・軽車両（自転車と障害者用車いすを除く）は、規定上の優先車両を含め、この標識のある道路に入ってはならない。ただし横切る場合は除くが、歩行者の安全を絶対に確保しなければならない。",
  "Nơi giao nhau chạy theo vòng xuyến": "ラウンドアバウト",
  "Biển có hiệu lực bắt buộc các loại xe muốn chuyển hướng phải chạy vòng theo đảo an toàn theo hướng mũi tên.":
    "この標識は、方向を変えたい車両に、矢印の方向に安全島を回って走ることを義務づける。",
  "Hướng phải đi vòng chướng ngại vật": "指定方向へ障害物を回避",
  "Biển có hiệu lực bắt buộc các loại xe phải đi vòng chướng ngại vật theo hướng mũi tên chỉ.":
    "この標識は、すべての車両に矢印が示す方向へ障害物を回って通ることを義務づける。",
  "Cấm đi ngược chiều": "車両進入禁止",
  'Để báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định, đặt biển số P.102 "Cấm đi ngược chiều". Người đi bộ được phép đi trên vỉa hè hoặc lề đường.':
    "車両（自動車・軽車両）が標識の向きに進入することを禁止する道路を示すため（規定上の優先車両を除く）、標識P.102「車両進入禁止」を設置する。歩行者は歩道や路肩を通行できる。",
  "Dừng lại": "一時停止",
  "Biển có hiệu lực buộc các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định dừng lại trước biển hoặc trước vạch ngang đường và chỉ được phép đi khi thấy các tín hiệu (do người điều khiển giao thông hoặc đèn cờ) cho phép đi. Trong trường hợp trên đường không đặt tín hiệu đèn cờ, không có người điều khiển giao thông hoặc các tín hiệu đèn không bật sáng thì người tham gia giao thông chỉ được phép đi khi trên đường không còn nguy cơ mất an toàn giao thông.":
    "この標識は、規定上の優先車両を含む自動車・軽車両に、標識の手前または停止線の手前で停止し、（交通誘導員または信号・旗による）進行可の合図を見たときだけ進むことを義務づける。信号や旗がない、交通誘導員がいない、または信号が点灯していない場合は、道路上に交通安全上の危険がなくなったときだけ進むことができる。",
  "Bắt đầu đường ưu tiên": "優先道路の始まり",
  "Trên đoạn đường này, phương tiện được quyền ưu tiên đi qua nơi giao nhau không có điều khiển giao thông. Phương tiện trên đường khác nhập vào hay cắt ngang qua phải nhường đường (trừ các xe được quyền ưu tiên theo quy định).":
    "この区間では、交通整理のない交差点を優先して通行できる。他の道路から合流したり横切ったりする車両は道を譲らなければならない（規定上の優先車両を除く）。",
  "Giao nhau với đường ưu tiên (đường chính)": "優先道路（主道路）との交差",
  "Giao nhau với đường không ưu tiên (đường nhánh)": "非優先道路（支道）との交差",
  "Các xe đi trên đường có đặt biển số W.208 phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau (trừ các loại xe được quyền ưu tiên theo quy định).":
    "標識W.208のある道路を走る車両は、交差点を通るとき優先道路の車両に道を譲らなければならない（規定上の優先車両を除く）。",
  "Cấm dừng xe và đỗ xe": "駐停車禁止",
  "Giao nhau chạy theo vòng xuyến": "ラウンドアバウトあり",
  'Để báo trước nơi giao nhau có bố trí đảo an toàn ở giữa nút giao, các loại xe qua nút giao phải đi vòng xuyến quanh đảo an toàn theo chiều mũi tên, đặt biển số W.206 "Giao nhau chạy theo vòng xuyến".':
    "交差点の中央に安全島があり、すべての車両が矢印の向きに安全島を回って通らなければならない交差点を予告するため、標識W.206「ラウンドアバウトあり」を設置する。",
  "Hướng đi phải theo": "指定方向",
  "- Biển số R.301a: các xe chỉ được đi thẳng;": "- 標識R.301a：車両は直進のみ可；",
  "Đá lở": "落石注意",
  "Gặp biển này, người tham gia giao thông phải chú ý; đặc biệt khi thời tiết xấu, hạn chế tầm nhìn, không dừng hay đỗ xe trong khu vực đá lở sau những trận mưa lớn.":
    "この標識を見たら注意しなければならない。特に悪天候で視界が悪いとき、大雨の後は落石区域で駐停車しない。",
  "- Biển số R.301d: các xe chỉ được rẽ phải;": "- 標識R.301d：車両は右折のみ可；",
  "Được ưu tiên qua đường hẹp": "狭い道路での優先通行",
  "Hầm chui qua đường cho người đi bộ": "地下横断歩道",
  'Để chỉ dẫn cho người đi bộ sử dụng hầm chui qua đường, đặt biển số I.424 (c,d) "Hầm chui qua đường cho người đi bộ".':
    "歩行者に地下横断歩道の利用を案内するため、標識I.424 (c,d)「地下横断歩道」を設置する。",
  "Chỗ ngoặt nguy hiểm": "危険なカーブ",
  "- Biển số W.201a chỗ ngoặt nguy hiểm vòng bên trái;": "- 標識W.201a：左方屈曲の危険なカーブ；",
  "Dốc xuống nguy hiểm": "危険な下り坂",
  'Để báo trước sắp tới đoạn đường xuống dốc nguy hiểm, đặt biển số W.219 "Dốc xuống nguy hiểm".':
    "危険な下り坂の区間が近いことを予告するため、標識W.219「危険な下り坂」を設置する。",
  "- Biển số W.201b chỗ ngoặt nguy hiểm vòng bên phải.": "- 標識W.201b：右方屈曲の危険なカーブ。",
  "Cấm rẽ trái": "左折禁止",
  "Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định.":
    "この標識は、規定上の優先車両を除き、すべての車両（自動車・軽車両）の左折または右折を禁止する。",
  "Dốc lên nguy hiểm": "危険な上り坂",
  'Để báo trước sắp tới đoạn đường lên dốc nguy hiểm, đặt biển số W.220 "Dốc lên nguy hiểm".':
    "危険な上り坂の区間が近いことを予告するため、標識W.220「危険な上り坂」を設置する。",
  "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp": "狭い道路で対向する自動車に道を譲れ",
  "Biển có hiệu lực đối với các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định khi đi vào các đoạn đường hẹp có đặt biển số P.132 và trên hướng ngược lại đang có các loại xe cơ giới đi tới thì phải dừng lại ở vị trí thích hợp để nhường đường.":
    "この標識は、規定上の優先車両を含む自動車・軽車両に適用される。標識P.132のある狭い区間に入るとき、反対方向から自動車が来ていれば、適当な場所で停止して道を譲らなければならない。",
  "Cấm đỗ xe": "駐車禁止",
  "Biển báo hiệu có bến phà, bến khách ngang sông": "フェリー・渡し船乗り場あり標識",
  "Báo “Phía trước có bến phà, bến khách ngang sông, phương tiện cần thận trọng”": "「前方にフェリー・渡し船乗り場あり、船舶は注意すること」を示す",
  "Được phép neo đậu": "停泊可",
  "Báo “Được phép neo đậu hoặc trú ẩn tránh bão lũ trong phạm vi vùng nước giới hạn bởi hiệu lực của biển báo hiệu, hoặc phạm vi giới hạn khu vực cảng bến”":
    "「標識の有効範囲で区切られた水域内、または港・乗り場区域内で、停泊または暴風・洪水からの避難ができる」ことを示す",
  "Báo hiệu chỉ điểm kết thúc một tình huống": "規制終了の標識",
  "Báo điểm kết thúc của một quy định cấm hoặc quy định hạn chế": "禁止または制限の規定が終わる地点を示す",
  "Cấm bơi lội": "遊泳禁止",
  "“Cấm mọi hình thức bơi lội”": "「あらゆる遊泳を禁止」",
  "Cấm hoạt động thể thao": "スポーツ活動禁止",
  "“Cấm mọi hoạt động thể thao hoặc giải trí”": "「あらゆるスポーツ・娯楽活動を禁止」",
  "Báo hiệu hạn chế tạo sóng": "引き波制限の標識",
  "Báo “Phải điều khiển phương tiện để hạn chế tạo sóng, không gây nguy hiểm cho các đối tượng khác”":
    "「引き波を抑えるよう船を操り、他者に危険を及ぼさないこと」を示す",
  "Báo hiệu cấm thả neo, cấm kéo rê neo, cáp hoặc xích": "投錨禁止・錨・ケーブル・鎖の引きずり禁止",
  "Báo “Cấm mọi phương tiện thả neo, kéo rê neo, cáp hoặc xích trong phạm vi hiệu lực của báo hiệu” Không áp dụng với những di chuyển nhỏ tại nơi neo đậu hoặc ma nơ":
    "「標識の有効範囲内で、すべての船舶の投錨、錨・ケーブル・鎖の引きずりを禁止」を示す。停泊地での小さな移動や操船には適用しない",
  "Báo hiệu cấm đỗ": "係留禁止",
  "Báo “Cấm mọi phương tiện thả neo và cấm đỗ”": "「すべての船舶の投錨と係留を禁止」を示す",
  "Báo hiệu số {so} – {ten}": "標識{so} — {ten}",
};
export default dict;
