// Từ điển Thoát Điểm Mù – nhóm 23 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín.":
    "ラウンドアバウトに入ろうとするバイクの人には大型トラックが見えますが、後ろで車体に完全に隠れた小さな車は見えません。",
  "Thân xe tải lớn trong vòng xuyến che chiếc ô tô nhỏ chạy ngay sau nó. Người chờ nhập vòng xuyến thấy xe tải vừa qua nên nhập ngay, đúng lúc ô tô bị che tới nơi. Giảm tốc, nhìn dòng xe trong vòng xuyến từ chỗ nhìn rõ và nhường xe đang chạy trong đó.":
    "ラウンドアバウト内の大型トラックの車体が、すぐ後ろの小さな車を隠します。待つ人はトラックが過ぎるのを見てすぐに入り、ちょうど隠れていた車が来ます。減速し、よく見える位置から中の車の流れを見て、走っている車に譲ります。",
  "Thấy xe tải lớn che vòng xuyến nên nhập ngay.": "大型トラックがラウンドアバウトを隠しているのに、すぐ入る。",
  "Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "減速し、よく見える位置からラウンドアバウトの車の流れを見る。ラウンドアバウトの標識に従って譲る。",
  "Bạn tới vòng xuyến, thấy xe tải lớn đang chạy trong vòng. Đuôi xe tải vừa qua trước mặt là bạn nhập vào ngay. Chiếc ô tô nhỏ chạy sát sau xe tải bị thân xe che kín từ nãy giờ lộ ra ngay bên trái, không ai kịp tránh.":
    "ラウンドアバウトに来たあなたは、大型トラックが回っているのを見る。後部が目の前を過ぎたとたん、すぐ中へ入る。ずっと車体に隠れていた、トラックのすぐ後ろの小さな車がすぐ左に現れ、おたがいによけられない。",
  "Bạn giảm tốc và dừng ở mép vòng xuyến. Xe tải qua rồi, bạn vẫn chờ vì phía sau nó có thể còn xe. Ô tô nhỏ hiện ra và chạy qua. Bạn nhìn sang trái lần nữa, thấy trống mới vào vòng, rồi xi nhan phải khi sắp ra.":
    "あなたは減速し、ラウンドアバウトの端で止まる。トラックが過ぎても、後ろにまだ車がいるかもしれないので待つ。小さな車が現れて通る。もう一度左を見て、あいていたら中へ入り、出る前に右のウインカーを出す。",
  "Người điều khiển xe máy chuẩn bị nhập vòng xuyến nhìn thấy xe tải lớn nhưng không thấy ô tô nhỏ đang chạy phía sau bị thân xe tải che kín. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: thấy xe tải lớn che vòng xuyến nên nhập ngay. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "ラウンドアバウトに入ろうとするバイクの人には大型トラックが見えますが、後ろで車体に完全に隠れた小さな車は見えません。危険の仕組みはラウンドアバウトでの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「大型トラックがラウンドアバウトを隠しているのに、すぐ入る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Xe máy chuẩn bị vào vòng xuyến không thấy ô tô nhỏ sau xe tải.": "トラックの後ろの小さな車が見えないまま、ラウンドアバウトに入ろうとするバイク。",
  "Vòng xuyến đô thị có xe lớn di chuyển theo vòng, các nhánh nhập riêng.": "大型車が回り、それぞれの道が入る市街地のラウンドアバウト。",
  "Xe máy ở lối vào; xe tải trong vòng xuyến; ô tô nhỏ bị xe tải che.": "入口のバイク、ラウンドアバウト内のトラック、トラックに隠れた小さな車。",
  "Giả định: Giờ đông các xe đi theo cụm; thấy khoảng trống sau xe tải dễ đánh giá sai. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：混む時間は車が集まって走り、トラックの後ろのすき間を間違えて判断しがちです。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.206 giao nhau chạy theo vòng xuyến; R.303 nơi có chỉ dẫn bắt buộc, vạch hướng dòng.":
    "合いそうな標識：環状交差点の標識W.206、指定された方向があればR.303、進む方向の線。",
  "Phải nhìn hết dòng phương tiện đang lưu thông trong vòng xuyến, không vào ngay sau đuôi xe tải khi chưa thấy xe khuất. Phương án an toàn đề xuất: Giảm tốc, quan sát dòng xe trong vòng xuyến từ vị trí nhìn rõ; nhường xe theo báo hiệu vòng xuyến.":
    "ラウンドアバウトを走るすべての車を見ること。隠れた車が見えないのに、トラックのすぐ後ろに続いて入らないこと。提案する安全な方法：減速し、よく見える位置からラウンドアバウトの車の流れを見る。ラウンドアバウトの標識に従って譲る。",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện.":
    "ラウンドアバウト中央の木や飾りが、中央の島を越える視界を遮り、反対側の道から来る車両の判断を誤らせます。",
  "Cây xanh hoặc tiểu cảnh giữa đảo trung tâm che xe từ nhánh đối diện. Người lái tưởng vòng xuyến trống chỉ vì không thấy ai qua đám cây. Giảm tốc, nhìn lại ở chỗ thông thoáng, đi theo làn và nhường xe đã có quyền đi.":
    "中央の島の木や景観が、反対側の道から来る車を隠します。運転者は木の向こうに車が見えないだけで、ラウンドアバウトがあいていると思います。減速し、見通しのよい所でもう一度見て、車線を守り、すでに進む権利のある車に譲ります。",
  "Dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ.": "木が分かれ道を隠しているのに、ラウンドアバウトがあいていると感覚で決める。",
  "Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "減速し、見通しのよい所でもう一度見る。車線を守り、すでに進む権利のある車に譲る。",
  "Từ xa, bạn liếc qua vòng xuyến và không thấy ai nên nghĩ là trống. Thật ra cây trên đảo đang che chiếc ô tô vừa vào từ nhánh đối diện. Bạn chạy thẳng vào mà không nhìn sang trái lần nữa. Ô tô vòng qua hết đám cây, tới ngay bên trái bạn.":
    "遠くからラウンドアバウトをちらっと見て、車が見えないので、あなたはあいていると思う。実は、反対側の道から入ったばかりの車が島の木に隠れている。もう一度左を見ずに、まっすぐ入る。車が木を回って、すぐ左に来る。",
  "Bạn biết cây trên đảo có thể che xe nên giảm tốc và nhìn sang trái lần nữa khi tới gần. Thấy ô tô đang vòng tới, bạn dừng ở mép vòng xuyến để nhường. Ô tô qua rồi, bạn nhìn lại lần nữa mới vào vòng.":
    "島の木が車を隠すことがあると知っているあなたは減速し、近づきながらもう一度左を見る。車が回ってくるのが見えるので、ラウンドアバウトの端で止まって譲る。車が過ぎたら、もう一度見てから入る。",
  "Cây hoặc mô hình trang trí giữa vòng xuyến che đường nhìn xuyên qua đảo trung tâm, làm người lái đánh giá sai phương tiện từ nhánh đối diện. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: dựa vào cảm giác vòng xuyến trống dù cây xanh che ngã rẽ. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "ラウンドアバウト中央の木や飾りが、中央の島を越える視界を遮り、反対側の道から来る車両の判断を誤らせます。危険の仕組みはラウンドアバウトでの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「木が分かれ道を隠しているのに、ラウンドアバウトがあいていると感覚で決める」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô/xe máy tại vòng xuyến bị tiểu cảnh cây xanh trên đảo che xe ở nhánh xa.": "ラウンドアバウトの車やバイク。島の植え込みが、遠い道から来る車を隠します。",
  "Vòng xuyến có đảo trồng cây cao che góc nhìn xuyên ngang.": "高い木のある島が、向こう側への視界を遮るラウンドアバウト。",
  "Xe máy từ nhánh tiếp cận; xe từ nhánh đối diện; đảo cây cao.": "手前の道から来るバイク、反対側の道から来る車、高い木の島。",
  "Giả định: Trung bình, các xe liên tục đổi hướng đi vòng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらい。車が次々に向きを変えて回ります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.206 và biển chỉ hướng vòng xuyến theo thực tế; biển nhường đường nếu có.":
    "合いそうな標識：実際に応じたW.206とラウンドアバウトの方向案内、あれば譲れの標識。",
  "Không dựa vào việc nhìn xuyên qua đảo cây để kết luận vòng xuyến trống; quan sát làn gần mình và tuân thủ nhường đường. Phương án an toàn đề xuất: Giảm tốc, quan sát lại tại vị trí thông thoáng; theo làn và nhường xe đã có quyền đi.":
    "木の向こうが見えることだけで、ラウンドアバウトがあいていると決めないこと。自分に近い車線を見て、譲る規則を守ります。提案する安全な方法：減速し、見通しのよい所でもう一度見る。車線を守り、すでに進む権利のある車に譲る。",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo.":
    "車が内側の車線から出口へ移り、軌跡が交わる場所で、外側の車線を並んで走るバイクに気づきません。",
  "Ô tô ở làn trong định ra lối thoát, trong khi xe máy chạy song song ở làn ngoài nằm trong vùng mù bên hông. Cắt thẳng ra lối ra là đi ngang qua đường của xe máy. Bật xi nhan, nhìn gương và ngoảnh kiểm tra bên ngoài, nhường xe làn ngoài rồi mới chuyển ra.":
    "内側の車線の車が出口へ出ようとし、外側の車線で並ぶバイクは横の死角にいます。まっすぐ出口へ切るとバイクの進路を横切ります。ウインカーを出し、ミラーを見て、振り返って外側を確認し、外側の車線の車に譲ってから移ります。",
  "Ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài.": "車が内側の車線から出口へまっすぐ切り、外側の車線のバイクを追いつめる。",
  "Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "合図し、外側を確認し、許された場所で車線を変える。ラウンドアバウトを出る前に、その車線の車両に譲る。",
  "Bạn lái ô tô ở làn trong của vòng xuyến. Tới lối ra, bạn đánh lái cắt thẳng ra ngoài, không xi nhan, không nhìn sang phải. Chiếc xe máy chạy song song ở làn ngoài đang nằm trong điểm mù gương phải và bị ép ngay trước lối ra.":
    "あなたは車でラウンドアバウトの内側の車線を走っている。出口に来ると、ウインカーも出さず、右も見ずに、まっすぐ外へハンドルを切る。外側の車線で並んで走るバイクはちょうど右ミラーの死角にいて、出口の前で追いつめられる。",
  "Bạn xi nhan phải sớm, nhìn gương rồi ngoảnh nhìn sang phải và thấy xe máy ở làn ngoài. Bạn chậm lại cho xe máy đi trước, thấy trống mới chuyển sang làn ngoài, rồi từ làn ngoài ra khỏi vòng xuyến.":
    "あなたは早めに右のウインカーを出し、ミラーを見て、振り返って右を見て、外側の車線のバイクに気づく。速度を落としてバイクを先に行かせ、あいてから外側の車線へ移り、そこからラウンドアバウトを出る。",
  "Ô tô từ làn trong chuyển ra lối thoát, không phát hiện xe máy đang chạy song song ở làn ngoài tại điểm cắt quỹ đạo. Cơ chế nguy hiểm là điểm mù ở vòng xuyến: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: ô tô từ làn trong cắt thẳng ra lối ra, ép xe máy làn ngoài. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が内側の車線から出口へ移り、軌跡が交わる場所で、外側の車線を並んで走るバイクに気づきません。危険の仕組みはラウンドアバウトでの死角です。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「車が内側の車線から出口へまっすぐ切り、外側の車線のバイクを追いつめる」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô rời vòng xuyến, xe máy chạy song song làn ngoài.": "ラウンドアバウトを出る車、外側の車線を並んで走るバイク。",
  "Vòng xuyến có từ hai làn, một lối thoát nằm bên phải ô tô.": "2車線以上あり、車の右に出口があるラウンドアバウト。",
  "Ô tô làn trong; xe máy làn ngoài; dòng xe xung quanh.": "内側の車線の車、外側の車線のバイク、まわりの車の流れ。",
  "Giả định: Mật độ cao khi các làn nhập/tách liên tục. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車線の合流と分岐が続くときは多くなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: W.206, R.303 và vạch hướng làn tùy tổ chức thực tế.": "合いそうな標識：実際の道に応じたW.206、R.303、車線の方向の線。",
  "Ô tô không được cắt ngang xe máy làn ngoài chỉ để kịp lối ra; kiểm tra điểm mù và chỉ chuyển hướng khi có khoảng trống. Phương án an toàn đề xuất: Báo hiệu, kiểm tra bên ngoài, chuyển làn đúng nơi cho phép, nhường phương tiện đang đi trong làn trước khi rời vòng xuyến.":
    "出口に間に合うために、外側の車線のバイクの前を横切らないこと。死角を確認し、すき間があるときだけ向きを変えます。提案する安全な方法：合図し、外側を確認し、許された場所で車線を変える。ラウンドアバウトを出る前に、その車線の車両に譲る。",
  "Xe tải trắng chạy qua trước đầu xe máy ở mép vòng xuyến, ô tô đỏ chạy ngay sau xe tải nằm trong vùng bị thân xe che.":
    "白いトラックがラウンドアバウトの端のバイクの前を通り、すぐ後ろの赤い車は車体に隠れた範囲にいる。",
  "Ô tô đỏ chạy sát sau xe tải, bạn đi xe máy chưa nhìn thấy.": "赤い車がトラックのすぐ後ろを走り、バイクのあなたにはまだ見えない。",
  "Ô tô đỏ vòng qua đảo trồng cây rậm, xe máy từ nhánh dưới đang sắp vào vòng xuyến.":
    "赤い車が木の茂った島を回り、下の道から来たバイクがラウンドアバウトに入ろうとしている。",
  "Ô tô vừa vòng qua đám cây trên đảo thì xe máy cũng sắp vào vòng.": "車が島の木を回り終えたとき、バイクも入ろうとしている。",
  "Ô tô xanh ở làn trong vòng xuyến bắt đầu chếch ra lối thoát, xe máy ở làn ngoài nằm trong vùng mù bên phải ô tô.":
    "ラウンドアバウトの内側の車線の青い車が出口へ寄り始め、外側の車線のバイクは車の右の死角にいる。",
  "Xe máy ở làn ngoài nằm trong điểm mù gương phải khi ô tô cắt ra.": "車が出口へ切るとき、外側の車線のバイクが右ミラーの死角にいる。",
};
export default dict;
