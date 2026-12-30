// Từ điển Thoát Điểm Mù – nhóm 24 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại.":
    "地下へのカーブした同じスロープを、バイクが上がり車が下ります。天井、壁、坂が残りの道を見る角度を制限します。",
  "Trần thấp, vách và độ dốc của lối xuống tầng hầm che phần đường phía sau khúc cong. Xe máy đi lên và ô tô đi xuống chỉ thấy nhau khi đã gần. Giảm tốc trước góc dốc, đi đúng làn, nhìn gương cầu lồi và nhường lượt khi lối hẹp.":
    "低い天井、壁、地下への坂が、カーブの先の道を隠します。上がるバイクと下りる車は、近くなって初めておたがいが見えます。坂の角の前で減速し、正しい車線を走り、カーブミラーを見て、狭い通路では順番に譲ります。",
  "Tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược.": "地下のスロープを加速して上がり、対向車が見えないままカーブに入る。",
  "Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "急な角や坂の前で減速し、正しい車線を走り、カーブミラーと標識に注意し、狭い通路では順番に譲る。",
  "Bạn từ tầng hầm đi lên và tăng tốc ngay trước khúc cong. Vách hầm che kín dốc phía bên phải nên bạn không biết có ô tô đang xuống. Xe chạy nhanh nên cua rộng, lấn qua vạch liền sang làn bên kia, đúng lúc ô tô vừa xuống hết dốc.":
    "あなたは地下から上がり、カーブの直前で加速する。壁が右のスロープを完全に隠し、車が下りてくるとは知らない。速すぎてふくらんで曲がり、実線を越えて反対側の車線に入る。ちょうどそのとき、車がスロープを下りきる。",
  "Bạn giảm tốc trước khúc cong và nhìn gương cầu lồi ở góc vách. Trong gương có ô tô đang xuống dốc. Bạn dừng lại bên phải, trong làn của mình, chờ ô tô qua hẳn rồi mới đi chậm lên dốc.":
    "あなたはカーブの前で減速し、壁の角のカーブミラーを見る。鏡には車がスロープを下りてくるのが映っている。自分の車線の右側で止まり、車が完全に通り過ぎてからゆっくり上がる。",
  "Bãi giữ xe tầng hầm là lối đi nội bộ của toà nhà: Luật Trật tự, an toàn giao thông đường bộ có áp dụng hay không còn phải kiểm tra phạm vi; nội quy bãi xe cũng phải tuân theo.":
    "地下の駐車場は建物の中の私的な通り道です。道路交通秩序・安全法が適用されるかどうかは、対象範囲をさらに確認する必要があります。駐車場の決まりも守らなければなりません。",
  "Xe máy đi lên và ô tô đi xuống cùng dốc tầng hầm có đoạn cong; trần, vách và độ dốc hạn chế góc nhìn vào phần đường còn lại. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tăng tốc lên dốc tầng hầm vào cua không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "地下へのカーブした同じスロープを、バイクが上がり車が下ります。天井、壁、坂が残りの道を見る角度を制限します。危険の仕組みは地下や駐車場での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「地下のスロープを加速して上がり、対向車が見えないままカーブに入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy lên dốc và ô tô xuống dốc tầng hầm gặp nhau ở đoạn cong.": "地下のスロープを上がるバイクと下りる車がカーブで出会う。",
  "Dốc lên xuống bãi xe ngầm có cua gấp, tường cao và trần thấp.": "急カーブ、高い壁、低い天井がある地下駐車場への上り下りのスロープ。",
  "Xe máy đang lên; ô tô đang xuống; vách ngăn hoặc cột hầm.": "上がるバイク、下りる車、仕切り壁や地下の柱。",
  "Giả định: Mật độ tăng vào giờ cao điểm ra vào bãi; xe chậm nhưng góc nhìn ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：出入りの多い時間は増えます。車は遅くても、見える距離が短くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển giới hạn tốc độ, chiều đi, gương cầu và tín hiệu nội bộ nếu có.":
    "合いそうな標識：速度制限の標識、進む方向、カーブミラー、あれば駐車場内の信号。",
  "Hai xe có thể bị khuất sau đoạn cong; bám đúng làn, nhường theo tổ chức bãi xe, không cắt cua. Phương án an toàn đề xuất: Giảm tốc trước góc gấp/dốc, đi đúng làn, chú ý gương cầu và biển báo, nhường lượt khi lối hẹp.":
    "カーブの先に2台が隠れることがあります。正しい車線を守り、駐車場の決まりに従って譲り、カーブを切らないこと。提案する安全な方法：急な角や坂の前で減速し、正しい車線を走り、カーブミラーと標識に注意し、狭い通路では順番に譲る。",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi.":
    "バイクが車の多い駐車列から出ます。両側の車や地下の柱が、通路を走る車を隠します。",
  "Xe đỗ hai bên và cột hầm che ô tô đang chạy dọc lối đi chung. Xe máy lao ra từ hàng đỗ thì tài xế ô tô không thấy, và người đi xe máy cũng không thấy ô tô. Dừng ở đầu hàng đỗ, nhìn hai phía lối đi, báo hiệu rồi nhường xe đang chạy trong lối.":
    "両側に止まる車と地下の柱が、共用の通路を走る車を隠します。バイクが駐車列から飛び出すと、車の運転者には見えず、バイクの人にも車が見えません。駐車列の端で止まり、通路の両方向を見て、合図してから、走る車に譲ります。",
  "Xe máy lao khỏi hàng đỗ vào lối đi chung.": "バイクが駐車列から共用の通路へ飛び出す。",
  "Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "入る前に通路の両側を見て、進む方向を合図し、すでに共用の通路を走る車に譲る。",
  "Bạn lấy xe trong bãi giữ xe tầng hầm rồi rồ ga ra ngay, không dừng, không xi nhan. Xe van và cột hầm bên trái che chiếc ô tô đang chạy dọc lối đi chung. Bạn vừa ló đầu xe ra thì ô tô đã tới sát.":
    "あなたは地下駐車場でバイクを出し、止まらずウインカーも出さずに、アクセルを開けてすぐに出る。左のバンと地下の柱が、共用の通路を走る車を隠している。前部を出したとたん、車がもうすぐ横にいる。",
  "Bạn đi chậm ra đầu hàng đỗ, xi nhan phải và dừng khi đầu xe chưa ra khỏi ô đỗ. Bạn nhìn sang trái, thấy ô tô đang tới nên nhường. Ô tô qua rồi, bạn nhìn lại hai phía, thấy trống mới nhập vào lối đi chung.":
    "あなたは駐車列の端までゆっくり進み、右のウインカーを出し、前部がまだ駐車枠から出ないうちに止まる。左を見て、来る車に譲る。車が過ぎたらもう一度両側を見て、あいてから共用の通路に入る。",
  "Xe máy ra khỏi dãy đỗ đông phương tiện; các xe hai bên hoặc cột hầm che khuất ô tô đang chạy dọc lối đi. Cơ chế nguy hiểm là khuất tầm nhìn tầng hầm/bãi xe: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lao khỏi hàng đỗ vào lối đi chung. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが車の多い駐車列から出ます。両側の車や地下の柱が、通路を走る車を隠します。危険の仕組みは地下や駐車場での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「バイクが駐車列から共用の通路へ飛び出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy rời dãy đỗ bị xe hai bên/cột hầm che ô tô trên lối chung.": "駐車列から出るバイク。共用の通路の車が両側の車や地下の柱に隠れています。",
  "Bãi xe tầng hầm có nhiều hàng đỗ và đường chạy ngang.": "駐車列が多く、横の通路がある地下駐車場。",
  "Xe máy từ ô đỗ; hai ô tô đỗ kế bên; ô tô đi trên lối chung.": "駐車枠から出るバイク、すぐ横に止まる2台の車、共用の通路を走る車。",
  "Giả định: Thấp tới trung bình, xe có thể xuất hiện bất chợt sau cột. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ないから中くらい。車が柱の後ろから急に現れることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển dừng/nhường nội bộ bãi xe và mũi tên một chiều nếu có.": "合いそうな標識：駐車場内の止まれ/譲れの標識、あれば一方通行の矢印。",
  "Đầu xe máy chỉ nhô ra khi quan sát đủ, không lao khỏi vị trí đỗ; chú ý các xe khác cũng lùi hoặc rẽ. Phương án an toàn đề xuất: Quan sát hai phía lối đi trước khi nhập, báo hiệu hướng di chuyển và nhường xe đã đi trong lối chung.":
    "十分に見えてから前部を出し、駐車枠から飛び出さないこと。ほかの車もバックしたり曲がったりすることに注意します。提案する安全な方法：入る前に通路の両側を見て、進む方向を合図し、すでに共用の通路を走る車に譲る。",
  "Xe máy đang ôm khúc cong trong tầng hầm sát tim đường, ô tô đỏ từ dốc đi xuống ở chiều ngược lại đã tới gần.":
    "バイクが地下のカーブを中央線の近くで回り、スロープを下りる対向の赤い車がもう近い。",
  "Khúc cong dưới hầm che khuất, thấy ô tô xuống dốc thì đã quá gần.": "地下のカーブが隠し、下りてくる車が見えたときにはもう近すぎる。",
  "Xe máy sắp ra khỏi chỗ để xe trong tầng hầm, ô tô đỏ trên lối đi chung bị xe van trắng và cột che khuất.":
    "バイクが地下の駐車場所から出ようとし、共用の通路の赤い車が白いバンと柱に隠れている。",
  "Xe van và cột nhà che mất ô tô đang chạy tới trên lối đi chung.": "バンと建物の柱が、共用の通路を来る車を隠している。",
};
export default dict;
