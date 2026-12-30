// Từ điển Thoát Điểm Mù – nhóm 20 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ. Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên người đi xe máy không thấy tàu đang tới.":
    "赤いランプが点滅し、警報音が鳴り、遮断機が下りています。踏切のすぐ横に建つ家が線路の先を隠すので、バイクの人には近づく列車が見えません。",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt nên không thấy tàu không có nghĩa là không có tàu. Đèn đỏ nhấp nháy, chuông kêu, cần chắn bắt đầu hạ là báo tàu sắp tới, mà tàu không thể dừng nhanh như xe. Dừng trước vạch, chờ tàu qua, đèn tắt và cần chắn mở hẳn mới đi.":
    "踏切のすぐ横に建つ家が線路の先を隠すので、列車が見えないからといって、来ていないとは限りません。赤いランプの点滅、警報音、下り始めた遮断機は、列車がもうすぐ来る合図で、列車は車のようにすぐには止まれません。停止線の前で止まり、列車が過ぎ、ランプが消え、遮断機が完全に開いてから進みます。",
  "Thấy đèn đỏ nhấp nháy, cần chắn đang hạ mà vẫn cố lách qua.": "赤いランプが点滅し、遮断機が下りているのに、無理に抜けようとする。",
  "Dừng trước vạch ngay khi đèn đỏ nhấp nháy, chuông kêu; theo hiệu lệnh của người gác chắn; tàu qua hết, cần chắn mở hẳn, nhìn hai phía rồi mới đi.":
    "赤いランプが点滅し、警報音が鳴ったらすぐ停止線の前で止まる。踏切警手の合図に従う。列車が全部通り、遮断機が完全に開き、左右を見てから進む。",
  "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ xuống. Nhà hai bên che kín đường ray, bạn không thấy tàu nên tăng tốc lách qua dưới cần chắn. Người gác chắn chạy ra dang tay chặn, bạn phanh gấp và dừng ngay trước đường ray. Vừa dừng thì đoàn tàu lao qua. Không có người gác ngăn lại thì bạn đã bị tàu tông. Nhiều đường ngang dùng cần chắn tự động, không có ai ra ngăn.":
    "赤いランプが点滅し、警報音が鳴り、遮断機が下りている。両側の家が線路を完全に隠し、列車が見えないあなたは加速して遮断機の下を抜けようとする。踏切警手が走り出て両手を広げて止め、あなたは急ブレーキをかけ、線路のすぐ前で止まる。止まったとたん、列車が走り抜ける。警手が止めなければ、列車にはねられていた。自動の遮断機だけで、止めてくれる人がいない踏切も多い。",
  "Đèn đỏ vừa nhấp nháy, chuông vừa kêu là bạn giảm tốc và dừng hẳn trước vạch, dù chưa thấy tàu vì nhà che khuất. Cần chắn hạ xuống, người gác giơ cờ đỏ, đoàn tàu chạy qua. Khi tàu qua hết, đèn tắt, cần chắn mở hẳn, bạn nhìn cả hai phía rồi mới đi.":
    "赤いランプが点滅し、警報音が鳴り始めたとき、家で列車がまだ見えなくても、あなたは減速して停止線の前で完全に止まる。遮断機が下り、警手が赤い旗を上げ、列車が通る。列車が全部過ぎ、ランプが消え、遮断機が完全に開いたら、左右を見てから進む。",
  "Nhà xây sát đường ngang che hướng nhìn dọc đường sắt; người đi xe máy chỉ thấy đoàn tàu khi đã tiến rất gần đường ray. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: qua đường ngang không rào chắn dù nhà che hướng tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "踏切のすぐ横に建つ家が、線路の先を隠します。バイクの人は線路のとても近くまで来て初めて列車に気づきます。危険のしくみは踏切の視界の遮りで、道を使う人は衝突する地点に来るまで、前の対象や空間を十分に認識できません。防ぎたい間違い：家が列車の来る方向を隠しているのに、遮断機のない踏切を渡る。気づくのが遅れると、確認し、譲り、止まる時間が短くなります。",
  "Xe máy/xe đạp điện qua đường ngang, tàu hỏa bị nhà cửa che.": "踏切を渡るバイクや電動自転車、家に隠れた列車。",
  "Đường khu dân cư cắt ngang đường sắt, có người gác, đèn, chuông và cần chắn; nhà xây sát hai bên.":
    "線路と交差する住宅地の道で、踏切警手、ランプ、警報音、遮断機があり、両側に家が迫っています。",
  "Xe máy tới đường ngang; đoàn tàu đang tới; người gác chắn; nhà che dọc đường ray.": "踏切に来るバイク、近づく列車、踏切警手、線路沿いを隠す家。",
  "Giả định: Ít phương tiện đường bộ nhưng tàu chạy có lịch riêng, không thể dựa vào đường vắng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：道路の車は少ないが、列車には別の時刻があり、道がすいていることは頼りになりません。これは学習用に提案した場面で、事故の統計ではありません。",
  "Biển W.210 “Giao nhau với đường sắt có rào chắn”, đèn đỏ nhấp nháy, chuông báo, cần chắn, vạch dừng xe.":
    "W.210「遮断機のある踏切」の標識、点滅する赤いランプ、警報音、遮断機、停止線。",
  "Đường ngang có nơi do người gác đóng chắn, có nơi chắn tự động hạ. Nơi nào cũng vậy: đèn nháy, chuông kêu hoặc chắn đang hạ là phải dừng trước vạch, không cố lách qua.":
    "踏切には警手が閉める所も、自動で遮断機が下りる所もあります。どこでも同じです。ランプの点滅、警報音、下りる遮断機があれば停止線の前で止まり、無理に抜けないこと。",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí.":
    "前で列車を待って止まるトラックのため、後ろのバイクからは踏切の警報ランプや遮断機が見えにくく、間違った位置まで進むおそれがあります。",
  "Xe tải chờ tàu phía trước che đèn báo và chắn của đường ngang. Người đi xe máy phía sau không biết tín hiệu đang báo gì nên dễ tiến lên theo xe khác. Giữ khoảng cách để thấy đèn và vạch dừng, chỉ đi khi đã tự xác nhận đường ngang an toàn.":
    "前で列車を待つトラックが、踏切の警報ランプと遮断機を隠します。後ろのバイクの人は信号が何を示すかわからず、ほかの車について進みやすくなります。ランプと停止線が見える間隔をとり、自分で踏切が安全だと確かめてから進みます。",
  "Đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo.": "警報ランプが見えないのに、トラックについて踏切を渡る。",
  "Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "信号と停止線が見える間隔をとり、踏切が安全だと確かめるまで前の車について行かない。",
  "Xe tải phía trước đang dừng, bạn không hiểu vì sao và sốt ruột. Thân xe tải che mất đèn đỏ đang nhấp nháy, cần chắn tự động đã hạ và cả phía tàu tới. Bạn vòng lên bên trái xe tải, đè lên vạch liền rồi lách qua đầu cần chắn. Qua khỏi đầu xe tải mới thấy tàu thì đã quá gần.":
    "前のトラックが止まっていて、あなたは理由がわからず待ちきれない。車体が点滅する赤いランプ、下りた自動遮断機、列車が来る方向を隠している。あなたはトラックの左へ回り、実線を踏んで遮断機の端を抜ける。トラックの前部を過ぎて初めて列車が見え、もう近すぎる。",
  "Xe tải dừng thì bạn cũng dừng, cách đuôi xe khoảng 7 mét và đứng chếch sang phải để nhìn thấy đèn báo. Đèn đỏ còn nhấp nháy, bạn đứng yên chờ. Tàu qua hết, đèn tắt, cần chắn mở, xe tải đi trước. Bạn lên tới vạch, tự nhìn hai phía rồi mới qua, không đi theo đuôi xe tải.":
    "トラックが止まると、あなたも後部から約7メートル後ろで、警報ランプが見えるように少し右に寄って止まる。赤いランプが点滅する間は動かず待つ。列車が全部過ぎ、ランプが消えて遮断機が開くと、トラックが先に進む。あなたは停止線まで出て、自分で左右を見てから渡り、トラックの後ろについて行くだけにはしない。",
  "Khoản 1 Điều 24 áp dụng khi đèn đỏ còn nhấp nháy, chuông kêu hoặc chắn chưa mở xong. Khi đèn đã tắt vẫn nên tự nhìn hai phía.":
    "第24条第1項は、赤いランプの点滅や警報音が続くとき、または遮断機がまだ開ききっていないときに適用されます。ランプが消えたあとも、自分で左右を見るべきです。",
  "Xe tải dừng chờ tàu ở phía trước khiến xe máy phía sau khó nhìn thấy đèn báo hoặc chắn đường ngang, có nguy cơ tiến lên sai vị trí. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi theo xe tải qua đường ngang mà không thấy đèn cảnh báo. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "前で列車を待って止まるトラックのため、後ろのバイクからは踏切の警報ランプや遮断機が見えにくく、間違った位置まで進むおそれがあります。危険の仕組みは踏切での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「警報ランプが見えないのに、トラックについて踏切を渡る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy phía sau xe tải chờ đường ngang, đèn/chắn bị thân tải che.": "踏切を待つトラックの後ろのバイク。ランプや遮断機がトラックに隠れています。",
  "Đường ngang có tín hiệu, hàng xe chờ nhiều phương tiện.": "信号のある踏切で、多くの車が列になって待っています。",
  "Xe tải đỗ trước vạch; xe máy phía sau; đèn báo, cần chắn và tàu.": "停止線の前に止まるトラック、後ろのバイク、警報ランプ、遮断機、列車。",
  "Giả định: Hàng chờ đông đúng giờ tàu tới; xe máy dễ tìm khe vượt lên. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：列車が来る時刻は待つ車で混む。バイクは前へ出るすき間を探しがちです。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.210/W.211 tùy dạng đường ngang, tín hiệu đèn và chắn thực tế.":
    "合いそうな標識：踏切の種類に応じてW.210/W.211、実際のランプと遮断機。",
  "Không vượt qua hàng xe chờ hoặc đi qua khi không nhìn thấy tín hiệu; đứng đúng vị trí chờ đến khi có hiệu lệnh cho phép. Phương án an toàn đề xuất: Giữ khoảng cách để thấy tín hiệu và vạch dừng, không đi theo xe trước khi chưa xác nhận đường ngang an toàn.":
    "信号が見えないときに、待つ列を追い越したり渡ったりしないこと。通ってよいと示されるまで正しい位置で待ちます。提案する安全な方法：信号と停止線が見える間隔をとり、踏切が安全だと確かめるまで前の車について行かない。",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên.":
    "踏切の近くに止まった車やバスが、わき道から近づく車両から、線路を渡る歩行者を隠します。",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua ray, đối với xe tới từ đường bên. Đi sát xe lớn thì gặp người đi bộ ở khoảng cách rất gần. Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ.":
    "踏切の近くに止まった車やバスが、わき道から来る車両から、線路を渡る歩行者を隠します。大型車のすぐ横を通ると、とても近い距離で歩行者に出会います。減速し、追い越さず、停止線の前で止まり、歩行者に譲ります。",
  "Đi sát xe lớn che người đi bộ tại khu vực ray tàu.": "線路の場所で歩行者を隠す大型車のすぐ横を走る。",
  "Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "減速し、追い越さず、停止線で止まり、正しく渡る歩行者に譲る。踏切の信号を確認する。",
  "Bạn từ đường bên rẽ phải vào đường có đường sắt cắt ngang. Xe buýt đang dừng trước vạch, bạn tưởng xe đậu nên vượt sát bên trái, đè lên vạch liền. Thân xe buýt che người đi bộ đang qua đường ngay trước đầu xe. Bạn vừa lên tới đầu xe buýt thì người đó bước ra, phanh không kịp.":
    "あなたはわき道から右折し、線路が横切る道に入る。バスが停止線の前で止まっているのに、駐車だと思い、実線を踏んで左側ぎりぎりを追い越す。バスの車体が、すぐ前を渡っている歩行者を隠している。バスの前部に並んだとたんその人が出てきて、ブレーキが間に合わない。",
  "Thấy xe buýt dừng trước đường ray, bạn dừng lại phía sau, không vượt. Người đi bộ qua hết, xe buýt đi rồi bạn mới lên tới vạch dừng. Đèn báo tắt, cần chắn đang mở nhưng bạn vẫn dừng hẳn, nhìn cả hai phía đường ray, không có tàu và không có người qua đường mới đi tiếp.":
    "線路の前で止まるバスを見て、あなたは後ろで止まり、追い越さない。歩行者が渡りきり、バスが行ってから停止線まで進む。警報ランプは消え、遮断機は開いているが、あなたはもう一度完全に止まり、線路の左右を見て、列車も渡る人もいないとわかってから進む。",
  "Ô tô hoặc xe buýt đỗ gần đường ngang che người đi bộ đang bước qua vạch ray đối với các phương tiện tiếp cận từ đường bên. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đi sát xe lớn che người đi bộ tại khu vực ray tàu. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "踏切の近くに止まった車やバスが、わき道から近づく車両から、線路を渡る歩行者を隠します。危険の仕組みは踏切での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「線路の場所で歩行者を隠す大型車のすぐ横を走る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy/ô tô đi gần ray, người đi bộ bị ô tô đỗ che.": "線路の近くを走るバイクや車、止まった車に隠れた歩行者。",
  "Đường khu dân cư cắt ngang đường sắt có rào chắn, có xe lớn dừng gần lối qua.":
    "線路と交差する住宅地の道で、遮断機があり、通り道の近くに大型車が止まっています。",
  "Ô tô/xe buýt đứng gần đường ray; người đi bộ; xe máy đi ngang.": "線路の近くに止まる車やバス、歩行者、通り過ぎるバイク。",
  "Giả định: Trung bình tại khu dân cư có đường ray cắt qua. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：線路が横切る住宅地では中くらい。これは学習用に提案した場面で、事故の統計ではありません。",
  "Cả người đi bộ và xe đường bộ cần quan sát từ vị trí trống, không đi sát đầu hoặc đuôi xe lớn ở lối qua ray. Phương án an toàn đề xuất: Giảm tốc, không vượt, dừng đúng vạch và nhường người đi bộ hợp lệ; quan sát tín hiệu đường ngang.":
    "歩行者も道路の車も、あいた位置から見る必要があります。線路の通り道で、大型車の前部や後部のすぐ近くを通らないこと。提案する安全な方法：減速し、追い越さず、停止線で止まり、正しく渡る歩行者に譲る。踏切の信号を確認する。",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn.":
    "線路が何本もある踏切で、通り過ぎたばかりの列車が、反対方向から来る別の列車を隠します。渡る人はもう安全だと思うことがあります。",
  "Ở đường ngang nhiều ray, đoàn tàu thứ nhất che đoàn tàu thứ hai đang chạy ngược hướng trên ray bên cạnh. Tàu thứ nhất vừa qua, đường trông như trống trong khi tàu thứ hai sắp tới. Tiếp tục đứng chờ, nhìn lại tất cả các ray và chỉ qua khi tín hiệu cho phép.":
    "線路が何本もある踏切で、最初の列車が隣の線路を反対方向へ走る2本目を隠します。最初の列車が過ぎた直後、道はあいたように見えても、2本目がもうすぐ来ます。待ち続け、すべての線路を見直し、信号が許したときだけ渡ります。",
  "Vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai.": "1本目の列車が過ぎたらすぐ、2本目の線路を渡る。",
  "Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "止まったまま、すべての線路を見る。踏切全体が安全で、信号が許したときだけ進む。",
  "Đường ngang có hai đường ray, cần chắn đang đóng, đèn đỏ còn nhấp nháy. Đuôi tàu thứ nhất vừa đi qua là bạn chạy vội sang. Đoàn tàu đó vẫn đang che đường ray phía bên kia. Khi nó dạt ra thì tàu thứ hai chạy ngược chiều đã tới ngay trước mặt.":
    "線路が2本ある踏切で、遮断機は閉じ、赤いランプがまだ点滅している。1本目の列車の後部が過ぎたとたん、あなたは急いで渡る。その列車はまだ向こうの線路を隠している。列車がよけたとき、反対方向から来た2本目がもう目の前にいる。",
  "Tàu thứ nhất qua rồi nhưng đèn đỏ còn nhấp nháy, cần chắn chưa mở, nên bạn vẫn đứng sau vạch. Quả nhiên còn tàu thứ hai chạy trên đường ray bên kia. Khi cả hai tàu đã qua, đèn tắt và cần chắn mở, bạn nhìn hai phía cả hai đường ray rồi mới đi bộ sang.":
    "1本目の列車は過ぎたが、赤いランプはまだ点滅し、遮断機も開かないので、あなたは停止線の後ろにいる。やはり向こうの線路に2本目の列車が来る。2本とも過ぎ、ランプが消えて遮断機が開いたら、両方の線路の左右を見てから歩いて渡る。",
  "Tại đường ngang có nhiều đường ray, một đoàn tàu đi qua vừa hết che khuất tàu khác đi từ hướng ngược lại; người qua đường có thể tưởng đã an toàn. Cơ chế nguy hiểm là khuất tầm nhìn đường ngang: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: vừa thấy tàu thứ nhất đi qua liền băng qua ray thứ hai. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "線路が何本もある踏切で、通り過ぎたばかりの列車が、反対方向から来る別の列車を隠します。渡る人はもう安全だと思うことがあります。危険の仕組みは踏切での見通しの悪さです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「1本目の列車が過ぎたらすぐ、2本目の線路を渡る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Người đi bộ/xe máy qua đường ngang nhiều đường ray gặp tàu thứ hai.": "線路が何本もある踏切で、2本目の列車に出会う歩行者やバイク。",
  "Đường ngang có từ hai tuyến ray hoạt động, tầm nhìn bị đoàn tàu vừa đi qua.": "使われている線路が2本以上ある踏切で、通ったばかりの列車が視界を遮ります。",
  "Đoàn tàu thứ nhất vừa qua; tàu thứ hai từ hướng khác; người muốn qua.": "過ぎたばかりの1本目の列車、別の方向から来る2本目、渡りたい人。",
  "Giả định: Không phụ thuộc mật độ đường bộ; tàu thứ hai có thể xuất hiện ngay sau tàu trước. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：道路の車の量には関係ありません。前の列車のすぐあとに2本目が現れることがあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Đèn, chuông, cần chắn và biển đường ngang nhiều đường ray theo hiện trường.":
    "合いそうな標識：現場に応じた、ランプ、警報音、遮断機、複数の線路がある踏切の標識。",
  "Thấy tàu thứ nhất đã khuất không có nghĩa được qua; chỉ qua khi tín hiệu cho phép và bảo đảm tất cả đường ray đều an toàn. Phương án an toàn đề xuất: Tiếp tục dừng và quan sát cả các đường ray; chỉ đi khi toàn bộ đường ngang đã an toàn và tín hiệu cho phép.":
    "1本目の列車が見えなくなっても、渡ってよいわけではありません。信号が許し、すべての線路が安全だと確かめてから渡ります。提案する安全な方法：止まったまま、すべての線路を見る。踏切全体が安全で、信号が許したときだけ進む。",
  "Người gác chắn áo xanh dang tay cầm cờ đỏ chặn xe máy trước đường ray, đèn đỏ sáng, cần chắn đang hạ, tàu xanh sắp tới.":
    "青い服の踏切警手が両手を広げて赤い旗を持ち、線路の前でバイクを止める。赤いランプがつき、遮断機が下り、青い列車がもうすぐ来る。",
  "Lách qua lúc cần chắn đang hạ, người gác phải chạy ra ngăn khi tàu đã tới gần.": "遮断機が下りる間に抜けようとし、列車が近づくなか、警手が走り出て止める。",
  "Tàu hỏa đỏ tới đường ngang từ phía xe tải đang dừng chờ, xe máy đã lên gần thanh chắn.":
    "赤い列車が、止まって待つトラックの側から踏切に来て、バイクは遮断機の近くまで進んでいる。",
  "Xe tải dừng che hướng tàu đỏ đang tiến đến.": "止まったトラックが、近づく赤い列車の方向を隠している。",
  "Từ tay lái thấy người đi bộ vừa lộ ra cạnh đầu xe buýt vàng trên vạch trắng, trước cần chắn đường sắt đang mở.":
    "ハンドル越しに、開いている踏切の遮断機の手前の白い線の上、黄色いバスの前部の横に歩行者が現れたのが見える。",
  "Người đi bộ xuất hiện từ trước đầu xe buýt vàng.": "黄色いバスの前部から歩行者が現れる。",
  "Người đi bộ đứng ở lối qua hai đường ray khi đầu máy đỏ thứ hai ló ra bên cạnh đoàn tàu trắng xanh.":
    "2本の線路の通り道に歩行者が立ち、白と青の列車の横から2本目の赤い機関車が現れる。",
  "Đoàn tàu trắng xanh vừa qua, đầu máy đỏ xuất hiện trên đường ray bên cạnh.": "白と青の列車が過ぎたばかりで、隣の線路に赤い機関車が現れる。",
};
export default dict;
