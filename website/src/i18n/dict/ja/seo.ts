// Từ điển SEO (tiêu đề, mô tả trang, HTML xuất sẵn) (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Giao Thông Học Đường – Luật giao thông Việt Nam và điểm mù": "ベトナムの交通ルールと車の死角3D体験 | Giao Thông Học Đường",
  "Giao Thông Học Đường (giaothonghocduong.com) giúp học sinh học luật giao thông Việt Nam, luyện nhường đường và khám phá điểm mù xe lớn bằng mô phỏng 3D.": "Giao Thông Học Đường（giaothonghocduong.com）でベトナムの交通ルールを学び、交差点の優先順位や大型車の死角を3Dで体験できます。",
  "Biển báo quanh trường: 4 nhóm biển thường gặp": "ベトナムの学校周辺の道路標識：よく見る4種類",
  "Giao Thông Học Đường – Đi học an toàn": "Giao Thông Học Đường – 安全に通学しよう",
  "Giao Thông Học Đường (giaothonghocduong.com) – website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn qua bài học ngắn, tình huống 3D và trò chơi.":
    "Giao Thông Học Đường（giaothonghocduong.com）– 短いレッスン、3D の場面、ゲームで、交通ルールと大型車の死角を学べる無料サイト。",
  "7 bài kiến thức an toàn giao thông cho học sinh": "生徒のための交通安全レッスン 7 つ",
  "Biển báo quanh trường, xe đạp điện, mũ bảo hiểm, đi đúng làn, qua giao lộ, đi bộ qua đường, điểm mù xe lớn – mỗi bài khoảng 3 phút, có câu hỏi ôn tập và căn cứ luật.":
    "学校周辺の標識、電動自転車、ヘルメット、正しい車線、交差点の通行、歩行と道路の横断、大型車の死角 – 各レッスン約 3 分、復習問題と法的根拠つき。",
  "Hỏi – đáp an toàn giao thông, điểm mù xe lớn": "交通安全 Q&A – 大型車の死角",
  "Điểm mù xe tải ở đâu, dừng đèn đỏ cạnh xe lớn đứng chỗ nào, xe đạp điện đi làn nào, nhường đường ở vòng xuyến… – trả lời ngắn, kèm nguyên văn Luật 36/2024/QH15.":
    "トラックの死角はどこ？赤信号で大型車の横ではどこに止まる？電動自転車はどの車線？ロータリーでの譲り方は？… – 短い答えと法律第 36/2024/QH15 号の原文。",
  "Tình huống trên đường đến trường – luyện xử lý 60 giây": "通学路の場面 – 60 秒で判断練習",
  "Các tình huống 3D trên đường đến trường: xem cảnh, dừng đúng lúc nguy hiểm, chọn cách xử lý và thấy hậu quả, kèm giải thích và căn cứ luật.":
    "通学路の 3D 場面：場面を見て、危ない瞬間に止め、対応を選んで結果を確かめる。解説と法的根拠つき。",
  "Tình huống biến đổi – mỗi lần chơi một cảnh mới": "変化する場面 – 毎回新しい場面",
  "Máy tự sinh cảnh mới từ các tình huống đã duyệt: đổi xe, tốc độ, vị trí nhưng giữ nguyên bài học, có bảng xếp hạng.":
    "審査済みの場面から新しい場面を自動で作ります：車、速度、位置が変わっても学ぶことは同じ。ランキングつき。",
  "Xe nào đi trước? Luyện nhường đường theo luật": "どの車が先？ 法律どおりの優先を練習",
  "Máy tự sinh ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên và tự giải theo Luật 36/2024/QH15, lời giải từng bước có căn cứ.":
    "標識、信号、緊急車両のある三差路、交差点、ロータリーを自動で作り、法律第 36/2024/QH15 号に基づいて解きます。根拠つきの段階的な解説。",
  "Tự dựng ngã tư – đặt xe, chọn đèn, xem lời giải": "交差点を作ろう – 車を置き、信号を選び、解説を見る",
  "Tự đặt xe vào ngã tư, chọn đèn tín hiệu chạy theo chu kỳ, đèn mũi tên hoặc biển ưu tiên; lời giải xe nào đi trước tự cập nhật theo màu đèn.":
    "交差点に車を置き、周期で変わる信号、矢印信号、優先標識を選ぶと、どの車が先に進むかの解説が信号の色に合わせて変わります。",
  "Thi thử sa hình A1 mô phỏng 3D": "A1 実技試験の 3D 模擬練習",
  "Chạy thử 4 bài sa hình hạng A1 (hình số 8, đường thẳng, vạch cản, gồ ghề) trên điện thoại, bàn phím hoặc tay cầm game, chấm 100 điểm.":
    "A1 クラスの 4 課題（8 の字、直線、障害線、でこぼこ道）をスマホ、キーボード、ゲームコントローラーで練習、100 点満点で採点。",
  "Góc nhìn tài xế – điểm mù xe lớn 3D": "運転手の目線 – 大型車の死角 3D",
  "Ngồi ghế tài xế xe lớn trong cảnh 3D trên đường đến trường: nhận ra điểm mù, chọn chỗ dừng an toàn, nhận huy hiệu.":
    "通学路の 3D 場面で大型車の運転席に座り、死角を見つけ、安全な止まる位置を選んでバッジをもらおう。",
  "Góc nhìn đa tình huống – điểm mù xe lớn qua 8 tình huống": "いろいろな場面の視点 – 8 つの場面で見る大型車の死角",
  "Ngồi ghế tài xế xe tải, xe buýt, container, xe bồn, xe trộn bê tông trong 8 tình huống có đèn tín hiệu thật: rẽ phải, lùi, chuyển làn, cổng trường, ban đêm. Gương chiếu hậu thật trên mọi xe.":
    "トラック、バス、コンテナ車、タンクローリー、ミキサー車の運転席に座り、本物の信号がある 8 つの場面へ：右折、後退、車線変更、校門前、夜間。どの車にも本物のミラー。",
  "Chơi nhanh – thi cả lớp bằng mã 6 số": "クイックプレイ – 6 桁のコードでクラス全員で対戦",
  "Thầy cô tạo phòng, học sinh vào bằng mã 6 chữ số, chơi câu hỏi an toàn giao thông theo đội, chiếu kết quả lên máy chiếu.":
    "先生がルームを作り、生徒は 6 桁のコードで参加。チームで交通安全の問題に答え、結果をプロジェクターに映します。",
  "Hoạt động – album ảnh, bài viết, video": "活動 – アルバム、記事、動画",
  "Album ảnh, bài viết và video các buổi trải nghiệm an toàn giao thông, thi đấu, gian hàng của Giao Thông Học Đường cùng bài học sinh gửi.":
    "Giao Thông Học Đường の交通安全体験会、大会、ブースのアルバム、記事、動画と、生徒からの投稿。",
  "Điểm nguy hiểm quanh trường – học sinh gửi": "学校周辺の危険な場所 – 生徒の投稿",
  "Học sinh chụp và kể lại những chỗ nguy hiểm trên đường đến trường; thầy cô duyệt trước khi đăng, khuôn mặt và biển số đã được làm mờ.":
    "生徒が通学路の危険な場所を撮影して伝えます。先生が確認してから公開し、顔とナンバーはぼかしてあります。",
  "Gửi bài điểm nguy hiểm quanh trường": "学校周辺の危険な場所を投稿",
  "Học sinh gửi ảnh và mô tả một chỗ nguy hiểm trên đường đến trường.": "生徒が通学路の危険な場所の写真と説明を送ります。",
  "Yêu cầu gỡ ảnh": "写真の削除依頼",
  "Cách yêu cầu gỡ ảnh có em hoặc con em mình trên trang Hoạt động của Giao Thông Học Đường.":
    "Giao Thông Học Đường の活動ページで、あなたやお子さんが写った写真の削除を依頼する方法。",
  "Bảng xếp hạng": "ランキング",
  "Bảng xếp hạng theo ngày, tuần, tháng, theo trường và lớp của người chơi Giao Thông Học Đường.":
    "Giao Thông Học Đường プレイヤーの日・週・月別、学校・クラス別ランキング。",
  "Tra cứu chứng nhận": "修了証の照会",
  "Tra cứu chứng nhận hoàn thành do Giao Thông Học Đường cấp bằng mã chứng nhận.": "Giao Thông Học Đường が発行した修了証を、修了証コードで照会できます。",
  "Tính minh bạch – nguồn và độ chính xác": "透明性 – 出典と正確さ",
  "Nội dung luật trên Giao Thông Học Đường lấy từ đâu, đối chiếu thế nào, phần nào là lời khuyên an toàn chứ không phải câu chữ của luật.":
    "Giao Thông Học Đường の法律の内容はどこから来ているか、どう照合しているか、どこが法律の文言ではなく安全のアドバイスか。",
  "Nguồn tài liệu và tài nguyên": "出典と素材",
  "Danh sách văn bản, tài liệu, phông chữ, thư viện và tài nguyên dùng trong Giao Thông Học Đường.":
    "Giao Thông Học Đường で使っている文書、資料、フォント、ライブラリ、素材の一覧。",
  "Chính sách dữ liệu": "データポリシー",
  "Giao Thông Học Đường thu những dữ liệu gì của học sinh, dùng để làm gì và cách xoá.":
    "Giao Thông Học Đường が生徒のどんなデータを集め、何に使い、どう削除するか。",
  "Điều khoản sử dụng": "利用規約",
  "Điều khoản sử dụng website Giao Thông Học Đường (giaothonghocduong.com).": "Giao Thông Học Đường ウェブサイト（giaothonghocduong.com）の利用規約。",
  "Trang chủ": "ホーム",
  "Kiến thức": "学ぶ",
  "Điểm mù xe lớn": "大型車の死角",
  "An toàn": "安全",
  "Suýt va chạm": "ぶつかりそうになった",
  "Va chạm": "衝突",
  "Tình huống": "場面",
  "Góc nhìn đa tình huống": "いろいろな場面の視点",
  "Giao Thông Học Đường": "Giao Thông Học Đường",
  "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15": "道路交通秩序・安全法 第36/2024/QH15号",
  "bản dịch tham khảo": "参考訳",
  "Nguyên văn tiếng Việt:": "ベトナム語原文：",
  "Điểm mù xe lớn 3D": "大型車の死角 3D",
  "Tình huống trên đường đến trường": "学校へ行く道での場面",
  "Xe nào đi trước?": "どの車が先？",
  "Sa hình A1": "A1 技能試験コース",
  "Hỏi – đáp": "Q&A",
  "Mục chính": "メインメニュー",
  "Giao Thông Học Đường là dự án của học sinh, không phải trang thông tin của cơ quan nhà nước.":
    "Giao Thông Học Đường は生徒のプロジェクトであり、国の機関の情報サイトではありません。",
  "Facebook Giao thông học đường": "Facebook ページ「Giao thông học đường」",
  "Nguồn và độ chính xác": "出典と正確さ",
  "Giao Thông Học Đường (giaothonghocduong.com) là website miễn phí giúp học sinh hiểu luật giao thông và điểm mù của xe lớn: học bài ngắn trước, rồi luyện bằng cảnh 3D, tình huống trên đường đến trường và trò chơi. Chạy ngay trên trình duyệt máy tính, điện thoại, không cần cài đặt.":
    "Giao Thông Học Đường（giaothonghocduong.com）は、交通ルールと大型車の死角を学べる無料サイトです。まず短いレッスンで学び、3D の場面、通学路の場面、ゲームで練習します。パソコンやスマホのブラウザですぐ使え、インストール不要。",
  Học: "学ぶ",
  "Điểm mù 6 loại xe lớn (3D)": "6 種類の大型車の死角（3D）",
  "Luyện tập": "練習",
  "Tự dựng ngã tư": "交差点を作ってみよう",
  "Chơi nhanh cả lớp": "クラス全員でクイックプレイ",
  "Câu hỏi thường gặp": "よくある質問",
  "Khám phá kiến thức giao thông": "交通の知識を探検しよう",
  "Bài {n}: {x}": "レッスン {n}：{x}",
  "Điều cần nhớ": "覚えておくこと",
  "Thẻ ghi nhớ": "暗記カード",
  "Câu hỏi ôn tập": "復習問題",
  "Đáp án: {x}.": "答え：{x}。",
  Nguồn: "出典",
  "Điểm mù của {xe}": "{xe}の死角",
  "Các vùng điểm mù": "死角のエリア",
  "Ba điều cần nhớ": "覚えておく 3 つのこと",
  "Thông tin thêm": "さらに詳しく",
  "Nguồn: {x}": "出典：{x}",
  "Luật nói gì?": "法律ではどうなっている？",
  "Xem điểm mù các loại xe khác": "ほかの車の死角を見る",
  "Bài học": "レッスン",
  "Kỹ năng an toàn (không phải câu chữ của luật): {x}": "安全のための技能（法律の文言ではありません）：{x}",
  "Căn cứ": "根拠",
  "Trên web, tình huống chạy bằng cảnh 3D: xem, dừng đúng lúc nguy hiểm, chọn cách xử lý rồi thấy hậu quả.":
    "サイトでは場面が 3D で再生されます。見て、危ない瞬間に止め、対応を選んで結果を確かめます。",
  "Hỏi – đáp an toàn giao thông": "交通安全 Q&A",
  "(Lời khuyên an toàn – không phải câu chữ của luật.)": "（安全のアドバイス – 法律の文言ではありません。）",
  "Căn cứ: Luật 36/2024/QH15, {dieu}, {khoan}.": "根拠：法律第 36/2024/QH15 号、{dieu}、{khoan}。",
  "Trang này là ứng dụng chạy trên trình duyệt – hãy mở bằng trình duyệt có bật JavaScript để sử dụng.":
    "このページはブラウザで動くアプリです – JavaScript を有効にしたブラウザで開いてください。",
  "Luật 36/2024/QH15": "法律第 36/2024/QH15 号",
  "Xe lớn: {xe}": "大型車：{xe}",
  "ban đêm": "夜",
  "Bài học: {x}": "学ぶこと：{x}",
  "Lời khuyên an toàn: {x}": "安全のアドバイス：{x}",
  "Căn cứ: {x}.": "根拠：{x}。",
  "Góc nhìn đa tình huống – điểm mù xe lớn": "いろいろな場面の視点 – 大型車の死角",
  "Người chơi tự chọn tình huống, không cần theo thứ tự. Mỗi tình huống: đèn tín hiệu đổi màu thật, người đi đường và xe cộ chạy thật; theo dõi kính chắn gió và gương chiếu hậu, chạm vào người mình thấy, tự quyết định lúc nào cho xe đi – rồi xem lại từ trên cao, kèm căn cứ luật trích nguyên văn.":
    "場面は自由に選べ、順番は関係ありません。各場面では信号が本当に変わり、人や車が本当に動きます。フロントガラスとミラーを見て、見えた人をタップし、いつ発進するか自分で決めます – そのあと上から振り返り、法律の原文の根拠も確認できます。",
  "Hai chế độ: Ít xe (chỉ người, xe thuộc tình huống) và Nhiều xe (thêm dòng ô tô, xe máy, xe buýt… dừng đèn đỏ, xếp hàng). Khi xem lại có thể ngồi vào xe khác – xe máy, xe đạp điện, ô tô, xe buýt – để thấy gương chiếu hậu của chính xe đó.":
    "2 つのモード：少ない車（場面の人と車だけ）と多い車（乗用車、バイク、バスなどが加わり、赤信号で止まって並ぶ）。振り返りでは、バイク、電動自転車、乗用車、バスなど別の車に乗って、その車自身のミラーを見られます。",
  "Khởi động – Ngồi ghế tài xế": "ウォームアップ――運転席にすわる",
  "5 tình huống xe tải đứng yên: nhìn kính và cả 3 gương, chạm vào mọi xe máy thấy được, rồi xem từ trên cao xe nào tài xế không thể thấy.":
    "止まっているトラックの場面 5 つ：フロントガラスと 3 つのミラーを見て、見えるバイクをすべてタップし、上から運転手に見えない車を確かめます。",
  "{n} tình huống động": "動く場面 {n} 個",
  "Vị trí người đi đường bị khuất được tính bằng cùng phép tính tầm nhìn từ ghế lái (cabin, gương) với các trang Điểm mù xe lớn; tốc độ, thời gian đèn là thông số trò chơi, không phải số liệu quy định.":
    "隠れる人の位置は「大型車の死角」ページと同じ運転席からの視界計算（キャビン、ミラー）で求めています。速度や信号の時間はゲームの設定で、規定の数値ではありません。",
  "Góc nhìn tài xế": "運転手の視点",
  "Xem thêm Điều khoản sử dụng": "利用規約も見る",
  "{x} – bài học an toàn giao thông": "{x} – 交通安全レッスン",
  "Bài học ngắn khoảng 3 phút cho học sinh, có thẻ ghi nhớ và câu hỏi ôn tập.": "生徒向けの約 3 分の短いレッスン。暗記カードと復習問題つき。",
  "Điểm mù {xe} – mô phỏng 3D": "{xe}の死角 – 3D シミュレーション",
  "{x} – tình huống trên đường đến trường": "{x} – 通学路の場面",
  "Mô phỏng tình huống giao thông": "交通シーン・シミュレーション",
  "Mô phỏng tình huống giao thông – cho xe chạy theo luật, xem vì sao": "交通シーン・シミュレーション――法律どおりに車を走らせ、理由を見る",
  "Dựng ngã tư có đèn, biển, xe ưu tiên; xem đoạn đường gần trường học, công trường, xe chữa cháy; cho xe chạy theo Luật 36/2024 kèm lời giải và căn cứ.":
    "信号・標識・優先車両のある交差点をつくり、学校の近く・工事区間・消防車が通る道路を見て、法律36/2024号どおりに車を走らせます。解説と根拠つき。",
  "Thoát Điểm Mù": "死角から抜け出そう",
  "Tất cả các nhóm Thoát Điểm Mù": "死角から抜け出そう – すべてのグループ",
};
export default dict;
