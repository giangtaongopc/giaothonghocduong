// Từ điển Trang phụ (404, Hỏi – đáp, Nguồn, Bố mẹ xác nhận, Đặt lại mật khẩu, Đăng nhập lần đầu) (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Giao Thông Học Đường (giaothonghocduong.com) là gì?": "Giao Thông Học Đường（giaothonghocduong.com）とは？",
  "Giao Thông Học Đường là website miễn phí tại giaothonghocduong.com, giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, cảnh 3D, tình huống trên đường đến trường và trò chơi. Web chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.":
    "Giao Thông Học Đường は giaothonghocduong.com で公開している無料のウェブサイトです。短いレッスン、3D シーン、通学路の場面、ゲームを通して、交通法規と大型車の死角を学べます。パソコンやスマートフォンのブラウザでそのまま動き、インストールは不要です。",
  "Đây là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước. Nội dung luật trên web trích nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 và ghi rõ điều, khoản.":
    "これは生徒によるプロジェクトであり、国の機関の情報サイトではありません。サイト上の法律の内容は道路交通秩序・安全法 第36/2024/QH15号から原文のまま引用し、条・項を明記しています。",
  "7 bài kiến thức": "7つの知識レッスン",
  "Nguồn và độ chính xác": "出典と正確さ",
  "Điểm mù của xe tải, xe container nằm ở đâu?": "トラックやコンテナ車の死角はどこにある？",
  "Điểm mù là những chỗ quanh xe mà tài xế không nhìn thấy, kể cả khi nhìn gương. 4 vùng mù: phía trước, bên phải (lớn nhất), bên trái, phía sau. Chờ ở nơi tài xế nhìn thấy bạn, giữ khoảng cách và nhường đường cho xe lớn.":
    "死角とは、ミラーを見ても運転手から見えない車の周りの場所です。死角は4つ：前、右（いちばん広い）、左、後ろ。運転手から見える場所で待ち、距離をとり、大型車に道を譲りましょう。",
  "Vùng mù phía trước: Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe. Vùng mù bên phải: Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương. Vùng mù bên trái: Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết. Vùng mù phía sau: Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.":
    "前の死角：トラックやコンテナ車の運転席はとても高い位置にあります。運転手は車の鼻先のすぐ前にいる人や小さな車が見えません。右の死角：いちばん広い死角です。運転手は左側に座っているので、ミラーを見ても車の右側すぐ横にいるあなたはとても見えにくいのです。左の死角：運転席ドアのすぐ後ろに、左ミラーでは映しきれない細い範囲があります。後ろの死角：荷台が後ろをすっかりふさいでいます。車の後ろにぴったりついていると、運転手からはまったく見えません。",
  "Xem điểm mù xe container 3D": "コンテナ車の死角を3Dで見る",
  "Dừng đèn đỏ cạnh xe tải, xe container thì nên đứng ở đâu?": "赤信号でトラックやコンテナ車の横に止まるとき、どこで待てばいい？",
  "Khi dừng đèn đỏ, đừng chen lên đứng sát trước mũi xe lớn.": "赤信号で止まるとき、大きな車のすぐ前に割り込まないこと。",
  "Khi chờ đèn, đừng dừng sát bên phải xe lớn; không vượt bên phải.": "信号待ちでは、大型車の右側すぐ横に止まらないこと。右側から追い越さないこと。",
  "Ba điều cần nhớ với xe container: Không đi song song bên phải xe; Tránh xa góc cua khi xe rẽ; Không chen lên trước mũi xe.":
    "コンテナ車について覚えておく3つのこと：車の右側に並んで走らない。車が曲がるときは角から離れる。車の鼻先の前に割り込まない。",
  "Xem điểm mù xe tải 3D": "トラックの死角を3Dで見る",
  "Đi xe đạp điện thì đi làn nào, vì sao dễ ở cạnh vùng mù của xe lớn?": "電動自転車はどの車線を走る？なぜ大型車の死角の近くになりやすいの？",
  "Trên một chiều đường có vạch kẻ phân làn, xe thô sơ đi làn bên phải trong cùng. Lời khuyên an toàn (không phải câu chữ của luật): vì vậy khi đi xe đạp điện, bạn thường ở ngay cạnh vùng mù bên phải của xe lớn – rộng hơn hẳn bên trái, nên đừng đi song song sát bên phải xe lớn.":
    "車線が引かれた道路の同じ進行方向では、非動力車はいちばん右の車線を走ります。安全のアドバイス（法律の文言ではありません）：だから電動自転車に乗っているとき、あなたはよく大きな車の右側の死角のすぐ横にいます。右側の死角は左側よりずっと広いので、大きな車の右側にぴったり並んで走らないこと。",
  "Xe đạp điện thuộc nhóm xe thô sơ.": "電動自転車は非動力車に属する。",
  "Đi xe đạp, xe đạp điện có được đi hàng hai, hàng ba không?": "自転車や電動自転車で2台、3台並んで走ってもいい？",
  "Không. Người điều khiển xe thô sơ (gồm cả xe đạp điện) chỉ được cho xe đi hàng một; nơi có phần đường dành cho xe thô sơ thì phải đi đúng phần đường quy định.":
    "いいえ。軽車両（電動自転車を含む）の運転者は一列で走らなければなりません。軽車両用の通行帯がある場所では、決められた通行帯を走らなければなりません。",
  "Đi xe đạp điện có phải đội mũ bảo hiểm không?": "電動自転車でもヘルメットをかぶらないといけない？",
  "Có. Người điều khiển và người được chở trên xe đạp máy phải đội mũ bảo hiểm theo đúng quy chuẩn kỹ thuật quốc gia và cài quai đúng quy cách. Xe đạp máy gồm cả xe đạp điện.":
    "はい。原動機付き自転車の運転者と同乗者は、国の技術基準に合ったヘルメットをかぶり、あごひもを正しく締めなければなりません。原動機付き自転車には電動自転車も含まれます。",
  "Bài học: mũ bảo hiểm": "レッスン：ヘルメット",
  "Có được vượt lên bên phải xe tải không?": "トラックを右側から追い越してもいい？",
  "Khi vượt phải vượt bên trái; chỉ được vượt bên phải khi xe phía trước đang rẽ trái (hoặc có tín hiệu rẽ trái) hay xe chuyên dùng đang làm việc mà không vượt trái được. Lời khuyên an toàn (không phải câu chữ của luật): đừng lách lên bên phải xe lớn.":
    "追い越しは左側から行います。前の車が左折中（または左折の合図を出している）か、作業中の特殊車両を左から追い越せない場合に限り、右側から追い越せます。安全のアドバイス（法律の文言ではありません）：大型車の右側をすり抜けないこと。",
  "Vì sao đứng gần xe tải, xe container đang rẽ rất nguy hiểm?": "曲がっているトラックやコンテナ車の近くに立つのは、なぜとても危ないの？",
  "Khi xe tải, xe container rẽ, đuôi thùng đi lệch vào phía trong góc cua khá nhiều so với đầu xe – người đứng sát góc cua bên phải có thể bị thùng xe quét trúng dù đầu xe đã đi qua. Lời khuyên an toàn (không phải câu chữ của luật): dừng chờ phía sau xe, tránh xa góc cua cho tới khi xe rẽ xong.":
    "トラックやコンテナ車が曲がるとき、荷台の後ろは運転席よりもかなり内側に入り込みます。右の角の近くに立っている人は、運転席が通り過ぎたあとでも荷台に巻き込まれることがあります。安全のアドバイス（法律の文言ではありません）：車の後ろで止まって待ち、曲がり終わるまで角から離れていましょう。",
  "Luật yêu cầu trước khi chuyển hướng, người lái xe phải quan sát, giảm tốc độ, có tín hiệu báo hướng rẽ; khi chuyển hướng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều. Dù vậy, đừng trông chờ tài xế nhìn thấy bạn khi bạn đang ở vùng mù.":
    "法律は、運転者が向きを変える前に周りを確認し、速度を落とし、曲がる合図を出すこと、曲がるときは歩行者、軽車両、対向車に道を譲ることを求めています。それでも、死角にいるときに運転手が自分に気づいてくれると期待してはいけません。",
  "Đèn vàng có được đi tiếp không? Đèn đỏ thì sao?": "黄色信号で進んでもいい？赤信号は？",
  "Đèn vàng phải dừng lại trước vạch dừng; nếu đang ở trên vạch dừng hoặc đã qua vạch dừng khi đèn vàng thì được đi tiếp. Đèn vàng nhấp nháy thì được đi nhưng phải quan sát, giảm tốc độ hoặc dừng lại nhường đường cho người đi bộ, xe lăn của người khuyết tật qua đường hoặc các phương tiện khác.":
    "黄色信号では停止線の手前で止まらなければなりません。黄色になったときにすでに停止線の上にいるか越えている場合は、そのまま進めます。黄色の点滅では進めますが、周りを確認し、速度を落とすか止まって、横断する歩行者や車いすの人、ほかの車に道を譲らなければなりません。",
  "Đèn đỏ là cấm đi.": "赤信号は進んではいけない。",
  "Tự dựng ngã tư có đèn": "信号のある交差点を作る",
  "Ở nơi đường giao nhau, xe nào phải nhường đường?": "交差点では、どの車が道を譲らなければならない？",
  "Nơi giao nhau giữa đường không ưu tiên với đường ưu tiên, hoặc giữa đường nhánh với đường chính: xe đi từ đường không ưu tiên hoặc đường nhánh phải nhường đường cho xe đi trên đường ưu tiên hoặc đường chính từ bất kỳ hướng nào tới.":
    "非優先道路と優先道路、または支道と本道が交わる交差点：非優先道路または支道から来る車両は、どの方向から来るかにかかわらず、優先道路または本道を走る車両に道を譲らなければなりません。",
  "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: phải nhường đường cho xe đi đến từ bên phải.":
    "ラウンドアバウトの標識がない交差点：右から来る車両に道を譲らなければなりません。",
  "Luyện “Xe nào đi trước?”": "「どの車が先？」を練習",
  "Ở vòng xuyến phải nhường đường cho xe nào?": "環状交差点では、どの車に道を譲る？",
  "Tại nơi đường giao nhau có báo hiệu đi theo vòng xuyến, phải nhường đường cho xe đi đến từ bên trái.":
    "環状交差点の標識がある交差点では、左から来る車に道を譲ります。",
  "Nghe còi xe cứu thương, xe chữa cháy thì phải làm gì?": "救急車や消防車のサイレンが聞こえたら、どうする？",
  "Khi có tín hiệu của xe ưu tiên, phải giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không được gây cản trở. Không được vượt xe khi gặp xe ưu tiên.":
    "優先車両の合図があったら、速度を落とし、道路の右端に寄るか止まって道を譲り、じゃまをしてはいけません。優先車両に出会ったら追い越してはいけません。",
  "Qua đường giao nhau, các xe ưu tiên đi trước theo thứ tự nào?": "交差点で、優先車両はどの順番で先に通る？",
  "Từ trên xuống dưới: (1) xe chữa cháy; (2) xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp, đoàn xe có xe Cảnh sát giao thông dẫn đường; (3) xe cứu thương đi làm nhiệm vụ cấp cứu; (4) xe hộ đê, xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc trong tình trạng khẩn cấp; (5) đoàn xe tang.":
    "上から順に：(1) 消防車、(2) 緊急任務中の軍・警察・検察の車両、交通警察車両が先導する車列、(3) 救急任務中の救急車、(4) 堤防防護車両、救助・救援、自然災害や感染症への対応、緊急事態の任務中の車両、(5) 葬列の車列。",
  "Đi qua khu vực trường học, người điều khiển xe phải làm gì?": "学校のある区域を通るとき、運転者は何をしなければならない？",
  "Phải quan sát, giảm tốc độ hoặc dừng lại để bảo đảm an toàn khi qua khu vực có trường học (cũng như bệnh viện, chợ, khu đông dân cư…).":
    "学校のある区域（病院、市場、人の多い住宅地なども）を通るときは、周りを確認し、速度を落とすか止まって安全を確保しなければなりません。",
  "Bài học: biển báo quanh trường": "レッスン：学校の周りの標識",
  "QCVN 41:2024/BGTVT – Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ": "QCVN 41:2024/BGTVT – 道路標識に関する国家技術基準",
  "Đối chiếu hình dạng, màu sắc và tên gọi biển báo với phụ lục của quy chuẩn.": "標識の形・色・名称を基準の付録と照らし合わせる。",
  "Luật Trật tự, an toàn giao thông đường bộ 2024 (Luật số 36/2024/QH15)": "2024 年道路交通秩序・安全法（法律第 36/2024/QH15 号）",
  "Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.":
    "2025年1月1日施行。原文は vbpl.vn または政府ポータルで確認できます。",
  "QCVN 2:2021/BKHCN – Quy chuẩn kỹ thuật quốc gia về mũ bảo hiểm cho người đi mô tô, xe máy":
    "QCVN 2:2021/BKHCN – オートバイ・原付の乗員用ヘルメットに関する国家技術基準",
  "Đối chiếu yêu cầu dấu hợp quy (CR) trên mũ.": "ヘルメットの CR 適合マークの要件と照らし合わせてください。",
  "Khuyến cáo của Cục Cảnh sát giao thông về điểm mù của xe ô tô tải, xe container": "交通警察局によるトラック・コンテナ車の死角に関する呼びかけ",
  "Đối chiếu nội dung với khuyến cáo chính thức đang được Cục CSGT tuyên truyền.": "内容を交通警察局が広報している公式の呼びかけと照らし合わせる。",
  "Tổng hợp từ khuyến cáo của Cục Cảnh sát giao thông và tài liệu tuyên truyền an toàn giao thông về điểm mù xe lớn":
    "交通警察局の呼びかけと、大型車の死角に関する交通安全の啓発資料をもとにまとめたもの",
  "Nhóm dự án cần đối chiếu và chỉnh lại theo đúng khuyến cáo chính thức trước khi phát hành.":
    "公開前に、プロジェクトチームが公式の呼びかけに合わせて確認・修正する必要があります。",
  "Mô hình 3D xe container, xe tải, xe trộn bê tông, xe bồn, xe buýt, xe khách giường nằm, xe đạp điện, ngã tư, trường học, trạm xe buýt":
    "コンテナ車、トラック、コンクリートミキサー車、タンクローリー、バス、寝台バス、電動自転車、交差点、学校、バス停の3Dモデル",
  "Nhóm dự án tự dựng bằng hình khối trong three.js": "プロジェクトチームが three.js の基本形状で制作",
  "Thuộc dự án": "プロジェクト所有",
  "Linh vật “Bảo” và biển báo minh hoạ (SVG)": "マスコット「Bảo」とイラストの標識（SVG）",
  "Nhóm dự án tự vẽ": "プロジェクトチームが作画",
  "Phông chữ Be Vietnam Pro": "Be Vietnam Pro フォント",
  "Lâm Bảo, Tony Le, Viet Anh Nguyen – qua Fontsource": "Lâm Bảo、Tony Le、Viet Anh Nguyen – Fontsource 経由",
  "Biểu tượng Lucide": "Lucide アイコン",
  "mrdoob & cộng đồng, Poimandres": "mrdoob とコミュニティ、Poimandres",
  "Cấu trúc tham khảo: pmndrs/racing-game": "参考にした構成：pmndrs/racing-game",
  "MIT (chỉ tham khảo cách tổ chức, không sao chép mã)": "MIT（構成の参考のみ、コードはコピーしていません）",
  "Trình soạn thảo TipTap (trang quản trị Hoạt động)": "TipTap エディター（活動の管理ページ）",
  "Tiptap GmbH & cộng đồng": "Tiptap GmbH とコミュニティ",
  "MediaPipe + mô hình BlazeFace (dò khuôn mặt trên máy để làm mờ ảnh)": "MediaPipe + BlazeFace モデル（端末上で顔を検出して写真をぼかす）",
  "Ảnh minh hoạ: {x}": "イラスト写真：{x}",
  "Tiếng giao diện, đếm ngược, cảnh báo va chạm, tiếng máy Sa hình": "画面の効果音、カウントダウン、衝突警告、Sa hình のエンジン音",
  "Nhóm dự án tự tạo bằng Web Audio API (không dùng tệp)": "プロジェクトチームが Web Audio API で生成（ファイルは使いません）",
  "Âm thanh: {x}": "サウンド：{x}",
  "Chưa tải được thông tin.": "情報を読み込めませんでした。",
  "Đường dẫn đã hết hạn hoặc đã được dùng. Nhờ em gửi lại thư từ trang Hồ sơ.":
    "リンクの有効期限が切れたか、すでに使われています。お子さんにプロフィールページからメールを再送してもらってください。",
  "Chưa thực hiện được, thử lại sau.": "完了できませんでした。あとでもう一度お試しください。",
  "Hai lần nhập mật khẩu chưa giống nhau.": "2回入力したパスワードが一致しません。",
  "Mật khẩu mới phải khác mật khẩu cũ.": "新しいパスワードは古いパスワードと違うものにしてください。",
  "Mật khẩu quá yếu, chọn mật khẩu dài hơn.": "パスワードが弱すぎます。もっと長いものにしてください。",
  "Chưa đặt được mật khẩu. Đường dẫn có thể đã hết hạn – gửi lại email nhé.":
    "パスワードを設定できませんでした。リンクの期限が切れている可能性があります。メールを再送してください。",
  "Cần có sự đồng ý của bố mẹ hoặc thầy cô.": "保護者または先生の同意が必要です。",
  "Mật khẩu mới phải khác mật khẩu thầy cô phát.": "新しいパスワードは先生から渡されたものと違うものにしてください。",
  "Mật khẩu quá yếu, chọn mật khẩu dài hơn nhé.": "パスワードが弱すぎます。もっと長いものにしましょう。",
  "Chưa đổi được mật khẩu, thử lại nhé.": "パスワードを変更できませんでした。もう一度試してね。",
  "Có lỗi xảy ra, thử lại nhé.": "エラーが起きました。もう一度試してね。",
  "Email chưa đúng dạng.": "メールアドレスの形式が正しくありません。",
  "Hãy nhập email của bố mẹ / người giám hộ, không phải email của bạn.": "あなたではなく、保護者のメールアドレスを入力してください。",
  "Đã gửi nhiều thư hôm nay rồi – chờ ngày mai rồi gửi lại nhé.": "今日はもうたくさんメールを送りました――明日また送ってね。",
  "Bố mẹ đã đồng ý rồi.": "保護者はすでに同意しています。",
  "Tài khoản của bạn không cần bước này.": "あなたのアカウントにはこの手順は必要ありません。",
  "Website chưa bật gửi thư – nhờ thầy cô / quản trị viên kiểm tra.": "サイトはまだメールを送れません――先生か管理者に確認してもらってください。",
  "Chưa gửi được thư, thử lại sau ít phút.": "メールを送れませんでした。数分後にもう一度試してください。",
  "Bạn cần đăng nhập lại.": "もう一度ログインしてください。",
  "Chưa gửi được thư, thử lại sau.": "メールを送れませんでした。あとでもう一度試してください。",
  "Biệt danh cần ít nhất 2 ký tự": "ニックネームは2文字以上必要です",
  "Biệt danh tối đa 24 ký tự": "ニックネームは24文字までです",
  "Chỉ dùng chữ, số, khoảng trắng hoặc dấu gạch dưới": "文字・数字・スペース・アンダーバーだけ使えます",
  "Biệt danh có từ không phù hợp, bạn chọn tên khác nhé": "ニックネームに不適切な言葉があります。別の名前にしてね",
  "Mật khẩu cần ít nhất 8 ký tự": "パスワードは8文字以上必要です",
  "Mật khẩu tối đa 72 ký tự": "パスワードは72文字までです",
  "Mật khẩu không được chỉ toàn khoảng trắng": "パスワードをスペースだけにはできません",
  "Mật khẩu cần ít nhất 10 ký tự": "パスワードは10文字以上必要です",
  "Mật khẩu cần có cả chữ và số": "パスワードには文字と数字の両方が必要です",
  "Ối, lạc đường rồi!": "あれ、道に迷っちゃった！",
  "Trang bạn tìm không tồn tại. Mình quay về trang chủ nhé.": "探しているページは見つかりません。トップページに戻ろう。",
  "Về trang chủ": "トップページへ",
  "Hỏi – đáp": "Q&A",
  "Hỏi – đáp an toàn giao thông": "交通安全 Q&A",
  "Những câu học sinh hay hỏi về điểm mù xe lớn, xe đạp điện, đèn tín hiệu và nhường đường – trả lời ngắn, kèm nguyên văn Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15.":
    "大型車の死角、電動自転車、信号、道の譲り方について生徒がよくする質問。短い答えと、道路交通秩序・安全法 第36/2024/QH15号の原文つき。",
  "Danh sách câu hỏi": "質問の一覧",
  "Lời khuyên an toàn – không phải câu chữ của luật": "安全のアドバイス – 法律の文言ではありません",
  "Luật 36/2024/QH15 – {dieu}, {khoan}": "法律36/2024/QH15 – {dieu}、{khoan}",
  "Nguồn tài liệu & tài nguyên": "出典とリソース",
  "Ghi nguồn đầy đủ cho mọi nội dung, hình ảnh, phông chữ và thư viện dùng trong website.":
    "ウェブサイトで使っているすべての内容、画像、フォント、ライブラリの出典を記載しています。",
  "Tài nguyên": "リソース",
  "Nguồn nội dung bài học": "レッスン内容の出典",
  "Bố mẹ xác nhận": "保護者の確認",
  "Trang dành cho bố mẹ / người giám hộ của học sinh dùng {ten}.": "{ten} を使う生徒の保護者のためのページです。",
  "Đường dẫn không hợp lệ": "無効なリンク",
  "Đường dẫn sai, đã hết hạn hoặc đã được thay bằng thư mới. Nếu cần, nhờ em mở trang Hồ sơ và bấm “Gửi lại”.":
    "リンクが間違っているか、期限切れか、新しいメールに置き換えられています。必要なら、お子さんにプロフィールページを開いて「再送」を押してもらってください。",
  "Tài khoản xin phép": "許可を求めているアカウント",
  "Thư gửi tới {email} lúc {luc}": "{luc} に {email} へ送信したメール",
  "Nếu anh/chị đồng ý, website sẽ:": "同意いただくと、ウェブサイトは次のことを行います：",
  "Lưu điểm các lượt chơi của em và cấp chứng nhận khi em đạt.": "お子さんのゲームの点数を保存し、合格したら修了証を発行します。",
  "Hiện biệt danh, ảnh đại diện (hình có sẵn), tỉnh/thành và điểm của em trên bảng xếp hạng.":
    "ランキングにお子さんのニックネーム、アバター（用意された絵）、省・市、点数を表示します。",
  "Giữ email của anh/chị, thời điểm đồng ý và phiên bản chính sách ({ban}) làm bằng chứng.":
    "保護者のメールアドレス、同意した日時、ポリシーのバージョン（{ban}）を証拠として保管します。",
  "Website không hiện email, năm sinh của em; không quảng cáo; không thu họ tên, số điện thoại, ảnh. Chi tiết:":
    "ウェブサイトはお子さんのメールアドレスや生まれ年を表示せず、広告もなく、氏名・電話番号・写真も集めません。詳しくは：",
  "Chính sách dữ liệu": "データポリシー",
  "Điều khoản": "利用規約",
  "Dù anh/chị chưa đồng ý, em vẫn học và chơi được bình thường – chỉ là điểm không được lưu.":
    "同意いただかなくても、お子さんはいつもどおり学習・プレイできます。点数が保存されないだけです。",
  "Đồng ý": "同意する",
  "Không đồng ý": "同意しない",
  "Đường dẫn dùng được tới {luc}.": "このリンクは {luc} まで使えます。",
  "Đường dẫn đã hết hạn. Nhờ em gửi lại thư từ trang Hồ sơ.": "リンクの期限が切れました。お子さんにプロフィールページからメールを再送してもらってください。",
  "Anh/chị đã chọn KHÔNG đồng ý ({luc}). Điểm của em sẽ không được lưu.": "「同意しない」を選びました（{luc}）。お子さんの点数は保存されません。",
  "Anh/chị đã rút lại đồng ý. Điểm của em không còn được lưu và em không còn ở bảng xếp hạng.":
    "同意を取り消しました。お子さんの点数は保存されなくなり、ランキングにも表示されなくなりました。",
  "Đã đồng ý": "同意済み",
  "Anh/chị đã đồng ý lúc {luc}. Cảm ơn anh/chị!": "{luc} に同意いただきました。ありがとうございます！",
  "Muốn rút lại đồng ý bất cứ lúc nào: mở lại đường dẫn trong thư và bấm nút dưới đây.":
    "いつでも同意を取り消せます：メールのリンクをもう一度開き、下のボタンを押してください。",
  "Rút lại đồng ý? Điểm của em sẽ không còn được lưu và em rời khỏi bảng xếp hạng.":
    "同意を取り消しますか？お子さんの点数は保存されなくなり、ランキングからも外れます。",
  "Rút lại đồng ý": "同意を取り消す",
  "Anh/chị không biết tài khoản này? Hãy bỏ qua – tài khoản sẽ không được lưu điểm.":
    "このアカウントに心当たりがありませんか？そのまま無視してください。アカウントの点数は保存されません。",
  "Đường dẫn đã hết hạn hoặc đã được dùng": "リンクの期限が切れたか、すでに使われています",
  "Chưa mở từ email": "メールから開かれていません",
  "Mỗi đường dẫn đặt lại mật khẩu chỉ dùng được một lần, trong ít phút. Thầy cô gửi lại email ở trang đăng nhập.":
    "パスワード再設定のリンクは、数分以内に1回だけ使えます。先生はログインページからメールを再送できます。",
  "Về trang đăng nhập": "ログインページへ",
  "Đã đặt mật khẩu mới": "新しいパスワードを設定しました",
  "Từ giờ thầy cô đăng nhập bằng email và mật khẩu này.": "これからはこのメールアドレスとパスワードでログインしてください。",
  "Tiếp tục": "続ける",
  "Tài khoản: {email}": "アカウント：{email}",
  "Mật khẩu mới": "新しいパスワード",
  "Ít nhất 10 ký tự, có cả chữ và số.": "10文字以上で、文字と数字の両方を入れてください。",
  "Nhập lại mật khẩu mới": "新しいパスワードをもう一度入力",
  "Lưu mật khẩu mới": "新しいパスワードを保存",
  "Đặt lại mật khẩu": "パスワードの再設定",
  "Chọn mật khẩu mới cho tài khoản thầy cô.": "先生のアカウントの新しいパスワードを決めてください。",
  "Chào mừng em!": "ようこそ！",
  "Lần đầu đăng nhập: em chọn biệt danh và đặt mật khẩu của riêng mình.": "はじめてのログイン：ニックネームを選び、自分だけのパスワードを決めよう。",
  "Mã học sinh của em": "あなたの生徒コード",
  "Lớp {lop}": "{lop} 組",
  "Biệt danh": "ニックネーム",
  "VD: Mèo Vàng": "例：きいろネコ",
  "Hiện trên bảng xếp hạng. Đừng dùng họ tên thật.": "ランキングに表示されます。本名は使わないでね。",
  "Đã đổi mật khẩu. Bấm “Bắt đầu” để lưu biệt danh.": "パスワードを変更しました。「はじめる」を押してニックネームを保存しよう。",
  "Ít nhất 8 ký tự, khác mật khẩu thầy cô phát. Đừng cho bạn khác biết.":
    "8文字以上で、先生から渡されたパスワードと違うものにしよう。ほかの友だちに教えないでね。",
  "Bố/mẹ hoặc thầy cô đã đồng ý cho em tham gia. Em đã đọc": "保護者または先生が参加に同意しています。わたしは次を読みました：",
  "cách website giữ thông tin của em": "ウェブサイトがあなたの情報をどう守るか",
  "Bắt đầu": "スタート",
  "Không phải em? Đăng xuất": "あなたではない？ログアウト",
  "Đèn tín hiệu có đèn riêng cho xe máy rẽ trái": "バイクの左折専用灯がある信号",
  "Đèn tín hiệu có đồng hồ đếm ngược tại một ngã tư ở Thành phố Hồ Chí Minh": "ホーチミン市の交差点にあるカウントダウン付きの信号",
  "Mũ bảo hiểm che cả đầu, tai và hàm": "頭全体・耳・あごまで覆うヘルメット",
  "Cổng trường – nơi cần đi chậm, quan sát kỹ giờ tan học": "校門 – 下校時刻はゆっくり進み、よく確認する場所",
  "Phạm vi công cộng (Public domain)": "パブリックドメイン（Public domain）",
  "Vạch đi bộ qua đường trên đường Âu Cơ, Hà Nội": "ハノイ・アウコー通りの横断歩道",
  "Vạch đi bộ qua đường tại một ngã tư mới ở Hà Nội": "ハノイの新しい交差点の横断歩道",
  "Còi ô tô": "車のクラクション",
  "Chuông xe đạp": "自転車のベル",
  "Chuông trường": "学校のチャイム",
  "Nhạc: Age of Wonder (đoạn 18 giây cho phần mở đầu Game 3D)": "音楽：Age of Wonder（3Dゲームのオープニング用18秒）",
  "Nhạc: Happy Ukulele (sảnh Game 3D – chọn nhân vật, chọn xe)": "音楽：Happy Ukulele（3Dゲームのロビー – キャラクター・乗り物選び）",
  "Nhạc: Summer Vibes (Game 3D – trong lúc chơi)": "音楽：Summer Vibes（3Dゲーム – プレイ中）",
  "Khi đến gần đường giao nhau, phải quan sát, giảm tốc độ và nhường đường theo quy định của luật cho từng trường hợp:":
    "交差点に近づいたら、周囲を確認し、減速し、それぞれの場合について法律が定めるとおりに道を譲らなければなりません：",
  "Đi xe đạp, xe đạp điện được chở mấy người?": "自転車や電動自転車には何人まで乗せられますか？",
  "Chỉ được chở một người. Trường hợp chở thêm một trẻ em dưới 7 tuổi thì được chở tối đa hai người. Xe đạp máy trong luật gồm cả xe đạp điện.":
    "乗せられるのは1人だけです。7歳未満の子どもをもう1人乗せる場合は、最大2人まで乗せられます。法律でいう原動機付自転車には電動アシスト自転車も含まれます。",
  "Đi xe đạp, xe đạp điện buổi tối có phải bật đèn không?": "夜に自転車や電動自転車に乗るとき、ライトをつけなければなりませんか？",
  "Có. Từ 18 giờ hôm trước đến 6 giờ sáng hôm sau, người điều khiển xe thô sơ (gồm xe đạp, xe đạp điện) phải sử dụng đèn hoặc có báo hiệu ở phía trước và phía sau xe.":
    "はい。前日18時から翌朝6時までは、軽車両（自転車、電動自転車を含む）の運転者はライトを使うか、車の前と後ろに標識を付けなければなりません。",
  "Điều 30 – người đi bộ; trẻ em dưới 07 tuổi qua đường. Hiệu lực từ 01/01/2025. Tra cứu văn bản gốc tại vbpl.vn hoặc Cổng Thông tin điện tử Chính phủ.":
    "第30条 – 歩行者、7歳未満の子どもの道路横断。2025年1月1日施行。原文は vbpl.vn または政府ポータルで確認できます。",
};
export default dict;
