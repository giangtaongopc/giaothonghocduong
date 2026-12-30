// Từ điển Thoát Điểm Mù – nhóm 16 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua.":
    "反対方向の2台が、岩壁が内側ぎりぎりにあるヘアピンカーブに入ります。大型車が曲がる空間を必要とするときは特に、出会う地点の前におたがいが見えにくくなります。",
  "Vách núi sát mép trong cua tay áo che hai xe ngược chiều khỏi nhau đến tận điểm gặp. Xe lớn còn phải chiếm thêm đường để ôm cua. Giảm tốc từ trước cua, đi đúng phần đường và nhường xe ngược chiều thì còn chỗ cho cả hai.":
    "ヘアピンカーブの内側ぎりぎりの岩壁が、出会う地点まで反対方向の2台をおたがいから隠します。大型車は曲がるためにさらに道を使います。カーブの前から減速し、自分の側を走り、対向車に譲れば、2台とも通る場所があります。",
  "Ôm cua tay áo lấn sang làn ngược vì không thấy xe.": "車が見えないからと、ヘアピンカーブで対向車線にはみ出す。",
  "Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "カーブの前から減速し、自分の側を走り、狭い坂道の規則に従って対向車に譲る。",
  "Đường đèo cua tay áo, vách núi sát mép trong che kín phía bên kia cua. Bạn không giảm tốc, cắt cua sang phần đường ngược chiều. Xe tải đang ôm cua hiện ra khi hai xe đã ở rất gần, bạn không kịp quay về phần đường của mình.":
    "峠のヘアピンカーブで、内側ぎりぎりの岩壁が反対側を完全に隠している。あなたは減速せず、カーブを切って対向側に入る。曲がっているトラックが現れたときはもうとても近く、自分の側へ戻れない。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h trước khi vào cua, bật xi nhan, bấm còi và đi sát phần đường bên phải. Xe tải hiện ra, thân dài phải lấn nhẹ qua vạch giữa để ôm cua: bạn đi thật chậm, nhường chỗ cho xe tải qua rồi mới đi tiếp.":
    "危険なカーブの標識を見たあなたは、カーブに入る前に約15 km/hに落とし、ウインカーを出し、クラクションを鳴らして右側に寄る。長いトラックが現れ、曲がるために中央線を少し越える。あなたはとてもゆっくり走ってトラックに場所を譲り、それから進む。",
  "Hai xe đi ngược chiều vào cua tay áo có vách núi sát mép trong; cả hai khó quan sát nhau trước điểm gặp, đặc biệt khi xe lớn cần không gian ôm cua. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua tay áo lấn sang làn ngược vì không thấy xe. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "反対方向の2台が、岩壁が内側ぎりぎりにあるヘアピンカーブに入ります。大型車が曲がる空間を必要とするときは特に、出会う地点の前におたがいが見えにくくなります。危険の仕組みは峠道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「車が見えないからと、ヘアピンカーブで対向車線にはみ出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy và ô tô gặp nhau ở cua tay áo trên đèo.": "峠のヘアピンカーブで出会うバイクと車。",
  "Đường đèo hai chiều có vách đá sát mép trong, góc cua rất gắt.": "内側ぎりぎりに岩壁がある対面通行の峠道で、カーブがとても急です。",
  "Hai phương tiện ngược chiều; vách đá che góc; xe lớn có thể chiếm nhiều mặt đường.": "反対方向の2台、角を隠す岩壁。大型車は路面の多くを使うことがあります。",
  "Giả định: Lưu lượng trung bình mùa du lịch; xe xuất hiện theo từng cụm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：観光の季節は中くらい。車がまとまって現れます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201a/b, W.202 và W.223a/b tại vị trí phù hợp.": "合いそうな標識：合う場所にW.201a/b、W.202、W.223a/b。",
  "Cua tay áo cần vào chậm trước khi nhìn thấy xe kia; giữ đúng phần đường, chủ động nhường phương tiện lớn nếu điều kiện đường yêu cầu. Phương án an toàn đề xuất: Giảm tốc từ trước cua, đi đúng phần đường, nhường xe ngược chiều theo quy tắc đường hẹp và dốc.":
    "ヘアピンカーブには相手の車が見える前からゆっくり入ります。自分の側を守り、道の条件で必要なら進んで大型車に譲ります。提案する安全な方法：カーブの前から減速し、自分の側を走り、狭い坂道の規則に従って対向車に譲る。",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường.":
    "対面通行の峠道で、バイクの人がトラックを追い越します。トラックの車体とカーブが、中央線を越えるまで対向車を隠します。",
  "Thân xe tải và đường cong cùng che ô tô ngược chiều trên đường đèo hai chiều. Người vượt chỉ thấy ô tô khi đã lấn qua tim đường. Tiếp tục đi sau xe tải ở khoảng cách an toàn cho đến đoạn được vượt và nhìn rõ phía trước.":
    "トラックの車体とカーブが、いっしょに対面通行の峠道の対向車を隠します。追い越す人は中央線を越えて初めて車に気づきます。追い越してよく、前がよく見える区間まで、安全な間隔でトラックの後ろを走り続けます。",
  "Vượt tải ở cua đèo khuất khi không thấy xe ngược.": "対向車が見えないのに、見通しの悪い峠のカーブでトラックを追い越す。",
  "Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "追い越してよく、十分遠くまで見える区間を待つ。はっきりしないなら、安全な間隔でトラックの後ろを走り続ける。",
  "Xe tải lên đèo chậm, bạn sốt ruột vượt ngay đầu khúc cua, lấn qua vạch liền. Thân xe tải và vách núi cùng che ô tô ngược chiều. Khi ô tô hiện ra, bạn đang ở phần đường của ô tô, bên phải là xe tải nên không còn chỗ tránh.":
    "トラックがゆっくり峠を上がり、待ちきれないあなたはカーブの入口で実線を越えて追い越す。車体と岩壁が対向車を隠している。車が現れたとき、あなたは相手の側にいて、右はトラックなのでよける場所がない。",
  "Thấy biển chỗ ngoặt nguy hiểm và vạch liền, bạn không vượt mà giảm tốc, giữ khoảng cách sau xe tải suốt đoạn cong. Ô tô ngược chiều đi qua an toàn. Chỉ vượt khi đã qua cua, tới đoạn được phép vượt và nhìn rõ phía trước không có xe.":
    "危険なカーブの標識と実線を見たあなたは追い越さず、減速してカーブの間ずっとトラックの後ろに間隔をとる。対向車は安全に通り過ぎる。カーブを過ぎ、追い越してよい区間で前に車がないとはっきり見えたときだけ追い越す。",
  "Người đi xe máy vượt xe tải tại đường đèo hai chiều; thân xe tải và đường cong che khuất ô tô ngược chiều cho đến khi đã lấn qua tim đường. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt tải ở cua đèo khuất khi không thấy xe ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "対面通行の峠道で、バイクの人がトラックを追い越します。トラックの車体とカーブが、中央線を越えるまで対向車を隠します。危険の仕組みは峠道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「対向車が見えないのに、見通しの悪い峠のカーブでトラックを追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy vượt xe tải trên đèo, ô tô ngược chiều khuất qua đường cong.": "峠でトラックを追い越すバイク、カーブに隠れた対向車。",
  "Đèo hai chiều có dốc và cua liên tục, tầm nhìn bị vách núi và thân tải.": "坂とカーブが続く対面通行の峠で、岩壁とトラックの車体が視界を遮ります。",
  "Xe máy định vượt; xe tải phía trước; ô tô đối diện đi sau khúc cua.": "追い越そうとするバイク、前のトラック、カーブの先の対向車。",
  "Giả định: Lưu lượng ít đến trung bình, việc vượt xe chậm tạo quyết định nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ないから中くらい。遅い車の追い越しが危険な判断を生みます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: P.125 cấm vượt ở nơi có đặt; W.201 cảnh báo cua gấp; vạch tim đường.":
    "合いそうな標識：設けられた場所では追い越し禁止P.125、急カーブの警戒標識W.201、道路の中央線。",
  "Cả xe tải và đường cong che làn đối diện; tuyệt đối không vượt khi không nhìn hết quãng đường đủ an toàn. Phương án an toàn đề xuất: Chờ đoạn cho phép vượt có tầm nhìn đủ dài; nếu không rõ thì tiếp tục đi sau xe tải ở khoảng cách an toàn.":
    "トラックとカーブが両方とも対向車線を隠します。安全に必要な距離が全部見えないなら、絶対に追い越さないこと。提案する安全な方法：追い越してよく、十分遠くまで見える区間を待つ。はっきりしないなら、安全な間隔でトラックの後ろを走り続ける。",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất.":
    "長い長距離バスは急カーブで大きくふくらんで曲がり、車体や後部が、斜面に隠れていた対向のバイクの側へ振れます。",
  "Xe khách dài phải mở rộng góc khi qua cua gấp, thân và đuôi xe quét sang làn ngược chiều. Sườn núi che xe khách khỏi người đi xe máy cho đến khi đã gần, còn đầu xe cao che xe máy khỏi tài xế. Giảm tốc hoặc dừng ở chỗ an toàn, nhường chỗ cho xe khách qua cua.":
    "長い長距離バスは急カーブで大きくふくらむ必要があり、車体と後部が対向車線へ振れます。斜面が近くに来るまでバイクの人からバスを隠し、高い前部が運転者からもバイクを隠します。減速するか安全な場所で止まり、バスが曲がる場所を譲ります。",
  "Xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp.": "急カーブで場所をふさいでいる長距離バスの前を、バイクが無理に抜けようとする。",
  "Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "減速するか安全な場所で止まり、バスがカーブを曲がる場所を譲る。大型車の軌跡に入りこまない。",
  "Bạn vào cua tay áo hẹp mà không giảm tốc. Vách núi che nên tới gần mới thấy xe khách dài đang ôm cua. Bạn tưởng còn đủ chỗ, cố chui qua khe giữa xe khách và vách núi; bánh sau xe khách chạy lết vào phía trong, thân xe quét sang đúng phần đường của bạn.":
    "あなたは減速せずに狭いヘアピンカーブに入る。岩壁が隠すので、近づいて初めて長いバスが曲がっているのに気づく。まだ場所があると思い、バスと岩壁のすき間を抜けようとする。バスの後輪が内側を通り、車体があなたの側へ振れてくる。",
  "Bạn giảm tốc từ xa, bật xi nhan phải và bấm còi. Vừa thấy xe khách ôm cua, bạn dừng lại trước cua, sát bên phải, nhường hết khoảng trống cho xe khách. Khi đuôi xe khách đã ra khỏi cua và đi qua hẳn, bạn mới đi tiếp.":
    "あなたは早めに減速し、右のウインカーを出してクラクションを鳴らす。バスが曲がるのを見たらすぐカーブの前、右側に寄って止まり、すべての場所をバスに譲る。バスの後部がカーブを抜けて完全に通り過ぎてから進む。",
  "Xe khách dài đi qua cua gấp phải mở rộng góc cua, phần thân hoặc đuôi xe quét sang phía xe máy ngược chiều vốn bị sườn núi che khuất. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy cố chui qua đầu xe khách đang chiếm diện tích ở cua gấp. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "長い長距離バスは急カーブで大きくふくらんで曲がり、車体や後部が、斜面に隠れていた対向のバイクの側へ振れます。危険の仕組みは峠道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「急カーブで場所をふさいでいる長距離バスの前を、バイクが無理に抜けようとする」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe khách dài ôm cua khuất, xe máy đi chiều ngược lại.": "見えないカーブを曲がる長いバス、反対方向から来るバイク。",
  "Đường đèo cua gấp hẹp khiến xe khách cần không gian quay đầu xe lớn.": "狭い急カーブの峠道で、バスが曲がるには広い場所が必要です。",
  "Xe khách đường dài; xe máy đối diện; vách núi bên trong cua.": "長距離バス、対向のバイク、カーブの内側の岩壁。",
  "Giả định: Đông theo đợt xe khách liên tỉnh, tốc độ phải hạ ở góc cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：都市間バスの便が続くと混む。カーブの角では速度を落とす必要があります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201a/b, W.223a/b nếu vách núi nguy hiểm, W.203 nếu đường thu hẹp.":
    "合いそうな標識：W.201a/b、岩壁が危険ならW.223a/b、道が狭くなるならW.203。",
  "Mô phỏng phần thân/đuôi xe khách quét ra phần đường đối diện; người đi xe máy đi chậm, không áp sát tim đường ở cua khuất. Phương án an toàn đề xuất: Giảm tốc hoặc dừng ở vị trí an toàn, nhường không gian cho xe khách qua cua; không luồn vào quỹ đạo xe lớn.":
    "バスの車体や後部が対向側へ振れる様子を見せます。バイクの人はゆっくり走り、見えないカーブで中央線に寄らないこと。提案する安全な方法：減速するか安全な場所で止まり、バスがカーブを曲がる場所を譲る。大型車の軌跡に入りこまない。",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận.":
    "山の斜面の生活道路から来る車両が峠道に入ります。擁壁、岩壁、木が、近づく角度で本線の車を隠します。",
  "Tường chắn, vách đá và cây cối che xe đang chạy trên đường đèo khỏi người từ đường nhánh sườn núi. Xe trên đèo cũng không thấy họ cho đến khi họ đã ra giữa đường. Tiếp cận chậm, dừng ở chỗ nhìn được rồi nhường xe đường chính.":
    "擁壁、岩壁、木が、斜面のわき道の人から峠道を走る車を隠します。峠の車からも、その人が道の真ん中に出るまで見えません。ゆっくり近づき、見える場所で止まり、大通りの車に譲ります。",
  "Từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua.": "カーブで車が見えないからと、斜面のわき道から峠道へ飛び出す。",
  "Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "ゆっくり近づき、安全な位置で止まって確認する。大通りの車両に譲ってから入る。",
  "Bạn từ đường nhánh trên sườn núi chạy thẳng ra đường đèo, không dừng ở miệng nhánh. Vách đất hai bên che kín đường chính. Khi thấy ô tô thì xe bạn đã ra tới giữa làn, ô tô phanh không kịp.":
    "あなたは斜面のわき道から、出口で止まらずそのまま峠道に出る。両側の土の斜面が大通りを完全に隠している。車に気づいたとき、あなたのバイクはもう車線の真ん中で、車のブレーキが間に合わない。",
  "Thấy biển giao nhau với đường ưu tiên, bạn giảm tốc và dừng ở miệng đường nhánh, chỗ vừa đủ nhìn ra hai phía. Có ô tô đang tới, bạn chờ xe qua hẳn, nhìn lại cả hai bên rồi mới rẽ ra đường chính.":
    "優先道路との交差の標識を見たあなたは減速し、わき道の出口の左右が見える所で止まる。車が来るので完全に通り過ぎるのを待ち、もう一度左右を見てから大通りに曲がる。",
  "Xe từ đường dân sinh trên sườn núi nhập vào đường đèo; tường chắn, vách đá hoặc cây cối che khuất xe chính tuyến ở góc tiếp cận. Cơ chế nguy hiểm là tầm nhìn hạn chế trên đèo: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: từ nhánh sườn núi lao vào đường đèo vì không thấy xe ở cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "山の斜面の生活道路から来る車両が峠道に入ります。擁壁、岩壁、木が、近づく角度で本線の車を隠します。危険の仕組みは峠道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「カーブで車が見えないからと、斜面のわき道から峠道へ飛び出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy từ đường nhánh sườn núi nhập đường đèo.": "斜面のわき道から峠道に入るバイク。",
  "Đường dân sinh nối vào đèo ngay sau vách đá hoặc tường chắn cao.": "岩壁や高い擁壁のすぐ後ろで、生活道路が峠につながります。",
  "Xe máy đường nhánh; ô tô/xe tải đường đèo; sườn núi che tầm nhìn.": "わき道のバイク、峠道の車やトラック、視界を遮る斜面。",
  "Giả định: Rất ít xe nhánh, nhưng trên đường đèo xe chính tuyến đi thành đoàn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：わき道の車はとても少ないが、峠の本線の車は列で走ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 ở nhánh không ưu tiên nếu có; W.201 ở cua nguy hiểm.":
    "合いそうな標識：優先でないわき道にあればW.208またはR.122、危険なカーブではW.201。",
  "Đường nhánh thường dốc, khó dừng nếu vào nhanh; đến vị trí an toàn trước mép giao, quan sát cả hai hướng và nhường đúng quy tắc. Phương án an toàn đề xuất: Tiếp cận chậm, dừng quan sát ở vị trí an toàn; nhường phương tiện trên đường chính rồi mới nhập.":
    "わき道は坂が多く、速く入ると止まりにくくなります。交差点の端の手前の安全な位置まで行き、左右をよく見て、規則どおり譲ります。提案する安全な方法：ゆっくり近づき、安全な位置で止まって確認する。大通りの車両に譲ってから入る。",
  "Xe máy ôm cua trên đèo khi đầu xe tải ngược chiều vừa ló sau vách đá phía trong.":
    "峠でバイクがカーブを曲がるとき、内側の岩壁の後ろから対向のトラックの前部が現れたところ。",
  "Đầu xe tải vừa ló sau vách đá ở khúc cua.": "カーブの岩壁の後ろからトラックの前部が現れたところ。",
  "Xe máy vượt lên bên trái xe tải trên đường đèo cong, phía trước là ô tô xanh đi ngược chiều.":
    "曲がる峠道でバイクがトラックの左を追い越し、前から青い対向車が来る。",
  "Ô tô xanh xuất hiện khi xe máy vượt trong cua.": "カーブで追い越すバイクの前に青い車が現れる。",
  "Xe khách xanh đi ngược chiều vừa ló khỏi vách đá, thân xe nằm ngang trước xe máy ở cua gấp.":
    "緑の長距離バスが岩壁の後ろから対向して現れ、急カーブでバイクの前に車体が横たわる。",
  "Thân xe khách quét qua cua trước xe máy.": "長距離バスの車体が、バイクの前でカーブを振れていく。",
  "Xe máy từ đường nhánh giữa hai vách đá gặp ô tô xanh vừa xuất hiện bên trái trên đường đèo.":
    "2つの岩壁の間のわき道から出たバイクが、峠道の左に現れたばかりの青い車に出会う。",
  "Ô tô trên đường đèo ló ra sau vách đá.": "峠道の車が岩壁の後ろから現れる。",
};
export default dict;
