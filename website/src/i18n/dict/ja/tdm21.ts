// Từ điển Thoát Điểm Mù – nhóm 21 (ja). Khoá = nguyên câu tiếng Việt; sửa câu tiếng Việt thì sửa khoá ở đây.
// Bản dịch chưa có người bản ngữ đọc lại; nội dung gốc đang chờ thẩm định chuyên môn.
const dict: Record<string, string> = {
  "Ô tô từ đường dẫn tăng tốc nhập làn cao tốc, xe tải chạy song song chắn góc nhìn phương tiện ở làn bên trái; tài xế nhập làn thiếu kiểm tra góc mù.":
    "車がランプから加速して高速道路に合流します。並んで走るトラックが左の車線の車両を見る角度を遮り、合流する運転者は死角の確認が足りません。",
  "Xe tải chạy song song che phương tiện đang chạy ở làn bên trái trên chính tuyến cao tốc. Tài xế nhập làn chỉ thấy xe tải nên tưởng còn chỗ. Đi hết làn tăng tốc, bật xi nhan sớm, nhìn gương, ngoảnh kiểm tra và nhường xe trên cao tốc rồi mới nhập.":
    "並んで走るトラックが、高速道路の本線の左の車線を走る車両を隠します。合流する運転者にはトラックだけが見え、まだ場所があると思います。加速車線を最後まで使い、早めにウインカーを出し、ミラーと振り返りで確認し、本線の車に譲ってから合流します。",
  "Nhập làn cao tốc không báo hiệu và không nhường xe trên chính tuyến.": "合図も出さず、本線の車にも譲らずに高速道路に合流する。",
  "Đi trên làn tăng tốc nếu có, báo hiệu trước, quan sát phía sau và nhập làn khi đủ khoảng cách; nhường xe đang chạy trên cao tốc.":
    "加速車線があれば使い、先に合図し、後ろを見て、十分な間隔があるときに合流する。高速道路を走る車に譲る。",
  "Bạn chạy trên làn tăng tốc, ngang với một xe tải. Nhìn gương chỉ thấy xe tải nên bạn tưởng khoảng trống trước đầu xe tải là của mình, không xi nhan mà lái vào luôn. Thân xe tải che một ô tô ở làn trái vừa vượt lên và đang về lại đúng khoảng trống đó. Lúc bạn thấy thì đã quá gần, phanh không kịp.":
    "あなたは加速車線をトラックと並んで走っている。ミラーにはトラックしか見えず、その前のすき間は自分のものだと思い、ウインカーを出さずにそのまま入る。トラックの車体が、左の車線で追い越したばかりで、ちょうどそのすき間に戻ろうとする車を隠している。気づいたときにはもう近すぎて、ブレーキが間に合わない。",
  "Vừa vào làn tăng tốc, bạn bật xi nhan trái, nhìn gương rồi ngoảnh nhìn sang trái. Xe tải còn che làn bên kia nên bạn chưa vào, chạy chậm lại trên làn tăng tốc để xe tải và ô tô đang vượt đi trước. Khi hai xe đã đi xa, bạn nhìn lại lần nữa rồi mới nhập vào phía sau xe tải, giữ khoảng cách.":
    "加速車線に入ったらすぐ、あなたは左のウインカーを出し、ミラーを見て、振り返って左を見る。トラックがまだ向こうの車線を隠しているので入らず、加速車線で速度を落とし、トラックと追い越す車を先に行かせる。2台が遠くへ行ったらもう一度確認し、間隔をとってトラックの後ろに合流する。",
  "Ô tô từ đường dẫn tăng tốc nhập làn cao tốc, xe tải chạy song song chắn góc nhìn phương tiện ở làn bên trái; tài xế nhập làn thiếu kiểm tra góc mù. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: nhập làn cao tốc không báo hiệu và không nhường xe trên chính tuyến. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車がランプから加速して高速道路に合流します。並んで走るトラックが左の車線の車両を見る角度を遮り、合流する運転者は死角の確認が足りません。危険の仕組みは高速道路での死角や視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「合図も出さず、本線の車にも譲らずに高速道路に合流する」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô nhập cao tốc, xe tải che ô tô khác đang đi chính tuyến.": "高速道路に合流する車、本線のほかの車を隠すトラック。",
  "Đường dẫn tăng tốc nhập làn cao tốc với vạch phân làn rõ.": "高速道路の車線に合流する加速車線で、車線の線がはっきりしています。",
  "Ô tô chuẩn bị nhập làn; xe tải bên trái; ô tô ở làn chính bị che.": "合流しようとする車、左のトラック、本線に隠れた車。",
  "Giả định: Dòng xe nhanh, mật độ trung bình/cao; chênh lệch vận tốc lớn. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車の流れは速く、中くらいから多め。速度の差が大きくなります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn nhập cao tốc, chỉ hướng làn và vạch dẫn hướng theo tổ chức.":
    "合いそうな標識：高速道路の入口案内、車線の方向表示、配置に応じた誘導線。",
  "Người chơi là tài xế ô tô đủ điều kiện, không dùng xe máy phổ thông trên cao tốc; quan sát gương, vùng mù, điều chỉnh tốc độ nhập làn an toàn. Phương án an toàn đề xuất: Đi trên làn tăng tốc nếu có, báo hiệu trước, quan sát phía sau và nhập làn khi đủ khoảng cách; nhường xe đang chạy trên cao tốc.":
    "プレーヤーは資格のある車の運転者で、一般のバイクは高速道路で使いません。ミラーと死角を確認し、合流の速度を調整して安全に入ります。提案する安全な方法：加速車線があれば使い、先に合図し、後ろを見て、十分な間隔があるときに合流する。高速道路を走る車に譲る。",
  "Một xe gặp sự cố và người đứng sát dải dừng khẩn cấp bị xe tải đang chạy ở làn sát bên che khuất đối với các phương tiện theo sau.":
    "車が故障し、非常駐車帯のすぐそばに立つ人が、隣の車線を走るトラックに隠れて後続車から見えません。",
  "Xe tải chạy ở làn sát bên che chiếc xe hỏng và người đứng ở dải dừng khẩn cấp khỏi các xe theo sau. Khi xe tải đi qua, họ hiện ra quá gần để xe sau kịp tránh. Xe gặp sự cố cần bật đèn khẩn cấp, đặt cảnh báo, báo đơn vị quản lý, và mọi người rời ra chỗ an toàn xa làn xe chạy.":
    "隣の車線のトラックが、非常駐車帯に止まった故障車と立つ人を、後続車から隠します。トラックが通り過ぎると、後ろの車がよけるには近すぎる所に現れます。故障車の人はハザードランプをつけ、警告を置き、管理者に知らせ、全員が走る車線から離れた安全な場所に移ります。",
  "Đỗ xe trong làn khẩn cấp thiếu cảnh báo hoặc đi bộ sát làn xe chạy.": "十分な警告なしに非常駐車帯に止まる、または走る車線のすぐ横を歩く。",
  "Bật đèn khẩn cấp, thực hiện cảnh báo và liên hệ cơ quan quản lý theo quy định; người trên xe di chuyển đến vị trí an toàn.":
    "ハザードランプをつけ、規定どおり警告を行い、管理機関に連絡する。車内の人は安全な場所へ移る。",
  "Xe hỏng, bạn dừng vội nên thân xe còn lấn vạch, cũng không bật đèn khẩn cấp. Bạn xuống bên trái rồi đi dọc hông xe ra cốp, sát làn xe đang chạy. Một xe tải tới gần mới lách sang trái. Thân xe tải che kín bạn, nên ô tô bám phía sau chỉ thấy bạn khi xe tải đã lách ra, phanh không kịp.":
    "車が故障し、あなたは急いで止まったので車体がまだ線にはみ出し、ハザードランプもつけていない。左側から降り、走る車線のすぐ横を、車体に沿ってトランクへ歩く。トラックは近くに来てやっと左へよける。トラックがあなたを完全に隠すので、すぐ後ろの車はトラックがよけて初めてあなたに気づき、ブレーキが間に合わない。",
  "Bạn cho xe nép hẳn vào làn dừng khẩn cấp và bật đèn khẩn cấp. Bạn xuống xe ở bên phải, đi phía ngoài, đặt cọc có dây rào ngay sau xe và biển cảnh báo xa hơn phía sau. Xe tải và ô tô thấy đèn từ xa nên xi nhan sang làn trái từ sớm. Xong, bạn ra đứng ngoài hộ lan, xa làn xe chạy, rồi gọi báo Cảnh sát giao thông hoặc đơn vị quản lý đường cao tốc.":
    "あなたは車を完全に非常駐車帯へ入れ、ハザードランプをつける。右側から降りて外側を歩き、車のすぐ後ろにロープ付きの標柱を、さらに後ろに警告板を置く。トラックと車は遠くからランプに気づき、早めにウインカーを出して左の車線へ移る。終わったらガードレールの外、走る車線から離れた所に立ち、交通警察か高速道路の管理者に電話する。",
  "Khi xe đã vào hẳn làn dừng khẩn cấp, luật bắt buộc bật đèn khẩn cấp. Nếu xe không vào được làn dừng khẩn cấp thì phải đặt thêm biển hoặc đèn cảnh báo cách phía sau xe tối thiểu 150 mét và báo ngay cho Cảnh sát giao thông hoặc cơ quan quản lý đường cao tốc.":
    "車が完全に非常駐車帯に入っているときは、法律でハザードランプをつけなければなりません。入れない場合は、車の後ろ150メートル以上に警告板か警告灯も置き、すぐに交通警察か高速道路の管理機関に知らせなければなりません。",
  "Một xe gặp sự cố và người đứng sát dải dừng khẩn cấp bị xe tải đang chạy ở làn sát bên che khuất đối với các phương tiện theo sau. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: đỗ xe trong làn khẩn cấp thiếu cảnh báo hoặc đi bộ sát làn xe chạy. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が故障し、非常駐車帯のすぐそばに立つ人が、隣の車線を走るトラックに隠れて後続車から見えません。危険の仕組みは高速道路での死角や視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「十分な警告なしに非常駐車帯に止まる、または走る車線のすぐ横を歩く」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô trên cao tốc bị xe tải che xe sự cố ở dải dừng khẩn cấp.": "高速道路の車、非常駐車帯の故障車を隠すトラック。",
  "Đoạn cao tốc có làn dừng khẩn cấp sát làn đang lưu thông.": "走る車線のすぐ横に非常駐車帯がある高速道路の区間。",
  "Xe sự cố và người đứng bên lề; xe tải vừa vượt; ô tô phía sau.": "故障車と端に立つ人、通り過ぎたばかりのトラック、後ろの車。",
  "Giả định: Xe chạy tốc độ cao, nguy cơ khi xe tải chuyển làn làm lộ xe dừng. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：車は高速で走り、トラックが車線を変えて止まった車が現れるときに危険です。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển chỉ dẫn cao tốc, làn dừng khẩn cấp và cảnh báo sự cố tạm khi có.":
    "合いそうな標識：高速道路の案内標識、非常駐車帯、あれば故障を示す仮の警告。",
  "Không chuyển sang làn dừng khẩn cấp để tránh theo phản xạ; duy trì khoảng cách và chú ý dấu hiệu xe trước đổi hướng. Phương án an toàn đề xuất: Bật đèn khẩn cấp, thực hiện cảnh báo và liên hệ cơ quan quản lý theo quy định; người trên xe di chuyển đến vị trí an toàn.":
    "反射的に非常駐車帯へ移ってよけないこと。間隔を保ち、前の車が向きを変えるしるしに注意します。提案する安全な方法：ハザードランプをつけ、規定どおり警告を行い、管理機関に連絡する。車内の人は安全な場所へ移る。",
  "Ô tô đổi từ làn giữa sang nhánh ra cao tốc vào sát điểm tách, không phát hiện phương tiện ở phía phải trong vùng mù khi cắt qua đường đi của xe khác.":
    "車が分岐のすぐ近くで中央の車線から高速道路の出口へ移り、死角の右側の車両に気づかず、その進路を横切ります。",
  "Xe chạy ở phía phải nằm trong vùng mù khi ô tô cắt từ làn giữa sang nhánh ra. Tài xế quyết định muộn nên chuyển nhiều làn một lúc, cắt ngang đường xe kia. Đọc biển chỉ dẫn sớm, bật xi nhan và chuyển dần từng làn; lỡ lối ra thì đi tiếp đến lối sau.":
    "車が中央の車線から出口へ移るとき、右を走る車両は死角にいます。運転者は決めるのが遅く、いくつもの車線を一度に移り、その車の前を横切ります。案内標識を早く読み、ウインカーを出し、1車線ずつ移ります。出口を過ぎてしまったら次の出口まで進みます。",
  "Cắt nhiều làn đột ngột để kịp lối ra cao tốc.": "高速道路の出口に間に合うよう、急に何車線も横切る。",
  "Quan sát biển chỉ dẫn sớm, báo hiệu và chuyển dần về làn phải; sử dụng làn giảm tốc nếu có, bỏ lỡ lối ra thì đi tiếp đến lối phù hợp.":
    "案内標識を早く見て、合図し、少しずつ右の車線へ移る。減速車線があれば使い、出口を過ぎたら合う出口まで進む。",
  "Bạn chạy làn giữa, đi qua biển Lối ra mà không để ý. Tới sát chỗ tách nhánh mới nhớ, bạn vừa bật xi nhan vừa cắt chéo luôn hai làn, không ngoảnh nhìn. Một ô tô ở làn phải nằm đúng điểm mù gương phải của bạn nên gương không thấy. Hai xe va vào nhau.":
    "あなたは中央の車線を走り、出口の標識に気づかず通り過ぎる。分岐のすぐ前で思い出し、ウインカーと同時に2車線を斜めに横切り、振り返らない。右の車線の車はちょうど右ミラーの死角にいて、ミラーに見えない。2台がぶつかる。",
  "Thấy biển Lối ra từ xa, bạn bật xi nhan phải, nhìn gương rồi ngoảnh nhìn sang phải và thấy một ô tô ở làn phải. Bạn chậm lại cho xe đó đi trước, chuyển sang làn phải. Bạn nhìn lại, chuyển tiếp vào làn giảm tốc rồi mới theo nhánh ra. Nếu lỡ lối ra thì cứ đi tiếp tới lối sau, không cắt vội, không lùi xe.":
    "遠くから出口の標識を見たあなたは、右のウインカーを出し、ミラーを見て、振り返って右を見て、右の車線の車に気づく。速度を落としてその車を先に行かせ、右の車線へ移る。もう一度確認し、減速車線へ移ってから出口に進む。出口を過ぎてしまったら次まで進み、急に横切ったりバックしたりしない。",
  "Ô tô đổi từ làn giữa sang nhánh ra cao tốc vào sát điểm tách, không phát hiện phương tiện ở phía phải trong vùng mù khi cắt qua đường đi của xe khác. Cơ chế nguy hiểm là điểm mù/che khuất trên cao tốc: người tham gia giao thông không nhận biết đầy đủ đối tượng hoặc khoảng trống phía trước khi đến điểm xung đột. Sai lầm cần ngăn ngừa: cắt nhiều làn đột ngột để kịp lối ra cao tốc. Khả năng phát hiện muộn khiến thời gian quan sát, nhường đường hoặc dừng xe bị rút ngắn.":
    "車が分岐のすぐ近くで中央の車線から高速道路の出口へ移り、死角の右側の車両に気づかず、その進路を横切ります。危険の仕組みは高速道路での死角や視界の遮りです。道路を利用する人が、衝突しうる地点に着くまでに、相手や前方の空間を十分に確認できません。防ぎたい間違い：「高速道路の出口に間に合うよう、急に何車線も横切る」。気づくのが遅れると、確認する、譲る、止まるための時間が短くなります。",
  "Ô tô chuyển từ làn giữa sang lối ra cao tốc cắt ngang xe phía phải.": "中央の車線から高速道路の出口へ移る車が、右の車の前を横切る。",
  "Nút tách cao tốc có nhánh ra, vạch phân làn và mũi tên dẫn đường.": "出口、車線の線、案内の矢印がある高速道路の分岐。",
  "Ô tô người chơi; ô tô/xe tải song song làn phải; nhánh ra.": "プレーヤーの車、右の車線に並ぶ車やトラック、出口への道。",
  "Giả định: Mật độ trung bình đến đông, xe thường đổi làn sát điểm rẽ. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.":
    "仮定：中くらいから多め。分岐の近くで車線を変える車がよくあります。これは学習用に提案した場面で、事故の統計ではありません。",
  "Báo hiệu có thể phù hợp: Biển báo lối ra cao tốc và chỉ dẫn hướng tuyến; vạch liền/đứt theo thực tế.":
    "合いそうな標識：高速道路の出口の標識と方向案内。実線/破線は実際の道に従います。",
  "Nếu lỡ lối ra thì đi tiếp đến lối sau, tuyệt đối không cắt nhiều làn gấp hay lùi trên cao tốc. Phương án an toàn đề xuất: Quan sát biển chỉ dẫn sớm, báo hiệu và chuyển dần về làn phải; sử dụng làn giảm tốc nếu có, bỏ lỡ lối ra thì đi tiếp đến lối phù hợp.":
    "出口を過ぎてしまったら次まで進みます。急に何車線も横切ったり、高速道路でバックしたりしては絶対にいけません。提案する安全な方法：案内標識を早く見て、合図し、少しずつ右の車線へ移る。減速車線があれば使い、出口を過ぎたら合う出口まで進む。",
  "Ô tô xanh từ làn tăng tốc đang chếch vào làn cao tốc, ô tô đỏ vừa vượt lên cạnh xe tải trắng ở làn bên trái.":
    "青い車が加速車線から高速道路の車線へ斜めに入り、赤い車が左の車線の白いトラックの横まで追い越してきたところ。",
  "Ô tô đỏ khuất sau xe tải vừa vượt lên, đúng lúc ô tô xanh nhập làn.": "トラックの後ろに隠れていた赤い車が、ちょうど青い車が合流するときに前へ出る。",
  "Xe tải trắng vừa lách sang trái, ô tô đỏ phía sau lao tới chỗ tài xế đứng cạnh ô tô xanh bị hỏng trên cao tốc.":
    "白いトラックが左へよけたばかりで、後ろの赤い車が、高速道路で故障した青い車の横に立つ運転者へ走ってくる。",
  "Xe tải tránh ra, ô tô đỏ phía sau mới thấy xe hỏng và người đứng sát làn xe chạy.":
    "トラックがよけて初めて、後ろの赤い車に故障車と、走る車線のすぐ横に立つ人が見える。",
  "Ô tô xanh cắt từ làn giữa sang phải ngay trước đầu ô tô cam đang ở trong vùng mù bên phải.":
    "青い車が中央の車線から右へ移り、右の死角にいるオレンジの車のすぐ前に入る。",
  "Ô tô xanh cắt vội sang lối ra khi ô tô cam còn nằm trong vùng mù.": "オレンジの車がまだ死角にいるのに、青い車が急いで出口へ移る。",
};
export default dict;
