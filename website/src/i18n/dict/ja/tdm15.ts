// Từ điển Thoát Điểm Mù – nhóm 15 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước.":
    "水路沿いのコンクリートの道に急カーブがあります。草木と岸の家が対向車への視界を遮り、道は狭く水際ぎりぎりです。",
  "Cây cỏ và nhà ven bờ che khúc cua gấp, nên hai xe ngược chiều chỉ thấy nhau khi đã vào cua. Đường hẹp sát mép nước, cắt cua thì không còn chỗ tránh. Giảm tốc trước cua và đi sát phần đường của mình để kịp dừng khi gặp xe.":
    "草木と岸の家が急カーブを隠すので、反対方向の2台はカーブに入ってからおたがいに見えます。狭い道は水際ぎりぎりで、カーブを切るとよける場所がありません。カーブの前で減速し、自分の側に寄れば、車に出会っても間に合って止まれます。",
  "Hai xe cắt cua ven kênh bị hàng cây che.": "並木に隠れた水路沿いのカーブで、2台が切りこんで曲がる。",
  "Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "カーブの前で減速し、自分の側へ戻り、反対側にはみ出さない。いつでも止まれるようにする。",
  "Đường bê tông ven kênh cua trái gấp, bụi cây rậm và ngôi nhà che kín phía trong cua. Bạn không giảm tốc mà cắt cua, lấn sang phần đường bên kia. Xe máy ngược chiều hiện ra khi hai xe đã ở giữa cua, đường hẹp nên không kịp tránh.":
    "水路沿いのコンクリートの道は急な左カーブで、茂みと家が内側を完全に隠している。あなたは減速せずにカーブを切り、反対側へはみ出す。対向のバイクが現れたときは2台ともカーブの真ん中で、道が狭くよけられない。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h và bật xi nhan trái trước khi vào cua, bấm còi và đi về phần đường bên phải của mình. Xe máy ngược chiều hiện ra sau bụi cây, mỗi xe một bên nên qua nhau an toàn.":
    "危険なカーブの標識を見たあなたは、カーブの前で約15 km/hに落として左のウインカーを出し、クラクションを鳴らし、自分の右側を走る。茂みの後ろから対向のバイクが現れるが、それぞれ自分の側にいるので安全にすれ違う。",
  "Đường bê tông ven kênh có khúc cua gấp; cây cỏ và nhà ven bờ che tầm nhìn xe ngược chiều, trong khi mặt đường hẹp và sát mép nước. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cắt cua ven kênh bị hàng cây che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "水路沿いのコンクリートの道に急カーブがあります。草木と岸の家が対向車への視界を遮り、道は狭く水際ぎりぎりです。危険の仕組みは川沿いの道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「並木に隠れた水路沿いのカーブで、2台が切りこんで曲がる」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy và ô tô đi ngược chiều trên đường ven kênh có cây che cua.": "木がカーブを隠す水路沿いの道で、反対方向に走るバイクと車。",
  "Đường bê tông ven kênh rộng một làn, khúc cua sát cây dừa/bụi cây.": "幅が1車線分の水路沿いのコンクリートの道で、カーブのすぐ横にヤシの木や茂みがあります。",
  "Hai xe ngược chiều; hàng cây ven nước; mép đường không có lề thoát.": "反対方向の2台、水辺の並木、逃げる場所のない道の端。",
  "Giả định: Ít xe vùng quê, nhưng mỗi lần tránh ở cua hẹp đều cần phối hợp. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：農村で車は少ないが、狭いカーブですれ違うたびに協力が必要です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201a/b nếu cua gấp nguy hiểm; W.215b/c nếu có nguy cơ vực/mép nước phù hợp.":
    "合いそうな標識：危険な急カーブならW.201a/b。がけや水際の危険に合うならW.215b/c。",
  "Cây cỏ che điểm gặp, mép kênh giảm đường tránh; giảm tốc và nhường trên đoạn rộng trước khi vào cua. Phương án an toàn đề xuất: Giảm tốc trước cua, đi về phần đường mình, không lấn sang đối diện; sẵn sàng dừng.":
    "草木が出会う地点を隠し、水路の端でよける場所が減ります。カーブに入る前に広い所で減速して譲ります。提案する安全な方法：カーブの前で減速し、自分の側へ戻り、反対側にはみ出さない。いつでも止まれるようにする。",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn.":
    "バイクは、水路沿いの道に止まった小型トラックをよけて通る必要があります。止まった車体が対向方向を隠し、反対側は水際に近く安全によける場所がありません。",
  "Xe tải nhỏ đỗ trên đường ven kênh che xe đang tới từ phía ngược lại. Phía bên kia là mép nước, không có chỗ né nếu gặp xe giữa chừng. Chậm lại hoặc dừng, chọn đoạn đủ rộng và nhường xe đối diện rồi mới vòng qua.":
    "水路沿いの道に止まった小型トラックが、反対側から来る車を隠します。向こう側は水際で、途中で車に出会ってもよける場所がありません。減速するか止まり、十分に広い区間を選び、対向車に譲ってからよけて通ります。",
  "Xe máy lách xe đỗ ven sông sát mép nước.": "バイクが水際ぎりぎりで、川沿いに止まった車の横に入りこむ。",
  "Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "減速するか止まり、十分な幅のある区間を選んでよける。対向車に譲り、弱い岸の端に近づかない。",
  "Xe tải nhỏ chết máy đứng sát mép phải đường ven kênh, có đèn khẩn cấp và biển cảnh báo. Bạn không giảm tốc mà lách ra ngay. Thùng xe che ô tô đang tới từ phía trước, bên trái lại là mép nước nên không còn chỗ tránh.":
    "小型トラックが水路沿いの道の右端で故障し、ハザードランプと警告板がある。あなたは減速せず、すぐに横へ出る。荷台が前から来る車を隠し、左は水際なので、もうよける場所がない。",
  "Thấy biển cảnh báo, bạn giảm tốc rồi dừng lại phía sau xe tải. Chướng ngại vật nằm bên phần đường của bạn nên bạn nhường ô tô ngược chiều đi qua. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng qua thật chậm, không đi sát mép bờ.":
    "警告板を見たあなたは減速し、トラックの後ろで止まる。障害物は自分の側にあるので、対向車に譲る。道があいたら左のウインカーを出し、振り返って確認し、岸の端に寄らずにとてもゆっくりよけて通る。",
  "Xe máy phải vòng qua xe tải nhỏ đang đỗ trên đường ven kênh. Thân xe đỗ che hướng ngược chiều, bên còn lại gần mép nước không có chỗ né an toàn. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: xe máy lách xe đỗ ven sông sát mép nước. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクは、水路沿いの道に止まった小型トラックをよけて通る必要があります。止まった車体が対向方向を隠し、反対側は水際に近く安全によける場所がありません。危険の仕組みは川沿いの道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「バイクが水際ぎりぎりで、川沿いに止まった車の横に入りこむ」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy tránh xe tải đỗ cạnh bờ kênh, xe ngược chiều bị che.": "水路の横に止まったトラックをよけるバイク、隠れた対向車。",
  "Đường ven sông hẹp, một mép sát nước không có rào chắn đáng kể.": "狭い川沿いの道で、片側は水際、しっかりした柵がありません。",
  "Xe tải nhỏ đỗ; xe máy cần đi qua; xe ngược chiều; mép kênh.": "止まった小型トラック、通りたいバイク、対向車、水路の端。",
  "Giả định: Thưa trên tuyến quê, nhưng không gian tránh rất ít. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：農村の道で車は少ないが、よける空間はとてもわずかです。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.215b/c tại đoạn sát vực/nước nguy hiểm nếu phù hợp; W.203 nếu thật sự bị thu hẹp.":
    "合いそうな標識：がけや水際の危険な区間に合えばW.215b/c。実際に狭くなるならW.203。",
  "Không ép xe về phía mép nước để vượt; chờ đoạn trống nhìn rõ xe ngược chiều và giữ khoảng cách khỏi mép kênh. Phương án an toàn đề xuất: Giảm tốc hoặc dừng, chọn đoạn có đủ bề rộng để tránh; nhường xe đối diện, không sát mép bờ yếu.":
    "水際へ寄って無理に追い越さないこと。対向車が見えるあいた区間を待ち、水路の端から離れます。提案する安全な方法：減速するか止まり、十分な幅のある区間を選んでよける。対向車に譲り、弱い岸の端に近づかない。",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên.":
    "川沿いの道の端の一部が沈んでいます。前の車が視界を遮り、近づきすぎたバイクは、前の車がよけて初めて傷んだ道に気づきます。",
  "Ô tô phía trước che đoạn mép đường bị sụt lún. Xe máy bám sát chỉ thấy chỗ hỏng khi ô tô tránh sang bên, lúc đó phải đánh lái gấp sát mép sông. Giãn khoảng cách để nhìn được mặt đường, giảm tốc và dừng trước đoạn nghi sạt.":
    "前の車が、沈んだ道の端を隠します。すぐ後ろのバイクは車がよけて初めて傷んだ所に気づき、川の端のすぐ横で急ハンドルになります。間隔をあけて路面を見て、減速し、崩れそうな区間の前で止まります。",
  "Bám xe trước trên đường ven sông bị sạt lở.": "崩れた川沿いの道で、前の車のすぐ後ろにつく。",
  "Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "路面を見る間隔を広げ、減速し、崩れそうな区間の前で止まる。川の端のそばで急ハンドルを切らない。",
  'Bạn đi qua biển "Nền đường yếu" mà không giảm tốc, vẫn bám sát xe van nên không thấy mặt đường phía trước. Xe van tránh sang trái, lúc đó bạn mới thấy cọc tiêu và dây rào quanh đoạn mép đường đã sụt xuống sông. Khoảng cách quá ngắn, bạn phanh không kịp, tông đứt dây rào và lao xuống chỗ sụt.':
    "あなたは「路盤軟弱」の標識を減速せずに通り、バンのすぐ後ろにいて前の路面が見えない。バンが左によけると、川へ沈んだ道の端を囲む標柱とロープが見える。距離が短すぎてブレーキが間に合わず、ロープを切って沈んだ所へ落ちる。",
  'Thấy biển "Nền đường yếu", bạn chú ý quan sát và giữ khoảng cách hơn 2 giây sau xe van nên thấy cọc tiêu, dây rào quanh chỗ sụt từ xa, giảm tốc và dừng hẳn trước đó. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, phía xa mép sông, nơi mặt đường còn chắc. Nếu đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.':
    "「路盤軟弱」の標識を見たあなたは注意し、バンの後ろに2秒以上の間隔をとる。遠くから標柱とロープに気づき、減速してその手前で完全に止まる。対向のバイクに譲ったあと、ウインカーを出し、振り返って確認し、ロープの外、川から遠い側の固い路面をとてもゆっくり通る。まだひび割れや沈下が進んでいるなら通らない。引き返して大人に知らせる。",
  "Một đoạn mép đường ven sông bị sụt lún; ô tô phía trước chắn góc nhìn, xe máy bám quá sát chỉ phát hiện phần đường hỏng khi xe trước tránh sang bên. Cơ chế nguy hiểm là tầm nhìn hạn chế đường ven sông: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám xe trước trên đường ven sông bị sạt lở. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "川沿いの道の端の一部が沈んでいます。前の車が視界を遮り、近づきすぎたバイクは、前の車がよけて初めて傷んだ道に気づきます。危険の仕組みは川沿いの道での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「崩れた川沿いの道で、前の車のすぐ後ろにつく」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy bám ô tô phía trước, mặt đường ven sông sụt sau xe bị che.": "前の車のすぐ後ろのバイク、車に隠れた川沿いの沈んだ路面。",
  "Đường ven sông có đoạn sạt mép, lối xe đi chỉ còn một phần mặt đường.": "端が崩れた川沿いの道で、通れるのは路面の一部だけです。",
  "Ô tô phía trước; xe máy bám sát; hố sụt ven mép nước.": "前の車、すぐ後ろのバイク、水際の穴。",
  "Giả định: Thưa, vật cản có thể xuất hiện đột ngột sau mưa, triều cường. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：少ない。雨や高潮のあと、急に障害物が現れることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.228d nền đường yếu hoặc W.233 nếu được cắm cảnh báo phù hợp.":
    "合いそうな標識：路盤軟弱の標識W.228d、または合う警告があればW.233。",
  "Xe trước đổi hướng bất ngờ mới làm lộ đoạn sạt; tạo khoảng quan sát, không né gấp về phía nước. Phương án an toàn đề xuất: Tăng khoảng cách nhìn mặt đường, giảm tốc và dừng trước đoạn nghi sạt; không đánh lái đột ngột sát mép sông.":
    "前の車が急に向きを変えて初めて崩れた所が見えます。確認する間隔をとり、水の方へ急によけないこと。提案する安全な方法：路面を見る間隔を広げ、減速し、崩れそうな区間の前で止まる。川の端のそばで急ハンドルを切らない。",
  "Từ tay lái xe máy thấy xe ngược chiều vừa ló sau bụi cây phía trong khúc cua ven kênh.":
    "バイクのハンドル越しに、水路沿いのカーブの内側の茂みの後ろから対向車が現れたのが見える。",
  "Xe ngược chiều vừa ló sau bụi cây ở cua ven kênh.": "水路沿いのカーブで、茂みの後ろから対向車が現れたところ。",
  "Xe máy định đi vòng qua xe tải chết máy bên kênh khi ô tô đỏ tiến tới từ chiều ngược lại.":
    "バイクが水路沿いの故障したトラックをよけて通ろうとし、反対方向から赤い車が来る。",
  "Ô tô đỏ đi tới khi xe máy chuẩn bị vòng qua xe hỏng.": "バイクが故障車をよける用意をしているとき、赤い車が来る。",
  "Từ xe máy thấy xe tải cạnh hố sụt và dải rào cấm vào trên phần đường sát bờ kênh.":
    "バイクから、水路側の路面の穴のそばにトラックと立入禁止のテープが見える。",
  "Hố sụt ven kênh hiện ra cạnh xe tải.": "トラックの横に水路沿いの穴が現れる。",
};
export default dict;
