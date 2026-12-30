// Từ điển Thoát Điểm Mù – nhóm 18 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần.":
    "見通しの悪いカーブのすぐ先、道路の端に車が故障して止まっています。後ろから来る運転者には、近づくまで車が見えません。",
  "Ô tô hỏng đậu gần mép đường ngay sau cua gấp, bị khúc cua che khỏi người đi tới. Vào cua nhanh thì khi thấy xe hỏng đã không còn quãng để dừng hay tránh. Giảm tốc trước cua, đi với tốc độ dừng được trong quãng mình nhìn thấy và tránh xe hỏng ở khoảng cách rộng.":
    "故障した車は急カーブのすぐ先、道路の端にあり、来る人からカーブで隠れています。速く入ると、見えたときにはもう止まる距離もよける距離もありません。カーブの前で減速し、見える距離の中で止まれる速度で走り、広い間隔をとって故障車をよけます。",
  "Vào cua nhanh đâm xe hỏng nằm khuất sau cua.": "カーブに速く入り、その先に隠れた故障車にぶつかる。",
  "Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "カーブの前で減速し、見える範囲で止まれるようにする。現場をよけるときは十分な間隔をとる。",
  "Bạn đi qua biển chỗ ngoặt nguy hiểm mà vẫn vào cua khoảng 40 km/h, ôm sát mép trong. Tường rào và nhà che kín phía sau cua. Ra gần hết cua bạn mới thấy ô tô chết máy nép bên phải, biển cảnh báo và dây rào lại đặt quá sát xe. Bạn phanh nhưng không đủ quãng để dừng, xe tông đứt dây rào rồi đâm vào ô tô.":
    "危険なカーブの標識を過ぎても、あなたは約40 km/hで内側ぎりぎりにカーブに入る。塀と家がカーブの先を完全に隠している。抜けかけて初めて右端の故障車が見えるが、警告板とロープは車に近すぎる。ブレーキをかけるが止まる距離が足りず、ロープを切って車にぶつかる。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h và bật xi nhan phải trước khi vào cua, đi đúng phần đường của mình. Ô tô hỏng hiện ra khi bạn còn đủ quãng để xử lý. Bạn giảm thêm tốc độ, xi nhan trái rồi tránh ra, cách xe hỏng khoảng 1 mét mà không đè vạch liền. Nếu có xe ngược chiều lấn sang hoặc không đủ chỗ thì dừng lại chờ.":
    "危険なカーブの標識を見たあなたは、カーブの前で約18 km/hに落として右のウインカーを出し、自分の側を走る。故障車が現れても対応する距離がある。さらに減速し、左のウインカーを出して、実線を踏まずに約1メートル離れてよける。対向車が寄ってきたり場所が足りなかったりしたら、止まって待つ。",
  "Điều 18 khoản 7 là việc người lái ô tô hỏng phải làm: bật đèn khẩn cấp hoặc đặt biển cảnh báo phía sau xe để người khác biết.":
    "第18条第7項は、故障車の運転者がすることです。ほかの人に知らせるため、ハザードランプをつけるか、車の後ろに警告板を置きます。",
  "Ô tô gặp sự cố dừng gần mép đường ngay sau khúc cua khuất, người lái từ phía sau không nhìn thấy xe cho đến khi đến gần. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh đâm xe hỏng nằm khuất sau cua. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "見通しの悪いカーブのすぐ先、道路の端に車が故障して止まっています。後ろから来る運転者には、近づくまで車が見えません。危険の仕組みは隠れて見えない事故や故障です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「カーブに速く入り、その先に隠れた故障車にぶつかる」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/ô tô gặp ô tô bị hỏng dừng ngay sau khúc cua.": "カーブのすぐ先に止まった故障車に出会うバイクや車。",
  "Đường đèo hoặc đường phố cong khuất, xe hỏng nằm phần làn lưu thông.": "見通しの悪いカーブのある峠道や街の道で、故障車が車線に止まっています。",
  "Ô tô hỏng bật cảnh báo nếu còn hoạt động; xe máy đang tiến tới.": "動くなら警告灯をつけた故障車、近づくバイク。",
  "Giả định: Mật độ thấp đến trung bình; xe phía sau đến không thấy chướng ngại từ xa. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ないから中くらい。後ろから来る車には遠くから障害物が見えません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201 cảnh báo cua nếu có; biển/cọc cảnh báo sự cố tạm thời khi được bố trí.":
    "合いそうな標識：あればカーブの警戒標識W.201、設けられれば事故・故障の仮の標識や標柱。",
  "Xe dừng bất thường sau cua khuất là vật cản tĩnh; giữ tốc độ cho phép dừng trong phạm vi thấy rõ, không lách sang làn đối diện thiếu quan sát. Phương án an toàn đề xuất: Giảm tốc trước cua, sẵn sàng dừng trong phạm vi quan sát; bảo đảm khoảng cách khi tránh hiện trường.":
    "見えないカーブの先に異常に止まった車は、動かない障害物です。はっきり見える範囲で止まれる速度を保ち、確認せずに対向車線へ入らないこと。提案する安全な方法：カーブの前で減速し、見える範囲で止まれるようにする。現場をよけるときは十分な間隔をとる。",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất.":
    "タイヤ交換や修理をする人が、故障車の外側すぐ横に立っています。故障車が隠すので、来る車から人が見えにくくなっています。",
  "Người thay lốp đứng ở hông phía ngoài của xe hỏng, bị chính chiếc xe đó che khỏi các xe đang tới. Đi sát thân xe hỏng là đi qua chỗ người thợ mà không thấy họ. Giảm tốc, nhìn hai bên xe hỏng và giữ khoảng cách rộng khi đi qua.":
    "タイヤを替える人は故障車の外側に立ち、その車のせいで来る車から見えません。故障車のすぐ横を通ると、人に気づかずその場所を通ることになります。減速し、故障車の両側を見て、広い間隔をとって通ります。",
  "Tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia.": "修理中の車のすぐ近くまで行き、反対側で作業する人が見えない。",
  "Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "減速し、故障車の両側を見て、救援する人から間隔をとる。車のすぐ横を通らない。",
  "Ô tô nổ lốp nép bên phải, có đèn khẩn cấp, biển cảnh báo và cọc tiêu căng dây rào phía sau. Bạn không giảm tốc mà lách qua dây rào rồi đi sát thân xe. Người thay lốp ở phía trước đầu xe đang ôm lốp bước ra, thân xe che kín nên bạn chỉ thấy khi đã quá gần, phanh không kịp.":
    "タイヤがパンクした車が右端にあり、後ろにハザードランプ、警告板、標柱に張ったロープがある。あなたは減速せずロープの横を抜け、車のすぐ横を走る。車の前でタイヤを替えていた人が、タイヤを抱えて出てくる。車体に完全に隠れ、気づいたときには近すぎてブレーキが間に合わない。",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng trước dây rào, nhường ô tô ngược chiều. Trong lúc chờ, bạn thấy người thay lốp ôm lốp ra bánh trước. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng rộng, cách xa thân xe và người thay lốp, đi thật chậm.":
    "警告板とハザードランプを見たあなたは減速し、ロープの前で止まって対向車に譲る。待つ間に、人がタイヤを抱えて前輪の方へ行くのが見える。道があいたら左のウインカーを出し、振り返って確認し、車とタイヤを替える人から離れて、大きくとてもゆっくり回る。",
  "Người đang thay lốp hoặc sửa xe đứng sát hông phía ngoài của ô tô gặp nạn; các xe đang tới khó nhìn thấy người vì xe hỏng che khuất. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: tiếp cận sát xe đang sửa và không thấy người thợ ở bên kia. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "タイヤ交換や修理をする人が、故障車の外側すぐ横に立っています。故障車が隠すので、来る車から人が見えにくくなっています。危険の仕組みは隠れて見えない事故や故障です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「修理中の車のすぐ近くまで行き、反対側で作業する人が見えない」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô hỏng che người đứng thay lốp phía sát làn xe chạy.": "故障車が、走る車線のすぐ横でタイヤを替える人を隠しています。",
  "Lề quốc lộ hoặc đường đô thị có xe sự cố dừng sát mép.": "国道の路肩や市街地の道で、故障車が端に止まっています。",
  "Ô tô hỏng; người sửa bánh; xe máy/ô tô đi ngang.": "故障車、タイヤを直す人、横を通るバイクや車。",
  "Giả định: Trung bình, dòng xe liên tục còn người sửa tập trung thao tác. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車が続く間、直す人は作業に集中しています。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Cảnh báo sự cố/thiết bị đặt cảnh giới phù hợp; không gán biển cố định.":
    "合いそうな標識：合う事故・故障の警告や安全用具。固定の標識と決めつけないこと。",
  "Cơ thể người sửa xe thấp hơn thân xe hỏng và bất ngờ xuất hiện ở mép làn; đi qua với tốc độ và khoảng cách ngang bảo đảm. Phương án an toàn đề xuất: Giảm tốc, quan sát hai bên xe hỏng, giữ khoảng cách với người cứu hộ; không đi sát thân xe.":
    "直す人の体は故障車より低く、急に車線の端に現れることがあります。安全な速度と横の間隔で通ります。提案する安全な方法：減速し、故障車の両側を見て、救援する人から間隔をとる。車のすぐ横を通らない。",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều.":
    "レッカー車が狭い道に止まり、故障車を引いています。バイクの人は、けん引ロープ、作業員、対向車がよく見えない隠れた側から追い越そうとします。",
  "Xe cứu hộ và ô tô đang được kéo che dây kéo, công nhân và xe ngược chiều ở phía bên kia. Người vượt ở phía bị khuất không biết đoàn xe dài bao nhiêu và có ai đứng giữa. Giữ sau đoàn xe cứu hộ, chỉ vượt ở đoạn được phép khi đã nhìn rõ cả đoàn xe.":
    "レッカー車と引かれる車が、向こう側のけん引ロープ、作業員、対向車を隠します。隠れた側から追い越す人には、車列の長さも、間に人がいるかもわかりません。レッカーの車列の後ろにいて、全体がよく見えてから、追い越してよい区間でだけ追い越します。",
  "Xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo.": "けん引車や引かれる車がよく見えないまま、けん引中のレッカー車をバイクで追い越す。",
  "Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "レッカーの車列の後ろにいて、引かれる車を含む全体の大きさを見て、許された安全な場所でだけ追い越す。",
  "Xe cứu hộ đang đỗ kéo ô tô hỏng trên phố hẹp. Bạn không giảm tốc mà lách sang trái để vượt cả cụm xe. Xe cứu hộ cao che kín phía trước, tới lúc bạn sang phần đường bên kia mới thấy xe máy ngược chiều. Bên phải là dây kéo và thợ cứu hộ nên không còn chỗ tránh.":
    "狭い通りでレッカー車が止まり、故障車を引いている。あなたは減速せず左へ出て、全体を追い越そうとする。高いレッカー車が前を完全に隠し、反対側に出て初めて対向のバイクに気づく。右にはロープと救援の作業員がいて、よける場所がない。",
  "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng phía sau cụm xe. Bạn nhường xe máy ngược chiều đi qua. Khi đã nhìn rõ cả xe cứu hộ, dây kéo, thợ cứu hộ và đường phía trước trống, bạn xi nhan trái, quay đầu nhìn rồi đi chậm qua, giữ khoảng cách với dây kéo. Không chui qua giữa xe cứu hộ và ô tô đang được kéo.":
    "警告板とハザードランプを見たあなたは減速し、車列の後ろで止まる。対向のバイクに譲る。レッカー車、ロープ、作業員がはっきり見え、前の道があいたら、左のウインカーを出し、振り返って確認し、ロープから離れてゆっくり通る。レッカー車と引かれる車の間を通らない。",
  "Xe cứu hộ đang đỗ nên đây vừa là vượt xe (Điều 14) vừa là tránh chướng ngại vật (Điều 17 khoản 2 điểm c); cần chuyên gia luật xem nên dẫn điều nào trước.":
    "レッカー車は止まっているので、これは追い越し（第14条）でもあり、障害物をよけること（第17条第2項c号）でもあります。どちらを先に引用するかは法律の専門家の確認が必要です。",
  "Xe cứu hộ đỗ trên đường hẹp để kéo ô tô hỏng; người đi xe máy cố vượt ở phía bị khuất, không nhìn rõ dây kéo, công nhân hoặc xe ngược chiều. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy vượt xe cứu hộ đang kéo xe mà không nhìn rõ rơ-moóc/xe kéo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "レッカー車が狭い道に止まり、故障車を引いています。バイクの人は、けん引ロープ、作業員、対向車がよく見えない隠れた側から追い越そうとします。危険の仕組みは隠れて見えない事故や故障です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「けん引車や引かれる車がよく見えないまま、けん引中のレッカー車をバイクで追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy muốn vượt xe cứu hộ có công nhân, dây cáp kéo khuất.": "作業員とけん引ワイヤーが隠れたレッカー車を追い越したいバイク。",
  "Đường hẹp có xe cứu hộ đang kéo ô tô bị hỏng ở lề.": "狭い道の端で、レッカー車が故障車を引いています。",
  "Xe cứu hộ, ô tô sự cố, dây kéo, công nhân, xe máy đi qua.": "レッカー車、故障車、けん引ロープ、作業員、通り過ぎるバイク。",
  "Giả định: Mật độ trung bình, xe phải đi luân phiên qua khu vực cứu hộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車は順番に救援の場所を通る必要があります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.227 nếu tổ chức công trường tạm; biển/cọc cảnh báo khu vực cứu hộ nếu có.":
    "合いそうな標識：仮の工事として設けるならW.227、あれば救援区域の警告板や標柱。",
  "Dây kéo gần sát mặt đường rất khó nhìn; không đi xuyên giữa hai xe cứu hộ hoặc vượt khi chưa có tín hiệu an toàn. Phương án an toàn đề xuất: Giữ sau đoàn xe cứu hộ, quan sát kích thước toàn bộ xe kéo và chỉ vượt ở nơi được phép, an toàn.":
    "路面近くのけん引ロープはとても見えにくくなります。2台の間を通ったり、安全の合図がないうちに追い越したりしないこと。提案する安全な方法：レッカーの車列の後ろにいて、引かれる車を含む全体の大きさを見て、許された安全な場所でだけ追い越す。",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường.":
    "止まった車と事故現場に集まった人が、人だかりの中から道路に出る歩行者への視界を遮ります。",
  "Xe đỗ và đám đông quanh hiện trường che người đang bước từ giữa đám đông ra đường. Người đi qua nhanh không thấy họ, còn họ đang mải nhìn hiện trường nên cũng không để ý xe. Giảm tốc, tránh xa đám đông, nhường người đi bộ và theo phân luồng tại chỗ.":
    "止まった車と現場の人だかりが、中から道路に出る人を隠します。速く通る人にはその人が見えず、現場に気を取られたその人も車に注意していません。減速し、人だかりから離れ、歩行者に譲り、現場の誘導に従います。",
  "Đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường.": "事故を見る人だかりの横を速く通り、道路に下りる人が見えない。",
  "Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "減速し、人だかりから間隔をとり、歩行者に譲り、現場の交通の誘導に従う。",
  "Phía bên kia đường vừa có va chạm giao thông, một ô tô dừng lại xem và nhiều người đứng trên vỉa hè. Bạn đi qua ở tốc độ hơn 30 km/h, mải nhìn vụ va chạm. Ô tô dừng xem và đám đông che người đi bộ vừa bước xuống đường. Bạn thấy người đó quá muộn, phanh không kịp.":
    "道路の反対側で衝突があったばかりで、車が1台止まって見ていて、歩道に多くの人が立っている。あなたは30 km/h以上で通りながら事故に気を取られている。止まった車と人だかりが、道路に下りたばかりの歩行者を隠している。気づくのが遅すぎて、ブレーキが間に合わない。",
  "Từ xa thấy đông người và xe dừng, bạn giảm còn khoảng 10 km/h, đi cách xa ô tô dừng xem và không dừng lại xem. Người đi bộ bước ra từ phía trước ô tô, bạn dừng hẳn, nhường người đó qua. Đường trống, bạn đi tiếp theo hướng dẫn của cảnh sát giao thông. Khi chưa có lực lượng chức năng mà có người bị thương, hãy đứng ở chỗ an toàn và gọi cấp cứu 115.":
    "遠くから人だかりと止まった車に気づいたあなたは、約10 km/hに落とし、止まって見ている車から離れて通り、自分は止まって見ない。車の前から歩行者が出てくるので完全に止まり、譲る。道があいたら交通警察の指示に従って進む。まだ担当の人が着いていないのにけが人がいるときは、安全な場所に立ち、救急115に電話する。",
  "Xe đỗ và nhóm người tụ tập quanh hiện trường tai nạn che tầm nhìn người đi bộ từ giữa đám đông bước sang đường. Cơ chế nguy hiểm là sự cố bị che khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi nhanh qua đám đông xem tai nạn, không thấy người bước xuống đường. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "止まった車と事故現場に集まった人が、人だかりの中から道路に出る歩行者への視界を遮ります。危険の仕組みは隠れて見えない事故や故障です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「事故を見る人だかりの横を速く通り、道路に下りる人が見えない」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/ô tô đi ngang nơi tai nạn có đám đông che người đi bộ.": "人だかりが歩行者を隠す事故現場の横を通るバイクや車。",
  "Đường dân cư hoặc tỉnh lộ tại vị trí đang tập trung người xem tai nạn.": "住宅地の道や県道で、事故を見る人が集まっている所。",
  "Ô tô/xe máy đỗ tại hiện trường; đám đông; một người đi ra lòng đường.": "現場に止まった車やバイク、人だかり、車道に出る1人。",
  "Giả định: Lưu lượng bị ùn cục bộ; người đi bộ đi lại khó dự đoán. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：その場所だけ渋滞し、歩行者の動きは予測しにくくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển/cọc cảnh báo sự cố tạm nếu được đặt; không tạo biển đường bộ không có.":
    "合いそうな標識：置かれていれば事故の仮の警告板や標柱。存在しない道路標識を作らないこと。",
  "Đám đông là màn che di động; giảm tốc, tránh dừng xem gây cản trở và không lách qua người đang đứng tại hiện trường. Phương án an toàn đề xuất: Giảm tốc, giữ khoảng cách với đám đông, nhường người đi bộ và tuân thủ phân luồng tại hiện trường.":
    "人だかりは動く幕です。減速し、止まって見て通行を妨げず、現場に立つ人の間を抜けないこと。提案する安全な方法：減速し、人だかりから間隔をとり、歩行者に譲り、現場の交通の誘導に従う。",
  "Từ xe máy thấy ô tô xanh hỏng bật đèn bên tường khuất, có tam giác cảnh báo và dải chắn trước xe.":
    "バイクから、見通しを遮る塀のそばの青い故障車がランプをつけ、前に三角の警告板とテープが見える。",
  "Ô tô hỏng bật đèn ở khúc cua khuất sau tường.": "塀の後ろの見えないカーブで、故障車がランプをつけている。",
  "Người cầm lốp đứng phía trước ô tô nổ lốp, xe máy tiến tới bên ngoài dải rào.": "パンクした車の前にタイヤを持つ人が立ち、バイクがテープの外側を進んでくる。",
  "Người thay lốp vừa xuất hiện cạnh ô tô dừng.": "止まった車の横にタイヤを替える人が現れたところ。",
  "Xe máy đi vòng ô tô hỏng có xe cứu hộ phía trước, một xe máy khác đi tới ở chiều ngược lại.":
    "前にレッカー車がいる故障車をバイクがよけて通り、反対方向から別のバイクが来る。",
  "Xe máy ngược chiều xuất hiện bên khu vực cứu hộ.": "救援区域の横に対向のバイクが現れる。",
  "Từ xe máy thấy người áo cam vừa bước ra cạnh ô tô xanh đỗ gần chỗ phong tỏa, hai vỉa hè có người đứng xem.":
    "バイクから、封鎖場所の近くに止まった青い車の横からオレンジの服の人が出てくるのが見え、両側の歩道に見る人が立っている。",
  "Người đi bộ bước ra cạnh xe đỗ ở đoạn phong tỏa.": "封鎖された区間で、止まった車の横から歩行者が出てくる。",
};
export default dict;
