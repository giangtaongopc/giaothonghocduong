// Từ điển Luật 36/2024/QH15 (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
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
  "a) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;":
    "a) 消防・救助警察の消防車および消火任務に動員された他の部隊の消防車、緊急任務中の軍の車両、救急任務中の救急車は赤色の点滅灯を備える；",
  "Khi có tín hiệu của xe ưu tiên, người và phương tiện tham gia giao thông đường bộ phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, trạm thu phí phải ưu tiên cho xe ưu tiên qua trạm trong mọi tình huống, không được gây cản trở.":
    "優先車両の信号があるときは、道路交通に参加する人および車両は速度を落とし、道路の右端に寄るか停止して道を譲らなければならない。料金所はいかなる場合も優先車両を優先して通過させ、妨げてはならない。",
  "b) Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;":
    "b) 緊急任務中の警察・検察の車両、先導する交通警察車両は青と赤の点滅灯を備える；",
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
};
export default dict;
