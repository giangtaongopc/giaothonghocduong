// Từ điển Thoát Điểm Mù – nhóm 9 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới.":
    "前のトラックの車体が対向車線を完全に隠します。バイクが追い越しに出たとたん、向かってくる車に出会います。",
  "Thân xe tải phía trước che kín làn ngược chiều. Người lấn làn để vượt chỉ thấy ô tô đối diện khi đã ra giữa đường, lúc đó không còn đường lui. Giữ khoảng cách sau xe tải và chỉ vượt ở đoạn được phép, khi nhìn rõ làn đối diện.":
    "前のトラックの車体が対向車線を完全に隠します。追い越しに出た人は、道路の真ん中に来て初めて対向車に気づき、もう戻れません。トラックの後ろで間隔をとり、追い越してよい区間で、対向車線がよく見えるときだけ追い越します。",
  "Vượt xe tải khi không quan sát được xe đối diện.": "対向車が見えないのにトラックを追い越す。",
  "Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "トラックの荷台に視界を遮られているときは追い越さない。間隔をとり、追い越してよい場所で安全な条件がそろったときだけ追い越す。",
  "Bạn bám sát đuôi xe tải chỉ còn 5 m – thùng xe che kín làn ngược chiều, bạn cũng nằm trong vùng tài xế xe tải không thấy. Sốt ruột, bạn xi nhan trái rồi lấn ngay sang làn ngược chiều để vượt. Ô tô đang tới chỉ hiện ra khi bạn đã ra giữa đường, ngang hông xe tải – không còn chỗ lùi.":
    "あなたはトラックの後ろ、わずか5 mにぴったりつく。荷台が対向車線を完全に隠し、あなたもトラックの運転者に見えない範囲にいる。待ちきれず左のウインカーを出し、すぐ対向車線に出て追い越す。向かってくる車は、あなたがトラックの横で道路の真ん中に来て初めて現れる。戻る場所はない。",
  "Bạn lùi xa xe tải 20 m và đi lệch về bên trái trong làn của mình để nhìn dọc hông xe tải: thấy ô tô ngược chiều đang tới nên chờ. Ô tô qua hẳn, đường phía trước trống – bạn bấm còi, xi nhan trái, quay đầu quan sát rồi mới vượt. Xe tải giảm tốc, xi nhan phải cho bạn vượt; vượt qua đầu xe tải đủ xa bạn mới xi nhan phải trở về làn.":
    "あなたはトラックから20 m下がり、自分の車線の左寄りを走ってトラックの横を見通す。対向車が来るので待つ。車が通り過ぎて前の道があくと、クラクションを鳴らし、左のウインカーを出し、振り返って確認してから追い越す。トラックは減速し、右のウインカーで先に行かせてくれる。トラックの前を十分に過ぎてから、右のウインカーを出して車線に戻る。",
  "Thân xe tải phía trước che hết tầm nhìn làn đối diện; xe máy vừa lấn làn vượt đã gặp ô tô đi tới. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe tải khi không quan sát được xe đối diện. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "前のトラックの車体が対向車線を完全に隠します。バイクが追い越しに出たとたん、向かってくる車に出会います。危険の仕組みは走行中の車による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「対向車が見えないのにトラックを追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy vượt xe tải, ô tô ngược chiều đi phía sau thân tải.": "トラックを追い越すバイク、トラックの車体の向こうの対向車。",
  "Đường hai chiều không có dải phân cách cứng, xe tải chạy chậm.": "固定の中央分離帯がない対面通行の道で、トラックがゆっくり走っています。",
  "Xe tải lớn cùng chiều; xe máy phía sau muốn vượt; ô tô ở làn đối diện.": "同じ方向の大きなトラック、追い越したい後ろのバイク、対向車線の車。",
  "Giả định: Trung bình; xe tải che dòng ngược chiều ngay khi người lái định vượt. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。バイクの人が追い越そうとしたとき、トラックが対向車の流れを隠します。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển cấm vượt P.125 nếu áp dụng; vạch tim liền/đứt theo hiện trường.":
    "合いそうな標識：適用されるなら追い越し禁止標識P.125。中央線の実線・破線は現場によります。",
  "Thân xe tải che xe ngược chiều; phải bỏ ý định vượt khi không quan sát trọn quãng đường đối diện đủ an toàn. Phương án an toàn đề xuất: Không vượt khi bị thùng xe tải che tầm nhìn; giữ khoảng cách và chỉ vượt ở nơi được phép khi đủ điều kiện an toàn.":
    "トラックの車体が対向車を隠します。対向側の必要な距離が安全に見通せないときは、追い越しをやめます。提案する安全な方法：トラックの荷台に視界を遮られているときは追い越さない。間隔をとり、追い越してよい場所で安全な条件がそろったときだけ追い越す。",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất.":
    "1つの車線の車が止まって歩行者に譲ります。となりの車線のバイクや車からは、止まった車に隠れた歩行者が見えません。",
  "Ô tô dừng nhường ở làn gần che người đi bộ khỏi xe đang chạy ở làn bên cạnh. Người đi bộ thấy một xe dừng nên tưởng mọi làn đều dừng, trong khi xe làn kế bên không thấy họ. Dừng lại ở mép xe đang nhường, nhìn từng làn rồi mới đi tiếp.":
    "手前の車線で止まって譲る車が、となりの車線を走る車から歩行者を隠します。歩行者は1台止まったのを見て、どの車線も止まったと思いますが、となりの車線の車からは見えていません。譲っている車の端で止まり、1車線ずつ見てから進みます。",
  "Thấy xe làn gần đã nhường nên đi ngay qua làn kế bên.": "手前の車線の車が譲ったので、となりの車線もそのまま渡る。",
  "Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "車線ごとに止まって確認する。関係するすべての車線の車がはっきり見え、安全なときだけ渡る。",
  "Bạn chờ ở mép vỉa hè, thấy ô tô làn trong dừng lại trước vạch để nhường nên đi thẳng một mạch qua đầu ô tô. Thân ô tô gầm cao che bạn khỏi người lái xe máy đang chạy ở làn xe máy bên cạnh – và che xe máy khỏi bạn. Bước ra khỏi đầu ô tô là gặp xe máy, không kịp tránh.":
    "あなたは歩道の端で待ち、内側の車線の車が線の前で止まって譲るのを見て、一気に車の前を渡る。車高の高い車体が、横のバイクの車線を走る人からあなたを隠し、あなたからもバイクを隠す。車の前を抜けるとバイクに出会い、よけられない。",
  "Ô tô dừng nhường, bạn đi qua đầu ô tô nhưng dừng lại ở mép thân xe, nhìn sang làn xe máy. Xe máy thấy bạn ló ra nên giảm tốc; bạn chờ xe máy qua hẳn rồi mới đi tiếp sang vỉa hè.":
    "車が止まって譲る。あなたは車の前を通るが、車体の端で止まり、バイクの車線を見る。バイクの人は現れたあなたに気づいて減速する。あなたはバイクが完全に通り過ぎるのを待ってから歩道まで渡る。",
  "Bạn đi trên vạch dành cho người đi bộ nên không sai luật. Khoản dưới đây là trách nhiệm của người đi xe máy: phải quan sát, giảm tốc độ hoặc dừng lại. Dù vậy, bạn vẫn nên dừng nhìn từng làn để tự bảo vệ mình.":
    "あなたは横断歩道を歩いているので、法律に違反していません。下の項はバイクの運転者の責任で、確認し、減速するか止まる必要があります。それでも、自分を守るために止まって車線ごとに確認しましょう。",
  "Khoản này là trách nhiệm của người đi xe máy. Bạn dừng nhìn từng làn là để tự bảo vệ mình.":
    "この項はバイクの運転者の責任です。あなたが止まって車線ごとに見るのは、自分を守るためです。",
  "Ô tô ở một làn dừng nhường người qua vạch; xe máy hoặc ô tô làn kế bên không thấy người đi bộ bị xe dừng che khuất. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe làn gần đã nhường nên đi ngay qua làn kế bên. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "1つの車線の車が止まって歩行者に譲ります。となりの車線のバイクや車からは、止まった車に隠れた歩行者が見えません。危険の仕組みは走行中の車による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「手前の車線の車が譲ったので、となりの車線もそのまま渡る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô/xe máy đi làn kế bên xe đang nhường; người đi bộ qua vạch.": "譲っている車のとなりの車線を走る車やバイク、横断歩道を渡る歩行者。",
  "Đường phố nhiều làn cùng chiều có vạch người đi bộ qua đường.": "同じ方向に複数の車線があり、横断歩道がある通り。",
  "Ô tô ở một làn dừng nhường; người đi bộ phía trước; xe máy làn kế bên tiếp tục chạy.":
    "1つの車線で止まって譲る車、その前の歩行者、走り続けるとなりの車線のバイク。",
  "Giả định: Đông người qua đường vào giờ học, xe trên nhiều làn liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：登下校の時間は渡る人が多く、複数の車線で車が続きます。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.224, I.423a/b và vạch 7.3 nếu bố trí lối qua đường.": "合いそうな標識：横断場所が設けられていれば、W.224、I.423a/b、標示7.3。",
  "Một làn dừng có thể che người đã bước vào vạch; xe làn bên phải giảm tốc/dừng để bảo đảm an toàn, không lách vượt qua vạch. Phương án an toàn đề xuất: Dừng kiểm tra từng làn riêng; chỉ băng qua khi nhìn rõ xe ở toàn bộ các làn liên quan và an toàn.":
    "1つの車線の車が止まると、横断歩道に入った人が隠れることがあります。右の車線の車は安全のために減速・停止し、横断歩道をすり抜けて追い越さないこと。提案する安全な方法：車線ごとに止まって確認する。関係するすべての車線の車がはっきり見え、安全なときだけ渡る。",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn.":
    "バイクが大きなトラックのすぐ後ろにつき、前の視界を遮られています。トラックが向きを変えたとき、障害物や止まった車が見えるのが遅すぎます。",
  "Xe tải lớn phía trước che toàn bộ đoạn đường trước mặt. Khi xe tải tránh sang bên, vật cản hay đoàn xe đang dừng hiện ra quá gần để phanh kịp. Lùi xa khỏi xe tải giúp nhìn được qua bên hông nó và có đủ quãng để dừng mà không phải đánh lái gấp.":
    "前の大きなトラックが、目の前の道をすべて隠しています。トラックがよけると、障害物や止まった車の列が、ブレーキが間に合わない近さに現れます。トラックから離れれば、横から先が見え、急ハンドルなしで止まれる距離もできます。",
  "Bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt.": "トラックのすぐ後ろにつき、前の障害物や車の列が見えない。",
  "Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "確認できる間隔を広げ、減速する。現れたばかりの障害物をよけるために急に追い越さない。",
  "Bạn bám sát đuôi xe tải, khoảng cách chưa tới 1 giây – thùng xe tải che hết đoạn đường phía trước. Xe tải bất ngờ đánh lái lấn trái tránh một ô tô chết máy. Ô tô hỏng đã nháy đèn khẩn cấp và đặt biển cảnh báo phía sau, nhưng bạn bị xe tải che nên không thấy kịp; xe tải vừa dịch sang thì chiếc ô tô hiện ra ngay trước mặt bạn, phanh không kịp.":
    "あなたはトラックのすぐ後ろ、1秒もない間隔で走る。荷台が前の道をすべて隠している。トラックが急に左へハンドルを切り、故障車をよける。故障車はハザードランプをつけ、後ろに警告板を置いているが、トラックに隠れて間に合わない。トラックが横へ動いたとたん、車が目の前に現れ、ブレーキが間に合わない。",
  "Bạn giữ khoảng cách khoảng 2 giây (gần 30 m) sau xe tải. Xe tải tránh sang là bạn thấy ngay ô tô chết máy còn ở xa, đang nháy đèn khẩn cấp, phía sau có biển cảnh báo: giảm tốc còn 15 km/h, xi nhan trái, quay đầu quan sát rồi lách sang nửa trái làn của mình đi qua, sau đó xi nhan phải trở về.":
    "あなたはトラックの後ろ約2秒（30 m近く）の間隔を保つ。トラックがよけると、まだ遠くにある故障車がすぐ見える。ハザードランプがつき、後ろに警告板がある。15 km/hまで落とし、左のウインカーを出し、振り返って確認し、自分の車線の左半分を通り、それから右のウインカーを出して戻る。",
  "Xe máy theo sát xe tải lớn, bị chắn tầm nhìn trước; xe tải chuyển hướng làm lộ vật cản hoặc xe dừng phía trước quá muộn. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: bám sát xe tải khiến không thấy vật cản/đoàn xe trước mặt. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが大きなトラックのすぐ後ろにつき、前の視界を遮られています。トラックが向きを変えたとき、障害物や止まった車が見えるのが遅すぎます。危険の仕組みは走行中の車による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「トラックのすぐ後ろにつき、前の障害物や車の列が見えない」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy bám sát xe tải lớn, không thấy xe dừng/vật cản phía trước.": "大きなトラックのすぐ後ろで、前の止まった車や障害物が見えないバイク。",
  "Đường đô thị hoặc quốc lộ, hai xe chạy cùng chiều nối đuôi.": "市街地の道や国道で、2台が同じ方向に続いて走っています。",
  "Xe tải phía trước; xe máy bám sát; vật cản hay xe dừng đột ngột lộ ra.": "前のトラック、すぐ後ろのバイク、急に現れる障害物や止まった車。",
  "Giả định: Trung bình, tốc độ đều rồi thay đổi đột ngột khi tải tránh vật cản. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。一定の速度から、トラックが障害物をよけると急に変わります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: P.127 và biển cảnh báo vật cản chỉ khi thực địa có; quy tắc khoảng cách mới là trọng tâm.":
    "合いそうな標識：P.127や障害物の警戒標識は現場にあるときだけ。大切なのは車間距離の規則です。",
  "Khoảng bám quá gần cắt mất đường nhìn và cự ly phanh; tạo đủ khoảng cách để tự nhìn thấy mặt đường phía trước. Phương án an toàn đề xuất: Nới khoảng cách quan sát, giảm tốc; không vượt đột ngột để né chướng ngại vừa lộ ra.":
    "近すぎると、視界もブレーキの距離も失います。前の路面が自分で見えるだけの間隔をとります。提案する安全な方法：確認できる間隔を広げ、減速する。現れたばかりの障害物をよけるために急に追い越さない。",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ.":
    "バイクが背の高いバスのすぐ後ろを走り、交差点の信号が見えず、バスが速度を変えたとき反応が遅れます。",
  "Xe buýt cao chạy phía trước che đèn tín hiệu ở giao lộ. Người bám sát phía sau không biết đèn đang đỏ hay xanh, chỉ còn cách đi theo xe buýt. Giảm tốc, giãn khoảng cách để nhìn thấy đèn rồi mới quyết định có vào giao lộ hay không.":
    "前を走る背の高いバスが交差点の信号を隠しています。すぐ後ろの人は赤か青かわからず、バスについて行くしかありません。減速して間隔をあけ、信号が見えてから交差点に入るかどうかを決めます。",
  "Vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu.": "信号がバスに隠れているのに、確認しないまま交差点を通る。",
  "Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "減速し、正しい位置から信号を確認する。進んでよいとわかるまで交差点に入らない。",
  "Xe buýt giảm tốc khi tới ngã tư và qua vạch lúc đèn xanh. Bạn chạy phía sau, không thấy cột đèn nhưng thấy xe buýt vẫn đi nên tưởng còn đèn xanh, cứ chạy đều áp sát đuôi xe: từ khoảng 33 m chỉ còn khoảng 8 m. Thân xe buýt cao che kín cột đèn: đèn đã chuyển vàng mà bạn không biết. Khi cột đèn lộ ra thì đèn vàng sắp hết, bạn chỉ còn cách vạch khoảng 11 m – không dừng kịp – và qua vạch khi đèn đã đỏ, đúng lúc ô tô bên trái được đèn xanh chạy tới.":
    "バスが交差点で減速し、青信号で停止線を越える。後ろのあなたには信号が見えないが、バスが進むのでまだ青だと思い、同じ速さで近づく。約33 mあった間隔は約8 mになる。背の高いバスが信号を完全に隠し、黄色に変わったことに気づかない。信号が見えたときは黄色が終わりかけ、停止線まで約11 mしかない。止まりきれず、赤で停止線を越えたとき、左の車が青信号で走ってくる。",
  "Bạn giữ khoảng cách khoảng 3 giây sau xe buýt và đi lệch về bên phải trong làn nên nhìn thấy cột đèn. Xe buýt qua vạch lúc đèn xanh; đèn chuyển vàng khi bạn còn xa vạch: bạn giảm tốc, dừng trước vạch dừng, chờ hết đèn đỏ. Đèn xanh, bạn quay đầu nhìn hai phía rồi mới đi.":
    "あなたはバスの後ろ約3秒の間隔を保ち、車線の右寄りを走るので信号が見える。バスは青で停止線を越える。まだ線から遠いときに黄色に変わり、あなたは減速して停止線の前で止まり、赤が終わるのを待つ。青になったら左右を見てから進む。",
  "Xe máy đi sát sau xe buýt cao, không nhìn thấy đèn tín hiệu giao lộ và phản ứng muộn khi xe buýt đổi tốc độ. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt qua giao lộ vì đèn tín hiệu bị xe buýt che, chưa quan sát tín hiệu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが背の高いバスのすぐ後ろを走り、交差点の信号が見えず、バスが速度を変えたとき反応が遅れます。危険の仕組みは走行中の車による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「信号がバスに隠れているのに、確認しないまま交差点を通る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy ở sau xe lớn chuyển hướng; ô tô đi từ nhánh khuất.": "向きを変える大型車の後ろのバイク、見えないわき道から来る車。",
  "Nút giao đường chính và đường nhánh có xe lớn vừa đi qua.": "大型車が通ったばかりの、大通りとわき道の交差点。",
  "Xe tải hoặc xe buýt đi trước che khu vực giao lộ; xe máy phía sau; ô tô từ bên cạnh.": "前で交差点を隠すトラックやバス、後ろのバイク、横から来る車。",
  "Giả định: Trung bình, phương tiện nối đuôi qua nút giao. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車が続いて交差点を通ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.205, W.208, R.122 hay đèn tín hiệu tùy tổ chức giao thông cụ thể.":
    "合いそうな標識：具体的な交通の仕組みに応じてW.205、W.208、R.122、または信号機。",
  "Đừng lấy việc xe lớn phía trước đã đi qua làm bằng chứng giao lộ trống; nhìn lại cả hai phía trước khi tự đi qua. Phương án an toàn đề xuất: Giảm tốc và quan sát tín hiệu từ vị trí hợp lệ; không vào giao lộ khi chưa xác định quyền đi.":
    "前の大型車が通ったことを、交差点に車がいない証拠にしないこと。自分が通る前に、もう一度左右を見ます。提案する安全な方法：減速し、正しい位置から信号を確認する。進んでよいとわかるまで交差点に入らない。",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối.":
    "バイクがバスやトラックの後ろから交差点に出ます。曲がっている車の運転者には、最後の瞬間までバイクが見えません。",
  "Xe buýt hoặc xe tải lớn che xe máy khỏi tài xế ô tô đang rẽ, và che ô tô khỏi người đi xe máy. Xe máy vừa lộ ra từ hông xe lớn đã cắt ngay qua đầu ô tô. Giảm tốc khi ra khỏi hông xe lớn, nhìn rõ rồi nhường xe có quyền đi trước.":
    "大きなバスやトラックが、曲がる車の運転者からバイクを隠し、バイクの人からも車を隠します。バイクは大型車の横から出たとたん、車の前を横切ります。大型車の横から出るときは減速し、よく見て、先に進む権利のある車に譲ります。",
  "Cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này.": "大型車の横から出たとたんに、その前を横切る。",
  "Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.": "よく見える位置まで待ち、減速し、優先される側を走る車に譲る。",
  "Xe buýt đi làn ô tô chậm lại rồi dừng ở đầu ngã tư để nhường ô tô ngược chiều đang bật xi nhan rẽ trái. Bạn đi làn xe máy bên phải, thấy xe buýt dừng liền giữ nguyên 30 km/h vượt lên dọc hông xe. Thân xe buýt che kín: tài xế ô tô không thấy bạn, bạn cũng không thấy ô tô đang cắt ngang trước đầu xe buýt. Bạn vừa ló ra khỏi đầu xe buýt thì ô tô đã ở ngay trước mặt.":
    "車の車線のバスが減速し、交差点の入口で止まって、左のウインカーを出した対向車に譲る。右のバイクの車線にいるあなたは、バスが止まったのを見ても30 km/hのまま横を追い越す。バスが完全に遮り、車の運転者にはあなたが見えず、あなたにもバスの前を横切る車が見えない。バスの前から出たとたん、車はもう目の前にいる。",
  "Xe buýt dừng ở đầu ngã tư mà phía trước trống – dấu hiệu đang có xe cắt ngang mà bạn không nhìn thấy. Bạn giảm tốc, dừng ngang đuôi xe buýt, không vượt lên. Ô tô rẽ xong, xe buýt đi tiếp; bạn quay đầu nhìn hai bên đường ngang rồi mới đi.":
    "バスが交差点の入口で止まっているのに、前はあいている。見えない車が横切っているしるしだ。あなたは減速し、追い越さずにバスの後部の横で止まる。車が曲がり終わるとバスが進む。あなたは交わる道の左右を見てから進む。",
  "Xe máy từ phía sau xe buýt hoặc xe tải đi ra giao lộ; tài xế ô tô đang rẽ không nhìn thấy xe máy cho đến phút cuối. Cơ chế nguy hiểm là che khuất do xe đang chạy: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクがバスやトラックの後ろから交差点に出ます。曲がっている車の運転者には、最後の瞬間までバイクが見えません。危険の仕組みは走行中の車による視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「大型車の横から出たとたんに、その前を横切る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy từ sau xe buýt/xe tải xuất hiện trước ô tô đang rẽ.": "バスやトラックの後ろから、曲がる車の前に現れるバイク。",
  "Ngã tư đông xe, ô tô rẽ còn xe buýt hoặc xe tải lớn đang đi ngang.": "混んだ交差点で、バスや大きなトラックが通るとき車が曲がります。",
  "Ô tô chuẩn bị rẽ; xe buýt/xe tải che xe máy cùng chiều phía sau.": "曲がろうとする車、後ろを同じ方向に走るバイクを隠すバスやトラック。",
  "Giả định: Trung bình đến đông, các luồng đan xen tạo che khuất di động. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらいから多め。流れが交わり、動く障害物が視界を遮ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Đèn tín hiệu, vạch hướng rẽ và biển ưu tiên theo hiện trường.":
    "合いそうな標識：信号機、右左折の表示、優先の標識は現場に合わせます。",
  "Không rẽ theo khoảng trống giả phía sau xe lớn; chờ quan sát hết luồng xe máy bị che sau thân phương tiện lớn. Phương án an toàn đề xuất: Đợi vị trí nhìn đủ rõ, giảm tốc và nhường xe đang đi trên phần đường có quyền ưu tiên.":
    "大型車の後ろのにせのすき間に入って曲がらないこと。車体に隠れたバイクの流れをすべて確認するまで待ちます。提案する安全な方法：よく見える位置まで待ち、減速し、優先される側を走る車に譲る。",
  "Xe máy lấn sang trái xe tải trắng trên đường thẳng, trước mặt là ô tô xanh đi ngược chiều.":
    "まっすぐな道でバイクが白いトラックの左へはみ出し、前から青い対向車が来る。",
  "Thùng xe tải che làn đối diện, nên ô tô xanh chỉ lộ ra khi xe máy đã lệch sang bên.":
    "トラックの荷台が対向車線を隠し、バイクがはみ出してから初めて青い車が見える。",
  "Người áo xanh trên vạch sang đường trước ô tô dừng, trong khi xe máy tiếp tục đi ở làn phải.":
    "青い服の人が止まった車の前の横断歩道にいるが、右の車線のバイクは走り続けている。",
  "Ô tô dừng nhường che người đi bộ khỏi tầm nhìn của xe máy ở làn kế bên.": "止まって譲る車が、となりの車線のバイクから歩行者を隠している。",
  "Xe máy tới gần ô tô xám dừng sát mép phải khi xe tải thùng vừa lách sang trái.":
    "箱型トラックが左へよけたとたん、バイクが右端に止まった灰色の車に近づいている。",
  "Xe tải phía trước đã che chiếc ô tô chết máy cho đến khi chuyển sang bên trái.": "前のトラックが左へ動くまで、故障車を隠していた。",
  "Xe máy đi sát phía sau xe buýt vàng qua giao lộ, cạnh cột đèn đỏ bên phải.": "バイクが黄色いバスのすぐ後ろについて交差点を通り、右に赤信号がある。",
  "Thân xe buýt che cụm đèn phía trước theo hướng xe máy đang đi.": "バスの車体が、バイクの進む方向の信号を隠している。",
  "Xe máy đỏ đi sát hông phải xe buýt vàng khi ô tô màu cam rẽ cắt ngang ở đầu xe buýt.":
    "赤いバイクが黄色いバスの右側すぐ横を走り、オレンジの車がバスの前を横切って曲がっている。",
  "Xe buýt che xe máy khỏi tầm nhìn của tài xế ô tô đang rẽ trái.": "バスが、左折する車の運転者からバイクを隠している。",
};
export default dict;
