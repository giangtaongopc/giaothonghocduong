// Từ điển Thoát Điểm Mù – nhóm 5 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe.":
    "バイクが路地から大通りに出ます。角の家のせいで、車体の前を出すまで、近づいてくる車が見えません。",
  "Góc nhà sát hẻm che kín đường lớn, nên người từ hẻm ra không thấy xe đang tới, và xe trên đường lớn cũng không thấy họ. Hai bên chỉ thấy nhau khi đầu xe đã nhô ra lòng đường. Giảm tốc, dừng ở mép hẻm, nhích chậm để nhìn hai phía rồi nhường xe đường lớn.":
    "路地の角ぎりぎりの家が大通りを完全に隠すので、路地から出る人には近づく車が見えず、大通りの車からもその人が見えません。車体の前が道路に出て初めて、おたがいに見えます。減速し、路地の端で止まり、少しずつ前に出て左右を見て、大通りの車に譲ります。",
  "Phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín.": "見通しの悪い路地やわき道から飛び出す。",
  "Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "交差点の端の近くで減速し、確認しやすい位置で止まる。左右を見て、大通りの車に譲る。",
  "Bạn chạy 20 km/h trong hẻm, ra thẳng đường lớn để rẽ trái; dãy nhà xây sát mép vỉa hè che ô tô đang tới từ bên trái – hai bên thấy nhau khi chỉ còn vài mét.":
    "あなたは路地を20 km/hで走り、左折しようとそのまま大通りに出る。歩道ぎりぎりに建つ家並みが左から来る車を隠し、残り数メートルでおたがいに気づく。",
  "Bạn giảm tốc, dừng hẳn ở miệng hẻm – ô tô vụt qua ngay trước mặt; nhích đầu xe ra sát mép đường nhìn hai phía, thấy ô tô thứ hai đang tới thì chờ nó qua rồi mới rẽ trái.":
    "あなたは減速し、路地の出口で完全に止まる。車がすぐ前を通り過ぎる。道路の端まで少しずつ前に出て左右を見ると2台目の車が来るので、通り過ぎるのを待ってから左折する。",
  "Xe máy đi từ hẻm ra đường lớn; góc nhà kín khiến người lái không thấy xe đang tiến tới trước khi nhô đầu xe. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: phóng xe khỏi hẻm hoặc đường nhánh có góc nhìn kín. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが路地から大通りに出ます。角の家のせいで、車体の前を出すまで、近づいてくる車が見えません。危険の仕組みは交差点での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「見通しの悪い路地やわき道から飛び出す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, xe đạp điện và ô tô từ hẻm ra đường chính.": "路地から大通りに出るバイク、電動自転車、車。",
  "Đường hẻm nhỏ có góc nhà xây kín, giao với trục đường lớn.": "角に家が建つ狭い路地が、大通りと交わっています。",
  "Xe máy đi từ hẻm; tường góc nhà; xe chạy trên đường lớn.": "路地から来るバイク、角の家の壁、大通りを走る車両。",
  "Giả định: Ban ngày trung bình; xe trên trục chính có thể xuất hiện nhanh dù hẻm vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：昼間は中くらい。路地がすいていても、大通りの車は急に現れることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.208 hoặc R.122 nếu thực tế có; không mặc định mọi hẻm đều có biển.":
    "合いそうな標識：実際にあればW.208またはR.122。どの路地にも標識があると決めつけないこと。",
  "Khác xe đỗ che góc BM003, đây là tường nhà cố định; đi rất chậm, dừng trước mép xung đột và quan sát đến khi đủ tầm nhìn. Phương án an toàn đề xuất: Giảm tốc sát mép giao lộ, dừng tại vị trí quan sát thích hợp; nhìn hai hướng và nhường xe đường chính.":
    "駐車車両が角を隠すBM003と違い、これは固定された家の壁です。とてもゆっくり進み、衝突しうる線の手前で止まり、十分に見えるまで確認します。提案する安全な方法：交差点の端の近くで減速し、確認しやすい位置で止まる。左右を見て、大通りの車に譲る。",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ.":
    "信号のない十字路の角に高い塀があります。2台は交差点に近づくとき、遠くからおたがいが見えません。",
  "Tường cao ở góc ngã tư không đèn che hai hướng đường khỏi nhau. Mỗi xe đều nghĩ hướng kia đang trống, nên cả hai cùng đi vào giao lộ. Giảm tốc từ xa, xem biển báo và nhường đường theo quy tắc thì một trong hai xe dừng kịp.":
    "信号のない十字路の角の高い塀が、2つの道をおたがいから隠しています。どちらも相手側に車はいないと思い、両方が交差点に入ります。遠くから減速し、標識を見て規則どおり譲れば、どちらかが間に合って止まれます。",
  "Hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn.": "信号のない十字路で、2台がどちらも角の塀を通り過ぎる。",
  "Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "交差点の手前から減速し、慎重に近づき、標識と交差点の規則に従って確認し、譲る。",
  "Bạn giữ nguyên ≈ 30 km/h đi thẳng qua ngã tư không đèn; tường rào cao ở góc che ô tô đang tới từ bên phải – cả hai thấy nhau khi chỉ còn vài mét.":
    "あなたは ≈ 30 km/hのまま信号のない十字路を直進する。角の高い塀が右から来る車を隠し、残り数メートルでおたがいに気づく。",
  "Bạn giảm tốc từ xa, dừng ở mép giao lộ chỗ nhìn được hai phía, nhường ô tô đến từ bên phải qua hẳn rồi mới đi.":
    "あなたは遠くから減速し、左右が見える交差点の端で止まり、右から来た車が通り過ぎてから進む。",
  "Ngã tư không đèn tín hiệu có tường cao ở góc; hai xe không thể quan sát nhau từ xa khi tiến vào giao lộ. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: hai xe cùng vượt qua góc tường chắn ở ngã tư không đèn. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "信号のない十字路の角に高い塀があります。2台は交差点に近づくとき、遠くからおたがいが見えません。危険の仕組みは交差点での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「信号のない十字路で、2台がどちらも角の塀を通り過ぎる」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô hoặc xe máy qua ngã tư không đèn, tầm nhìn bị tường hai góc che.": "信号のない十字路を通る車やバイク。角の塀で視界が遮られています。",
  "Ngã tư trong khu dân cư có hàng rào/tường cao và góc vuông.": "住宅地の十字路。垣根や高い塀があり、角は直角です。",
  "Hai xe từ hai nhánh vuông góc; tường hoặc hàng rào che cả hai đường nhìn.": "直角に交わる2つの道から来る2台、両方の視線を遮る塀や垣根。",
  "Giả định: Ít xe nhưng hai phương tiện có thể đồng thời tới giao lộ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車は少ないが、2台が同時に交差点に着くことがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.205 ở nơi đường cùng cấp nếu bố trí; W.208/R.122 khi có phân cấp ưu tiên.":
    "合いそうな標識：同じ格の道が交わる所では、設けられていればW.205。優先の区別があればW.208/R.122。",
  "Không thể kết luận đường nào ưu tiên chỉ theo độ rộng; cần giải tình huống theo biển báo và quy tắc nhường đường thực tế. Phương án an toàn đề xuất: Giảm tốc từ trước giao lộ, tiếp cận thận trọng, quan sát nhường đường theo biển báo và quy tắc giao nhau.":
    "道の広さだけでどちらが優先かは決められません。標識と実際の譲り合いの規則に従って判断します。提案する安全な方法：交差点の手前から減速し、慎重に近づき、標識と交差点の規則に従って確認し、譲る。",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống.":
    "左折待ちの車が、その後ろの車線を直進する車両を隠します。左折するバイクはすき間の判断を誤ります。",
  "Ô tô đang chờ rẽ trái che làn xe đi thẳng phía sau nó. Người đi xe máy rẽ trái thấy khoảng trống trước ô tô nên tưởng rẽ được, trong khi xe đi thẳng ở làn bị che vẫn đang tới. Dừng chờ, chỉ rẽ khi nhìn được cả làn bị che và đã nhường xe đi thẳng, người đi bộ.":
    "左折待ちの車が、その後ろの直進の車線を隠しています。左折するバイクの人は車の前にすき間を見て曲がれると思いますが、隠れた車線では直進の車両がまだ来ています。止まって待ち、隠れた車線まで見えて、直進の車と歩行者に譲ってからだけ曲がります。",
  "Rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che.": "隠れた直進の車線を確認せず、前の車について左折する。",
  "Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "止まって待ち、安全なときに障害物の先を確認する。対向の直進車と歩行者に譲ってから曲がる。",
  "Ô tô phía trước bạn chờ rẽ trái vì xe ngược chiều chạy liên tục. Vừa có khoảng trống, ô tô rẽ; bạn bám theo rẽ luôn mà không nhìn lại làn đối diện – xe máy đi thẳng nãy giờ bị thân ô tô che, lao tới đúng lúc bạn cắt ngang.":
    "前の車は、対向車が続くので左折を待っている。すき間ができると車は曲がり、あなたも対向の車線を見直さずにすぐついて曲がる。それまで車体に隠れていた直進のバイクが、ちょうどあなたが横切るときに来る。",
  "Ô tô rẽ rồi, bạn không bám theo: chạy chậm lên mép giao lộ, dừng, nhìn lại cả hai làn ngược chiều, thấy xe máy đi thẳng đang tới nên nhường hết rồi mới rẽ.":
    "車が曲がっても、あなたはすぐについて行かない。ゆっくり交差点の端まで進んで止まり、対向の2車線を見直し、直進のバイクが来るのに気づいて、全部譲ってから曲がる。",
  "Xe ô tô đang chờ rẽ trái che phương tiện đi thẳng ở làn phía sau; xe máy rẽ trái nhận định sai khoảng trống. Cơ chế nguy hiểm là khuất tầm nhìn ở giao lộ: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ trái theo xe trước mà không kiểm tra làn xe đi thẳng bị che. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "左折待ちの車が、その後ろの車線を直進する車両を隠します。左折するバイクはすき間の判断を誤ります。危険の仕組みは交差点での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「隠れた直進の車線を確認せず、前の車について左折する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô và xe máy rẽ trái; phương tiện ngược chiều đi thẳng.": "左折する車やバイク、直進する対向車。",
  "Ngã tư hai chiều có nhiều làn, ô tô chờ rẽ trái làm tường chắn di động.": "複数の車線がある対面通行の交差点。左折待ちの車が動く壁になります。",
  "Xe máy cần rẽ trái; ô tô lớn chờ rẽ; xe ngược chiều khuất phía sau ô tô.": "左折したいバイク、曲がるのを待つ大きな車、その後ろに隠れた対向車。",
  "Giả định: Giờ cao điểm, dòng xe ngược chiều liên tục làm khoảng trống ngắn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：ラッシュ時は対向車が続き、すき間が短くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng đi, biển R.411/R.412 chỉ khi có tổ chức làn phù hợp.":
    "合いそうな標識：信号機、進行方向の矢印。R.411/R.412の標識は、車線がそのように分けられている場合だけ。",
  "Xe đang chờ rẽ trái không bảo đảm làn sau đã trống; quan sát đủ làn đối diện và nhường xe đi thẳng đúng quy tắc. Phương án an toàn đề xuất: Dừng chờ, quan sát vượt qua chướng ngại khi an toàn; nhường xe đi thẳng ngược chiều và người đi bộ rồi mới rẽ.":
    "左折待ちの車がいても、その後ろの車線があいているとは限りません。対向の車線を全部見て、規則どおり直進の車に譲ります。提案する安全な方法：止まって待ち、安全なときに障害物の先を確認する。対向の直進車と歩行者に譲ってから曲がる。",
  "Xe máy tới miệng hẻm khi đầu ô tô xanh ló ra từ bên trái, sau góc nhà có mái đỏ.":
    "バイクが路地の出口に来たとき、赤い屋根の家の角の後ろ、左から青い車の前部が現れる。",
  "Góc nhà sát cửa hẻm che ô tô trên đường lớn cho đến khi xe máy gần ra tới mép đường.":
    "路地の出口ぎりぎりの家が、バイクが道路の端に着く直前まで大通りの車を隠している。",
  "Xe máy đi thẳng và ô tô đỏ từ đường bên phải tiến tới giao lộ có tường xám cao ở góc.":
    "直進のバイクと右の道から来る赤い車が、角に灰色の高い塀がある交差点へ近づいている。",
  "Bức tường cao chắn đường nhìn giữa hai hướng xe đang tiến tới ngã tư.": "高い塀が、交差点へ近づく2つの方向の間の視線を遮っている。",
  "Xe máy của Bạn nghiêng rẽ trái khi một xe máy khác đi thẳng tới, cạnh ô tô đen ở giao lộ.":
    "あなたのバイクが左折で傾いているとき、別のバイクが直進してくる。交差点には黒い車がいる。",
  "Ô tô rẽ phía trước đã che xe máy đi thẳng ở làn đối diện cho tới khi hai hướng tiến gần nhau.":
    "前で曲がる車が、2つの方向が近づくまで、対向車線の直進のバイクを隠していた。",
};
export default dict;
