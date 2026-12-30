// Từ điển Thoát Điểm Mù – nhóm 17 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Sau mưa, đá lớn lăn xuống phần làn xe phía sau một khúc cua đèo; người lái chỉ phát hiện khi thoát cua và có ít khoảng cách phanh.":
    "雨のあと、大きな岩が峠のカーブの先の車線に転がり落ちています。運転者はカーブを抜けるときに気づき、ブレーキの距離がほとんどありません。",
  "Đá rơi nằm ngay sau khúc cua, bị sườn núi che cho đến khi người lái ra khỏi cua. Vào cua nhanh thì quãng còn lại quá ngắn để phanh. Giảm tốc ở cua khuất, chú ý biển cảnh báo sạt lở và giữ tốc độ đủ để dừng trước vật cản.":
    "落ちた岩はカーブのすぐ先にあり、抜けるまで山の斜面に隠れています。速くカーブに入ると、残る距離が短すぎてブレーキが間に合いません。見通しの悪いカーブで減速し、落石の警戒標識に注意し、障害物の手前で止まれる速度を保ちます。",
  "Vào cua nhanh, không dự phòng đá rơi chắn làn.": "落石が車線をふさいでいるかもしれないと考えず、カーブに速く入る。",
  "Giảm tốc ở cua khuất, nhận diện biển cảnh báo sạt lở và giữ tốc độ đủ dừng trước vật cản.":
    "見通しの悪いカーブで減速し、落石の警戒標識に気づき、障害物の手前で止まれる速度を保つ。",
  'Trời vừa tạnh mưa, mặt đường còn ướt. Bạn đi qua biển "Đá lở" và biển chỗ ngoặt nguy hiểm mà vẫn vào cua hơn 40 km/h. Đá vừa lăn từ vách núi xuống đúng phần đường của bạn, vách núi che nên gần hết cua bạn mới thấy. Bạn phanh nhưng không đủ quãng để dừng.':
    "雨がやんだばかりで路面はまだぬれている。あなたは「落石」と危険なカーブの標識を通り過ぎても、40 km/h以上でカーブに入る。岩壁から転がったばかりの岩が、あなたの側にある。岩壁に隠れ、カーブを抜けかけて初めて見える。ブレーキをかけるが、止まる距離が足りない。",
  'Thấy biển "Đá lở" và biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h trước khi vào cua, bật xi nhan và bấm còi. Thấy đá nằm trên đường, bạn còn đủ quãng để dừng lại từ xa. Bạn nhường xe máy ngược chiều, nhìn lên vách núi và nhìn quanh, rồi đi chậm qua phần đường còn trống mà không đè vạch liền. Đừng dừng lâu dưới vách núi: đá có thể rơi tiếp. Nếu đá chắn hết đường thì quay lại và báo cho người lớn.':
    "「落石」と危険なカーブの標識を見たあなたは、カーブの前で約18 km/hに落とし、ウインカーを出してクラクションを鳴らす。道に岩が見えても、遠くから止まる距離がある。対向のバイクに譲り、岩壁を見上げてまわりを見てから、実線を踏まずにあいた部分をゆっくり通る。岩壁の下に長く止まらないこと。まだ岩が落ちるかもしれない。道がすべてふさがっていたら引き返し、大人に知らせる。",
  "Sau mưa, đá lớn lăn xuống phần làn xe phía sau một khúc cua đèo; người lái chỉ phát hiện khi thoát cua và có ít khoảng cách phanh. Cơ chế nguy hiểm là vật cản sau cua khuất: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vào cua nhanh, không dự phòng đá rơi chắn làn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "雨のあと、大きな岩が峠のカーブの先の車線に転がり落ちています。運転者はカーブを抜けるときに気づき、ブレーキの距離がほとんどありません。危険の仕組みは見通しの悪いカーブの先の障害物です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「落石が車線をふさいでいるかもしれないと考えず、カーブに速く入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy gặp đá rơi ngay sau cua khuất trên đèo.": "見通しの悪い峠のカーブのすぐ先で落石に出会うバイク。",
  "Đường đèo sau mưa có đá tảng rơi xuống phần đường vừa qua cua.": "雨のあとの峠道で、カーブを過ぎた路面に大きな岩が落ちています。",
  "Xe máy; tảng đá; ô tô hoặc xe máy phía sau.": "バイク、大きな岩、後ろの車やバイク。",
  "Giả định: Rất thưa sau mưa, nguy cơ vì đá không phát hiện từ trước cua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：雨のあとはとても少ない。カーブの前から岩に気づけないことが危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.228a/b đá lở nếu đoạn có nguy cơ; W.201 nếu cua nguy hiểm.":
    "合いそうな標識：危険のある区間なら落石の標識W.228a/b、カーブが危険ならW.201。",
  "Giảm tốc trước đoạn cua đã cảnh báo sạt lở; nếu thấy đá, dừng trong khoảng trống sẵn có, không đánh lái sang chiều ngược lại tùy tiện. Phương án an toàn đề xuất: Giảm tốc ở cua khuất, nhận diện biển cảnh báo sạt lở và giữ tốc độ đủ dừng trước vật cản.":
    "崩落の警戒があるカーブの前で減速します。岩が見えたら今ある空間の中で止まり、勝手に対向側へハンドルを切らないこと。提案する安全な方法：見通しの悪いカーブで減速し、落石の警戒標識に気づき、障害物の手前で止まれる速度を保つ。",
  "Đất đá lấn một phần mặt đường đèo, xe tải chạy trước che khuất chướng ngại; xe máy bám theo sát bất ngờ phải chuyển hướng khi xe tải tránh vật cản.":
    "土砂が峠道の一部をふさぎ、前を走るトラックが障害物を隠しています。すぐ後ろのバイクは、トラックがよけたとき急に向きを変えることになります。",
  "Xe tải chạy trước che đống đất đá lấn ra mặt đường đèo. Xe máy bám sát chỉ thấy vật cản khi xe tải tránh sang bên, buộc phải đánh lái gấp, có khi sang cả làn ngược chiều. Giãn khoảng cách và giảm tốc khi có cảnh báo sạt lở để dừng được trước vật cản.":
    "前のトラックが、峠道にはみ出した土砂の山を隠します。すぐ後ろのバイクはトラックがよけて初めて障害物に気づき、急ハンドルで対向車線に入ることもあります。崩落の警戒があるときは間隔をあけて減速し、障害物の手前で止まれるようにします。",
  "Bám xe lớn rồi đánh lái tránh đất đá vừa lộ ra.": "大型車のすぐ後ろにつき、現れたばかりの土砂をよけて急にハンドルを切る。",
  "Nới khoảng cách, giảm tốc khi có cảnh báo sạt lở; dừng trước vật cản, không lấn đường ngược khi không rõ phía trước.":
    "崩落の警戒があれば間隔をあけて減速する。障害物の手前で止まり、前がはっきり見えないときは対向側へ入らない。",
  'Bạn đi qua biển "Đá lở" mà vẫn bám sát xe tải, thùng xe che kín phía trước. Xe tải tránh sang trái, lúc đó bạn mới thấy dây rào và đống đất đá sạt từ vách núi xuống. Bạn vừa phanh vừa đánh lái gấp nhưng quá gần, xe tông đứt dây rào và đâm vào đống đất.':
    "「落石」の標識を過ぎても、あなたはトラックのすぐ後ろにつき、荷台が前を完全に隠している。トラックが左によけて初めて、ロープと岩壁から崩れた土砂の山が見える。ブレーキと急ハンドルをかけるが近すぎて、ロープを切り、土の山にぶつかる。",
  'Thấy biển "Đá lở", bạn giữ khoảng cách gần 3 giây sau xe tải nên khi xe tải tránh sang trái, bạn thấy đống đất đá từ xa. Bạn giảm tốc, dừng trước dây rào và nhường xe máy ngược chiều. Đường trống, bạn xi nhan, quay đầu nhìn rồi đi chậm bên ngoài dây rào. Nếu đất đá còn rơi hoặc không nhìn rõ phía trước thì không đi qua: quay lại và báo cho người lớn.':
    "「落石」の標識を見たあなたは、トラックの後ろに3秒近い間隔をとるので、トラックが左によけると遠くから土砂の山が見える。減速し、ロープの前で止まり、対向のバイクに譲る。道があいたらウインカーを出し、振り返って確認し、ロープの外をゆっくり通る。まだ土砂が落ちている、または前がよく見えないなら通らない。引き返して大人に知らせる。",
  "Đất đá lấn một phần mặt đường đèo, xe tải chạy trước che khuất chướng ngại; xe máy bám theo sát bất ngờ phải chuyển hướng khi xe tải tránh vật cản. Cơ chế nguy hiểm là vật cản bị địa hình/xe khác che: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe lớn rồi đánh lái tránh đất đá vừa lộ ra. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "土砂が峠道の一部をふさぎ、前を走るトラックが障害物を隠しています。すぐ後ろのバイクは、トラックがよけたとき急に向きを変えることになります。危険の仕組みは地形やほかの車に隠れた障害物です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「大型車のすぐ後ろにつき、現れたばかりの土砂をよけて急にハンドルを切る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy bị xe tải phía trước che đất đá sạt lở.": "前のトラックに崩落の土砂を隠されたバイク。",
  "Đường đèo một làn mỗi chiều sau mưa, đất đá lấn một phần mặt đường.": "雨のあとの片側1車線の峠道で、土砂が路面の一部をふさいでいます。",
  "Xe tải đi trước; xe máy bám sau; đống bùn đất sau cua.": "前のトラック、すぐ後ろのバイク、カーブの先の土の山。",
  "Giả định: Lưu lượng thấp do thời tiết, phương tiện nối đuôi để vượt chướng ngại. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：天候で少なく、車が続いて障害物の横を通ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.228a/b đá lở, W.227 công trường nếu có thi công khắc phục.": "合いそうな標識：落石W.228a/b、復旧工事中なら工事W.227。",
  "Không bám tải để 'dò đường'; giữ khoảng cách để nhìn thấy đường và chuẩn bị dừng khi tải đột ngột tránh vật cản. Phương án an toàn đề xuất: Nới khoảng cách, giảm tốc khi có cảnh báo sạt lở; dừng trước vật cản, không lấn đường ngược khi không rõ phía trước.":
    "「道を知る」ためにトラックのすぐ後ろにつかないこと。道が見える間隔をとり、トラックが急に障害物をよけたら止まれるようにします。提案する安全な方法：崩落の警戒があれば間隔をあけて減速する。障害物の手前で止まり、前がはっきり見えないときは対向側へ入らない。",
  "Một phần mặt đường đèo hoặc dốc cầu bị sụt, nằm ngay sau đỉnh dốc; tầm nhìn bị cao độ đường che làm xe tới phát hiện muộn.":
    "峠道や橋の坂の路面の一部が沈み、坂の頂上のすぐ先にあります。道の高さで隠れ、来る車は気づくのが遅れます。",
  "Đỉnh dốc che đoạn mặt đường bị sụt ngay phía sau nó. Người vượt dốc nhanh chỉ thấy chỗ sụt khi đã quá gần. Giảm tốc ở đoạn có biển cảnh báo hư hỏng, dừng trước chỗ sụt và tránh xa mép nền yếu.":
    "坂の頂上が、そのすぐ先の沈んだ路面を隠します。速く頂上を越える人は、近すぎる所で初めて沈んだ所に気づきます。損傷の警戒がある区間で減速し、沈んだ所の手前で止まり、弱い路盤の端から離れます。",
  "Vượt đỉnh dốc nhanh, gặp đoạn mặt đường sụt.": "坂の頂上を速く越え、沈んだ路面に出会う。",
  "Giảm tốc trên đoạn có cảnh báo hư hỏng, giữ khoảng cách và dừng trước chỗ sụt; không đi qua mép nền yếu.":
    "損傷の警戒がある区間で減速し、間隔をとり、沈んだ所の手前で止まる。弱い路盤の端を通らない。",
  'Bạn đi qua biển "Nền đường yếu" ở chân dốc mà vẫn lên dốc gần 50 km/h. Đỉnh dốc che kín phía bên kia. Qua gần tới đỉnh bạn mới thấy dây rào và chỗ mặt đường sụt ngay trước mặt, phanh khi đang xuống dốc nên không kịp dừng, xe tông đứt dây rào và lao xuống chỗ sụt.':
    "坂の下で「路盤軟弱」の標識を過ぎても、あなたは50 km/h近くで上がる。頂上が向こう側を完全に隠している。頂上の近くで初めて、ロープと沈んだ路面が目の前に見える。下り坂でブレーキをかけるが止まりきれず、ロープを切って沈んだ所へ落ちる。",
  'Thấy biển "Nền đường yếu", bạn giảm còn khoảng 18 km/h từ chân dốc. Tới gần đỉnh, bạn thấy dây rào và chỗ sụt, còn đủ quãng để dừng hẳn. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, sát tim đường mà không đè vạch liền, tránh xa mép nền yếu. Nếu mặt đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    "「路盤軟弱」の標識を見たあなたは、坂の下から約18 km/hに落とす。頂上の近くでロープと沈んだ所が見え、完全に止まる距離がある。対向のバイクに譲ったあと、ウインカーを出し、振り返って確認し、ロープの外を、実線を踏まず中央線に寄って、弱い路盤の端から離れてとてもゆっくり通る。まだひび割れや沈下が進むなら通らない。引き返して大人に知らせる。",
  "Quy định quản lý, ứng cứu sự cố hạ tầng đường bộ cần được đối chiếu thêm.": "道路施設の管理と事故対応についての規定は、さらに照合が必要です。",
  "Một phần mặt đường đèo hoặc dốc cầu bị sụt, nằm ngay sau đỉnh dốc; tầm nhìn bị cao độ đường che làm xe tới phát hiện muộn. Cơ chế nguy hiểm là sự cố nền đường sau đỉnh dốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt đỉnh dốc nhanh, gặp đoạn mặt đường sụt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "峠道や橋の坂の路面の一部が沈み、坂の頂上のすぐ先にあります。道の高さで隠れ、来る車は気づくのが遅れます。危険の仕組みは坂の頂上の先にある路面の損傷です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「坂の頂上を速く越え、沈んだ路面に出会う」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô/xe máy gặp sụt nền đường ngay sau đỉnh dốc.": "坂の頂上のすぐ先で路盤の沈下に出会う車やバイク。",
  "Đèo hoặc dốc cầu có đỉnh lồi, hố sụt nằm khuất sau phần dốc.": "頂上が盛り上がった峠や橋の坂で、沈んだ穴が坂の先に隠れています。",
  "Xe máy đang lên dốc; phần nền đường hỏng; xe khác phía sau.": "坂を上がるバイク、傷んだ路盤、後ろの別の車。",
  "Giả định: Ít xe nhưng phát hiện sự cố rất muộn nếu đi nhanh qua đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車は少ないが、速く頂上を越えると気づくのがとても遅れます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nguy hiểm khác nếu được cảnh báo; W.219/220 tùy dốc.":
    "合いそうな標識：路盤軟弱W.228d、または警告があればその他の危険W.233。坂に応じてW.219/220。",
  "Đỉnh dốc che bề mặt hư hỏng, không phải xe khác che; giảm tốc trước đỉnh và tránh phanh/đánh lái đột ngột khi xuống dốc. Phương án an toàn đề xuất: Giảm tốc trên đoạn có cảnh báo hư hỏng, giữ khoảng cách và dừng trước chỗ sụt; không đi qua mép nền yếu.":
    "傷んだ路面を隠すのは坂の頂上で、ほかの車ではありません。頂上の前で減速し、下り坂で急ブレーキや急ハンドルを避けます。提案する安全な方法：損傷の警戒がある区間で減速し、間隔をとり、沈んだ所の手前で止まる。弱い路盤の端を通らない。",
  "Máy xúc và xe tải đang thu dọn đất đá chắn góc nhìn công nhân hướng dẫn giao thông và phương tiện ngược chiều tại khu vực thi công hẹp.":
    "土砂を片づけるショベルカーとトラックが、狭い工事区間で交通を案内する作業員と対向車への視界を遮ります。",
  "Máy xúc và xe tải dọn sạt lở che công nhân điều tiết giao thông và xe ngược chiều ở đoạn thi công hẹp. Người lách sát máy công trình không thấy công nhân, và người điều khiển máy cũng khó thấy họ. Giảm tốc, theo rào chắn và hiệu lệnh phân luồng, không đi vào vùng máy làm việc.":
    "崩落を片づけるショベルカーとトラックが、狭い工事区間で交通を案内する作業員と対向車を隠します。重機のすぐ横を抜ける人には作業員が見えず、重機の運転者からもその人が見えにくくなります。減速し、柵と誘導に従い、重機が動く範囲に入らないこと。",
  "Lách sát xe máy công trình đang dọn sạt lở, không thấy công nhân.": "崩落を片づける重機のすぐ横を抜け、作業員が見えない。",
  "Giảm tốc và tuân thủ rào chắn, hướng dẫn phân luồng; không vào vùng hoạt động máy móc và công nhân.":
    "減速し、柵と交通の誘導に従う。重機と作業員が動く範囲に入らない。",
  "Xe tải và máy xúc đang dọn đất sạt, chiếm hết phần đường bên phải. Công nhân cầm cờ dang hai tay báo dừng nhưng bạn không dừng, lách sát dây rào để đi tiếp. Thân xe tải che một công nhân khác vừa bước ra từ khoảng trống giữa hai xe. Bạn thấy người đó khi đã quá gần, phanh không kịp.":
    "トラックとショベルカーが崩れた土を片づけ、右側をすべてふさいでいる。旗を持つ作業員が両手を広げて止まれと合図するが、あなたは止まらず、ロープのすぐ横を抜けて進む。トラックの車体が、2台の間から出てきたばかりの別の作業員を隠している。気づいたときには近すぎて、ブレーキが間に合わない。",
  'Thấy biển "Công trường", bạn giảm tốc và dừng trước công nhân cầm cờ. Xe máy ngược chiều đi qua đoạn hẹp trước. Khi công nhân hạ cờ và vẫy cho đi, bạn xi nhan, nhìn lại rồi đi chậm bên ngoài dây rào, chừa khoảng trống với xe tải và máy xúc vì có thể có người ở giữa hai xe.':
    "「工事」の標識を見たあなたは減速し、旗を持つ作業員の前で止まる。対向のバイクが先に狭い区間を通る。作業員が旗を下ろして手で合図したら、ウインカーを出し、もう一度確認し、2台の間に人がいるかもしれないのでトラックとショベルカーから離れて、ロープの外をゆっくり通る。",
  "Điều 2 khoản 10: người điều khiển giao thông gồm cả người được giao nhiệm vụ hướng dẫn giao thông trên đường bộ. Ở đây coi công nhân cầm cờ là người được giao nhiệm vụ đó.":
    "第2条第10項：交通を指揮する人には、道路で交通を案内する任務を与えられた人も含まれます。ここでは、旗を持つ作業員をその任務を与えられた人とみなします。",
  "Máy xúc và xe tải đang thu dọn đất đá chắn góc nhìn công nhân hướng dẫn giao thông và phương tiện ngược chiều tại khu vực thi công hẹp. Cơ chế nguy hiểm là vật cản bị địa hình/xe khác che: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: lách sát xe máy công trình đang dọn sạt lở, không thấy công nhân. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "土砂を片づけるショベルカーとトラックが、狭い工事区間で交通を案内する作業員と対向車への視界を遮ります。危険の仕組みは地形やほかの車に隠れた障害物です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「崩落を片づける重機のすぐ横を抜け、作業員が見えない」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Máy xúc/xe tải thu dọn sạt lở che công nhân và xe đối diện.": "崩落を片づけるショベルカーやトラック、隠れた作業員と対向車。",
  "Đường đèo đang khắc phục sạt lở, lối đi tạm chỉ còn một phần.": "崩落を復旧中の峠道で、仮の通り道は一部だけです。",
  "Máy xúc, xe tải chở đất, công nhân điều tiết và phương tiện ngược chiều.": "ショベルカー、土を運ぶトラック、交通を案内する作業員、対向車。",
  "Giả định: Lưu lượng bị dồn ứ quanh đoạn thi công, đi theo lượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：工事区間の前後で車がたまり、順番に通ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.227 công trường, W.245 đi chậm hoặc biển điều tiết tạm theo tổ chức có thật.":
    "合いそうな標識：工事W.227、徐行W.245、または実際に設けられた仮の交通案内の標識。",
  "Xe máy không được vượt máy xúc hoặc phớt lờ nhân viên điều tiết; cần kiểm soát xung đột với người làm đường bị máy móc che. Phương án an toàn đề xuất: Giảm tốc và tuân thủ rào chắn, hướng dẫn phân luồng; không vào vùng hoạt động máy móc và công nhân.":
    "バイクはショベルカーを追い越したり、交通を案内する人を無視したりしないこと。重機に隠れた作業員との衝突を防ぐ必要があります。提案する安全な方法：減速し、柵と交通の誘導に従う。重機と作業員が動く範囲に入らない。",
  "Từ tay lái xe máy thấy các tảng đá nhô ra làn phải ngay sau vách núi ở cua đèo.":
    "バイクのハンドル越しに、峠のカーブの岩壁のすぐ先、右の車線に岩が突き出しているのが見える。",
  "Đá rơi chắn một phần làn ở góc khuất.": "見えない角で、落石が車線の一部をふさいでいる。",
  "Xe máy tới gần dải chắn và đống đất đá sạt lở ven vách núi, bên trái có xe tải.": "バイクが岩壁沿いのテープと崩落の土砂に近づき、左にトラックがいる。",
  "Đống sạt lở hiện cạnh thùng xe tải trên đèo.": "峠でトラックの荷台の横に崩落の山が現れる。",
  "Từ xe máy nhìn thấy mặt đường sụt trong làn phải sau dây rào và chóp nón, phía trước là dốc.":
    "バイクから、右の車線のロープとコーンの先に沈んだ路面が見え、前は坂。",
  "Mặt đường sụt hiện ra ngay sau dải rào cảnh báo.": "警告のテープのすぐ先に沈んだ路面が現れる。",
  "Từ xe máy thấy công nhân áo cam vừa lộ ra bên máy xúc và đầu xe tải ở đoạn đèo thi công.":
    "バイクから、工事中の峠でショベルカーとトラックの前部の横にオレンジの服の作業員が現れたのが見える。",
  "Công nhân hiện sát làn xe ở đoạn đường thi công.": "工事区間で、作業員が車線のすぐ横に現れる。",
};
export default dict;
