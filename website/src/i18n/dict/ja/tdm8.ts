// Từ điển Thoát Điểm Mù – nhóm 8 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua.":
    "山の斜面が視界を遮る峠道の急カーブ。対向車は、カーブの頂点近くに来て初めて見えます。",
  "Sườn núi ở phía trong khúc cua che xe ngược chiều cho đến khi hai xe đã vào gần đỉnh cua. Đi nhanh hoặc cắt cua sang làn ngược thì không còn đủ quãng để dừng hay tránh. Giảm tốc trước cua và đi sát phần đường của mình thì khi gặp xe vẫn còn chỗ và thời gian.":
    "カーブの内側の斜面が、2台が頂点近くに入るまで対向車を隠します。速く走ったり対向車線へカーブを切りこんだりすると、止まったりよけたりする距離が残りません。カーブの前で減速し、自分の側を走れば、車に出会っても場所と時間があります。",
  "Ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược.": "峠のカーブを高い速度で曲がる、またはカーブを切って対向側へ入る。",
  "Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "カーブの前で減速し、自分の側を走り、見える範囲に合わせて確認し、対向車に出会ったら止まれるようにする。",
  "Khúc cua tay áo ôm quanh mỏm núi, vạch tim liền. Bạn vào cua 40 km/h, ôm cua cắt góc lấn hẳn sang làn bên kia. Mỏm núi che ô tô đang đi lên ở làn sát vách – tới khi thấy nhau thì cả hai đã ở giữa cua, không còn quãng để dừng.":
    "岩の出っ張りを回るヘアピンカーブで、中央線は実線。あなたは40 km/hでカーブに入り、切りこんで反対の車線に完全にはみ出す。岩が、岩壁側の車線を上がってくる車を隠している。おたがいに気づいたときは2台ともカーブの真ん中で、止まる距離がない。",
  "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 25 km/h trước khi vào cua, bấm còi báo hiệu và giữ phần đường bên phải. Ô tô hiện ra sau mỏm núi nhưng hai xe đi đúng làn của mình nên qua nhau an toàn.":
    "危険なカーブの標識を見たあなたは、カーブに入る前に約25 km/hまで落とし、クラクションで知らせて右側を保つ。岩の向こうから車が現れるが、2台とも自分の車線にいるので安全にすれ違う。",
  "Khúc cua gấp trên đường đèo có sườn núi chắn tầm nhìn; xe ngược chiều chỉ xuất hiện khi vào gần đỉnh cua. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "山の斜面が視界を遮る峠道の急カーブ。対向車は、カーブの頂点近くに来て初めて見えます。危険の仕組みは地形による見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「峠のカーブを高い速度で曲がる、またはカーブを切って対向側へ入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy, ô tô và xe khách đi ngược chiều tại cua đèo khuất.": "見通しの悪い峠のカーブで、反対方向に走るバイク、車、長距離バス。",
  "Đường đèo hai chiều, sườn núi sát mép trong cua gấp.": "対面通行の峠道で、急カーブの内側すぐ横が山の斜面です。",
  "Hai xe ngược chiều; vách núi chắn đường nhìn; có thể có xe tải đi trong cua.": "反対方向の2台、視界を遮る岩壁。カーブの中にトラックがいることもあります。",
  "Giả định: Lưu lượng thấp đến trung bình nhưng tốc độ không phù hợp vẫn nguy hiểm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：交通量は少ないから中くらいですが、合わない速度はやはり危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.201a/b hoặc W.202 tại cua nguy hiểm; W.223a/b khi đường sát vách núi thực tế.":
    "合いそうな標識：危険なカーブではW.201a/bまたはW.202。実際に岩壁沿いの道ならW.223a/b。",
  "Không vượt ở cua khuất; bám đúng phần đường, giảm tốc trước cua chứ không chờ tới khi đã gặp xe. Phương án an toàn đề xuất: Giảm tốc trước cua, đi đúng phần đường, quan sát theo tầm nhìn hiện có và sẵn sàng dừng khi gặp xe đối diện.":
    "見通しの悪いカーブで追い越さないこと。自分の側を守り、車に出会ってからではなく、カーブの前で減速します。提案する安全な方法：カーブの前で減速し、自分の側を走り、見える範囲に合わせて確認し、対向車に出会ったら止まれるようにする。",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện.":
    "バイクが橋の頂上のすぐ手前で追い越します。坂が、反対側から上がってくる車をすべて隠しています。",
  "Đỉnh dốc cầu che toàn bộ xe đang lên từ phía bên kia. Vượt ở đó là lấn sang làn ngược chiều mà không thể thấy ai đang tới, và xe kia cũng không thấy mình. Giữ sau xe trước qua hết đỉnh dốc, đến đoạn nhìn rõ mới tính chuyện vượt.":
    "橋の頂上が、向こう側から上がってくる車をすべて隠します。そこで追い越すと、だれが来るか見えないまま対向車線に入ることになり、相手からもあなたが見えません。前の車の後ろで頂上を越え、よく見える区間に来てから追い越しを考えます。",
  "Vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều.": "対向車が見えないのに、橋の頂上の近くで追い越す。",
  "Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "見通しの限られた坂の頂上で追い越さない。減速し、条件のそろう区間まで前の車の後ろにいる。",
  "Bạn bám sát đuôi xe tải chở nặng leo dốc cầu chỉ 25 km/h – lọt vào vùng mù phía sau, tài xế xe tải không thấy bạn. Sốt ruột, bạn xi nhan trái rồi lấn qua vạch liền để vượt ngay khi lên dốc. Đỉnh cầu che ô tô đang lên từ phía bên kia – khi hai bên thấy nhau thì đã quá gần, không kịp dừng.":
    "重い荷物を積んで橋の坂を25 km/hで上がるトラックのすぐ後ろに、あなたはついている。後ろの死角なので、トラックの運転者からは見えない。待ちきれず、左のウインカーを出し、上り坂のうちに実線を越えて追い越す。橋の頂上が反対側から上がる車を隠し、おたがいに見えたときは近すぎて止まれない。",
  "Đỉnh dốc cầu che phía bên kia, vạch tim liền: bạn giữ khoảng cách sau xe tải qua hết cầu (ô tô bên kia đi qua đúng lúc đó). Tới đoạn đường thẳng vạch đứt, nhìn rõ không có xe ngược chiều, bạn bấm còi, xi nhan trái, vượt rồi xi nhan phải trở về làn.":
    "橋の頂上が向こう側を隠し、中央線は実線。あなたは間隔をとってトラックの後ろで橋を渡りきる（ちょうどそのとき向こうの車が通る）。破線の直線まで来て対向車がいないことを確かめ、クラクションを鳴らし、左のウインカーを出して追い越し、右のウインカーを出して車線に戻る。",
  "Xe máy vượt xe ngay trước đỉnh cầu; phần dốc che toàn bộ phương tiện đang lên từ phía đối diện. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが橋の頂上のすぐ手前で追い越します。坂が、反対側から上がってくる車をすべて隠しています。危険の仕組みは地形による見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「対向車が見えないのに、橋の頂上の近くで追い越す」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy vượt ô tô gần đỉnh cầu, xe ngược chiều bị dốc che.": "橋の頂上の近くで車を追い越すバイク、坂に隠れた対向車。",
  "Cầu có độ dốc hai phía và đỉnh lồi giới hạn tầm nhìn xa.": "両側に坂があり、盛り上がった頂上が遠くの視界を限る橋。",
  "Xe máy định vượt; ô tô cùng chiều phía trước; ô tô ngược chiều lên từ dốc bên kia.":
    "追い越そうとするバイク、前を同じ方向に走る車、向こうの坂を上がる対向車。",
  "Giả định: Ít xe vẫn có nguy cơ vì xe đối diện xuất hiện đột ngột sau đỉnh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車が少なくても、対向車が頂上の向こうから急に現れるので危険があります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.212 nếu cầu hẹp; biển cảnh báo dốc nếu phù hợp; không mặc định cầu nào cũng có.":
    "合いそうな標識：狭い橋ならW.212、合えば坂の警戒標識。どの橋にもあると決めつけないこと。",
  "Đỉnh cầu làm mất tầm nhìn dọc theo chiều đường; không vượt xe khi chưa nhìn hết phần đường đối diện sau đỉnh. Phương án an toàn đề xuất: Không vượt tại đỉnh dốc tầm nhìn hạn chế; giảm tốc, giữ sau xe trước đến đoạn đường đủ điều kiện.":
    "橋の頂上で、道に沿った視界が切れます。頂上の先の対向側が全部見えるまで追い越さないこと。提案する安全な方法：見通しの限られた坂の頂上で追い越さない。減速し、条件のそろう区間まで前の車の後ろにいる。",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu.":
    "バイクが橋の下で曲がったり合流したりするとき、橋脚などの構造物が確認する方向を遮ります。",
  "Trụ cầu to che hướng nhìn của người đang rẽ hoặc nhập dòng dưới gầm cầu. Xe chạy trên hướng ưu tiên bị trụ che cho đến lúc rất gần, và cũng không thấy xe máy. Giảm tốc, dịch ra chỗ nhìn được qua trụ rồi nhường xe ưu tiên trước khi rẽ.":
    "太い橋脚が、橋の下で曲がったり合流したりする人の視界を遮ります。優先の方向を走る車は近くに来るまで橋脚に隠れ、その車からもバイクが見えません。減速し、橋脚の先が見える所へ動き、曲がる前に優先の車に譲ります。",
  "Rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác.": "ほかの車を確認せずに、橋脚の後ろから横切って曲がる。",
  "Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "減速し、橋脚に隠れない位置で見えやすくし、曲がる前に優先の方向の車に譲る。",
  "Bạn ra từ đường nhánh dưới gầm cầu vượt, muốn rẽ trái. Dừng ở vạch, nhìn bên trái trống, bạn băng qua nửa đường bên này rồi rẽ luôn qua khe dải phân cách – hàng trụ cầu và bồn cây che kín chiều xe bên kia. Ô tô đang tới ở làn trong chỉ hiện ra khi bạn đã ra giữa làn.":
    "あなたは高架橋の下のわき道から出て左折したい。停止線で止まり、左がすいているのを見て手前の半分を渡り、そのまま中央分離帯の切れ目を曲がる。並ぶ橋脚と植えこみが反対方向を完全に隠している。内側の車線を来る車は、あなたが車線の真ん中に出てから初めて現れる。",
  "Qua nửa đường bên này, bạn dừng hẳn ở mép khe dải phân cách (đầu xe chưa ra làn), nhìn qua khe giữa các trụ cầu sang chiều bên kia. Thấy ô tô đang tới, bạn nhường cho ô tô qua hẳn rồi mới rẽ trái vào làn ngoài.":
    "手前の半分を渡ったあと、あなたは中央分離帯の切れ目の端で完全に止まる（車体の前はまだ車線に出ていない）。橋脚の間から反対方向を見る。車が来るのに気づき、完全に通り過ぎるまで譲ってから、外側の車線へ左折する。",
  "Trụ cầu hoặc kết cấu hạ tầng chắn hướng quan sát khi xe máy rẽ hoặc nhập dòng xe dưới gầm cầu. Cơ chế nguy hiểm là tầm nhìn hạn chế do địa hình: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: rẽ ngang phía sau trụ cầu mà chưa kiểm tra phương tiện khác. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "バイクが橋の下で曲がったり合流したりするとき、橋脚などの構造物が確認する方向を遮ります。危険の仕組みは地形による見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「ほかの車を確認せずに、橋脚の後ろから横切って曲がる」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy rẽ/nhập dòng dưới cầu, ô tô đi ngang bị trụ cầu che.": "橋の下で曲がる・合流するバイク、橋脚に隠れて横切る車。",
  "Đường gom bên dưới cầu vượt có trụ cầu lớn sát khu vực rẽ.": "高架橋の下の側道で、曲がる場所のすぐ横に太い橋脚があります。",
  "Xe máy từ nhánh rẽ; ô tô đi trên đường gom; trụ bê tông chắn tầm nhìn.": "わき道から来るバイク、側道を走る車、視界を遮るコンクリートの橋脚。",
  "Giả định: Trung bình, xe nối nhau qua nút giao nhiều nhánh. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。枝分かれの多い交差点を車が次々と通ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển chỉ hướng làn, W.205/W.208 tùy phân cấp giao lộ; vạch dừng nếu có.":
    "合いそうな標識：車線の方向の標識。交差点の優先関係によりW.205/W.208。あれば停止線。",
  "Trụ cầu là vật che cố định rất rộng; dừng tại vị trí nhìn được dòng xe nhưng không lấn vào dòng đang chạy. Phương án an toàn đề xuất: Giảm tốc, tăng khả năng quan sát khỏi vùng trụ che, nhường xe đi theo hướng ưu tiên trước khi rẽ.":
    "橋脚はとても幅の広い固定の障害物です。流れに入らず、車の流れが見える位置で止まります。提案する安全な方法：減速し、橋脚に隠れない位置で見えやすくし、曲がる前に優先の方向の車に譲る。",
  "Xe máy vào khúc cua sát vách núi, đối diện ô tô xanh vừa ló ra bên kia mỏm đá.":
    "岩壁のすぐ横のカーブに入るバイクと、岩の向こうから現れたばかりの青い車が向き合っている。",
  "Mỏm núi che ô tô ngược chiều cho tới khi cả hai xe đã vào khúc cua.": "2台ともカーブに入るまで、岩が対向車を隠している。",
  "Xe máy vượt bên trái xe tải gần đỉnh cầu, đối diện ô tô xanh vừa hiện ra ở dốc bên kia.":
    "バイクが橋の頂上の近くでトラックを左から追い越し、向こうの坂に現れたばかりの青い車と向き合っている。",
  "Đỉnh dốc che xe từ phía đối diện cho tới khi xe máy đã lấn sang để vượt.": "バイクが追い越しのためにはみ出すまで、坂の頂上が反対側の車を隠している。",
  "Xe máy rẽ dưới gầm cầu khi ô tô cam xuất hiện cạnh một trụ cầu xám lớn.": "バイクが橋の下で曲がるとき、灰色の太い橋脚の横にオレンジの車が現れる。",
  "Trụ cầu che ô tô đang tới cho đến khi xe máy đã bắt đầu rẽ.": "バイクが曲がり始めるまで、橋脚が近づく車を隠している。",
};
export default dict;
