// Từ điển Sạc pin an toàn (ja) – MT-015 GĐ2. Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Trích luật / quy chuẩn: bản dịch tham khảo, bản tiếng Việt là bản chính thức.
const dict: Record<string, string> = {
  "Khuyến cáo người dân các kỹ năng phòng, chống cháy, nổ khi sạc xe điện": "電動車の充電時の火災・爆発予防スキルに関する市民への注意喚起",
  "Cục Cảnh sát Phòng cháy, chữa cháy và cứu nạn, cứu hộ – Cổng thông tin điện tử Bộ Công an": "消防・救助警察局 — 公安省ポータルサイト",
  "Giờ sạc": "充電する時間",
  "Đồng hồ chỉ 19:30, bố mẹ đang ở nhà, mọi người còn thức.": "時計は19:30。親が家にいて、みんな起きている。",
  "Đồng hồ chỉ 23:30, cả nhà đã đi ngủ mà xe vẫn cắm sạc tới sáng.": "時計は23:30。家族はみんな寝たのに、車は朝まで充電したまま。",
  "Sạc lúc có người lớn thức để kịp phát hiện sự cố. Rút sạc trước khi đi ngủ hoặc ra khỏi nhà – không sạc qua đêm.":
    "大人が起きているときに充電すれば、異常にすぐ気づける。寝る前や出かける前に充電器を抜こう — 夜通し充電しない。",
  "ngừng sạc điện trước khi ra khỏi nhà hoặc đi ngủ, tuyệt đối không sạc qua đêm và không có người lớn ở nhà.":
    "外出前や就寝前には充電を止め、夜通しの充電や大人が家にいないときの充電は絶対にしないこと。",
  "Đồ quanh xe": "車のまわりの物",
  "Quanh xe để trống, không có đồ dễ cháy.": "車のまわりは空いていて、燃えやすい物がない。",
  "Thùng các-tông, chăn cũ chất sát bên xe đang sạc.": "段ボール箱や古い毛布が充電中の車のすぐ横に積んである。",
  "Pin, bộ sạc nóng lên khi sạc. Để đồ dễ cháy sát bên, chỉ một tia lửa là cháy lan.":
    "充電中はバッテリーや充電器が熱くなる。燃えやすい物がそばにあると、火花ひとつで燃え広がる。",
  "Khi sạc điện không để xe, ắc quy, pin, bộ sạc bên trên hoặc gần các vật dụng, hàng hóa dễ cháy, nổ gần nguồn lửa, nguồn nhiệt, thiết bị sinh lửa sinh nhiệt.":
    "充電するときは、車両・蓄電池・バッテリー・充電器を、燃えやすい・爆発しやすい物品や商品の上や近く、火元・熱源、火や熱を出す機器の近くに置かないこと。",
  Pin: "バッテリー",
  "Vỏ pin phẳng, không nứt.": "バッテリーのケースが平らで、ひびがない。",
  "Vỏ pin phồng lên, có vết nứt.": "バッテリーのケースがふくらみ、ひびがある。",
  "Pin phồng, nứt là dấu hiệu hỏng – không sạc nữa, nhờ người lớn mang đi thay pin mới.":
    "ふくらんだりひびが入ったりしたバッテリーは壊れている — 充電をやめ、大人に新しいものに交換してもらおう。",
  "khi ắc quy, pin có dấu hiệu phù, nứt… cần thay thế ắc quy, pin mới.":
    "蓄電池・バッテリーにふくらみ・ひびなどの兆候があるときは…新しいものに交換する必要がある。",
  "Bộ sạc": "充電器",
  "Bộ sạc đi theo xe, đúng loại của hãng.": "充電器は車に付属していたもので、メーカー純正の種類。",
  "Bộ sạc cũ hỏng, nhà mua tạm một cái ngoài chợ, không rõ có hợp với xe không.":
    "古い充電器が壊れたので、家族が市場で間に合わせのものを買った。車に合うかどうかわからない。",
  "Bộ sạc phải đúng loại, đồng bộ với pin của xe và rõ nguồn gốc.": "充電器は正しい種類で、車のバッテリーに合い、出所がはっきりしていなければならない。",
  "khi thay thế các thiết bị, linh kiện, ắc quy, pin, bộ sạc… cần lựa chọn đúng chủng loại ắc quy, pin phù hợp, đồng bộ với các thông số quy định của sạc điện, động cơ và bộ điều khiển, không sử dụng loại không rõ nguồn gốc;":
    "機器・部品・蓄電池・バッテリー・充電器などを交換するときは…充電器・モーター・コントローラーの規定値に合った、正しい種類の適切な蓄電池・バッテリーを選び、出所不明のものを使わないこと；",
  "Lúc cắm sạc": "充電を始めるとき",
  "Đi học về, em để xe nghỉ hơn 20 phút rồi mới cắm sạc.": "学校から帰って、車を20分以上休ませてから充電した。",
  "Vừa đi học về 2 phút, xe còn nóng, em cắm sạc ngay.": "帰って2分、車がまだ熱いのにすぐ充電した。",
  "Chạy xong pin còn nóng – chờ khoảng 20 phút cho nguội rồi mới sạc; không sạc quá 8 giờ liên tục.":
    "走った後はバッテリーがまだ熱い — 20分ほど冷ましてから充電しよう。8時間を超えて続けて充電しない。",
  "sau khi sử dụng phải chờ bình điện nguội khoảng 20 phút rồi mới bắt đầu sạc, không sạc ngay sau khi chạy xe, không sạc quá 8 giờ liên tục":
    "使用後はバッテリーが冷めるまで約20分待ってから充電を始め、走行直後に充電せず、8時間を超えて連続で充電しないこと",
  "Khóa điện xe": "車のキースイッチ",
  "Khóa điện của xe đã tắt trước khi cắm sạc.": "充電する前に車のキースイッチを切った。",
  "Khóa điện của xe vẫn bật trong lúc sạc.": "充電中も車のキースイッチが入ったまま。",
  "Vừa sạc vừa để khóa điện bật làm bộ sạc hoạt động sai, pin có thể nóng lên – tắt khóa điện rồi mới sạc.":
    "キースイッチを入れたまま充電すると充電器が正しく動かず、バッテリーが熱くなることがある — キースイッチを切ってから充電しよう。",
  "khi sạc điện cần ngắt khóa điện nguồn, nếu không sẽ ảnh hưởng đến quá trình sạc điện": "充電時は電源キーを切る必要がある。そうしないと充電に影響する",
  "Dây sạc, ổ cắm": "充電ケーブル・コンセント",
  "Dây sạc còn nguyên vỏ, ổ cắm khô ráo.": "ケーブルの被覆は傷がなく、コンセントは乾いている。",
  "Dây sạc bị chuột cắn tróc vỏ, ổ cắm ẩm ướt.": "ネズミがケーブルの被覆をかじってはがれ、コンセントが湿っている。",
  "Dây hở, ổ cắm ẩm dễ chập điện – báo người lớn thay dây, sửa ổ cắm trước khi sạc.":
    "むき出しの線や湿ったコンセントはショートしやすい — 充電前に大人に知らせて、ケーブル交換とコンセントの修理をしてもらおう。",
  "Ổ sạc bị ẩm ướt, sạc nơi không thông thoáng để thiết bị có thể tản nhiệt; dây dẫn điện được đấu nối không bảo đảm yêu cầu kỹ thuật":
    "充電用コンセントが湿っている、機器が放熱できない風通しの悪い場所で充電する、電線の接続が技術要件を満たしていない",
  "Nơi sạc": "充電する場所",
  "Góc sạc khô ráo, cửa sổ mở, thoáng gió.": "充電する場所は乾いていて、窓が開いて風通しがよい。",
  "Xe sạc trong kho nhỏ đóng kín cửa, nóng bức.": "閉め切った蒸し暑い小さな物置で充電している。",
  "Sạc ở nơi khô ráo, thoáng gió để pin, bộ sạc tản nhiệt; tránh phòng kín.":
    "バッテリーや充電器が放熱できるよう、乾いた風通しのよい場所で充電しよう。閉め切った部屋は避ける。",
  "Sạc điện ở nơi khô ráo thoáng mát, khi sạc trong phòng cần tránh nơi kín đảm bảo điều kiện thông thoáng gió tốt":
    "乾燥した涼しく風通しのよい場所で充電し、室内で充電するときは閉め切った場所を避け、十分な換気を確保すること",
  "Góc sạc xe đạp điện trong nhà – chạm vào những chỗ em thấy nguy hiểm": "家の中の電動アシスト自転車の充電コーナー — 危ないと思う場所をタップしよう",
  "🌙 Cả nhà đã ngủ": "🌙 家族はみんな寝た",
  "☀️ Bố mẹ ở nhà": "☀️ 親が家にいる",
  "Kho đóng kín, nóng": "閉め切った暑い物置",
  "Cửa sổ mở, thoáng gió": "窓が開いて風通しよし",
  BẬT: "ON",
  TẮT: "OFF",
  "Vừa về 2 phút": "帰って2分",
  "Đã nghỉ 25 phút": "25分休ませた",
  "SẠC CHỢ ?": "出所不明 ?",
  "SẠC THEO XE": "純正充電器",
  "Chuyên đề · Xe điện": "テーマ · 電動車",
  "Sạc pin xe điện an toàn": "電動車の安全な充電",
  "Nhiều vụ cháy xe điện bắt đầu từ lúc sạc pin. Tìm những điều nguy hiểm trong góc sạc này – mỗi lượt có 2 đến 4 chỗ cần sửa.":
    "電動車の火災の多くは充電中に始まる。この充電コーナーの危ない所を見つけよう — 毎回2〜4か所の直すべき点がある。",
  "Trò chơi: Kiểm tra xe trước khi đi": "ゲーム：出発前の車両点検",
  "Chạm vào số trên hình (hoặc nút ở danh sách) để đánh dấu chỗ nguy hiểm, chạm lần nữa để bỏ.":
    "絵の数字（またはリストのボタン）をタップして危ない所に印を付け、もう一度タップで外す。",
  "Tìm đúng {dung}/{tong} chỗ nguy hiểm": "危ない所を{dung}/{tong}か所発見",
  "đánh dấu nhầm {n} chỗ an toàn": "安全な所を{n}か所まちがえて印",
  "Đã đánh dấu {n} chỗ nguy hiểm": "危ない所に{n}か所印を付けた",
  "Nguy hiểm!": "危ない！",
  "Nguy hiểm?": "危ない？",
  Đúng: "正解",
  Sai: "不正解",
  "NGUY HIỂM": "危険",
  "An toàn": "安全",
  "em đánh dấu nhầm": "まちがえて印を付けた",
  "em bỏ sót": "見落とした",
  "Khuyến cáo của Cục Cảnh sát PCCC và CNCH": "消防・救助警察局の注意喚起",
  "Lượt mới": "新しいラウンド",
  "Kiểm tra": "答え合わせ",
  "Ghi nhớ khi sạc xe điện": "電動車を充電するときのポイント",
  "<b>Không sạc qua đêm</b>, rút sạc trước khi đi ngủ hoặc ra khỏi nhà; sạc khi có người lớn ở nhà.":
    "<b>夜通し充電しない</b>。寝る前や出かける前に充電器を抜き、大人が家にいるときに充電しよう。",
  "Chạy xe về <b>chờ khoảng 20 phút</b> cho pin nguội rồi mới sạc; không sạc quá 8 giờ liên tục; tắt khóa điện của xe khi sạc.":
    "走って帰ったら<b>20分ほど待って</b>バッテリーを冷ましてから充電しよう。8時間を超えて続けて充電せず、充電中はキースイッチを切る。",
  "Sạc ở <b>nơi khô ráo, thoáng gió</b>, xa đồ dễ cháy và nguồn nhiệt.": "<b>乾いた風通しのよい場所</b>で、燃えやすい物や熱源から離して充電しよう。",
  "Dùng <b>bộ sạc đúng loại</b>, rõ nguồn gốc; pin phồng, nứt thì không sạc nữa – nhờ người lớn thay pin mới.":
    "<b>正しい種類の充電器</b>で出所のはっきりしたものを使おう。バッテリーがふくらんだりひびが入ったりしたら充電をやめ、大人に交換してもらおう。",
  "Không tự ý độ xe, lắp thêm còi, đèn hay thiết bị vào hệ thống điện của xe.": "勝手に車を改造したり、ホーン・ライト・機器を電気系統に付け足したりしない。",
  "Thấy pin bốc khói, có mùi khét: tránh xa xe và báo ngay cho người lớn.":
    "バッテリーから煙が出たりこげくさいにおいがしたら、車から離れてすぐ大人に知らせよう。",
  Nguồn: "出典",
  "Nội dung theo bài “{bai}” – khuyến cáo của {org}, đăng ngày {ngay}": "内容は記事「{bai}」による — {org}の注意喚起、{ngay}掲載",
  "Đây là khuyến cáo, không phải văn bản quy phạm pháp luật; các câu trích là nguyên văn bài viết. Hình căn phòng là minh hoạ.":
    "これは注意喚起であり、法令ではない。引用は記事の原文どおり（訳文は参考）。部屋の絵はイメージ。",
};
export default dict;
