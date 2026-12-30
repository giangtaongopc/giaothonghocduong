// Từ điển Luật 36/2024/QH15 (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Đọc cả {ref} trong văn bản luật": "法令の全文で{ref}を読む",
  "Xe thô sơ bao gồm:": "非動力車両には次のものが含まれる：",
  "a) Xe đạp là xe có ít nhất hai bánh và vận hành do sức người thông qua bàn đạp hoặc tay quay;":
    "a) 自転車とは、少なくとも二輪を有し、ペダルまたはハンドクランクを通じて人力で運転される車両をいう；",
  "Người điều khiển xe đạp, xe đạp máy chỉ được chở một người, trừ trường hợp chở thêm một trẻ em dưới 07 tuổi thì được chở tối đa hai người.":
    "自転車・原動機付自転車の運転者は一人のみ同乗させることができる。ただし、7歳未満の子ども一人を追加で乗せる場合は最大二人まで同乗させることができる。",
  "b) Xe đạp máy, gồm cả xe đạp điện, là xe đạp có trợ lực từ động cơ, nguồn động lực từ động cơ bị ngắt khi người lái xe dừng đạp hoặc khi xe đạt tới tốc độ 25 km/h;":
    "b) 原動機付自転車（電動アシスト自転車を含む）とは、原動機による補助力を有する自転車で、運転者がペダルをこぐのを止めたとき、または速度が25 km/hに達したとき原動機の動力が切れるものをいう；",
  "Người điều khiển, người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "原動機付自転車の運転者および同乗者は、国家技術規準に適合したヘルメットを着用し、あごひもを正しく締めなければならない。",
  "c) Xe xích lô;": "c) シクロ（人力三輪車）；",
  "Xe cơ giới bao gồm:": "動力車両には次のものが含まれる：",
  "g) Xe gắn máy là xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, có vận tốc thiết kế không lớn hơn 50 km/h; nếu động cơ dẫn động là động cơ nhiệt thì dung tích làm việc hoặc dung tích tương đương không lớn hơn 50 cm3; nếu động cơ dẫn động là động cơ điện thì công suất của động cơ không lớn hơn 04 kW; xe gắn máy không bao gồm xe đạp máy;":
    "g) 原動機付二輪車（モペッド）とは、道路上での運行のために設計・製造された原動機で走行する二輪または三輪の車両で、設計速度が50 km/h以下のものをいう。熱機関で駆動する場合は排気量または相当容量が50 cm3以下、電動機で駆動する場合は出力が4 kW以下のもの。原動機付自転車を含まない；",
  "Người lái xe, người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách.":
    "二輪・三輪オートバイ、原動機付二輪車の運転者および同乗者は、国家技術規準に適合したヘルメットを着用し、あごひもを正しく締めなければならない。",
  "e) Xe mô tô gồm: xe có hai hoặc ba bánh chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, trừ xe gắn máy; đối với xe ba bánh thì khối lượng bản thân không lớn hơn 400 kg;":
    "e) オートバイとは、道路上での運行のために設計・製造された原動機で走行する二輪または三輪の車両（原動機付二輪車を除く）をいう。三輪車の場合は車両重量が400 kg以下のもの；",
  "a) Xe ô tô gồm: xe có từ bốn bánh trở lên chạy bằng động cơ, được thiết kế, sản xuất để hoạt động trên đường bộ, không chạy trên đường ray, dùng để chở người, hàng hóa, kéo rơ moóc, kéo sơ mi rơ moóc hoặc được kết cấu để thực hiện chức năng, công dụng đặc biệt, có thể được nối với đường dây dẫn điện; xe ba bánh có khối lượng bản thân lớn hơn 400 kg; xe ô tô không bao gồm xe chở người bốn bánh có gắn động cơ và xe chở hàng bốn bánh có gắn động cơ;":
    "a) 自動車とは、道路上での運行のために設計・製造され、軌道上を走らない原動機で走行する四輪以上の車両で、人・貨物の運送、トレーラー・セミトレーラーのけん引、または特殊な機能・用途を果たす構造のもの（架線に接続できるものを含む）、および車両重量が400 kgを超える三輪車をいう。四輪原動機付旅客車両および四輪原動機付貨物車両を含まない；",
  "c) Sơ mi rơ moóc là xe không có động cơ để di chuyển, được thiết kế, sản xuất để hoạt động trên đường bộ; được kéo bởi xe ô tô đầu kéo và có một phần đáng kể khối lượng toàn bộ đặt lên xe ô tô đầu kéo;":
    "c) セミトレーラーとは、移動のための原動機を持たず、道路上での運行のために設計・製造された車両で、トラクターによってけん引され、総質量のかなりの部分がトラクターにかかるものをいう；",
  "Xe ưu tiên gồm xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy; xe của lực lượng quân sự, công an và kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường; xe cứu thương đi làm nhiệm vụ cấp cứu; xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật; đoàn xe tang.":
    "優先車両には次のものが含まれる：消防・救助警察の消防車および消火任務に動員された他の部隊の消防車、緊急任務中の軍・警察・検察の車両、交通警察車両が先導する車列、救急任務中の救急車、任務中の堤防保護車両、法令に基づく救助・救援・自然災害や疫病への対応または緊急事態下で任務中の車両、葬列。",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:":
    "本条第2項a、b、c、d号に定める優先車両は、法令の定めにより優先信号を備えなければならない。優先信号灯の色は次のとおり定める：",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) 消防・救助警察の消防車および消火任務に動員された他の部隊の消防車、救急任務中の救急車は赤色の点滅灯を備える；",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "優先車両の信号があるときは、道路交通に参加する人および車両は速度を落とし、道路の右端に寄るか停止して道を譲らなければならない。料金所はいかなる場合も優先車両を優先して通過させ、妨げてはならない。",
  "b) Xe của lực lượng công an, quân sự, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) 緊急任務中の警察・軍・検察の車両、先導する交通警察車両は青と赤の点滅灯を備える；",
  "Người lái xe mô tô hai bánh, xe gắn máy chỉ được chở một người, trừ những trường hợp sau thì được chở tối đa hai người:":
    "二輪オートバイ・原動機付二輪車の運転者は一人のみ同乗させることができる。ただし、次の場合は最大二人まで同乗させることができる：",
  "c) Trẻ em dưới 12 tuổi;": "c) 12歳未満の子ども；",
  "Xe cơ giới, xe máy chuyên dùng tham gia giao thông đường bộ phải đáp ứng các điều kiện sau đây:":
    "道路交通に参加する動力車両・特殊作業機械は、次の条件を満たさなければならない：",
  "a) Được cấp chứng nhận đăng ký xe và gắn biển số xe theo quy định của pháp luật;":
    "a) 法令の定めにより車両登録証の交付を受け、ナンバープレートを取り付けていること；",
  "Độ tuổi của người lái xe, người điều khiển xe máy chuyên dùng được quy định như sau:": "運転者・特殊作業機械の操縦者の年齢は次のとおり定める：",
  "a) Người đủ 16 tuổi trở lên được điều khiển xe gắn máy;": "a) 満16歳以上の者は原動機付二輪車を運転することができる；",
  "b) Người đủ 18 tuổi trở lên được cấp giấy phép lái xe hạng A1, A, B1, B, C1, được cấp chứng chỉ bồi dưỡng kiến thức pháp luật về giao thông đường bộ để điều khiển xe máy chuyên dùng tham gia giao thông đường bộ;":
    "b) 満18歳以上の者は、A1、A、B1、B、C1種の運転免許、および特殊作業機械で道路交通に参加するための道路交通法令知識講習修了証の交付を受けることができる；",
  "Điều {n}": "第{n}条",
  "điều {n}": "第{n}条",
  "khoản {n}": "第{n}項",
  "điểm {x}": "{x}号",
  "Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 – {ref}": "道路交通秩序・安全法 36/2024/QH15 — {ref}",
  "Người đi bộ phải tuân thủ các quy định sau đây:": "歩行者は次の規定を守らなければならない：",
  "a) Phải đi trên vỉa hè, lề đường, đường dành riêng cho người đi bộ; trường hợp đường không có vỉa hè, lề đường, đường dành riêng cho người đi bộ thì người đi bộ phải đi sát mép đường bên phải theo chiều đi của mình;":
    "a) 歩道、路肩、歩行者専用道路を通行しなければならない。歩道、路肩、歩行者専用道路がない道路では、歩行者は自分の進行方向に向かって道路の右端に寄って通行しなければならない；",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn trong các trường hợp sau đây:":
    "道路交通に参加する車両の運転者は、次の場合に安全を確保するため、よく見て、減速し、または停止しなければならない：",
  "c) Chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế;": "c) 進行方向を変えるとき、または視界が制限されるとき；",
  "e) Khu vực có trường học, bệnh viện, bến xe, công trình công cộng tập trung đông người, khu vực đông dân cư, chợ, khu vực đang thi công trên đường bộ, hiện trường vụ tai nạn giao thông đường bộ;":
    "e) 学校、病院、バスターミナル、人が集まる公共施設のある区域、人口密集地域、市場、道路工事中の区域、道路交通事故の現場；",
  "Không được thả vật nuôi trên đường bộ.": "道路に家畜を放してはならない。",
  "g) Có vật nuôi đi trên đường hoặc chăn thả ở ven đường;": "g) 家畜が道路上を歩いている、または道路脇で放牧されているとき；",
  "b) Có báo hiệu cảnh báo nguy hiểm hoặc có chướng ngại vật trên đường;": "b) 危険を警告する標識がある、または道路上に障害物があるとき；",
  "đ) Nơi cầu, cống hẹp, đập tràn, đường ngầm, hầm chui, hầm đường bộ;": "đ) 狭い橋・暗渠、越流堤、洗い越し、アンダーパス、道路トンネルの場所；",
  "Khi có hiệu lệnh của nhân viên gác chắn, đèn đỏ sáng nhấp nháy, chuông kêu, chắn đường bộ đang dịch chuyển hoặc đã đóng, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe.":
    "踏切警手の指示があるとき、赤色灯が点滅しているとき、警報音が鳴っているとき、遮断機が動いているかまたは閉じているときは、道路利用者は自分の進む道路の右側、停止線の手前で停止しなければならない。",
  "Khi tới đường ngang không có người gác, chắn đường bộ, chuông, đèn tín hiệu, người tham gia giao thông đường bộ phải dừng lại về bên phải đường của mình, trước vạch dừng xe và quan sát hai phía, khi không có phương tiện giao thông đường sắt tới mới được đi qua.":
    "踏切警手・遮断機・警報機・信号灯のない踏切に来たときは、道路利用者は自分の進む道路の右側、停止線の手前で停止して両側を確認し、鉄道車両が来ていないときに限り通過できる。",
  "Người điều khiển xe thô sơ chỉ được cho xe đi hàng một, nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định; khi tham gia giao thông đường bộ trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.":
    "軽車両の運転者は一列でのみ走行でき、軽車両用の通行帯がある場所では所定の通行帯を走らなければならない。前日18時から翌日6時までの間に道路を通行するときは、ライトを使用するか、車の前後に反射材などの標示を付けなければならない。",
  "c) Không được vượt qua dải phân cách, đu, bám vào phương tiện giao thông đường bộ đang di chuyển; khi mang, vác vật cồng kềnh phải bảo đảm an toàn và không gây trở ngại cho người và phương tiện tham gia giao thông đường bộ.":
    "c) 中央分離帯を乗り越えたり、走行中の車両にぶら下がったりつかまったりしてはならない。かさばる物を持ったり担いだりするときは、安全を確保し、道路交通の人や車両の妨げにならないようにしなければならない。",
  "Tín hiệu đèn giao thông có 03 màu, gồm: màu xanh, màu vàng, màu đỏ; có hiển thị thời gian hoặc không hiển thị thời gian. Người tham gia giao thông đường bộ phải chấp hành như sau:":
    "交通信号灯は青・黄・赤の3色で、時間表示のあるものとないものがある。道路利用者は次のとおり従わなければならない：",
  "c) Tín hiệu đèn màu đỏ là cấm đi.": "c) 赤信号は進行禁止である。",
  "b) Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng; trường hợp đang đi trên vạch dừng hoặc đã đi qua vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp; trường hợp tín hiệu đèn màu vàng nhấp nháy, người điều khiển phương tiện tham gia giao thông đường bộ được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác;":
    "b) 黄信号では停止線の手前で停止しなければならない。黄信号になったときすでに停止線上にいるか停止線を越えている場合は進行を続けられる。黄色点滅のときは進行できるが、よく見て減速するか停止し、道路を横断する歩行者や障害者の車いす、その他の車両に道を譲らなければならない；",
  "b) Chỉ được qua đường ở những nơi có đèn tín hiệu, có vạch kẻ đường hoặc có cầu vượt, hầm dành cho người đi bộ và phải tuân thủ tín hiệu chỉ dẫn, báo hiệu đường bộ. Trường hợp không có đèn tín hiệu, vạch kẻ đường, cầu vượt, hầm dành cho người đi bộ thì phải quan sát các xe đang đi tới, chỉ qua đường khi bảo đảm an toàn, khi qua đường phải có tín hiệu bằng tay;":
    "b) 信号機、路面標示、または歩行者用の歩道橋・地下道がある場所でのみ道路を横断でき、案内信号と道路標識に従わなければならない。信号機、路面標示、歩道橋、地下道がない場合は、近づいてくる車をよく見て、安全なときだけ横断し、横断するときは手で合図しなければならない；",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "ラウンドアバウトの標識がある交差点では、左から来る車両に道を譲らなければならない。",
  "Tại nơi đường giao nhau không có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên phải;":
    "ラウンドアバウトの標識がない交差点では、右から来る車両に道を譲らなければならない；",
  "i) Điểm dừng xe, đỗ xe trên đường bộ có khách đang lên, xuống xe;": "i) 乗客が乗り降りしている道路上の停車・駐車地点；",
  "a) Tại nơi có vạch kẻ đường hoặc báo hiệu khác dành cho người đi bộ hoặc tại nơi mà người đi bộ, xe lăn của người khuyết tật đang qua đường;":
    "a) 歩行者用の路面標示やその他の標示がある場所、または歩行者や障害者の車いすが道路を横断している場所；",
  "d) Nơi đường bộ giao nhau cùng mức với đường bộ, đường bộ giao nhau cùng mức với đường sắt; đường hẹp, đường vòng, đường quanh co, đường đèo, dốc;":
    "d) 道路同士の平面交差、道路と鉄道の平面交差の場所；狭い道、カーブ、曲がりくねった道、峠道、坂道；",
  "m) Điều kiện trời mưa, gió, sương, khói, bụi, mặt đường trơn trượt, lầy lội, có nhiều đất đá, vật liệu rơi vãi ảnh hưởng đến an toàn giao thông đường bộ;":
    "m) 雨・風・霧・煙・ほこりのとき、路面が滑りやすい・ぬかるんでいる・土砂や落下物が多く道路交通の安全に影響するとき；",
  "Khi đến bến phà, cầu phao, các xe phải xếp hàng theo quy định, không làm cản trở giao thông.":
    "フェリー乗り場や浮橋に着いたら、車両は規定どおりに並び、交通の妨げになってはならない。",
  "Khi qua phà, phải chấp hành quy định sau đây:": "フェリーで渡るときは、次の規定に従わなければならない：",
  "a) Khi xe xuống phà, đang ở trên phà và khi lên bến, mọi người không được ở trên xe, trừ người lái xe, người điều khiển xe máy chuyên dùng, trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh;":
    "a) 車両がフェリーに乗るとき、フェリー上にいるとき、上陸するときは、運転者、特殊用途機械の操縦者、子ども、妊婦、高齢者や体の弱い人、障害者、病人を除き、誰も車に乗っていてはならない；",
  "b) Khi xuống phà, xe cơ giới, xe máy chuyên dùng xuống trước, xe thô sơ, người đi bộ xuống sau; khi lên bến, người đi bộ lên trước, các phương tiện giao thông đường bộ lên sau theo hướng dẫn của người điều khiển giao thông.":
    "b) フェリーに乗るときは自動車・特殊用途機械が先、軽車両・歩行者が後。上陸するときは歩行者が先、道路車両が後で、交通誘導員の指示に従う。",
  "Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "優先車両は、どの方向から来ても、交差点を通過する際に他の車両より先に通行する権利を有し、その優先順位は上から順に次のとおりとする。",
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;":
    "a) 消防・消火・救助警察の消防車、及び消火任務に動員されたその他の部隊の消防車",
  "b) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;":
    "b) 緊急任務中の軍・警察・検察の車両、交通警察の車両が先導する車列",
  "c) Xe cứu thương đi làm nhiệm vụ cấp cứu;": "c) 救急任務中の救急車",
  "d) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;":
    "d) 任務中の堤防防護車両、救難・救助・自然災害や感染症への対応の任務中の車両、又は法令に基づく緊急事態において任務中の車両",
  "đ) Đoàn xe tang.": "đ) 葬列",
  "Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này không bị hạn chế tốc độ; được phép đi không phụ thuộc vào tín hiệu đèn giao thông, đi vào đường ngược chiều, các đường khác có thể đi được; riêng đối với đường cao tốc, chỉ được đi ngược chiều trên làn dừng xe khẩn cấp; phải tuân theo hiệu lệnh của người điều khiển giao thông, biển báo hiệu tạm thời.":
    "本条第2項a、b、c及びdに定める優先車両は、速度制限を受けない。交通信号にかかわらず通行し、逆方向の道路その他通行可能な道路に入ることができる。ただし高速道路では、緊急停車帯においてのみ逆方向に通行できる。交通整理員の指示及び臨時の標識に従わなければならない。",
  "Tại nơi đường giao nhau giữa đường không ưu tiên với đường ưu tiên hoặc giữa đường nhánh với đường chính thì xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới;":
    "優先でない道路と優先道路、又は従道路と主道路が交わる交差点では、優先でない道路又は従道路から来る車両は、どの方向から来るかにかかわらず、優先道路又は主道路を通行する車両に道を譲らなければならない。",
  "Khi chuyển hướng, người lái xe, người điều khiển xe máy chuyên dùng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều và chỉ chuyển hướng khi không gây trở ngại hoặc nguy hiểm cho người, phương tiện khác.":
    "進路を変えるときは、運転者及び特殊用途機械の操縦者は、歩行者、軽車両及び対向車に道を譲り、他の人や車両の妨げや危険とならないときに限り進路を変えることができる。",
  "Hiệu lệnh của người điều khiển giao thông được quy định như sau:": "交通整理員の指示は、次のとおりとする。",
  "a) Tay bên phải giơ thẳng đứng để báo hiệu cho người tham gia giao thông đường bộ ở tất cả các hướng phải dừng lại;":
    "a) 右腕を垂直に上げる：すべての方向の道路利用者は停止しなければならない。",
  "b) Hai tay hoặc một tay dang ngang để báo hiệu cho người tham gia giao thông đường bộ ở phía trước và ở phía sau người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía bên phải và bên trái người điều khiển giao thông được đi;":
    "b) 両腕又は片腕を横に水平に伸ばす：交通整理員の前方及び後方の道路利用者は停止しなければならず、右側及び左側の道路利用者は進行できる。",
  "c) Tay bên phải giơ về phía trước để báo hiệu cho người tham gia giao thông đường bộ ở phía sau và bên phải người điều khiển giao thông phải dừng lại; người tham gia giao thông đường bộ ở phía trước người điều khiển giao thông được rẽ phải; người tham gia giao thông đường bộ ở phía bên trái người điều khiển giao thông được đi tất cả các hướng; người đi bộ qua đường phải đi sau lưng người điều khiển giao thông.":
    "c) 右腕を前方に伸ばす：交通整理員の後方及び右側の道路利用者は停止しなければならない。前方の道路利用者は右折でき、左側の道路利用者はすべての方向に進行できる。道路を横断する歩行者は交通整理員の背後を通らなければならない。",
  "Trên một chiều đường có vạch kẻ phân làn đường, xe thô sơ phải đi trên làn đường bên phải trong cùng, xe cơ giới, xe máy chuyên dùng đi trên làn đường bên trái.":
    "車線区分線のある一方向の車道では、軽車両はいちばん右の車線を通行しなければならず、自動車・特殊作業車両は左側の車線を通行する。",
  "Người tham gia giao thông đường bộ phải đi bên phải theo chiều đi của mình, đi đúng làn đường, phần đường quy định, chấp hành báo hiệu đường bộ và các quy tắc giao thông đường bộ khác.":
    "道路交通に参加する者は、進行方向の右側を通行し、定められた車線・道路の部分を通行し、道路標識・信号その他の道路交通規則を守らなければならない。",
  "Trên đường có nhiều làn đường cho xe đi cùng chiều được phân biệt bằng vạch kẻ phân làn đường, người điều khiển phương tiện tham gia giao thông đường bộ phải cho xe đi trong một làn đường và chỉ được chuyển làn đường ở những nơi cho phép; mỗi lần chuyển làn đường chỉ được phép chuyển sang một làn đường liền kề; khi chuyển làn đường phải có tín hiệu báo trước; phải quan sát bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên mới được chuyển làn.":
    "車線区分線で区分された同一方向の複数の車線がある道路では、運転者は一つの車線内を走行させ、許可された場所でのみ車線を変更することができる。一回の車線変更は隣接する一つの車線へのみ許される。車線を変更するときは前もって合図をしなければならない。前方・後方・左右の車両との安全な距離を確認してから車線を変更しなければならない。",
  "Khi vượt các xe phải vượt bên trái; trường hợp khi xe phía trước có tín hiệu rẽ trái hoặc đang rẽ trái hoặc khi xe chuyên dùng đang làm việc trên đường mà không thể vượt bên trái thì được vượt về bên phải.":
    "車両を追い越すときは左側から追い越さなければならない。前の車両が左折の合図を出しているか左折中である場合、または特殊車両が道路上で作業中で左側から追い越せない場合は、右側から追い越すことができる。",
  "Trước khi chuyển hướng, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, bảo đảm khoảng cách an toàn với xe phía sau, giảm tốc độ và có tín hiệu báo hướng rẽ hoặc có tín hiệu bằng tay theo hướng rẽ đối với xe thô sơ không có đèn báo hướng rẽ, chuyển dần sang làn gần nhất với hướng rẽ. Tín hiệu báo hướng rẽ hoặc tín hiệu bằng tay phải sử dụng liên tục trong quá trình chuyển hướng. Khi bảo đảm an toàn, không gây trở ngại cho người và phương tiện khác mới được chuyển hướng.":
    "向きを変える前に、道路交通に参加する車両の運転者は、周りを確認し、後ろの車との安全な距離を確保し、速度を落とし、方向指示の合図を出すか、方向指示器のない軽車両は曲がる方向に手で合図をし、曲がる方向にいちばん近い車線へ少しずつ移らなければならない。方向指示の合図または手の合図は、向きを変える間ずっと続けなければならない。安全が確保され、ほかの人や車両の妨げにならないときに限り、向きを変えることができる。",
  "Không được vượt xe trong trường hợp sau đây:": "次の場合は追い越してはならない：",
  "g) Khi gặp xe ưu tiên;": "g) 優先車両に出会ったとき。",
  "Khi lùi xe, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi xe khi bảo đảm an toàn.":
    "後退するときは、運転者は車両の両側と後方を確認し、後退の合図をし、安全が確保されたときにのみ後退しなければならない。",
  "Không được lùi xe ở đường một chiều, khu vực cấm dừng, trên phần đường dành cho người đi bộ qua đường, nơi đường bộ giao nhau, đường bộ giao nhau cùng mức với đường sắt, nơi tầm nhìn bị che khuất, trong hầm đường bộ, trên đường cao tốc.":
    "一方通行の道路、停車禁止区域、横断歩道上、交差点、鉄道との平面交差、見通しが妨げられている場所、道路トンネル内、高速道路上では後退してはならない。",
  "k) Gặp xe vận chuyển hàng siêu trường, siêu trọng, hàng hóa nguy hiểm; đoàn người đi bộ;":
    "k) 超大・超重量の貨物又は危険物を運搬する車両、歩行者の列に出会ったとき。",
  "Xe ô tô vận chuyển hàng hoá nguy hiểm phải dán biểu trưng nhận diện hàng hóa nguy hiểm; lắp đèn, tín hiệu cảnh báo.":
    "危険物を運搬する自動車は、危険物識別標識を貼付し、警告灯及び警告信号を装備しなければならない。",
  "Xe ô tô kinh doanh vận tải chở trẻ em mầm non, học sinh phải đáp ứng các yêu cầu sau đây:":
    "幼児・児童生徒を運送する事業用自動車は、次の要件を満たさなければならない。",
  "a) Bảo đảm các điều kiện quy định tại khoản 1 và khoản 2 Điều 35 của Luật này; có thiết bị ghi nhận hình ảnh trẻ em mầm non, học sinh và thiết bị có chức năng cảnh báo, chống bỏ quên trẻ em trên xe; có niên hạn sử dụng không quá 20 năm; có màu sơn theo quy định của Chính phủ;":
    "a) この法律第35条第1項及び第2項に定める条件を満たすこと。幼児・児童生徒の映像を記録する装置及び車内への子どもの置き去りを警告・防止する機能を持つ装置を備えること。使用年数が20年を超えないこと。政府の定める塗装色であること。",
  "Các trường hợp nhường đường khi tránh nhau bao gồm:": "すれ違う際に進路を譲る場合は、次のとおりである。",
  "c) Xe có chướng ngại vật phía trước phải nhường đường cho xe không có chướng ngại vật phía trước.":
    "c) 前方に障害物がある車両は、前方に障害物がない車両に進路を譲らなければならない。",
  "h) Tránh xe đi ngược chiều hoặc khi cho xe đi phía sau vượt; khi có tín hiệu xin đường, tín hiệu khẩn cấp của xe đi cùng chiều phía trước;":
    "h) 対向車を避けるとき、又は後続車に追い越させるとき。同一方向の前方車両が進路変更の合図や緊急の合図をしているとき。",
  "Người điều khiển phương tiện tham gia giao thông đường bộ phải bảo đảm tốc độ phù hợp điều kiện của cầu, đường, mật độ giao thông, địa hình, thời tiết và các yếu tố ảnh hưởng khác để bảo đảm an toàn.":
    "運転者は、安全を確保するため、橋や道路の状況、交通量、地形、天候その他の影響要因に応じた速度を保たなければならない。",
  "Trước khi mở cửa xe, người mở cửa phải quan sát phía trước, phía sau và bên phía mở cửa xe, khi thấy an toàn mới được mở cửa xe, ra khỏi xe; không để cửa xe mở nếu không bảo đảm an toàn.":
    "車のドアを開ける前に、開ける者は前方、後方及びドアを開ける側を確認し、安全なときにだけドアを開けて降りることができる。安全でない場合はドアを開けたままにしてはならない。",
  "Trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ được quy định như sau:":
    "子ども、妊婦、高齢で体の弱い人、障害者、民事行為能力を失った者が道路交通に参加する場合は、次のとおり定める。",
  "a) Trẻ em dưới 07 tuổi khi đi qua đường phải có người lớn dẫn dắt;": "a) 7歳未満の子どもが道路を横断するときは、大人が付き添わなければならない。",
  "Người lái xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy không được thực hiện các hành vi sau đây:":
    "二輪オートバイ・三輪オートバイ・原動機付二輪車の運転者は、次の行為をしてはならない。",
  "a) Đi xe dàn hàng ngang;": "a) 横に並んで走行すること。",
  "c) Đường cong có tầm nhìn bị hạn chế;": "c) 見通しの悪いカーブ。",
  "Trên đường không phân chia thành hai chiều xe chạy riêng biệt, hai xe đi ngược chiều tránh nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải giảm tốc độ và cho xe đi về bên phải theo chiều xe chạy của mình.":
    "二方向の車道が分離されていない道路で、対向する二台の車両がすれ違うときは、運転者は速度を落とし、自分の進行方向の右側に寄せなければならない。",
  "Báo hiệu của biển báo hiệu đường bộ được quy định như sau:": "道路標識の表示は、次のとおり定める。",
  "a) Biển báo cấm để biểu thị các điều cấm;": "a) 禁止標識は禁止事項を示す。",
  "Đua xe, tổ chức đua xe, xúi giục, giúp sức, cổ vũ đua xe trái phép; điều khiển phương tiện tham gia giao thông đường bộ lạng lách, đánh võng, rú ga liên tục.":
    "違法な競走、その主催、そそのかし、手助け、応援。道路交通で車両を運転して、すり抜け、蛇行、空ぶかしを続けること。",
  "Người điều khiển xe đạp, xe đạp máy không được thực hiện các hành vi quy định tại khoản 3 Điều 33 của Luật này; người được chở trên xe đạp, xe đạp máy khi tham gia giao thông đường bộ không được thực hiện các hành vi quy định tại khoản 4 Điều 33 của Luật này.":
    "自転車・原動機付き自転車の運転者は、この法律第33条第3項に定める行為をしてはならない。道路交通で自転車・原動機付き自転車に乗せてもらう者は、この法律第33条第4項に定める行為をしてはならない。",
  "b) Đi xe vào phần đường dành cho người đi bộ và phương tiện khác;": "b) 歩行者及び他の車両のための道路部分に乗り入れること。",
  "Người lái xe, người điều khiển xe máy chuyên dùng tham gia giao thông đường bộ phải bật đèn chiếu sáng phía trước trong thời gian từ 18 giờ ngày hôm trước đến 06 giờ ngày hôm sau hoặc khi có sương mù, khói, bụi, trời mưa, thời tiết xấu làm hạn chế tầm nhìn.":
    "運転者及び特殊作業機械の操作者は、道路交通に参加するとき、18時から翌日6時まで、又は霧、煙、ほこり、雨など視界を妨げる悪天候のときは、前照灯を点灯しなければならない。",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải tắt đèn chiếu xa, bật đèn chiếu gần trong các trường hợp sau đây:":
    "運転者及び特殊作業機械の操作者は、次の場合にはハイビームを消し、ロービームを点灯しなければならない。",
  "a) Khi gặp người đi bộ qua đường;": "a) 道路を横断する歩行者に出会ったとき。",
  "Khi đến gần đường giao nhau, người điều khiển phương tiện tham gia giao thông đường bộ phải quan sát, giảm tốc độ và nhường đường theo quy định sau đây:":
    "交差点に近づくとき、道路交通に参加する車両の運転者は、周囲を確認し、減速し、次の規定に従って道を譲らなければならない：",
  "đoạn mở đầu": "柱書き",
  "Người được chở trên xe mô tô hai bánh, xe mô tô ba bánh, xe gắn máy khi tham gia giao thông đường bộ không được thực hiện các hành vi sau đây:":
    "二輪オートバイ、三輪オートバイ、原動機付自転車の同乗者は、道路交通に参加する際、次の行為をしてはならない：",
  "a) Mang, vác vật cồng kềnh;": "a) かさばる物を持ち、担ぐこと；",
  "b) Sử dụng ô;": "b) 傘を使うこと；",
  "c) Bám, kéo hoặc đẩy các phương tiện khác;": "c) 他の車両につかまり、引き、または押すこと；",
  "d) Đứng trên yên, giá đèo hàng hoặc ngồi trên tay lái;": "d) 座席や荷台の上に立ち、またはハンドルの上に座ること；",
  "đ) Hành vi khác gây mất trật tự, an toàn giao thông đường bộ.": "đ) その他、道路交通の秩序と安全を乱す行為。",
  "Xe xin vượt chỉ được vượt khi không có chướng ngại vật phía trước, không có xe chạy ngược chiều trong đoạn đường định vượt, xe chạy trước không có tín hiệu vượt xe khác, đã có tín hiệu rẽ phải và tránh về bên phải.":
    "追い越しを求める車両は、前方に障害物がなく、追い越そうとする区間に対向車がなく、前の車両が他の車両を追い越す合図を出しておらず、前の車両が右折の合図を出して右に寄っている場合に限り、追い越すことができる。",
  // Thoát Điểm Mù: căn cứ pháp luật
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "道路交通秩序・安全法 第36/2024/QH15号",
  "Quy tắc chung": "一般規則",
  "Chấp hành báo hiệu đường bộ": "道路の標示・信号を守ること",
  "Người tham gia giao thông đường bộ phải chấp hành báo hiệu đường bộ theo thứ tự ưu tiên từ trên xuống dưới như sau:":
    "道路交通に参加する人は、次のとおり上から下への優先順位に従って、道路の標示・信号を守らなければならない：",
  "a) Hiệu lệnh của người điều khiển giao thông;": "a) 交通を指揮する人の指示；",
  "c) Biển báo hiệu đường bộ;": "c) 道路標識；",
  "d) Vạch kẻ đường và các dấu hiệu khác trên mặt đường;": "d) 道路標示と路面のその他の印；",
  "Chấp hành quy định về tốc độ và khoảng cách giữa các xe": "速度と車間距離の規定を守ること",
  "Người lái xe, người điều khiển xe máy chuyên dùng phải chấp hành quy định về tốc độ, khoảng cách an toàn tối thiểu với xe phía trước cùng làn đường hoặc phần đường.":
    "車両の運転者、特殊作業機械の操縦者は、速度の規定と、同じ車線または道路の同じ部分にいる前の車両との最低安全距離の規定を守らなければならない。",
  "Sử dụng làn đường": "車線の使用",
  "Vượt xe và nhường đường cho xe xin vượt": "追越しと、追越しを求める車に道を譲ること",
  "Xe xin vượt phải có báo hiệu nhấp nháy bằng đèn chiếu sáng phía trước hoặc còi, trừ loại xe thô sơ không có đèn chiếu sáng và còi, khi vượt xe phải có tín hiệu báo hướng chuyển, tín hiệu báo hướng chuyển được sử dụng, bảo đảm khoảng cách an toàn với xe phía trước và phía sau trong suốt quá trình vượt xe; trong đô thị và khu đông dân cư trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau chỉ được báo hiệu xin vượt bằng đèn.":
    "追越しを求める車は、前照灯の点滅またはクラクションで合図しなければならない。ただし、灯火とクラクションのない軽車両を除く。追い越すときは進路変更の合図を出し、追越しが終わるまで前後の車両との安全な距離を保たなければならない。都市部と人口密集地では、前日22時から翌日05時まで、追越しの合図は灯火でのみ行うことができる。",
  "a) Khi không bảo đảm các điều kiện quy định tại khoản 3 Điều này;": "a) 本条第3項に定める条件を満たさないとき；",
  "b) Trên cầu hẹp có một làn đường;": "b) 車線が一つの狭い橋の上；",
  "d) Trên đường hai chiều tại khu vực đỉnh dốc có tầm nhìn bị hạn chế;": "d) 坂の頂上付近で見通しが限られた対面通行の道路；",
  "đ) Nơi đường giao nhau, đường bộ giao nhau cùng mức với đường sắt;": "đ) 道路の交差点、道路と鉄道が平面で交差する場所；",
  "e) Khi điều kiện thời tiết hoặc đường không bảo đảm an toàn cho việc vượt;": "e) 天候または道路の状態が追越しに安全でないとき；",
  "k) Trong hầm đường bộ.": "k) 道路トンネルの中。",
  "Chuyển hướng xe": "進行方向の変更",
  "Lùi xe": "後退",
  "Tránh xe đi ngược chiều": "対向車とのすれ違い",
  "a) Nơi đường hẹp chỉ đủ cho một xe chạy và có chỗ tránh xe thì xe nào ở gần chỗ tránh hơn phải vào vị trí tránh, nhường đường cho xe đi ngược chiều;":
    "a) 1台しか通れない狭い道で、待避場所があるところでは、待避場所に近い車両がそこに入り、対向車に道を譲らなければならない；",
  "Dừng xe, đỗ xe": "停車・駐車",
  "Người điều khiển phương tiện tham gia giao thông đường bộ khi dừng xe, đỗ xe trên đường phải thực hiện các quy định sau đây:":
    "道路交通の車両を運転する人は、道路で停車・駐車するとき、次の規定を守らなければならない：",
  "a) Có tín hiệu báo cho người điều khiển phương tiện tham gia giao thông đường bộ khác biết khi ra, vào vị trí dừng xe, đỗ xe;":
    "a) 停車・駐車の位置に入るとき、またはそこから出るとき、ほかの道路車両の運転者に合図する；",
  "b) Không làm ảnh hưởng đến người đi bộ và các phương tiện tham gia giao thông đường bộ.": "b) 歩行者と道路交通の車両に影響を与えない。",
  "Trong trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải đỗ xe, khi đỗ xe chiếm một phần đường xe chạy hoặc tại nơi không được phép đỗ, phải có báo hiệu bằng đèn khẩn cấp hoặc đặt biển cảnh báo về phía sau xe để người điều khiển phương tiện tham gia giao thông đường bộ khác biết.":
    "技術的な故障またはその他の不可抗力により駐車しなければならず、車道の一部をふさぐとき、または駐車が許されない場所に駐車するときは、ほかの道路車両の運転者に知らせるため、ハザードランプをつけるか、車の後ろに警告板を置かなければならない。",
  "Sử dụng đèn": "灯火の使用",
  "c) Khi gặp xe đi ngược chiều, trừ trường hợp dải phân cách có khả năng chống chói;":
    "c) 対向車と出会うとき。ただし、中央分離帯にまぶしさを防ぐ能力がある場合を除く；",
  "Sử dụng tín hiệu còi": "クラクションの使用",
  "Chỉ được sử dụng tín hiệu còi của phương tiện tham gia giao thông đường bộ trong các trường hợp sau đây:":
    "道路交通の車両のクラクションは、次の場合にのみ使用できる：",
  "a) Báo hiệu cho người tham gia giao thông đường bộ khi xuất hiện tình huống có thể mất an toàn giao thông;":
    "a) 交通の安全が失われるおそれのある状況が現れたとき、道路交通に参加する人に知らせる；",
  "Không sử dụng còi liên tục; không sử dụng còi có âm lượng không đúng quy định; không sử dụng còi trong thời gian từ 22 giờ ngày hôm trước đến 05 giờ ngày hôm sau trong khu đông dân cư, khu vực cơ sở khám bệnh, chữa bệnh, trừ xe ưu tiên.":
    "クラクションを続けて鳴らさないこと。規定に合わない音量のクラクションを使わないこと。前日22時から翌日05時まで、人口密集地と医療施設の区域でクラクションを使わないこと。ただし優先車両を除く。",
  "Nhường đường tại nơi đường giao nhau": "道路の交差点で道を譲ること",
  "Qua phà, qua cầu phao": "フェリー・浮橋の通行",
  "Giao thông tại đường ngang, cầu chung đường sắt": "踏切と道路・鉄道併用橋の交通",
  "Giao thông trên đường cao tốc": "高速道路の交通",
  "Người lái xe, người điều khiển xe máy chuyên dùng trên đường cao tốc phải tuân thủ quy tắc giao thông đường bộ sau đây:":
    "高速道路の車両の運転者、特殊作業機械の操縦者は、次の道路交通規則を守らなければならない：",
  "a) Trước khi nhập vào làn đường của đường cao tốc phải có tín hiệu xin vào và phải nhường đường cho xe đang chạy trên đường, quan sát xe phía sau bảo đảm khoảng cách an toàn mới cho xe nhập vào làn đường sát bên phải, nếu có làn đường tăng tốc thì phải cho xe chạy trên làn đường đó trước khi nhập vào làn đường của đường cao tốc;":
    "a) 高速道路の車線に入る前に、入る合図を出し、走行中の車に道を譲り、後ろの車両を確認し、安全な距離を確保してからいちばん右の車線に入らなければならない。加速車線がある場合は、高速道路の車線に入る前にそこを走らなければならない；",
  "b) Khi chuẩn bị ra khỏi đường cao tốc phải quan sát biển báo hiệu chỉ dẫn, thực hiện chuyển dần sang làn đường sát bên phải, nếu có làn đường giảm tốc thì phải cho xe di chuyển trên làn đường đó trước khi ra khỏi đường cao tốc;":
    "b) 高速道路を出る準備をするときは、案内標識を確認し、いちばん右の車線へ少しずつ移らなければならない。減速車線がある場合は、高速道路を出る前にそこを走らなければならない；",
  "Chỉ được dừng xe, đỗ xe ở nơi quy định; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe thì được dừng xe, đỗ xe ở làn dừng khẩn cấp cùng chiều xe chạy và phải có báo hiệu bằng đèn khẩn cấp; trường hợp xe không thể di chuyển được vào làn dừng khẩn cấp, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách tối thiểu 150 mét, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý đường cao tốc.":
    "停車・駐車は定められた場所でのみ行うことができる。技術的な故障またはその他の不可抗力で停車・駐車しなければならない場合は、進行方向の非常駐車帯に停車・駐車でき、ハザードランプをつけなければならない。車を非常駐車帯へ移せない場合は、ハザードランプをつけ、車の後ろ150メートル以上に警告板か警告灯を置き、その路線の交通の秩序と安全を担当する交通警察機関か高速道路管理機関に速やかに知らせなければならない。",
  "Giao thông trong hầm đường bộ": "道路トンネル内の交通",
  "Xe cơ giới, xe máy chuyên dùng phải bật đèn chiếu gần; xe thô sơ phải bật đèn hoặc có vật phát sáng báo hiệu;":
    "自動車、特殊作業機械はロービームをつけなければならない。軽車両は灯火をつけるか、光る物で知らせなければならない；",
  "Không dừng xe, đỗ xe trong hầm đường bộ; trường hợp gặp sự cố kỹ thuật hoặc bất khả kháng khác buộc phải dừng xe, đỗ xe, người lái xe, người điều khiển xe máy chuyên dùng phải đưa xe vào vị trí dừng xe, đỗ xe khẩn cấp, nếu không di chuyển được, phải có báo hiệu bằng đèn khẩn cấp và đặt biển hoặc đèn cảnh báo về phía sau xe khoảng cách bảo đảm an toàn, nhanh chóng báo cho cơ quan Cảnh sát giao thông thực hiện nhiệm vụ bảo đảm trật tự, an toàn giao thông trên tuyến hoặc cơ quan quản lý hầm đường bộ;":
    "道路トンネル内で停車・駐車しないこと。技術的な故障またはその他の不可抗力で停車・駐車しなければならない場合、車両の運転者、特殊作業機械の操縦者は、非常用の停車・駐車位置へ車を移さなければならない。移せない場合は、ハザードランプをつけ、車の後ろの安全な距離に警告板か警告灯を置き、その路線の交通の秩序と安全を担当する交通警察機関か道路トンネル管理機関に速やかに知らせなければならない；",
  "Người đi bộ; trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự tham gia giao thông đường bộ":
    "歩行者、道路交通に参加する子ども・妊婦・体の弱い高齢者・障害のある人・民事行為能力を失った人",
  "đ) Mọi người có trách nhiệm giúp đỡ trẻ em dưới 07 tuổi, phụ nữ mang thai, người già yếu, người khuyết tật, người mất năng lực hành vi dân sự khi đi qua đường.":
    "đ) 07歳未満の子ども、妊婦、体の弱い高齢者、障害のある人、民事行為能力を失った人が道を渡るとき、すべての人に助ける責任がある。",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ": "道路で家畜を扱い、導く人、家畜が引く車を操る人",
  "Người điều khiển, dẫn dắt vật nuôi, điều khiển xe vật nuôi kéo đi trên đường bộ phải cho vật nuôi đi sát mép đường bên phải; trường hợp cần cho vật nuôi đi ngang qua đường thì phải quan sát và chỉ được đi qua đường khi có đủ điều kiện an toàn; không được gây cản trở cho người và phương tiện tham gia giao thông đường bộ khác.":
    "道路で家畜を扱い、導く人、家畜が引く車を操る人は、家畜を道路の右端に寄せて歩かせなければならない。家畜に道路を横切らせる必要があるときは、確認し、安全な条件がそろったときにのみ渡ることができる。ほかの道路交通に参加する人と車両を妨げてはならない。",
  "Người lái xe, người được chở, hàng hóa xếp trên xe mô tô, xe gắn máy": "二輪・三輪オートバイ、原動機付二輪車の運転者、同乗者、積む荷物",
  "đ) Sử dụng xe để kéo, đẩy xe khác, vật khác, dẫn dắt vật nuôi, mang, vác và chở vật cồng kềnh; chở người đứng trên xe, giá đèo hàng hoặc ngồi trên tay lái; xếp hàng hóa trên xe quá giới hạn quy định;":
    "đ) 車両を使ってほかの車や物を引く、押す、家畜を導く、かさばる物を持つ、担ぐ、運ぶ；人を車の上や荷台に立たせて、またはハンドルに座らせて運ぶ；規定の限度を超えて荷物を積む；",
  "Xe mô tô, xe gắn máy không được xếp hàng hóa vượt quá chiều rộng giá đèo hàng về mỗi bên 0,3 mét, vượt quá về phía sau giá đèo hàng 0,5 mét theo thiết kế của nhà sản xuất; chiều cao xếp hàng hóa tính từ mặt đường xe chạy không vượt quá 02 mét.":
    "オートバイ、原動機付二輪車には、製造者の設計による荷台の幅を左右それぞれ0.3メートル、荷台の後ろを0.5メートル超えて荷物を積んではならない。荷物の高さは車道の路面から02メートルを超えてはならない。",
  "Phụ lục C, mục C.12": "付録C、C.12項",
  "Biển số W.212 “Cầu hẹp”": "標識W.212「狭い橋」",
  "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ QCVN 41:2024/BGTVT": "道路標識・信号に関する国家技術基準 QCVN 41:2024/BGTVT",
  '… cầu hẹp là loại cầu có chiều rộng phần xe chạy nhỏ hơn hoặc bằng 4,50 m, đặt biển số W.212 "Cầu hẹp". Khi qua các cầu này lái xe phải đi chậm, quan sát, nhường nhau và dừng lại chờ ở hai đầu cầu.':
    "…狭い橋とは、車道の幅が4.50 m以下の橋で、標識W.212「狭い橋」を設ける。これらの橋を通るとき、運転者はゆっくり走り、確認し、互いに譲り、橋の両端で止まって待たなければならない。",
  "Phụ lục G, mục G1.1, điểm a": "付録G、G1.1項、a号",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.1": "道路標示の意味と使用：標示1.1",
  "Vạch 1.1: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, đứt nét": "標示1.1：二つの走行方向を分ける線（中央線）、1本の破線",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều nhau. Xe được phép cắt qua để sử dụng làn ngược chiều từ cả hai phía.":
    "使用の意味：反対方向の二つの走行方向を分けるために使う。車両はどちら側からも、対向車線を使うために線を越えてよい。",
  "Phụ lục G, mục G1.1, điểm b": "付録G、G1.1項、b号",
  "Ý nghĩa – sử dụng vạch kẻ đường: Vạch 1.2 (trang 158–159)": "道路標示の意味と使用：標示1.2（158–159ページ）",
  "Vạch 1.2: Vạch phân chia hai chiều xe chạy (vạch tim đường), dạng vạch đơn, nét liền": "標示1.2：二つの走行方向を分ける線（中央線）、1本の実線",
  "Ý nghĩa sử dụng: dùng để phân chia hai chiều xe chạy ngược chiều; xe không được lấn làn, không được đè lên vạch.":
    "使用の意味：反対方向の二つの走行方向を分けるために使う。車両は車線をはみ出してはならず、線を踏んではならない。",
  "Vạch 1.2 là vạch đơn, liền nét, màu vàng, bề rộng vạch 15 cm. Vạch này thường sử dụng ở đoạn đường không đảm bảo tầm nhìn vượt xe, nguy cơ tai nạn giao thông đối đầu lớn trên các đường có 2 hoặc 3 làn xe cơ giới và không có dải phân cách giữa.":
    "標示1.2は黄色の1本の実線で、幅は15 cm。追越しの見通しが確保できず、正面衝突の事故の危険が大きい区間で、自動車の車線が2または3本あり、中央分離帯のない道路によく使われる。",
};
export default dict;
